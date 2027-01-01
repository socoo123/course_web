---
source: MIT 6.S081 2020 lazy 题面、xv6-labs-2020 lazy b34ddc9、教材 rev1 §4.6
license: 编者推导与原创图解；实验分支 MIT 许可，课程网站 CC BY 3.0 US
status: 静态核对 lazytests、usertests、评分脚本与内核路径；未运行实验
---

# Lazy：谁第一次碰到了这页？

**把 `sbrk` 改得不再分配物理页，输入 `echo hi` 却先死在 `0x4008`。到底是 `echo` 写坏了一个指针，还是 shell 连命令都没解析完？** 先不要改地址常数。用题面给出的 `sepc` 和 `stval` 分别找一条指令和一个字节，然后再查是谁试图收回根本没分配的页。

以下按 `lazy` 分支 `b34ddc9` 推理，正式任务见[实验说明](#/c/mit-6.s081-2020/lab/lazy?v=zh)。三轮验证依次问：谁申请、谁触碰、谁最终释放？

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

## 1. 把“获准使用”与“已经有物理页”分开

惰性分配改变的是一个旧假设：**`p->sz` 以下不再处处都有物理页。** `sbrk` 成功只表示进程的逻辑地址范围增长；对应的数据页可以等到实际使用时再分配。

| 状态 | 逻辑含义 | 页表可能是什么样 |
|---|---|---|
| 合法、尚未触碰的堆页 | 地址已获准使用，尚无数据页 | 叶 PTE 无效，甚至整段中间页表都不存在 |
| 已实际分配的用户页 | 数据页已存在 | 有效叶项，具有用户及所需访问权限 |
| 栈保护页 | 明确不允许用户访问 | 本分支 `exec → uvmclear` 使 V=1、U=0 |
| 申请范围之外 | 没有分配依据 | 不应因为缺页就补成合法内存 |

“没有找到用户可访问的 PA”并不能唯一说明是第一种情况。惰性分配需要结合**地址范围、页表状态与访问类型**判断。

假设编者示例中旧堆顶是 `0x4000`，调用 `sbrk(3 * 4096)` 后新堆顶为 `0x7000`。此时三页都可保持未映射。第一次写 `0x5008`，只需为 `[0x5000, 0x6000)` 补一个数据页；另外两页仍可为空。页表路径缺失时，还要分配管理映射的页表页，它们不能与数据页混为一谈。

页表、`walk` 与直接映射见 [LEC 4 资料](#/c/mit-6.s081-2020/lec/lec04?v=materials)；对照 [LEC 8 · 15:00 延迟分配](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t0900)与 [§4.6 教材精读](#/c/mit-6.s081-2020/lec/lec08?v=materials)。

## 2. 先沿调用链找旧假设

| 入口 | 需要理解的路径 | 惰性分配打破的假设 |
|---|---|---|
| 申请堆内存 | `sys_sbrk → growproc → uvmalloc` | 逻辑扩展必须立即准备全部数据页 |
| 用户读写 | `usertrap` | 不能处理的用户异常只能终止进程 |
| 收缩、退出、替换映像 | `uvmdealloc/uvmfree → uvmunmap` | 遍历范围内每页都有映射 |
| 创建子进程 | `fork → uvmcopy` | 父进程范围内每页均可复制 |
| 系统调用数据传递 | `copyin/copyout → walkaddr` | 合法用户缓冲区一定已存在物理页 |

第一阶段只拆掉申请路径上的立即分配，用失败来观察后续依赖。第二阶段让一次真实访问成功，第三阶段才把同一规则带到复制、回收与系统调用。不要以 `echo hi` 成功代替完整验收。

### 任务一 · 从故障字节追到分配器

`user/sh.c:167–169` 是关键顺序：子进程先把 `parsecmd(buf)` 算出来，才进入 `runcmd` 的 `exec` 分支。接着看 `parseexec → execcmd`（约 426、200 行），创建命令对象要 `malloc`。在 `user/umalloc.c:47–61` 的 `morecore` 中，`sbrk` 返回后很快就要写块头；用户还没有主动写堆，分配器自己已经写了。

按本分支 RV64 布局，`Header` 中一个 8 字节指针后接 4 字节的 `size`，补齐到 16 字节。小请求会取至少 **4096 个 Header**，不是 4096 字节。若旧堆顶恰为 `0x4000`，一次扩展就是 `0x10000` 字节，块头字段落在 `0x4008`；分配器再从空闲块高端切走一小块，可能触及另一页。这解释了示例数值，不能替代你自己构建的指令证据。

宿主执行 `make qemu`，在 xv6 中输入 `echo hi`。记录 PID、进程名、`sepc`、`stval`、旧新 `sz`，退出后在 `user/sh.asm` 中查实际 `sepc` 附近的 store；若已成功 `exec`，则改查新映像。注意 `usertrap` 的未处理异常先使子进程退出，`wait → freeproc → proc_freepagetable` 才可能因空洞再 panic。即使补上第一次 fault，成功 `exec` 丢弃旧映像也会调用 `proc_freepagetable`。这两种故障需要分别解释。[LEC 8 · 24:00 故障定位](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1440)与 [30:00 解除映射](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1800)可并读。

<form class="rag-reel" id="lazy-header" tabindex="-1" aria-labelledby="lazy-header-title">
<div class="rag-toolbar">
<strong id="lazy-header-title">从 echo hi 追到分配器的块头</strong>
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
<figure class="diagram" id="lazy-header-full" title="全图 · 把首尾两次写放回同一段申请"><img src="assets/diagrams/lazy-header.svg" width="480" height="360" alt="以 16 字节 Header 为例。画的是允许补页后的访问轨迹；没有补页逻辑的初版会在第一次写时中断。" /></figure>
<p><strong>把首尾两次写放回同一段申请</strong>以 16 字节 Header 为例。画的是允许补页后的访问轨迹；没有补页逻辑的初版会在第一次写时中断。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lazy-header-1" title="1 / 4　谁在申请？"><img src="assets/diagrams/lazy-header-1.svg" width="480" height="360" alt="shell 的孩子还在构造命令对象。先找它的 malloc，不要一开始就去翻 echo 的反汇编。" /></figure>
<p><strong>谁在申请？</strong>shell 的孩子还在构造命令对象。先找它的 malloc，不要一开始就去翻 echo 的反汇编。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lazy-header-2" title="2 / 4　把单位换成字节"><img src="assets/diagrams/lazy-header-2.svg" width="480" height="360" alt="4096 个 16 字节单位相当于 16 页。仅改变逻辑长度时，这些新地址还没有数据页。" /></figure>
<p><strong>把单位换成字节</strong>4096 个 16 字节单位相当于 16 页。仅改变逻辑长度时，这些新地址还没有数据页。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lazy-header-3" title="3 / 4　定位 0x4008"><img src="assets/diagrams/lazy-header-3.svg" width="480" height="360" alt="块头的第一个字段是指针。紧随它的 size 字段会让第一页先发生写缺页。" /></figure>
<p><strong>定位 0x4008</strong>块头的第一个字段是指针。紧随它的 size 字段会让第一页先发生写缺页。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lazy-header-4" title="4 / 4　另一端也可能被碰到"><img src="assets/diagrams/lazy-header-4.svg" width="480" height="360" alt="修好并重试后，分配器可从高端切出对象。若只触及两端，退出却要越过整段。" /></figure>
<p><strong>另一端也可能被碰到</strong>修好并重试后，分配器可从高端切出对象。若只触及两端，退出却要越过整段。</p>
</div>
</div>
</form>

## 3. 一次缺页处理应做什么？

### 看清三个寄存器

| 寄存器 | 本实验中的用途 | 原页样例 |
|---|---|---|
| `scause` | 异常种类：13 为 load page fault，15 为 store/AMO page fault | `0xf` 即 15 |
| `stval` | 引发缺页的虚拟地址 | `0x4008` |
| `sepc` | 发生异常的指令位置 | `0x1258` |

`sepc` 不是待映射地址。用 `stval` 检查访问是否合法，再把地址向下对齐，才得到应映射的页。

### 思路骨架

1. 识别用户 load/store 缺页；保留系统调用、设备中断及其他异常的原有分流。
2. 判断该地址是否属于允许按需补页的范围，排除越界、保护页和已有映射的权限错误。
3. 为对应虚拟页准备一个物理数据页，并将整页清零。
4. 建立到该物理页的用户映射；同时处理页表页分配失败。
5. 成功时沿正常陷阱返回路径继续；失败时让当前进程按既有终止路径退出。

这是一组职责，不是可粘贴的实现。可以把“确保某个合法页已经可用”整理成一个小辅助函数，供缺页和内核复制路径复用；但必须先说清它接收哪张页表、哪份地址范围，以及失败由谁处理。

**不要给缺页分支照搬 `epc += 4`。** `ecall` 返回时跳过的是已经执行的系统调用指令；缺页时访存尚未完成，映射建立后应重新执行原指令。否则读写被跳过，程序可能悄悄算错。

还要检查返回用户态时切换页表与 `sfence.vma` 的配合。写入 PTE 和让硬件使用新翻译是两件事；不要绕开既有的陷阱返回流程。

### 地址与权限的边界

- **先检查原始地址，再考虑对齐。** 若 `sz=0x5001`，故障地址 `0x5fff` 虽与最后一个合法字节同页，但该地址本身已超出逻辑范围。只比较 `PGROUNDDOWN(va)` 与 `sz` 会误放行。
- **上界不包含在范围内。** `va == p->sz` 已不属于当前申请范围。超出 xv6 可处理范围的地址也应在调用可能 panic 的 `walk` 前排除；不能把 trampoline、trapframe 等保留映射当作堆扩展。
- **`va < sz` 仍不充分。** 用户栈保护页也在进程地址空间大小之内；本版通过 `uvmclear` 清 U，故 V=1、U=0 的页必须继续禁止用户访问。
- **不要把权限错误当作缺少内存。** 已映射页若不允许相应访问，不应重新映射或提升权限。这也避免 `mappages` 的 `remap` panic。
- **不要把当前 `sp` 当作整个地址空间的下界。** 合法代码、数据也可能位于 `sp` 以下；应根据地址空间布局和 PTE 区分栈保护与合法内存，而非笼统禁止所有低地址访问。

页粒度有一个实际限制：最后一页一旦映射，CPU 不知道字节级 `sz`，页内超过堆顶的访问未必再次缺页。上面的原始地址检查针对**进入缺页处理器的访问**，不能被描述成完整的字节级内存保护。

本版 `kernel/vm.c` 的 `uvmalloc` 固定使用 R/W/X/U，`exec` 不给它传 ELF 分段权限；不要套用后续版本带额外权限参数的签名。本实验要求处理 13/15，不等于要求把取指缺页 12 也当作堆分配。`walk` 遇到 `va >= MAXVA` 会 panic，而 `walkaddr` 会返回 0。比较原始地址时先问高位有没有在中途被截掉。

**任务二的最小反例。** 对一张新页先读一个字节，应为 0；再写入 `0x53` 读回，应该只在首次访问时补这一页。若首次直接读出 `5`，对照 `kernel/kalloc.c` 的分配填充值；若读到 0 却总写不进，检查原指令是否真的重试、权限是否正确。在补页入口和 `usertrapret` 之前成对记录同一 PID、原 `epc`、原始地址和对齐后的 PTE，别把 `ecall` 和这次 fault 的 PC 混在一起。

## 4. 稀疏页表怎样回收？

原来的 `uvmunmap` 把“没有 PTE 路径”和“有 PTE 槽位但 V=0”都当作错误。惰性分配后，这两种情况都可能只是合法空洞：

- 从未触碰过的大段地址，连下层页表都没有。
- 某段下层页表因相邻页被使用而存在，但当前叶项仍为空。

回收时只处理确实存在的数据页；不要为了释放未分配页反而创建页表或数据页。允许空洞不意味着删除全部检查：页对齐、叶项结构、重复释放等错误仍应能被发现。释放数据页后清除对应映射，最后再让原有页表树回收流程释放页表页。

### 负数 sbrk

最终版不能只让 `sz` 减少而留下全部旧映射。收缩时应取消已经不在范围内的整页映射，并释放实际存在的物理页；未分配的空洞直接略过。

以编者示例说明页边界：从 `oldsz=0x6500` 缩到 `newsz=0x5200`，包含 `0x5200` 的 `0x5000` 页仍有合法字节，应保留；`0x6000` 页若已分配，则应释放。可以沿 `uvmdealloc` 的 `PGROUNDUP` 边界推导这个结果，而不是向下取整后误释放最后一页。

`sbrk(0)` 应继续返回当前堆顶。正负增量与无符号大小混合计算时，要避免下溢或回绕把小范围变成巨大范围；失败后应保留原来的逻辑大小。这里只需维护正确边界，不必引入新的通用虚拟内存框架。

这里存在一个容易被小样本藏住的**宽度差异**：`kernel/proc.h` 的 `sz` 是 `uint64`；`sysproc.c:42` 起的旧 `sys_sbrk` 却用 `int addr` 保存旧值，`proc.c` 的 `growproc` 还用 `uint sz`。正增量本来就是有符号 `int`，不代表旧地址也适合放在 32 位里。纸上从 `0x4000` 连续加两次 `0x40000000`，再查询旧值；`0x80004000` 经有符号 32 位再扩到 64 位可能变成 `0xffffffff80004000`，并非同一地址。再跨 4 GiB，`uint` 也装不下。惰性扩展使虚拟用量远超物理内存，这条路径现在可达。检查保留页上界、负增量绝对值的表示范围及出错后 `sz` 是否不变；`usertests sbrkbugs` 还会把大小缩到 0、3500，以及在同一页内只退 10 字节，不能把返回的新大小 0 一概解释为分配失败。

## 5. fork 复制什么，保留什么？

`fork` 的语义仍是：子进程观察到与父进程相同的初始内容，之后各自写入互不干扰。

| 父进程页的情况 | 子进程应保留的性质 |
|---|---|
| 已分配的普通用户页 | 内容相同，拥有独立物理页，权限按原映射保留 |
| 合法但未分配的空洞 | 逻辑范围仍有效，暂时无需物理页 |
| 已存在的用户栈保护页 | 保留其禁止用户访问的属性，不能误变成可补的普通空洞 |

因此 `uvmcopy` 要理解空洞，而子进程的 `sz` 仍要继承父进程的逻辑大小。之后父子若分别首次触碰同一个空洞，各自得到独立的清零页。

不要把所有 `!PTE_U` 页直接当作空洞：保护页虽不可被用户读写，仍是有效映射。也不要直接让父子共享普通可写物理页；本实验不是 COW 实验。

复制中途失败时，回滚路径同样面对稀疏区间。检查已经建立的子进程映射是否被释放，空洞是否被安全跳过，避免只有正常退出能用、失败清理却 panic。

试画 `[实页 A，空洞，实页 B]`：复制 B 时数据页已分到，但建子 PTE 失败。`vm.c:309–335` 的当前临时页还不在子页表里；`err` 撤的是当前地址**之前**的区间，跨过空洞，只能撤 A 的副本。`proc.c:271` 的 `fork` 要等 `uvmcopy` 成功后才设 `np->sz`，所以不能指望随后 `freeproc(np)` 用完整子长度找回遗漏的 A。它还会通过 `freewalk` 收掉已经挂到树上的下层页表；若仍有叶项，就会报 `freewalk: leaf`。这是验证失败清理最小的一组所有权变化。

<form class="rag-reel" id="lazy-shrink" tabindex="-1" aria-labelledby="lazy-shrink-title">
<div class="rag-toolbar">
<strong id="lazy-shrink-title">缩小地址空间：对子进程做一次反证</strong>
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
<figure class="diagram" id="lazy-shrink-full" title="全图 · 把 1 GiB 压缩为三页"><img src="assets/diagrams/lazy-shrink.svg" width="480" height="360" alt="父进程只写中间页，子进程 fork 后撤销整段，再写旧地址。图里只统计这段申请的数据页。" /></figure>
<p><strong>把 1 GiB 压缩为三页</strong>父进程只写中间页，子进程 fork 后撤销整段，再写旧地址。图里只统计这段申请的数据页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lazy-shrink-1" title="1 / 4　先留下两个洞"><img src="assets/diagrams/lazy-shrink-1.svg" width="480" height="360" alt="用中间的实际写入保证之后确实有页要回收。若一页也没碰，无法识别只减 sz 却漏撤 PTE 的错误。" /></figure>
<p><strong>先留下两个洞</strong>用中间的实际写入保证之后确实有页要回收。若一页也没碰，无法识别只减 sz 却漏撤 PTE 的错误。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lazy-shrink-2" title="2 / 4　子进程继承逻辑范围"><img src="assets/diagrams/lazy-shrink-2.svg" width="480" height="360" alt="普通 lazy 分支复制 A 的内容为 B，地址相同但页不同，不能把两边空洞提前填满。" /></figure>
<p><strong>子进程继承逻辑范围</strong>普通 lazy 分支复制 A 的内容为 B，地址相同但页不同，不能把两边空洞提前填满。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lazy-shrink-3" title="3 / 4　只撤销子进程的页"><img src="assets/diagrams/lazy-shrink-3.svg" width="480" height="360" alt="从 0x7000 退至 0x4000，跨两个洞，释放的是 B。父进程仍可读 A。" /></figure>
<p><strong>只撤销子进程的页</strong>从 0x7000 退至 0x4000，跨两个洞，释放的是 B。父进程仍可读 A。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lazy-shrink-4" title="4 / 4　死亡原因要能解释"><img src="assets/diagrams/lazy-shrink-4.svg" width="480" height="360" alt="若子进程写入成功，先查旧 PTE 是否仍有效，再查缺页时是否错误地重新分配了 B。" /></figure>
<p><strong>死亡原因要能解释</strong>若子进程写入成功，先查旧 PTE 是否仍有效，再查缺页时是否错误地重新分配了 B。</p>
</div>
</div>
</form>

## 6. 为什么只改 usertrap 还不够？

考虑用户程序申请一页后，**完全不碰它**，立即将该地址传给 `read`。首次写入缓冲区的是内核，未必有用户态 load/store 触发 `usertrap`。

| 调用意图 | 数据方向 | 典型复制函数 |
|---|---|---|
| `read(fd, buf, n)` | 内核把读取结果写入用户缓冲区 | `copyout` |
| `write(fd, buf, n)` | 内核读取用户缓冲区，交给文件或设备 | `copyin` |

普通 xv6 的这些函数是**软件查用户页表，再通过内核直接映射访问 PA**。`walkaddr` 失败会返回 0，复制函数返回错误；这条路径不会自动变成一次用户缺页。所以应在适当的复制路径中处理合法的尚未分配页，成功补页后重新取得 PA，再继续复制。

注意四个约束：

1. `walkaddr == 0` 也可能表示保护页或非法地址，不能无条件分配。
2. 缓冲区可以跨页；每一页都必须正确处理，不能只补起始页。
3. 复制函数接收的是显式 `pagetable` 参数，不保证总是 `myproc()->pagetable`。例如 `exec` 会向尚未替换当前映像的新页表写入参数。若引入补页逻辑，必须保持页表与所属地址范围匹配；不要拿旧进程的 `sz` 去解释所有新页表。
4. 数据复制失败应沿调用链传播错误；不要把低层复制函数写成在任意调用环境都直接 `exit`。官方明确要求的是缺页处理器中 `kalloc` 失败要终止当前进程。

`copyinstr` 另负责以零结尾的字符串；梳理调用路径时也应理解它与按长度复制的差别。原页没有将修改它单列为一个额外评分任务，这里也不虚构这一要求。

### 一次系统调用里谁先碰到第二页？

`usertests.c:2222` 的 **`sbrkarg` 并不只是 `read/write`**：先把未触碰的新页传给文件 `write`，随后把另一页交给 `pipe((int *)a)`。前者沿 `filewrite → writei → either_copyin → copyin` 读用户数据；后者在 `kernel/sysfile.c:477–484` 用两次 `copyout` 写回两个 fd。只修复 `sys_read` 的实现会漏掉整条路径。另试一个跨页文件 `read`：让已知内容的文件至少有 8 字节，目标从 `0x5ffc` 开始，且 `sz=0x7000`，第二页从未碰过。核对读回数和两页交界的 8 个字节，再把第二页整页退回，观察第一次不合法访问是否被拒绝。这是编者边界练习，不是原测试地址。

还有三处要查：`wait` 在持有父子进程锁时经 `copyout` 写状态，`piperead`/`pipewrite` 持管道锁逐字节复制，`filestat` 也直接 `copyout`。所以低层分配失败要允许上层释放锁、撤销 fd 或返回错误。以 `pipe` 为例，若第一个 fd 写成而第二个失败，起始代码会撤销两项 `ofile` 和文件引用，但不会回滚第一个用户字。不要把“资源回收”误读为“用户缓冲区原子更新”。`exec` 还会先用 `fetchaddr/fetchstr` 从旧表取入参数，再用新表 `copyout`；`loadseg` 直接调用 `walkaddr` 查已分配的页。让所有查表失败都隐式分配，会同时改变这些接口。

<form class="rag-reel" id="lazy-split" tabindex="-1" aria-labelledby="lazy-split-title">
<div class="rag-toolbar">
<strong id="lazy-split-title">内核先碰页：跨页文件 read</strong>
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
<figure class="diagram" id="lazy-split-full" title="全图 · 一段缓冲区，两个目的页"><img src="assets/diagrams/lazy-split.svg" width="480" height="360" alt="设 sz 为 0x7000。八个已知字节从 0x5ffc 开始落入用户内存；第二页从未在用户态触碰。" /></figure>
<p><strong>一段缓冲区，两个目的页</strong>设 sz 为 0x7000。八个已知字节从 0x5ffc 开始落入用户内存；第二页从未在用户态触碰。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lazy-split-1" title="1 / 4　先看偏移"><img src="assets/diagrams/lazy-split-1.svg" width="480" height="360" alt="当前文件块里有全部八字节，但 copyout 需要按目标用户页重新切分。" /></figure>
<p><strong>先看偏移</strong>当前文件块里有全部八字节，但 copyout 需要按目标用户页重新切分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lazy-split-2" title="2 / 4　只搬前四字节"><img src="assets/diagrams/lazy-split-2.svg" width="480" height="360" alt="第一页末尾接住 ABCD。四个字节已经复制成功，不说明下一页也有物理地址。" /></figure>
<p><strong>只搬前四字节</strong>第一页末尾接住 ABCD。四个字节已经复制成功，不说明下一页也有物理地址。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lazy-split-3" title="3 / 4　软件查表遇到洞"><img src="assets/diagrams/lazy-split-3.svg" width="480" height="360" alt="第二次查表不能把返回的零当 PA。若这页刚被 sbrk 退回，此处就应报错而非分配。" /></figure>
<p><strong>软件查表遇到洞</strong>第二次查表不能把返回的零当 PA。若这页刚被 sbrk 退回，此处就应报错而非分配。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lazy-split-4" title="4 / 4　查到新 PA 后再搬"><img src="assets/diagrams/lazy-split-4.svg" width="480" height="360" alt="补齐合法空洞后，EFGH 从新页偏移零开始。验证用户读回八字节的顺序，不能只看返回长度。" /></figure>
<p><strong>查到新 PA 后再搬</strong>补齐合法空洞后，EFGH 从新页偏移零开始。验证用户读回八字节的顺序，不能只看返回长度。</p>
</div>
</div>
</form>

### 选做：简化 copyin 的额外难点

对照[实验 pgtbl 的指导](#/c/mit-6.s081-2020/lab/pgtbl?v=guide)，做一组区分两张页表的练习：分别在从未触碰时、用户首次写入后、整页退回后查同一 VA 的用户 PTE 和内核侧映射。退回后用户访问失败、内核还能读到旧内容，就说明两边没有同步撤销。

若采用 pgtbl 实验中“内核页表也映射用户内存，再直接复制”的方案，用户页表补齐并不保证内核使用的对应映射同步存在。需要考虑映射建立、缩小与释放的一致性，以及复制发生时使用的页表。

此时直接解引用用户地址可能在内核态 fault，处理路径与普通软件 `walkaddr` 不同。先说明你准备在哪里确保映射就绪，再决定怎样复用补页逻辑；不要把所有内核缺页都解释成用户堆申请。

## 7. 内存耗尽不只发生在 kalloc 数据页时

一次按需映射可能消耗一个数据页及若干页表页。因此需分别考虑：

- 数据页分配失败：缺页路径终止当前进程，不能继续 `memset` 空指针。
- 数据页成功，但 `mappages` 为页表路径分配内存失败：尚未交给有效映射的数据页由失败路径释放，并报告失败。
- `fork` 中途失败：释放已建的子进程数据映射及页表结构，父进程仍可正常使用自己的页。
- 进程被终止后的清理：地址范围可能很大且很稀疏，必须能回收已有页，略过空洞。

物理页必须在暴露给用户前清零。`kalloc` 返回的页不是“天然零页”；遗漏清零既破坏首次读取应有的内容，也可能暴露旧数据。

### 任务三 · 用测试源码决定观察哪个进程

| `user/lazytests.c` | 按循环界限推算 | 能证伪什么 |
|---|---|---|
| `sparse_memory` | 从旧堆顶加 1 页开始，遍历 1 GiB，每隔 64 页写一次自身地址再读回，共 4096 个位置；页对齐起点下只涉及 16 MiB 的新数据页。 | 立即分完整 1 GiB，或把不同 VA 全映到同一张可写零页。 |
| `sparse_memory_unmap` | 步长是 `PGSIZE * PGSIZE` **字节**，即 16 MiB；共 64 个位置。每轮 `fork`，孩子先退完整个 1 GiB 再尝试写旧位置，父亲把状态 0 当失败。 | 只改 `sz` 而保留叶映射；删除 PTE 却因越界判断错误又把它补回来。 |
| `oom` | 内层子进程反复 `malloc(4096*4096)`，把前一个块的地址写在新块开头。它没有逐页填满这 16 MiB。外层 `wait` 后用 `exit(xstatus == 0)` 反转成败。 | 只让 `malloc` 正常返回空指针不算通过；非零状态本身也不能证明是正确处理了 OOM，须排除地址截断等提前死亡。 |

手算第一行：总页数 `262144`，采样页号 `1 + 64k < 262144`，最后一个是 `262081`。若管理结构开销比想象大，别忘了 Sv39 每张底层表只有 512 项，稀疏触碰也会消耗页表页。对 OOM 只在失败出口记录 `pid`、`stval`、`sz` 和“数据页失败／`walk` 建表失败”，避免逐页打印淹没第一个错误。用 `usertests sbrkfail` 对照：其中一次子进程会逐页**读**一大片地址，不只是写。

在 xv6 依次试 `usertests sbrkarg`、`usertests rwsbrk`、`usertests stacktest`、`usertests pgbug`、`usertests sbrkmuch`。分别检查未触碰的合法缓冲区、已退回缓冲区、栈下保护页、保留高位的野指针、缩掉再长回一整页后的旧数据。核对目标名确实出现在输出中：`lazytests` 接受单个**完整名称**作为筛选条件，名称含空格，而原版 xv6 shell 不按常见宿主 shell 方式处理引号；无匹配可能根本没运行子项。直接跑不带参数的 `lazytests`，看三条 `OK` 和汇总；这个版本在打印汇总后甚至无条件 `exit(1)`，不要拿程序最终退出码替代子项结果。

## 8. 按现象定位，而不是不断加例外

| 现象 | 优先检查 |
|---|---|
| `echo hi` 首次访问就退出 | 13/15 分流、`stval` 地址判断、分配与映射是否成功 |
| 返回后同一指令反复缺页 | 页表是否是该进程的，VA 是否对齐，权限及返回路径是否正确 |
| `panic: remap` | 是否把已有保护映射或权限故障当成空洞 |
| `uvmunmap: walk` / `not mapped` | 是否同时处理缺失中间路径与无效叶项 |
| `uvmcopy: pte should exist` / `page not present` | `fork` 是否仍假定逻辑范围处处有页 |
| `read/write` 对新缓冲区失败 | 是否只处理了用户异常，遗漏软件复制路径 |
| 收缩后数据异常或重复释放 | 最后一页的取整、PTE 清除、数据页所有权 |
| 耗尽内存时内核 panic | 分配失败、映射失败和退出清理是否均有正确路径 |

第一阶段日志来自官方原页，断言对照 `lazy` 分支 `kernel/vm.c`。`grade-lab-lazy` 前两个标签和成功行恰好互换，另以「当前用例、OK、下一用例」的模式分段检查 `usertests`，而非直接断言三项 `lazytests` 与两条总通过行。`user/usertests.c` 还在运行前后用 `countfree` 让子进程每申请一页就实际写页末并经管道报告；`FAILED -- lost some free pages` 应追清理而不是放宽测试。`time.txt` 由 `check_time` 检查。

动手验收顺序见[实验说明](#/c/mit-6.s081-2020/lab/lazy?v=zh)：阶段一观察失败，阶段二使 `echo hi` 工作，最终运行 `lazytests`、`usertests`，再按[公共资料](#/c/mit-6.s081-2020)执行 `make grade`。这里没有把任何一项标作已运行或通过。

## 自测

<details><summary>申请三页但只使用中间一页，退出时应释放几个数据页？</summary>

仅就这次申请的三页而言，释放实际建立的一个数据页；另外两页没有可释放的数据内存。页表管理页另由页表回收流程处理，进程其他已有页面也另计。

</details>

<details><summary>栈保护页在 sz 以下，walkaddr 返回 0，能补成用户可写页吗？</summary>

不能。该返回值无法区分空洞与禁止用户访问的映射。本版保护页 V=1、U=0；为它增加用户权限会破坏保护，也可能撞上 remap。

</details>

<details><summary>为什么缺页返回不增加 epc，而 ecall 返回要增加？</summary>

缺页导致原访存尚未完成，需要重新执行；ecall 已进入系统调用并完成对应服务，返回应继续下一条指令。

</details>

<details><summary>fork 后子进程先写入父进程从未触碰的堆页，父进程后来读到什么？</summary>

父进程自己的对应页仍可保持空洞；它第一次读取时获得独立的清零页，不能读到子进程刚写入的值。子进程继承的是逻辑可用范围，不是提前存在的共享可写数据页。

</details>

<details><summary>新缓冲区跨两页，第一页已映射，第二页没有，read 会自动触发 usertrap 吗？</summary>

普通软件复制路径不会因 walkaddr 失败自动进入 usertrap。copyout 必须能在逐页复制时识别第二页的合法空洞、准备映射，再继续；非法第二页则应传播失败。

</details>

<details><summary>kalloc 成功，是否足以保证本次缺页一定修复？</summary>

不够。建立映射可能还需要页表页并失败；必须释放尚未映射的数据页并处理失败。原始故障也可能是权限错误，根本不应开始分配。

</details>

<details><summary>负数 sbrk 后最后一页仍有几个合法字节，是否应释放整页？</summary>

不应。保留仍包含合法范围的最后一页，只移除完全退出范围的页；这也是 uvmdealloc 使用向上取整边界的原因。

</details>

## 来源、版本与覆盖状态

- MIT 6.S081 课程团队：[2020 lazy 实验](https://pdos.csail.mit.edu/6.S081/2020/labs/lazy.html)，按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名。本页为独立编写的机制讲解，官方要求全文在「实验说明」。
- Russ Cox、Frans Kaashoek、Robert Morris：xv6 教材 **rev1（2020-08-31）§4.6，印刷页 46–47，止于 §4.7 前**。已读文字，用于缺页、惰性分配及重新执行指令的原理；不在此重复教材全文译文。
- MIT PDOS `git://g.csail.mit.edu/xv6-labs-2020`，`lazy` 提交 `b34ddc999a5554d62d981971dd35b63c0c311c5c`。程序与接口据其 `user/{sh,umalloc,lazytests,usertests}.c`，`kernel/{vm,trap,sysproc,proc,exec,kalloc,sysfile,syscall,fs,file,pipe}.c`、`proc.h`、`riscv.h`，及 `Makefile`、`grade-lab-lazy`、`gradelib.py`；源码按仓库 `LICENSE`（MIT，© 2006–2019 Frans Kaashoek、Robert Morris、Russ Cox / MIT）。不是教材快照或课堂工作树。
- 图为编者自绘，地址除题面示例外均用于推导；测试条件来自源码，不是运行结果。未编译、启动 QEMU、评分或提交。
