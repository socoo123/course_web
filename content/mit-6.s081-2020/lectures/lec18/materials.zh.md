---
source: "Hermann Härtig 等，The Performance of µ-Kernel-Based Systems，SOSP 1997，PDF pp.1–15"
license: "© 1997 ACM；首页允许注明出处的摘要，公开再发布需另行许可；本页为自主译述与数据分析，非全文译文"
status: 指定版本分节精读；数字来自原文，分步图及复算为编者讲解，未复现实验
---

# 第 18 讲 · L4Linux 精读：快的是 IPC，还是整个系统？

**请先押一个数字：`getpid` 的两段 IPC 共 356 个周期，比原生多 356 个周期吗？** 读完图 5 再回答。第二个检验是表 4：若设备不可能逐字节搬出每秒 2900 MB，作者的带宽测试究竟完成了什么工作？

读的是 1997 年 SOSP 版。下文 § 号为本页的阅读顺序，方括号中的 P18 指论文原节和 PDF 页。图表数字来自原页；分步图、算式和反例是编者重构。课堂的 [L4 快路径](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t3240) 先建立直觉，论文的 [周期分解](#/c/mit-6.s081-2020/lec/lec18?v=materials&section=pid-ledger) 和 [映射试验](#/c/mit-6.s081-2020/lec/lec18?v=materials&section=map-bandwidth) 再检验直觉。

## §1 研究问题：反驳的是“架构必然慢”

把 Unix 服务搬出内核，会增加地址空间边界与通信。早期实现的性能不佳，究竟说明这种结构不可能高效，还是说明当时的通信与内存管理机制没有做好？这是理解论文实验设计的起点。

作者使用第二代微内核 L4，将 Linux 改造成用户态单服务器，再分别与裸机 Linux、基于 Mach 的 MkLinux 比较。这样可以尽量保持上层 Unix 功能相似，集中观察底层机制的影响，而不是拿两个功能完全不同的操作系统比较快慢。[P18 §1–2，pp.1–2]

论文有两条证据链：

1. **兼容性能**：已有 Linux 程序不改业务逻辑，改跑在 L4Linux 上，损失多少？更快的微内核是否真的改善应用表现？把服务器塞回内核地址空间的 co-location，又能挽回多少？
2. **扩展价值**：如果只是慢一点地重复 Linux 功能，用户为什么迁移？论文另做直接 IPC、用户态分页、缓存分区实验，展示兼容层以外可获得的能力。

相关工作部分把讨论放在更大的设计空间里：一种路线认为微内核提供的层次过低，于是增加安全的内核扩展；另一种认为 IPC 等抽象仍过高，希望更直接暴露受保护的硬件机制。作者不是宣布这些路线都错，而是以实际系统检验“纯微内核也能有效工作”的可能性。

需要保留一个重要边界：**本文不是把 Linux 拆成了彼此隔离的文件、网络、驱动服务器。** 它复用的是一个大 Linux 服务进程。性能结果不能直接证明，进一步拆成多服务器、增加更多 IPC 后也会得到相同数字。

## §2 L4 提供哪些构造原语

### §2.1 地址空间不是由一个内置 Unix VM 统一安排

L4 的基本执行对象是地址空间中的线程，跨地址空间通信由 IPC 实现。RPC 可以在 IPC 上构造；“发送消息”是机制，“为客户打开文件”则是某个服务器赋予消息的含义。[P18 §3，pp.2–3]

地址空间可以由用户态服务器递归构造。初始地址空间 **σ0** 大体代表物理内存；持有页面的服务再把页面交给其他空间。可操作单位是大小为 $2^n$ 的 **flexpage**，范围从一个物理页到整个地址空间。

三种操作需要分开理解：

- **map**：把已有页映射给另一个地址空间，用于共享访问。
- **grant**：移交映射；本文 §3 将它和 map 合在一段介绍，紧接着笼统说两边都可访问，并没有逐项规定源端保留规则。不能拿这句合述当作各版 grant 都保留源映射的规范。下面表 4 用的是明确的临时 map，再 unmap。
- **unmap**：撤销由相关映射派生出的访问，可沿直接或间接的映射关系起作用。

这些操作使用调用者已经拥有的虚拟页，而不是接受一个任意物理页号。接收方还须同意接收。因此，“用户态能管理地址空间”不表示“用户态能随意取得机器上的任何物理内存”。

**编者推演 · 撤销哪条关系？** 假定 σ0 把一页分别映给甲和乙，甲再映给丙，丙再映给丁。只看甲发起的这一支撤销，丙、丁都在派生链中；乙从 σ0 独立取得的那份不在链中。由此也能看懂图 1 的箭头：它不表示进程向哪一方发送请求。若同一空间另有独立授权，只撤一条派生路径并不证明那页已彻底不可达。

发生缺页时，L4 将故障作为 IPC 交给该线程关联的 **pager**。线程可以关联不同 pager，复杂系统也可以形成分页服务的层次。内核执行映射和保护，pager 决定是分配零页、共享页、读入文件内容，还是拒绝访问。论文按线程描述 pager 关联，比课堂按 task 概括更精确。

### §2.2 驱动、异常与处理器专用优化

I/O 端口也纳入可控制的地址空间资源；硬件中断变成发给相应线程的消息。这允许用户态驱动处理设备协议。对同步异常和 trap，Pentium 版本还把相应处理转到线程的用户态处理程序，提供系统调用兼容所需的入口。

L4 不是因为“用户态”三个字就让所有代码权限相同。论文移植可让有权限的驱动任务禁用中断，Linux 服务器也持有大量系统内存。评价安全性时，必须看实际授予了哪些资源，不能只看 CPU 执行模式。

Pentium 版本有 **small-address-space optimization**。当所使用的空间较小（文中给出 4 MB 至 512 MB 范围）时，利用共同页表映射与 x86 分段保护，避免某些地址空间交接中的 TLB 刷新，效果类似带标签的 TLB。默认所有小空间合计受 512 MB 范围限制；访问超出小空间后，可自动回到普通 3 GB 空间模型。这个优化改变实现成本，不改变给应用的逻辑功能。

这不是所有架构都照抄的一套机器码。论文还介绍 Alpha 21164、MIPS R4600 上重新实现 L4：逻辑 API 保持一致，寄存器、字长、调用编码以及内部算法按处理器优化。Alpha 版本使用重新实现的 PALcode；短小关键路径在其中完成，较长且需可中断的操作再转入一般内核代码。

## §3 Linux 单服务器怎样建立兼容环境

### §3.1 移植约束与两套页表账本

作者希望现成 Linux/x86 二进制可以运行，并尽量只修改 Linux 的架构相关部分；同时，不为 Linux 专门修改 L4。这既降低工程量，也检验底层 API 是否足够通用。[P18 §4–4.2，pp.3–5]

Linux 的进程与资源管理、文件系统、网络以及大量驱动属于可复用部分。所谓“架构无关”不等于“设备无关”：驱动仍依赖具体设备，但只要硬件平台相近，就可能在新移植中继续使用。

**图 1（p.4）画的是映射关系，不是调用顺序。** σ0 向 Linux 服务器提供内存；Linux 服务器再把其中页面映射给用户进程。箭头含义是 mapping，图中较小的用户空间方框不表示用户虚拟地址范围一定小于服务器。

真正的硬件页表由 L4 持有，Linux 服务器不能直接改。服务器保留原 Linux 风格的**逻辑页表**，记录自己认为的用户映射，再通过 L4 实施。原实现因此增加了一套页表账本，论文称页表占用约加倍；这不是所有内存占用翻倍。

### §3.2 一条主服务线程，加独立中断线程

系统调用和缺页等常规工作复用一个 L4 主线程；Linux 在其中切换多个内核协程，保存各个未完成调用的执行状态。某个调用等磁盘时，服务器仍能处理另一个调用，而无需把每个内部上下文直接做成一个 L4 调度实体。

**图 2（p.4）补上了“只有一个线程”这句话的限定。** 设备中断先到 L4，再作为消息送往相应中断线程；每个中断源有自己的 top-half 处理线程，另有一个 bottom-half 线程。它们优先级高于主服务线程，以保持所用单处理器 Linux 的执行顺序和同步假设。

因此，准确说法是“一个处理常规调用的 L4 主线程”，而不是“Linux 服务器地址空间里总共只有一个线程”。复用旧驱动时，硬件寄存器访问与底层设备支持基本保留，但中断到达方式改变了。

L4 实际调度用户线程。论文实现采用 10 ms 时间片，使用 256 级优先级中的四级：top half、bottom half、Linux 主服务、Linux 用户进程。用户进程基本按同级轮转运行，没有恢复传统 Unix 的动态优先级衰减策略。L4 并非完全没有供用户层调节优先级与时间片的能力；这是该 L4Linux 版本尚未完整重建 Linux 调度策略的问题。[P18 pp.5–6]

图 2 中通向主线程的虚线是 **wakeup**，不能画成每个中断都另起一个 Linux 进程。论文 p.6 还给了一个条件：系统调用完成且 `reschedule` 未置位，服务器才恢复相应用户线程，再等新的系统调用或唤醒消息。这解释了为什么一次时间片内可能连续完成多个调用。和[课堂的 A、B 推演](#/c/mit-6.s081-2020/lec/lec18?v=notes&section=server-stacks)对照，区分“主线程切栈”和“用户线程获得 CPU”。

### §3.3 系统调用、信号与 copyin/out

论文同时支持三条系统调用路径：

1. 改过的共享 `libc.so`，直接通过 L4 IPC 调用服务器。
2. 改过的静态 `libc.a`，重新链接后采用同样的 IPC 路径。
3. 用户态异常处理 trampoline，接住原二进制的 Linux 系统调用 trap，再转入兼容库。

前两条较快，第三条保证旧静态二进制仍可运行。同一进程也可混用。兼容库负责通信，不把 `getpid` 等请求偷偷改成用户态缓存返回，因此短调用基准确实跨越服务器边界。论文的 trampoline 是 x86 Linux ABI 兼容机制，不是 xv6 RISC-V 的 `trampoline.S`。

**图 3（p.5）说明信号传送。** L4 不允许随意跨地址空间改另一个线程的 SP、PC，于是每个 Linux 用户进程有一个同地址空间的信号线程。服务器通知它，它再调整本进程主线程的状态，令主线程进入处理流程；必要状态保存后还能恢复。用户程序能破坏自己空间中的库或信号线程，但“终止进程”等全局效果仍由 Linux 服务器执行，不依赖目标进程善意配合。

按图 3 的序号复原：① 服务器将信号转交信号线程；② 信号线程调整同空间用户线程；③ 用户线程进入 Linux；④ 服务器使它恢复。第二步依赖**同地址空间**，不是给服务器一条能任意改所有线程寄存器的指令。它与图 2 的设备唤醒不是同一种事件。

服务器可访问分配给 Linux 环境的物理内存。在最终设计中，系统调用传来的用户虚拟地址先经服务器的逻辑页表转换成对应的服务器内地址，再做 copyin/out。IPC 因而可只传调用号、地址、长度等小参数，而不必把所有读写数据都塞进控制消息。

### §3.4 dual-space mistake：方便的硬件翻译为何输给软件翻译

原生 x86 Linux 常让用户映射和受保护的内核映射共存于活动页表。作者曾尝试在服务器地址空间中也映入当前客户的用户空间，让 copyin/out 直接使用硬件地址转换。[P18 §4.3，pp.6–7，图4]

问题链条如下：

1. 单个客户可能占用约 2.5 GB 用户空间，服务器可用地址空间约 3 GB，不可能同时容纳所有客户的完整映射。
2. 每次客户变化就重建映射显得昂贵，于是为每个客户复制一份服务器地址空间。
3. 各服务器空间共享同一份 Linux 代码和数据，但映射不同的客户内存；这还要求多条服务器线程及额外同步，才能维持单处理器 Linux 的正确语义。
4. 更致命的是空间变大，不能再用 small-space 优化。每次切换都需要刷新并重建 TLB 工作集。

图 4 中两条条带分别是用户进程空间和服务器空间，箭头表示内存读写；它不是“又复制了一份用户数据”的图。真正复制的是地址空间组织和线程，而 Linux 核心数据仍共享。

旧设计 `getpid` 约 18 µs，最终单服务器空间方案约 4 µs。作者还给出 Pentium 上的解释：页表项在 L2 中时，硬件 TLB miss 约 25 cycles；软件走逻辑页表约 11–30 cycles，取决于命中 L1 还是 L2。硬件翻译通常胜在 TLB 可复用，但失败设计恰恰每次把这份复用收益清掉。这里不能推出“软件翻译普遍快于硬件”，只能说要把切换与缓存后果一起计入。

### §3.5 工程量与兼容性证据

**表 1（p.7，单位为非空白、非注释 C 代码行）**：Linux/x86 架构相关部分约 4,500 行；L4 移植约 8,500 行，其中 2,000 行复用、6,500 行新写。表中另列 Linux 核心约 105,000 行、驱动约 232,700 行，用来显示复用规模，不能把 8,500 行误当作整个系统。

作者报告约 14 人月用于构建、稳定系统并准备论文实验，日常运行 X、Emacs、Netscape、X-Pilot，并能完成 AIM 压力测试。这是实用兼容性的证据，不是对所有 Linux 二进制的形式化兼容证明。[P18 §4.4]

## §4 兼容性能：先把实验条件固定下来

### §4.1 硬件、软件和测量误差

第 5、6 节主要实验使用同一台 **133 MHz Pentium**：ASUS P55TP4N 主板、Intel 430FX 芯片组、256 KB pipeline-burst L2、64 MB 的 60 ns Fast Page Mode RAM。L4 为 version 2；L4Linux 基于 Linux 2.0.21，MkLinux 基于 2.0.28。作者认为其间主要为不影响性能的修复，但二者不是逐字相同的版本。[P18 §5.1，pp.7–8]

比较组包括原生 Linux、用户态 L4Linux、用户态 MkLinux，以及 **co-located MkLinux**：后者把 Linux 服务放入微内核地址空间并在内核态执行。这样可降低部分通信代价，却削弱服务器与微内核之间的隔离边界。

对只有 1–5 µs 的短操作，重复测量得到很小标准差，仍不代表测得“真实绝对开销”。测量代码与被测代码的缓存冲突、对计时本身开销的估计，都会形成系统性偏差。因此作者并列紧循环计数、lmbench、hbench:OS，而不是只给一个漂亮的误差条。

### §4.2 表 2 与图 5：getpid 的 303 个额外周期

表 2（p.8）使用紧循环重复最短系统调用，通过 Pentium 周期计数器测量：

| 实现 | 单次耗时（µs） | 周期（cycles） |
|---|---:|---:|
| 原生 Linux | 1.68 | 223 |
| L4Linux，共享库路径 | 3.95 | 526 |
| L4Linux，trampoline | 5.66 | 753 |
| MkLinux，内核内服务器 | 15.41 | 2050 |
| MkLinux，用户态服务器 | 110.60 | 14710 |

L4Linux 快路径比 Linux 多 $526-223=303$ cycles，约为原来的 2.36 倍周期；trampoline 另加 227 cycles。MkLinux 的 co-location 明显有用，但仍远慢于用户态 L4Linux，说明“把服务挪回内核”不能替代高效的底层设计。

**图 5（p.8）** 把 526 cycles 拆成进入兼容库 20、请求方向 168、Linux 工作 131、回复方向 188、离开库 19。两段 IPC 合计 356 cycles。原生 Linux 的基础进入/退出模式开销为 82 cycles；扣除边界成本后，两边剩余部分分别约 141 与 170 cycles。因此，额外成本主要集中在跨域路径，而不是 Linux 的 `getpid` 逻辑突然膨胀。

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

<form class="rag-reel" id="pid-ledger" tabindex="-1" aria-labelledby="pid-ledger-title">
<div class="rag-toolbar">
<strong id="pid-ledger-title">图 5 的 356 个周期，为什么不是净开销？</strong>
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
<figure class="diagram" id="pid-ledger-full" title="全图 · 把旧成本扣回去"><img src="assets/diagrams/pid-ledger.svg" width="480" height="373" alt="表 2 给出两种实现的总周期，图 5 再把其中一条分段。以下按原文归类重算差额，长度与周期数成正比。" /></figure>
<p><strong>把旧成本扣回去</strong>表 2 给出两种实现的总周期，图 5 再把其中一条分段。以下按原文归类重算差额，长度与周期数成正比。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pid-ledger-1" title="1 / 4　原生调用也有门槛"><img src="assets/diagrams/pid-ledger-1.svg" width="480" height="373" alt="223 个周期里含进入和退出的基本模式切换，先单列 82，余 141。" /></figure>
<p><strong>原生调用也有门槛</strong>223 个周期里含进入和退出的基本模式切换，先单列 82，余 141。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pid-ledger-2" title="2 / 4　在快路径上按先后排队"><img src="assets/diagrams/pid-ledger-2.svg" width="480" height="373" alt="L4Linux 的两段通信包围着 131 个周期的 Linux 逻辑。首尾紫色窄条是兼容库的固定工作。" /></figure>
<p><strong>在快路径上按先后排队</strong>L4Linux 的两段通信包围着 131 个周期的 Linux 逻辑。首尾紫色窄条是兼容库的固定工作。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pid-ledger-3" title="3 / 4　相加同类项"><img src="assets/diagrams/pid-ledger-3.svg" width="480" height="373" alt="请求 168 加回复 188，共 356。其余 170 包括兼容库，不能都标成 Linux 内部代码。" /></figure>
<p><strong>相加同类项</strong>请求 168 加回复 188，共 356。其余 170 包括兼容库，不能都标成 Linux 内部代码。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pid-ledger-4" title="4 / 4　比较差，而不是把总额当差"><img src="assets/diagrams/pid-ledger-4.svg" width="480" height="373" alt="边界部分多 274，其他部分多 29。两项相加才是 526 与 223 的差。" /></figure>
<p><strong>比较差，而不是把总额当差</strong>边界部分多 274，其他部分多 29。两项相加才是 526 与 223 的差。</p>
</div>
</div>
</form>

**编者复算。** 用表 2 的周期除以 133 cycles/µs，$526/133\approx3.955$，与该表的 3.95 µs 在所示精度下接近。$274/303\approx90.4\%$ 是按论文这套归类，边界差占净增量的比例；$356/526\approx67.7\%$ 才是两段 IPC 在 L4Linux 快路径本身所占份额。前者不是 CPU 采样结果，更不能解释为编译时九成时间都花在 IPC 上。

作者还统计除去中间 Linux 逻辑后的兼容路径占 45 条 cache line，约为一级缓存的 9%。优化不只是少几个函数调用，还包括控制代码工作集。

### §4.3 表 3 与图 6：不同操作的损失不一样

表 3（p.10）列出 lmbench 与 hbench:OS 的 OS 相关部分，覆盖空调用、进程创建、mmap、上下文切换、pipe、UDP/TCP 及 RPC、文件和映射重读。**延迟单位是 µs，带宽单位是 MB/s，括号里是标准差的百分比**。这些括号不是相对 Linux 的减速百分比。

用几个条目观察结构比只背一个“平均慢几成”更有用：

- lmbench 的 `/dev/null` 写延迟从 2.00 到 5.26 µs，短路径很容易显出额外边界成本。
- 两进程切换从 7.00 到 16.22 µs，表明线程交接相关开销确实存在。
- 文件 reread 带宽为 41.51 对 40.43 MB/s，差距很小；而 TCP 带宽为 18.03 对 13.23 MB/s，不能据文件缓存结果推断所有 I/O 都差不多。
- hbench 的 4 KB mmap 为 25.2 对 35.0 µs，8 MB mmap 却为 53.7 对 54.0 µs。负载规模不同，固定成本占比就不同。
- hbench 测得 `getpid` 为 1.69 对 4.55 µs，与表 2 的 1.68 对 3.95 µs 不完全一致，正是作者保留多种测量方法的理由。

**图 6（p.9）** 把 lmbench 结果按原生 Linux 归一化。横向柱的数值是无量纲的 slowdown；延迟越大越差，带宽则取反向比例后再画，所以两类指标都是柱越短越好，Linux 基准为 1。图中部分极慢结果用越界标注表示，不能把绘图区右边缘当作实际最大值。

**编者复算 · 先统一优劣方向。** 对同一个 `pipe`，L4Linux 的延迟放大为 $52.07/29.00\approx1.80$；按单位工作耗时换算的带宽倍率则是 $40.50/37.61\approx1.08$，分子分母要反过来。图 6 各种填充的**右端点**已经是相对 Linux 的倍率，不要把端点相加。图中越界的写 `/dev/null` 标成 64.5，和 $128.97/2.00$ 相符；用户态 MkLinux 的 pipe 延迟标成 25.8，而表 3 的 $722.42/29.00\approx24.91$。原图和表不能在此处精确互推，不改动任一原数，也不把差异归因于未报告的实验条件。

<details><summary>表 3 读数册 · 两套基准的全部条目和各自标准差（PDF p.10）</summary>

每格先给读数，再用括号给标准差百分比。列顺序统一为原生、L4Linux 两个入口、MkLinux 两个位置。hbench 里两行上下文切换在原表都印成 `ctx 0K 2`，下文按先后区分，不能擅改成两种特定规模。

**lmbench：延迟（µs）**

| 操作 | Linux | L4 库 | L4 跳板 | Mk 内核内 | Mk 用户态 |
|---|---:|---:|---:|---:|---:|
| 写 /dev/null | 2.00 (0%) | 5.26 (10%) | 7.80 (6%) | 24.33 (9%) | 128.97 (2%) |
| Null Process | 973 (1%) | 2749 (4%) | 2765 (1%) | 3038 (1%) | 3601 (1%) |
| Simple Process | 7400 (1%) | 12058 (2%) | 12393 (1%) | 14066 (1%) | 19667 (1%) |
| /bin/sh | 42412 (1%) | 61115 (7%) | 62353 (1%) | 73201 (2%) | 106853 (1%) |
| mmap | 52.20 (2%) | 64.28 (7%) | 69.35 (8%) | 345.33 (2%) | 566.06 (1%) |
| 切换，2 进程 | 7.00 (0%) | 16.22 (6%) | 18.20 (6%) | 78.67 (9%) | 79.87 (7%) |
| 切换，8 进程 | 12.40 (4%) | 22.22 (6%) | 28.00 (4%) | 85.67 (3%) | 96.26 (6%) |
| Pipe | 29.00 (2%) | 52.07 (7%) | 69.40 (6%) | 308.33 (1%) | 722.42 (2%) |
| UDP | 159.40 (3%) | 243.02 (4%) | 263.80 (2%) | 613.33 (4%) | 1040.26 (2%) |
| RPC/UDP | 321.40 (1%) | 526.57 (3%) | 528.80 (3%) | 1095.33 (4%) | 1743.29 (2%) |
| TCP | 207.40 (2%) | 287.57 (4%) | 308.80 (5%) | 562.00 (4%) | 1047.03 (2%) |
| RPC/TCP | 459.60 (2%) | 729.76 (5%) | 736.20 (4%) | 1243.33 (4%) | 2014.90 (2%) |

**lmbench：带宽（MB/s）**

| 操作 | Linux | L4 库 | L4 跳板 | Mk 内核内 | Mk 用户态 |
|---|---:|---:|---:|---:|---:|
| Pipe | 40.50 (2%) | 37.61 (3%) | 35.25 (3%) | 13.11 (2%) | 10.57 (2%) |
| TCP | 18.03 (2%) | 13.23 (2%) | 13.41 (3%) | 11.54 (1%) | 10.88 (2%) |
| 文件重读 | 41.51 (1%) | 40.43 (1%) | 40.26 (3%) | 37.51 (3%) | 34.04 (2%) |
| 映射重读 | 65.73 (1%) | 54.96 (6%) | 55.03 (7%) | 61.54 (0%) | 58.66 (7%) |

**hbench:OS：延迟（µs）**

| 操作 | Linux | L4 库 | L4 跳板 | Mk 内核内 | Mk 用户态 |
|---|---:|---:|---:|---:|---:|
| getpid | 1.69 (0%) | 4.55 (1%) | 6.91 (1%) | 19.14 (1%) | 111.9 (1%) |
| 写 /dev/null | 2.74 (0%) | 6.67 (5%) | 8.20 (4%) | 26.30 (1%) | 124.1 (1%) |
| Null Process | 983 (1%) | 2561 (1%) | 2904 (1%) | 3101 (1%) | 3572 (1%) |
| Simple Process | 7490 (1%) | 12431 (1%) | 12433 (1%) | 14144 (1%) | 19255 (0%) |
| /bin/sh | 40864 (3%) | 58845 (1%) | 57968 (1%) | 69990 (1%) | 100763 (1%) |
| mmap 4 KB | 25.2 (0%) | 35.0 (2%) | 49.4 (2%) | 242.7 (1%) | 439.6 (1%) |
| mmap 8 MB | 53.7 (1%) | 54.0 (2%) | 74.9 (1%) | 360.1 (1%) | 561.9 (1%) |
| ctx 0K 2（上） | 8.05 (2%) | 17.1 (4%) | 20.0 (3%) | 69.6 (3%) | 79.9 (2%) |
| ctx 0K 2（下） | 8.45 (3%) | 17.0 (3%) | 16.7 (6%) | 76.2 (2%) | 88.6 (3%) |
| Pipe | 31.0 (2%) | 62.3 (3%) | 78.99 (3%) | 316.1 (1%) | 721.6 (1%) |
| UDP | 154 (1%) | 214 (1%) | 251 (3%) | 625 (1%) | 1037 (1%) |
| RPC/UDP | 328 (2%) | 554 (2%) | 577 (3%) | 1174 (1%) | 1763 (1%) |
| TCP | 206 (2%) | 264 (2%) | 302 (1%) | 568 (1%) | 1030 (1%) |
| RPC/TCP | 450 (2%) | 754 (2%) | 760 (3%) | 1344 (1%) | 2035 (1%) |

**hbench:OS：带宽（MB/s）**

| 操作 | Linux | L4 库 | L4 跳板 | Mk 内核内 | Mk 用户态 |
|---|---:|---:|---:|---:|---:|
| Pipe 64 KB | 40.3 (1%) | 35.5 (1%) | 32.6 (2%) | 12.7 (1%) | 10.4 (2%) |
| TCP 64 KB | 18.8 (1%) | 14.6 (1%) | 14.1 (1%) | 11.6 (1%) | 9.4 (2%) |
| 文件读 64/64 | 35.3 (1%) | 34.5 (4%) | 32.2 (1%) | 32.7 (3%) | 30.1 (4%) |
| 映射重读 64 KB | 97.5 (1%) | 91.4 (1%) | 78.8 (1%) | 89.4 (1%) | 77.7 (3%) |

</details>

### §4.4 图 7–9：应用级别的代价与坐标含义

**图 7（p.9）** 测重新编译 Linux 服务器所需的实际经过时间，单位为秒：Linux 476 s；L4Linux 506 s（+6.3%）；trampoline 版本 509 s（+6.9%）；MkLinux 内核内版本 555 s（+16.6%）；用户态版本 605 s（+27.1%）。短调用几倍的差距，没有等比例传递到完整编译任务。

另一个宏基准是 AIM Multiuser Benchmark Suite VII。它使用混合负载逐步增加系统压力，并寻找最大吞吐量；作者声明这些结果**没有经过 AIM Technology 认证**。AIM 动态链接共享 libc，因此 L4Linux 在这里不承担旧静态二进制的 trampoline 路径开销。

看图 8、9 时要分清：

| 图 | 横轴 | 纵轴 | 正确读法 |
|---|---|---|---|
| 图 8，p.9 | AIM simulated load，AIM 负载单位 | Real time，一次基准运行的经过时间；原图没有标明时间单位 | 同一负载下越低越好；不自行把横轴改成进程数，也不擅自给纵轴补单位 |
| 图 9，p.9 | 同上 | Jobs per Minute，每分钟完成工作数 | 越高越好；平台区域体现饱和吞吐量 |

MkLinux 曲线较早结束，是因为基准达到该系统最大吞吐附近就停止增加负载，不表示图中遗漏后半段记录。

论文正文报告的最大吞吐是：原生 Linux **130 jobs/min**，L4Linux **123 jobs/min**，MkLinux 内核内 **95 jobs/min**，用户态 **81 jobs/min**。L4Linux 约保留原生的 95% 吞吐。不要把这项“约 5% 吞吐损失”与所有负载的运行时间差混用：论文另报 L4Linux 跨负载平均运行时间慢 8.3%，最大负载处慢 6.8%。MkLinux 用户态相应为平均慢 49%、最大负载处慢 60%，内核内为 29% 与 37%。

这些结果支持“在这套实现、硬件与负载下，兼容层典型成本约 5%–10%”。它们不证明任意应用、任意微内核、任意服务拆分都只损失这个比例。[P18 §5.3–5.4，pp.8–10]

## §5 扩展性能：不要把不同语义当成同一个接口

### §5.1 管道、RPC 和映射传输

第 6 节先说明：以下是具体可行实例，尚不知道对大型系统的总体收益。作者比较传统 Linux 管道、L4 用户态管道模拟、同步 RPC、通过页映射完成的 RPC，观察绕开兼容服务器后能得到什么。[P18 §6.1，p.11，表4]

L4 的 IPC 本来同步，用户态管道模拟需要额外线程负责缓冲，才可提供接近 POSIX 的异步管道语义；论文明确说它**不支持 signaling**。同步 RPC 则直接使用阻塞式通信，没有管道缓冲，因此并非语义完全等价的替代。

| 代表路径 | 表 4 延迟（µs） | 带宽（MB/s） | 解释 |
|---|---:|---:|---|
| 原生 Linux pipe | 29 | 41 | 通用管道 |
| L4Linux 的 Linux pipe | 46 | 40 | 仍经过 Linux 服务器 |
| 用户态直接 L4 pipe | 22 | 48–70 | 在 L4 IPC 上补缓冲语义 |
| 同步 L4 RPC | 5 | 65–105 | 改用同步请求—回复语义 |
| 同步 mapping RPC | 12 | 2470–2900 | 改变映射而非复制全部字节 |

表 4 的其余对照包括 trampoline pipe（56 µs、38 MB/s）、MkLinux 用户态 pipe（722 µs、10 MB/s）和内核内 pipe（316 µs、13 MB/s）。这些是该表自己的测量，不应拿表 3 中不同测量结果替换。例如表 3 的 L4Linux pipe 延迟为 52.07 µs，不是表 4 的 46 µs。

延迟测试通常用 1 字节反复 ping-pong；**映射路径改为一页**，而且计入之后 unmap 的成本。带宽测试约传 50 MB，以 64 KB 块传递；映射用对齐的 64 KB 区域。表中只测通信，不测生成和消费数据的成本。

因此，2470–2900 MB/s 不是那台 Pentium 突然拥有相应的数据复制吞吐。接收者获得的是页面访问权，真正读取数据仍须走存储层次。作者还分析 L2 直接映射缓存的冲突、目的区预读，以及测试反复发送相同 64 KB、接收方不真正读取内容的特性。只看“复制一次或两次”不足以解释全部带宽差异。

<form class="rag-reel" id="map-bandwidth" tabindex="-1" aria-labelledby="map-bandwidth-title">
<div class="rag-toolbar">
<strong id="map-bandwidth-title">表 4 的 2900 MB/s 究竟经过了哪里？</strong>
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
<figure class="diagram" id="map-bandwidth-full" title="全图 · 量的是一次临时授权"><img src="assets/diagrams/map-bandwidth.svg" width="480" height="379" alt="两个窗口指向同一段内存。红叉是使用期结束时拆掉的映射；底部格子仅表示数据连续段，不表示硬件页数。" /></figure>
<p><strong>量的是一次临时授权</strong>两个窗口指向同一段内存。红叉是使用期结束时拆掉的映射；底部格子仅表示数据连续段，不表示硬件页数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="map-bandwidth-1" title="1 / 4　先分清两个虚拟地址"><img src="assets/diagrams/map-bandwidth-1.svg" width="480" height="379" alt="发送方提供已有映射；接收方指定可接收的位置。大块带宽实验用对齐的 64 KB 区域。" /></figure>
<p><strong>先分清两个虚拟地址</strong>发送方提供已有映射；接收方指定可接收的位置。大块带宽实验用对齐的 64 KB 区域。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="map-bandwidth-2" title="2 / 4　同一批字节多一个入口"><img src="assets/diagrams/map-bandwidth-2.svg" width="480" height="379" alt="接收方得到访问权，地址翻译变了。这里没有一条把所有字节搬进接收方私有副本的数据路径。" /></figure>
<p><strong>同一批字节多一个入口</strong>接收方得到访问权，地址翻译变了。这里没有一条把所有字节搬进接收方私有副本的数据路径。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="map-bandwidth-3" title="3 / 4　补上应用真正要做的事"><img src="assets/diagrams/map-bandwidth-3.svg" width="480" height="379" alt="若接收方逐字节校验，这部分读流量仍会经过存储层次。虚线是反事实补充，不在论文计时里。" /></figure>
<p><strong>补上应用真正要做的事</strong>若接收方逐字节校验，这部分读流量仍会经过存储层次。虚线是反事实补充，不在论文计时里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="map-bandwidth-4" title="4 / 4　收回授权也有代价"><img src="assets/diagrams/map-bandwidth-4.svg" width="480" height="379" alt="论文把后续撤销计入，仍不计生成和消费数据。延迟栏另测单页，不要把两列合成一个试验。" /></figure>
<p><strong>收回授权也有代价</strong>论文把后续撤销计入，仍不计生成和消费数据。延迟栏另测单页，不要把两列合成一个试验。</p>
</div>
</div>
</form>

**编号校读。** p.11 表 4 和逐项定义中，(2) 为异步 L4 pipe，(3) 为同步 RPC，(4) 为映射 RPC。附近有一句把同步 RPC 写成 (2)，这里按表内行名。若只转发命令、不读载荷，映射调整可能有用；若要为每字节求和，下界中就多了整段读流量。表内最快延迟是 5 µs，最高带宽却落在另一行；连延迟测试的载荷大小也不同，不能合成一个“5 µs、2900 MB/s”的接口。

### §5.2 用户态分页操作：Fault、Trap 与 Appel 测试

表 5（p.12）使用处理器时间，单位 µs：[P18 §6.2，pp.11–12]

- **Fault：6.2 µs，Linux 对照为 n/a。** 完整路径包含故障指令、page fault、给独立 pager 的 IPC、映射一张已有页，并最终完成原指令。n/a 表示标准接口没有这项对等能力，不是零耗时。
- **Trap：L4 3.4，Linux 12。** 从写一个写保护页到进入相应处理程序，不等同完整故障恢复时间。
- **Appel1：L4 12，Linux 55。** 访问随机受保护页；处理程序解除该页保护、保护另一个页，然后继续。对应 `trap + prot1 + unprot`。
- **Appel2：L4 10，Linux 44。** 先保护 100 页，再随机访问；每次故障解除当前页保护并继续，对应批量保护摊入的 `protN + trap + unprot` 模式。

L4 版本把专用 pager 关联给测试线程。它处理自己能解决的故障，把不能解决的继续交给 Linux 服务器。这展示了服务层次的组合，而不是用“所有故障都成功映射同一页”的玩具方案替代全部 Linux VM。

Appel/Li 原论文的机制背景由[第 17 讲课程资料](#/c/mit-6.s081-2020/lec/lec17?v=materials)负责；这里仅解释本篇重复这些测试的目的与结果，不重复整篇阅读。

### §5.3 缓存分区：实时系统关心最坏情况

实时任务的关键不是平均有多快，而是能否在最坏情况下按时完成。另一个任务占用了同样的 cache line，即使 CPU 调度时间分配准确，也可能通过缓存扰动显著延长运行时间。[P18 §6.3，p.12]

论文用用户态内存管理 pager 控制物理页的选择，从而对 L2 缓存占用进行分区。一个 64×64 矩阵乘法在不受干扰时耗时 10.9 ms；每 100 µs 被制造缓存冲突的合成负载打断时，最坏执行时间变成 96.1 ms。分区后，pager 从总计 64 个 secondary-cache pages 中给矩阵计算独占 3 个，最坏时间降到 24.9 ms。

这仍比无干扰慢，因为没有消除 L1 干扰，也没有让 64 KB 工作集完全免于 L2 miss。论文列出的 slowdown 为 8.85 和 2.29；从公开四舍五入后的时间计算会有少量差异，不应假装拥有更精确原始数据。

“快约四倍”比较的是受干扰的两种最坏情况，不是平均吞吐量；也不是整个系统获得免费加速。给实时任务保留资源会减少分时任务可用资源。它展示的是：不同策略可以在同一 L4 上共存，并由用户态服务实施，而不必让所有应用接受一套固定 Linux 内存策略。

## §6 替代方案：更低层或放进内核，一定更快吗

### §6.1 PCT 与 IPC 的比较必须数同等工作

**Protected Control Transfer（PCT）** 是通过被调方定义的入口进行受保护的跨地址空间控制转移，接口比带同步和消息语义的 IPC 更低层。作者最初估计 PCT 可能明显更快，但优化后的 Alpha 21164 实现缩小了差距。[P18 §7.1，pp.12–13，表6]

表 6 的单位是 **cycles**，平台是 **Alpha 21164**，不是前面的 133 MHz Pentium。最终 PCT 为 38 cycles，IPC 为 45 cycles；进入/离开 PAL mode、建立/关闭栈帧、切换地址空间号等占了共同成本。多出的 IPC 工作包含接收条件检查、参数保存、调度状态等，为同步、消息传送及线程执行提供支持。

<details><summary>逐行核表 6：把列出的成本直接相加，会得到原表的总数吗？</summary>

共同操作包括进入 PAL 5、开帧 7、检查接收者 2、地址空间切换 10、关帧 7、离开 PAL 2，共 33 个周期。其余逐项如下，短横表示该列没有这项：

| 表列操作 | PCT | IPC |
|---|---:|---:|
| 判定收或发 | — | 0.5 |
| 检查是否需转 chief | — | 0.5 |
| 接收方是否接受 | — | 1 |
| 设置接收超时 | — | 1 |
| 保存接收参数 | — | 2 |
| 检查排队状态 | — | 1 |
| 切换内核线程 | — | 6 |
| 留下调用方标识 | 2 | — |
| 找被调入口 | 2 | — |
| 编者按显示行求和（含共同项） | 37 | 45 |
| 论文总计行 | 38 | 45 |

原表 PCT 的分项显示值加出 37，与正文和总计行的 38 差 1。原文没有给出足以分摊该差额的信息。引用论文结论时保留 38 和 45，不杜撰一个附加步骤补齐。作者早先预计的是 30 对 80，别把这组估计当作优化后结果。

</details>

不能看到差 7 cycles 就认定 PCT 的完整服务一定快。若服务需要同步、消息与执行栈，低层原语之外仍要补上这些工作。表的 PCT 假设还包括入口位置已由内核维护、被调用方能够指定或验证栈、需要保存返回信息；用户态身份验证所需周期没有算进去。

两种模型的资源特征也不同：PCT 让同一线程进入另一个空间；IPC 在发送线程与接收线程之间传消息。若要在服务器中同时保有 $n$ 个活动 RPC，IPC 模型需准备相应线程资源；PCT 主要需要用户态栈。反过来，预先分配接收线程和栈，也方便为实时客户保留服务资源。这是语义与资源组织的权衡，不是单个延迟值能决定的。

论文还提到 **Clans & Chiefs**：跨 clan 边界的消息被内核强制转送到用户态 chief，便于实施访问控制或将远程消息交给网络服务器。这里是当年 L4 的安全与转发机制，不能直接称为所有现代 L4 的通用接口。

### §6.2 Grafting 的成本从哪里来

把扩展代码下载进内核可以减少用户/内核与地址空间切换，但扩展必须完全可信，或通过语言、检查、事务、沙箱等方式限制行为。论文讨论 Vino、Exokernel 和 SPIN，是为了问：这些机制的总成本，是否必然小于用户态服务加高效 IPC？[P18 §7.2，pp.13–14]

SPIN 的虚拟内存微基准表面上比本文的 L4 数值慢 2–4.7 倍，几何平均约 3.1 倍；但作者明确警告，SPIN 在 133 MHz Alpha 21064，L4 在 133 MHz Pentium。即使主频相同，也不是同一机器，不能把这个比值当作架构优越性的严格证据。

论文因此保留问题：内核扩展是否能超过微内核路线，仍未定论。用户态 L4Linux 超过 co-located MkLinux，也只说明 co-location 本身不足以弥补一个低效基础实现，不等于证明 co-location 在任何快速微内核里都没有用。

## §7 可以带走哪些结论，哪些仍未证明

1. **较快的底层机制会传递到真实应用。** L4 与 Mach 上的 Linux 环境比较，说明不能只用旧系统的 IPC 结果给整个微内核路线判定上限。
2. **兼容性可用较小的应用级性能代价取得。** 但 5%–10% 是这套单服务器系统及所测负载的范围，不能推广成任意微内核的固定税率。
3. **小接口可以容纳不同策略。** 用户态 pager、专门化通信和缓存分区给出具体证据；扩展部分主要是实例，未测出所有大型应用的总体收益。
4. **比较前先对齐语义和平台。** 异步管道不等于同步 RPC；映射访问权不等于搬运字节；最坏时延不等于平均吞吐；相同 MHz 不等于相同硬件。
5. **尚未由本文证明的事情**包括：多服务器拆分后的整体性能、现代多核上的可扩展性、整个 Linux 服务的故障隔离与恢复、完整安全证明，以及现代 CPU 上是否保持相同比例。

论文 §8（p.14）把这些结果作为继续探索“专用应用与普通 OS 共存”的理由，而不是宣布研究结束。可用性段落给出当年的发布地址；pp.14–15 的致谢和 36 项参考文献已阅读核对，但不作为另行完成这些外链论文阅读的证据。

## §8 把结论放回实验格子

<details><summary>若要单独检验 co-location，直接比较用户态 L4Linux 和内核内 MkLinux，缺少哪个对照？</summary>

两者同时换了底座和放置方式。先比较同一 MkLinux 的用户态与内核内两个版本，才较接近位置效应。要外推到 L4 还需要其他条件一致的内核内 L4Linux；论文没有给出这一格。Mach 移植还小改过架构无关的内存系统，版本号也并非相同。

</details>

<details><summary>若程序只做短小请求，表 4 足够支持“总选映射方案”吗？</summary>

不够。同步 RPC 的单字节往返只要 5 µs；映射行是单页 12 µs，且要求对齐与接收授权。还得知道应用是否允许同步阻塞、是否真的消费全量数据、是否要在撤销后保留私有副本。回到[课堂从寄存器消息转到页映射的时段](#/c/mit-6.s081-2020/lec/lec18?v=draft&section=t3420)。

</details>

## 来源、页码与许可

- **P18**：Hermann Härtig、Michael Hohmuth、Jochen Liedtke、Sebastian Schönberg、Jean Wolter，*The Performance of µ-Kernel-Based Systems*，SOSP ’97，1997-10-05–08，Saint-Malo。[MIT 2020 课表所链 PDF](https://pdos.csail.mit.edu/6.S081/2020/readings/microkernel.pdf)。本页页码为该 15 页 PDF 内页码，不是会议论文集连续页码。
- 课程根目录 `sources/followup/microkernel.pdf`；快照获取于 2026-11-06，服务器 Last-Modified 为 2025-09-05，SHA-256 见本讲 `sources/manifest.json`。历史课程 URL 不保证文件从未更新。
- 图表位置：图 1–4 的 pp.4–6、图 5/表 2 的 p.8、图 6–9 的 p.9、表 1/3/4/5/6 的 pp.7/10/11/12/13 原页，以及 p.1 版权声明。核对页图保存在 sources 作为阅读证据，不在正文重新发布论文整页图片。
- 首页是 **© 1997 ACM** 许可声明：允许符合条件的个人/课堂复制和注明出处的摘要，对公开服务器再发布另有许可要求。它不是 MIT 课程网站的 CC BY 许可。本页采用自主组织的机制讲解、数据事实和实验评论，不是逐段全文译本。
- 官方 `l-organization.txt` 是课堂提纲，仅用于术语、结构和边界核对；课堂讲授见[中文译稿](#/c/mit-6.s081-2020/lec/lec18?v=draft)。未运行论文基准或课程实验。
