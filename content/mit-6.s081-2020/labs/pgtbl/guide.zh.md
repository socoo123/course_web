---
source: MIT 6.S081 Fall 2020 · Page tables · xv6-labs-2020/pgtbl 773d70b
license: 原实验 CC BY 3.0 US；源码 MIT；中文推导、排查例和动画为编者自拟
status: 已核对 2020 pgtbl 的 vmcopyin、统计路径、usertests 与评分脚本；未运行实验。
---

# 页表实验指导：同一个地址，究竟由哪张表解释？

**`echo hi` 已经能跑，为什么进程长到 32 MiB 附近就报 `remap`？原题给的上限不是 192 MiB 吗？** 先别改上限。`remap` 对应的是 `kernel/vm.c:mappages` 发现目标槽里已经有一条有效映射。要诊断它，需要知道哪个进程、哪张表、哪一页，以及旧的 PTE 在替谁服务。

先读[实验说明](#/c/mit-6.s081-2020/lab/pgtbl?v=zh)，使用 **2020 `pgtbl`** 起点。下文以打印用户表、切换内核表、接入直接读取三步排查，不混用其他年份的页表任务。每完成一步，保留一个能比较的版本。尤其不要在尚未切稳内核页表时就改两个复制函数。两组书面题的作答依据在下文，具体答案由你写入 `answers-pgtbl.txt`。

## 1. 先分清三个对象

| 对象 | 描述什么 | 谁使用 |
|---|---|---|
| `p->pagetable` | 进程的用户地址空间，另有陷阱用的特殊映射 | 用户态及陷阱过渡阶段 |
| 每进程内核页表 | 内核运行所需映射；第三阶段再加入该进程的低地址映射 | 代表该进程执行的内核代码 |
| 全局 `kernel_pagetable` | 启动、调度器等无当前进程环境需要的内核映射 | 没有进程运行时 |

“两张页表指向同一物理页”不等于“复制了一份页内数据”。第三阶段要建立映射别名；`fork` 为子进程复制用户内存则是另一件事。页表本身也占用物理页，要与叶项指向的程序数据页区分。

前置概念可按问题回看 [LEC 4 课程资料](#/c/mit-6.s081-2020/lec/lec04?v=materials)：三级索引与权限见 §3.1，内核布局见 §3.2，页表函数见 §3.3，分配器见 §3.4–3.5，用户布局、`sbrk` 和 `exec` 见 §3.6–3.8。

**先作一次反向检查。** 在 `p->pagetable` 中看到某条用户映射，不等于正在内核态执行的 C 指令会使用它。`satp` 决定硬件查哪张表，软件的 `walk(pagetable, …)` 则显式接收一张表。即使两处写着同一个 VA，硬件与软件也只有在所选表的映射一致时才会选中同一个物理字节。课堂对照：[第 7 讲 27:00，单一内核表的隐含假设](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t1620)。

## 2. vmprint：遍历结构，不跟着数据走

先研究 `freewalk` 怎样区分有效非叶项和有效叶项：`PTE_V` 决定是否存在，`R/W/X` 则帮助判断它是否指向下一级页表。打印器借用的是这种遍历结构，不执行释放动作。

思路骨架：

1. 顶层入口打印传入的根页表地址。
2. 在一页中的 512 个槽位里，按索引递增检查 PTE；无效项跳过。
3. 对有效项打印当前深度、当前页内索引、完整 PTE 和 `PTE2PA` 得到的地址。
4. 仅当它是非叶项时继续向下遍历；到叶项就停止。

检查两条不变量：**每个有效项恰好打印一次；递归指针只指向页表页。** 如果把叶数据页也当成页表，可能产生一大串看似随机的“映射”，甚至读到非法地址。

打印里的索引只是所在页表页中的位置，不是完整虚拟页号。要解释某个叶项，把沿途的三级索引放回各自的位段，再结合 12 位页内偏移。不要把各层物理地址拼接起来。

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

<form class="rag-reel" id="pte-path" tabindex="-1" aria-labelledby="pte-path-title">
<div class="rag-toolbar">
<strong id="pte-path-title">三个索引和一个偏移，各自在选什么？</strong>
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
<figure class="diagram" id="pte-path-full" title="全图 · 先认三列槽位"><img src="assets/diagrams/pte-path.svg" width="488" height="362" alt="虚拟地址切成 9、9、9、12 位。图中每列仅示意若干槽，实际每个页表页有 512 项。" /></figure>
<p><strong>先认三列槽位</strong>虚拟地址切成 9、9、9、12 位。图中每列仅示意若干槽，实际每个页表页有 512 项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pte-path-1" title="1 / 4　第一层是根表"><img src="assets/diagrams/pte-path-1.svg" width="488" height="362" alt="最高一段索引为 0。假定这一项有效且不带读写执行位，它指向的是下一级表。" /></figure>
<p><strong>第一层是根表</strong>最高一段索引为 0。假定这一项有效且不带读写执行位，它指向的是下一级表。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pte-path-2" title="2 / 4　第二层仍是表"><img src="assets/diagrams/pte-path-2.svg" width="488" height="362" alt="在刚找到的那张表里选第 2 项。数字 2 不是访问树上第二个有效项，也不是物理页号。" /></figure>
<p><strong>第二层仍是表</strong>在刚找到的那张表里选第 2 项。数字 2 不是访问树上第二个有效项，也不是物理页号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pte-path-3" title="3 / 4　第三层识别叶项"><img src="assets/diagrams/pte-path-3.svg" width="488" height="362" alt="第 3 项有读写权限。按 PTE2PA 取出物理页基址，到此停止递归；不要把数据页再打印成表。" /></figure>
<p><strong>第三层识别叶项</strong>第 3 项有读写权限。按 PTE2PA 取出物理页基址，到此停止递归；不要把数据页再打印成表。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pte-path-4" title="4 / 4　加回原偏移"><img src="assets/diagrams/pte-path-4.svg" width="488" height="362" alt="最低 12 位保留为 0x54。访问具体字节才加它，vmprint 的 pa 列只显示页基址。" /></figure>
<p><strong>加回原偏移</strong>最低 12 位保留为 0x54。访问具体字节才加它，vmprint 的 pa 列只显示页基址。</p>
</div>
</div>
</form>

图中使用一条**另造的映射**，不是要写入 `init` 的样例。三级槽号分别为 0、2、3，页内偏移为 `0x54`。可从两个方向互验：

- 虚拟地址：`(0 << 30) + (2 << 21) + (3 << 12) + 0x54 = 0x00403054`。三个索引确定的是虚拟页，末尾 `0x54` 才是选页内字节。
- 叶项：`0x20915817` 的低 10 位为 `0x17`；先右移 10 位取页号，再左移 12 位得到 `0x82456000`。`vmprint` 打印的是这个对齐地址。若用 `pte & ~0xfff`，不但没移到正确位段，还会丢掉部分页号。

**最小反例：** 一张叶页里的第一个数据字恰好是 `1`。把所有有效 PTE 都当下级表，就可能把这份用户数据误认成“有效、无 R/W/X”的非叶项，继续沿错误地址走。打印器先以父项判定能否递归，不靠猜测子页内容。对照[第 4 讲 36:00，权限位](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t2160)和[第 7 讲 12:00，打印时刻](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t0720)。

回答官方图 3.4 的问题时，按以下证据链自行分析：

- 在 `exec` 中找到 ELF 加载区的范围，以及追加两页和 `uvmclear` 的位置。
- 对照样例末尾权限位，分别检查 `V/R/W/X/U`，不要只看“PTE 有效”。
- 区分 `userinit` 创建的 `initcode` 和 `exec("/init")` 成功后的映像；要求打印的是后者。

输出调试优先看层次、索引和标点，不要硬编码样例物理地址。第一任务只添加观察能力，适合先独立完成并按官方 `pte printout` 要求验收。

在宿主机用 `make GRADEFLAGS=pte grade` 隔离这一项。`grade-lab-pgtbl` 先发 `echo hi` 并找 `hi`，再按模板找一条根行和九条 PTE 行；它允许 `..` 周围有空白，以 `0x00000000` 开头的小写十六进制模式替代具体值，并复算每条匹配的第一组 PTE 和 PA。其按行匹配不替你证明遍历次序、恰好一次或每项语义正确。自己仍应按原题的树层级和完整 `%p` 格式检查，尤其不要为了过正则忽略无效项、顺序或重复行。

<details><summary>相邻两页若只差最低 9 位索引，vmprint 是否需要重复打印它们共同的祖先？</summary>

不需要。遍历的是有效 PTE，不是逐页打印一条完整路径。两个叶项可以共用上两层项；每个祖先只在遍历到它时打印一次。

</details>

## 3. 每进程内核页表：先走通生命周期

这一阶段先保持内核映射正确，再引入用户低地址映射。可以在纸上列出五个动作及其责任：

| 动作 | 应当保证的条件 |
|---|---|
| 创建 | 新页表能映射内核指令、数据、RAM、所需设备与 trampoline |
| 安装内核栈 | 当前进程的栈 VA 指向它自己的栈物理页，旁边保护页保持不可用 |
| 切入进程 | 使用该进程的内核页表，并刷新本 hart 的翻译缓存 |
| 返回调度器 | 回到适合无进程状态的全局内核页表 |
| 回收 | 不再有人使用该页表；私有页表页回收，叶页按所有权分别处理 |

### 构造函数不能偷偷写全局表

参考 `kvminit` 拆出“为指定页表安装映射”的逻辑时，注意旧 `kvmmap` 内部直接使用全局 `kernel_pagetable`。只分配一个新根、却继续调用写全局表的旧辅助函数，并不能构造出独立的映射树。

也不要只复制根页的 PTE 就认为整棵树独立：那些非叶 PTE 仍可能指向原来的下级页表页。之后修改用户低地址映射或递归回收，会影响其他进程或全局页表。此任务最容易理解的方案是独立拥有页表结构，按需要共享叶物理页。

这也不意味着任何共享都错误。若有意共享不变的子树，需要逐一说明“谁能改它，谁最后释放它”。举个反例：根项 0 覆盖低 1 GiB，用户低地址和 PLIC 都落在其中；把这一整棵子树浅拷给两个进程，再在其中添不同用户映射，就不再是只读共享。可对照[第 7 讲 30:00，两种组织方法](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t1800)。

### 切换时，下一条指令和当前栈仍要有效

`satp` 是每个 hart 的寄存器；更换它不会替你保存线程上下文，也不会自动满足 TLB 刷新要求。结合 `scheduler` 的 `swtch` 前后，逐点写出当前使用哪张页表、当前栈是什么：切入前是调度器栈，切入后是进程内核栈；返回时顺序相反。

<form class="rag-reel" id="satp-stack" tabindex="-1" aria-labelledby="satp-stack-title">
<div class="rag-toolbar">
<strong id="satp-stack-title">切到新页表后，CPU 还站在哪个栈上？</strong>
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
<figure class="diagram" id="satp-stack-full" title="全图 · 只跟内核中的切换"><img src="assets/diagrams/satp-stack.svg" width="488" height="362" alt="每行记录一个动作之后的状态。深色块表示这一列刚改变，省略用户态往返与具体指令时序。" /></figure>
<p><strong>只跟内核中的切换</strong>每行记录一个动作之后的状态。深色块表示这一列刚改变，省略用户态往返与具体指令时序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="satp-stack-1" title="1 / 5　调度器选中 P"><img src="assets/diagrams/satp-stack-1.svg" width="488" height="362" alt="当前指令和调度器栈都由全局表支撑。先确认此时用的不是某个刚退出进程的表。" /></figure>
<p><strong>调度器选中 P</strong>当前指令和调度器栈都由全局表支撑。先确认此时用的不是某个刚退出进程的表。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="satp-stack-2" title="2 / 5　准备进程的地址空间"><img src="assets/diagrams/satp-stack-2.svg" width="488" height="362" alt="写 satp 并执行本 hart 的刷新。栈指针此时还未随上下文切换，当前指令和旧栈都得继续可用。" /></figure>
<p><strong>准备进程的地址空间</strong>写 satp 并执行本 hart 的刷新。栈指针此时还未随上下文切换，当前指令和旧栈都得继续可用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="satp-stack-3" title="3 / 5　切进进程"><img src="assets/diagrams/satp-stack-3.svg" width="488" height="362" alt="swtch 恢复进程上下文，包括新的栈指针。栈顶附近应指向 P 自己的物理页。" /></figure>
<p><strong>切进进程</strong>swtch 恢复进程上下文，包括新的栈指针。栈顶附近应指向 P 自己的物理页。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="satp-stack-4" title="4 / 5　进程让出 CPU"><img src="assets/diagrams/satp-stack-4.svg" width="488" height="362" alt="swtch 回到调度器后，栈已经换回，satp 却不会被它自动恢复。" /></figure>
<p><strong>进程让出 CPU</strong>swtch 回到调度器后，栈已经换回，satp 却不会被它自动恢复。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="satp-stack-5" title="5 / 5　结束私有表的使用"><img src="assets/diagrams/satp-stack-5.svg" width="488" height="362" alt="在调度器继续寻找进程前恢复全局表并刷新。之后才可以让进程表脱离这个 hart 的使用。" /></figure>
<p><strong>结束私有表的使用</strong>在调度器继续寻找进程前恢复全局表并刷新。之后才可以让进程表脱离这个 hart 的使用。</p>
</div>
</div>
</form>

任何切换点都必须能继续访问正在执行的内核代码、当前仍在使用的栈以及紧接着访问的数据。只在“下一次调度”才补映射已经太迟。

此分支 `kernel/trap.c` 的 `usertrapret` 把当前 `r_satp()` 存入 `trapframe->kernel_satp`，随后 `trampoline.S` 在下次用户陷阱时恢复它。因此还要沿“调度 → 返回用户 → 再次陷入内核”这条路径核对，不能只观察 `scheduler` 的切换。

### 栈位置变化会影响软件地址翻译

在本分支，`kernel/vm.c:kvmpa` 固定查全局页表；`kernel/virtio_disk.c:virtio_disk_rw` 为磁盘请求头 `buf0` 取物理地址，传入的是内核栈上的 `&buf0`。如果你把内核栈改为只映射在每进程页表中，就应审查这类旧假设：软件查表所用页表必须能解释该地址。

这不是让你无条件把所有查表函数改成 `myproc()`：启动或调度器环境可能没有当前进程。先明确调用场景和栈映射策略，再调整相关接口。

**实际观察。** 先在 xv6 运行 `echo hi`，再试 `cat README`、`usertests forkfork`，最后跑完整的 `usertests`。进入调度器时记录当前 hart、进程 PID、`satp` 和 `sp`，在 `swtch` 两边核对上图。若环境支持课程 GDB，可在 `scheduler` 和 `usertrapret` 断下，对照当前页表的根物理页号与 `MAKE_SATP` 编码；不要直接拿整个 `satp` 与 C 指针比较。`cat` 可能命中缓存，不能单凭能打印文件就断定磁盘栈地址翻译一定正确；可在 `virtio_disk_rw` 观察实际发出的请求。

<details><summary>进程返回调度器后，调度器当前只访问恒等映射的 RAM，能否先不恢复全局表？</summary>

不能把“下一条指令能取到”当成生命周期保证。若释放进程锁后另一核让父进程回收了这张表，本 hart 的页表根仍可能指向已经交回分配器的内存。应检查从私有表退出的时点，而不只是下一次选中进程时的入口。见[第 7 讲 42:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2520)。

</details>

## 4. 释放所有权：删映射不等于释放内存

用下面的表解释你的回收设计，比记住某个释放函数名字更可靠：

| 内存对象 | 所有权与回收原则 |
|---|---|
| 私有内核页表的根页、下级页表页 | 该进程的页表结构拥有；在无人使用时递归回收 |
| 用户数据物理页 | 用户地址空间负责分配和回收；内核低地址别名不再释放一次 |
| 内核指令、共享内核数据、RAM 直接映射所覆盖的页 | 不是这张进程页表私有的叶资源；销毁该页表不能据此逐页 `kfree` |
| 设备寄存器页 | 不是分配器分配的 RAM；绝不能 `kfree` |
| trampoline 物理页 | 全局代码资源，只撤销相应映射 |
| 进程内核栈物理页 | 若改为按进程分配，需在该进程不再使用栈后单独回收一次 |
| trapframe 物理页 | 由进程生命周期管理；不是看到页表叶项就再释放一次 |

`uvmunmap` 的 `do_free` 区分撤销映射与释放叶页。原 `freewalk` 则要求叶映射已经移除，否则报 `freewalk: leaf`。直接对整张内核页表调用 `uvmfree`，既不满足映射布局假设，也不满足资源所有权。

特别注意内核栈的高地址 VA：它不是可以直接传给 `kfree` 的物理地址。若通过页表寻找它的 PA，必须在销毁那份映射证据之前取得。

回收包括成功退出，也包括 `allocproc`、`fork` 或映射构造中途失败。为新字段明确“尚未分配”的状态；失败只回收已经取得所有权的对象。不要释放当前 CPU 仍在使用的页表或内核栈。

**用一次失败推演清理。** 假设 `allocproc` 已有 trapframe，创建新内核表时只拿到根和一个中间表页，分配下一个表页失败。列出“已经分配到的页”“还没分配成功的页”“仅建立了映射的页”，再沿每个返回 -1 或空指针的分支往回走。若退回 `UNUSED` 后指针仍指向已释放的根，下一次复用该槽可能比这次失败更晚才报错。`usertests execout` 则会在可用页很少时反复试 `exec`，有助于暴露失败清理问题。

## 5. 用户映射副本：四个同步入口

对每一个需要供新复制函数读取的普通用户页，目标关系是：两张表在相同 VA 上指向相同 PA，但内核侧的权限适合 supervisor 访问。**用户页表继续保留用户权限；修改的是内核侧副本。**

先让 `copyin_new` 所需映射工作，再接入 `copyinstr_new`。这可以把“映射不存在”与“字符串结束条件”两类问题分开定位。

| 入口 | 同步时机与常见遗漏 |
|---|---|
| `userinit` | 第一页建立后、进程可运行前准备好内核别名；它不是通过普通 fork 创建的 |
| `fork` | 子进程用户页复制完成后，以**子进程的物理页**建立子进程内核映射；不能照搬父进程的 PA |
| `exec` | 新映像准备成功后同步替换旧映射；失败时旧程序的用户页表和内核别名都应仍可用 |
| `sbrk` → `growproc` | 增长添加新页别名，收缩撤销已释放页的别名；只同步增长不够 |

**一个能区分“拷了内容”和“拷了错表”的小实验。** 假想父子最初在同一 VA 都有字符 A。用管道同步，让父进程先把自己的那一字节改为 B，子进程仍读出 A；再让子进程用 `write` 输出它自己那个地址的内容。如果用户态比较仍是 A，输出却是 B，应逐一核对子用户页、子内核别名、父用户页的 PA，而非只看两张表的 VA。同步信号用另一个缓冲区，别覆盖了被观察的字节。原始 `uvmcopy` 复制数据页，这里不是写时复制实验。见[第 7 讲 63:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3780)。

### 页粒度与字节大小

`p->sz` 按字节计，页表按页管理。`sbrk(1)` 有时不需要新物理页，有时会跨到下一页；收缩同样只回收完全不再需要的页。结合 `PGROUNDUP` 推导变化区间，防止重复映射末页触发 `remap`，或把仍含有效字节的页提前撤销。

<form class="rag-reel" id="mirror-edge" tabindex="-1" aria-labelledby="mirror-edge-title">
<div class="rag-toolbar">
<strong id="mirror-edge-title">只增减一个字节，为什么会动两张表？</strong>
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
<figure class="diagram" id="mirror-edge-full" title="全图 · 只画堆末尾的两页"><img src="assets/diagrams/mirror-edge.svg" width="488" height="362" alt="假定 0x3000 所在页是普通用户页。左右两表记录相同 VA 和 PA，中间真的只有一份数据。" /></figure>
<p><strong>只画堆末尾的两页</strong>假定 0x3000 所在页是普通用户页。左右两表记录相同 VA 和 PA，中间真的只有一份数据。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mirror-edge-1" title="1 / 4　恰好到页边界"><img src="assets/diagrams/mirror-edge-1.svg" width="488" height="362" alt="sz 是排他终点。大小为 0x4000 时，地址 0x4000 还不属于进程。" /></figure>
<p><strong>恰好到页边界</strong>sz 是排他终点。大小为 0x4000 时，地址 0x4000 还不属于进程。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mirror-edge-2" title="2 / 4　跨过边界"><img src="assets/diagrams/mirror-edge-2.svg" width="488" height="362" alt="增加一个字节后，用户表和内核表都要能解释新页首地址。检查两次翻译是否同落在 B。" /></figure>
<p><strong>跨过边界</strong>增加一个字节后，用户表和内核表都要能解释新页首地址。检查两次翻译是否同落在 B。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mirror-edge-3" title="3 / 4　撤销最后一个字节"><img src="assets/diagrams/mirror-edge-3.svg" width="488" height="362" alt="退回 0x4000 时整个末页不再需要。两边都不应再能通过这条映射访问 B，数据页只回收一次。" /></figure>
<p><strong>撤销最后一个字节</strong>退回 0x4000 时整个末页不再需要。两边都不应再能通过这条映射访问 B，数据页只回收一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mirror-edge-4" title="4 / 4　再增长一次"><img src="assets/diagrams/mirror-edge-4.svg" width="488" height="362" alt="分配器可能返回另一个物理页 C。若用户表指向 C，内核表或旧翻译仍指向 B，读到的就不是同一份数据。" /></figure>
<p><strong>再增长一次</strong>分配器可能返回另一个物理页 C。若用户表指向 C，内核表或旧翻译仍指向 B，读到的就不是同一份数据。</p>
</div>
</div>
</form>

把例子再改一次：`0x4001 → 0x4002`，两端向上取整都等于 `0x5000`，应新增 **0** 个页表叶项。若这一例就报 `remap`，先检查是否把上次已映射的末页又加了一次；若仅在 `0x4001 → 0x4000 → 0x4001` 报错，优先检查收缩时是否忘了撤掉别名。图里用的是假定存在的普通堆页，不表示 `init` 固定布局。

收缩后不能留下可用的旧别名：一旦物理页重新分给别的对象，旧别名就会指向别人的数据。修改正在使用的页表时，也要考虑本 hart 的旧翻译缓存；“PTE 已清零”不代表旧 TLB 项自动消失。

### exec 应保持成对提交

参考 `exec` 的原有原则：先构造候选映像，确认成功，再替换旧映像。加入内核副本后，这个原则仍成立。问自己：如果为新的内核别名分配页表页失败，旧用户程序还能否正常返回？如果新映像比旧映像小，旧映像尾部的别名是否也清理了？

不要因为优化了 `copyin` 就顺手把 `copyout` 也改成当前内核页表上的直接写。`exec` 会用 `copyout` 写入尚未成为当前映像的新页表，调用语义与当前进程的直接读取不同。

### 权限与保护页要分别想清楚

本实验不通过打开 `SUM` 来代替内核副本的权限处理。保留原用户页表的权限，确保内核副本没有妨碍 supervisor 读取的 `PTE_U`；同时不能给任意未映射地址凭空增加合法性。

教材 §3.6 的校注尤其重要：2020 用户栈保护页有物理页，只清除了用户表里的 `PTE_U`；内核栈保护页则没有有效映射。这意味着“在用户表中不允许用户访问”与“没有物理页”不是同一回事。`p->sz` 的范围检查也不能独自证明其中每页都具备用户权限。

在本分支的 `kernel/vmcopyin.c`，两个新函数**虽然保留了 `pagetable` 形参，函数体却没有用它走表**。它们读 `myproc()->sz`，接着直接访问 `srcva`。这带来一个不能掩盖的差别：旧 `walkaddr` 会逐页检查 `PTE_U`，这两个新函数没有这一步。若简单把用户栈保护页也变成可直接读取的内核别名，范围检查不会把它剔除；若在内核侧留下空洞而直接路径仍试图解引用，结果可能是内核缺页。不要把实验的直接复制描述成任意用户指针的完整权限验证。检查边界和必要的调用前提时，遵守原题的四个禁改文件约束。见[第 7 讲 78:00，保护页问题](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4680)。

<details><summary>父子刚 fork 完，两个物理页内容完全相同。为什么仅做一次 memcmp 看不出别名接反了？</summary>

数据相同不代表两条映射指向同一页。先让一方修改内容，并控制事件顺序，或直接比较两边的 PTE2PA；前者检验可见结果，后者定位是哪一条映射错了。

</details>

## 6. PLIC 是上限，CLINT 为什么先撞上？

原题把启动后内核所需的最低地址定为 **`PLIC = 0x0c000000`（192 MiB）**。它限定的是用户虚拟地址范围，不是机器的 RAM 容量。`kernel/memlayout.h` 指定的物理 RAM 区间从 `0x80000000` 开始，大小另为 128 MiB。用 `[0, newsz)` 画出实际占用的用户页，最后一个被覆盖的字节是 `newsz - 1`（非空时）；不能在 PLIC 起点建立普通用户页。原文用“小于 PLIC”描述进程大小，检查排他终点和页舍入时别把上界页一起映射。

<form class="rag-reel" id="device-overlap" tabindex="-1" aria-labelledby="device-overlap-title">
<div class="rag-toolbar">
<strong id="device-overlap-title">明明小于 192 MiB，为什么在 32 MiB 就 remap？</strong>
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
<figure class="diagram" id="device-overlap-full" title="全图 · 比较两段地址用途"><img src="assets/diagrams/device-overlap.svg" width="488" height="362" alt="上层是原始 kvminit 的设备地址，下层是假想的连续低地址别名。若两类映射原样共存，重叠处会争同一个 PTE。" /></figure>
<p><strong>比较两段地址用途</strong>上层是原始 kvminit 的设备地址，下层是假想的连续低地址别名。若两类映射原样共存，重叠处会争同一个 PTE。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="device-overlap-1" title="1 / 4　先看小进程"><img src="assets/diagrams/device-overlap-1.svg" width="488" height="362" alt="低地址区间到 24 MiB 时，还不能暴露 CLINT 的重叠。能启动 shell 远不足以验证布局。" /></figure>
<p><strong>先看小进程</strong>低地址区间到 24 MiB 时，还不能暴露 CLINT 的重叠。能启动 shell 远不足以验证布局。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="device-overlap-2" title="2 / 4　停在边界"><img src="assets/diagrams/device-overlap-2.svg" width="488" height="362" alt="半开区间到 32 MiB 为止，最后一个字节仍在 CLINT 之前。再多一个字节就会要求新页。" /></figure>
<p><strong>停在边界</strong>半开区间到 32 MiB 为止，最后一个字节仍在 CLINT 之前。再多一个字节就会要求新页。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="device-overlap-3" title="3 / 4　对照真实测试"><img src="assets/diagrams/device-overlap-3.svg" width="488" height="362" alt="sbrkmuch 要把总大小推到 100 MiB。若内核表原样保留 CLINT 恒等映射，低地址别名会撞上已经有效的槽。" /></figure>
<p><strong>对照真实测试</strong>sbrkmuch 要把总大小推到 100 MiB。若内核表原样保留 CLINT 恒等映射，低地址别名会撞上已经有效的槽。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="device-overlap-4" title="4 / 4　再查更高的界线"><img src="assets/diagrams/device-overlap-4.svg" width="488" height="362" alt="即便处理了较低地址的冲突，也不能让普通用户页占据 PLIC。图示越界只用于布局推演，不表示机器有这么多 RAM。" /></figure>
<p><strong>再查更高的界线</strong>即便处理了较低地址的冲突，也不能让普通用户页占据 PLIC。图示越界只用于布局推演，不表示机器有这么多 RAM。</p>
</div>
</div>
</form>

**这个矛盾在 2020 实验起点本身就能查到。** 舍弃“所有设备映射都同样需要”的假设，分别沿下列路径读代码：

| 位置 | 事实 | 排错含义 |
|---|---|---|
| `kernel/vm.c:kvminit`、`kernel/memlayout.h` | 初始内核表在 `[0x02000000, 0x02010000)` 恒等映射 CLINT，共 16 页；在 `0x0c000000` 起映射 PLIC，长 `0x400000`。 | 若第三阶段把初始表毫无区别地复制到每个进程，用户低地址扩到 32 MiB 以上就会撞上前者。 |
| `kernel/start.c:start`、`timerinit`，`kernel/kernelvec.S:timervec` | 启动时 `w_satp(0)`，在机器态配置 CLINT。机器态时钟向量用保存的比较寄存器地址安排下一次中断，再通知 supervisor。 | M 态定时器的物理设备访问和进程在 S 态所需的虚拟映射不是同一件事。把每一处实际访问归类，再决定第三阶段建表要保留哪些映射。 |
| `kernel/trap.c:devintr`、`kernel/plic.c` | S 态处理外部中断会经 `plic_claim`、`plic_complete` 读写 PLIC 寄存器。 | 不要把 PLIC 也当成只在开机时才用的映射，更不能靠跳过 `remap` 检查覆盖设备。 |
| `user/usertests.c:sbrkmuch` | 目标是**总大小** 100 MiB，即 `0x06400000`，不是再申请 100 MiB。逐页写，末字节写 99，缩一页再扩回，检查旧的 99 没有留存。 | 它小于 192 MiB，却跨过 32 MiB。把上限改成 CLINT 会使合法测试本身无法增长；对着初始表全盘照搬也会冲突。 |

**定位方法。** 在 `mappages` 触发 `panic("remap")` 前检查局部变量 `a`、传入的根 `pagetable` 与旧 `*pte`。若第一次冲突就是 `0x02000000` 且旧 PA 与 VA 相同，优先沿上述设备路径查；若是低地址堆末页，回到上一节的页舍入和收缩对照。若 `sbrk` 提早返回失败而根本没进 `mappages`，再区分上界校验过紧、分配器耗尽和失败回收遗漏。

上界也不能只在 `sbrk` 检查：`exec` 加载段后还会追加保护页和栈页。核对 `ph.vaddr + ph.memsz`、页对齐和追加页的运算宽度，不能让已回绕的候选大小混过去。第二阶段先验证原有内核映射，第三阶段再解决低地址重叠，别为避开冲突改动评分输入。

## 7. 溢出问题：按无符号算术推导

题目中的 `srcva + len < srcva` 检测的是相加回绕。对 64 位无符号数，加法结果按模 $2^{64}$ 计算：数学意义上跨过最大值的区间，其机器表示的终点可能变成一个很小的数。于是，“终点没有超过大小上限”不必然意味着整个区间合法。

自行构造官方要求的例子时：

1. 先读实验 `copyin_new` 的参数类型和前三项检查，记下当前进程大小这一前提。
2. 让起点满足第一项范围要求，再选能让 64 位和回绕的长度。
3. 同时列出数学和、截断后的机器和；把机器和代入第二项检查。
4. 最后验证第三项确实为真。不能只给出一对溢出的数，却让第一项已经把它拒绝。

本分支的 `srcva`、`len`、`max` 与 `p->sz` 都是 `uint64`。`copyin_new` 用逻辑或依次判断 **`srcva >= p->sz`、`srcva + len >= p->sz`、`srcva + len < srcva`**。尤其注意第二项是 `>=`，并非教科书中常见的 `>`。前两项已有一项成立就会返回，不是题目要你构造的情形。请自行给出能单独触发第三项的 64 位数值。

### 不回绕时也有一个容易看错的边界

假设缓冲区所在页已有合适的映射，`sz = 0x6000`，从 `0x5ff8` 开始读。长度 7 时终点为 `0x5fff`，三项都不挡；长度 8 时最后一个实际字节仍是 `0x5fff`，但**排他终点**已经等于 `sz`，给定函数仍拒绝。它比普通的半开区间包含判定更严格。此例不发生回绕，不能用来回答第三项检查的问题。

`copyinstr_new` 的停止条件又不同：逐字节读，须同时满足 `i < max` 和 `srcva + i < p->sz`，并且只有在界内读到 `\0` 才成功。若最后一个可读字节是 `x` 而不是零，起点合法也不能算有效字符串。两个函数均为**给定、禁改**的代码；新调用路径要与它们的实际语义相配。

<details><summary>把一串字节的最后一位从 x 换成零，可能只改变字符串复制的结果吗？</summary>

会。定长复制的范围判断只看地址和长度，不看内容；字符串复制却要在允许的范围内遇到结尾零。用长度不变、只改最后一个字节的对照，可以分离这两种错误。

</details>

## 8. 最小调试路线

以下是供学习者实际实现后执行的路线，不是本站已完成的测试：

1. 第一阶段核对官方 `vmprint` 格式及 `pte printout`。
2. 第二阶段用 `usertests` 验证内核页表生命周期；此时保留原复制逻辑，较容易定位切表和内核栈问题。
3. 第三阶段先接 `copyin_new`，再接 `copyinstr_new`，最后按[实验说明](#/c/mit-6.s081-2020/lab/pgtbl?v=zh)完成 `usertests` 和 `make grade`。

| 现象 | 优先查看 |
|---|---|
| 一切到进程就发生内核异常 | 内核代码、当前栈、调度器栈是否在切换前后都可访问；`satp` 编码是否正确 |
| 系统调用第一次读取用户指针就失败 | `userinit` 是否同步；当前是否真的使用该进程的内核表；内核副本的 `PTE_U` |
| fork 后读到父进程后来改写的数据 | 子进程内核别名是否错误地仍指向父进程 PA |
| exec 失败后原程序也坏了 | 是否在新映像完全准备好前破坏了旧别名 |
| sbrk 收缩后偶发读到异常内容 | 旧别名、TLB 和物理页释放的先后关系 |
| `freewalk: leaf` 或 `kfree` panic | 页表页与叶页是否混用释放路径；是否重复释放或把栈 VA 当 PA |
| 磁盘操作时 `kvmpa` 失败 | 栈映射策略是否与软件查表所用页表不一致 |

页异常中的 `sepc` 指向出错指令，`stval` 有助于看出所访问的地址。按官方提示在 `kernel/kernel.asm` 找指令，再检查当时实际生效的页表。不要靠修改 `kernel/vmcopyin.c`、`kernel/stats.c`、`user/usertests.c` 或 `user/stats.c` 消除测试失败。

### 从 usertests 的具体输入反推疑点

可以在 xv6 单独运行 `usertests copyin` 或 `usertests copyinstr3` 这类命令。看输出里真的出现了目标 `test 名称:`，不要只看结尾：本分支 `main` 按名称逐个匹配，拼错名称可能一个目标也没选中。即使单选，前后两次 `countfree` 也会让子进程反复 `sbrk(4096)`、触碰新页并经管道报告，故障可能发生在目标用例开始前；完整运行还会比较前后可分配页数。

| 名称 | 真实输入与检查 | 最先排查 |
|---|---|---|
| `copyin` | 以 `0x80000000` 和全 1 地址作为 8192 字节源，分别写文件、控制台和管道。普通文件不能非负返回，控制台与管道不能报告正长度。 | 只查用户地址是否碰巧在内核表里有效，会把内核自身的映射也当成用户数据。 |
| `copyinstr1` | 用同样两个非法地址作 `open` 的路径。 | 字符串在取第一个字节前有没有被挡住？ |
| `copyinstr2` | 路径前 `MAXPATH` 字节全为 `x`，零在下一字节；另有长达一页才遇到零的 `exec` 参数。 | 是否把恰好装满但没有终止符的缓冲区当作有效字符串？ |
| `copyinstr3` | 令用户区末端页对齐，只在最后一个字节写 `x`，从那里传入路径。 | 是否越过 `sz` 去下一页找零？ |
| `sbrkmuch` | 增长到 100 MiB、触碰各页、缩回和再扩张。 | 设备重叠、同步时的取整、释放和重新分配。 |

`grade-lab-pgtbl` 启动一次完整 `usertests`，用上述五项分别紧接 `copyout`、`copyinstr2`、`copyinstr3`、`truncate1`、`kernmem` 的输出片段查找 `OK`，各 5 分；另查 `ALL TESTS PASSED`，20 分。`copyout` 仍要正常工作，不是另一项要求改成直接写的任务。

### stats 为什么会影响自己测量的数字？

`count copyin` 在同一次启动中连续执行两次 `stats`，要求恰有两行 `copyin:` 和两行 `copyinstr:`，后一次分别比前一次多 **28** 和 **3**。这是评分器对特定环境的差值检查，不是 `copyin` 应该执行固定次数的规则。先用 `stats`、`stats` 观察原始数字，期间不要插入其他命令。

1. `kernel/vmcopyin.c` 在 `memmove` 成功路径之后才增加 `ncopyin`，但在字符串循环**之前**就增加 `ncopyinstr`，所以后者包括失败尝试。两处递增旁都留有关于锁的注释，不能把它们当成并发内部事件的严格审计日志。
2. `user/statistics.c` 打开 `statistics` 设备，`kernel/stats.c:statsread` 通过 `statscopyin` 取计数并格式化。`user/stats.c` 又逐字节 `write`，`kernel/console.c:consolewrite` 从用户地址逐字节复制。因此，**把第一次统计结果显示出来，也在增加下一次的计数**。
3. 做一个条件复算：若首份 `copyin` 两位数、`copyinstr` 一位数，则 `copyin: NN\n` 为 11 字节，`copyinstr: N\n` 为 13 字节，共 24。`sh` 再输出两字节提示符，下一次 `exec` 取 `argv[0]` 和终止指针又有两次 `fetchaddr`，于是 `24 + 2 + 2 = 28`。字符串这边，`exec` 取路径和参数字符串，再 `open` 设备名，共 3 次。这里的 `N` 只是占一位的数字，不是要写进程序的值。
4. **如果恰好差 1，先看数字位数和启动顺序。** 全部评分时 `pte printout` 先启动过一次，镜像里可以已有 `console` 和 `statistics`。全新镜像首次启动，`user/init.c` 若打开控制台失败，会多两次 `mknod` 和一次 `open`。这些路径也要复制字符串，可能让首份计数多占一位，因而改变输出字节数。先复核同一套完整评分环境，别在统计代码里加减常数。

另外三项是 `pte printout` 10 分、`answers-pgtbl.txt` 5 分、`time` 1 分；加上 `count copyin` 5 分及上面的五项和全测，脚本列项共 66 分。`gradelib.py:check_answers` 默认仅检查文件读取及去空白后的基本长度，答案内容仍需人工评阅；`time.txt` 按要求只填实际整数小时。完整流程见[实验说明](#/c/mit-6.s081-2020/lab/pgtbl?v=zh)，测试代码精读另见[第 7 讲资料](#/c/mit-6.s081-2020/lec/lec07?v=materials)。

<details><summary>usertests 全通过，但 stats 连续两次都不增长。先查统计设备，还是先查调用路径？</summary>

若能连续读出两项数字，先核对 `vm.c` 的两个入口是否真的走到给定的新函数。保留旧的软件遍历仍可能得到正确数据，却不会增加新函数内部的计数。反之，若连设备都打不开，再看 `init` 建节点和镜像是否复用了别的分支。

</details>

## 9. 选做的思考起点

- **大页：** Sv39 在更高层提前使用叶项时可形成 2 MiB 或 1 GiB 映射。除了少建页表页，还要考虑物理对齐、遍历如何识别高层叶项，以及部分撤销时怎么办；不能只改 `PGSIZE`。
- **突破 PLIC 上界：** 同一张表的同一 VA 不能同时表示用户数据和设备寄存器。先说明如何消除地址重叠，以及是否还能让 `copyin_new` 原样直接使用用户 VA，再谈扩大上界。
- **空指针触发异常：** 用户代码起点改到 4096 后，低地址会出现有意留下的空洞；检查加载、`userinit`、复制、释放和程序链接布局中的“从 0 连续存在”的假设。

## 来源与许可

- MIT 6.S081 Fall 2020 课程团队，[Lab: page tables](https://pdos.csail.mit.edu/6.S081/2020/labs/pgtbl.html)，[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。官方要求见[实验说明](#/c/mit-6.s081-2020/lab/pgtbl?v=zh)。题外的映射、诊断例、动画与自测为编者创作。教材 rev1 第 3 章中文资料及教材许可见[第 4 讲](#/c/mit-6.s081-2020/lec/lec04?v=materials)。
- `git://g.csail.mit.edu/xv6-labs-2020`，`pgtbl`，`773d70bb9c12e6e39932fce95228ced8b0fd58df`。静态核对 `kernel/{vm,vmcopyin,stats,proc,exec,trap,start,plic,virtio_disk,console}.c`、`kernel/{riscv,memlayout}.h`、`kernel/{kernelvec,trampoline}.S`、`user/{usertests,init,statistics,stats,sh}.c`、`Makefile`、`grade-lab-pgtbl` 和 `gradelib.py`。xv6 源码版权归 Frans Kaashoek、Robert Morris、Russ Cox 与 MIT，按仓库 `LICENSE`（MIT）授权。
- 统计差值按源文件和评分条件推演，不是实测输出。未运行 QEMU、`usertests`、评分或提交命令。
