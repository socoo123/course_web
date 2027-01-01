---
source: MIT 6.S081 Fall 2020 · System calls · xv6-labs-2020/syscall 8813049
license: 原实验 CC BY 3.0 US；源码 MIT；中文推导、排查例和动画为编者自拟
status: 已核对用户程序、内核接口与评分脚本；未运行 xv6 或评分。
---

# 系统调用实验指导：什么时候读 a0 才算数？

**`grep` 打开 README 得到 fd 3。追踪结果却是 `read → 3`、`read → 3`、`read → 3`。是文件只有九字节，还是观察得太早？**

先拿现有的 `read` 走一遍。你要添加的 `trace` 从内核里观察这条路径，`sysinfo` 则通过另一条路径把两个数字交还给用户。前者问「谁在调用，何时返回」，后者问「这段地址属于谁，整个结果都写进去了吗」。

完整题面见[实验说明](#/c/mit-6.s081-2020/lab/syscall?v=zh)。以下以 **2020 `syscall`** 分支为准，区分原题、实际测试和编者诊断。先在宿主机按题面切换分支并清理。`user/trace.c`、`user/sysinfotest.c` 和 `kernel/sysinfo.h` 已有；用户接口、内核分派和两个测试程序的镜像条目仍须接通。不要沿用 `util` 的 Makefile 来推断本分支已经配置好了 `UPROGS`。

## 1. 先认清每一层的职责

用户程序调用一个系统调用时，路径可简记为：

```text
用户 C 调用 → 用户汇编桩（a7 放调用号，ecall）
           → 陷阱入口 → usertrap → syscall → sys_处理函数
           → 返回值写入 trapframe 的 a0 → 返回用户空间
```

这是正常返回路径的概括，`ecall` 并不自动完成换栈、切页表和保存全部通用寄存器。`usertrap()` 识别用户态 `ecall` 后调用 `syscall()`，后者用保存的 `a7` 查分派表。`a0` 在进入时可能是第一个参数，返回时则是结果。

| 层次 | 需要查阅的位置 | 能解决什么问题 |
|---|---|---|
| 用户接口 | `user/user.h` | C 编译器知道函数声明吗？ |
| 用户桩生成 | `user/usys.pl` | 有对应汇编符号吗？桩传了哪个调用号？ |
| 编号约定 | `kernel/syscall.h` | 用户侧和内核侧用的是同一个编号吗？ |
| 内核分派 | `kernel/syscall.c` | 有处理函数声明、表项和正确的参数读取吗？ |
| 具体服务 | `kernel/sysproc.c` 及各子系统 | 真正执行操作、统计数据、返回错误的是谁？ |
| 镜像中的程序 | `Makefile` 的 `UPROGS` | xv6 文件系统里能找到测试程序吗？ |

**原型、桩、分派表和处理函数是四件不同的事。** 仅加原型只能解决一部分编译问题；仅实现内核函数，也不会让用户请求自动找到它。`user/usys.S` 是生成文件，持久修改应放在 `user/usys.pl`。

机制背景可读 [LEC 3 课程资料](#/c/mit-6.s081-2020/lec/lec03?v=materials) §2.2、§2.5；完整陷阱细节按实验指定的 rev1 §4.3–4.4 阅读。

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

<form class="rag-reel" id="read-return" tabindex="-1" aria-labelledby="read-return-title">
<div class="rag-toolbar">
<strong id="read-return-title">为什么每次 read 都打印 3？</strong>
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
<figure class="diagram" id="read-return-full" title="全图 · 同一个槽位的两种含义"><img src="assets/diagrams/read-return.svg" width="488" height="362" alt="以官方 README 样例中的第二次读取为例。调用前传入文件描述符，正常返回时交回读取的字节数。" /></figure>
<p><strong>同一个槽位的两种含义</strong>以官方 README 样例中的第二次读取为例。调用前传入文件描述符，正常返回时交回读取的字节数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-return-1" title="1 / 4　桩准备调用"><img src="assets/diagrams/read-return-1.svg" width="488" height="362" alt="grep 已经打开文件，描述符为 3。调用号 5 在 a7 中，a0 放 3，其他实参略去。" /></figure>
<p><strong>桩准备调用</strong>grep 已经打开文件，描述符为 3。调用号 5 在 a7 中，a0 放 3，其他实参略去。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-return-2" title="2 / 4　陷阱保存寄存器"><img src="assets/diagrams/read-return-2.svg" width="488" height="362" alt="uservec 保存寄存器，分派器查 trapframe。若此时读取 a0，看到的仍然是文件描述符。" /></figure>
<p><strong>陷阱保存寄存器</strong>uservec 保存寄存器，分派器查 trapframe。若此时读取 a0，看到的仍然是文件描述符。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-return-3" title="3 / 4　服务完成"><img src="assets/diagrams/read-return-3.svg" width="488" height="362" alt="这次读取返回 966。处理函数的结果要沿分派路径交回，不能拿调用号或输入参数代替。" /></figure>
<p><strong>服务完成</strong>这次读取返回 966。处理函数的结果要沿分派路径交回，不能拿调用号或输入参数代替。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="read-return-4" title="4 / 4　在出口观察"><img src="assets/diagrams/read-return-4.svg" width="488" height="362" alt="分派器把结果写回保存的 a0。若该进程选中了 read，就能打印 966；再读到文件末尾则会看到 0。" /></figure>
<p><strong>在出口观察</strong>分派器把结果写回保存的 a0。若该进程选中了 read，就能打印 966；再读到文件末尾则会看到 0。</p>
</div>
</div>
</form>

**在一条已有调用上找证据。** 宿主机 `make qemu` 生成汇编后，在 `user/usys.S` 里找 `read:`，再看 `user/grep.asm` 中对应的桩。若使用课程的 GDB 环境，可在 `kernel/syscall.c` 的有效分派分支中断下，等 `p->trapframe->a7` 为 5 时记下 PID、`a0` 和 `a2`，跨过处理函数调用再读 `a0`。多个进程都会 `read`，所以要用进程名和 PID 排除正在读命令的 shell。`-O` 编译下若局部变量不可见，对照 `kernel/kernel.asm` 确认断点是否真的在写回之后。课堂对照：[第 3 讲 39:00，桩与分派](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t2340)、[第 6 讲 66:00，检查 trapframe](#/c/mit-6.s081-2020/lec/lec06?v=draft&section=t3960)。

本分支 `kernel/syscall.h` 起点的现有编号从 `SYS_fork = 1` 到 `SYS_close = 21`，并未为这两个新接口预先定义编号。不要拿别的年份的表给名称数组排座次。用户库链接时找的是无 `sys_` 前缀的桩；内核分派表里则是返回 `uint64` 的处理函数。新原型若涉及 `struct sysinfo`，留意用户头文件中声明的可见范围。

## 2. trace：先定义不变量，再选修改位置

### 掩码是位集合，不是一个调用号

若系统调用号为 $n$，它是否被追踪取决于 **mask 的第 $n$ 位**。`SYS_read = 5`，因此只追踪 read 的掩码是 $2^5=32$；`SYS_fork = 1`，只追踪 fork 的掩码是 2。同时选择多个调用，要组合对应的位。

常见错误包括把 `mask` 当调用号比较，或只判断右移后的值是否非零。后者会把更高位的 1 误认为目标位被选中。先在纸上用“仅第 5 位为 1，询问第 4 位”的例子验证判定逻辑。

**用两个掩码检验位序。** `32` 右移 4 位等于 2，虽然非零，原先第 4 位却是 0。另试十进制 `160 = 128 + 32`，在本分支同时选择编号 7 的 `exec` 和编号 5 的 `read`。在 xv6 中运行 `trace 160 grep hello README`：若两者全无，查是否把掩码与单个置位值直接判等；若还输出 open，查位索引和名称对应关系。这个额外例子不在评分脚本内。

### 状态属于进程，并有生命周期

可以把需要维持的关系列成四行：

| 时刻 | 应成立的关系 |
|---|---|
| 尚未启用追踪 | 当前进程不产生追踪输出 |
| 当前进程调用 `trace(mask)` | 更新当前进程自己的掩码，不改全局配置 |
| `fork` 创建子进程 | 子进程得到创建时父进程掩码的副本 |
| 同一进程执行 `exec` | 新程序仍受追踪，才能得到官方 `trace ... grep ...` 的效果 |

父子持有的是**各自的值**。子进程以后更改自己的掩码，不应回写父进程。父进程也不应在后来调用 `trace` 时，自动修改已经存在的孩子。后代继续 fork 时再次复制，才形成原页要求的继承链。

阅读 `allocproc()`、`freeproc()` 与 `fork()`，决定新字段的初始化、复用和复制位置。`proc` 表槽位会重复使用；不要只依赖系统启动时全局内存为零。继承应在子进程可以运行之前完成，同时保留现有分配失败的清理路径。

<form class="rag-reel" id="trace-family" tabindex="-1" aria-labelledby="trace-family-title">
<div class="rag-toolbar">
<strong id="trace-family-title">一次 fork 和一次 exec，谁拿走了掩码？</strong>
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
<figure class="diagram" id="trace-family-full" title="全图 · 把程序名和进程分开"><img src="assets/diagrams/trace-family.svg" width="488" height="362" alt="这里假设自写的小程序 P 先设 32，子进程 C 再设 2。右边的 P 和 grep 是同一个进程的不同时刻。" /></figure>
<p><strong>把程序名和进程分开</strong>这里假设自写的小程序 P 先设 32，子进程 C 再设 2。右边的 P 和 grep 是同一个进程的不同时刻。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-family-1" title="1 / 4　局部开关"><img src="assets/diagrams/trace-family-1.svg" width="488" height="362" alt="未追踪的 shell 创建 P。P 请求追踪 read，shell 的掩码仍是 0。" /></figure>
<p><strong>局部开关</strong>未追踪的 shell 创建 P。P 请求追踪 read，shell 的掩码仍是 0。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-family-2" title="2 / 4　复制发生在创建时"><img src="assets/diagrams/trace-family-2.svg" width="488" height="362" alt="P 创建 C，C 也得到 32。父子接下来可以独立运行，不靠先后次序完成继承。" /></figure>
<p><strong>复制发生在创建时</strong>P 创建 C，C 也得到 32。父子接下来可以独立运行，不靠先后次序完成继承。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-family-3" title="3 / 4　只改子进程"><img src="assets/diagrams/trace-family-3.svg" width="488" height="362" alt="C 改为追踪 fork，即掩码 2。若 P 也跟着改变，就说明状态被错误共享。" /></figure>
<p><strong>只改子进程</strong>C 改为追踪 fork，即掩码 2。若 P 也跟着改变，就说明状态被错误共享。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-family-4" title="4 / 4　跨两种边界"><img src="assets/diagrams/trace-family-4.svg" width="488" height="362" alt="C 新建的孩子继承 2。P 自己换成 grep 并未创建进程，因此应继续追踪 read。" /></figure>
<p><strong>跨两种边界</strong>C 新建的孩子继承 2。P 自己换成 grep 并未创建进程，因此应继续追踪 read。</p>
</div>
</div>
</form>

先后输入 `trace 32 grep hello README` 和 `grep hello README`，**在同一个 shell** 看第二次是否安静。这比每次重新启动更容易暴露全局掩码或槽位复用错误。再试 `trace 0 grep hello README` 与 `trace 2 usertests forkforkfork`，分别检查关闭和多代继承。`user/trace.c` 的顺序是检查命令行、调用 `trace(atoi(argv[1]))`、从原 `argv[2]` 起安排新程序的参数、最后 `exec`；它不再自己 `fork`。若 `trace` 成功却在 `exec` 后完全没有日志，检查掩码是不是跟着旧用户映像消失了。

> **读源码的边界：** 这个起点的 `user/trace.c` 循环只复制了实参，没有显式给局部 `nargv` 补终止空指针。不能把这个细节当成 `exec` 允许省略终止项的依据。它也不是题目另列的一项修改要求。

### 为什么把打印放在公共分派路径？

如果每个 `sys_read`、`sys_open` 等处理函数各写一次打印，很容易漏调用，也会把格式散落到各模块。`syscall()` 已经掌握调用号、当前进程和返回值，是官方指定的集中修改位置。

思路骨架是：**确认有效调用 → 执行处理函数 → 保存其返回值 → 按当前掩码决定是否输出。** 这里有三个关键点：

1. 输出过早，`a0` 还是输入参数，不是最终返回值。
2. `trace` 本身也可能被追踪。官方全掩码样例第一行就是 `syscall trace -> 0`，因此本次调用设置的新掩码要能影响这次返回时的判断。
3. 名称表按调用号对应，并和分派表保持一致。保留原本的有效编号检查，不要对未经检查的编号做数组访问或移位。

`printf` 是内核函数时，不是再发起一个用户 `write` 系统调用，不会因此递归进入本实验的系统调用追踪。

### 两个容易误读的样例细节

- **`exec -> 3` 不表示 exec 失败。** 本分支的内核 `exec()` 成功时返回 `argc`，它经 `a0` 送入新程序。`grep hello README` 有三个参数，包括程序名。成功后不回到原用户程序的 `exec` 下一行，但内核处理函数仍会回到分派路径。
- **不要凭空补出子进程的 `fork -> 0` 或正常的 `exit` 返回行。** 本分支中，新子进程经 `forkret()` 首次返回用户空间，不重新经过父进程那次 `syscall()` 的返回位置；`exit()` 则不返回。原页 fork 样例追踪的是各后代自己发起 fork 时的父侧返回值。

返回值显示还要与 xv6 内核 `printf` 的格式能力、用户接口的有符号返回语义一致；尤其失败的 `-1` 不应被当作正常的正数结果解释。

`kernel/printf.c` 的 `%d` 消费 `int`，`%p` 消费 `uint64`，不像宿主机 libc 有完整的一组长度修饰符。处理函数的存储宽度、所选格式和想显示的有符号值要一起核对。失败的 `fork` 在寄存器中可表示为全 1，而日志要求十进制 `-1`。

### 从 README 算出四次 read，而不是照着样例调数字

本分支根目录的 `README` 为 2059 字节。`user/grep.c` 使用 1024 字节缓冲区，末尾留 1 字节存 `\0`，还会把最后一个换行之后的半行移到开头。若本轮开始时保留了 m 字节，最多再请求 `1023 − m`。按这份文件的实际换行位置推算：

| 次序 | 进入时保留 | 请求上限 | 此次读到 | 累计读入 | 留给下次 |
|---|---:|---:|---:|---:|---:|
| 1 | 0 | 1023 | 1023 | 1023 | 57 |
| 2 | 57 | 966 | 966 | 1989 | 28 |
| 3 | 28 | 995 | 70 | 2059 | 0 |
| 4 | 0 | 1023 | 0 | 2059 | 0 |

第二次不是又读满 1023，因为还有 57 字节半行；第三次不是 995，因为文件只剩 `2059 − 1989 = 70` 字节。想核对第一行，宿主机可执行 `head -c 1023 README | tail -n 1 | wc -c`。若内容或行尾经过修改，先还原对输入文件的认识，再怀疑系统调用。**评分器并未逐项断言全部四个值，原样例仍有诊断价值。**

## 3. sysinfo：统计和复制是两项职责

`kernel/sysinfo.h` 给出的字段顺序是 `uint64 freemem`、`uint64 nproc`。在这里结构有 16 字节。系统调用本身的返回值表示成败；这 16 字节才是用户要求的数据。用户传进来的是一个**用户虚拟地址数值**。内核先在自己的局部 `struct sysinfo` 中收集结果，再借助当前进程页表复制到用户目标地址；不能把传入值强转成内核指针直接写字段。

### freemem：数空闲页，返回字节数

本分支分配器的 `kmem.freelist` 把空闲物理页串成链表，每个节点代表一整页。因此，统计思路是：

$$
\text{freemem}=\text{空闲链表节点数}\times\text{PGSIZE}.
$$

在本版普通页大小下 `PGSIZE = 4096`。不要乘 `sizeof(struct run)`；链表节点只是放在空闲页起始处的管理信息，不是可分配容量。也不要用 `PHYSTOP - end` 作为运行时空闲量——那反映初始化可供管理的范围，没有扣除已经分配出去的页。

`kalloc()` 和 `kfree()` 修改链表时使用 `kmem.lock`；统计遍历也应遵守同一保护约定。若不加锁，另一颗 CPU 可能刚把当前节点取走并覆盖其内容，你继续读 `next` 就不再是在读合法链表。只观察链表，不通过反复分配、释放来“测量剩余量”。

把统计函数放在 `kernel/kalloc.c`，通过内核函数声明供调用者使用，比把链表内部布局暴露给 `sysproc.c` 更贴合官方提示。计数结果的类型应和实验分支 `struct sysinfo` 的字段类型匹配。

详细分配器背景见 [LEC 4 课程资料](#/c/mit-6.s081-2020/lec/lec04?v=materials) §3.4–3.5。

### nproc：按 state，不按“正在用 CPU”

官方定义是 **`state != UNUSED`**。这意味着睡眠、可运行、正在运行及尚未回收的僵尸进程都应被计入；不能只数 `RUNNING`，也不能用 `pid != 0` 替代原要求。

统计遍历 `proc` 表，由 `kernel/proc.c` 提供函数。`proc.h` 已注明使用 `state` 时需要持有该进程的锁：检查一个表项时锁住它，读完后释放，再访问下一项。不需要把所有进程锁同时持有。

本分支 `kernel/proc.h` 的状态枚举没有新版常见的 `USED`；不要据此硬编码一份“允许计入的状态白名单”。按照实验分支实际的 `state != UNUSED` 判断即可。

### copyout：拿到地址不等于验证了内存

本分支的 `argaddr()` 取得指针参数数值，但不验证目标内存；地址转换与检查发生在 `copyout()` 及其调用的 `walkaddr()` 中。参照官方提示的 `sys_fstat()` → `filestat()`，按以下职责组织：

1. 提取用户目标地址，注意地址宽度，不能用 32 位整数截断。
2. 在内核局部结构中填好两个统计值。
3. 统计结束后释放相关锁，再复制整个结构到调用者的用户页表所描述的地址空间。
4. 检查复制结果；失败不能报告成功。按现有内核接口习惯，成功返回 0，失败返回 -1。

检查复制长度是否是**结构本身的大小**，不是指针大小。`copyout` 会按页分段，因此跨页缓冲区不能用“只验证起始地址”替代完整复制。

本分支的 `walkaddr` 检查地址上界、映射有效位和用户位，没有额外检查 `PTE_W`。不要把新版行为或“完整验证任意 C 指针”的承诺套到这里。跨页复制也不保证失败时撤销已复制的前半段；这不是要求你为本实验添加事务机制。

两项统计各自受其数据结构的锁保护，并不因此构成全系统某一时刻的原子快照。官方没有要求同时冻结全部进程和内存分配器。

<form class="rag-reel" id="info-split" tabindex="-1" aria-labelledby="info-split-title">
<div class="rag-toolbar">
<strong id="info-split-title">第一个字段写进去了，就能返回成功吗？</strong>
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
<figure class="diagram" id="info-split-full" title="全图 · 跨页只是地址上的相邻"><img src="assets/diagrams/info-split.svg" width="488" height="362" alt="假定从一张普通用户页的最后 8 字节开始写。两个 uint64 字段在虚拟地址上连续，不保证物理页相邻。" /></figure>
<p><strong>跨页只是地址上的相邻</strong>假定从一张普通用户页的最后 8 字节开始写。两个 uint64 字段在虚拟地址上连续，不保证物理页相邻。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="info-split-1" title="1 / 4　先算余量"><img src="assets/diagrams/info-split-1.svg" width="488" height="362" alt="目标起点到下一页还剩 8 字节。地址参数非零不能说明整个结构都能写。" /></figure>
<p><strong>先算余量</strong>目标起点到下一页还剩 8 字节。地址参数非零不能说明整个结构都能写。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="info-split-2" title="2 / 4　第一段落地"><img src="assets/diagrams/info-split-2.svg" width="488" height="362" alt="copyout 翻译当前页，只写前 8 字节，然后还要处理余下的 8 字节。" /></figure>
<p><strong>第一段落地</strong>copyout 翻译当前页，只写前 8 字节，然后还要处理余下的 8 字节。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="info-split-3" title="3 / 4　第二页存在"><img src="assets/diagrams/info-split-3.svg" width="488" height="362" alt="假设两个用户页都可用。第二次翻译后写完 nproc，才完成整个结构。" /></figure>
<p><strong>第二页存在</strong>假设两个用户页都可用。第二次翻译后写完 nproc，才完成整个结构。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="info-split-4" title="4 / 4　换一个页表再看"><img src="assets/diagrams/info-split-4.svg" width="488" height="362" alt="若第二页没有有效用户映射，前一段可能已经改变，调用仍须报告失败。这个接口不承诺事务式回滚。" /></figure>
<p><strong>换一个页表再看</strong>若第二页没有有效用户映射，前一段可能已经改变，调用仍须报告失败。这个接口不承诺事务式回滚。</p>
</div>
</div>
</form>

### 读懂 sysinfotest 的三组对照

在 xv6 运行 `sysinfotest`；若有失败，先确定最后一条诊断来自哪个函数。需要缩小范围时可以在用户端各阶段前后临时记录值，或在内核断点查看填好的结构、目标 VA 与 `copyout` 返回值，最后恢复测试原貌。下面逐条来自 **`user/sysinfotest.c`**，不是对普通操作系统的普遍保证。

| 测试函数 | 如何制造差异 | 观察与排查 |
|---|---|---|
| `testcall` | 先传栈上合法结构，再传 `0xeaeb0b5b00002f5e` | 前者不能失败，后者要返回 `-1`。若直接内核异常，先查是否当内核指针写了；若总成功，查是否忽略复制失败。 |
| `countfree` → `testmem` | 按页 `sbrk` 到失败，累计成功扩展的字节数 N；再撤销这些增长 | 耗尽时预期 `freemem = 0`，缩回后为 N。量纲是字节，不能把成功次数当 N。 |
| `testmem` 后半 | 在上述状态再增一页、再减一页 | 分别期待 `N − 4096`、N。只第一项对时，检查测的是动态链表还是开机常数。 |
| `testproc` | 先取基线 P，再 `fork`，最后父进程 `wait` | 子进程里应读到 `P + 1`，父进程回收后应恢复 P。不是比较 PID，也不是在父子未同步时随便采两次样。 |

**为什么这一次恰好少一页，而平时不一定？** `kernel/vm.c:uvmdealloc` 撤销的是叶映射并按需释放数据页。刚才遍历增长建好的中间页表页并不随那次缩回全部销毁。在该测试已经走过的区间再次增一页，通常不需新建中间表。换成首次跨过一个还没有下级页表的边界，总消耗可能多于 4096 字节。

**一个额外反例。** 如果 `freemem` 正确、`nproc` 却总是调用前的旧值，先把目标结构的两个字段都设成容易识别的不同初值。复制了 8 字节的指针大小就会只覆盖第一个字段；若两个字段都被覆盖但第二个偏小，再查 `state` 和锁。这个实验只测基本返回和计数，不提供严格并发快照保证。

## 4. 分层定位问题

| 现象 | 优先检查 |
|---|---|
| `trace.c` 或 `sysinfotest.c` 编译失败 | 用户原型、结构前置声明、包含关系 |
| 链接时缺系统调用符号 | `usys.pl` 是否生成对应桩 |
| xv6 找不到用户测试程序 | `UPROGS`、是否重新生成镜像 |
| 内核输出 unknown sys call | 调用号、分派表、处理函数是否接齐 |
| 所有进程都被追踪 | 是否把掩码错放在全局变量中 |
| 当前程序能追踪，后代不能 | `fork` 的继承时机与字段复制 |
| 掩码为 read，却输出其他调用 | 位检查是否只保留了目标位 |
| 返回值看起来像参数 | 打印是否发生在处理函数返回之前 |
| 空闲量差 4096 倍 | 返回的是页数还是字节数 |
| 进程数偏小 | 是否漏计 SLEEPING、RUNNABLE 或 ZOMBIE |
| 传入不合法缓冲区导致内核异常 | 是否直接解引用用户地址、是否检查 `copyout` 结果 |

## 5. 验收边界与自测

**官方验收：** 先核对实验说明中的四组 `trace` 场景，再运行 `sysinfotest`，确认打印 `sysinfotest: OK`，最后完成全部 `make grade` 测试。命令输入位置要分清：`trace`、`grep`、`usertests`、`sysinfotest` 在 xv6 shell 内运行；`make qemu`、`make grade` 在宿主机实验目录运行。通用收尾见[公共资料 →「实验的共同验收与提交步骤」](#/c/mit-6.s081-2020)。

### 评分器的观察窗口

在宿主机可以分别用 `make GRADEFLAGS=trace grade` 和 `make GRADEFLAGS=sysinfotest grade` 定位，再以完整的 `make grade` 收尾。`grade-lab-syscall` 各项如下，分值合为 35，是脚本列项，不作课程总成绩比例解释。

| 脚本项目 | 分值 | 断言 |
|---|---:|---|
| `trace 32 grep` | 5 | 查带 PID 的 `read` 返回 1023、966、0 的行首模式。没有单独查 70，也没有穷举所有不该出现的调用。 |
| `trace all grep` | 5 | 另查 `trace → 0`、`exec → 3`、`open → 3`、`close → 0` 以及上述三个 `read` 模式。实际日志格式是原题中的 `->`。 |
| `trace nothing` | 5 | 单独启动环境运行不带 `trace` 的 `grep hello README`，不应有 ` syscall ` 追踪行。 |
| `trace children` | 5 | 在它启动的环境中查 `3: syscall fork -> 4`、PID 5 与 6 各自的正返回模式、某次 `fork -> -1`，还要有 `ALL TESTS PASSED`。 |
| `sysinfotest` | 14 | 查 `sysinfotest: OK` 行首，并排除脚本指定的 `.* FAIL .*` 模式。自己阅读时仍要检查前面是否已报错。 |
| `time` | 1 | `time.txt` 去首尾空白后为十进制数字，填实际整数小时。 |

`gradelib.py` 中 `r.match` 按行匹配，并非比较整段输出。`user/usertests.c:forkforkfork` 在后代中重复创建进程；创建失败也有明确的返回路径，不能一失败就跳过追踪。官方长样例是一次运行，评分脚本中的具体 PID 则来自它自己的启动顺序。两者都不是要填进内核的常数。

### 评分之外，再查这些边界

- `trace` 掩码为 0 时不输出；只设置某一位时不误选更低位；开启追踪后，未追踪的 shell/独立进程不受影响。
- 子进程继承后自行修改掩码，不影响父进程；`exec` 后追踪继续；表槽复用不残留旧状态。
- `sysinfo` 使用合法结构缓冲区时成功；目标完全未映射，或结构跨到未映射的下一页时，应让复制错误返回用户态，而不是使内核崩溃。两页均有合法用户映射的跨页目标，应能完整复制。
- 观察分配和释放物理页前后的空闲量，以及 fork、退出、wait 回收前后的进程计数。同步父子后再比较，不要把调度瞬间的变化误判为计数错误。页表等额外分配也会影响 `freemem`，不能无条件断言任意 `sbrk(PGSIZE)` 都恰好减少一页。

<details><summary>为什么复现了前两次 read，却不能断言 grep 已读完整份 README？</summary>

1023 加 966 只到 1989，还差 70。即使找到了评分脚本要求的若干行，仍要结合原文件长度、最后一次非零返回与随后的 EOF 判断。

</details>

<details><summary>为什么不把 trace 掩码保存在用户空间的全局变量中？</summary>

内核分派需要可靠的每进程状态；用户变量既不是内核的 `proc` 字段，也会随 exec 的用户映像替换而消失。实验要求通过系统调用设置内核维护的状态。

</details>

<details><summary>为什么 trace 自身能出现在新启用的追踪输出中？</summary>

处理函数先保存新的掩码，公共分派路径在它返回后再检查当前掩码；若包含 trace 对应位，就能输出这次调用的返回值。

</details>

<details><summary>进程已 exit，但父进程还没 wait，nproc 应不应该包含它？</summary>

如果其状态仍为 ZOMBIE，就要包含。官方统计标准是非 UNUSED，而不是“还在执行用户指令”。

</details>

<details><summary>为什么只拿到 sysinfo 的地址还不够？</summary>

地址参数只是数值。它是否映射到用户可访问页、整个结构范围能否复制，需要依靠用户页表和 copyout；起始地址合法也不能推出下一页合法。

</details>

## 6. 两项选做如何确定观察点

- **追踪参数**：用一次 `read` 区分输入的 `a0` 与返回的 `a0`，再考虑 `exec` 成功后旧用户指针指向的映像是否还存在。不同调用的整数、指针与字符串不能一概当 `%s` 读。不要为打印参数增加新的用户态访问故障。
- **平均负载**：先写明统计对象、采样间隔与窗口。给一个忙进程和一个主要睡眠的进程各留一段观察时间，预测两个指标如何变化；`nproc` 本身不是负载平均值。原题未规定具体公式，也没有把这两个挑战列入测试。

## 来源与许可

- MIT 6.S081 Fall 2020 课程团队，[System calls](https://pdos.csail.mit.edu/6.S081/2020/labs/syscall.html)，[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。[实验说明](#/c/mit-6.s081-2020/lab/syscall?v=zh)保留要求、示例和提示；本页的诊断问题、算例、图与自测为编者创作。
- 静态核对：`git://g.csail.mit.edu/xv6-labs-2020` 的 `syscall`，`8813049eec419b343e7ccd8d72e36491053e0903`。重点为 `Makefile`、`README`、`grade-lab-syscall`、`gradelib.py`、`user/{trace,grep,sysinfotest,usertests}.c`、`user/usys.pl`、`kernel/{syscall,proc,sysinfo}.h`、`kernel/{syscall,sysproc,proc,exec,kalloc,file,vm,printf}.c`。xv6 源码版权归 Frans Kaashoek、Robert Morris、Russ Cox 与 MIT，按仓库 `LICENSE`（MIT）授权。
- README 数据按分支原文件的字节和换行位置计算。未运行 QEMU、`sysinfotest`、评分或提交命令。
