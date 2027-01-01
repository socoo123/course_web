---
source: MIT 6.S081 2020 cow 题面、xv6-labs-2020 cow f7e8bfc、教材 rev1 §4.6
license: 编者推导与原创图解；实验分支 MIT 许可，课程网站 CC BY 3.0 US
status: 静态核对 cowtest、usertests、评分脚本及内核路径；未运行实验
---

# COW：只读共享之后，谁还在写这页？

**假设子进程的用户代码一次也没写 `buf`，父进程的 `buf[0]` 却从 99 变成 0。只给写缺页下断点，为什么一次也抓不到这次写？** `user/cowtest.c` 的 `filetest` 就把这个问题放在最后：子进程调用 `read`，实际改内存的是内核。更早还有一次写，改的甚至不是 `buf`。

先按 `cow` 分支 `f7e8bfc` 分开检查**映射权限、物理页寿命、两类写入入口**。本页给出观察与推导，官方任务和示例见[实验说明](#/c/mit-6.s081-2020/lab/cow?v=zh)。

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

## 1. 先区分两个层面的状态

一份 COW 状态至少要回答两个问题：

| 所在位置 | 回答的问题 | 典型信息 |
|---|---|---|
| 每个映射的 PTE | 这个虚拟页为什么不可写？是否允许在写入时解除 COW？ | V、U、W，以及软件 COW 标记 |
| 每个物理页的元数据 | 还有多少拥有者需要这份内容？现在能不能回收？ | 按物理页索引的引用计数 |

`W=0` 并不自动等于 COW。真正只读的页不能因一次写异常而变为可写；guard page 即使有物理映射，也不能恢复用户访问权限。**COW 标记描述恢复写权限的资格，引用计数描述物理页的寿命。**

对原来可写的普通用户页，简化状态变化是：

| 时刻 | 父映射 | 子映射 | 物理页 |
|---|---|---|---|
| fork 前 | A，可写 | 无 | A 的引用数为 1 |
| fork 后 | A，不可写、COW | A，不可写、COW | A 的引用数为 2 |
| 子进程第一次写后 | A，不可写、COW | B，可写、非 COW | A 为 1，B 为 1 |

这是编者推演，非实际测试记录。最后一行没有自动把父映射恢复为可写：更新引用计数不会自动寻找并修改另一张页表。如果还有第三个共享者，更不能无条件放开父映射。

把例子扩到三代再问：孙进程没写过这一页，它的 PTE 要不要保留 COW 标记？若在第二次 `fork` 时只检查当前 W 位，会从已经写保护的页丢失写入资格。对照 [LEC 8 · 51:00 区分只读与 COW](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t3060)及 [§4.6 教材精读](#/c/mit-6.s081-2020/lec/lec08?v=materials)。

<form class="rag-reel" id="cow-three" tabindex="-1" aria-labelledby="cow-three-title">
<div class="rag-toolbar">
<strong id="cow-three-title">再 fork 一次：三代写入同一虚拟页</strong>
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
<figure class="diagram" id="cow-three-full" title="全图 · 隔离后仍可能缺页"><img src="assets/diagrams/cow-three.svg" width="480" height="360" alt="A 的用户只剩父亲，PTE 却仍是 COW。一次引用计数变化不会主动替其他进程改页表。" /></figure>
<p><strong>隔离后仍可能缺页</strong>A 的用户只剩父亲，PTE 却仍是 COW。一次引用计数变化不会主动替其他进程改页表。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cow-three-1" title="1 / 5　从一个可写页出发"><img src="assets/diagrams/cow-three-1.svg" width="480" height="360" alt="只看一张普通数据页。计数忽略内核长期存在的直接映射，不把它当成第二个拥有者。" /></figure>
<p><strong>从一个可写页出发</strong>只看一张普通数据页。计数忽略内核长期存在的直接映射，不把它当成第二个拥有者。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cow-three-2" title="2 / 5　两张页表共享 A"><img src="assets/diagrams/cow-three-2.svg" width="480" height="360" alt="若父映射还是可写，父亲下一次写就会直接改变孩子看到的结果。" /></figure>
<p><strong>两张页表共享 A</strong>若父映射还是可写，父亲下一次写就会直接改变孩子看到的结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cow-three-3" title="3 / 5　再传一代"><img src="assets/diagrams/cow-three-3.svg" width="480" height="360" alt="孩子页表中 W 已是零。仅凭当前 W 决定孙子能不能在写时复制，会漏掉这个已标记的页。" /></figure>
<p><strong>再传一代</strong>孩子页表中 W 已是零。仅凭当前 W 决定孙子能不能在写时复制，会漏掉这个已标记的页。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cow-three-4" title="4 / 5　孙子取得副本 B"><img src="assets/diagrams/cow-three-4.svg" width="480" height="360" alt="孙子写入后，父与子仍共享 A。这时绝不可顺手放开父亲的写权限。" /></figure>
<p><strong>孙子取得副本 B</strong>孙子写入后，父与子仍共享 A。这时绝不可顺手放开父亲的写权限。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="cow-three-5" title="5 / 5　子再取得副本 C"><img src="assets/diagrams/cow-three-5.svg" width="480" height="360" alt="只有发生写入的映射改了去向。父亲下次写 A 时再决定复制还是在独占条件下恢复。" /></figure>
<p><strong>子再取得副本 C</strong>只有发生写入的映射改了去向。父亲下次写 A 时再决定复制还是在独占条件下恢复。</p>
</div>
</div>
</form>

## 2. 先画出需要贯通的路径

按下面的顺序阅读自己 `cow` 分支里的函数，并写下每个函数的输入、成功结果和失败后保留的状态。

| 文件与函数 | 要回答的问题 |
|---|---|
| `kernel/proc.c`：`fork` | 什么时候创建子页表，什么时候才允许子进程运行？失败由谁清理？ |
| `kernel/vm.c`：`uvmcopy` | 哪些叶子映射被共享？如何保留已有权限与 COW 状态？ |
| `kernel/trap.c`：`usertrap` | 怎样识别用户写缺页，并拒绝不属于 COW 的错误？ |
| `kernel/vm.c`：`copyout` | 内核向用户缓冲区写入时，怎样先确保目的页可以私有写入？ |
| `kernel/kalloc.c`：`kinit/freerange/kalloc/kfree` | 计数初值由谁建立，谁增减，何时允许修改空闲链表？ |
| `kernel/vm.c`：`uvmunmap/uvmdealloc/uvmfree` | 缩小地址空间、释放旧映像和进程回收，是否都正确放弃页引用？ |
| `kernel/riscv.h`、`kernel/trampoline.S` | PTE 位和地址怎样转换？更新映射后，返回用户态怎样处理旧翻译？ |

**版本差异。** 此分支 `vm.c:uvmalloc` 固定给普通新页 R/W/X/U；`exec` 没有按 ELF 段参数逐段设权，保护页由 `uvmclear` 清 U。本题分析“真正只读页”是在区分权限语义，不是在声称分支已把所有用户正文映成只读。`riscv.h` 的 `PTE_FLAGS` 取低 10 位，RSW 在其中。分支没有课堂演示里的 `cowfault` 接口，也没有 lazy 实验的稀疏堆改动。不要给本来应当连续的 `[0,sz)` 默默吞掉损坏的页表项。

### 先算清 simple 为什么第一轮就会失败

`kernel/memlayout.h` 给出 `PHYSTOP − KERNBASE = 128 MiB`，合 32768 页，并非全是空闲页。`simpletest` 先作整数除法再乘二，申请 `(134217728 / 3) * 2 = 89478484` 字节，每隔 4096 字节写入自己的 PID。从页对齐的旧堆顶出发，这段触及 **21846 页**；光再来一份相同的数据就要合计 43692 页，还没算程序、页表或内核。把页表复制推迟到第一次写才做并不是这里的目标：`fork` 后子进程仍要有能翻译地址的独立页表。

宿主 `make qemu`，进入 xv6 后运行 `cowtest`。若先看到 `sbrk(...) failed`，应查父进程分配或泄漏；若是 `simple: fork() failed`，区分 `allocproc`、子页表页分配与 `uvmcopy` 中是否还在分配数据副本。第一轮子进程直接退出，父进程 `wait(0)` 后退掉这一段，第二轮复用相同压力。观察这段用户数据的新增分配，别把子 trapframe、页表页和用户栈首次写也算成整段复制。

## 3. 给物理页记账：哪一次释放才能入链？

### 建立一张“事件账本”

在改代码前，列出每一种所有权变化：

| 事件 | 记账义务 |
|---|---|
| 分配器交出一页 | 建立一个初始引用 |
| 子页表新增一个共享映射 | 给被共享的物理页增加一次引用 |
| COW 写入改用新页 | 新页保留自己的初始引用，旧页失去故障映射的一个引用 |
| 解除一个拥有物理页的映射 | 放弃一次引用；最后一个引用消失才真正回收 |
| 构造子页表中途失败 | 只撤销已经取得的引用，尚未取得的不能减，已撤销的不能再减 |

把记账责任集中在明确的接口上。例如，如果 `kfree` 已负责“减引用，归零才回收”，调用方就不应先减一次再调用它。每条成功和失败路径都应能在账本中解释。

### 三个容易漏掉的边界

**初始化不是普通释放。** 本分支 `kinit → freerange` 从向上对齐的 `end` 扫到 `PHYSTOP` 之前，直接把可用页交给 `kfree`，此前没有先 `kalloc`。如果新的 `kfree` 以“已有一个引用”为前提，初始化也必须建立相容的计数状态，否则可能计数下溢或整机无页可分配。

**分配器不只分配用户数据页。** 页表页、内核栈、管道缓冲区也使用它。若计数统一放在分配器，口径应是“分配出去的拥有权，加上后来新增的共享引用”，不是在每一个瞬间机械统计用户 PTE。内核长期存在的直接映射不是需要为每次分配额外加一的用户所有者。

**不要只数 `PTE_U` 为 1 的页，却共享了更多页。** `uvmcopy` 会遍历 `sz` 范围的有效映射，包括被清除 U 位的栈保护页。凡是实际共享的分配器页，都要有对应寿命管理；但共享一个 guard page 并不赋予用户访问权。相反，`proc_freepagetable` 对 `TRAMPOLINE`、`TRAPFRAME` 用的是 `do_free=0`：前者是内核代码，后者由 `freeproc` 单独释放。不能给每个被清掉的 PTE 一律扣一次。

计数的下标来自物理页身份，不是用户虚拟地址。使用绝对页号或相对物理基址的页号都可以，前提是数组容量和下标口径一致；原页容量举例的量纲问题见实验说明的校注。

### 同步与真正回收的时点

多个 CPU 可能同时操作同一个物理页的引用。计数的读取、增减以及决定“最后一个引用消失”的动作，需要一致的锁规则；若计数与空闲链表分别加锁，先写清锁顺序，避免同一路径重复获取同一把自旋锁。

原 `kfree` 中用于发现悬空引用的垃圾填充，会真的覆盖页内容。它必须等到该页可以真正回收时才做。**先 `memset`，再发现还有其他引用并返回，已经太晚了。**

用分配器两端的页号检验口径：相对 `KERNBASE`，最后一张页的下标为 `32767`，`PHYSTOP` 自身不能入表。若改用绝对页号，同一项是 `0x87fff` 而非 `32767`。画一次双核交错：初值 2，两个释放者若都读到 2 再各写回 1，账上会永远多一份；只锁空闲链表挡不住这次丢失。反过来，在计数归零前填入 `0x01`，即使事后没有入链，也已破坏另一个进程的代码或数据。对照 [LEC 12 · 51:00 填垃圾](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3060)、[57:00 启动释放](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3420)。

## 4. 让 uvmcopy 建立正确的共享

逐页处理时，先问：这项映射原来可写、已经是 COW，还是原本就不可写？

- 对应当转为 COW 的可写映射，父子都必须撤去写权限；只修改子页表不能阻止父进程破坏共享内容。
- 已经是 COW 的父映射再次 fork 时，仍需把这个状态传给新子进程，并为新增共享记账。
- 原本不可写且不是 COW 的映射，保持它原有的保护语义；不要因为所有页都走同一个循环就给它恢复写入的资格。
- 保留与本次修改无关的权限。尤其不要用一组固定 R/W/X/U 位覆盖旧权限，意外放开 U 或 X。

每次成功建立子映射与增加引用必须成对；页表层级本身仍可能需要分配，COW 不意味着 fork 绝不会内存不足。中途失败时，已经映射的页、当前页和尚未处理的页要分别考虑，避免泄漏或重复释放。

如果失败后父映射仍然保留 COW，只要计数正确、写入时仍可正确处理，并不意味着必须为了恢复原貌而找回全部写权限。判断标准是语义和所有权是否一致，而不是位模式是否完全回到调用前。

### 用第 513 个映射检验回滚

假设父进程从 VA 0 起有至少 513 页，子进程已建好前 512 个叶映射。第 513 页的 VA 是 `0x200000`，需要另一张底层页表。若此时 `walk(..., 1)` 失败，`vm.c:334` 原有 `err` 只撤去 `i / PGSIZE` 个已经安装的映射。当前物理页如果已经预增计数却没有装成功，这份临时所有权要另算；若原本打算安装成功才增，此刻绝不能扣掉父进程仅有的那份。基础代码里释放“刚分配的私有副本”的语句也不能直接套在借来的父页上。

`proc.c:271` 在 `uvmcopy` 成功**之后**才设 `np->sz`。失败时 `freeproc(np)` 会经 `proc_freepagetable` 撤特殊映射、递归清中间表；它不能用尚为零的长度替你回收所有已装的用户叶。错误地保留叶项会撞上 `freewalk: leaf`。在调试副本对这个特定子映射模拟一次建表失败，比较 `fork` 前、返回失败后 511/512 号页的计数和父页内容，再让父进程写一次；撤掉故障注入后重试正常 `fork`。不要让失败注入影响系统启动。

<form class="rag-reel" id="cow-rollback" tabindex="-1" aria-labelledby="cow-rollback-title">
<div class="rag-toolbar">
<strong id="cow-rollback-title">建表失败：临时计数与已装前缀分开退</strong>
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
<figure class="diagram" id="cow-rollback-full" title="全图 · 一笔在表内，一笔在表外"><img src="assets/diagrams/cow-rollback.svg" width="480" height="360" alt="图只画边界两页，页号从 0 算。假设先取得共享引用，再试装子映射。B 的第二份并没有对应的子 PTE。" /></figure>
<p><strong>一笔在表内，一笔在表外</strong>图只画边界两页，页号从 0 算。假设先取得共享引用，再试装子映射。B 的第二份并没有对应的子 PTE。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cow-rollback-1" title="1 / 4　先看成功的邻页"><img src="assets/diagrams/cow-rollback-1.svg" width="480" height="360" alt="A 的两份都有映射。此前整张底层表已用满，下一页跨过 2 MiB 边界。" /></figure>
<p><strong>先看成功的邻页</strong>A 的两份都有映射。此前整张底层表已用满，下一页跨过 2 MiB 边界。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cow-rollback-2" title="2 / 4　预先持有 B"><img src="assets/diagrams/cow-rollback-2.svg" width="480" height="360" alt="计数里已包含将交给孩子的一份。此时还不能用扫描子 PTE 的方式找回这份所有权。" /></figure>
<p><strong>预先持有 B</strong>计数里已包含将交给孩子的一份。此时还不能用扫描子 PTE 的方式找回这份所有权。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cow-rollback-3" title="3 / 4　让建表失败"><img src="assets/diagrams/cow-rollback-3.svg" width="480" height="360" alt="没有得到新底层表，B 没装上。按已成功的页数撤销前缀，只能找到 A。" /></figure>
<p><strong>让建表失败</strong>没有得到新底层表，B 没装上。按已成功的页数撤销前缀，只能找到 A。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cow-rollback-4" title="4 / 4　对账再看父页"><img src="assets/diagrams/cow-rollback-4.svg" width="480" height="360" alt="归还 B 的临时份，撤已装前缀，父页各留一份。若采用安装成功才计数的协议，则没有这笔临时份。" /></figure>
<p><strong>对账再看父页</strong>归还 B 的临时份，撤已装前缀，父页各留一份。若采用安装成功才计数的协议，则没有这笔临时份。</p>
</div>
</div>
</form>

## 5. 写缺页：验证、准备、切换，再重试

先把异常的三个字段分开：`scause` 是原因，`stval` 是访问失败的虚拟地址，`sepc` 是故障指令的地址。普通用户 store 触发的写缺页是 `scause=15`；不能把所有异常都送进 COW 处理。

可把单页处理设计成一个明确的内部操作，供 `usertrap` 和 `copyout` 复用。设计时回答以下问题即可，不必先写整个函数：

1. **验证：** 地址是否在可处理的用户范围？查找前是否满足 `walk` 的地址限制？PTE 是否存在、有效、允许用户访问，并具有 COW 写入资格？
2. **准备：** 以故障地址向下对齐得到页起点；在旧页仍有有效引用时，分配新页并复制完整一页。
3. **切换：** 使当前进程的该项映射指向新内容，恢复应有写权限，结束这项映射的 COW 状态，同时保持其他权限。
4. **结账：** 当前映射不再需要旧页时，放弃旧引用。任何准备失败都不能先破坏旧映射、遗失旧引用或留下无人持有的新页。

本版 `mappages` 会对已有有效映射报 `panic("remap")`，因此“安装新页”不能不加思考地再映射一次。无论选择直接修改叶子 PTE 还是组织解除／建立映射，都要保证旧内容寿命和失败路径的责任清楚。特别测一次写页尾而读页首：若只复制故障字节附近的数据，未改的字节也会丢失。

处理成功后，**返回原来的故障指令重试，不能像 `ecall` 分支那样把 `epc` 加 4**。COW 缺页时内存耗尽，官方要求终止进程；非法地址和非 COW 保护错误也不能靠随意分配一页“修好”。

核对翻译缓存的生效时点：`trampoline.S` 在切回用户页表时执行 `sfence.vma`。不要认为改了内存中的 PTE，CPU 的旧翻译就立即自动失效，也不必凭空引入通用多核 TLB 广播方案。

**可选优化：** 若可靠地确认物理页仅剩当前映射的一个引用，且该映射确实有 COW 写入资格，可以考虑原地恢复写权限，省去一次分配复制。引用数为 1 本身并不赋予写权限；先把基础方案做正确，再考虑这一优化及其同步前提。

## 6. copyout 是另一条写入入口

用户态 store 使用用户页表，因此会受到 COW 写保护。`vm.c:95–112` 的 `walkaddr` 检查地址上限、路径、V 和 U，却不检查 W。`copyout` 软件查出 PA 后，通过内核直接映射写物理页，不会自动触发用户 COW 缺页。

因此，它对每个目标页都需要先遵守同一套“允许写入并取得私有内容”的规则，再复制本页对应的那段字节。

要特别留意三点：

1. **分裂后重新取得目的 PA。** 处理前缓存的物理地址仍指向旧共享页，不能继续用它写入。
2. **每跨一页重新判断。** 一个缓冲区可能跨越普通可写页和 COW 页，只检查第一个地址不够。
3. **输入检查跟着接口变化走。** 参考 `walkaddr` 对 `va >= MAXVA` 返回失败，而 `walk` 会 panic。改用能取得 PTE 的低层函数后，要接过它的调用前提。保持 `copyout` 的失败返回约定，调用者再按自身系统调用语义处理；不要把“任何坏用户指针”变成内核 panic。

复用操作应使用传入的页表，不要暗中假定目标永远是 `myproc()->pagetable`。这能保持 `copyout` 本来的接口含义。读入内核的 `copyin` 不会修改共享用户页，COW 的“写前分裂”不能机械地套到读操作上。

### `filetest` 为何先查 fd，再查 buf？

不妨只演练前两轮。假定开始时只有 0、1、2 打开，第一轮 `pipe` 得到 3、4，`fork` 后孩子暂时睡眠。父进程第二轮还没关闭原来的管道，此时 `fdalloc` 选出 5、6。**孩子的 fd 表是在第一轮复制的，它并没有 5、6。** `fds` 却只是用户空间里的两个整数。若 `sys_pipe` 绕开 COW 把新数值写进父子共享的页，孩子醒来时可能拿着 5 找第一轮的管道。`sys_read` 先调用 `argfd`，这个错误甚至到不了 `fileread`。这是一种可能的时序，不是每次调度都会出现同一 fd。

<form class="rag-reel" id="cow-fds" tabindex="-1" aria-labelledby="cow-fds-title">
<div class="rag-toolbar">
<strong id="cow-fds-title">filetest：在 read 之前就可能写错</strong>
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
<figure class="diagram" id="cow-fds-full" title="全图 · 错误现场：拿着 5 查旧表"><img src="assets/diagrams/cow-fds.svg" width="480" height="360" alt="第一轮孩子只继承管道 3、4。即使它的内核 fd 表完全正确，看到父亲的新整数也会让 read 在入口失败。" /></figure>
<p><strong>错误现场：拿着 5 查旧表</strong>第一轮孩子只继承管道 3、4。即使它的内核 fd 表完全正确，看到父亲的新整数也会让 read 在入口失败。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cow-fds-1" title="1 / 5　第一轮 pipe"><img src="assets/diagrams/cow-fds-1.svg" width="480" height="360" alt="初始只有 0、1、2 打开。内核先分配两个槽，再把编号写回用户数组。" /></figure>
<p><strong>第一轮 pipe</strong>初始只有 0、1、2 打开。内核先分配两个槽，再把编号写回用户数组。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cow-fds-2" title="2 / 5　孩子暂时睡眠"><img src="assets/diagrams/cow-fds-2.svg" width="480" height="360" alt="fork 复制的是 fd 表项，指向相同的打开对象；装有 fds 的用户数据页暂时也共享。" /></figure>
<p><strong>孩子暂时睡眠</strong>fork 复制的是 fd 表项，指向相同的打开对象；装有 fds 的用户数据页暂时也共享。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cow-fds-3" title="3 / 5　父亲继续第二轮"><img src="assets/diagrams/cow-fds-3.svg" width="480" height="360" alt="分配新槽不会自动出现在第一轮孩子的 fd 表里。此时先观察 sys_pipe 即将写入哪个物理页。" /></figure>
<p><strong>父亲继续第二轮</strong>分配新槽不会自动出现在第一轮孩子的 fd 表里。此时先观察 sys_pipe 即将写入哪个物理页。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cow-fds-4" title="4 / 5　故障分支"><img src="assets/diagrams/cow-fds-4.svg" width="480" height="360" alt="若直接写共享 PA，孩子醒来查到 fds[0] 为 5。错误发生在 argfd，尚未开始传送管道数据。" /></figure>
<p><strong>故障分支</strong>若直接写共享 PA，孩子醒来查到 fds[0] 为 5。错误发生在 argfd，尚未开始传送管道数据。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="cow-fds-5" title="5 / 5　回到写回前，换条路径"><img src="assets/diagrams/cow-fds-5.svg" width="480" height="360" alt="对照正确的隔离结果：父亲拿到 5、6，孩子仍看到 3、4。接下来还要检查读数据时对 buf 的另一笔写。" /></figure>
<p><strong>回到写回前，换条路径</strong>对照正确的隔离结果：父亲拿到 5、6，孩子仍看到 3、4。接下来还要检查读数据时对 buf 的另一笔写。</p>
</div>
</div>
</form>

四轮原测试还会把 `i` 经管道送给各自的孩子。孩子 `sleep(1)` 后读取 `sizeof(i)` 字节，稍后检查整数等于本轮的 `i`。父亲等完四个孩子检查状态，并要求自己的 `buf[0]` 仍为 99。**两类失败分别看这些点：**

| 观察 | 查哪次写 | 有判别力的读数 |
|---|---|---|
| `error: read failed` | `sysfile.c:477–478` 两次 `copyout` 写 `fds`；再看 `argfd` | 孩子传入的 fd 在它自己的 `ofile` 中是否有对应文件？若没有，先追父亲后续的 `pipe`。 |
| `read the wrong value` 或 `child overwrote parent` | `pipe.c:120–122` 持管道锁逐字节 `copyout` 到 `buf` | 回写前后比较同一 VA 的父子 PA；对照最后 `memmove` 使用的 PA。读到了正确字节数也可能污染共享内存。 |
| 复制失败后锁住或 panic | `proc.c:423` 的 `wait(&xstate)` 也在持父子锁时 `copyout`；`sys_pipe` 的失败会撤销两个 fd | 底层不能在这些自旋锁内直接 `exit`。分裂失败保持原映射，返回错误让上层解锁、清理；普通用户写缺页 OOM 才按题面终止进程。 |

另查 `filestat`、`readi → either_copyout`、控制台读，以及 `exec.c:86,97` 在新表上压参数。做一个编者反例：父子共享连续两页，孩子先写第一页使其私有化，再把跨页的 8 字节文件读到页尾前 4 字节。若父亲只看到后四字节被改，错误是没有逐页判断或第二页仍用了旧 PA；不能靠检查首地址解决。课堂对照：[LEC 12 · 66:00 fd 的污染](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3960)和 [75:00 重取 PA](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t4500)。

## 7. 按现象定位责任，按官方层级验收

下面是编者整理的排错入口，不是已经执行的测试结果，也不是对评分器内部断言的描述。

| 现象 | 优先核查 |
|---|---|
| 启动即 panic 或没有可分配页 | `freerange` 与新的计数初始状态是否一致 |
| 仍是 `simple: fork() failed` | 是否仍复制数据页；是否泄漏；页表分配失败有无正确清理 |
| 用户不断在同一地址写缺页 | COW 标记、W 位、新 PA 和返回 PC 是否配套 |
| 出现非法指令或无关进程数据损坏 | 是否提前释放共享页，或在归零前填垃圾 |
| 开始能运行，重复 fork／退出后耗尽内存 | COW 分裂、解除映射和失败回滚是否都减少旧引用 |
| `file` 相关失败或莫名其妙的 fd 错误 | 内核写回是否绕过 COW；分裂后是否还使用旧 PA |
| `cowtest` 通过但 `usertests` 导致 `walk` panic | 超大地址与无效用户映射检查是否在调用底层函数前完成 |

本地动手时的顺序：先在干净的 `cow` 分支构建启动；再在 xv6 shell 运行 `cowtest`、`usertests`；最后退出 QEMU，在宿主实验目录运行 `make grade`。前两项都必须完整通过，不要看到 `simple: ok` 就停止。官方成功输出见实验说明，共同验收与提交手续见[公共资料「实验的共同验收与提交步骤」](#/c/mit-6.s081-2020)。

若想加少量自己的诊断，优先围绕上述不变量：父子分别写同页后互不影响；共享者退出后剩余内容仍正确；重复创建／回收不持续丢页；内核向跨页用户缓冲区写回仍保持隔离。这些是编者建议，不是新增官方评分项目。

### 对照原测试，区分进程退出和测试失败

- `threetest` 的申请量是 32 MiB。父亲逐页写 PID；孩子写前一半为 `9999`；孙子写前约五分之四为自己的 PID 并自检。从页对齐基址分别触及 8192、4096、6554 页。不能把三者相加当同时驻留量：调度与最后一个共享者是否原地转写都会影响峰值。
- 孙子在自检成功后源码仍写 `exit(-1)`，孩子没有等待它；父亲 `wait(0)` 收直接子进程，`sleep(1)` 后查自己的数据。不能把每个 `-1` 都解释成 COW 故障。`user/init.c` 在循环里收孤儿但不打印 `zombie!`。`grade-lab-cow` 整行匹配两次 `simple: ok`、三次 `three: ok`、`file: ok`；原题含 `zombie!` 的输出与此脚本不同。
- 在 xv6 单独试 `usertests copyin`、`usertests copyout`、`usertests pgbug`。前两项拿 `0x80000000` 和全 1 地址试文件、管道等路径：前者仍小于 `MAXVA`，却不是这个小进程的合法用户页；后者查表前就要拦下。`pgbug` 用高位很大的地址试 `exec` 和 `pipe`，可发现截断。`usertests` 前后还用 `countfree` 实际触页比较可用量。评分脚本在总通过行之外还分段查 `copyin`、`copyout`；两个 Python 函数虽然同名，`gradelib.py` 的装饰器已各自注册。最后另查 `time.txt`。

## 8. 两项选做怎样开始思考？

**同时支持 lazy 与 COW：** 先区分“没有实际物理页、但地址合法”和“已有共享内容、暂时不可写”。两者的首次访问所需内容分别是新零页与旧页副本，不能合成一个无条件分配分支；复制与回收路径还要接受合法空洞。这是官方选做，不是必做任务的起点。

**测量与优化：** 先固定工作负载，再比较复制字节数与物理页分配次数。明确统计的是用户内容复制、全部内核复制，还是某个函数中的复制；分配次数也要注明是否包含页表等内核页。可以对比 fork 后立即 exec 与 fork 后写遍内存，解释收益差异。复制量下降不等于总运行时间同比下降，缺页本身也有成本。

## 9. 自测

<details><summary>引用数从 2 变为 1，为什么剩下的进程还会写缺页？</summary>

计数变化不修改剩下那份 PTE。该映射仍可能不可写且带 COW 标记；下一次写入才进入处理，届时可以按设计复制或确认独占后恢复写权限。

</details>

<details><summary>已经复制了一页，为什么不能立刻无条件把父进程的原页设为可写？</summary>

该物理页还可能被其他孩子或后代共享。当前进程只负责自己改用新页的这次状态变化，不能假设原页从此只有父进程使用。

</details>

<details><summary>copyout 调用了 COW 处理却仍污染父进程，可能遗漏什么？</summary>

它可能仍使用处理前缓存的旧 PA，或者只检查了跨页缓冲区的第一页。应逐页准备写入，使用更新后的目的映射。

</details>

<details><summary>fork 中途失败后，哪些东西必须成对恢复？</summary>

已经成功取得的子映射和共享引用必须撤销；未取得的不能减，局部失败已经撤销的不能再减。新分配而未交给任何映射的页也要回收。父进程保留的映射必须仍有有效引用和正确权限语义。

</details>

## 来源、版本与实际阅读范围

- **L-COW：** MIT 课程团队，[2020 COW 实验](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html)，全文 HTML 与文本已读；四步方案和五条提示是官方内容，本文组织方式、状态表、诊断与自测为编者提炼。[课程网站 CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。
- **教材与课堂：** Russ Cox、Frans Kaashoek、Robert Morris，[xv6 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)（2020-08-31）§4.6，印刷页 46–47，教材另按 MIT 许可。相关讲解可查 [LEC 12 笔记](#/c/mit-6.s081-2020/lec/lec12?v=notes)和[测试精读](#/c/mit-6.s081-2020/lec/lec12?v=materials)。
- **分支：** MIT PDOS `git://g.csail.mit.edu/xv6-labs-2020`，`cow` 提交 `f7e8bfc8393ac6e43ba2dd48e021ba68ce827d8b`；`user/{cowtest,usertests,init}.c`、`kernel/{kalloc,vm,trap,proc,sysfile,pipe,file,exec}.c`、`riscv.h`、`memlayout.h`、`trampoline.S`、`grade-lab-cow`、`gradelib.py`。代码按仓库 `LICENSE`（MIT，© 2006–2019 Frans Kaashoek、Robert Morris、Russ Cox / MIT），不是教材快照或课堂工作树。
- 图为编者自绘，调度顺序和地址示例是推演。没有编译、启动 QEMU、运行 GDB、评分或提交。
