---
source: Robert Morris，MIT 6.S081 Fall 2020 LEC 12 课堂、cow 起点 f7e8bfc 与官方实验页
video: Lecture 12: Q&A #2 (COW lab) · 87:26
license: 编者中文笔记与机制图；课堂实拍按授权用于个人非商业学习，xv6 软件许可见资料页。
status: 核对课堂两次通过标志及后续故障重现；没有在本地评分。
---

# 第 12 讲 · COW 排错：写缺页来了，为什么反而是好消息？

**PID 3，`scause=0xf`，`sepc=0x9da`，`stval=0x3f98`。翻开 `cowtest.asm`，对应指令是根本不写内存的 `auipc`。** 你会改异常处理程序，还是先换一本反汇编？

先把这场答疑看成几次相互独立的实验。每次只改变一个条件，写下一个可以被下一条观测推翻的预测。最初的 `simple: fork() failed`、后来的非法指令、内存耗尽和 fd 9，甚至不属于同一版内核。以下六幅动画按课堂现象或另标的算例自绘，不是执行录像。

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

## 1. 先给异常地址找对程序

[06:00 原始 fork 的成本](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t0360) · [09:00 意外出现的 2](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t0540) · [15:00 两份反汇编](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t0900) · [18:00 写栈正是预期](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t1080)

普通 `uvmcopy` 要为堆中每一页另分配并复制 4096 字节。`simple` 让父进程先占用超过物理内存一半的空间，复制到一半就会遇到容量限制；[资料页的 simpletest 算式](#/c/mit-6.s081-2020/lec/lec12?v=materials)给出精确下界。把子页表直接指向原页可以省掉复制，却也让两边都能写对方的数据。课堂第一版因此没拦住写，反而看到了非法指令。清掉双方写位后，再来看这次 `0xf`：

<form class="rag-reel" id="which-binary" tabindex="-1" aria-labelledby="which-binary-title">
<div class="rag-toolbar">
<strong id="which-binary-title">scause 是写缺页，为什么 0x9da 处却不是写指令？</strong>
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
<figure class="diagram" id="which-binary-full" title="全图 · 沿 fork 和 exec 分段"><img src="assets/diagrams/which-binary.svg" width="480" height="360" alt="实线是已到达的位置，虚线是尚未成功的 exec。只有当前映像中的反汇编才解释得了这次异常。" /></figure>
<p><strong>沿 fork 和 exec 分段</strong>实线是已到达的位置，虚线是尚未成功的 exec。只有当前映像中的反汇编才解释得了这次异常。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="which-binary-1" title="1 / 4　先画进程分叉"><img src="assets/diagrams/which-binary-1.svg" width="480" height="360" alt="提示符属于 PID 2。它生出 PID 3，后者还要剖析命令、准备参数，才会执行目标程序。" /></figure>
<p><strong>先画进程分叉</strong>提示符属于 PID 2。它生出 PID 3，后者还要剖析命令、准备参数，才会执行目标程序。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="which-binary-2" title="2 / 4　试着查错文件"><img src="assets/diagrams/which-binary-2.svg" width="480" height="360" alt="把 PID 3 当成 cowtest，查到 auipc。它计算寄存器值，解释不了 scause=0xf。" /></figure>
<p><strong>试着查错文件</strong>把 PID 3 当成 cowtest，查到 auipc。它计算寄存器值，解释不了 scause=0xf。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="which-binary-3" title="3 / 4　退回到 shell"><img src="assets/diagrams/which-binary-3.svg" width="480" height="360" alt="同一条 sepc 在 sh.asm 中对应 sd。保存返回地址要写栈，正好碰到 fork 留下的写保护。" /></figure>
<p><strong>退回到 shell</strong>同一条 sepc 在 sh.asm 中对应 sd。保存返回地址要写栈，正好碰到 fork 留下的写保护。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="which-binary-4" title="4 / 4　核算目标地址"><img src="assets/diagrams/which-binary-4.svg" width="480" height="360" alt="stval 是 0x3f98。若 sd 的位移是十进制 40，倒推当时 sp 应为 0x3f70，可以另查寄存器验证。" /></figure>
<p><strong>核算目标地址</strong>stval 是 0x3f98。若 sd 的位移是十进制 40，倒推当时 sp 应为 0x3f70，可以另查寄存器验证。</p>
</div>
</div>
</form>

`sepc` 指向正在执行的指令；**本次** `stval` 指向要写的数据。十进制 40 是十六进制 `0x28`，所以 `0x3f98 − 0x28 = 0x3f70`。再把目标地址拆成页首 `0x3000` 和偏移 `0xf98`，就知道该查哪个虚页。这里的栈指针是倒推预测，不是课堂另打印的寄存器。重编译也可能改变指令地址，不能把 `0x9da` 当成永久断点。

| 异常号（同步异常） | 含义 | 下一项证据 |
|---|---|---|
| `0xf` = 15 | store/AMO 页错误 | 此次是否真是 store？目标映射原来允许写吗？ |
| `0x2` = 2 | 非法指令 | 取到的字节真与当前程序的 `.asm` 相同吗？ |
| `0xc` = 12 | 取指页错误 | 指令所在 VA 的页表路径、有效位和执行权限还在吗？ |

不要把三者统一送去做 COW。寄存器保存与返回路径见[第 6 讲精读](#/c/mit-6.s081-2020/lec/lec06?v=materials)，页故障背景见[第 8 讲 §4.6](#/c/mit-6.s081-2020/lec/lec08?v=materials)。

## 2. 如果只改 flags，父亲还可以改谁的数据？

[12:00 写保护的两边](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t0720) · [21:00 无法修复的 fault](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t1260) · [27:00 只读页与地址上界](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t1620) · [30:00 改哪一项](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t1800)

`fork` 的语义是初值相同、后续普通内存的修改互不可见。这里有三个不同的对象：父页表中的条目、用来构造子条目的局部变量、物理页中的字节。**清局部副本的 W 不会回写父 PTE**；别把“复制了 flags”读成“复制了内存”。

<form class="rag-reel" id="two-writers" tabindex="-1" aria-labelledby="two-writers-title">
<div class="rag-toolbar">
<strong id="two-writers-title">若只保护孩子，谁还可以绕过隔离？</strong>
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
<figure class="diagram" id="two-writers-full" title="全图 · 把写权限标在边上"><img src="assets/diagrams/two-writers.svg" width="480" height="360" alt="图中同一虚页在父、子页表各有一项。复制发生在写者一边，另一边无需换页。" /></figure>
<p><strong>把写权限标在边上</strong>图中同一虚页在父、子页表各有一项。复制发生在写者一边，另一边无需换页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-writers-1" title="1 / 4　原来可以写"><img src="assets/diagrams/two-writers-1.svg" width="480" height="360" alt="选一个原本可写的普通用户页，先让父进程把这个位置写成 7。" /></figure>
<p><strong>原来可以写</strong>选一个原本可写的普通用户页，先让父进程把这个位置写成 7。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-writers-2" title="2 / 4　两份映射共享 A"><img src="assets/diagrams/two-writers-2.svg" width="480" height="360" alt="只复制映射，不复制 4096 字节内容。若父项仍可写，父在此刻写 8，子也会读到 8。" /></figure>
<p><strong>两份映射共享 A</strong>只复制映射，不复制 4096 字节内容。若父项仍可写，父在此刻写 8，子也会读到 8。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-writers-3" title="3 / 4　写 9 被拦下"><img src="assets/diagrams/two-writers-3.svg" width="480" height="360" alt="子执行用户态 store，硬件先报告写缺页。还要验证该页确实允许按 COW 语义写入。" /></figure>
<p><strong>写 9 被拦下</strong>子执行用户态 store，硬件先报告写缺页。还要验证该页确实允许按 COW 语义写入。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-writers-4" title="4 / 4　改映射，再重试"><img src="assets/diagrams/two-writers-4.svg" width="480" height="360" alt="为子保留完整初值副本，改向 B，恢复应有写权限。重新执行 store 后，其他字节也仍符合 fork 的约定。" /></figure>
<p><strong>改映射，再重试</strong>为子保留完整初值副本，改向 B，恢复应有写权限。重新执行 store 后，其他字节也仍符合 fork 的约定。</p>
</div>
</div>
</form>

把一个写故障判成可恢复之前，依次问：地址范围对吗？走完页表了吗？叶项有效且用户可达吗？这张只读映射为什么应当变回可写？`PTE_V`、`PTE_U`、`PTE_W` 分别回答不同问题。栈保护页可有物理页却没有 U；本来就禁止写的代码页不能因为 W 为零而获准修改。实验页提示可用 RSW 软件位记录 COW，**提示不等于规定唯一编码**。课堂 [72:00 的简化判据](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t4320) 有版本背景：`cow` 起点的 `uvmalloc` 给普通新页 R/W/X/U，`uvmclear` 另撤保护页的 U；不能把所有系统的只读页都按此解释，更不能无条件给新页加 X。

恢复成功后应当重试造成错误的指令。`trap.c` 对 `ecall` 把保存的 PC 加 4，是因为系统调用已经替它完成工作；挪到 store 故障上就会跳过未完成的写入。还要让处理器看到新翻译：该分支的 `trampoline.S:userret` 在切回用户页表后有 `sfence.vma`。这是这个返回路径的事实，不是说改 PTE 在所有系统都自动刷新缓存。若真正的用户 COW 缺页无内存可分配，原题要求终止该进程，不能假装已经写入。

## 3. 一次 exec，谁还在从旧页取指？

[33:00 暂缓释放旧页](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t1980) · [36:00 别的进程受损](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t2160) · [39:00 何时该查实际内存](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t2340)

写栈已经分裂成功，却又出现 `scause=2`。一个可检验的解释是：指令页并没有像栈页那样分裂，子进程却把它当独占页交还了分配器。沿一个物理页追，不沿一个 PID 追。

<form class="rag-reel" id="exec-drops-one" tabindex="-1" aria-labelledby="exec-drops-one-title">
<div class="rag-toolbar">
<strong id="exec-drops-one-title">子进程成功 exec，为什么倒下的是父 shell？</strong>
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
<figure class="diagram" id="exec-drops-one-full" title="全图 · 沿旧映像查悬空页"><img src="assets/diagrams/exec-drops-one.svg" width="480" height="360" alt="只画未发生过写入的指令页 A。子进程换映像，父进程并没有取消映射；此时连填垃圾也不能做。" /></figure>
<p><strong>沿旧映像查悬空页</strong>只画未发生过写入的指令页 A。子进程换映像，父进程并没有取消映射；此时连填垃圾也不能做。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="exec-drops-one-1" title="1 / 4　先共享只读页"><img src="assets/diagrams/exec-drops-one-1.svg" width="480" height="360" alt="子写栈走过 COW，不等于指令页也分裂了。A 可能一直被父子共用。" /></figure>
<p><strong>先共享只读页</strong>子写栈走过 COW，不等于指令页也分裂了。A 可能一直被父子共用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="exec-drops-one-2" title="2 / 4　exec 成功才换树"><img src="assets/diagrams/exec-drops-one-2.svg" width="480" height="360" alt="新页表就绪后，子提交新映像并撤销旧页表。A 从两份所有权降到一份。" /></figure>
<p><strong>exec 成功才换树</strong>新页表就绪后，子提交新映像并撤销旧页表。A 从两份所有权降到一份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="exec-drops-one-3" title="3 / 4　反事实：仍按旧规则释放"><img src="assets/diagrams/exec-drops-one-3.svg" width="480" height="360" alt="若无条件按字节填 1 或把 A 分给别人，父下一次取指可能读到完全不同的字节。图中的 r 原本应为 1。" /></figure>
<p><strong>反事实：仍按旧规则释放</strong>若无条件按字节填 1 或把 A 分给别人，父下一次取指可能读到完全不同的字节。图中的 r 原本应为 1。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="exec-drops-one-4" title="4 / 4　保留还在用的页"><img src="assets/diagrams/exec-drops-one-4.svg" width="480" height="360" alt="撤销子映射只该放弃它的那一份。即使父仍然只读，也有权继续取指。" /></figure>
<p><strong>保留还在用的页</strong>撤销子映射只该放弃它的那一份。即使父仍然只读，也有权继续取指。</p>
</div>
</div>
</form>

`exec` 并非一开始就毁掉旧地址空间。`cow` 起点 `kernel/exec.c` 先用新页表装好映像和参数，成功后换入它、再销毁旧表；失败则处置尚未提交的新表。`exit` 也不等于用户页马上归还：2020 的末尾清理由 `wait → freeproc` 执行。这两种撤销映射都必须尊重其他进程的所有权。

`.asm` 能描述原文件，不能证明正在运行的字节还相同。若怀疑误回收，应把该 PID 当时的映像、PTE 指出的 PA、内存里的指令字节与分配和回收时刻对应起来。踩坏的字节也可能碰巧仍是合法指令，晚得多才出错。课堂提出了可解释故障的生命周期错误，**没有逐字节证明每次非法指令的具体来源**。

## 4. 如何既不提前释放，又不留下永远用不上的页？

[42:00 按物理页记账](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t2520) · [48:00 分配与断言](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t2880) · [51:00 垃圾填充](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3060) · [57:00 启动 panic](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3420) · [60:00 three 第二轮](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3600)

设 A 最初只有父使用，r 为分配器记下的拥有份数。先忽略失败路径，用下面四个稳定时刻检查收支：

| 事件 | A | 新页 B | 还能破坏哪页的内容？ |
|---|---:|---:|---|
| 父获得 A | 1 | — | 不能当空闲页处理 |
| fork 共享 | 2 | — | 双方都不能就地写 A |
| 子写后改指 B | 1 | 1 | 子可以按权限写 B，不能破坏 A |
| 父放弃 A | 0 | 1 | 可以回收 A，不能回收 B |

<form class="rag-reel" id="ghost-reference" tabindex="-1" aria-labelledby="ghost-reference-title">
<div class="rag-toolbar">
<strong id="ghost-reference-title">同一项遗漏为什么到下一轮 three 才暴露？</strong>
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
<figure class="diagram" id="ghost-reference-full" title="全图 · 多出来的一份账"><img src="assets/diagrams/ghost-reference.svg" width="480" height="360" alt="只数稳定时刻的一个用户页。即使没有进程再能访问 A，只要计数为 1，分配器就不应把它拿走。" /></figure>
<p><strong>多出来的一份账</strong>只数稳定时刻的一个用户页。即使没有进程再能访问 A，只要计数为 1，分配器就不应把它拿走。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ghost-reference-1" title="1 / 4　起点正确"><img src="assets/diagrams/ghost-reference-1.svg" width="480" height="360" alt="共享后 A 的两条拥有关系和计数恰好相等。内核直接映射不算一份用户所有权。" /></figure>
<p><strong>起点正确</strong>共享后 A 的两条拥有关系和计数恰好相等。内核直接映射不算一份用户所有权。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ghost-reference-2" title="2 / 4　一次分裂漏减"><img src="assets/diagrams/ghost-reference-2.svg" width="480" height="360" alt="子已经得到新页，旧计数仍为 2。程序当前读到的内容甚至可能完全正确。" /></figure>
<p><strong>一次分裂漏减</strong>子已经得到新页，旧计数仍为 2。程序当前读到的内容甚至可能完全正确。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ghost-reference-3" title="3 / 4　父也离开"><img src="assets/diagrams/ghost-reference-3.svg" width="480" height="360" alt="父撤销映射后只减一次，A 变成不可达却不能分配的页。每轮留下的一批页挤占下一轮预算。" /></figure>
<p><strong>父也离开</strong>父撤销映射后只减一次，A 变成不可达却不能分配的页。每轮留下的一批页挤占下一轮预算。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ghost-reference-4" title="4 / 4　对照正确的结束状态"><img src="assets/diagrams/ghost-reference-4.svg" width="480" height="360" alt="重新按两次放弃各记一次，A 才回到空闲链表。这个小例子不预测机器恰好在哪一轮耗尽。" /></figure>
<p><strong>对照正确的结束状态</strong>重新按两次放弃各记一次，A 才回到空闲链表。这个小例子不预测机器恰好在哪一轮耗尽。</p>
</div>
</div>
</form>

**账本的身份是物理页，不是 VA。** 同一个 VA 已在不同进程里指向 A、B 两页。课堂把账本放在分配器层，所以 `kalloc` 交出页时已经建立第一份，即便尚未装入用户 PTE；页表页、内核栈等也走此接口。内核长期的直接映射不是每页都再加一份需要释放的所有权。以 `pa / PGSIZE` 为下标时，要问最大下标是否真的容得下，不能把“有多少页”与“从零开始的物理页号范围”混用。

**锁保护整次判断。** 两核各自读到 2、各自写回 1，会把两次放弃记成一次。反过来，在得知最后一份已消失之前先 `memset` 填垃圾，哪怕最后根本没入链表，别人的指令也已被破坏。课堂讨论了专锁和 `kmem.lock` 两种选择；要统一的是哪些操作受保护、何时可以转移页的所有权，见 [54:00](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3240) 与[第 10 讲锁精读](#/c/mit-6.s081-2020/lec/lec10?v=materials)。

**第一个合法调用者可能还没有执行过分配。** `kinit → freerange → kfree` 从内核末端向上取整，把页交给空闲链表；它没有先 `kalloc`。若把 `kfree` 改为“入口至少有一份、减至零才回收”，启动前就可能触发断言。应核对初始化为何满足新约定，而非删掉暴露问题的断言。同样追问：若 fork 只装好一半子页表就失败，会撤销哪一批已经建立的关系？

## 5. 为什么 read 失败时，先别碰读缓冲区？

[63:00 验证 −1 来自哪一层](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3780) · [66:00 查到 fd 9](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3960) · [69:00 pipe 更早的写回](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t4140)

`filetest` 报告的第一件事只是 `read` 没拿到一个整数。它**没有**说是哪一个内核函数失败。每次加一条观测，看看哪条路径被排除：

| 观测 | 排除了什么 | 还要查什么 |
|---|---|---|
| 用户态返回 −1 | 不是简单的 0 字节或短读 | 哪一层产生负值？ |
| 没有对应的 `fileread` 失败返回，另见正常的 4 | 不能把所有错误都归到读数据阶段 | `sys_read` 的参数检查 |
| `argfd` 报 9，`NOFILE=16` | 不是负数，也不是索引越界 | 该进程的 `ofile[9]` 是否为空？ |
| 早期子进程也看见 9 | 要解释整数的来历 | 追 `fds[0] ← pipe ← copyout` |

<form class="rag-reel" id="wrong-descriptor" tabindex="-1" aria-labelledby="wrong-descriptor-title">
<div class="rag-toolbar">
<strong id="wrong-descriptor-title">从 read = −1 倒追到上一次 pipe</strong>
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
<figure class="diagram" id="wrong-descriptor-full" title="全图 · 两个同名的“描述符”"><img src="assets/diagrams/wrong-descriptor.svg" width="480" height="360" alt="父子可以共享同一打开文件对象，但每个进程有自己的槽表。用户数组只是两个整数，改整数不会安装新槽。" /></figure>
<p><strong>两个同名的“描述符”</strong>父子可以共享同一打开文件对象，但每个进程有自己的槽表。用户数组只是两个整数，改整数不会安装新槽。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="wrong-descriptor-1" title="1 / 4　从槽 3 开始"><img src="assets/diagrams/wrong-descriptor-1.svg" width="480" height="360" alt="假设只有 0、1、2 已占用。第一次 pipe 装入 3、4，首个子 fork 时继承到这里。" /></figure>
<p><strong>从槽 3 开始</strong>假设只有 0、1、2 已占用。第一次 pipe 装入 3、4，首个子 fork 时继承到这里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="wrong-descriptor-2" title="2 / 4　第二次 pipe"><img src="assets/diagrams/wrong-descriptor-2.svg" width="480" height="360" alt="父下一对是 5、6。若内核错写仍共享的 fds 页，首个子也会读到 5、6，但它的内核表没有变。" /></figure>
<p><strong>第二次 pipe</strong>父下一对是 5、6。若内核错写仍共享的 fds 页，首个子也会读到 5、6，但它的内核表没有变。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="wrong-descriptor-3" title="3 / 4　父连续完成四轮"><img src="assets/diagrams/wrong-descriptor-3.svg" width="480" height="360" alt="测试循环没有逐轮关闭父的管道。若早期子尚未读取数组，错误路径可以让它们读到最后的 9、10。" /></figure>
<p><strong>父连续完成四轮</strong>测试循环没有逐轮关闭父的管道。若早期子尚未读取数组，错误路径可以让它们读到最后的 9、10。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="wrong-descriptor-4" title="4 / 4　进入参数检查"><img src="assets/diagrams/wrong-descriptor-4.svg" width="480" height="360" alt="首个子拿 9 读，argfd 发现这个槽为空。还没调用 fileread，便已返回 −1。" /></figure>
<p><strong>进入参数检查</strong>首个子拿 9 读，argfd 发现这个槽为空。还没调用 fileread，便已返回 −1。</p>
</div>
</div>
</form>

这是一种能解释重复 9 的交错，不是对现场“三败一成”的调度复原。判断先后时要给日志带 PID 和操作轮次，不能把别的进程返回的 4 当作失败进程也进过 `fileread` 的证据。更重要的是，`pipe` 安装文件对象和向用户数组写两个整数是两项操作。**内核还有一条绕过用户写保护的路径**：原 `copyout` 在用户页表查到 PA 后，通过内核可写的直接映射复制；CPU 此时不会再按用户 PTE 的 W 拦截这次写。

## 6. 通过 cowtest 后，怎样让坏参数只伤及调用者？

[75:00 旧 PA 与下一轮测试](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t4500) · [78:00 walk 的调用契约](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t4680) · [84:00 回到早期版本重现](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t5040)

即使分裂成功，之前保存的物理地址也不会自动变化。`copyout` 还可能面对不是当前进程活动表的目标，例如 `exec` 正在构造尚未提交的地址空间。判断依据应是这一次传入的目标页表，以及这一次实际写到的页。

<form class="rag-reel" id="cross-page-write" tabindex="-1" aria-labelledby="cross-page-write-title">
<div class="rag-toolbar">
<strong id="cross-page-write-title">第一页已经分裂，为什么还可能写错第二页？</strong>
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
<figure class="diagram" id="cross-page-write-full" title="全图 · 两段复制各有目的地"><img src="assets/diagrams/cross-page-write.svg" width="480" height="360" alt="横轴只放大交界的八个字节。设两页都是共享的 COW 页，实际物理页可以完全不相邻。" /></figure>
<p><strong>两段复制各有目的地</strong>横轴只放大交界的八个字节。设两页都是共享的 COW 页，实际物理页可以完全不相邻。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cross-page-write-1" title="1 / 4　先算能写多远"><img src="assets/diagrams/cross-page-write-1.svg" width="480" height="360" alt="0x4ffe 在页内偏移 4094。本轮上限是 4096 减 4094，只容纳 A、B。" /></figure>
<p><strong>先算能写多远</strong>0x4ffe 在页内偏移 4094。本轮上限是 4096 减 4094，只容纳 A、B。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cross-page-write-2" title="2 / 4　使用新翻译"><img src="assets/diagrams/cross-page-write-2.svg" width="480" height="360" alt="第一页可写以后，用新的页首物理地址加 4094。别把原来读出的旧 PA 留作写入目的地。" /></figure>
<p><strong>使用新翻译</strong>第一页可写以后，用新的页首物理地址加 4094。别把原来读出的旧 PA 留作写入目的地。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cross-page-write-3" title="3 / 4　换页时换问题"><img src="assets/diagrams/cross-page-write-3.svg" width="480" height="360" alt="旧翻译的危险在左侧用虚线标出。右侧 0x5000 指向另一共享页，不能从左页 PA 顺延。" /></figure>
<p><strong>换页时换问题</strong>旧翻译的危险在左侧用虚线标出。右侧 0x5000 指向另一共享页，不能从左页 PA 顺延。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cross-page-write-4" title="4 / 4　第二次检查"><img src="assets/diagrams/cross-page-write-4.svg" width="480" height="360" alt="对第二页也满足写入条件后，才能把 C、D 放到页首。这不是一次跨页写入的全有或全无保证。" /></figure>
<p><strong>第二次检查</strong>对第二页也满足写入条件后，才能把 C、D 放到页首。这不是一次跨页写入的全有或全无保证。</p>
</div>
</div>
</form>

`walkaddr` 把超界、缺映射、无 V、无 U 转为失败，却不替调用者判断 COW。改用能看见 PTE 的 `walk` 后，要接管那些前提：它遇到 `va >= MAXVA` 会 panic。课堂在一个入口挡住了超大地址，又在另一个入口重犯；[资料页对照两枚原始测试指针](#/c/mit-6.s081-2020/lec/lec12?v=materials)。**普通坏指针导致复制失败，与合法的写时复制故障却耗尽内存，不是同一错误。**

最后回到 [81:00 下课后的追问](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t4860)。现场退回只有共享和写保护的早期版本：PID 3 写缺页、PID 2 非法指令，PID 1 却取指缺页。`user/init.c` 中 `wait` 回收孤儿后继续等，等到 shell 自身结束才跳回外层，再 fork 一个 shell。这给出 init 再次接触故障路径的机会，**不是对 PID 1 那次取指的完整因果证明**。不能把这一轮故意恢复的崩溃，说成后期版本又失败了。

## 自测：判断机制，而不是背补丁

<details><summary>子进程清除了 PTE_W，父进程保留可写，共享页仍能正确实现 fork 吗？</summary>

不能。父进程可以直接修改原物理页，子进程会看到修改。父子共享期间都必须遵循相同的隔离规则；不能只拦截子进程的写。

</details>

<details><summary>一个物理页的计数从 2 降到 1，剩余进程下次写它还会缺页吗？</summary>

可能会。计数变化并不会自动改变另一份页表的写位。课堂没有主动寻找并恢复另一个映射，故它仍可保持只读。进一步利用唯一所有者避免复制，是另一个要明确设计的优化。

</details>

<details><summary>copyout 已经调用 cowfault 成功，为什么还可能污染父进程？</summary>

如果它继续使用处理前取得的旧 PA，数据仍会写入共享原页。处理成功后要根据更新后的映射取得目的物理地址。成功返回不是“所有局部缓存变量也自动更新”。

</details>

<details><summary>为什么不先用 memset 填充旧页，再查看引用计数决定是否真的释放？</summary>

填充本身就在修改页内容。计数尚未归零时，其他进程仍可能读它或从中取指；不把页插入空闲链表也救不回已经被覆盖的数据。

</details>

<details><summary>看到 PID 3 和一个 sepc，为什么不能立即去查 cowtest.asm？</summary>

PID 表示进程身份，不直接说明当前执行映像。shell 的子进程在 exec 前仍执行 shell 代码。课堂第一次缺页就在 `parsecmd` 的函数序言中。

</details>

<details><summary>cowtest 全过，能推出所有地址边界都正确吗？</summary>

不能。课堂后续 `usertests` 向系统调用传入超大指针，才揭示新 `copyout` 直接调用 `walk` 的 panic。官方 2020 要求本来就包括 `cowtest` 和 `usertests`，两者都要检查。

</details>

<details><summary>COW 让某次 usertests 的复制字节数下降约 90%，能否推出程序总耗时下降 90%？</summary>

不能。这是特定程序、特定统计口径的复制量，不是耗时。如果后来所有共享页都需要写入，复制工作仍要做，还多出缺页成本。应把复制量、峰值内存、fork 延迟与总运行时间分开测量。

</details>

<details><summary>假设第二页没有 U 权限，第一段 AB 一定会回滚吗？</summary>

不能这样推断。原始 `copyout` 在循环里逐段查表、逐段复制，后段返回失败不会撤销已完成的前段。若上层接口要求更强的原子性，必须另有保证。

</details>

## 带着证据继续读

[原始测试选读](#/c/mit-6.s081-2020/lec/lec12?v=materials)把程序写了哪些位置、验证了哪些位置分开；[实验说明](#/c/mit-6.s081-2020/lab/cow?v=zh)与[实验指导](#/c/mit-6.s081-2020/lab/cow?v=guide)负责实现与验收要求。可以先写下一条预期、一个会推翻它的观测，再决定下一处断点。

课堂终端留下了两个不同的结束标志：[76:48 的 `ALL COW TESTS PASSED`](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=s4608) 对应专用测试，[80:15 的 `ALL TESTS PASSED`](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=s4815) 对应通用测试。两帧之间，右侧 `copyout` 多了一道 `va0 >= MAXVA` 的检查。不能把两张图拼成同一版代码一次跑完的证明，也不要把左下角保留的旧 GDB 回溯当成左上角这轮测试又崩溃了。

## 来源、版本与许可

- Robert Morris，[Lecture 12: Q&A #2](https://www.youtube.com/watch?v=S8ZTJKzhQao)，2020-10-19。课堂细节据本讲译稿与留存资料整理，未重新核音；视频未明确开放许可。本页机制图与算例均为编者绘制，不是实测输出。
- [MIT 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)未列本讲指定阅读；[实验原页](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html)。核对 `xv6-labs-2020` 的 `cow` 起点 `f7e8bfc8393ac6e43ba2dd48e021ba68ce827d8b`，尤其 `vm.c`、`kalloc.c`、`exec.c`、`trap.c`、`trampoline.S`、`sysfile.c`、`proc.c`、`cowtest.c`、`init.c`。该起点与[教材核对树](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)都不是录课工作树；前者无课堂新增的 `cowfault`。
- 两处完成标志来自课堂原片，不是本地复现或 `make grade` 成绩。本页没有运行 xv6、`cowtest`、`usertests` 或评分脚本。软件许可见本讲资料页。
