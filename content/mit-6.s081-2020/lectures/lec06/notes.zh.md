---
source: MIT 6.S081 Fall 2020 Lecture 6；xv6 rev1 第 4 章指定范围；固定 2020 参考源码
video: Robert Morris · Isolation & System Call Entry/Exit · 87:30
status: 机制推导、状态不变量、版本校对和自测；课堂过程见中文译稿，教材正文见课程资料；未运行实验
---

# 第 6 讲 · 一条 ecall 怎样跨两张页表，又回到原程序？

**在 `0xde6` 执行 `ecall`，下一次查看映射，仍然只有 shell 的六页。是不是根本没进内核？**

课堂的这次 `write(2, "$ ", 2)` 打印提示符。只要能回答两件事，就能判读这个现场：谁有权执行下一条指令？谁负责把这条指令的地址翻译出来？回程再做一次预测：若直接用 `sret` 回到 `0xde6`，屏幕上会出现几个提示符？

先看 [18:00 封装和断点](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t1080)、[24:00 单步前后](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t1440)；地址属于这次课堂构建。下面的图按指令语义分步，调试器停下时有可能已经执行了入口的第一条交换。

读本讲前，应理解页表的映射与权限，以及 RISC-V 的参数寄存器、返回值和栈。忘记这些基础时，先回到[页表讲座](#/c/mit-6.s081-2020/lec/lec04?v=notes)和[调用约定讲座](#/c/mit-6.s081-2020/lec/lec05?v=notes)。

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

<form class="rag-reel" id="trap-crossing" tabindex="-1" aria-labelledby="trap-crossing-title">
<div class="rag-toolbar">
<strong id="trap-crossing-title">同一张用户页表，为什么能跑两种模式的指令？</strong>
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
<figure class="diagram" id="trap-crossing-full" title="全图 · 把这条折线读两遍"><img src="assets/diagrams/trap-crossing.svg" width="480" height="366" alt="先看执行权在哪两个斜坡改变，再看哪两个斜坡改写 satp。两次经过中间一行都不是在跑用户代码。" /></figure>
<p><strong>把这条折线读两遍</strong>先看执行权在哪两个斜坡改变，再看哪两个斜坡改写 satp。两次经过中间一行都不是在跑用户代码。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-crossing-1" title="1 / 5　在 0xde6 停下"><img src="assets/diagrams/trap-crossing-1.svg" width="480" height="366" alt="shell 正要写出提示符。此时 a7=16，a0=2，a2=2；用户表还负责解释这条指令。" /></figure>
<p><strong>在 0xde6 停下</strong>shell 正要写出提示符。此时 a7=16，a0=2，a2=2；用户表还负责解释这条指令。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-crossing-2" title="2 / 5　执行 ecall"><img src="assets/diagrams/trap-crossing-2.svg" width="480" height="366" alt="硬件记下 sepc=0xde6，转入 S 态，把控制交给 stvec 指定的高地址。页表、栈和用户寄存器没有一起换掉。" /></figure>
<p><strong>执行 ecall</strong>硬件记下 sepc=0xde6，转入 S 态，把控制交给 stvec 指定的高地址。页表、栈和用户寄存器没有一起换掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-crossing-3" title="3 / 5　走到 C 入口"><img src="assets/diagrams/trap-crossing-3.svg" width="480" height="366" alt="uservec 存好寄存器、装好内核现场并改写 satp。经过地址翻译同步，才跳到 usertrap。" /></figure>
<p><strong>走到 C 入口</strong>uservec 存好寄存器、装好内核现场并改写 satp。经过地址翻译同步，才跳到 usertrap。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-crossing-4" title="4 / 5　沿另一条路回去"><img src="assets/diagrams/trap-crossing-4.svg" width="480" height="366" alt="usertrapret 先跳进高处的 userret；汇编再改写 satp。这时用户表已经在用，CPU 却仍能读受保护的陷入帧。" /></figure>
<p><strong>沿另一条路回去</strong>usertrapret 先跳进高处的 userret；汇编再改写 satp。这时用户表已经在用，CPU 却仍能读受保护的陷入帧。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="trap-crossing-5" title="5 / 5　最后降权"><img src="assets/diagrams/trap-crossing-5.svg" width="480" height="366" alt="sret 根据 SPP 回 U 态，按 sepc 接着执行用户封装。普通 ret 再用 ra 回到 shell。" /></figure>
<p><strong>最后降权</strong>sret 根据 SPP 回 U 态，按 sepc 接着执行用户封装。普通 ret 再用 ra 回到 shell。</p>
</div>
</div>
</form>

## 1. 最容易混淆的两个开关

执行模式决定**有没有权限做某种操作**，页表决定**地址如何解释、映射是否存在**。二者独立变化。

拿 `0x3ffffff000` 试一试。它是这次 `stvec` 指向的跳板入口。用户页表列出了这个地址，但页表项没有 `U`；用户程序不能自己跳过去执行。硬件把模式和取指位置一起改掉后，S 态才能通过这条 `RX` 映射执行。用户请求的是服务，不是自行提交一条从哪里开始执行的内核指令。

因此，下面两个说法都不成立：

- “已经进入 supervisor，所以可以直接使用任意物理地址。”仍须遵守当前地址翻译。内核能方便地访问 RAM，是因为内核页表提供了直接映射。
- “当前用的是用户页表，所以正在运行用户代码。”`ecall` 后最初的 `uservec` 已是内核入口、S 态执行，只是暂时还用用户页表。

**判断一条指令是否能执行，至少同时问：它的虚拟地址在当前表里吗？权限允许当前模式取指吗？** 课堂的六项页表及反例见中文译稿 [21:00–33:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t1260)；教材机制见课程资料 §4.1–4.2。

## 2. 用依赖关系推导出 trampoline 与 trapframe

先不要背函数名，试着解决三个约束：

1. `ecall` 不替换 `satp` → 第一条内核指令必须能通过用户页表取到。
2. 某条入口指令会替换 `satp` → 它后面的指令必须也能通过内核页表取到。
3. 用户不能改入口指令 → 这个映射虽然存在于用户页表，却必须没有用户权限。

三个条件合起来，就得到 **trampoline：同一物理代码页，在两侧页表使用同一虚拟地址，以非用户权限映射**。只说“双方都有这段代码”还不够；若虚拟地址不同，改变 `satp` 并不会自动调整 `pc`。

<form class="rag-reel" id="trap-bridge" tabindex="-1" aria-labelledby="trap-bridge-title">
<div class="rag-toolbar">
<strong id="trap-bridge-title">两张表都能找到代码，为什么还可能在换表处停住？</strong>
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
<figure class="diagram" id="trap-bridge-full" title="全图 · 跟着取指地址走"><img src="assets/diagrams/trap-bridge.svg" width="480" height="376" alt="两条外侧路径把同一页内偏移送到同一物理代码页。图中 T 是跳板虚拟基址，δ 随指令位置改变。" /></figure>
<p><strong>跟着取指地址走</strong>两条外侧路径把同一页内偏移送到同一物理代码页。图中 T 是跳板虚拟基址，δ 随指令位置改变。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-bridge-1" title="1 / 4　旧根译出换表指令"><img src="assets/diagrams/trap-bridge-1.svg" width="480" height="376" alt="高处代码页可供 S 态取指，用户页表本身没有内核主体。此时需先把内核入口和新根编码取到寄存器。" /></figure>
<p><strong>旧根译出换表指令</strong>高处代码页可供 S 态取指，用户页表本身没有内核主体。此时需先把内核入口和新根编码取到寄存器。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-bridge-2" title="2 / 4　把地址交给新根"><img src="assets/diagrams/trap-bridge-2.svg" width="480" height="376" alt="写 satp 不是跳转。接下来的取指地址仍在 T 内；两份映射相容，切换和紧邻的 sfence.vma 才能连起来。" /></figure>
<p><strong>把地址交给新根</strong>写 satp 不是跳转。接下来的取指地址仍在 T 内；两份映射相容，切换和紧邻的 sfence.vma 才能连起来。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-bridge-3" title="3 / 4　跳出共同区域"><img src="assets/diagrams/trap-bridge-3.svg" width="480" height="376" alt="地址翻译同步后，jr t0 把 PC 改到 usertrap。接下来运行普通内核代码，使用新根中的映射。" /></figure>
<p><strong>跳出共同区域</strong>地址翻译同步后，jr t0 把 PC 改到 usertrap。接下来运行普通内核代码，使用新根中的映射。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-bridge-4" title="4 / 4　反例：把映射挪走"><img src="assets/diagrams/trap-bridge-4.svg" width="480" height="376" alt="即使另一个地址仍能找到原物理页，CPU 也不会自动去那里取指。切换不能依赖偶然留存的旧翻译。" /></figure>
<p><strong>反例：把映射挪走</strong>即使另一个地址仍能找到原物理页，CPU 也不会自动去那里取指。切换不能依赖偶然留存的旧翻译。</p>
</div>
</div>
</form>

用本版 `MAXVA = 1 << 38` 和 4096 字节的页再算一次：`T = 0x4000000000 − 0x1000 = 0x3ffffff000`，`F = T − 0x1000 = 0x3fffffe000`。`T` 在两表都指向同一物理代码页；`F` 只在用户表中按这个地址指向本进程的陷入帧。两者都不带 `U`，但前者可取指、不可写，后者可写、不可取指。

接着解决保存区问题：

1. 用户寄存器可能全被占用 → 覆盖任何可变寄存器之前，必须先保存它。
2. 保存到内存需要基址寄存器 → 必须先找出一个可用寄存器。
3. 用户 `sp` 不可信 → 不能靠向用户栈压入数据解开循环。

所以 xv6 提前安排 **trapframe：每进程独立的受保护数据页**，再让 `sscratch` 持有它的固定虚拟地址。一次 `a0 ↔ sscratch` 交换，既保存原 `a0`，又取得保存区基址，打破循环依赖。

<form class="rag-reel" id="trap-scratch" tabindex="-1" aria-labelledby="trap-scratch-title">
<div class="rag-toolbar">
<strong id="trap-scratch-title">如果用户连 sp 都设坏了，第一笔往哪儿存？</strong>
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
<figure class="diagram" id="trap-scratch-full" title="全图 · 先交换，再落到内存"><img src="assets/diagrams/trap-scratch.svg" width="480" height="383" alt="下排只画陷入帧的三个槽，偏移单位是字节。原 a0 绕经 sscratch，而不是把基址 F 写进自己的槽。" /></figure>
<p><strong>先交换，再落到内存</strong>下排只画陷入帧的三个槽，偏移单位是字节。原 a0 绕经 sscratch，而不是把基址 F 写进自己的槽。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-scratch-1" title="1 / 4　没有空寄存器"><img src="assets/diagrams/trap-scratch-1.svg" width="480" height="383" alt="假定用户传来 fd 2。F 在受保护的 CSR 里；随便覆盖 a0 或 t0 都可能丢失用户状态。" /></figure>
<p><strong>没有空寄存器</strong>假定用户传来 fd 2。F 在受保护的 CSR 里；随便覆盖 a0 或 t0 都可能丢失用户状态。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-scratch-2" title="2 / 4　一次 csrrw"><img src="assets/diagrams/trap-scratch-2.svg" width="480" height="383" alt="读旧 sscratch，同时写入旧 a0。现在指针已经可用，输入值 2 也没有丢。" /></figure>
<p><strong>一次 csrrw</strong>读旧 sscratch，同时写入旧 a0。现在指针已经可用，输入值 2 也没有丢。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-scratch-3" title="3 / 4　先保住临时寄存器"><img src="assets/diagrams/trap-scratch-3.svg" width="480" height="383" alt="在一串 sd 中，旧 sp 存到 F+48，旧 t0 存到 F+72。此后才能让 t0 暂存别的内容。" /></figure>
<p><strong>先保住临时寄存器</strong>在一串 sd 中，旧 sp 存到 F+48，旧 t0 存到 F+72。此后才能让 t0 暂存别的内容。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-scratch-4" title="4 / 4　再填暂时空下的槽"><img src="assets/diagrams/trap-scratch-4.svg" width="480" height="383" alt="csrr t0, sscratch 读出 2，sd t0, 112(a0) 写入 F+112。硬件没有替内核做这次存储。" /></figure>
<p><strong>再填暂时空下的槽</strong>csrr t0, sscratch 读出 2，sd t0, 112(a0) 写入 F+112。硬件没有替内核做这次存储。</p>
</div>
</div>
</form>

`proc.h` 的偏移还回答了“怎样开始用 C”：从 `F+8` 取内核栈顶给 `sp`，从 `F+32` 取 hartid 给 `tp`，从 `F+16` 取 `usertrap` 地址给 `t0`，从 `F+0` 取内核 `satp` 给 `t1`。**把栈顶数值放进寄存器，不等于栈页已经可访问。** 换表前若让函数序言向新栈写入，用户表并不提供那张内核栈映射。地址换好后则不再按 F 取数。

对照 [51:00 栈顶偏移](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3060)、[54:00 切表前最后两个 load](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3240) 和 [57:00 为什么下一条还能取到](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3420)。

| 对象 | 解决的问题 | 不应误认成 |
|---|---|---|
| trampoline | 切页表前后连续取指 | 每进程私有的一整份内核 |
| trapframe | 保存用户状态，并向入口提供内核环境信息 | 用户栈或函数调用栈帧 |
| 内核栈 | 让 C 函数调用、局部变量和内核执行有合法栈空间 | 硬件 `ecall` 自动提供的栈 |
| `sscratch` | 最早入口的一个安全寄存器交换支点 | 内存中的 trapframe 本身 |

完整推导与学生追问见中文译稿 [33:00–54:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t1980)；结构字段及映射见课程资料 §4.2。

## 3. 返回路径其实在维持一个循环不变量

进入用户态之前，必须已经满足：

- `stvec` 指向这次用户运行应使用的受控入口；
- 用户页表包含受保护的 trampoline 与本进程 trapframe；
- `sscratch` 留有 `TRAPFRAME` 地址；
- trapframe 的 `kernel_*` 字段足以恢复内核页表、内核栈、hartid 和 C 入口。

下次陷入消费这些准备；返回之前再把它们准备好。因此“返回函数”也能用于**第一次**启动用户程序：先构造一份合法的待恢复状态，再走同样的出口。它不要求历史上真的发生过一次用户调用。

同理，返回汇编不能过早恢复 `a0`。在还要从 trapframe 读取其他寄存器时，必须留住基址。把最终用户 `a0` 暂存 `sscratch`，最后再交换，既恢复返回值，又重建下一次入口所需的不变量。

<form class="rag-reel" id="trap-rearm" tabindex="-1" aria-labelledby="trap-rearm-title">
<div class="rag-toolbar">
<strong id="trap-rearm-title">如果最先恢复 a0，下一次 load 会把什么当成基址？</strong>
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
<figure class="diagram" id="trap-rearm-full" title="全图 · 沿两条数据线检查出口"><img src="assets/diagrams/trap-rearm.svg" width="480" height="388" alt="图中 F 是 TRAPFRAME。高地址只留在内核可用的 sscratch 中；用户应得到写入字节数 5。" /></figure>
<p><strong>沿两条数据线检查出口</strong>图中 F 是 TRAPFRAME。高地址只留在内核可用的 sscratch 中；用户应得到写入字节数 5。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-rearm-1" title="1 / 5　把最后两个参数用对"><img src="assets/diagrams/trap-rearm-1.svg" width="480" height="388" alt="从 C 进来时 a0 是 F、a1 是已编码的用户 satp。先换表并执行 sfence.vma，才能按 F 取数。" /></figure>
<p><strong>把最后两个参数用对</strong>从 C 进来时 a0 是 F、a1 是已编码的用户 satp。先换表并执行 sfence.vma，才能按 F 取数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-rearm-2" title="2 / 5　把返回值停在旁边"><img src="assets/diagrams/trap-rearm-2.svg" width="480" height="388" alt="从 F+112 读到 5，经 t0 放进 sscratch，保留 a0=F。若先令 a0=5，再取 120(a0) 就会读地址 125。" /></figure>
<p><strong>把返回值停在旁边</strong>从 F+112 读到 5，经 t0 放进 sscratch，保留 a0=F。若先令 a0=5，再取 120(a0) 就会读地址 125。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-rearm-3" title="3 / 5　恢复其他用户寄存器"><img src="assets/diagrams/trap-rearm-3.svg" width="480" height="388" alt="包括本来充当切表参数的 a1。后续所有偏移寻址仍然使用 F，原用户 t0 也能安全恢复。" /></figure>
<p><strong>恢复其他用户寄存器</strong>包括本来充当切表参数的 a1。后续所有偏移寻址仍然使用 F，原用户 t0 也能安全恢复。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-rearm-4" title="4 / 5　只剩 a0 没恢复"><img src="assets/diagrams/trap-rearm-4.svg" width="480" height="388" alt="csrrw 令 a0 取到 5，同时把 F 送回 sscratch。这样既能交付本次返回值，也能接住下次陷入。" /></figure>
<p><strong>只剩 a0 没恢复</strong>csrrw 令 a0 取到 5，同时把 F 送回 sscratch。这样既能交付本次返回值，也能接住下次陷入。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="trap-rearm-5" title="5 / 5　交回用户执行权"><img src="assets/diagrams/trap-rearm-5.svg" width="480" height="388" alt="sret 使用事先安排好的 sepc 和状态位。用户封装拿到 5，再从普通函数返回。" /></figure>
<p><strong>交回用户执行权</strong>sret 使用事先安排好的 sepc 和状态位。用户封装拿到 5，再从普通函数返回。</p>
</div>
</div>
</form>

第一次并不需要真的有一条旧 `ecall`。在参考树 `kernel/proc.c:117–128,212–226,527–542` 中，新上下文先指向 `forkret`，首个进程的用户 `epc=0`、`sp=PGSIZE`。调度到它后经 `usertrapret` 准备状态，出口的交换把 F 放进 `sscratch`。这也是为什么把内核 hartid 存到陷入帧的动作要在**将要返回**时做：线程可能已经换过运行它的 hart。

这个视角能解释为什么入口和出口互相依赖，而不必把“第一次 sscratch 从哪来”当成无限回溯。课堂问答见中文译稿 [42:00–48:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t2520)、[78:00–84:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4680)。

## 4. 用户状态不是一张永远不能改的照片

“透明恢复”不代表所有字段总是不变。系统调用明确约定了可观察结果：

| 状态 | 正常 write 返回时的处理 | 为什么 |
|---|---|---|
| 用户整数寄存器 | 保存后恢复，其中 `a0` 按接口更新 | 用户计算继续，且获得返回值 |
| `trapframe->a0` | 写入系统调用结果 | 最终恢复到真实 `a0`，符合返回约定 |
| `trapframe->epc` | 在 `ecall` 路径加 4 | 继续执行下一条，而非重复调用 |
| 硬件 `sepc` | 先复制到进程内存，返回前再写回 | 同一 CPU 后续陷入可能覆盖它 |

课堂例子里，输入 fd 是 2，输出字节数也是 2。**数值碰巧相同，不代表同一个含义未经改变。** 用这个例子调试时，应跟踪字段的写入位置，而不只比较数值。

<form class="rag-reel" id="trap-dispatch" tabindex="-1" aria-labelledby="trap-dispatch-title">
<div class="rag-toolbar">
<strong id="trap-dispatch-title">两个 2 怎么会掩盖一个返回值错误？</strong>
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
<figure class="diagram" id="trap-dispatch-full" title="全图 · 故意让结果不同"><img src="assets/diagrams/trap-dispatch.svg" width="480" height="368" alt="改用一笔成功写出 5 字节的假想调用。上排是内存中的保存槽，不是服务函数当前正在使用的寄存器。" /></figure>
<p><strong>故意让结果不同</strong>改用一笔成功写出 5 字节的假想调用。上排是内存中的保存槽，不是服务函数当前正在使用的寄存器。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-dispatch-1" title="1 / 4　记录原参数"><img src="assets/diagrams/trap-dispatch-1.svg" width="480" height="368" alt="入口保存 fd 2、缓冲区地址及长度 5。为了看清数据去向，图中略去 a1 的地址。" /></figure>
<p><strong>记录原参数</strong>入口保存 fd 2、缓冲区地址及长度 5。为了看清数据去向，图中略去 a1 的地址。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-dispatch-2" title="2 / 4　按号分派"><img src="assets/diagrams/trap-dispatch-2.svg" width="480" height="368" alt="检查调用号并从表中选出 sys_write。服务经参数函数读保存槽，不能指望用户 a0 还在硬件 a0 中。" /></figure>
<p><strong>按号分派</strong>检查调用号并从表中选出 sys_write。服务经参数函数读保存槽，不能指望用户 a0 还在硬件 a0 中。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-dispatch-3" title="3 / 4　取得服务结果"><img src="assets/diagrams/trap-dispatch-3.svg" width="480" height="368" alt="假定返回 5。它是本次写入的实际结果；若写失败，服务给出的可能是错误值。" /></figure>
<p><strong>取得服务结果</strong>假定返回 5。它是本次写入的实际结果；若写失败，服务给出的可能是错误值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trap-dispatch-4" title="4 / 4　把结果写回同一个槽"><img src="assets/diagrams/trap-dispatch-4.svg" width="480" height="368" alt="syscall 将结果赋给 trapframe 的 a0 字段。若只恢复旧 fd，示范中 2 与 2 相同，换成这里就露馅了。" /></figure>
<p><strong>把结果写回同一个槽</strong>syscall 将结果赋给 trapframe 的 a0 字段。若只恢复旧 fd，示范中 2 与 2 相同，换成这里就露馅了。</p>
</div>
</div>
</form>

跟踪的另一个字段是 PC。课堂保存的是 `sepc=0xde6`，`scause=8` 指明从 U 态执行了 `ecall`。`usertrap` 改的是进程保存的 `epc`，得到 `0xde6+4=0xdea`。到返回准备阶段才写回硬件 `sepc`。若省略加四，用户会反复提交调用而不能执行封装的 `ret`；若把 `ret` 和 `sret` 合并成一个动作，就解释不了为何还要恢复用户 `ra`。

不要把系统调用的 `epc += 4` 搬到所有异常上：后续缺页处理中，修好映射后常要重试原指令。相关机制见[第 8 讲](#/c/mit-6.s081-2020/lec/lec08?v=notes)。

## 5. 关中断保护的是“入口约定不一致”的窗口

进入内核后，`stvec` 还暂时指向用户入口；返回用户前，`stvec` 又会提前改回用户入口。在这两个短窗口里，**当前执行现场与入口所假定的现场暂时不匹配**。

若允许设备中断进入，就可能让 `uservec` 把内核寄存器当成用户状态保存，或使用不符合它约定的 `sscratch`。因此进入时由硬件关中断，内核准备好 `kernelvec` 和保存状态后再打开；退出时先关中断，再布置用户入口，最后用 `sret` 完成状态转换。

<form class="rag-reel" id="trap-windows" tabindex="-1" aria-labelledby="trap-windows-title">
<div class="rag-toolbar">
<strong id="trap-windows-title">在准备 sret 时来一个设备中断会怎样？</strong>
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
<figure class="diagram" id="trap-windows-full" title="全图 · 按 stvec 划出两个危险窗口"><img src="assets/diagrams/trap-windows.svg" width="480" height="374" alt="橙色两段都在执行内核代码，向量却针对用户现场。图中只讨论送往 S 态的可屏蔽设备中断。" /></figure>
<p><strong>按 stvec 划出两个危险窗口</strong>橙色两段都在执行内核代码，向量却针对用户现场。图中只讨论送往 S 态的可屏蔽设备中断。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trap-windows-1" title="1 / 3　刚进来"><img src="assets/diagrams/trap-windows-1.svg" width="480" height="374" alt="即使设备请求已经到达，硬件也已清掉 SIE。不能让嵌套中断拿内核的寄存器去覆盖当前进程的用户现场。" /></figure>
<p><strong>刚进来</strong>即使设备请求已经到达，硬件也已清掉 SIE。不能让嵌套中断拿内核的寄存器去覆盖当前进程的用户现场。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trap-windows-2" title="2 / 3　服务期间"><img src="assets/diagrams/trap-windows-2.svg" width="480" height="374" alt="在改好 stvec 并保存、处理好相关 CSR 后，系统调用路径可以开中断。此时 kernelvec 使用当前内核栈。" /></figure>
<p><strong>服务期间</strong>在改好 stvec 并保存、处理好相关 CSR 后，系统调用路径可以开中断。此时 kernelvec 使用当前内核栈。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trap-windows-3" title="3 / 3　准备出去"><img src="assets/diagrams/trap-windows-3.svg" width="480" height="374" alt="intr_off 先于写 stvec。此后即使向量已指向 uservec，也不能让普通设备中断在半切换的状态下进入。" /></figure>
<p><strong>准备出去</strong>intr_off 先于写 stvec。此后即使向量已指向 uservec，也不能让普通设备中断在半切换的状态下进入。</p>
</div>
</div>
</form>

同一 `write` 里若再遇定时器中断，就有两个不同的恢复点：外层是用户的 `0xdea`，内层是被中断的内核 PC。[§4.5 的两条内核栈](#/c/mit-6.s081-2020/lec/lec06?v=materials&section=trap-nested)逐步追踪为什么两者不会互相覆盖。

这不是“整个系统调用期间都必须关中断”。耗时服务期间允许处理中断，可以改善设备响应。也不是“关中断就能防止所有异常”：同步异常另有触发规则，所以入口自身仍须正确。

课尾讲者对 UIE 的回答保留为猜测；正确的返回位关系是 `SIE ← SPIE`，并非 `UIE ← SPIE`。细节与说明见中文译稿 [84:00–87:30](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t5040)、课程资料 §4.1，不从寄存器名字猜规则。

## 6. 阅读源码时先锁定版本和边界

最关键的版本陷阱是 **rev1 p.44 把 `userret` 的 a0/a1 参数顺序写反**。本课程固定参考源码与课堂均采用：

| 寄存器 | 进入 userret 时 | userret 最后返回时 |
|---|---|---|
| `a0` | `TRAPFRAME` | 系统调用返回值或待恢复用户值 |
| `a1` | 用户页表的 `satp` 编码 | 原用户 `a1` |
| `sscratch` | 将被设置为待恢复用户 `a0` | `TRAPFRAME`，留给下一次入口 |

PDF 原文、固定源码行号和修正依据只在课程资料 §4.2 展开。不要拿新版 `trampoline.S` 或不同实验分支的函数签名来解释这段录像。

对照 [§4.2 的两条消费者指令](#/c/mit-6.s081-2020/lec/lec06?v=materials&section=trap-abi)，再看 [75:00 返回前的页表选择](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4500) 与 [81:00 最后的 csrrw 和 sret](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4860)。

另外，入口安全不等于参数安全。`argaddr` 取出一个指针数值，并没有证明它可访问；`copyin`、`copyinstr` 等还必须按用户页表查找并检查映射。课堂只点到参数来自 trapframe，**用户指针的校验、内核陷入的完整处理、共享映射方案及章末习题**在课程资料 §4.4、§4.5、§4.7–4.8 中展开。

试着把 `a1` 换成一条跨页文件名的首地址。即便第一字节可读，最后的零字节也可能落在另一张没有用户权限的页。见 [§4.4 两轮 copyinstr 的分界](#/c/mit-6.s081-2020/lec/lec06?v=materials&section=trap-copyinstr)。

## 自测：能否从约束推出答案？

<details><summary>1. 若 trampoline 在两张表中指向同一物理页，但虚拟地址不同，可以直接切 satp 吗？</summary>

不能据此保证连续执行。`pc` 是虚拟地址，写 `satp` 不会同时重定位 `pc`；下一次取指必须在新表的同一个虚拟位置得到正确代码。

</details>

<details><summary>2. 用户故意把 sp 设成 0 再 ecall，为什么入口仍有可能正常工作？</summary>

早期汇编不用用户栈保存状态，而是用 `sscratch` 取得内核安排的 trapframe，再恢复可信的内核 `sp`。之后能否接受该系统调用及返回用户后如何运行，是另外的问题。

</details>

<details><summary>3. 为什么不能先跳进 usertrap，再让 C 函数保存用户寄存器？</summary>

函数序言及编译器生成的代码本身就可能改写尚未保存的寄存器，而且此时尚无可靠内核栈和完整内核映射。保存必须先于依赖这些资源的 C 执行。

</details>

<details><summary>4. sepc 已由硬件保存，为什么还要复制到 trapframe？</summary>

硬件寄存器属于当前 hart，不是每进程长期存储。后续嵌套陷入或其他进程的陷入可能覆盖它；放入进程自己的内存后，才能跨这些事件保存。

</details>

<details><summary>5. userret 为什么先切用户页表，再按 TRAPFRAME 地址读取保存值？</summary>

`TRAPFRAME` 是这份用户页表中的特定映射。固定内核页表没有在同一高地址专门映射它；普通内核通过 `p->trapframe` 的直接映射别名使用同一物理页。不能把两个地址混用。

</details>

<details><summary>6. 把保存的 a0 恢复为原来的 fd，能完成 write 返回吗？</summary>

不行。`write` 应返回实际写入字节数或错误，不是 fd。当前演示恰好两个值都是 2，错误实现可能被这个例子的数值巧合掩盖。

</details>

<details><summary>7. 系统调用必须切两次页表吗？</summary>

这是当前 xv6 映射设计的要求，不是所有操作系统的必然要求。其他系统可以用权限保护的共同映射省去切换；代价与权衡见课程资料 §4.7。

</details>

<details><summary>8. 用户 PC 与内核 PC 需要分别保留，是否还需要保存两份用户寄存器？</summary>

不需要再用用户陷入帧覆盖一次。用户现场仍在进程的 trapframe；在允许中断的内核阶段，kernelvec 另在被打断线程的内核栈上保留内核寄存器。两条返回链各自有不同的栈和 PC。

</details>

## 阅读与动手衔接

| 想解决的问题 | 中文译稿 | 课程资料 |
|---|---|---|
| 怎样开始执行第一条内核指令？ | [24:00–33:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t1440) | §4.1–4.2 |
| 没有空闲寄存器，怎样保存寄存器？ | [36:00–45:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t2160) | §4.2 |
| 第一次用户运行是谁启动的？ | [45:00–48:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t2700) | §4.2；第 2 章启动流程 |
| 切换页表为什么不丢失当前代码？ | [54:00–60:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3240)、[75:00–78:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4500) | §4.2 |
| 参数和返回值怎样穿过边界？ | [63:00–69:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3780)、[78:00–81:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4680) | §4.3–4.4 |
| 内核内部又发生陷入怎么办？ | [60:00–63:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3600)、[69:00–75:00](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t4140) | §4.5 |

[中文译稿](#/c/mit-6.s081-2020/lec/lec06?v=draft)保留课堂的单步演示和问答；[课程资料](#/c/mit-6.s081-2020/lec/lec06?v=materials)按教材小节系统阅读。进入 [Lab traps](#/c/mit-6.s081-2020/lab/traps?v=zh) 前，先能解释“用户返回地址存在哪里、哪些寄存器必须恢复、为什么返回值可单独改变”。实验要求与指导以实验页为准。

## 来源与边界

- **V6 / S6：** Robert Morris，[2020 官方本讲提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-internal.txt)及[本讲录像](https://youtu.be/T26UuauaxWA)，87:30。时间链接定位中文译稿的阅读窗口，不代表逐句核音。
- **B4：** Cox、Kaashoek、Morris，[xv6 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，第 4 章除 §4.6；全文翻译、教材许可和版本校注见课程资料。
- **C2020：** [上游提交 e23d53f](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，重点 `kernel/trampoline.S:16–末尾`、`trap.c:37–158`、`riscv.h:187,351`、`proc.h:44–80`、`syscall.c:133–145`。固定参考快照不等于已确认的录课工作树或实验分支。
- **R-S（编者校核）：** [RISC-V Supervisor 文档 20260120](https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html)，核对 `sstatus` 的 SIE/SPIE 规则，不冒充 2020 课堂指定资料。
- **编者提炼：** 依赖关系推导、循环不变量、对照表、自绘 SVG 与自测，是本页的学习组织；没有把它们归为讲者逐字发言。视频无已核实再许可，网页 CC 不套用于视频；教材 MIT 许可单独保留。
- 课程提纲归 MIT 课程团队，按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名。图中 fd 2 写 5 字节为编者对照例。未运行 xv6、GDB 或实验测试。
