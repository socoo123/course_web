---
source: MIT 6.S081 2020 traps 题面、xv6-labs-2020 traps 2455162、教材 rev1 第 4 章
license: 编者推导与原创图解；实验分支 MIT 许可，课程网站 CC BY 3.0 US
status: 静态核对测试、调用链与评分脚本；地址算例均为自拟，未生成反汇编或运行实验
---

# Traps：三次“返回”，究竟回到哪里？

**假设屏幕上已经打印了十次 `alarm!`，`test1` 却发现 `i=731`、`j=730`。再缩短一次定时器间隔能修好吗？** 看 `user/alarmtest.c`：每过一轮循环调用一次 `foo`，它通过指针把 `j` 加一。回调次数足够而循环计数对不上，先找被跳过的指令和被改坏的寄存器。

这是一组自拟读数。以下用 `traps` 分支 `2455162` 区分三类现场：`call` 后的继续点、回溯读出的返回地址、被打断程序的 PC。任务原文与六组书面问题见[实验说明](#/c/mit-6.s081-2020/lab/traps?v=zh)。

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

## 1. 三种状态不要混在一起

| 状态 | 所在位置 | 保存的是什么 | 用于本实验的哪一部分 |
|---|---|---|---|
| 普通函数栈帧 | 当前执行栈 | 返回地址、旧帧指针、局部数据等 | 汇编题与 backtrace |
| `struct context` | 进程／CPU 的内核状态 | `swtch` 所需的内核寄存器子集 | 用来对照，不能直接当 alarm 备份 |
| `struct trapframe` | 每进程的 trapframe 页 | 用户通用寄存器、用户 `epc`，以及内核入口所需字段 | alarm 的用户现场 |

普通调用发生在编译器知道的位置，调用方能遵循 ABI 提前保护值。时钟中断可以落在计算的中间，被中断程序没有机会先保存临时寄存器。因此，不能只用“callee-saved 寄存器必须保持”来推导 alarm 的保存集合。

开始前顺着这条链读一次代码：

```text
用户代码
  → uservec：把用户寄存器保存到 trapframe
  → usertrap：保存用户 pc，分派系统调用／设备中断
  → usertrapret：准备 sepc、入口字段和特权状态
  → userret：恢复用户寄存器，sret 返回用户态
```

硬件没有替软件保存全部通用寄存器；这部分工作在 `trampoline.S`。`epc`、栈上的 `ra` 和内核切换用的 `context.ra` 也不是同一个“返回位置”。

## 2. 汇编题：用证据回答，不猜地址

在宿主机的实验目录执行下面的命令。`Makefile:87–98,135–138` 使用 `-O`、`-fno-omit-frame-pointer`、`-mno-relax`，由 `objdump -S` 同时展示源码和指令；源码注释出现一次不等于机器真的调用一次。

```sh
make fs.img
sed -n '1,30p' user/call.c
less user/call.asm
```

在 `less` 中依次找 `<main>:`、`<f>:`、`<g>:`、`<printf>:`。纸上为每条相关指令留四列：左侧地址、编码、读写寄存器、执行后的 PC。`call.c:14–16` 的 `printf` 实参中有表达式 `f(8)+1`，所以还要问：在到达跳转之前，能否直接从指令证明表达式的值，而不依赖一个可见的子调用？

- 参数题：先数清 `printf` 的所有实参，格式字符串本身也占一个位置，再检查调用前装入寄存器的指令。
- 调用题：分别追踪源代码里的调用关系与实际机器指令。源码中有函数，不代表每次使用都会留下独立的调用指令；题面已提醒内联。
- 地址题：看本次构建中的符号及指令地址。`printf` 的入口与调用完成后继续执行的位置是两回事。
- `ra` 题：分清汇编伪指令与真正的指令编码，结合实际指令长度判断下一条指令在哪里；不要给所有反汇编行机械加同一个长度。
- 字节序题：分别处理整数格式化和“把一块内存按字符串读取”这两条路径。先按地址递增画出 `i` 的四个字节，再找字符串终止位置。
- 缺少实参题：比较格式串要求读取的项目与调用者实际提供的项目。某次运行看到的数字不足以证明它是语言保证的结果。

一个有用的对照：在练习副本里让 `f` 不被内联，另一次让输入来自运行时，再和原版比较。这两种改动分别扰动调用边界和常量传播；不要拿实验变体的地址回答原题。字节序题核对 **`user/printf.c`**：它的 `digits` 用大写字母，`%s` 用指针逐字节取值；内核 `printf.c` 和宿主 libc 都不是这道题的格式化器。按 xv6 环境观察 `&i` 的字节效果，不要把原题的变参类型搭配当作可移植的标准 C 范例。

<form class="rag-reel" id="trap-link" tabindex="-1" aria-labelledby="trap-link-title">
<div class="rag-toolbar">
<strong id="trap-link-title">读汇编：跟踪一次自拟的 jalr</strong>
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
<figure class="diagram" id="trap-link-full" title="全图 · 先分清去程和回程"><img src="assets/diagrams/trap-link.svg" width="480" height="360" alt="这里故意不用原题地址。t0 给出入口，ra 保存调用点的下一条地址；回程不会重做跳转。" /></figure>
<p><strong>先分清去程和回程</strong>这里故意不用原题地址。t0 给出入口，ra 保存调用点的下一条地址；回程不会重做跳转。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-link-1" title="1 / 4　看左列地址"><img src="assets/diagrams/trap-link-1.svg" width="480" height="360" alt="本例的 jalr 是 32 位指令。若上一条是压缩指令，其长度不参与本次返回地址的计算。" /></figure>
<p><strong>看左列地址</strong>本例的 jalr 是 32 位指令。若上一条是压缩指令，其长度不参与本次返回地址的计算。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-link-2" title="2 / 4　跳转也会写寄存器"><img src="assets/diagrams/trap-link-2.svg" width="480" height="360" alt="目标取自跳转前的 t0。执行完成时 PC 在右列，左列的继续点已进 ra。" /></figure>
<p><strong>跳转也会写寄存器</strong>目标取自跳转前的 t0。执行完成时 PC 在右列，左列的继续点已进 ra。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-link-3" title="3 / 4　让 t0 改变"><img src="assets/diagrams/trap-link-3.svg" width="480" height="360" alt="这是一个不嵌套调用的示例。目标函数用掉了临时寄存器，仍能靠 ra 返回。" /></figure>
<p><strong>让 t0 改变</strong>这是一个不嵌套调用的示例。目标函数用掉了临时寄存器，仍能靠 ra 返回。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-link-4" title="4 / 4　用下一行核对"><img src="assets/diagrams/trap-link-4.svg" width="480" height="360" alt="若把目标 0x420 错认成返回地址，ret 就会重新进入目标函数。把这种对照方式迁到自己的反汇编。" /></figure>
<p><strong>用下一行核对</strong>若把目标 0x420 错认成返回地址，ret 就会重新进入目标函数。把这种对照方式迁到自己的反汇编。</p>
</div>
</div>
</form>

课堂对照：[LEC 5 · 36:00 压缩指令与 ABI](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2160)、[51:00 嵌套调用的返回地址](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3060)。

## 3. Backtrace：沿“上一帧”走，不沿固定帧大小走

### 3.1 先确定布局适用条件

本实验利用的是保留帧指针的 RV64 帧记录：

```text
较高地址
fp        当前帧的定位基准
fp - 8    保存的返回地址
fp - 16   保存的上一帧 fp
          其余保存值／局部变量（大小不固定）
sp        当前栈顶
较低地址
```

这里 `fp` 是 `s0` 的别名，偏移以**字节**计。若先把地址转成 `uint64 *` 再做指针运算，每一步就是 8 字节；混淆这两套单位会读错位置。

本分支编译参数与这套布局相符，但帧记录不是硬件规则：手写汇编、被内联的函数、某些叶函数或其他优化情形不能一概套用。简单 fp 回溯也不能穿过 trampoline，把用户栈接成内核调用链。GDB 可借助额外调试信息，能力不等同于这个练习。

### 3.2 分三步建立回溯

1. **只确认起点。** 用题面给出的 `r_fp()` 读取当前帧指针，确认观察的是当前内核执行栈。
2. **只解释一层。** 对照反汇编说明两项保存值分别指向什么；返回地址通常落在调用者调用指令之后，不等于当前函数入口。
3. **再沿链前进。** 每轮打印保存的返回地址，下一轮使用保存的旧 fp。各帧大小不固定，不能通过给 `sp` 或 `fp` 加 16 来遍历。

需要保持的不变量是：**当前读取属于最初那一页内核栈；每次前进沿保存的帧链向较高地址移动；到边界就停止。**

<form class="rag-reel" id="trap-chain" tabindex="-1" aria-labelledby="trap-chain-title">
<div class="rag-toolbar">
<strong id="trap-chain-title">回溯：一次打印，一次换帧</strong>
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
<figure class="diagram" id="trap-chain-full" title="全图 · 两条线分开读"><img src="assets/diagrams/trap-chain.svg" width="480" height="360" alt="自拟页内偏移，不按比例。右侧记录返回到哪个调用者；左侧旧 fp 决定下一轮读哪一帧。" /></figure>
<p><strong>两条线分开读</strong>自拟页内偏移，不按比例。右侧记录返回到哪个调用者；左侧旧 fp 决定下一轮读哪一帧。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-chain-1" title="1 / 4　先做两次减法"><img src="assets/diagrams/trap-chain-1.svg" width="480" height="360" alt="从 +e80 开始，低地址槽里的 +ef0 是下一帧定位点；另一槽的返回地址落在 sys_sleep。" /></figure>
<p><strong>先做两次减法</strong>从 +e80 开始，低地址槽里的 +ef0 是下一帧定位点；另一槽的返回地址落在 sys_sleep。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-chain-2" title="2 / 4　换帧不靠步长"><img src="assets/diagrams/trap-chain-2.svg" width="480" height="360" alt="这次 fp 前进了 112 字节。新记录里的 ra 落在 syscall，旧 fp 才继续指向 +fa0。" /></figure>
<p><strong>换帧不靠步长</strong>这次 fp 前进了 112 字节。新记录里的 ra 落在 syscall，旧 fp 才继续指向 +fa0。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-chain-3" title="3 / 4　核对最外层调用者"><img src="assets/diagrams/trap-chain-3.svg" width="480" height="360" alt="第三条 ra 可以定位到 trap.c 中的 usertrap。这里读到的旧 fp 已经等于本页上界。" /></figure>
<p><strong>核对最外层调用者</strong>第三条 ra 可以定位到 trap.c 中的 usertrap。这里读到的旧 fp 已经等于本页上界。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-chain-4" title="4 / 4　停止，而不是换页"><img src="assets/diagrams/trap-chain-4.svg" width="480" height="360" alt="这条普通 C 帧链已到头。即使还能从页顶以下读出若干机器字，也不能据此再拼接一个调用者。" /></figure>
<p><strong>停止，而不是换页</strong>这条普通 C 帧链已到头。即使还能从页顶以下读出若干机器字，也不能据此再拼接一个调用者。</p>
</div>
</div>
</form>

### 3.3 页边界为何容易写错

`procinit()` 为每个进程分配一页内核栈，旁边留有无效的 guard page。以最初位于栈页内部的 fp 求出页边界后，把这一范围固定下来；不要每追到一个新 fp，就重新认定一页新的栈。

- 对本实验的正常调用链，上界可用来终止遍历；不能把到达栈页顶部的 fp 当成下一页的起点继续追。
- `PGROUNDUP(x)` 在 `x` 已经页对齐时返回 `x` 自身，**不会再加一页**。如果你的观察点恰好在边界，必须先认清它属于哪一页／是否已到终止点，不能套“上下取整总相差一页”。
- 解引用前，应确认 `fp - 16`、`fp - 8` 对应的记录仍在选定范围内。不要先读内存、发生异常后才检查边界。
- 判断的是可以按当前规则展开的帧链，而不是“地址还能读就一直读”。越过普通内核 C 调用链，得到的旧 `s0` 未必仍是内核帧。

这足以完成实验中的小型回溯；无需在本题实现跨栈、无帧指针展开器。

### 3.4 从正常路径移到 panic 路径

`user/bttest.c` 只调用 `sleep(1)` 然后退出。`sys_sleep` 内有等待循环；若在循环中打印，唤醒次数就会改变回溯出现几次。先在**每次调用只经过一次**的位置观察，别把打印放在持有 `tickslock` 的等待循环里。

- 宿主启动 `make CPUS=1 qemu-gdb`，另开终端在内核 GDB 中 `break backtrace`、`continue`，再在 xv6 输入 `bttest`。停在函数序言之前时先 `disassemble backtrace`，用 `si` 越过建立 `s0` 的指令后再读 `p/x $s0` 与 `x/2gx $s0-16`。低地址那一项应是旧 fp，第二项才是保存的 `ra`。再试 `info line *地址`，将“地址”换成刚读出的数。
- 在非调试运行中记录原始输出。退出 QEMU 后，用同次构建的 `kernel/kernel` 做题面所列 `addr2line`。`grade-lab-traps` 匹配行首 `^(0x000000008[0-9a-f]+)`，**恰好三项**，依序解析到 `sysproc.c`、`syscall.c`、`trap.c`。带缩进或把调试地址也打在行首都会改变匹配结果；测试不要求固定行号。`make grade` 会先清理重建，别混用两次的 ELF。
- 最后将调用加入 `panic`。`kernel/printf.c:118–125` 关闭打印锁、输出信息、设置 `panicked` 并停住；`uart.c:91,120` 遇到 `panicked` 也会停住。回溯输出须在冻结之前完成。用 GDB 检查调用点的先后；若在专用调试副本里触发一次受控的 `panic`，应能看见回溯且没有递归 panic，交付时去掉触发器。选做的符号化可拿同一地址的离线解析结果当对照，区分函数范围和行号表。

## 4. Alarm 第一阶段：先接通入口，再改变用户返回位置

### 4.1 接口应是一条完整链

从用户声明开始，逐层核对：`user/user.h` → `user/usys.pl` 生成的桩 → 系统调用号 → `kernel/syscall.c` 分发表 → 内核实现。再让 `Makefile` 把 `alarmtest` 放进镜像。只写内核函数而没有接通调用链，用户程序仍无法调用它。

用 `make fs.img` 后的 `user/usys.S` 对照 `kernel/syscall.h`，不要直接改生成物。若 xv6 报 `unknown sys call`，先核 `a7` 与表项；若调用能进内核却始终不触发，核对 `argint` 取得的间隔和 `argaddr` 取得的完整地址，再跟一次 `devintr`。在 `test0` 打印后尚不能恢复时，不要用循环中的点数反推实际 tick 数。

`sigalarm` 的参数一个是间隔，一个是用户函数地址。地址是用户虚拟地址：内核保存它以安排后续用户执行，**不是在 supervisor 模式下直接调用这个 C 函数指针**。

### 4.2 先列每进程状态

| 概念 | 必须回答的问题 |
|---|---|
| 间隔与处理函数地址 | 进程是否启用 alarm？目标用户地址是什么？ |
| tick 进度 | 表示已过去的数量，还是剩余数量？什么时候重新开始？ |
| 处理中标志 | 当前是否有一次尚未通过 `sigreturn` 结束的处理？ |
| 被中断现场 | 保存在哪块独立存储中？什么时候写入，什么时候才可覆盖？ |

这些属于进程状态，不能用一个全局变量替所有进程记账。`allocproc` 只清零 `context`，不会为你清零所有新增字段。`freeproc` 既由 `wait` 回收僵尸时调用，也由 `proc_pagetable` 创建失败后的调用者和 `fork` 的 `uvmcopy` 失败路径调用。若动态分配备份，列出每个失败出口此刻已经拥有的页；有的失败发生在取得活动 trapframe 之后。若内嵌保存，注意 `proc.h` 的 `trapframe` 结构仅 **288 字节**（最后一个 `uint64` 在偏移 280），不是其所在的 4096 字节页；整页复制到结构字段会覆盖相邻内存。

再看两个隐蔽入口：`fork` 拷贝活动 trapframe 并单独写子进程 `a0`，没有复制整个 `proc`；`exec` 成功会替换地址空间，旧 handler 地址不再可靠。题面没有给出完整的继承、跨 `exec` 或未投递时调用 `sigreturn` 的协议。至少不要让新进程恢复另一进程的备份，也不要在没有有效现场时恢复未初始化数据。这是设计检查，不是新增评分项。

“是否启用”不能用 handler 地址非零来判断：题面明确允许地址 0。`sigalarm(0, 0)` 关闭未来周期投递，但若调用发生在 handler 内，它不等于“原现场不再需要”；当前 handler 仍需靠 `sigreturn` 回去。

### 4.3 tick 是哪条路径上的计数？

官方把目标描述为进程消耗的 CPU ticks，并给出了 `usertrap()` 中 `which_dev == 2` 的实现提示。按这条路径理解：

- 在**来自用户态的定时器中断**中处理当前进程的 alarm 计数。
- 普通 `ecall`、磁盘／串口中断和异常，不因为也进入 `usertrap` 就算一次 alarm tick。
- 进程没有运行、正在睡眠时，不应随着系统全局 `ticks` 的增加而自动消耗自己的 alarm 额度。`uptime` 或 `sys_sleep` 使用的全局时钟不能替代本题的计数。
- 时钟也会中断内核代码，此时走 `kerneltrap`。原题的提示没有要求把这条路径计入 alarm；不要把本题称作精确统计用户态加内核态全部 CPU 用时的设施。

tick 只提供采样粒度，不承诺“每隔固定多少毫秒墙上时间”就调用一次。进程可能被调度出去，实际回到用户态执行 handler 也可能晚于到期瞬间。

可以用纸上轨迹排除误计数：先注册间隔 2，再让同一进程依次经历“用户计时中断 → `write` 的 `ecall` → 外设中断 → 被调度走 → 用户计时中断”。只在末项才达到 2。`devintr` 收到机器定时器转发的软件中断会返回 2，但只在 CPU 0 上调用 `clockintr` 增加全局 `ticks`；这解释了多核下直接比较全局时钟为什么不等价。

### 4.4 沿返回路径找唯一需要改变的执行目标

在正常路径中，`usertrap` 把 `sepc` 存入 `trapframe->epc`，`usertrapret` 再从该字段准备 `sepc`，最终 `sret` 使用它。对照这条链思考题面的提问：要让下一段用户执行进入 handler，应该影响哪份状态，而不是在哪里直接调用 handler。

这一阶段只要求打印 `alarm!`。原页允许临时让 `sys_sigreturn` 返回零和打印后崩溃；它们都不是最终可交付状态。

## 5. Alarm 第二阶段：原现场必须独立、完整、最后仍然有效

### 5.1 只保存 epc 不够

handler 会执行普通函数调用，也可能发起系统调用；它们会改变寄存器。原用户程序没有主动调用 handler，因此没有为这次“插入执行”保存 caller-saved 状态。

从当前 xv6 的 `trapframe` 出发，至少逐项审视用户 `ra`、`sp`、`gp`、`tp`、`t0–t6`、`s0–s11`、`a0–a7` 与原用户 `epc`。`zero` 恒为零，无需保存可变值。这里讨论本版本使用的整数现场；题面没有要求新增浮点或向量上下文支持。

`context` 只保存内核切换所需子集，不能代替这份用户现场。trapframe 中还有 `kernel_satp`、`kernel_sp`、`kernel_trap`、`kernel_hartid`，它们是内核返回／下次入口的辅助字段，不是用户寄存器；阅读恢复逻辑时也要核对 `usertrapret` 如何重新设置它们，尤其不要把过时的 hart 信息当成用户状态。

### 5.2 备份必须是值的独立副本

handler 执行期间，新的 trap 会继续改写进程当前的 trapframe。只保存 `p->trapframe` 的指针，仍然指向正在变化的那块内存，不能保住中断前现场。

正确的设计必须能说明：

1. 原现场在改变用户执行目标之前已被保留。
2. handler 内后续系统调用不会改写这份备份。
3. handler 尚未结束时，不会用第二次 alarm 覆盖第一份备份。
4. 最终恢复的是同一进程、同一次投递前的现场。

### 5.3 `sigreturn` 不是普通的函数返回

进入 handler 并不意味着原程序曾执行过一次 `call handler`，因此不能靠普通 `ret` 假定存在正确的调用返回点。实验要求 handler 以 `sigreturn` 结束，由内核恢复先前被中断的状态。

还要分清两种 `epc` 变化：

- 普通系统调用陷入时，`epc` 指向 `ecall`，正常路径会推进 4 字节，使它返回到调用后的指令。
- timer 中断保存的是应继续执行的位置，不能照搬 `ecall` 的加 4。
- `sigreturn` 本身也是一次 `ecall`；但完成恢复后，最终应返回原计算的中断位置，而不是 handler 中 `sigreturn` 后面的指令，也不能再给已恢复的原 `epc` 加一次 4。

### 5.4 特别检查 a0：恢复之后还有谁会写它？

本分支 `kernel/syscall.c:140` 的分派逻辑，会在系统调用实现返回后，把它的 C 返回值写入 **`p->trapframe->a0`**。

这意味着：即使 `sys_sigreturn` 内部已经恢复了原 `a0`，普通系统调用的返回值写回仍可能随后将它覆盖。第一阶段“直接返回零”的占位实现不能原样用于最终恢复。

调试时沿调用链问两次：

1. `sys_sigreturn` 完成恢复时，原 `a0` 是否还在？
2. `syscall()` 返回、即将进入 `usertrapret` 时，它是否仍然是同一个 64 位值？

最终不变量是：**恢复路径上最后一次写入之后，用户可见的 `a0` 仍等于中断前的值。** 特别留意内核实现使用的返回值宽度，不能因接口声明中的 `int` 就把需要保存的寄存器内容截断。具体如何安排返回协议，留给你结合分派代码完成。

## 6. Alarm 第三阶段：不重入，而且还能周期触发

用三个状态推演足够，不需要实现完整 Unix signal 子系统：

| 状态 | 发生什么事 | 必须成立的条件 |
|---|---|---|
| 未启用 | `sigalarm` 建立正间隔配置 | 新周期的进度明确，handler 可为地址 0 |
| 等待到期 | 当前用户进程遇到 timer tick | 只有允许投递时才保存原现场并开始 handler |
| handler 正在执行 | 又发生 tick 或普通系统调用 | 不递归进入 handler，不覆盖尚待恢复的现场 |
| handler 正在执行 | `sigreturn` | 恢复原现场并结束处理中状态；按仍有效的配置继续后续周期 |
| 任意已配置状态 | `sigalarm(0, 0)` | 停止未来周期投递；不破坏尚需恢复的现场 |

handler 自己在用户态执行时也可能被 timer 中断。原页明确要求“不重入”和“重新布置计数以周期执行”，但**没有完整规定 handler 执行期间的 tick 是否累计、是否排队补发，以及下一周期的精确相位**。选择与测试相容的简单计数策略，并清楚解释重置点；不要把“必须在 `sigreturn` 才清零”或“必须补发所有过期 alarm”写成官方要求。

`test2` 检查未返回时不能再次调用 handler。与此同时，跳过第二次投递不能跳过正常的 timer 处理和 `yield`：限制的是用户回调重入，不是取消内核调度。

<form class="rag-reel" id="trap-resume" tabindex="-1" aria-labelledby="trap-resume-title">
<div class="rag-toolbar">
<strong id="trap-resume-title">跟踪 test2：取消周期之后还能回去吗？</strong>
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
<figure class="diagram" id="trap-resume-full" title="全图 · 沿时间线看两份值"><img src="assets/diagrams/trap-resume.svg" width="480" height="360" alt="上方是用户执行次序，下方两条箭头分别发生在进入和返回时。活动区可反复变，备份只供本次恢复。" /></figure>
<p><strong>沿时间线看两份值</strong>上方是用户执行次序，下方两条箭头分别发生在进入和返回时。活动区可反复变，备份只供本次恢复。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-resume-1" title="1 / 5　先记住被打断的数值"><img src="assets/diagrams/trap-resume-1.svg" width="480" height="360" alt="假设到期时原 PC 为 0x288，a0 为 11。下一次用户执行将临时偏离这个继续点。" /></figure>
<p><strong>先记住被打断的数值</strong>假设到期时原 PC 为 0x288，a0 为 11。下一次用户执行将临时偏离这个继续点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-resume-2" title="2 / 5　保存先于改写"><img src="assets/diagrams/trap-resume-2.svg" width="480" height="360" alt="先存中断前的用户现场，再安排回调入口。图中用 0 作合法地址示例，并不代表慢回调的实际符号值。" /></figure>
<p><strong>保存先于改写</strong>先存中断前的用户现场，再安排回调入口。图中用 0 作合法地址示例，并不代表慢回调的实际符号值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-resume-3" title="3 / 5　写屏幕也会陷入"><img src="assets/diagrams/trap-resume-3.svg" width="480" height="360" alt="回调打印时 a0 可变成文件描述符。再来一次时钟也不能重新进入回调或用当前寄存器覆盖备份。" /></figure>
<p><strong>写屏幕也会陷入</strong>回调打印时 a0 可变成文件描述符。再来一次时钟也不能重新进入回调或用当前寄存器覆盖备份。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-resume-4" title="4 / 5　禁止未来的投递"><img src="assets/diagrams/trap-resume-4.svg" width="480" height="360" alt="slow_handler 调用 sigalarm(0, 0)，此时不能抹掉右侧的原现场。" /></figure>
<p><strong>禁止未来的投递</strong>slow_handler 调用 sigalarm(0, 0)，此时不能抹掉右侧的原现场。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="trap-resume-5" title="5 / 5　检查最后一笔写入"><img src="assets/diagrams/trap-resume-5.svg" width="480" height="360" alt="sigreturn 要回到 0x288。分派结束后再检查 a0 是否仍为 11；只在系统调用内部看一次还不够。" /></figure>
<p><strong>检查最后一笔写入</strong>sigreturn 要回到 0x288。分派结束后再检查 a0 是否仍为 11；只在系统调用内部看一次还不够。</p>
</div>
</div>
</form>

### 用原版测试把“次数不足”和“现场丢失”分开

| 原版 `user/alarmtest.c` | 实际分支与观察点 | 单独通过不能证明什么 |
|---|---|---|
| `periodic`、`test0`，约 30–61 行 | `count` 是进程内的 `volatile` 变量。先加一、再打印、再 `sigreturn`。主循环看见正值后取消周期，才打印通过行。 | `alarm!` 甚至不能证明第一次已经回去。 |
| `foo`、`test1`，约 64–107 行 | `foo` 标了 `noinline`，经指针增 `j`。循环最多五亿轮，先查 `count >= 10`，再查 `i == j`。此测试没有在结尾取消配置。 | 此处不逐一比对所有寄存器；恰好中断在某寄存器不活跃处也可能过。 |
| `test2`、`slow_handler`，约 110–157 行 | 子进程重新注册，慢回调把 `count` 加一，若大于一就失败；忙等后依次取消、`sigreturn`。父进程 `wait(&status)` 看到 0 才报通过。 | 不能据此断言所有 `fork` 继承语义，也不能把父进程的打印当成子进程重入。 |

在调试器里把断点设在 `trap.c:80`（看 `which_dev` 与 PID）、新增 `sys_sigreturn` 完成恢复的位置、`trap.c:83`（已离开分派器）。取同次投递的 `(epc, sp, a0)` 比较，遇到处理函数里的 `write` 先核系统调用号。`trampoline.S:29,65,101,137` 的 `a0` 经 `sscratch` 交换和偏移 `112` 的槽往返；单看汇编入口的 `a0` 会把保存区地址当成用户值。用高 32 位非零的值作反例，可区分“恢复后清零”和“截成 `int`”两类错。课堂对照：[LEC 6 · 66:00 分派写回](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3960)、[78:00 保存的 a0](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4680)。

## 7. 分阶段检查与常见症状

以下是供你在实验分支中执行的检查路线，本页没有运行这些测试。

| 阶段 | 观察目标 | 失败时先看哪里 |
|---|---|---|
| 汇编 | `call.asm` 能为六组回答提供证据 | 是否用了实验分支、本次编译结果 |
| 回溯 | `bttest` 输出返回地址，`addr2line` 落在合理调用链 | 偏移单位、页边界、符号文件版本 |
| alarm 入口 | `test0` 打印 `alarm!` | 系统调用是否接通、Makefile、到期条件、返回目标 |
| alarm 恢复 | `test1` 完成而不是崩溃或悄悄退出 | 备份是否独立、寄存器是否完整、`epc`、最后写回的 `a0` |
| alarm 不重入 | `test2` 完成 | 活跃标志是否过早清除、备份是否被覆盖 |
| 回归 | 原版 `alarmtest`、`usertests`、`make grade` | 是否保留调度行为、进程新字段是否初始化、临时占位是否移除 |

原版 `alarmtest.c` 才是验收依据，不要以改过的调试版本替代。具体输出和命令见实验说明；共同记录耗时与提交流程见[公共资料](#/c/mit-6.s081-2020)的「实验的共同验收与提交步骤」。选做题需要解决地址到符号／行号的映射，与基本 fp 链遍历是不同工作，不应为了做必做部分提前实现它。

`grade-lab-traps` 匹配 `test0 passed` 和另两条通过行（后两条行首允许紧挨一个点）；另起 `usertests` 查总通过行，`check_time` 检查 `time.txt`。`check_answers` 只是去除首尾空白后的长度初筛，不能替代六组推理。`user/usertests.c` 支持 `usertests forkfork`、`usertests execout` 等定向检查，可用来查进程槽复用和分配失败；最终仍需完整回归。

## 8. 合上代码自测

<details><summary>源码里有一个函数定义，反汇编中也能找到它的入口。能证明 main 调过它吗？</summary>

不能。应从调用点追踪实际控制流。保留外部可调用的副本和在某个调用点内联可以同时发生。

</details>

<details><summary>旧 fp 从页内偏移 0xe80 变成 0xef0，为什么不是多走了六层？</summary>

差值为 112 字节，只说明相邻帧定位点的距离；16 字节是这里两项保存记录的合计大小，不能据此把距离换算为调用次数。

</details>

<details><summary>备份里的 a0 是 0x10000000b，恢复点仍相同，返回前却只剩 11。优先查哪里？</summary>

高 32 位恰好消失。先核对内核实现的返回宽度和分派器最后一次写入，再核对恢复值进入 sscratch 的顺序；不要先改周期计数。

</details>

<details><summary>慢处理函数取消了未来周期。此时“配置关闭”和“没有待恢复现场”相同吗？</summary>

不同。`slow_handler` 在取消之后还要调用 `sigreturn`。备份仍是这次投递唯一的返回依据，待恢复完成才结束这次处理。

</details>

## 引用、版本与检查范围

- MIT 6.S081 课程团队，[2020 traps 官方题面](https://pdos.csail.mit.edu/6.S081/2020/labs/traps.html)，按课程官网 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名。本页为编者机制讲解，不是题目全解。
- MIT PDOS `git://g.csail.mit.edu/xv6-labs-2020`，`traps` 提交 `2455162885c4218ec4b1311ceff30b9c97717404`。以上路径和测试条件对应这棵起始树的 `Makefile`、`user/{call,bttest,alarmtest,printf,usertests}.c`、`usys.pl`、`kernel/{proc,trap,syscall,sysproc,printf,uart,exec}.c`、`proc.h`、`trampoline.S`、`grade-lab-traps`、`gradelib.py`，非课堂工作树。源码按 `LICENSE`（MIT，© 2006–2019 Frans Kaashoek、Robert Morris、Russ Cox / MIT）。
- Russ Cox、Frans Kaashoek、Robert Morris，[xv6 book rev1 第 4 章](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)（教材另有 MIT 许可）；见 [LEC 5 资料](#/c/mit-6.s081-2020/lec/lec05?v=materials)和 [LEC 6 资料](#/c/mit-6.s081-2020/lec/lec06?v=materials)。rev1 §4.2 的 `userret` 参数顺序与该分支不同，按 `trap.c` 与 `trampoline.S` 的 `userret(TRAPFRAME, satp)` 读。
- 图为编者自绘，地址与寄存器数值用于说明，不是反汇编或运行记录。未编译、运行 GDB、QEMU、评分或提交，亦不推测隐藏测试。
