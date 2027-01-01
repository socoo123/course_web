---
source: Russ Cox、Frans Kaashoek、Robert Morris，xv6 book rev1（2020-08-31），第 4 章导言、§4.1–4.5、§4.7–4.8，印刷页 41–46、48
license: 教材 MIT 许可；完整版权及许可声明见页底
status: 分配范围全文中译，保留寄存器清单、硬件步骤及三道习题；已查看全部对应 PDF 原页；§4.6 由第 8 讲独占
---

# 第 4 章 · 陷入与系统调用

**读到“恢复”时，先停一下：恢复到哪条指令，所需的字节现在在哪里？** 本页保留 rev1 的原章顺序与术语。以“编者精读”标出的图解是对照源码的推演，图后回到译文。教材按印刷页计；文件行号按页底所列上游 2020 快照计，不混用实验分支。

| 原书位置 | 阅读时拿什么核实 | 课堂入口 |
|---|---|---|
| pp.41–43 · 导言、§4.1 | 在八步里找出硬件**没做**的事 | [30:00 受控入口](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t1800) |
| pp.43–44 · §4.2 | 将 C 调用参数与汇编消费位置配对 | [45:00 第一次返回](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t2700) |
| pp.44–45 · §4.3–4.4 | 对比分派号、参数值、参数所指内存 | [66:00 分派号与保存槽](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3960) |
| pp.46、48 · §4.5、§4.7–4.8 | 判断嵌套现场归谁，换一种地址布局又要付什么代价 | [69:00 再次布置向量](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4140) |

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

## 第 4 章导言：哪些事件会打断正常执行？

有三类事件会让 CPU 暂时放下通常的指令执行，强制转移到处理事件的特殊代码。第一类是**系统调用**：用户程序执行 `ecall` 指令，请求内核替它完成某项工作。第二类是**异常（exception）**：用户或内核中的某条指令执行了非法操作，例如除以零或使用无效虚拟地址。第三类是**设备中断（device interrupt）**：设备发出信号，表示需要处理，例如磁盘硬件完成一次读写请求。

> **编者校注：** “除以零”是原书用于说明异常的一般例子，不是 RISC-V 整数除法的实际陷入行为。RISC-V 的整数 `DIV`/`DIVU` 对零除数给出架构规定的结果，不产生除零异常。本章适合用无效地址、非法指令等说明 xv6 上的异常。

本书用 **trap（陷入）**统称这些情况。发生陷入时正在执行的代码，通常还需要继续运行，而且不应被迫知道中间发生过什么特殊事件。也就是说，我们通常希望陷入具有**透明性**；对被中断代码通常无法预料的设备中断，这一点尤其重要。

通常的处理顺序是：陷入把控制权交给内核；内核保存寄存器及其他状态，以便稍后恢复执行；内核运行适当的处理代码，例如系统调用实现或设备驱动；内核恢复已保存的状态并从陷入返回；原来的代码从暂停处继续运行。

xv6 内核处理所有陷入。系统调用自然应由内核处理。设备中断也应如此：隔离要求用户进程不能直接操作设备，而且只有内核掌握处理设备所需的状态。异常交给内核也很合理，因为初始 xv6 对用户空间异常的处理，就是终止出错的程序。

xv6 的陷入处理分成四个阶段：RISC-V CPU 执行硬件动作；汇编编写的“向量”入口为内核 C 代码准备环境；C 陷入处理程序决定如何处理；最后执行系统调用或设备驱动的服务例程。三类陷入的共性看起来允许用一条路径统一处理，但实践中，为**来自用户空间的陷入、来自内核空间的陷入、定时器中断**分别安排汇编入口和 C 处理程序更方便。

## §4.1 RISC-V 的陷入机制

每个 RISC-V CPU 都有一组控制寄存器。内核写这些寄存器，告诉 CPU 怎样处理陷入；内核也可以读取它们，了解已经发生的陷入。完整机制由 RISC-V 文档规定，`kernel/riscv.h` 包含 xv6 使用的相关定义。最重要的寄存器如下：

- **`stvec`**：内核把陷入处理程序的地址写入这里；发生陷入时，RISC-V 跳到这里处理。
- **`sepc`**：陷入发生时，RISC-V 把程序计数器保存到这里，因为接下来 `pc` 会被 `stvec` 覆盖。`sret`（从陷入返回）把 `sepc` 复制到 `pc`。内核可以写 `sepc`，控制 `sret` 返回的位置。
- **`scause`**：RISC-V 在这里放入一个数字，说明陷入原因。
- **`sscratch`**：内核在这里放置一个值，供陷入处理程序刚开始执行时使用。
- **`sstatus`**：其中的 `SIE` 位控制设备中断是否启用。内核清除 `SIE` 时，RISC-V 推迟设备中断，直到内核再次设置该位。`SPP` 位记录陷入来自用户模式还是监管者模式，也控制 `sret` 返回到哪种模式。

以上寄存器与监管者模式处理的陷入有关，用户模式不能读写。机器模式处理的陷入有一套对应控制寄存器；xv6 只在定时器中断这个特殊场景使用它们。多核芯片中的每个 CPU 都有自己的一套寄存器，因此多个 CPU 可以同时处理陷入。

需要强制发生陷入时，RISC-V 硬件执行下列步骤。原书在这里讨论的是除定时器中断特殊路径之外的情况：

1. 如果是设备中断，而 `sstatus.SIE` 为 0，就不执行后面的步骤。
2. 清除 `SIE`，关闭中断。
3. 把 `pc` 复制到 `sepc`。
4. 把当前模式——用户或监管者——保存到 `sstatus.SPP`。
5. 设置 `scause`，记录陷入原因。
6. 把当前模式设置为监管者模式。
7. 把 `stvec` 复制到 `pc`。
8. 开始从新的 `pc` 执行。

> **编者补充：** 这是教材的简化步骤表。与本课最后的问答相关，陷入还把原 `SIE` 保存到 `SPIE`；`sret` 将 `SPIE` 恢复到 `SIE`。`SIE` 对 S 态中断的全局屏蔽规则，不能简单套成“在 U 态时 `SIE=0` 就屏蔽所有送往 S 态的中断”：处于较低特权级时，更高特权级中断有不同的使能规则。本课 xv6 没有用 UIE 来完成这里的返回过程。

注意，CPU **没有**切换到内核页表，**没有**切换到内核栈，也**没有**保存除 `pc` 以外的通用寄存器。内核软件必须自己完成这些任务。让 CPU 在陷入时只做少量工作的一个原因，是给软件保留灵活性；例如，有些操作系统在某些情况下不需要切换页表，就可以省去这项开销。

能不能进一步简化硬件步骤？假设 CPU 不切换程序计数器，那么陷入就可能在仍执行用户指令时进入监管者模式。那些用户指令可以破坏用户与内核的隔离，例如修改 `satp`，让它指向允许访问全部物理内存的页表。因此，CPU 必须切换到**内核指定的指令地址**，也就是 `stvec` 所指定的位置。

### 编者精读 · 在 riscv.h 中分清三个“中断开关”

原书 p.42 的寄存器清单适合记用途，写代码前还要确认操作对象。`kernel/riscv.h` 把读写 CSR 封装为短内联函数；同一个位号在**不同寄存器**中可以完全不是一回事。

| 看哪处 | 在这里做什么 | 不会替你做什么 |
|---|---|---|
| `riscv.h:41–61,260–279` | `intr_off` 用读改写清 `sstatus.SIE`（位 1）；`intr_on` 置这一位 | 不修改各类中断各自的使能位，也不屏蔽同步异常 |
| `riscv.h:78–88` | `sie` 中的 `SEIE`、`STIE`、`SSIE` 分别涉及外部、定时器、软件中断 | `sie` 中的位 5 并不是 `sstatus.SPIE` |
| `trap.c:90–120` | 退出时清 `SPP`（位 8）、置 `SPIE`（位 5），准备让 `sret` 回到 U 态 | 此时尚未执行 `sret`，不会立刻在半切换的内核现场开中断 |

只投影到 `SPP/SPIE/SIE` 三个位，假定准备返回前读到 `0x102`。`intr_off` 去掉 `0x2`，留下 `0x100`；清 `SPP`、置 `SPIE` 后得到 `0x20`。执行 `sret` 时使用旧 `SPP=0` 选择用户态，`SIE` 取原 `SPIE` 的 1。这个例子只算所列位，**不是**在报告某次真实的完整 `sstatus`。对照[84:00 课尾关于 UIE 的追问](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t5040)。

再看 `riscv.h:160–174`：`stvec` 低两位表示向量模式。书里“把 `stvec` 复制给 PC”描述此处的直接入口布置，不是说所有向量模式的所有中断都采用相同地址计算。把入口地址、返回位置和中断使能分开，才能解释为什么改了其中一个不等于另外两个也准备好了。

## §4.2 来自用户空间的陷入

用户程序执行系统调用指令 `ecall`、执行非法操作，或遭遇设备中断，都可能在用户空间执行期间触发陷入。总体路径是先执行 `kernel/trampoline.S` 中的 `uservec`，再执行 `kernel/trap.c` 中的 `usertrap`；返回时先执行 `usertrapret`，再执行 `userret`。

来自用户代码的陷入，比来自内核的陷入更难处理：此时 `satp` 指向用户页表，这张表没有映射内核主体；栈指针也可能无效，甚至是恶意构造的值。

### 让第一条内核指令有处可去

RISC-V 硬件在陷入时不切换页表，因此用户页表必须包含 `uservec` 的映射，也就是 `stvec` 指向的那些陷入入口指令。`uservec` 要把 `satp` 改为内核页表；为了在切换后继续执行，`uservec` 在内核页表与用户页表中的映射地址必须相同。

xv6 使用包含 `uservec` 的 **trampoline 页**满足这些条件。它把这个页映射到内核页表和每张用户页表的同一虚拟地址 `TRAMPOLINE`。第 2 章图 2.3 与第 3 章图 3.3 已经展示这一布局。Trampoline 的内容由 `trampoline.S` 定义；执行用户代码时，`stvec` 指向 `uservec`。

> 图像定位：本章没有新增编号图表。上述原图分别保留在[第 3 讲课程资料 §2.5](#/c/mit-6.s081-2020/lec/lec03?v=materials)与[第 4 讲课程资料](#/c/mit-6.s081-2020/lec/lec04?v=materials)，本页不重复复制。

### 获得第一个可用寄存器

`uservec` 开始时，通用寄存器里装着被打断代码的值。但是，`uservec` 要设置 `satp`，还要形成保存寄存器所用的内存地址，因此必须能够修改某些寄存器。RISC-V 提供 `sscratch` 帮助解决这个问题。`uservec` 开头的 `csrrw` 指令交换 `a0` 与 `sscratch` 的内容：用户的 `a0` 已被保存，`uservec` 得到了一个可以使用的寄存器；现在 `a0` 装着内核预先放入 `sscratch` 的值。

接下来要保存用户寄存器。内核在进入用户空间之前，就把 `sscratch` 设置为指向**每进程的 trapframe（陷入帧）**。这个结构除了其他用途，还留有保存用户寄存器的空间，定义在 `kernel/proc.h`。

由于 `satp` 仍指向用户页表，trapframe 必须映射在用户地址空间里。xv6 创建每个进程时分配一个 trapframe 页，并总把它映射到 `TRAMPOLINE` 正下方的用户虚拟地址 `TRAPFRAME`。进程的 `p->trapframe` 也指向同一页，但保存的是物理地址，内核可以通过自己的直接映射使用它。

所以，交换 `a0` 与 `sscratch` 以后，`a0` 指向当前进程的 trapframe。`uservec` 把用户寄存器保存进去，也从 `sscratch` 读取原用户 `a0` 并保存。

> **编者校注：** 原书与课堂常用“全部 32 个寄存器”作概括。RISC-V 有 32 个整数寄存器，但 `x0` 恒为零，无须保存；固定源码的 trapframe 保存 31 个可变整数寄存器，另有 `epc` 等字段。

Trapframe 还保存当前进程内核栈的地址、当前 CPU 的 hartid、`usertrap` 地址，以及内核页表信息。`uservec` 取出这些值，切换 `satp` 到内核页表，并进入 `usertrap`。

### C 代码判断并处理原因

`usertrap` 负责判断陷入原因、处理陷入，再安排返回。首先，它修改 `stvec`，使内核执行期间发生的陷入转交 `kernelvec`。它还保存 `sepc`，也就是已保存的用户程序计数器；这是因为 `usertrap` 中可能发生进程切换，导致硬件中的 `sepc` 被覆盖。

如果原因是系统调用，就调用 `syscall`；如果是设备中断，就调用 `devintr`；否则是异常，内核终止出错的进程。系统调用路径还把保存的用户 `pc` 加 4，因为发生系统调用时，RISC-V 留下的地址仍指向 `ecall` 指令本身。处理结束时，`usertrap` 检查进程是否已被终止，以及是否应让出 CPU——若本次是定时器中断，就需要让其他进程获得运行机会。

### 返回用户空间

返回的第一步是调用 `usertrapret`。它设置 RISC-V 控制寄存器，为下一次来自用户空间的陷入做准备：让 `stvec` 重新指向 `uservec`；准备 `uservec` 将要使用的 trapframe 字段；把 `sepc` 设置为此前保存的用户程序计数器。最后，`usertrapret` 调用同时映射在两张页表中的 trampoline 页上的 `userret`，因为 `userret` 的汇编代码即将切换页表。

**原书此处的参数叙述是：把用户页表指针放入 `a0`，把 `TRAPFRAME` 放入 `a1`。** `userret` 切换 `satp` 到用户页表。用户页表映射了 trampoline 与 trapframe，而没有映射内核其他内容；trampoline 在两张页表中的虚拟地址相同，使切换 `satp` 后仍能继续执行。

> **编者校注——rev1 p.44 参数次序与源码相反：** 原书 p.44 正文写为“页表在 a0、TRAPFRAME 在 a1”，不是文本抽取错误。固定参考提交 `e23d53f27f6e187732a92a2b4705639d1c260f05` 的 `kernel/trap.c:128` 调用的是 `fn(TRAPFRAME, satp)`；`kernel/trampoline.S:89–96` 明写 `userret(TRAPFRAME, pagetable)`，并用 `csrw satp, a1` 切换。所以阅读该源码时，应采用 **`a0 = TRAPFRAME`，`a1 = MAKE_SATP(p->pagetable)`**。课堂 [45:00–48:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t2700)、[75:00–78:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4500) 的讲解也采用这个次序。另外，原书这里说“使 uservec 继续执行”，按返回路径上下文应为 **userret**。这些差异单独标出，不暗改成原书没有写过的话。

`userret` 把 trapframe 中保存的用户 `a0` 复制到 `sscratch`，为稍后的交换做准备。从此时起，它能依靠的只有寄存器和 trapframe 的内容。接着，它从 trapframe 恢复用户寄存器，最后交换 `a0` 与 `sscratch`，既恢复用户的 `a0`，又把 `TRAPFRAME` 留给下一次陷入；最后执行 `sret` 返回用户空间。

### 编者精读 · 以两处使用点复核 p.44

把 `kernel/trap.c:119–128`、`kernel/trampoline.S:88–105` 和 `kernel/proc.h:59` 并排看。若只看形参类型，两个参数都是 64 位整数，颠倒后未必有类型错误。现在暂且不看参数名，问每一次读寄存器究竟要求什么。

<form class="rag-reel" id="trap-abi" tabindex="-1" aria-labelledby="trap-abi-title">
<div class="rag-toolbar">
<strong id="trap-abi-title">校读 §4.2：不看注释，能否判定参数顺序？</strong>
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
<figure class="diagram" id="trap-abi-full" title="全图 · 让两条指令当证人"><img src="assets/diagrams/trap-abi.svg" width="480" height="380" alt="右边只接受页表控制寄存器的编码，左边需要能参与字节寻址的基址。箭头由右向左表示先后。" /></figure>
<p><strong>让两条指令当证人</strong>右边只接受页表控制寄存器的编码，左边需要能参与字节寻址的基址。箭头由右向左表示先后。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-abi-1" title="1 / 3　按原书反过来传"><img src="assets/diagrams/trap-abi-1.svg" width="480" height="380" alt="这样一来，写 satp 时会把 F 当作控制字，后续又会将控制字当作地址。不能指望它完成预定的切表和装载。" /></figure>
<p><strong>按原书反过来传</strong>这样一来，写 satp 时会把 F 当作控制字，后续又会将控制字当作地址。不能指望它完成预定的切表和装载。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-abi-2" title="2 / 3　先查 a1 的用途"><img src="assets/diagrams/trap-abi-2.svg" width="480" height="380" alt="在固定版汇编中，csrw satp, a1 消费的是 MAKE_SATP 的结果。对齐后的物理根页地址仍要右移 12 位。" /></figure>
<p><strong>先查 a1 的用途</strong>在固定版汇编中，csrw satp, a1 消费的是 MAKE_SATP 的结果。对齐后的物理根页地址仍要右移 12 位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-abi-3" title="3 / 3　再查 a0 的用途"><img src="assets/diagrams/trap-abi-3.svg" width="480" height="380" alt="翻译同步后用 112(a0) 读用户 a0。偏移与 proc.h 中的字段一致，故 a0 必须保留 F。" /></figure>
<p><strong>再查 a0 的用途</strong>翻译同步后用 112(a0) 读用户 a0。偏移与 proc.h 中的字段一致，故 a0 必须保留 F。</p>
</div>
</div>
</form>

例如取物理根地址 `0x87f6e000` 作算例。按 `kernel/riscv.h:187`，根页号是 `0x87f6e`，本版 Sv39、ASID 为 0 的编码是 `0x8000000000087f6e`。另一个参数 F 是 `0x3fffffe000`，于是汇编读的地址为 `0x3fffffe070`。这两个 64 位数的构造规则完全不同。`TRAMPOLINE + (userret - trampoline)` 同样不是传给 `satp` 的数；它是当前指令要跳到的**高虚拟地址**。

<details><summary>这里能否把内核指针 p->trapframe 作为第一个实参？</summary>

不能以此取代 F。它在内核直接映射中能找到同一物理页，但等 userret 读字段时已在用户表下。两处地址指向同页，适用的页表却不同。对照 [返回的最后一次交换](#/c/mit-6.s081-2020/lec/lec06?v=notes&section=trap-rearm)。

</details>

## §4.3 代码：调用系统调用

第 2 章最后介绍了 `user/initcode.S` 如何发起 `exec` 系统调用。现在来追踪，这个用户调用怎样抵达内核中的 `exec` 实现。

用户代码把 `exec` 的参数放进 `a0` 和 `a1`，把系统调用号放进 `a7`。系统调用号对应 `kernel/syscall.c` 的函数指针数组 `syscalls` 中的表项。`ecall` 指令陷入内核，依次执行前面介绍的 `uservec`、`usertrap` 和 `syscall`。

`syscall` 从 trapframe 保存的 `a7` 取出系统调用号，用它索引 `syscalls`。第一个系统调用的 `a7` 是 `SYS_exec`，因此最终调用 `sys_exec`。

系统调用实现函数返回后，`syscall` 把返回值记录到 `p->trapframe->a0`。这样，用户空间调用就会得到这个返回值，因为 RISC-V 的 C 调用约定使用 `a0` 传递返回值。系统调用通常以负数表示错误，以零或正数表示成功。系统调用号无效时，`syscall` 打印错误并返回 -1。

> **编者校注：** 原书用 `exec()` 解释通用返回机制，但 `exec` 成功时已经替换用户映像，用户执行不会回到原来的 `exec` 调用点。这里的“返回值写入 a0”描述内核分派及返回寄存器机制，不改变第 1 章“exec 仅失败才返回原调用者”的接口语义。

### 编者精读 · p.44 的 exec 究竟“返回”给谁？

把第一次调用与课堂的 `write` 并列。`user/initcode.S:6–18` 先把路径和参数向量的地址分别放入 `a0`、`a1`，把 `SYS_exec` 放进 `a7`；`kernel/syscall.h:8` 的编号是 7。这里先有一次 U 态 `ecall`，异常码为 8，然后才在 `syscalls[7]` 找到服务。**异常码回答为什么进内核，调用号回答进来后要哪项服务。**

| 观察处 | 成功替换映像 | 装载失败且原进程仍可返回 |
|---|---|---|
| `kernel/sysfile.c:416–454` | `sys_exec` 收集参数，调用内核 `exec`，释放参数暂存页 | 获取路径、向量或某个字符串也可能在装载前就失败 |
| `kernel/exec.c:84–123` | 新栈中放参数串和指针数组；保存的 `a1` 指向新 `argv`，`epc` 改为 `elf.entry` | 没有提交新页表和入口，沿原映像的返回点继续 |
| `kernel/syscall.c:133–145` | `exec` 给出的 `argc` 经分派写到保存的 `a0` | 写入错误值 `-1`；这段 `initcode` 在 `ecall` 之后安排的是 `exit` 路径 |

因此，“`usertrap` 在系统调用分支将 PC 加四”与“成功 `exec` 不回原程序”不矛盾。前一个写入只是默认续点，后一个提交新映像时改写了同一保存槽。对照[普通 write 的保存槽](#/c/mit-6.s081-2020/lec/lec06?v=notes&section=trap-dispatch)。

## §4.4 代码：系统调用参数

内核里的系统调用实现必须找到用户传来的参数。用户代码调用系统调用封装函数，因此参数最初位于 RISC-V C 调用约定规定的地方，也就是寄存器中。陷入入口把用户寄存器保存到当前进程的 trapframe，内核便可以在那里找到参数。

`argint`、`argaddr` 和 `argfd` 分别以整数、指针或文件描述符的形式取得第 n 个系统调用参数。它们通过 `argraw` 取得对应的已保存用户寄存器。

> **编者补充：** 固定源码中，`argfd` 位于 `kernel/sysfile.c`，经 `argint` 间接调用 `argraw`；它还检查 fd 范围和表项。`argaddr` 只是取出地址值，并不在这里证明地址可以安全访问，实际内存传输函数负责后续检查。

有些系统调用用指针传参，内核必须通过这些指针读写用户内存。例如，`exec` 会把一个指针数组传给内核，数组元素指向用户空间中的参数字符串。这带来两个困难：

1. 用户程序可能出错或有意作恶，传入无效指针，或者试图诱骗内核访问内核内存，而不是用户内存。
2. xv6 内核页表与用户页表的映射不同，内核不能直接对用户传入的地址使用普通 load/store。

内核因此实现了安全地向用户地址或从用户地址传递数据的函数。`fetchstr` 是一个例子：`exec` 等文件系统调用用它取得用户空间中的文件名字符串；真正复杂的工作由它调用的 `copyinstr` 完成。

`copyinstr(pagetable, dst, srcva, max)` 从用户页表 `pagetable` 中的虚拟地址 `srcva` 复制字符串到 `dst`，最多复制 `max` 个字节。它通过 `walkaddr`——后者又调用 `walk`——在软件中遍历页表，确定对应物理页地址 `pa0`。内核把物理 RAM 直接映射到数值相同的内核虚拟地址，因此可以从该物理页对应的内核地址向 `dst` 复制字符串字节。

`walkaddr` 检查用户提供的虚拟地址是否属于进程的用户地址空间，防止程序诱骗内核读取其他内存。类似地，`copyout` 从内核向用户指定的地址复制数据。

> **编者补充：** `pa0` 是页起始地址；实际复制还要加上 `srcva` 的页内偏移，并在跨页时重新查表。固定源码的 `walkaddr` 检查 `MAXVA`、`PTE_V` 和 `PTE_U`。不要把“拿到一个 uint64 地址”与“验证并读取该地址”混为一件事。

### 编者精读 · 参数合法性会不会随复制进度改变？

先把 `argv` 分成两层：`kernel/sysfile.c:422–440` 先从已保存的参数寄存器取得数组首地址 `uargv`，用 `fetchaddr(uargv + 8*i, …)` 拷出一个 64 位指针；若其值不为零，才用 `fetchstr` 取它所指的字符串。**数组里的空指针**结束指针序列，**字符串里的零字节**结束单个参数，任何一层都不能靠另一层代替。`kernel/syscall.c:11–33` 还区分了存储与长度：`copyinstr` 必须容纳 NUL，而 `fetchstr` 成功时返回的 `strlen` 不计 NUL。

原书 p.45 的“最多 max 个字节”包括终止符存放的位置。固定版 `kernel/vm.c:95–110,406–末尾` 中，`walkaddr` 返回页首，`copyinstr` 再算 `n` 和页内起点。取一个自拟文件名 `ABC`，把 A 放在 `0x4ffe`。

<form class="rag-reel" id="trap-copyinstr" tabindex="-1" aria-labelledby="trap-copyinstr-title">
<div class="rag-toolbar">
<strong id="trap-copyinstr-title">精读 §4.4：拿到了第一个物理地址，能直接读完文件名吗？</strong>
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
<figure class="diagram" id="trap-copyinstr-full" title="全图 · 连续的是虚拟地址"><img src="assets/diagrams/trap-copyinstr.svg" width="480" height="381" alt="四格依次是用户字符串的四个字节。图中 P、Q 是物理页的符号名；最下排才是内核目的缓冲区。" /></figure>
<p><strong>连续的是虚拟地址</strong>四格依次是用户字符串的四个字节。图中 P、Q 是物理页的符号名；最下排才是内核目的缓冲区。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-copyinstr-1" title="1 / 4　先算可读上限"><img src="assets/diagrams/trap-copyinstr-1.svg" width="480" height="381" alt="第一个字节距页首 4094 字节，本页至多取 4096−4094=2 字节。还要与剩余 max 取较小值。" /></figure>
<p><strong>先算可读上限</strong>第一个字节距页首 4094 字节，本页至多取 4096−4094=2 字节。还要与剩余 max 取较小值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-copyinstr-2" title="2 / 4　复制 P 的尾部"><img src="assets/diagrams/trap-copyinstr-2.svg" width="480" height="381" alt="检查映射后从 P+4094 开始取 A、B。它们都不是终止符，把用户地址推进到 0x5000。" /></figure>
<p><strong>复制 P 的尾部</strong>检查映射后从 P+4094 开始取 A、B。它们都不是终止符，把用户地址推进到 0x5000。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-copyinstr-3" title="3 / 4　重查 Q"><img src="assets/diagrams/trap-copyinstr-3.svg" width="480" height="381" alt="下一次 walkaddr 找的是另一页。C 消耗一个名额，最后一个位置足以放下 NUL，返回成功。" /></figure>
<p><strong>重查 Q</strong>下一次 walkaddr 找的是另一页。C 消耗一个名额，最后一个位置足以放下 NUL，返回成功。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-copyinstr-4" title="4 / 4　反例：第二页不向用户开放"><img src="assets/diagrams/trap-copyinstr-4.svg" width="480" height="381" alt="改成第二页 U=0。即使第一轮成功，第二轮也会失败；调用者不能把已经写入的 AB 当作完整文件名。" /></figure>
<p><strong>反例：第二页不向用户开放</strong>改成第二页 U=0。即使第一轮成功，第二轮也会失败；调用者不能把已经写入的 AB 当作完整文件名。</p>
</div>
</div>
</form>

| 本轮 | 从哪里开始 | 页内余量 | 剩余预算 | 停止条件 |
|---|---|---:|---:|---|
| 1 | `P+0xffe` | 2 | 4 | 本页读完，还没遇到 NUL |
| 2 | `Q+0` | 4096 | 2 | 放下 C 与 NUL 后成功 |

<details><summary>若两页都合法，把 max 从 4 改为 3，能否因为已经拿到 ABC 而算成功？</summary>

不能。第二轮只有一个可读位置，拿到 C 时预算已尽，源码中的 got_null 仍为 0。失败不保证目的缓冲区没变。这里没有声称旧版 walkaddr 会单独检查每一种 R/W/X 组合。

</details>

这里采用内核直接映射读取物理页。对照 [12:00 直接映射的疑问](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t0720) 与[下一讲对软件 walk 的讨论](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3060)，区分访问数据所用的映射和取指所用的映射。

## §4.5 来自内核空间的陷入

xv6 根据 CPU 正在执行用户代码还是内核代码，以不同方式配置陷入寄存器。执行内核代码时，`stvec` 指向 `kernel/kernelvec.S` 中的 `kernelvec`。因为已经位于内核，`kernelvec` 可以依赖两件事：`satp` 已设置为内核页表，栈指针指向有效的内核栈。它保存寄存器，使被打断的代码稍后能够不受干扰地继续执行。

`kernelvec` 把寄存器保存在**被打断的内核线程自己的栈**上，因为这些寄存器值属于该线程。如果陷入导致切换到其他线程，这尤其重要：执行可能沿另一个线程的栈继续并从那里的陷入返回，而原线程的寄存器仍安全地留在自己的栈上。

保存寄存器后，`kernelvec` 跳到 `kerneltrap`。后者处理两类陷入：设备中断和异常。它调用 `devintr` 检查并处理设备中断。如果不是设备中断，那就是异常；在初始 xv6 内核中，异常总是致命错误，内核调用 `panic` 并停止执行。

如果 `kerneltrap` 是由定时器中断触发，而且当前运行的是某个进程的内核线程，而非调度器线程，它就调用 `yield`，让其他线程有机会运行。稍后某个线程让出 CPU，我们的线程及其 `kerneltrap` 才会继续。第 7 章解释 `yield` 内部的切换过程。

处理完以后，`kerneltrap` 要返回被打断的代码。由于 `yield` 可能改变硬件中的 `sepc` 和 `sstatus` 保存的先前模式，`kerneltrap` 在开始时把它们保存下来，此时重新恢复这些控制寄存器，再返回 `kernelvec`。后者从栈恢复寄存器并执行 `sret`，把 `sepc` 复制到 `pc`，继续执行原来的内核代码。值得仔细推演的是：当 `kerneltrap` 曾因定时器中断调用 `yield`，最终的陷入返回怎样发生。

xv6 从用户空间进入内核时，会在 `usertrap` 中把 `stvec` 设置为 `kernelvec`。进入内核之后、完成这一设置之前，有一个短暂窗口：CPU 已在执行内核代码，但 `stvec` 仍指向 `uservec`。此时必须禁用设备中断。RISC-V 在开始处理陷入时会关闭中断，xv6 则等设置好 `stvec` 以后才重新启用。

### 编者精读 · p.46 留下的 yield 问题

沿 `kernel/kernelvec.S:10–83` 与 `kernel/trap.c:134–158` 分两次走：先让同一线程立即返回，再让它暂时交出 CPU。教材说“保存所有寄存器”，不要据此推断另一个线程会从这块内存中取回自己的值。

<form class="rag-reel" id="trap-nested" tabindex="-1" aria-labelledby="trap-nested-title">
<div class="rag-toolbar">
<strong id="trap-nested-title">精读 §4.5：P 中途 yield，谁来弹掉它的中断帧？</strong>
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
<figure class="diagram" id="trap-nested-full" title="全图 · 看栈的归属，不看时间先后"><img src="assets/diagrams/trap-nested.svg" width="480" height="396" alt="上箭头是 P 让出后 Q 获得运行机会，下箭头是以后 P 再被调度；都省略中间的调度器栈。K 指 P 应继续的内核 PC。" /></figure>
<p><strong>看栈的归属，不看时间先后</strong>上箭头是 P 让出后 Q 获得运行机会，下箭头是以后 P 再被调度；都省略中间的调度器栈。K 指 P 应继续的内核 PC。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-nested-1" title="1 / 4　进的是 kernelvec"><img src="assets/diagrams/trap-nested-1.svg" width="480" height="396" alt="设 P 的内核线程收到定时器引起的中断。向量在 P 的内核栈上留出 256 字节保存现场，用户陷入帧另在一页。" /></figure>
<p><strong>进的是 kernelvec</strong>设 P 的内核线程收到定时器引起的中断。向量在 P 的内核栈上留出 256 字节保存现场，用户陷入帧另在一页。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-nested-2" title="2 / 4　连硬件寄存器也要照看"><img src="assets/diagrams/trap-nested-2.svg" width="480" height="396" alt="kerneltrap 把 sepc、sstatus 存到自己的局部状态。这是逻辑归属图，不指定编译器把局部变量放在哪个槽。" /></figure>
<p><strong>连硬件寄存器也要照看</strong>kerneltrap 把 sepc、sstatus 存到自己的局部状态。这是逻辑归属图，不指定编译器把局部变量放在哪个槽。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-nested-3" title="3 / 4　换人不等于拆栈"><img src="assets/diagrams/trap-nested-3.svg" width="480" height="396" alt="yield 之后，Q 可以在自己的栈上继续，也可能改变 hart 的 CSR。P 的中断路径尚未返回。" /></figure>
<p><strong>换人不等于拆栈</strong>yield 之后，Q 可以在自己的栈上继续，也可能改变 hart 的 CSR。P 的中断路径尚未返回。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-nested-4" title="4 / 4　回到 P 才能收尾"><img src="assets/diagrams/trap-nested-4.svg" width="480" height="396" alt="P 的 kerneltrap 继续，写回控制寄存器。kernelvec 恢复所需寄存器、收回 256 字节，再由 sret 回到 K。" /></figure>
<p><strong>回到 P 才能收尾</strong>P 的 kerneltrap 继续，写回控制寄存器。kernelvec 恢复所需寄存器、收回 256 字节，再由 sret 回到 K。</p>
</div>
</div>
</form>

注意一个非对称处：向量有 `sd tp, 24(sp)`，恢复段却特意没有执行对应的 `ld tp`。如果 P 迁移了，内核 `tp` 要指示**现在**的 hart，不能恢复成旧编号。等真正回到用户态，用户 `tp` 则从用户陷入帧恢复。`kerneltrap` 中还要求定时器事件、当前进程非空且状态为 `RUNNING` 才走这条 `yield` 路径；不能把图中让出推广到每次中断。

<details><summary>若进入 kerneltrap 时 SPP=0，这是否是另一种正常的用户返回路径？</summary>

不是。固定版先核对 SPP，又核对当前中断使能状态；这个处理器预期从 S 态且在硬件关闭中断后进入。对照 [stvec 切换窗口](#/c/mit-6.s081-2020/lec/lec06?v=notes&section=trap-windows)。

</details>

## §4.6 阅读位置

“缺页异常”按课程分工单独放在[第 8 讲课程资料](#/c/mit-6.s081-2020/lec/lec08?v=materials)。这里直接接续 §4.7，不重复翻译该节。

## §4.7 真实世界

如果把内核内存以适当的 PTE 权限映射到每个进程的用户页表里，就可以消除特殊 trampoline 页的需要，也不必在从用户空间陷入内核时切换页表。进一步说，当前进程的用户内存仍然映射着，内核中的系统调用实现便可以直接解引用用户指针。

许多操作系统曾用这些办法提高效率。xv6 没有采用它们，是为了减少内核意外使用用户指针而造成安全错误的机会，也为了减少确保用户与内核虚拟地址不重叠所需的复杂性。

> **编者精读：**“可直接解引用”首先要求地址在当前表内，其次仍有权限和长度约束。§4.7 设想把内核映射并入用户表；§4.8 第 1 题则明确说把用户映射放进内核表。两句话不能互换，后者仍可保留用户与内核两张根。参看[第 7 讲的分支选读](#/c/mit-6.s081-2020/lec/lec07?v=materials)。

## §4.8 习题

1. `copyin` 和 `copyinstr` 在软件中遍历用户页表。设置内核页表，让它也映射用户程序，使这两个函数能够用 `memcpy` 将系统调用参数复制进内核空间，依靠硬件完成页表遍历。
2. 实现惰性内存分配（lazy memory allocation）。
3. 实现写时复制的 `fork`（COW fork）。

> **编者说明：** 三题均按原章保留；第 2、3 题需要 §4.6 的背景。教材习题不等于本讲发布的 traps 实验全部任务，实验具体要求见[Lab traps](#/c/mit-6.s081-2020/lab/traps?v=zh)。

## 来源、版本与教材许可

- **B4：** Russ Cox、Frans Kaashoek、Robert Morris，*xv6: a simple, Unix-like teaching operating system*，2020-08-31 rev1，[官方 PDF](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)。本页翻译第 4 章导言、§4.1–4.5、§4.7–4.8；核对印刷页 41–46、48 的章界和正文。本范围没有新增编号图表，保留寄存器项目、八步硬件序列及三道习题。
- **C2020：** [固定参考提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，重点核对 `kernel/trampoline.S`、`kernel/trap.c`、`kernel/riscv.h`、`kernel/proc.h`、`kernel/syscall.c`、`kernel/sysfile.c`、`kernel/vm.c`。这是上游 2020 快照，**不声称是录课工作树或任一实验分支**。教材行号不作为其他版本的定位依据。
- **修改说明：** 中文翻译与编者校注；rev1 `userret` 参数反序、返回路径函数名、`exec` 成功不返回、RISC-V 除零及中断位的边界均显式区分。源文件与摘要见本讲 `sources/manifest.json`。
- **R-S / R-M（编者校核）：** RISC-V International，[Supervisor-Level ISA](https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html) 的 `sstatus`、`SUM` 和中断条件，以及 [M 扩展 Division Operations](https://docs.riscv.org/reference/isa/v20260120/unpriv/m-st-ext.html)。使用明确标识的 20260120 文档核对基础规则，不将其冒充 2020 指定阅读，不把较新扩展加入本课 xv6。
- **精读边界：** 课堂链接定位到相应讨论，不代表课上逐行讲过本页算例。自绘动图、算例与折叠题为编者补充；未运行 xv6 或逐句核音。

- **许可依据：** [教材仓库 LICENSE](https://github.com/mit-pdos/xv6-riscv-book/blob/xv6-riscv/LICENSE)，本地复用 `sources/xv6-book-license.txt`。下列版权年份保留实际取得的许可文本，不把它改写成 2020 原页的版权年份；教材许可不延伸到视频。

<details><summary>教材 MIT 版权及许可全文</summary>

```text
The xv6 book sources are:

Copyright (c) 2006-2024 Russ Cox, Frans Kaashoek, and Robert Morris,
                        Massachusetts Institute of Technology

Permission is hereby granted, free of charge, to any person obtaining a copy of
this source and associated documentation files (the "Book"), to deal in the Book
without restriction, including without limitation the rights to use, copy,
modify, merge, publish, distribute, sublicense, and/or sell copies of the Book,
and to permit persons to whom the Book is furnished to do so, subject to the
following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Book.

THE BOOK IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED,
INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A
PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE BOOK OR THE USE OR OTHER DEALINGS IN THE BOOK.
```

</details>
