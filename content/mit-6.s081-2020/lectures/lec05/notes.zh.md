---
source: MIT 6.S081 Fall 2020 LEC 5 字幕与关键帧；指定 Calling Convention 旧版摘录；2020 xv6 参考快照
video: RISC-V Calling Convention and Stack Frames · 75:08
license: 编者中文笔记与分步图；课件、规范和视频按各自来源署名。
status: 从调用现场推导寄存器保存、栈帧和参数传递；算例与课堂的地址分开，未重跑调试器。
---

# 第 5 讲 · 寄存器里已经有 30，为什么调用者还在等？

**`demo2` 请一个函数先求 1 到 5 的和，再把结果乘二。你单步看到了 15，又看到了 30；下一次却看到 60。** 如果加法和乘法都没错，先别动算式。停在第二条 `ret` 上，问问 `ra` 还记得谁在等答案。

这是从 [54:00 课堂的错误返回路径](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3240)推出的预测，60 是按损坏版指令继续走一轮的结果，不是终端输出。先把内层函数单独算一遍，再把它放回两层调用中。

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

<form class="rag-reel" id="counter-registers" tabindex="-1" aria-labelledby="counter-registers-title">
<div class="rag-toolbar">
<strong id="counter-registers-title">同一个 a0，何时不再是输入的 5？</strong>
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
<figure class="diagram" id="counter-registers-full" title="全图 · 用加数的位置追踪两个寄存器"><img src="assets/diagrams/counter-registers.svg" width="480" height="360" alt="上排是还没处理的数，下排是已经计入的数；并不表示这些数存在数组里。机器实际只需计数和累加两个值。" /></figure>
<p><strong>用加数的位置追踪两个寄存器</strong>上排是还没处理的数，下排是已经计入的数；并不表示这些数存在数组里。机器实际只需计数和累加两个值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="counter-registers-1" title="1 / 5　初始化"><img src="assets/diagrams/counter-registers-1.svg" width="480" height="360" alt="先把 a0 的 5 复制给 t0，再将 a0 置零。顺序交换会丢掉输入；此时还没有做第一次加法。" /></figure>
<p><strong>初始化</strong>先把 a0 的 5 复制给 t0，再将 a0 置零。顺序交换会丢掉输入；此时还没有做第一次加法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="counter-registers-2" title="2 / 5　加，再减"><img src="assets/diagrams/counter-registers-2.svg" width="480" height="360" alt="先将 t0 加入 a0，再把 t0 从 5 减成 4。结果和输入恰好都是 5，但它们现在承担的角色不同。" /></figure>
<p><strong>加，再减</strong>先将 t0 加入 a0，再把 t0 从 5 减成 4。结果和输入恰好都是 5，但它们现在承担的角色不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="counter-registers-3" title="3 / 5　非零就跳回"><img src="assets/diagrams/counter-registers-3.svg" width="480" height="360" alt="第二轮把 4 加进结果，a0 变成 9，t0 变成 3。循环分支测试的是递减后的 t0。" /></figure>
<p><strong>非零就跳回</strong>第二轮把 4 加进结果，a0 变成 9，t0 变成 3。循环分支测试的是递减后的 t0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="counter-registers-4" title="4 / 5　连看两轮"><img src="assets/diagrams/counter-registers-4.svg" width="480" height="360" alt="第三、四轮后总和分别为 12 和 14，t0 依次为 2 和 1。还没处理的只有最后一个 1。" /></figure>
<p><strong>连看两轮</strong>第三、四轮后总和分别为 12 和 14，t0 依次为 2 和 1。还没处理的只有最后一个 1。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="counter-registers-5" title="5 / 5　算完并返回"><img src="assets/diagrams/counter-registers-5.svg" width="480" height="360" alt="最后一轮把 1 加进 a0，t0 减为 0。分支不再跳转，ret 利用 ra 回到调用者，结果 15 留在 a0。" /></figure>
<p><strong>算完并返回</strong>最后一轮把 1 加进 a0，t0 减为 0。分支不再跳转，ret 利用 ra 回到调用者，结果 15 留在 a0。</p>
</div>
</div>
</form>

[21:00 手写 sum_to](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t1260) 中，`mv t0,a0` 后紧接 `li a0,0`，循环体是 `add → addi -1 → bnez`。每轮开始时，**`a0` 加上从 1 到 `t0` 的和仍是 15**。前者增加旧 `t0`，后者恰好减掉它。这个不变量解释了正数输入的计算，不证明任意整数都适用。

<details><summary>把输入改为 0，第一轮就会直接返回 0 吗？</summary>

不会。这段手写汇编先执行循环体再检查。第一次递减把 t0 从 0 变成寄存器位宽下的全 1，分支仍会跳回去。不能把它当作预先检查条件的 C 循环。

</details>

## 1. 哪些是机器做的，哪些是程序员约好的？

| 层次 | 决定什么 | 不能由它直接推断什么 |
|---|---|---|
| ISA | 指令对寄存器、内存和 pc 做什么 | 某个 C 参数必须放在 a0 |
| ABI / 调用约定 | 参数、返回值、寄存器保存、栈对齐 | 每个函数必须产生完全相同的序言 |
| 编译器及选项 | 怎样实现计算，哪些值放寄存器，是否保留帧指针 | 源变量始终有一个可直接打印的固定地址 |

例如，RV64 的整数寄存器宽度是 64 位；通常的基础指令编码是 32 位，压缩指令可以是 16 位；C 的 `int` 还是 32 位。这三个数字描述不同对象。对读 [36:00 压缩指令与寄存器](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2160) 和[指定阅读的整数扩展反例](#/c/mit-6.s081-2020/lec/lec05?v=materials&section=unsigned-register)。

同样，“CPU 能执行一次跳转”不等于“CPU 知道当前 C 函数的栈帧结构”。序言和尾声是编译器或汇编作者写出的指令，不是寄存器被命名为 `sp`、`fp` 后自动发生的动作。

### 先认清你正在对照哪份程序

[06:00 C 到指令](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t0360)、[12:00 如何查 ISA](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t0720)、[18:00 兼容性讨论](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t1080)之间有一个容易漏掉的分工。`.text` 选择代码段，`.global` 让符号可供链接，C 声明让编译器知道怎样调用；三者都不会自动生成手写函数的栈帧。RV64 和 x86 能实现同一种 C 运算，不意味着同一份机器码或寄存器约定能互用。

按 2020 快照的 `Makefile:59,78–79`，`-O`、`-ggdb`、`-fno-omit-frame-pointer` 可以同时出现，`objdump -S` 则生成 `kernel.asm`。先核对**当前构建的 PC 和函数标签**，别把第一次搜到的调用目标当成当前执行的函数体。课堂 `sum_to` 是放在内核里的演示代码，用户程序只负责触发；手写汇编没有对应 C 行号很正常。看 [24:00 在 kernel.asm 中找地址](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t1440)、[27:00 寄存器单步](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t1620)、[30:00 没有 C 行号](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t1800)。

## 2. 保存义务来自值的生命期

用一个比背表更容易应用的问题判断：**调用返回之后，我还需要调用之前的哪个值？**

- 值在 `t0`、`a0` 等 caller-saved 寄存器中：调用者要安排保护，不能要求对方保留。
- 值在 `s1` 等 callee-saved 寄存器中：被调函数若改动它，就必须恢复。
- 不再需要的临时值：无需为了“保存寄存器”而机械存一遍。

同一个函数既是上层的 callee，也可能是下层的 caller。假设 `B` 为循环累计值选择 `s1`：B 调用 C 时，可以依赖 C 恢复 `s1`；但 B 进入时若覆盖了 A 原有的 `s1`，B 自己仍须在回 A 前恢复它。**寄存器被保存，并不表示当前函数可以免费占用它。**

<form class="rag-reel" id="live-saved" tabindex="-1" aria-labelledby="live-saved-title">
<div class="rag-toolbar">
<strong id="live-saved-title">s1 是“被调者保存”，为什么 B 和 C 都得存一次？</strong>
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
<figure class="diagram" id="live-saved-full" title="全图 · 一个物理寄存器，两笔恢复义务"><img src="assets/diagrams/live-saved.svg" width="480" height="360" alt="实心块表示此刻的寄存器，保存槽在各自的栈帧中。B 向 A 承诺保住 41，C 向 B 承诺保住 12。" /></figure>
<p><strong>一个物理寄存器，两笔恢复义务</strong>实心块表示此刻的寄存器，保存槽在各自的栈帧中。B 向 A 承诺保住 41，C 向 B 承诺保住 12。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="live-saved-1" title="1 / 5　A 的旧值仍有用"><img src="assets/diagrams/live-saved-1.svg" width="480" height="360" alt="A 让 s1 保存 41，调用 B。只要 B 按约定返回，A 就有权继续使用 41。" /></figure>
<p><strong>A 的旧值仍有用</strong>A 让 s1 保存 41，调用 B。只要 B 按约定返回，A 就有权继续使用 41。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="live-saved-2" title="2 / 5　B 是第一层被调者"><img src="assets/diagrams/live-saved-2.svg" width="480" height="360" alt="B 想用 s1 保存自己的 12，因此在覆盖前把 41 留在自己的槽内。此后它又是 C 的调用者。" /></figure>
<p><strong>B 是第一层被调者</strong>B 想用 s1 保存自己的 12，因此在覆盖前把 41 留在自己的槽内。此后它又是 C 的调用者。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="live-saved-3" title="3 / 5　C 看不到更早的义务"><img src="assets/diagrams/live-saved-3.svg" width="480" height="360" alt="C 收到的 s1 已是 12。要把它改成 9，就先保存 12；它不需要知道 41 曾经存在。" /></figure>
<p><strong>C 看不到更早的义务</strong>C 收到的 s1 已是 12。要把它改成 9，就先保存 12；它不需要知道 41 曾经存在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="live-saved-4" title="4 / 5　C 先归还"><img src="assets/diagrams/live-saved-4.svg" width="480" height="360" alt="C 恢复 12，释放自己的槽，返回 B。此时 41 还在 B 的栈里；若直接恢复 41，反而破坏了 B 的值。" /></figure>
<p><strong>C 先归还</strong>C 恢复 12，释放自己的槽，返回 B。此时 41 还在 B 的栈里；若直接恢复 41，反而破坏了 B 的值。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="live-saved-5" title="5 / 5　B 再归还"><img src="assets/diagrams/live-saved-5.svg" width="480" height="360" alt="B 完成剩余工作后恢复 41，释放自己的槽并返回。两个函数都用了 s1，调用者看到的仍与各自调用前一致。" /></figure>
<p><strong>B 再归还</strong>B 完成剩余工作后恢复 41，释放自己的槽并返回。两个函数都用了 s1，调用者看到的仍与各自调用前一致。</p>
</div>
</div>
</form>

换成 `t0` 就不同了。假设 B 把 12 放在 `t0`，调用刚看过的 `sum_to(5)`，那段代码会把 `t0` 用作倒计时并最终留成 0。C 没有违约；若返回后还要用 12，B 就得在调用前换地方存好它。反过来，若 B 已用完它，连这一步也不需要。

课堂先用 `ra` 解释该契约，后来 GDB 演示又看到编译器使用保存寄存器；对照 [39:00 保存义务](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2340)、[42:00 第二个返回寄存器](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2520)、[66:00 优化后的变量](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3960) 与[指定阅读 §4 的寄存器表](#/c/mit-6.s081-2020/lec/lec05?v=materials)。

## 3. 不保存 ra，为什么会“返回到自己”？

<form class="rag-reel" id="return-loop" tabindex="-1" aria-labelledby="return-loop-title">
<div class="rag-toolbar">
<strong id="return-loop-title">15 已经算对了，为什么调用者永远拿不到 30？</strong>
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
<figure class="diagram" id="return-loop-full" title="全图 · 比较两条返回边"><img src="assets/diagrams/return-loop.svg" width="480" height="360" alt="A 是 demo2 的调用后续点，B 是外层调用 sum_to 后的续点。红色回路是不保存旧 ra 的路径，向上回 A 是恢复后的路径。" /></figure>
<p><strong>比较两条返回边</strong>A 是 demo2 的调用后续点，B 是外层调用 sum_to 后的续点。红色回路是不保存旧 ra 的路径，向上回 A 是恢复后的路径。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="return-loop-1" title="1 / 5　进入 sum_then_double"><img src="assets/diagrams/return-loop-1.svg" width="480" height="360" alt="demo2 的调用把 A 放入 ra。外层需要在调用 sum_to 后继续乘二，因此原来的 A 要活过这次调用。" /></figure>
<p><strong>进入 sum_then_double</strong>demo2 的调用把 A 放入 ra。外层需要在调用 sum_to 后继续乘二，因此原来的 A 要活过这次调用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="return-loop-2" title="2 / 5　调用覆盖了 ra"><img src="assets/diagrams/return-loop-2.svg" width="480" height="360" alt="删掉保存逻辑后，内部调用把 ra 改成 B。这个地址本身完全合法，问题是再也找不到 A。" /></figure>
<p><strong>调用覆盖了 ra</strong>删掉保存逻辑后，内部调用把 ra 改成 B。这个地址本身完全合法，问题是再也找不到 A。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="return-loop-3" title="3 / 5　第一层返回仍然正确"><img src="assets/diagrams/return-loop-3.svg" width="480" height="360" alt="sum_to 在 a0 里给出 15；它的 ret 恰好要去 B，乘二得 30。到这里还看不出算术错误。" /></figure>
<p><strong>第一层返回仍然正确</strong>sum_to 在 a0 里给出 15；它的 ret 恰好要去 B，乘二得 30。到这里还看不出算术错误。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="return-loop-4" title="4 / 5　第二层返回走错"><img src="assets/diagrams/return-loop-4.svg" width="480" height="360" alt="外层执行 ret 时 ra 仍是 B。于是控制又落回乘二处，再乘一次得到 60；调用者却没有收到一次正常返回。" /></figure>
<p><strong>第二层返回走错</strong>外层执行 ret 时 ra 仍是 B。于是控制又落回乘二处，再乘一次得到 60；调用者却没有收到一次正常返回。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="return-loop-5" title="5 / 5　从头保留 A 再比较"><img src="assets/diagrams/return-loop-5.svg" width="480" height="360" alt="若外层在内部调用前存好 A，等拿到 15、乘二后再恢复 A，就能把 30 带回 demo2。此图用字母而非跨构建复用地址。" /></figure>
<p><strong>从头保留 A 再比较</strong>若外层在内部调用前存好 A，等拿到 15、乘二后再恢复 A，就能把 30 带回 demo2。此图用字母而非跨构建复用地址。</p>
</div>
</div>
</form>

取三层调用 `A → B → C`，只给返回位置起两个名字：

1. A 调 B 后要继续的位置叫 $R_A$。进入 B 时，`ra=R_A`。
2. B 调 C 后要继续的位置叫 $R_B$。执行这一调用后，`ra=R_B`。
3. C 的 `ret` 使用 $R_B$，正确回到 B。
4. 如果 B 没有保留并恢复 $R_A$，B 的 `ret` 仍使用 $R_B$，于是又进入 B 自己后半段。

所以错误不是 `ret` 的指令语义坏了；它准确地使用了错误层次的状态。修复的必要条件是：在覆盖 `ra` 之前保留 $R_A$，在返回 A 之前恢复它。栈为嵌套调用提供自然的保存位置。

### 用两条指令的语义给这条回路定性

此处普通的 32 位 `jal ra,target` 把下一指令地址写入 `ra`，然后改 PC。`ret` 是 `jalr x0,0(ra)` 的伪指令：目标取 `ra` 加零并清最低位，链接结果写入永远为零的 `x0`，所以不会顺手把 `ra` 换回更早的值。不要把所有 `call` 都当成一条固定长度的 `jal`：伪指令可以展开，链接器也能改写指令序列。

[51:00 课堂先展示保存版](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3060)中，外层把 `sp` 减 16，`sd ra,0(sp)` 后才调用；尾声从同一槽取回 `ra`，还原 `sp`。[54:00 原片 54:40 所在窗口](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3240)中，删改重编译后的 `ra` 显示为 `0x800065f4 <sum_then_double+4>`。它就是图中的 B。**不能拿损坏版的 `+4` 去推保存版的栈槽，两个二进制的指令位置已经不同。**

还有一种例外：如果 B 无须在 C 返回后再做任何工作，编译器可能直接尾跳转给 C，沿用 A 的返回地址。这里仍需乘二，所以不能用“这是尾调用”解释错误。

**叶函数的边界：** 没有下层调用，通常无需为调用再保存 `ra`；但仍可能因局部存储、寄存器分配而需要栈帧，也仍须履行 callee-saved 义务。不能从“leaf”推出“可以任意修改所有寄存器”。

## 4. 从 sp 与 fp 推出一条可回溯的链

`sp` 管当前分配到了哪里；`fp` 给当前帧一个方便定位的基准。对保留标准帧记录的 RV64 函数，常见关系是：

$$
\text{saved return address}=\mathrm{memory}[fp-8],\qquad
\text{previous fp}=\mathrm{memory}[fp-16].
$$

<form class="rag-reel" id="frame-chain" tabindex="-1" aria-labelledby="frame-chain-title">
<div class="rag-toolbar">
<strong id="frame-chain-title">当前 sp 加 16，能找到上一帧吗？</strong>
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
<figure class="diagram" id="frame-chain-full" title="全图 · 按帧记录走，不按固定步长猜"><img src="assets/diagrams/frame-chain.svg" width="480" height="360" alt="假设 B、C 都建立常见的 RV64 帧记录。图中的 fp 指各自入栈时的 sp，最下面的是 C 当前的 sp。地址和帧大小均为自拟。" /></figure>
<p><strong>按帧记录走，不按固定步长猜</strong>假设 B、C 都建立常见的 RV64 帧记录。图中的 fp 指各自入栈时的 sp，最下面的是 C 当前的 sp。地址和帧大小均为自拟。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="frame-chain-1" title="1 / 4　先进入 B"><img src="assets/diagrams/frame-chain-1.svg" width="480" height="360" alt="B 的入口 sp 为 0x9000。预留 32 字节后，sp 到 0x8fe0，fp 留在 0x9000。" /></figure>
<p><strong>先进入 B</strong>B 的入口 sp 为 0x9000。预留 32 字节后，sp 到 0x8fe0，fp 留在 0x9000。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="frame-chain-2" title="2 / 4　再进入 C"><img src="assets/diagrams/frame-chain-2.svg" width="480" height="360" alt="C 的入口 sp 就是 0x8fe0。减去 48 字节得到 0x8fb0，旧 fp 与返回地址占据这帧最高的两个八字节槽。" /></figure>
<p><strong>再进入 C</strong>C 的入口 sp 就是 0x8fe0。减去 48 字节得到 0x8fb0，旧 fp 与返回地址占据这帧最高的两个八字节槽。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="frame-chain-3" title="3 / 4　第一问：回到哪条指令"><img src="assets/diagrams/frame-chain-3.svg" width="480" height="360" alt="从 C 的 fp 减 8 得到槽位地址 0x8fd8。读取这个槽的内容才得到返回到 B 的代码地址。" /></figure>
<p><strong>第一问：回到哪条指令</strong>从 C 的 fp 减 8 得到槽位地址 0x8fd8。读取这个槽的内容才得到返回到 B 的代码地址。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="frame-chain-4" title="4 / 4　第二问：上一帧从哪里量"><img src="assets/diagrams/frame-chain-4.svg" width="480" height="360" alt="从 C 的 fp 减 16 得到 0x8fd0。里面保存的 0x9000 才是 B 的 fp，下一轮从它重新计算两个偏移。" /></figure>
<p><strong>第二问：上一帧从哪里量</strong>从 C 的 fp 减 16 得到 0x8fd0。里面保存的 0x9000 才是 B 的 fp，下一轮从它重新计算两个偏移。</p>
</div>
</div>
</form>

在例子中，C 的序言若一次预留 48 字节，则 `fp = sp + 48`。按上面的式子，保存的返回地址在 `40(sp)`，旧 fp 在 `32(sp)`。把这两个数代入 `0x8fb0` 会分别回到 `0x8fd8` 和 `0x8fd0`。**先算槽地址，再读取槽内容。** 若把槽地址本身当作旧 fp，下一次读到的只会是本帧里别的东西。

图中没有假定各帧大小相同。沿保存的旧 fp 找上一帧，才是“链”的意义；简单地给当前 sp 加一个固定常量，并不能一般性地得到上一帧。

由此可以推导回溯的思路：以当前 fp 为起点，读取返回位置，再沿旧 fp 前进。实现时还需要知道有效栈范围以及何时停止；不能无限解引用内存。当前页只建立机制，具体实验要求以 traps 实验为准。

这些偏移属于**特定帧记录布局**，不是每条 `call` 的硬件副作用。手写汇编可以不建这条链，叶函数可能省帧，trap 边界也不是普通函数调用。GDB 还能利用调试信息，因此它的回溯能力比简单地追 fp 更强。

另一个常见混淆是空间与对齐：RV64 的 `ra` 占 8 字节，但调用约定要求 `sp` 按 16 字节对齐。所以“只存 ra”并不能推出“只减 8 就行”。对照 [45:00 为什么需要栈](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2700)、[48:00 序言与尾声](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2880)、[57:00 16 字节与 info frame](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3420) 和[指定阅读 §4.1](#/c/mit-6.s081-2020/lec/lec05?v=materials)。上节手写外层把 `ra` 存在 `0(sp)`，却没有建立这里的双槽记录，正是不能机械索引的例子。

## 5. 调试时先明确自己在问什么

| 想回答的问题 | 优先观察 | 课堂定位 |
|---|---|---|
| 现在执行哪条机器指令？ | `pc`、`layout asm`、构建对应的 `kernel.asm` | 24:00–30:00 |
| 这条调用覆盖了什么？ | `si` 前后的 `ra`、参数与临时寄存器 | 54:00–57:00 |
| 我从哪个函数来到这里？ | `bt`、`info frame`、`frame N` | 57:00–63:00 |
| 指针到底指向什么？ | 先看类型，再用 `p`、解引用与数组长度 | 60:00–66:00 |
| 哪次变化引发错误？ | watchpoint；表达式必须还能求值 | 66:00–69:00 |
| 只在某次迭代停下？ | 在变量可见的位置设置条件断点 | 66:00–72:00 |
| 类型化打印与内存数值为何不同？ | 检查 `x` 的格式、单元宽度和地址偏移 | 69:00–72:00 |

### 两个课堂失败值得记住

打开 [66:00 监视点与条件断点](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3960) 和 [69:00 Person 的类型化打印](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t4140)，先分清自己观察的是源变量、寄存器，还是内存。

**监视点被删除。** 原片里 `watch sum` 并没有一直工作；GDB 因值被优化、表达式不能求值而删除它。`optimized out` 表示当前调试信息无法按这个变量名提供值，不表示计算结果必定不存在。

**两个 int 却读出负数。** 结构体类型化打印正确显示字段，但讲者使用 `x/d` 时未明确读取单元大小，画面中得到的是不同数值。调试器显示格式也是实验条件的一部分。要检查两个 4 字节整数，明确单元宽度比凭上一条命令的默认状态更可靠。真实输入输出见中文译稿对应截图。

<form class="rag-reel" id="person-bytes" tabindex="-1" aria-labelledby="person-bytes-title">
<div class="rag-toolbar">
<strong id="person-bytes-title">GDB 先说 1215，后来又出现 −65，内存被改了吗？</strong>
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
<figure class="diagram" id="person-bytes-full" title="全图 · 同一个起点，两种读取宽度"><img src="assets/diagrams/person-bytes.svg" width="480" height="360" alt="上面是按课堂字段值推导的小端字节，不是原片的内存转储。红色只看首字节；蓝绿括号一次各看四字节。" /></figure>
<p><strong>同一个起点，两种读取宽度</strong>上面是按课堂字段值推导的小端字节，不是原片的内存转储。红色只看首字节；蓝绿括号一次各看四字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="person-bytes-1" title="1 / 4　用已知字段还原字节"><img src="assets/diagrams/person-bytes-1.svg" width="480" height="360" alt="1215 是十六进制 0x04bf，22 是 0x16。假定两个 int 连续且各占 4 字节，低有效字节在低地址。" /></figure>
<p><strong>用已知字段还原字节</strong>1215 是十六进制 0x04bf，22 是 0x16。假定两个 int 连续且各占 4 字节，低有效字节在低地址。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="person-bytes-2" title="2 / 4　试一个可解释负数的假设"><img src="assets/diagrams/person-bytes-2.svg" width="480" height="360" alt="若只读一个有符号字节，0xbf 表示 −65。这说明出现负数不必然意味着字段被写坏，不能证明当时的默认宽度。" /></figure>
<p><strong>试一个可解释负数的假设</strong>若只读一个有符号字节，0xbf 表示 −65。这说明出现负数不必然意味着字段被写坏，不能证明当时的默认宽度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="person-bytes-3" title="3 / 4　把单元改为四字节"><img src="assets/diagrams/person-bytes-3.svg" width="480" height="360" alt="把前四字节 bf、04、00、00 按小端合回去，得到 4 × 256 + 191 = 1215。" /></figure>
<p><strong>把单元改为四字节</strong>把前四字节 bf、04、00、00 按小端合回去，得到 4 × 256 + 191 = 1215。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="person-bytes-4" title="4 / 4　再向前四字节"><img src="assets/diagrams/person-bytes-4.svg" width="480" height="360" alt="第二个 int 从偏移 4 开始，读出 22。若直接加 8，已经跳到这两个字段之后。" /></figure>
<p><strong>再向前四字节</strong>第二个 int 从偏移 4 开始，读出 22。若直接加 8，已经跳到这两个字段之后。</p>
</div>
</div>
</form>

如果能在自己的同类例子里停在 `p` 仍然可见的帧上，可以分别用 `p *p`、`x/8xb p`、`x/2wd p`。它们依次询问类型化对象、八个十六进制字节、两个十进制四字节单元。要先确认字段实际布局；若字段之间有填充，不能机械地从 `+4` 取第二项。`p + 1` 在 C 表达式里又会按整个结构体的大小移动，和把原始地址数值加 1 不同。

监视点则要先检查表达式是否仍有可跟踪的位置。`frame N` 只改变调试器选中的帧。条件断点要在能解释条件中变量的地方设置；课堂 `b sum_to if i==5` 是当时的命令记录，不保证被调函数总能看到调用者的局部变量。

## 6. argv 不是字符串本体

<form class="rag-reel" id="pointer-stride" tabindex="-1" aria-labelledby="pointer-stride-title">
<div class="rag-toolbar">
<strong id="pointer-stride-title">同一个下标运算，为什么一次走 8 字节、一次只走 1 字节？</strong>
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
<figure class="diagram" id="pointer-stride-full" title="全图 · 看清槽地址、槽内容和字符"><img src="assets/diagrams/pointer-stride.svg" width="480" height="360" alt="为便于计算，图把课堂的三个单词放在自拟地址。上排是指针数组，下排是字符串，尾格 0 代表终止零字节。" /></figure>
<p><strong>看清槽地址、槽内容和字符</strong>为便于计算，图把课堂的三个单词放在自拟地址。上排是指针数组，下排是字符串，尾格 0 代表终止零字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pointer-stride-1" title="1 / 4　先定位指针数组"><img src="assets/diagrams/pointer-stride-1.svg" width="480" height="360" alt="argv 指向第一个 char 指针所在的槽。RV64 上每个槽占 8 字节，图中的三个槽在内存中连续。" /></figure>
<p><strong>先定位指针数组</strong>argv 指向第一个 char 指针所在的槽。RV64 上每个槽占 8 字节，图中的三个槽在内存中连续。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pointer-stride-2" title="2 / 4　选下标 1"><img src="assets/diagrams/pointer-stride-2.svg" width="480" height="360" alt="argv + 1 仍然是指向指针的指针，落在 0x7008。现在还没有从第二个槽里读出字符串地址。" /></figure>
<p><strong>选下标 1</strong>argv + 1 仍然是指向指针的指针，落在 0x7008。现在还没有从第二个槽里读出字符串地址。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pointer-stride-3" title="3 / 4　先解引用一次"><img src="assets/diagrams/pointer-stride-3.svg" width="480" height="360" alt="读取 0x7008 处的 8 字节，得到 0x8040。它是字符串 bar 的起点；相邻字符串不需要和指针槽一样等距。" /></figure>
<p><strong>先解引用一次</strong>读取 0x7008 处的 8 字节，得到 0x8040。它是字符串 bar 的起点；相邻字符串不需要和指针槽一样等距。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pointer-stride-4" title="4 / 4　再以字符为单位移动"><img src="assets/diagrams/pointer-stride-4.svg" width="480" height="360" alt="argv[1] 的类型是 char 指针。再加 2，只向前移两个字节，在 0x8042 取到 r。" /></figure>
<p><strong>再以字符为单位移动</strong>argv[1] 的类型是 char 指针。再加 2，只向前移两个字节，在 0x8042 取到 r。</p>
</div>
</div>
</form>

`char **argv` 涉及至少两层：

1. `argv` 指向一组指针存放的位置。
2. `argv[i]` 取得其中一个字符串地址。
3. `argv[i][j]` 才是字符串中的一个字符。

因此 `argv` 与 `argv[0]` 不同并不奇怪。课堂里数组在栈上，字符串字面量在内核映像区域；两组地址的外观就很不同。查看 `p *argv@argc` 时，打印的是连续的指针数组元素，再由 GDB 按类型显示它们指向的字符串。

如果地址后缀是 `38`、`40`、`48`，先确认数字进制：十六进制下相邻差都是 8。即便字符串本身只有三字节可见字符，也不能要求不同字符串对象地址恰好相差三；还存在终止符与布局因素。对照 [60:00 选择帧与参数](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3600) 和 [63:00 十六进制问答](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3780)。课堂实值 `argv=0x3fffff9f68`，第 0 槽内容为 `0x80008a38`；第 1 槽**自身**在 `0x3fffff9f70`，而不是 `0x80008a40`。图中换了短地址，计算规则不变。

这次 `demo4` 用数组长度算出 `argc=3`，不能越过三个指针就假定存在空哨兵。要看真正 `exec` 构造的、带有末尾空指针的用户数组，可对照[第 4 讲的栈顶复算](#/c/mit-6.s081-2020/lec/lec04?v=materials&section=image-stack)。

## 自测

<details><summary>B 调用 C，B 的局部计数放在 t0；C 返回后计数变了。C 一定违反约定吗？</summary>

不一定。t0 是 caller-saved，B 如果还需要旧值就必须保护它。先查 B 是否跨调用错误地依赖 t0，而不是先指责 C。

</details>

<details><summary>B 使用 s2 保存状态，且下层函数都保留 s2。B 还需要保存进入时的 s2 吗？</summary>

需要，只要 B 改了它。B 对自己的调用者也有 callee-saved 义务。下层函数守约只能保护 B 当前的值，不能替 B 找回更早覆盖掉的值。

</details>

<details><summary>ra 已经有一个合法代码地址，为什么 ret 仍然可能导致无限循环？</summary>

地址合法不代表调用层次正确。它可能是 B 调 C 后的返回点，而不是 A 调 B 后的返回点。课堂损坏版正是这样。

</details>

<details><summary>frame 3 是否让程序回到三次调用以前？</summary>

不是。它切换 GDB 查看和解释的帧上下文，不会逆向执行程序。

</details>

<details><summary>只知道 sp，能否一直按 16 字节往高地址走来做 backtrace？</summary>

不能。16 字节是对齐要求，不是每个栈帧的固定大小。需要实际帧记录、调试信息或其他明确的展开规则。

</details>

<details><summary>在 C 里读到 0x8fd0，是否可直接在反汇编窗口把它当成返回点？</summary>

不行。图中这是保存旧 fp 的栈槽地址。要找返回到 B 的代码位置，应读取 `0x8fd8` 处保存的内容。还要先确认序言已完成，且这份构建确实采用了图中的记录布局。

</details>

<details><summary>内核 printf 能打印整数，能否由此推断它能打印 double？</summary>

不能。参数能按约定送达，不代表接收者支持相应格式。`kernel/printf.c:62–109` 的分派只处理少数格式，没有实现 `%f`。这是库接口能力的问题，和浮点数用哪个寄存器是两回事。

</details>

## 去哪里继续读

- 想看一条错误的返回链怎样被观察出来：中文译稿 51:00–57:00。
- 想核对类型宽度、参数和大返回值：课程资料 §1–§3，特别是[隐含参数占用 a0 的时刻](#/c/mit-6.s081-2020/lec/lec05?v=materials&section=hidden-result)。
- 想比较 RV32 与 RV64 的 soft-float 位传递：[课程资料 §5 的两排参数槽](#/c/mit-6.s081-2020/lec/lec05?v=materials&section=soft-slots)；视频没有展开这部分。
- 想区分本课与旧提纲：旧提纲列出手工栈遍历、C/汇编互调、inline assembly、packed struct 等主题，2020 视频并未逐项完成。正文只按实际讲授与演示组织；对齐的阅读补充见课程资料 §1.1。

## 来源与核对范围

本页是编者提炼，课堂截图及完整演示过程只在[中文译稿](#/c/mit-6.s081-2020/lec/lec05?v=draft)。类型及 ABI 规则只在[课程资料](#/c/mit-6.s081-2020/lec/lec05?v=materials)系统展开。

- 官方 [2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)，LEC 5，2020-09-21，讲师栏 TAs/nk。
- Nicolas Kaashoek，课堂视频 `s-Z5t_yTyTM`，75:08；按英文自动字幕、课堂译稿及其原片记录定位，未逐句听音。
- [指定 Calling Convention](https://pdos.csail.mit.edu/6.S081/2020/readings/riscv-calling.pdf)：V2.1draft 第 18 章，印刷页 89–92。历史摘录的授权说明见课程资料页底，不把现行手册许可或现行 ABI 自动套入。
- [课堂 slides](https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf) 六页已查看；[文字提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv.txt) 自带 2019 年标题，与 2020 演示不完全一致。
- 固定 2020 xv6 参考快照 `e23d53f27f6e187732a92a2b4705639d1c260f05`：核对 Makefile 的 `objdump -S`、`-fno-omit-frame-pointer` 与内核 printf 路径。它不包含录课定制 demo；未运行编译或实验。
- 课程网站为 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。[2020 源码快照](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)只用于核对，不作为实验分支。分步图、寄存器取值推演及调试建议为编者所作，不是课堂截图或本地 GDB 输出。
