---
source: Biscuit OSDI 2018 论文（印刷页 89–105，PDF 第 2–18 页）与 MIT 2020 Biscuit FAQ
license: 论文仅确认开放获取，未确认全文翻译授权，采用自主译述；FAQ 按课程网站 CC BY 3.0 US 署名并整理
status: 指定版本分节精读；数字来自原文，分步图及复算为编者讲解，未复现实验
---

# 第 20 讲 · Biscuit 精读：一份预留怎样跨过 GC？

**调用结束，能把它的额度全部还给下个请求吗？再过一次 GC，能把所有预留一起清空吗？** 假如第一次留下了一个打开的文件，第二次发生时另一个调用才做了一半，两个看似合理的“清零”都会重复许诺一部分内存。

从图 2 的[三本账](#/c/mit-6.s081-2020/lec/lec20?v=materials&section=carry-reserve)读起，再到图 8 看增加余量的代价，最后按 §8.5 [核算一次请求](#/c/mit-6.s081-2020/lec/lec20?v=materials&section=poll-delay)。正文按 OSDI 2018 的印刷页码定位；图、表数值来自指定版，分步图和反事实问题是编者推演。第 5 节独立整理课程 FAQ 的 26 个问题；回答与论文限定分开读。

## 1. 读这篇论文应拆开的四个问题

“高级语言能否写内核”其实包含四个不同问题：能否表达硬件操作，是否降低开发难度，语言本身增加多少开销，以及最后造出的系统是否具有实用性能。一个问题的答案，不能代替另一个问题的证据。

论文使用 Go 1.10 构建 x86-64 单体 POSIX 风格内核，尽量保留传统 Unix 组织。这与许多利用类型安全探索新架构的研究不同：它希望减少架构变量，聚焦语言选择。已有的 Pilot、Lisp machine、SPIN、Singularity、J-kernel、KaffeOS 等说明高级语言内核早已可行，却不直接给出同功能 C／Go 的成本差。用户程序的 GC 研究也不能直接推出内核结果，因为对象、并发与资源耗尽条件不同。〔论文 §1–3，p.89–91〕

课堂已经详细讲过 C 的控制力、内存安全和开发收益，见 [03:00 的 C](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t0180)、[51:00 的高级特性](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3060) 及 [57:00 的共享节点](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3420)。这里补充论文的精确机制、实验口径与限制，尤其关注“入口预留为何成立”与“漂亮数字的适用条件”。

### 1.1 系统边界：内核用 Go，不等于应用必须用 Go

论文图 1（p.92，PDF 第 5 页）的层次从上往下是用户进程、Biscuit、Go runtime、shim。用户／内核隔离仍使用硬件页权限；用户程序可以用任意语言，评测程序主要是 C／C++。每个用户线程有对应的内核 goroutine，承接系统调用、用户缺页与异常处理。

支持的功能包括 COW fork、按需清零、懒文件映射与 `mmap`，用户线程与 futex、日志文件系统、TCP/IP 和 POSIX sockets。目录查找先走读无锁缓存，失配再按路径逐个锁目录；日志批量提交，数据写可绕过日志。磁盘驱动使用 DMA、命令合并、NCQ 与 MSI，网卡驱动也用 DMA／MSI。这些设计是取得高性能的工程条件，而不是选择语言后自动获得的东西。〔§4〕

论文也明确列出缺失：没有进程优先级，未面向大规模多核与 NUMA 优化，没有交换到磁盘、页面回收所需的反向映射，也没有完整的多用户、ACL、地址随机化等安全功能。不能把类型安全替代成这些功能已经齐备。图 4（p.97）列有 58 个系统调用，但不是完整 Linux ABI。

<details><summary>图 4 · 把 58 个系统调用按原图行序展开，核对哪些接口确实存在</summary>

```text
accept    bind        chdir       close       connect       dup2       execv       exit
fcntl     fork        fstat       ftruncate   futex         getcwd     getpid      getppid
getrlimit getrusage   getsockopt  gettid      gettimeofday  info       kill        link
listen    lseek       mkdir       mknod       mmap          munmap     nanosleep   open
pipe2     poll        pread       prof        pwrite        read       readv       reboot
recvfrom  recvmsg     rename      sendmsg     sendto        setrlimit  setsockopt  shutdown
socket    socketpair  stat        sync        threxit       truncate   unlink      wait4
write     writev
```

找 `poll` 很容易，找不到 `select`。这能解释 §8.3 为什么单独交代 Redis 的改动。看见 `mmap` 和 `fork` 也不意味着交换、反向映射或所有 Linux 选项都已经具备。

</details>

## 2. 入口预留的精确含义

课堂从 [33:00](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t1980) 到 [45:00](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t2700) 讲解了分配器等待可能造成死锁，以及把等待前移到系统调用入口的动机。论文 §6 进一步给出：**预留的是一个调用引入的最大同时存活堆数据量，不是该调用累计分配的字节数。**〔p.93–95〕

### 2.1 两套分配器，两个失败契约

Biscuit 的 Go 堆用于文件、进程、TCP 状态、映射描述等对象；物理页面由另外的页面分配器管理。进程内存页、文件缓存页、socket／pipe 缓冲页和页表页不从 GC 堆分配。页面可以有多个引用，使用引用计数跟踪。

因此，“堆预留后分配不失败”只适用于相关的 Go 堆分配。**物理页面分配仍会失败，内核仍必须检查并恢复，通常向用户返回系统调用错误。** 普通 I/O、权限或参数错误也不会因预留而消失。把这个方案理解成“Biscuit 的所有系统调用永不失败”，会直接误读论文保证范围。

### 2.2 图 2：怎样保守估计尚可承诺的容量

固定给 Go 堆的 RAM 为 $M$，新调用的需求上界为 $s$。收集器并不在任意时刻都知道精确的存活量，因此系统维护三个保守计数：

| 记号 | 含义 | 为什么需要 |
|---|---|---|
| $g$ | 上一次 GC 测得的存活字节数 | 已有长期对象的基线 |
| $c$ | 自该次 GC 后，已结束调用留下的保守占用记账 | 防止把已完成请求的长期对象误当空闲 |
| $n$ | 正在执行的调用所持预留总额 | 防止多个并发调用承诺同一份空间 |

令 $L=g+c+n$。原图的准入条件是严格不等式：

$$L+s<M.$$

满足时把 $s$ 加入 $n$；否则唤醒 killer thread，在安全入口等待。调用结束，若累计实际分配为 $a$，从 $n$ 扣掉 $s$，并向 $c$ 加入 $\min(a,s)$。即使 $a>s$，静态分析已保证这些分配不可能全部同时存活，所以保留 $s$ 的占用上界足够。这里并没有声称返回时全部对象立即被释放。

GC 更新已知存活量并清零 $c$，但**保留 $n$**，因为一个尚未结束的系统调用可能跨越本次 GC，之后仍会分配。若把它的预留也清掉，就会对后来的请求重复承诺容量。实际实现还要正确同步计数；图 2 是解释算法的伪代码，不是可直接复制的无锁实现。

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

<form class="rag-reel" id="carry-reserve" tabindex="-1" aria-labelledby="carry-reserve-title">
<div class="rag-toolbar">
<strong id="carry-reserve-title">图 2：一次 GC 会抹掉多少承诺？</strong>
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
<figure class="diagram" id="carry-reserve-full" title="全图 · 把三类数字按同一尺度排开"><img src="assets/diagrams/carry-reserve.svg" width="480" height="402" alt="容量自拟为 100 个单位，段内是各项数值，右端是总账。红框不是已分配内存，而是新请求试图取得的额度。" /></figure>
<p><strong>把三类数字按同一尺度排开</strong>容量自拟为 100 个单位，段内是各项数值，右端是总账。红框不是已分配内存，而是新请求试图取得的额度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="carry-reserve-1" title="1 / 4　老请求还没结束"><img src="assets/diagrams/carry-reserve-1.svg" width="480" height="402" alt="上次 GC 量得 40，之后结束的调用记入 15，执行中的预留为 20。保守总账是 75。" /></figure>
<p><strong>老请求还没结束</strong>上次 GC 量得 40，之后结束的调用记入 15，执行中的预留为 20。保守总账是 75。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="carry-reserve-2" title="2 / 4　让 A 执行"><img src="assets/diagrams/carry-reserve-2.svg" width="480" height="402" alt="A 上界为 20。新的总账 95 严格小于 100；执行中那一栏变成 40。" /></figure>
<p><strong>让 A 执行</strong>A 上界为 20。新的总账 95 严格小于 100；执行中那一栏变成 40。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="carry-reserve-3" title="3 / 4　两个调用都跨过 GC"><img src="assets/diagrams/carry-reserve-3.svg" width="480" height="402" alt="假设本次测得存活量 42。已结束调用的账清零，但两个调用都还可能继续分配，执行中仍保留 40。" /></figure>
<p><strong>两个调用都跨过 GC</strong>假设本次测得存活量 42。已结束调用的账清零，但两个调用都还可能继续分配，执行中仍保留 40。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="carry-reserve-4" title="4 / 4　A 结束，B 到门口"><img src="assets/diagrams/carry-reserve-4.svg" width="480" height="402" alt="A 的累计分配只有 6，移走 20 的预留，补记 6。此时 42 加 6 加 20 是 68。B 要 32，图 2 的严格小于号让它先等。" /></figure>
<p><strong>A 结束，B 到门口</strong>A 的累计分配只有 6，移走 20 的预留，补记 6。此时 42 加 6 加 20 是 68。B 要 32，图 2 的严格小于号让它先等。</p>
</div>
</div>
</form>

**编者反例。** 假设老请求和 A 都跨越收集。如果错误地把 $n$ 也清零，账本只剩 42。一个需求 50 的新请求便会被误判为 $42+50<100$；把仍未兑现的两笔 20 加回来，保守总额其实是 132。反过来，若把每次累计分配都不加区分地记进 $c$，顺序复用临时对象的长循环又会受到过重惩罚。原图用 $\min(a,s)$ 是在承接**可能留下的对象**，不是精确测量了它们。

注意 p.94 前文先描述理想的“至少有 $s$ 可用”，接下来的文字和图 2 伪代码却都明确写作严格小于。若要求逐步执行这张图，就按严格条件判断边界。计数区间只是保守估算，不能把彩条当成物理堆上互不重叠的对象地址图。

当堆很空时，真实分配很可能先耗掉 free list，触发普通 GC；当长期对象逐渐填满堆时，也可能先触发准入不足。后者先执行 GC，再决定是否需要终止进程，避免把可回收垃圾误当不可释放的存活对象。〔§6.2，图 2，p.94／PDF 7〕

### 2.3 MAXLIVE：不是给任意程序自动算精确峰值

工具分析 Biscuit 与所用 Go 包，利用 SSA、调用图、指针和逃逸分析确定每处可能分配，以及哪些分配在某个调用返回后必然不再存活。课堂的 `h` 向 `g` 返回对象例子见译稿 45:00–48:00。

论文还处理语言隐式分配：

- 创建 goroutine 被计为一个可能逃逸的最大内核栈分配；新 goroutine 开始工作时另行预留。
- `defer` 的内部状态也要计入，即使 SSA 不把它表示成普通对象。
- map／slice 插入可能扩容，不能只看新增元素。作者补了 **70 个容量注解**。
- 自动无法得到有效边界的循环，补了 **78 个循环上界注解**。部分递归改成更易分析的写法，所用 `time`、`fmt` 包也各有必要调整。

还有约 20 个循环，最坏上界难表达或过大，例如 `poll` 处理唤醒竞争、遍历目录块、逐页处理用户写缓冲区。它们采用 **deep reservation**：每轮只尝试预留这一轮的需求。若失败，退出到调用开头的安全等待位置，之后重试，而不是持锁无限等待。`exec` 与 `rename` 的两个循环仍需要撤销部分更新；所以论文并未声称彻底没有失败恢复代码。〔§6.3.1–6.3.2〕

### 2.4 为什么关闭很多 fd 不必预留很多倍 close 的峰值

`exit`、`fork` 或 `exec` 的清理路径可能多次 `close`。最后一次关闭已删除文件，会触发文件系统更新，甚至临时创建缓存对象。若每次关闭都留下不可回收对象，需求上界会随 fd 数累积。

作者借 MAXLIVE 找出 `close` 返回后仍可能活着的分配，再手工保证它们已不可达，或者只是可在内存紧张时驱逐的缓存。于是后一次关闭能够重复利用前一次的工作空间，预留一个 `close` 的峰值便足以覆盖这部分清理。论文报告除 `rename`（1 MB）、`fork`（641 kB）外，其余系统调用堆上界小于 500 kB。`close` 是唯一需要配合工具进行这种手工生命周期分析的系统调用。〔p.95；FAQ 对此另有澄清〕

后台线程也要预留。特别是进程退出依赖的文件系统日志线程，必须始终持有自己的预留，否则“杀掉占内存进程以释放内存”的步骤可能自己缺少资源。其他如 ICMP 工作线程，可以在工作前申请，空闲时释放额度。

### 2.5 killer thread 与两个尚未解决的边界

killer 的顺序是：先 GC；若不足，要求缓存尽量驱逐并再次 GC；仍不足，再按映射区域、fd、线程等对象数量选一个资源占用较多的进程终止，随后重新收集，够用时唤醒等待者。

这个选择是启发式，不是识别“坏程序”的可靠算法。没有明显资源滥用者时，可能终止重要进程，也可能让请求等很久。POSIX 缺少一种通用、优雅的资源撤回接口，因此入口预留解决的是内核中的一部分失败与死锁复杂性，不是所有 OOM 场景下的用户体验。

论文 §6.4 特别承认两个实现缺口：

1. **GC 自己也可能需要分配。** 标记工作栈可能增长；作者提出可退回扫描标记位图的办法，但没有实现。实验中工作栈最多占堆 RAM 的 0.8%，可以低成本预留，却不等于极端情况已被形式化消除。
2. **碎片。** 非移动收集器不压缩内存；总空闲足够，某个对象尺寸仍可能无处安放。应按尺寸类别分别计算预留上界，但当时实现还没有做。

因此必须把“算法在假设下保证分配”与“原型已处理一切底层分配边界”区分开。

## 3. GC 与实现：课堂框架之外的细节

### 3.1 Go 1.10 收集器到底做什么

该版本使用并发、并行、非移动的标记清扫。平常从已有 free list 分配；空闲空间降到阈值后开始追踪可达对象，分配调用承担一部分标记工作。并发阶段用编译器写屏障处理引用更新；开始与结束各有一次短暂的全局协调暂停，之后清扫重建空闲表，工作仍与内核执行交错。它不是复制式收集，不会移动对象来消除碎片。〔§5，p.93〕

默认启动时给 Go 堆分配总 RAM 的 1/32，并关闭普通 Go runtime 按需扩大堆的机制。在主要实验的 16 GB 机器上就是 512 MB。固定堆是论文方案与测量的条件，不能假设它与今天 Go 程序的默认堆策略相同。

降低收集延迟时，作者还改了 runtime：关闭专门的 GC worker，避免它们抢占应用 CPU；让根标记也产生 allocation credit，避免某个倒霉线程独自承担大量根扫描；把大对象标记分块从 128 kB 缩到 10 kB。这些调节应计入解释结果的背景。〔§7，p.96〕

### 3.2 Go 没有让可信底层消失

图 3 的精确计数为内核 Go 27,583 行；内核汇编 546 行，加 runtime 修改中的约 1,000 行汇编，共 1,546 行。MAXLIVE 另有 1,299 行 Go；runtime 修改另有 3,200 行 Go。还依赖约 50,000 行既有 Go runtime 与 32,000 行标准包代码，不能把“28k 内核”误读成整个可信代码只有 28k。〔p.96／PDF 9〕

图 3 再拆开 27,583 行 Go：核心 1,700、设备驱动 4,088、文件系统 7,338、网络 4,519、其他 1,105、进程 935、预留 749、系统调用 5,292、虚存 1,857。分项只加这一组；汇编、MAXLIVE 和运行时改动另列。课件把若干项取整，统计范围以论文图注为准。

内核有 90 处 `unsafe` 使用，不含 runtime 内部：操作设备寄存器与 DMA 描述符、解析网络包、转换物理地址和指针、访问用户内存。`atomic` 用于约束访问顺序，但论文指出某些读无锁代码的可移植性仍不明确。

为了预留记账，runtime 记录每条 goroutine 的分配字节数；为了设备处理，检查待运行设备 goroutine；默认栈从 2 kB 提到 8 kB，减少常见系统调用扩栈。内核 goroutine 的抢占仍依赖 Go 检查，而从用户态来的时钟中断可以强制切走用户线程。继承 runtime 调度也意味着没有自己的完整优先级策略。

### 3.3 GC 回收内存，不替代协议清理

图 5 按每千行代码统计特性使用，比较 Golang（1,140,318 行）、Moby（1,004,300 行）与 Biscuit。它是静态计数，不是动态分配次数；图中的数据类型项按变量、参数或字段声明统计。正文记有 302 处堆对象分配语句，复合对象可含多个内部对象。〔§8.1，p.97〕

**读图 5（p.97）。** 横向依次是分配、map、slice、channel、字符串、多返回值、闭包、finalizer、defer、go 语句、接口、类型断言、导入；纵轴是每千行出现数。按图例浅绿、蓝、红依次对应 Biscuit、Golang、Moby。内核并没有全面回避 slice、defer、多返回值等高层特性，而字符串和接口等并非三组中一概最高。图上没有列每根柱子的精确数表，不把目测小数冒充测值。尤其不能拿分配语句的静态密度推算图 7 每分钟的 GC 次数：一条热点语句可能执行数百万次。

`poll` 的辅助对象由等待线程与输入处理线程共同引用，GC 能简化谁最后释放的协调。但 TCP 连接关闭必须执行协议动作，不能只等对象不可达。作者没有用 finalizer 统一解决，因为带 finalizer 的循环对象存在限制；需要清理动作的对象仍使用引用计数。也避免在热点路径反复创建大量 goroutine，因为其数量会影响 GC 暂停。

代码分成 31 个 Go 包，还允许把文件系统等组件放到用户态测试竞争与崩溃安全，并复用它来制作启动盘。这是模块化带来的开发收益；本文没有重新执行这些作者测试。

### 3.4 图 6 没有把 panic 当成正常返回

论文 §8.2（pp.97–98）选择 **2017 年公布、有公开补丁的 65 个 Linux 内核执行代码类漏洞**，人工检查修补内容，反问若采用 Go，错误后果可能怎样变化。这是基于样本的反事实分类，并非在 Biscuit 上逐个运行复现实验。图 6 只列预期后果会改善的两组，另两组要读相邻正文；课件 PDF 第 43 页把四组放到同一张表里。

| 类别 | 数量 | 作者判断的范围 |
|---|---:|---|
| 无法确定 | 11 | 没有足够依据判断语言是否改变后果 |
| 逻辑缺陷 | 14 | Go 也能写出同类错误 |
| 释放后使用或重复释放 | 8 | 由 GC 管理的对象不需这类手动释放 |
| 越界 | 32 | 很多会触发运行时错误或 panic，而不是继续破坏内存 |

核算 $11+14+8+32=65$，其中 $8+32=40$，约占这个样本的 61.5%。**这不是所有 Linux 缺陷的占比，也不是 Go 内核整体安全性提高 61.5%。** 论文另提 2016–2018 年公布的 Go 漏洞；内核依赖的运行时和包、`unsafe` 边界、服务可用性都没有因此获得证明。图中的部分编号年份为 2016，和按公布年份取样不矛盾。对照[课堂 60:00 的安全讨论](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t3600)。

## 4. 评测数据该怎样读

### 4.1 统一实验条件与三个负载

除特别说明，硬件为四核 Xeon X3460、2.8 GHz、16 GB RAM，关闭超线程；Go 1.10；每次运行一分钟，非最大值统计取三次平均，重复运行变化小于 3%。内存文件系统沿用文件系统逻辑，但不向内存日志追加磁盘块，也不调用磁盘驱动，意在突出 CPU 而不是存储等待。磁盘实验使用 Samsung 850 SSD。〔§8.3，p.98〕

网络用专用 10 Gb 交换机连接客户端与服务器，没有其他流量，Intel X540 网卡，中断合并周期 **128 微秒**，客户端运行 Linux。

| 负载 | 精确设置 | 主要压力 |
|---|---|---|
| CMailbench | 四个服务器和四个本机客户端；每条 1660 字节消息由客户端 fork/exec helper，经 Unix-domain socket 交给服务端，再 fork/exec 投递程序写入文件 | 每消息两次 fork、exec、rename，另含多种文件调用；虚拟内存与文件系统 |
| NGINX 1.11.5 | 四个进程监听同一 socket；关闭请求日志；客户端保持 64 个在途请求，每请求新建 TCP 连接；读取同一 612 字节文件并发回数据与头部 | 短连接、TCP、poll、文件读取 |
| Redis 3.0.5 | 四个单线程服务器；每服务器两份 redis-benchmark，各开 100 连接，每连接一个未完成 GET；随机取 10,000 个键之一，值长 2 字节 | 高频网络 GET 与 socket 路径 |

**兼容性细节：** 论文概述强调能跑现有应用，但 §8.3 明说 Redis 从 `select` 改成 `poll`，因为 Biscuit 不支持前者。因此不能笼统宣称所有评测应用完全零源码修改。

### 4.2 图 7：吞吐量、内核占比与 HLL tax

以下数值按论文 p.100（PDF 13）的图 7 核对。吞吐量单位为应用操作／秒：CMailbench 是消息，NGINX 是 Web 请求，Redis 是 GET。百分比是总执行 CPU 时间占比，不是“只在内核时间中再取百分比”。

| 负载 | 操作/秒 | 内核时间 | 存活堆 | GC 次数/分钟 | GC | 函数序言 | 写屏障 | 安全检查 | 普通分配器 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| CMailbench | 15,862 | 92% | 34 MB | 42 | 3% | 6% | 0.9% | 3% | 8% |
| NGINX | 88,592 | 80% | 48 MB | 32 | 2% | 6% | 0.7% | 2% | 9% |
| Redis | 711,792 | 79% | 18 MB | 30 | 1% | 4% | 0.2% | 2% | 7% |

四核均满载，没有用大量空闲 CPU 隐藏收集工作。GC 测量使用 $(O_{gc}-O_{nogc})/O_{gc}$：额外提供足够大堆，令对照运行不用收集，再比较执行时间。这并未消除每次写入检查“是否启用写屏障”的成本。普通分配器本身不全算 HLL 独有税，因为 C 同样需要分配；C 的专用 slab 等策略可能让这一项更快，但不能把所有 `Alloc cycles` 直接加成 GC 成本。

图 7 支持“这三种负载中 GC 较低、函数序言更贵”，不支持“任意内核负载 GC 都小于 3%”。

**把探针放对位置。** `Prologue` 是函数开头的扩栈／暂停检查；`WB` 是并发标记期间更新对象所需的写屏障路径；`Safety` 包含空指针、数组或切片越界、除零、错误动态转换的检查。作者通过关联二进制检查点和 CPU profile 估计后者，GC 一项则用有、无收集的两次运行做差。不能把这些列加上 `Kernel time` 或 `Alloc cycles` 后当作一条独立的百分比分割，也不能把这个加和当成换语言后能全部省掉的时间。

### 4.3 图 8：余量实验与课堂表格的不同分母

人为往 vnode cache 填入两百万或四百万个对象，固定大量存活数据，再运行 CMailbench 改变堆 RAM。图 8 的 `Headroom ratio` 实际定义为 **Live / Total**；课堂 slides 将其中三行改列为 **Live / Free**。两表数值能互相换算，但不能照抄比值而混用分母。

| 存活 Live（MB） | 总堆 Total（MB） | 可用余量 Total−Live（MB） | 论文 Live/Total | 消息/秒 | GC CPU | GC 次数 |
|---:|---:|---:|---:|---:|---:|---:|
| 640 | 960 | 320 | 0.66 | 10,448 | 34% | 43 |
| 640 | 1280 | 640 | 0.50 | 12,848 | 19% | 25 |
| 640 | 1920 | 1280 | 0.33 | 14,430 | 9% | 13 |
| 1280 | 2560 | 1280 | 0.50 | 13,041 | 18% | 12 |

第二行与第四行存活量和总量都翻倍，比例相同，GC 占比仍约 19%／18%：单轮扫描更多，但轮次减少。对于这个对象形态与负载，约两三倍于预期峰值存活内核堆的数据容量是有用的规划经验。它不是所有 GC 的定律，也不是要求用户数据页面或整机内存都按同样比例扩大。〔§8.6〕

把第一、三行放在一起：总堆从 960 增到 1920 MB，只翻一倍；余量却从 320 增到 1280 MB，变成四倍。GC 从 34% 降到 9%，下降 **25 个百分点**；吞吐从 10448 增到 14430，增幅约 38.1%。这两种变化用的不是一个分母。课件 PDF 第 54 页删掉了第四行，若想区分“绝对对象总量”与“存活占比”，恰恰要把它补回去。见[课件与论文分母互换](#/c/mit-6.s081-2020/lec/lec20?v=notes&section=heap-ratio)。

### 4.4 延迟不是单一的“GC pause”

论文 §8.5 区分三个聚合层次，最大值不能互换：

| 观察对象 | 被 GC 延迟的比例 | 被延迟对象的平均 GC 延迟 | 观测最大值 |
|---|---:|---:|---:|
| 堆分配调用 | 0.7% | 0.9 微秒 | 115 微秒 |
| 系统调用 | 2% | 1.5 微秒 | 574 微秒 |
| NGINX 请求 | 22% | 1.8 微秒 | 582 微秒 |

最慢的系统调用是一次 `poll`，里面 25 次分配执行了收集工作。NGINX 平均请求处理时间为 45 微秒；不到 0.3% 请求累计 GC 时间超过 100 微秒。摘要把最大请求累计延迟约写成 600 微秒，而正文是 582；二者不是两轮不同实验。115 微秒也不是对所有 stop-the-world 暂停的统一定义，它是一次分配遇到的收集工作延迟。以上都是有限实验中的观测最大值，不是实时系统的硬上界。

<form class="rag-reel" id="poll-delay" tabindex="-1" aria-labelledby="poll-delay-title">
<div class="rag-toolbar">
<strong id="poll-delay-title">115、574、582 微秒，哪些数字真能相减？</strong>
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
<figure class="diagram" id="poll-delay-full" title="全图 · 按嵌套关系读正文"><img src="assets/diagrams/poll-delay.svg" width="480" height="388" alt="最慢请求确实包含最慢的那次系统调用；论文没有给出它内部每一次分配各用了多久。上条按时间绘制，下排只数次数。" /></figure>
<p><strong>按嵌套关系读正文</strong>最慢请求确实包含最慢的那次系统调用；论文没有给出它内部每一次分配各用了多久。上条按时间绘制，下排只数次数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="poll-delay-1" title="1 / 4　先确定 115 的统计单位"><img src="assets/diagrams/poll-delay-1.svg" width="480" height="388" alt="这是全部受测分配里，单次调用承担收集工作产生的最大延迟。论文没有说每个请求都遇到了这一次分配。" /></figure>
<p><strong>先确定 115 的统计单位</strong>这是全部受测分配里，单次调用承担收集工作产生的最大延迟。论文没有说每个请求都遇到了这一次分配。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="poll-delay-2" title="2 / 4　把视角拉到 poll"><img src="assets/diagrams/poll-delay-2.svg" width="480" height="388" alt="最慢的系统调用中有 25 次分配做了收集工作。把所有小格都填成全局最大值，会凭空放大总量。" /></figure>
<p><strong>把视角拉到 poll</strong>最慢的系统调用中有 25 次分配做了收集工作。把所有小格都填成全局最大值，会凭空放大总量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="poll-delay-3" title="3 / 4　把 25 次实际影响合起来"><img src="assets/diagrams/poll-delay-3.svg" width="480" height="388" alt="这一次 poll 的累计 GC 延迟为 574 微秒。论文明确说它被包含在最大请求延迟中。" /></figure>
<p><strong>把 25 次实际影响合起来</strong>这一次 poll 的累计 GC 延迟为 574 微秒。论文明确说它被包含在最大请求延迟中。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="poll-delay-4" title="4 / 4　只扣确实包含的部分"><img src="assets/diagrams/poll-delay-4.svg" width="480" height="388" alt="同一请求还有 582 减 574，即约 8 微秒的其他 GC 延迟。这不是该请求的全部非 GC 执行时间。" /></figure>
<p><strong>只扣确实包含的部分</strong>同一请求还有 582 减 574，即约 8 微秒的其他 GC 延迟。这不是该请求的全部非 GC 执行时间。</p>
</div>
</div>
</form>

**编者复算。** 1.8 µs 是被延迟的 22% 请求的条件均值，不是所有请求的均值。若把未受影响的请求记零，用报告的舍入数估计，全体每请求平均 GC 延迟约为 $0.22\times1.8=0.396$ µs。这个估计不能拿去替代图 7 的四核 CPU 成本，也不能从一个均值和一个最大值反推出任意分位点。对照[课堂 69:00 的单位澄清](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t4140)。

### 4.5 图 9：完整系统比较，只能说明性能处于相近范围

使用 Debian 9.4、Linux 4.9.82。为提高 Linux 的可比性与性能，关闭页表隔离、retpoline、地址随机化、透明大页、TCP selective ACK 与 SYN cookies；改用 musl 而非 glibc，使 Linux 的 CMailbench 性能几乎翻倍；在有益时绑核。内存版／SSD 版 CMailbench 在 Linux 分别用 tmpfs／ext4。

| 负载 | Biscuit 操作/秒 | Linux 操作/秒 | Linux/Biscuit |
|---|---:|---:|---:|
| CMailbench，内存 | 15,862 | 17,034 | 1.07 |
| CMailbench，SSD | 254 | 252 | 0.99 |
| NGINX | 88,592 | 94,492 | 1.07 |
| Redis | 711,792 | 775,317 | 1.09 |

SSD 一行受存储限制，不能用“Biscuit 略快”证明 Go 执行效率更高；其余测试满核，Linux 与 Biscuit 的内核时间比例相差不超过两个百分点。论文把应用差距概括为 Linux 最多快约 10%。它是系统整体结果，包含设计、功能、优化程度的差异，不能当作纯语言税。

### 4.6 两条受控路径：更强的归因，更窄的范围

为对齐路径，作者比完整系统比较做了更多改动：关闭若干调度统计、cgroup、trace、probe、paravirtualization 等功能，去掉管道时间戳／通知，并用更简单的调度器和页面分配器替换 Linux 对应路径。稳态没有堆分配，因此这两项**不测 GC 成本**。〔§8.7〕

- **Pipe ping-pong：** 两个进程绑定同一 CPU，以一对管道交换 5 字节，强制上下文切换。Go／C 吞吐量为 465,811／536,193 次往返每秒；C 约快 15%。代码路径 1,200／1,786 行，每轮动态执行 5,259／4,540 条指令。额外指令主要来自序言、写屏障检查、边界及空指针／类型检查。这里写屏障检查仍可存在，即使收集器不执行实际收集。
- **缺页：** 反复 `mmap` 4 MB、按 4096 字节页逐页写一个字节，再取消映射。两边懒分配，首次写触发分配、清零与页表更新。Go／C 平均 731／695 纳秒每缺页，C 约快 5%；路径约 480／650 行，主要成本来自异常入口、页面清零和返回用户态。

作者还人工核对热点指令，确认两边主要在做同样工作。优点是减少功能差异这个干扰变量；代价是只涵盖很窄的工作，不能从两条路径推出所有内核程序的统一比例。

**跟着 §8.7.1 复算一次往返。** 两版每轮动态指令相差 $5259-4540=719$。论文分给栈序言、写屏障、边界检查、空指针与类型检查的分别约为 250、200、144、112 条，共 706。仍有 13 条净差没有被这四项精确覆盖；更不能假定每条指令周期相同。相应内核时间为 Go 91%、C 93%。§8.7.2 缺页实验的内核时间为 85%、84%，进入处理程序、清零、返回用户态三项的 CPU 比例分别是 Go 的 21%／22%／15%，Linux 的 21%／20%／16%。这些接近的热点比源码行数更能说明两边在做相似工作。

### 4.7 图 10 与图 11：课堂未展开的两项验证

**堆耗尽实验（§8.9，图 10，p.101／PDF 14）：** 512 MB 堆，一边是反复 fork 子进程、建立大量不连续映射的资源滥用程序，一边是间歇投递邮件的正常进程。正常进程若遇到意外系统调用错误就报告并退出。实验持续 25 分钟，图只画最初 35 秒。

图横轴是时间（秒），纵轴是 GC 后存活堆数据（MB）；红叉记录每次 GC 结果，蓝横线为 512 MB 容量，四条黑竖线标记终止滥用子进程的时刻。存活量能到约 500 MB，即 97%，然后随清理下降。未到 512 MB 的主要原因之一是日志线程保留了 6 MB，实际用得更少。杀进程后释放大量映射描述还需要几秒；正常进程等待预留数十万次，但没有系统调用因这项堆压力返回错误。这验证了特定负载中的进展和预留不过度保守，**没有证明等待延迟很小，也没有证明 killer 永远选对进程**。

**目录缓存读无锁实验（§8.10，图 11，p.102／PDF 15）：** 两版都用分桶哈希表与单链表，写者锁桶并发布新节点。区别仅在查找：一版直接读，另一版先取读锁。内存文件系统下 CMailbench 分别达到 15,862 与 14,259 消息／秒，读无锁版约高 11%。所以 GC 的开销并没有抵消避免读锁争用的收益。论文脚注仍提示使用 Go `atomic` 防重排的可移植性不明确；GC 只解决节点生命期，不自动证明发布顺序正确。

## 5. Biscuit FAQ：按原次序读完 26 个问题

以下为 MIT 课程 FAQ 的中文译述。粗体问题对应原文各问，答复保留作者的判断、限定与不确定性；另起的“对照”是编者补充，不是 FAQ 原话。原文提到的 buddy lab 是历史措辞，不据此给 2020 实验目录新增任务。

### 5.1 启动、分配和中断（问 1–6）

**1．shim 既要先于 Go 运行时工作，又不能靠 C，它到底用什么写？启动后还做什么？**

Go 运行时假定底下有一套 OS，启动时会向它发系统调用。Biscuit 直接运行在硬件上，因此要模拟运行时所需的这些调用，例如先为 Go 堆划出内存，让运行时能起步。这就是 shim 的主要工作，主要发生在启动期；它确实是用汇编写的。

**对照。** FAQ 说的是让运行时按原有的启动接口工作，不是整份 runtime 逐字未改。论文图 3 和 §7 明列了预留记账、检查待运行的驱动线程等修改。见 [24:00 的 shim](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t1440) 与 [90:00 的运行时依赖](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t5400)。

**2．预留只管堆，什么对象不在里面？为什么 xv6 看不出这条线？**

内核动态分配的文件描述符相关对象、TCP 状态等在 Go 堆，物理内存页例外。用户程序一般另有自己的分配器，例如 xv6 的 `malloc`，需要更多页时才向内核索取。xv6 内核本身较少进行一般对象的动态分配，文件、进程等很多结构有固定数量；FAQ 顺带提到曾让学生做过伙伴分配器。

**3．futex 是什么？**

一种实现用户锁的办法，使每次取锁和放锁不必都作系统调用。无争用时可在用户空间完成，必须阻塞或唤醒时才需要内核帮助。可在 Linux 上查 `man 2 futex`。

**4．如果能避开环，只靠引用计数能否代替追踪式 GC，减少不可预测的暂停？**

引用计数是一种选择，但 Biscuit 现有结构就有一两处环。即使解决了环，如果多个核心争用同一个引用计数，性能也可能大幅下降。应同时考虑争用的缓存行；后面的 [RCU 阅读](#/c/mit-6.s081-2020/lec/lec23?v=materials)也有相关讨论。

**5．Go 不总是关闭中断，运行时如何保证安全？**

平常底下的 OS 处理设备中断，Go 自己不必担心。Biscuit 不能做这个假设。它让中断处理程序几乎什么都不做，只记录事件，之后再由运行时调度一个负责设备工作的 goroutine。后者像普通线程一样可以拿锁、分配内存。

**6．Go 是编译还是解释执行？**

编译执行。编译成机器码与仍需要执行运行时提供的调度、收集等代码并不冲突。

### 5.2 资源不够、分析不出时怎么办（问 7–12）

**7．不把分配失败交给程序员，改成阻塞系统调用，不也可能极慢吗？**

是的。内存不足时，这些调用在有足够空间以前都不会前进，例如要等内核先终止一个大量占用资源的进程。POSIX 没有很好的通用接口，让内核通知应用自己快没内存了。机器撑不起同时运行的这批应用时，系统就会慢下来。

**8．循环量依赖输入，甚至要靠数学推理才能知道实际候选数，静态工具怎么做？**

工具推不出循环上界，例如循环依赖系统调用参数，就需要内核程序员添加注解。Biscuit 也为此避开某些递归写法。借助相对少量的注解，工具能给出处理各个系统调用的内存需求上界。造工具本身花了工夫，但用上了 Go 的代码分析包，包括分析变量何时不再被使用的逃逸分析。

**对照。** 工具并没有替任意用户程序求精确复杂度。课堂[45:00](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t2700) 的例子与本页 §2.3 讲的是内核代码，且还有逐轮预留的例外。

**9．线程不是 OS 提供的吗，Go 怎么会先有自己的线程？**

在通常的 Go 程序中，运行时在 OS 提供的线程上自己实现调度和上下文切换，把许多 goroutine 复用到少量内核线程上。Biscuit 把运行时搬到裸机后，要为这套运行时安排它原本依赖的底层环境。见[84:00 与 87:00 的问答](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t5040)。

**10．NUMA 是什么，没优化它有什么影响？**

多插槽服务器上，每个插槽可以装一颗多核处理器，并有多组内存。一组内存常常离某个插槽更近；把内存安排到靠近使用它的处理器的地方通常更快。Biscuit 没有成熟系统的这套安排。

**11．Java 也有类型安全、GC 和线程，为什么不用更普及的 Java？**

Go 的一个优点是面向系统编程；研究者也曾用 Java 实现内核。两者都有好的收集器，结果也许可以迁移。另一方面，Go 把更多变量安排在栈而不是堆，这种分配差异也可能改变结果。这里没有 Java 版对照实验。

**12．中断打断了持锁者，是否必须改用能重复获取的锁？**

Biscuit 不是靠可重入锁解围。中断入口不取这类锁，只设事件标志。稍后处理设备的线程走一般线程的取锁、放锁路径。见[中断入口反例](#/c/mit-6.s081-2020/lec/lec20?v=notes&section=irq-return)。

### 5.3 比较结果该信到哪里（问 13–18）

**13．把常用 C 内核换成高级语言代价太大，C 本身有哪些防错手段？**

Linux 有内核注解和 sanitizer 等工具，可以减轻一些常见错误，但这类问题仍会发生，见论文图 6。全面重写 Linux 的工作量惊人，现有开发者也习惯 C；仅为换语言而做这件事很可能不值得。

**14．设计垃圾收集器，最难的考虑是什么？**

这个问题涉及几十年的研究，FAQ 不试图用几句回答完，并给了[概览文章](https://en.wikipedia.org/wiki/Garbage_collection_%28computer_science%29)。对 Biscuit 特别重要的是收集消耗多少 CPU，以及收包、回复网络请求等延迟敏感工作中，穿插一点点收集会造成多少等待。

**15．NGINX 是什么？**

一种广泛使用的高性能 [Web 服务器](https://nginx.org/en/)。具体测了怎样的短连接和文件请求见本页 §4.1。

**16．Linux 多出这么多功能，图 9 的“约快 10%”到底说明什么？**

要很谨慎。作者尽量把环境配得公平，也查了执行剖面是否对应；但某个缺少的功能完全可能改变结果。能读出的是 Go 看来没有挡住良好性能，差距可能只是一个较小比例，而非相差几倍。研究之前作者担心的是 Biscuit 会慢得多。

**17．继承 Go 的调度策略意味着什么？会不会发生网络接收活锁？**

Go 运行时原为单个多线程应用设计，策略较简单。作者不想大改这部分，因此内核也继承了简单调度策略。不过 Biscuit 可以在网络中断与轮询之间动态切换，以避免接收活锁。论文 §4 另明确没有进程调度优先级；继续看[第 21 讲网络](#/c/mit-6.s081-2020/lec/lec21?v=notes)。

**18．`fork`、`exit`、`exec` 可能反复 `close`，为什么只预留一份？**

若每次 `close` 返回都多留一点活跃内存，上界就随关闭次数增长。作者专门安排了这条路径，使关闭完一次就不再新增必须保留的内存。所以清理许多 fd 时，这一部分按一个 `close` 的需求准备即可。

**对照。** 论文 §6.3.2 把“没有额外存活”讲得更精确：还可能是内存紧张时可驱逐的缓存项。不是所有销毁函数都天然满足这个前提，见[峰值与累计量的反例](#/c/mit-6.s081-2020/lec/lec20?v=notes&section=max-live)。

### 5.4 同步、回收与开发成本（问 19–26）

**19．Go 没有显式内存栅栏怎么办？**

作者使用 `atomic` 包提供的原语，借它们建立访问顺序。论文脚注仍对某些读无锁写法的可移植性保留疑问；不能把回答放大成“普通指针访问也一概安全”。

**20．`malloc` 能让程序员更好地控制性能，为什么还要 GC？**

程序员不必显式释放每个对象。例如退出清理时，不必逐件释放进程使用过的全部动态对象，收集器会找出不再可达的部分。这减少了重复释放、释放后使用、忘记释放等典型 C 错误。需要协议清理的资源另见 §3.3。

**21．killer 能凭映射区、fd、线程数量认准哪个进程在滥用资源吗？**

没有可靠办法。它以进程消耗的内核对象数量为启发式线索，把对象最多的进程当成要清理的对象。这不是对行为动机的识别。

**22．多买 RAM 能否让收集更少、开销更低？**

可以。论文图 8 量化了在那项负载下，为控制收集成本需要多少额外内存。注意加的是给内核堆的可用余量，并非机器上任何一块闲置 RAM 都会自动进入固定堆。

**23．Go 强类型，类型转换是不是性能损失的主因？**

接口有成本，但 Biscuit 用得不多。最大的一项高级语言开销是函数序言检查：栈是否需要扩展，收集器是否要发起全局暂停。

**24．Linux 遇到堆耗尽怎样沿调用栈撤销？为什么 Biscuit 不照做？**

Linux 允许分配返回失败，由调用者检查并处理，必要时继续向上返回，撤销已完成的动作。这条路可行，却增加了内核编程负担。Biscuit 没有照搬的一个原因是 Go 不提供同样的分配失败返回协议。

**对照。** FAQ 并没有给出“撤销过程本身再失败”时的通用算法。论文的逐轮预留也保留了个别显式撤销路径，不能从入口预留推出系统永远无需恢复。重看 [39:00 的问题](#/c/mit-6.s081-2020/lec/lec20?v=draft&section=t2340)。

**25．实现用了多少人、多久？**

没有精确统计，作者尝试过不同方案，也没有一直记工时。主要工作由 Cody 在读博士期间花几年完成。课件 PDF 第 29 页的“专家约三天”是应用分析工具的投入，不是整个内核的工期。

**26．此前实验中有没有 Biscuit 根本做不了的功能？**

FAQ 的回答是没有。Biscuit 从 xv6 演化而来，又经过大幅扩展以追求高性能，并运行一些无需修改的 Linux 应用；许多实验机制已有更完善的版本。这不是要求把当前实验迁移到 Go。后续动手入口是 [Lab net](#/c/mit-6.s081-2020/lab/net?v=zh)。

## 6. 论文结论怎样用于新项目

作者讨论的是新内核或相近系统项目的选择。已有大型 C 内核积累了开发者经验、生态与流程，转换语言的成本可能超过收益。新项目则可按约束选择：如果最在意避免典型内存安全漏洞、快速尝试设计，Go 的高层设施有吸引力；若 CPU 或内存效率不能让步，当时实验更支持 C。Rust 可能兼顾安全与无 GC，但多线程共享的表达也有自己的约束，这篇论文没有实测裁决。〔§9–10，p.102〕

未来工作包括动态调整堆、允许内核控制调度、扩大多核规模，以及把预留思想用于 C 内核。值得记住的是：**安全语言并没有阻碍常见内核优化，但运行时与内存余量确实有成本；一个优秀平均值也不消除尾延迟和资源耗尽边界。**

### 给研究结论做两次压力测试

<details><summary>一次调用跨过 GC，旧基线中可能已经包含它创建的对象。为什么还留全额 n？</summary>

因为该调用尚未结束，收集后仍可能继续申请。计数允许重叠而偏保守；仅凭本次测得的存活量不能撤回尚未履行的承诺。回到[图 2 的例子](#/c/mit-6.s081-2020/lec/lec20?v=materials&section=carry-reserve)，把 40 的执行中预留去掉就会误放行需求 50 的请求。

</details>

<details><summary>图 10 的正常邮件进程没有报错，能说明这种策略适合硬实时邮件服务吗？</summary>

不能。观察到的是特定恶意负载并存时，系统调用没因这项堆压力把失败返回给正常程序；大量预留等待仍存在，没有给出截止期限。图 10 的数据点是每次收集后的存活量，也不是逐次请求延迟。应把准入等待、GC 和其他服务时延都计入要验证的目标。

</details>

## 来源、页码与许可

- P20：Cody Cutler、M. Frans Kaashoek、Robert T. Morris，*The benefits and costs of writing a POSIX kernel in a high-level language*，OSDI 2018，pp.89–105。[课程指定 PDF](https://pdos.csail.mit.edu/6.S081/2020/readings/biscuit.pdf)，[USENIX 书目页](https://www.usenix.org/conference/osdi18/presentation/cutler)。封面说明开放获取，但没有确认允许公开发布全文中文改编的许可；本页是自主机制讲解、实验事实整理与短范围图表数据核对，不是逐句全文译文，不发布整页论文图像。
- P20 阅读范围：PDF 第 1 页封面；第 2–15 页正文，对应印刷 89–102；第 16–18 页参考文献，对应 103–105；第 19 页无正文。图 1–11 所在 PDF 5、7、9、10、11、13、14、15 页均实际渲染并查看。参考文献用于确认相关工作范围，没有声称逐篇读过其外链论文。
- F20：MIT 6.S081 2020 课程团队，[Biscuit FAQ](https://pdos.csail.mit.edu/6.S081/2020/lec/faq-biscuit.txt)，26 个问答全文阅读。课程网站标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，本页按原次序作中文译述并加入标明的对照与编者核注；该网站许可不自动覆盖外链论文或 YouTube 视频。
- S20：官方 `l-biscuit.txt` 与 67 页 `l-biscuit-slides.pdf` 是课堂提纲和讲授辅助，只用于核对。录课约 75:50 后跳过扩展性 slides，本页不把 slides 的 1–20 核结果充作论文里已经完成的指定阅读实验。
- 本地共享来源抓取于 2026-11-06；服务器 Last-Modified 为 2025-09-05，不能据此保证 2020 录课时文件逐字相同。SHA-256、页码与许可判断见本讲 `sources/manifest.json`、`sources/coverage.json`。本文未执行任何 Biscuit 性能测试或课程实验。
