---
source: 2020 mmap 官方实验页；官方 xv6-labs-2020 mmap 分支提交 82bc3d5ee6564de79889bdd146c580399bdf04e6
license: 编者自主讲解；题面 CC BY 3.0 US，核对源码独立采用 MIT 许可
status: 机制、阶段目标、测试阅读与排错指导；已静态核对实验分支，未实现或运行实验
---

# mmap：文件只有 6144 字节，为什么能查两页？

**文件有 6144 个 `A`，进程映射三页，关闭 fd，把前两页全改成 `Z`，只解除这两页。** 此时文件从哪里开始写？写 6144 还是 8192 字节？尚未碰过的第三页还有谁负责？`user/mmaptest.c` 检查了其中一些结果，却没有替你决定每一条边界策略。

先分清两个范围：虚拟地址中已承诺的区域，以及文件中确实存在的字节。第一次合法访问才需要物理页；一条没有物理页的映射仍能让文件保持存活。

先读[实验说明](#/c/mit-6.s081-2020/lab/mmap?v=zh)。下面是编者的设计推导，不是可直接粘贴的实验答案；官方范围以实验说明为准。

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

## 1. 把三类状态分开

| 状态 | 回答的问题 | 谁维护 |
|---|---|---|
| VMA 元数据 | 这个地址是否合法、对应哪个文件、可以怎样访问？ | 进程的映射区域表 |
| 页表中的叶 PTE | 这一页现在是否驻留、对应哪个物理页、硬件准许什么访问？ | 页表及缺页处理 |
| 打开文件对象 | 文件是否仍存活、普通 read/write 的位置在哪里？ | `struct file`、引用计数及 inode |

VMA 存在而 PTE 不存在，是惰性映射的正常状态。PTE 存在也不意味着该页归普通堆管理。把这两点弄混，常会表现为“第一次 mmap 成功，退出时却 panic”。

可以用下面的最小状态链理解一个页：

```text
登记 VMA（尚无数据页）
        ↓ 首次合法访问
分配、清零、按文件位置读入、建立 PTE
        ↓ munmap 或 exit
按共享策略写回 → 解除 PTE、释放页 → 更新或移除 VMA
```

若某页从未被访问，它可以从第一步直接走到解除映射，不需要先读入再丢弃。

## 2. 按实验分支阅读关键文件

本次静态核对的是官方 `xv6-labs-2020` 的 **`mmap` 分支**，提交 `82bc3d5ee6564de79889bdd146c580399bdf04e6`（2020-10-28，提交说明 `mmap lab`）。它是待你补全的起始代码，不是实验解答，也不是公共资料中的 `e23d53f` 教材参考树。[C1]

| 文件 | 读时要找什么 |
|---|---|
| `user/mmaptest.c` | 每个测试到底触发了哪些访问、关闭、解除映射和 fork？ |
| `kernel/fcntl.h` | `LAB_MMAP` 下已提供的 `PROT_*`、`MAP_*` 常量。 |
| `user/user.h`、`user/usys.pl`、`kernel/syscall.h`、`kernel/syscall.c` | 两个新系统调用如何接入；地址参数与整数参数的宽度。 |
| `kernel/proc.h`、`kernel/proc.c` | VMA 的存放位置，初始化、fork、exit 与页表回收。 |
| `kernel/trap.c` | 用户缺页入口，异常返回时重试原来的指令。 |
| `kernel/vm.c` | `walk`、`mappages`、`uvmunmap`、`uvmcopy`、`freewalk` 的现有假设。 |
| `kernel/file.h`、`kernel/file.c` | 文件引用计数、`file->off`、普通读写与日志分块。 |
| `kernel/fs.c` | `readi`、`writei` 的显式文件偏移、inode 锁和短读语义。 |
| `Makefile`、`grade-lab-mmap` | 用户程序如何进入镜像，评分器实际检查哪些成功行。 |

起始分支没有 mmap/munmap 的用户声明、调用桩、调用号和内核分派项，也尚未把 `_mmaptest` 放入 `UPROGS`。应沿已有系统调用路径接通，而不是假设下载下来的测试已经能运行。

接通后先不追缺页。宿主 `make qemu`，在 xv6 输入 `mmaptest`，看 `test mmap f` 后是系统调用未知、`mmap (1)` 返回失败，还是第一次 `_v1` 访问出错。若系统调用已经登记，在 `argraw` 对照第 0–5 个参数与 `a0–a5`；`argint` 取 32 位，`argaddr` 拿原始 64 位地址，后者并不验证用户指针。内核分派结果也是 `uint64`。若返回地址位于高处，先比较用户拿到的完整值与 VMA 起点，别用只能显示部分位数的整数输出下结论。`sysfile.c:22` 的 `argfd` 是该文件内的静态函数，只检查 fd 范围及槽位，不能证明对象就是允许这种映射的普通文件。

## 3. VMA 记录的是区域承诺

先用自然语言写清一条 VMA 至少需要表达什么，再决定 C 字段名字：

- 这一项是否使用中；
- 虚拟起点与有效范围；
- 访问权限和共享／私有策略；
- 持有引用的 `struct file *`；
- 当前虚拟起点对应的文件位置。

原页建议每进程固定 16 项即可。选择地址时，既要避免已有 VMA，也要避免程序、栈、堆、`TRAPFRAME` 和 `TRAMPOLINE`；不能只检查“当前没有 PTE”，因为另一条惰性 VMA 可能已经预订了那里。

### 字节范围和页面范围不是一回事

`length` 的单位是字节；分配、映射、释放的单位是 4096 字节页。需要清楚区分请求长度与页向上取整后的覆盖范围，避免整数溢出、零长度进入页表循环，以及对尾页写回过多字节。具体字段可以不同，但所有路径必须采用同一种范围约定。

### 不要随手扩大 p->sz

起始分支的 `uvmcopy` 假设 `[0, sz)` 中每页都存在，`uvmfree` 也用这个连续范围释放内存。若把一个远处的 mmap 终点直接写入 `p->sz`，会把中间空洞误报为已分配内存，导致 fork 或释放失败。

一种清晰的思考方式是分别描述普通进程内存和映射区域，并明确各自负责哪些页的复制与清理。无论选择什么布局，都要检查“普通内存增长是否会撞上 VMA”和“最后回收页表前是否还有映射叶子”。这里不规定唯一的地址放置算法。[C1: `vm.c`、`proc.c`、`memlayout.h`]

**登记反例。** 同一 fd 连续映射两次，两次都不触碰，直到两条 VMA 都登记完。若选址只查 PTE，这两个空区间就可能重叠。记录两条半开区间及文件引用变化，再只解除第一条，第二条仍须能首次缺页。再试把自己设计的表填满，观察失败路径有没有留下幽灵区间或额外文件引用；16 是题面建议，不是强制容量或隐藏评分断言。`filedup` 对存活对象是加一，不是再分配 fd；检查失败后是否需要抵消已经取得的那一份。

## 4. 最容易错的地方：三个 offset

本实验可以假设 mmap 的输入 `offset = 0`，**不等于后续每次读文件都从 0 开始**。

设一条 VMA 的当前虚拟起点为 $s$，它对应的文件位置为 $o$。发生缺页的虚拟地址为 $a$，所属页起点为 $p=\operatorname{PGROUNDDOWN}(a)$。在页对齐的 VMA 中，该页应从文件位置

$$
o + (p-s)
$$

开始装入。页内偏移 $a-p$ 则用于访问这页中的某个字节。

| 名字 | 意义 | 会被什么改变 |
|---|---|---|
| mmap 输入 `offset` | 初次映射的文件起点；本题为 0 | 由调用参数给定 |
| VMA 当前文件起点 $o$ | 当前剩余区域的起点对应文件哪里 | 解除前缀后需要相应调整 |
| `file->off` | 普通 `read`/`write` 的流式读写游标 | 成功的普通读写；同一打开对象的持有者共享 |

`fileread` 和 `filewrite` 使用并推进 `file->off`；`readi`、`writei` 接收显式偏移。用户可能先访问第三页，再访问第一页，还可能在同一 fd 上做普通读写。因此，不能把缺页处理写成“从当前文件游标读下一页”。也不要为了写回临时修改共享的 `file->off`。[C1: `file.c` 104–180、`fs.c` 451–517]

这个错误在两个文件测试中尤其明显：程序刚向文件写了 5 字节，普通游标已经在 5；但 `mmap(..., offset=0)` 仍应读出开头的 `12345` 或 `67890`。

### 让错误的偏移无法蒙混过关

原测试的前一页半都是 `A`，读错页有时也会读出 `A`。编者练习用**四页不同首字节**的文件 `A/B/C/D`，在虚拟 `0x40000` 建立四页映射，先读 D，再解除首两页。此时 `s=0x42000`、`o=8192`。第一次读 `0x42011`，所在页从文件偏移 8192 开始，访问的具体字节是 `8192+17=8209`。若得到 A，检查前缀推进；若结果随普通 `read` 改变，追共享的 `file->off`。然后只解除末页，确认 C 还在。课堂背景：[LEC 24 · 75:00 流式游标](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4500)。

<form class="rag-reel" id="mmap-basis" tabindex="-1" aria-labelledby="mmap-basis-title">
<div class="rag-toolbar">
<strong id="mmap-basis-title">先读 D 再读 C：删去前缀后的偏移</strong>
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
<figure class="diagram" id="mmap-basis-full" title="全图 · 起点变了，对应关系不变"><img src="assets/diagrams/mmap-basis.svg" width="480" height="360" alt="图上方是页首文件偏移，下方是虚拟地址，蓝线为当前 VMA。删除 A 和 B 后，新的第一张页仍须读到 C。" /></figure>
<p><strong>起点变了，对应关系不变</strong>图上方是页首文件偏移，下方是虚拟地址，蓝线为当前 VMA。删除 A 和 B 后，新的第一张页仍须读到 C。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mmap-basis-1" title="1 / 5　登记四个页的范围"><img src="assets/diagrams/mmap-basis-1.svg" width="480" height="360" alt="页首相隔 4096 字节。虚线只表示文件对应关系，还没访问的虚拟页不需要物理页。" /></figure>
<p><strong>登记四个页的范围</strong>页首相隔 4096 字节。虚线只表示文件对应关系，还没访问的虚拟页不需要物理页。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mmap-basis-2" title="2 / 5　打乱访问顺序"><img src="assets/diagrams/mmap-basis-2.svg" width="480" height="360" alt="先访问 D。内核应直接定位文件偏移 12288，不需要先读前三页，也不能依赖普通读写游标。" /></figure>
<p><strong>打乱访问顺序</strong>先访问 D。内核应直接定位文件偏移 12288，不需要先读前三页，也不能依赖普通读写游标。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mmap-basis-3" title="3 / 5　删掉两个从未驻留的页"><img src="assets/diagrams/mmap-basis-3.svg" width="480" height="360" alt="前缀没有数据页可释放，VMA 仍要缩小。现在起点是 0x42000，其对应的文件偏移是 8192。" /></figure>
<p><strong>删掉两个从未驻留的页</strong>前缀没有数据页可释放，VMA 仍要缩小。现在起点是 0x42000，其对应的文件偏移是 8192。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mmap-basis-4" title="4 / 5　从新起点再算一次"><img src="assets/diagrams/mmap-basis-4.svg" width="480" height="360" alt="页首等于当前虚拟起点，相对位移为零。0x42011 在这页内的偏移为 17，文件位置就是 8209。" /></figure>
<p><strong>从新起点再算一次</strong>页首等于当前虚拟起点，相对位移为零。0x42011 在这页内的偏移为 17，文件位置就是 8209。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="mmap-basis-5" title="5 / 5　只解除末页"><img src="assets/diagrams/mmap-basis-5.svg" width="480" height="360" alt="移除 D 时回收它的驻留页。左端并没有再移动，C 仍对应原文件的第三页。" /></figure>
<p><strong>只解除末页</strong>移除 D 时回收它的驻留页。左端并没有再移动，C 仍对应原文件的第三页。</p>
</div>
</div>
</form>

## 5. 缺页路径：先判定，再分配，再发布

一个好检查点是：**缺页处理返回后，CPU 能否重试同一条指令，且只获得 VMA 允许的访问？**

按下面的问题审视自己的路径：

1. 异常是用户数据访问缺页吗？故障地址属于哪条有效 VMA？读写类型是否被该 VMA 允许？不属于映射、或写只读区域，都不能被“补一页”掩盖。
2. 这是尚未驻留的页，还是一个已存在 PTE 的保护错误？不要把任何异常都交给 `mappages`；它会拒绝重复映射。
3. 分配成功后是否先把页清零？再使用正确的文件偏移、持有 inode 锁，通过 `readi` 把文件内容读入。
4. 传给 `readi` 的地址究竟是内核地址还是用户虚拟地址？新页由内核填充时，要与 `user_dst` 的选择一致；不能把尚未映射的用户地址当作有效目的地。
5. 短读是否保留剩余的零？真正的读错误或页表分配失败是否释放了本次新分配的页？失败后不要留下一个看似可用但内容未初始化的 PTE。
6. 建立映射时是否设置了用户访问位与所需读写位，并避免无故授予执行权限？成功后返回用户态重试；不要照抄 `ecall` 路径中的 `epc += 4`。

### 为什么清零在本题中直接影响结果

`makefile` 实际只写出 **1.5 页的 `A`**，`_v1` 却检查两页：前 1.5 页为 `A`，最后半页必须为 0。测试源码上方注释说“文件含 1.5 页 A 和半页零”，但函数体没有写最后半页；这是映射时短读后零填充的效果，不能按注释误读文件长度。[C1: `mmaptest.c` 33–77]

本题的这项尾页检查，不应扩展为“已经实现真实 Unix 对任意 EOF 之外访问的全部规则”。

若文件只有这 6144 字节，第二页从偏移 4096 开始，向 `readi` 请求 4096 只应拿到 2048；`p[6143]` 应是 `A`，`p[6144]` 与 `p[8191]` 为零。`fs.c` 中 `readi` 对 `off > size` 或加法回绕返回 0，对跨尾部的正常读取截短长度，遇复制错误则返回 -1。先验证偏移计算和到 `uint` 的转换，再解释短读。设断点看 `readi` 的 `user_dst`、`off`、返回值和最终 PTE，能分开“从错误的文件位置读”和“读对了却未清尾”。

**注意版本上限。** 惰性映射大于物理内存的文件是动机，不是这棵实验树能构造的常规文件样本。`fs.h` 的 `BSIZE=1024`、`NDIRECT=12`，一个间接块有 256 项，最大文件只有 `(12+256)×1024 = 268 KiB`；`memlayout.h` 标出的 RAM 是 128 MiB。不要把另一个实验的大文件扩展当作这里的前置条件。

<form class="rag-reel" id="mmap-eof" tabindex="-1" aria-labelledby="mmap-eof-title">
<div class="rag-toolbar">
<strong id="mmap-eof-title">6144 字节的文件：尾页读入与共享写回</strong>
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
<figure class="diagram" id="mmap-eof-full" title="全图 · 小格看字节，大括线看页"><img src="assets/diagrams/mmap-eof.svg" width="480" height="360" alt="按 mmaptest 的 read/write 场景，文件里只有六个块。映射覆盖十二个块的位置，测试先读前八格。" /></figure>
<p><strong>小格看字节，大括线看页</strong>按 mmaptest 的 read/write 场景，文件里只有六个块。映射覆盖十二个块的位置，测试先读前八格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mmap-eof-1" title="1 / 5　先看文件实际大小"><img src="assets/diagrams/mmap-eof-1.svg" width="480" height="360" alt="makefile 循环只写了六块 A。虚拟地址已经预订三页，没有要求在 mmap 里把它们全部读入。" /></figure>
<p><strong>先看文件实际大小</strong>makefile 循环只写了六块 A。虚拟地址已经预订三页，没有要求在 mmap 里把它们全部读入。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mmap-eof-2" title="2 / 5　从偏移零读入"><img src="assets/diagrams/mmap-eof-2.svg" width="480" height="360" alt="第一页 4096 字节完整存在。此时第二页仍可没有有效 PTE。" /></figure>
<p><strong>从偏移零读入</strong>第一页 4096 字节完整存在。此时第二页仍可没有有效 PTE。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mmap-eof-3" title="3 / 5　下一页不足四块"><img src="assets/diagrams/mmap-eof-3.svg" width="480" height="360" alt="从文件偏移 4096 只读到 2048 字节。新页预先清零，未被文件数据覆盖的半页保持为零。" /></figure>
<p><strong>下一页不足四块</strong>从文件偏移 4096 只读到 2048 字节。新页预先清零，未被文件数据覆盖的半页保持为零。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mmap-eof-4" title="4 / 5　把前两页都写成 Z"><img src="assets/diagrams/mmap-eof-4.svg" width="480" height="360" alt="程序按映射大小改写了前八格，包括原来为零的两格。只检查内存看不出文件是否已经更新。" /></figure>
<p><strong>把前两页都写成 Z</strong>程序按映射大小改写了前八格，包括原来为零的两格。只检查内存看不出文件是否已经更新。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="mmap-eof-5" title="5 / 5　演示一种不扩文件的策略"><img src="assets/diagrams/mmap-eof-5.svg" width="480" height="360" alt="解除前两页前，按本版 filewrite 的保守预算分三段写原有六格。第三页没有 PTE，但 VMA 还没全部解除。" /></figure>
<p><strong>演示一种不扩文件的策略</strong>解除前两页前，按本版 filewrite 的保守预算分三段写原有六格。第三页没有 PTE，但 VMA 还没全部解除。</p>
</div>
</div>
</form>

### 权限有两道判断

文件能否被写回，与当前页能否被程序写，是两回事：

- 只读打开的文件可以创建 **可写 `MAP_PRIVATE`** 映射，因为私有修改不写回；测试明确要求这一点。
- 只读打开的文件不能创建 **可写 `MAP_SHARED`** 映射，因为它会绕过文件的写入限制；测试要求 mmap 直接失败。
- 映射被允许之后，PTE 仍要兑现 `prot`。不要为了“先让测试跑起来”把所有页都设为可写。

本分支测试只使用 `PROT_READ` 与 `PROT_READ | PROT_WRITE`，没有单独使用 `PROT_WRITE`。题面允许只写参数，但本任务无需实现测试没有使用的特性；若自行扩展，须额外核对 RISC-V 页权限编码，不能把仅设置 `PTE_W` 当成已验证方案。

## 6. munmap：先处理数据，再缩小承诺

`munmap` 有两个工作对象：已经驻留的页面，以及不管是否驻留都存在的 VMA。只做其中之一都不完整。

### 没有 PTE 不一定是错误

起始分支 `uvmunmap` 的前提是“映射必须存在”，找不到中间页表或有效 PTE 会 panic。惰性映射不满足这个前提。应在映射清理路径中识别尚未分配的页，或有意识地调整底层函数的契约；不要为了跳过空洞而吞掉非叶 PTE、错地址等真正错误。

`test not-mapped unmap` 解除的是**VMA 内尚未访问的第三页**，不是要求接受任意从未登记过的地址。跳过该页的数据回收后，仍然要更新 VMA 和文件引用。[C1: `mmaptest.c` 158–199]

### 前缀、后缀和全部解除

用区间 `[s,e)`、文件起点 $o$ 表示当前 VMA。下面只是页对齐范围的状态推导：

| 操作 | 剩余虚拟区间 | 剩余文件起点 | 文件引用 |
|---|---|---|---|
| 删除前缀 `[s,u)` | `[u,e)` | $o+(u-s)$ | 保留 |
| 删除后缀 `[u,e)` | `[s,u)` | $o$ | 保留 |
| 删除全部 `[s,e)` | 无 | 无 | 释放这一条 VMA 的引用 |

例如原映射三页，文件起点为 0；解除前两页之后，第三页仍对应文件偏移 8192。若只移动虚拟起点而忘记推进文件起点，后来访问第三页就会错误地读到文件第一页。

处理被删除页时，先用**原来的区域信息**确定写回位置，再调整剩余区域。不要先改 `s`，又拿新 `s` 计算旧页偏移。原页允许删除后缀；当前 `mmaptest.c` 没有单独覆盖“只删除末尾但保留前段”的用例，仍应按题面处理它。

### 共享写回的四个条件

1. **策略正确。** `MAP_PRIVATE` 修改不写回。`MAP_SHARED` 的可写页需要写回；只读映射不能因此绕过文件写权限。
2. **时机正确。** 写回必须发生在释放物理页和释放最后文件引用之前。无驻留页就没有该页的内存修改可写回，不必为解除映射额外触发缺页。
3. **位置与长度正确。** 文件偏移用 VMA 推导；地址种类与 `writei` 的 `user_src` 一致。区分页长、映射有效字节和文件现有长度，避免把尾页补零无意写成文件扩展。测试的 dirty 检查只读回原来的 1.5 页，不证明任意 EOF 扩展策略正确。
4. **文件系统协议正确。** `filewrite` 的可借鉴部分包括 inode 锁和日志事务分块；它本身使用流式 `file->off`，不宜原样套用。不要假设一页或整个 VMA 一定能放进一次日志事务。核对短写／错误，再按自己的失败策略清理，不能悄悄宣称写回成功。

原页允许省略 `D` 位优化，即对可写共享映射的驻留页做保守写回。`test mmap dirty` 检查修改是否回到文件，**没有检查你是否读取了硬件 `D` 位**。课程起始 `riscv.h` 也没有现成的 `PTE_D` 宏，不能把后续版本的宏当作已经存在。

### 写一页要进几次日志事务？

按 `file.c:filewrite` 的保守预算，`param.h` 中 `MAXOPBLOCKS=10`，单次片段上限是 `((10−1−1−2)/2)×1024 = 3072` 字节。若按页处理，并选择**仅写映射与原有文件字节的交集**，开头例子可拆为 `[0,3072)`、`[3072,4096)`、`[4096,6144)` 三个片段；文件末尾以外那半页不写。这是按该策略的推演，并非题面要求固定三次磁盘提交。`begin_op` / `end_op` 为每次操作留日志空间，并发时还可能组提交。对照 [LEC 15 · 72:00 大写入拆分](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t4320)。

`fs.c:writei` 要求 inode 锁，`off > size` 会失败，结束位置越过当前大小又可能延长文件。若从内核直接映射取数，别让 `user_src` 把地址再送进用户 `copyin`；若用用户 VA，PTE 必须仍在。对每段比较请求长度与实际返回值。本分支的 `filewrite` 在短写时停止并返回错误，不能按其他版本的 `panic` 推理。用调试文件让第二段失败：第一段可能已提交，`munmap` 不应伪报整段成功；检查是否留下可重试的页和文件引用、是否释放 inode 锁并配平 `end_op`。题面没有规定多段写回的原子回滚。独立做一次 `fstat` 比较文件大小，再从偏移 4095 附近读回不同哨兵，比只检查一整片相同的 `Z` 更有辨别力。

## 7. close、fork、exit：谁还拥有文件和页？

### close 后映射继续有效

把 `fd` 仅仅存进 VMA 是不够的：`close(fd)` 之后，这个整数槽可以被复用来打开另一个文件。VMA 应持有自己的 `struct file` 引用，不依赖 fd 槽仍然有效。

以一次打开、一条映射为例，忽略其他持有者：

| 时刻 | fd 表持有的引用 | VMA 持有的引用 | 结果 |
|---|---:|---:|---|
| open 后 | 1 | 0 | 文件可用于系统调用 |
| mmap 成功后 | 1 | 1 | 两个独立的持有者 |
| close 后 | 0 | 1 | 映射仍可缺页读文件 |
| 整条映射解除后 | 0 | 0 | 最后引用可关闭 |

部分 munmap 不应关闭这个引用；同一文件映射两次，需要两条 VMA 各自拥有引用。测试还会 `unlink` 文件名：删除名字不等于销毁仍被打开对象持有的 inode。[C1: `filedup`、`fileclose`、`iput`；`mmaptest.c` 203–238、259–269]

### fork 继承区域，不要求共享物理页

子进程需要自己的 VMA 表项以及相应的文件引用。父子任一方解除映射，不应修改另一方的 VMA；复制一个指针值本身不会增加引用计数。

题面允许子进程缺页时重新分配、从文件装入物理页，因此本实验无需先完成共享物理页管理或 COW。`fork_test` 也没有验证“fork 前父进程的私有脏页如何成为子进程的初始内容”：它使用只读共享映射。不要把测试允许的简化宣称为完整 POSIX fork/mmap 实现。

如果自己扩展到私有脏页继承，必须保留 fork 时的内容，直接复制页也可以；**COW 是优化手段，不是 `MAP_PRIVATE` 的定义**。若选择共享物理页方案，才需要进一步讨论页引用计数、最后一次释放和私有写隔离，那已经超出基础解法的要求。

### 把 fork_test 的引用数算一遍

`mmaptest.c:fork_test` 与前半组不同，重新创建文件，打开后立即 `unlink`，但没有在 `fork` 前关闭 fd。同一个打开对象被映射两次。父只先读 `p1` 第二页；`fork` 时普通 fd 复制和两条 VMA 的继承是**三份**新增引用。子运行 `_v1(p1)` 后只解除第一页，仍保留该 VMA 的后半，随后直接退出。子 `exit` 才放弃三份。用 `filedup`、`fileclose` 断点按文件对象地址过滤，忽略管道、控制台等其他对象；别把 `file.ref`、`inode.ref` 与目录 `nlink` 当成同一计数器。

<form class="rag-reel" id="mmap-ref" tabindex="-1" aria-labelledby="mmap-ref-title">
<div class="rag-toolbar">
<strong id="mmap-ref-title">fork_test：删了一页，为什么仍有六份？</strong>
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
<figure class="diagram" id="mmap-ref-full" title="全图 · 数线，不数格"><img src="assets/diagrams/mmap-ref.svg" width="480" height="360" alt="左右各持有一个 fd、两条 VMA。这里按每条映射单独持有 file 的方案推演；蓝格表示区域，非驻留状态。" /></figure>
<p><strong>数线，不数格</strong>左右各持有一个 fd、两条 VMA。这里按每条映射单独持有 file 的方案推演；蓝格表示区域，非驻留状态。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mmap-ref-1" title="1 / 5　先删文件名再映射"><img src="assets/diagrams/mmap-ref-1.svg" width="480" height="360" alt="父进程还持有 fd。虽然只有 p1 的第二页先被触碰，p1 和 p2 两条映射都要持有引用。" /></figure>
<p><strong>先删文件名再映射</strong>父进程还持有 fd。虽然只有 p1 的第二页先被触碰，p1 和 p2 两条映射都要持有引用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mmap-ref-2" title="2 / 5　别漏掉普通描述符"><img src="assets/diagrams/mmap-ref-2.svg" width="480" height="360" alt="fork 的既有逻辑会复制 fd；再给继承的每条映射计一份。两类持有加在一起从三变六。" /></figure>
<p><strong>别漏掉普通描述符</strong>fork 的既有逻辑会复制 fd；再给继承的每条映射计一份。两类持有加在一起从三变六。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mmap-ref-3" title="3 / 5　孩子只退了第一页"><img src="assets/diagrams/mmap-ref-3.svg" width="480" height="360" alt="子进程 p1 剩下第二页，依然要用这个文件。按整条 VMA 计数，此时没有可撤销的引用。" /></figure>
<p><strong>孩子只退了第一页</strong>子进程 p1 剩下第二页，依然要用这个文件。按整条 VMA 计数，此时没有可撤销的引用。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mmap-ref-4" title="4 / 5　子进程先退出"><img src="assets/diagrams/mmap-ref-4.svg" width="480" height="360" alt="孩子退出时清理仍存的两个区域和 fd。父进程的映射必须仍能读，包括它之前未碰过的 p2。" /></figure>
<p><strong>子进程先退出</strong>孩子退出时清理仍存的两个区域和 fd。父进程的映射必须仍能读，包括它之前未碰过的 p2。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="mmap-ref-5" title="5 / 5　最后一份才有清理资格"><img src="assets/diagrams/mmap-ref-5.svg" width="480" height="360" alt="父进程退出后图中持有归零；文件对象可回收，inode 则还要按自己的引用和链接数决定存活。" /></figure>
<p><strong>最后一份才有清理资格</strong>父进程退出后图中持有归零；文件对象可回收，inode 则还要按自己的引用和链接数决定存活。</p>
</div>
</div>
</form>
### exit 应复用解除映射的规则

退出时要清理所有 VMA：写回所需的共享页、解除驻留页、释放文件引用。不能只在进程结构最终回收时清零 VMA 数组，否则会丢失写回机会或泄漏引用。

尤其注意执行上下文：`exit` 后半段会持有进程锁；文件 I/O、inode 睡眠锁以及 `begin_op` 可能等待。把可能睡眠的映射清理放在合适的退出阶段，不要塞进持有自旋锁的 `freeproc` 路径。`freewalk` 开始递归回收页表之前，所有 mmap 叶映射必须已经解除。[C1: `proc.c` 140–203、336–400；`vm.c` 261–289]

新进程初始化、失败回滚和进程槽复用也应与 VMA 的所有权配套：取得了什么引用，失败时就释放什么；不能把已经释放过的表项留给下一次清理。

再检查三条不容易在正常 `munmap` 上暴露的路径：

1. `fork` 的 `uvmcopy` 失败时，`freeproc(np)` 在持子进程锁时运行。如果已经复制了 VMA，逐项核对哪些 `filedup` 已完成；避免在可失败的准备工作以前就引入需要睡眠的回滚。未发布的孩子不能把父亲的共享脏页再写一遍。
2. `exec.c` 成功替换地址空间时会直接释放旧表，不调用 `exit`；失败时 `bad` 只释放临时新表。若自己的布局在 `sz` 外建叶，成功替换前后须知道怎样清旧叶，失败不能误删原映射。原 `fork_test` 没有覆盖这一交互。
3. 惰性文件页可能让 `readi` 睡眠。若自行扩展 `copyout` 使其也能调入文件页，`fileread` 在持 inode 锁时进入 `readi → either_copyout`，目标若又是同一文件的空页，重新获取同一 inode 锁可能自锁。`wait` 和管道中甚至可能正持自旋锁。不要把可睡眠的文件调入无条件塞入普通查表；这是扩展边界，不是附加必做题。

## 8. 用官方阶段目标定位进度

先逐步跑通正常路径，再按明确失败点排错。下面是**预期阶段现象**，没有在本站执行：

| 阶段 | 应完成的事情 | 官方建议观察的现象 |
|---|---|---|
| A | 用户声明、调用桩、内核分派、镜像加入测试 | 测试能运行，第一次 mmap 返回错误 |
| B | 地址选择、VMA 登记、文件引用 | mmap 成功，第一次访问因缺页终止 |
| C | 缺页装入、零填充、页权限 | 到达第一次 munmap |
| D | 区域解除、共享写回、exit 清理 | `mmap_test` 通过，fork 部分可能失败 |
| E | 子进程 VMA 与文件引用 | `mmap_test`、`fork_test` 都通过 |
| F | 回归及正式评分 | `usertests` 与宿主机 `make grade` 全部通过 |

实际测试内容也应按源码理解：

| 测试名 | 主要检查 | 不应从名字推断的结论 |
|---|---|---|
| `test mmap f` | 只读私有映射，跨页内容及尾部零填充，整体解除 | 不代表已覆盖任意文件大小 |
| `test mmap private` | 只读 fd 上的可写私有映射，close 后访问，修改与解除 | 这里不直接重读文件证明私有修改未写回；不写回仍是题面语义 |
| `test mmap read-only` | 拒绝只读 fd 上的可写共享 mmap | 不是主动写只读 PTE 的保护异常测试 |
| `test mmap read/write` | 可写共享映射、close 后访问、修改并解除前缀 | 只访问了三页映射中的前两页 |
| `test mmap dirty` | 原文件的 1.5 页内容已变为 `Z` | 不检查硬件脏位策略或文件是否意外变长 |
| `test not-mapped unmap` | 解除 VMA 内尚未驻留的第三页 | 不是任意非法地址解除测试 |
| `test mmap two files` | 两文件并存，close/unlink 后可读，解除一个不影响另一个 | 不是跨进程即时共享一致性测试 |
| `fork_test` | 同一文件两次映射，部分页驻留后 fork，子解除前缀并退出，父映射继续可用 | 不检查物理页共享，也不检查私有脏页继承 |

分支 `grade-lab-mmap` 给 `mmaptest` 180 秒，分别匹配前七条 `: OK` 和 `fork_test OK`，未对两个汇总行另立断言；再给 `usertests` 300 秒，匹配 `ALL TESTS PASSED`，最后检查耗时文件。原 `fork_test` 没检查子进程那次部分 `munmap` 的返回值，两个文件测试也不是每次都检查 `munmap` 返回值；请在调试副本里另查实际区间和引用数。定向回归可先在 xv6 试 `usertests manywrites`、`usertests execout`、`usertests pgbug`，分别关注文件写入、资源不足与非法指针，再跑无参数的两套测试。宿主 `make grade` 会先清理重建，测试后再按[公共资料](#/c/mit-6.s081-2020)处理提交。

## 9. 常见故障与检查顺序

| 现象 | 优先检查 |
|---|---|
| 首次访问就被杀死 | VMA 范围、异常类型、用户访问权限、缺页入口是否接通 |
| 重复出现同一缺页／`remap` | 已存在 PTE 的权限错误是否误走分配路径；页权限是否正确 |
| 第二页内容重复第一页 | 文件偏移是否始终为 0，或误用了 `file->off` |
| 最后半页不是 0 | 新页是否清零，`readi` 短读是否被错误当成读满 |
| 私有可写映射遭拒绝 | 是否把所有 `PROT_WRITE` 都要求为可写 fd |
| close 后映射坏掉 | VMA 是否持有独立文件引用，是否只存了 fd |
| `uvmunmap: walk` / `not mapped` | 是否对合法但未驻留的页直接调用了要求 PTE 存在的函数 |
| `freewalk: leaf` | 是否遗漏 mmap 区域的叶 PTE；清理是否只遍历 `p->sz` |
| 前缀解除后剩余页读错 | 剩余 VMA 的虚拟起点与文件起点是否同步推进 |
| 解除一个映射后另一个失效 | 是否误共享 VMA 表项，或过早减少文件引用 |
| 共享修改未写回／写错位置 | 是否先释放了页；偏移、写入字节数、地址种类、日志事务是否正确 |
| 退出或 fork 后 panic | 空洞被纳入连续 `sz` 范围、引用重复释放、遗漏子 VMA、持自旋锁做 I/O |

调试输出只需记录足以解释当前故障的几项：故障地址、VMA 起止、权限／flags、计算出的文件偏移、PTE 是否存在。用这些状态回答“下一步应该发生什么”，比在每个函数里大量打印更有效。

## 10. 自测与扩展边界

<details><summary>输入 offset 总是 0，为什么 VMA 仍需要表达非零的文件起点？</summary>

解除前缀后，剩余虚拟区间的起点已经对应文件中间。可以保存并更新当前文件起点，也可以用等价的原始基准表示；关键是继续维持虚拟位置到文件位置的对应关系。

</details>

<details><summary>一个三页 VMA 只有第一页有 PTE，解除整个 VMA 应释放几个数据页和几个文件引用？</summary>

在基础独占数据页方案中，释放一个驻留数据页，跳过两个从未分配的数据页，释放这一条 VMA 的一个文件引用。页表中间节点由相应页表回收逻辑管理，不能混作数据页释放。

</details>

<details><summary>MAP_PRIVATE 可写是否意味着首次写一定产生 COW 异常？</summary>

不是。基础实现可以在首次缺页时分配自己的可写页，之后直接修改，解除时不写回文件。COW 是可以选择的共享与复制优化。

</details>

<details><summary>父进程 close(fd) 后 fork，子进程为什么仍能继承映射？</summary>

文件已由父 VMA 保持存活。fork 为子 VMA 再取得引用，继承的是映射关系，不依赖已关闭的 fd 槽。

</details>

<details><summary>两个 MAP_SHARED 映射各有一个数据页，为什么不能据此保证双方立刻看到对方修改？</summary>

它们是两份内存副本，单纯写回文件并不会立即刷新另一份。2020 基本任务明确允许不共享物理页，不应把这份简化实现描述成完整实时共享一致性。

</details>

五项官方选做见[实验说明](#/c/mit-6.s081-2020/lab/mmap?v=zh) §7。挑选方向时，先给自己设计一个能推翻错误实现的观察点：

| 选做 | 最小对照 |
|---|---|
| 共享物理页 | 同一文件同一偏移，父子分别首次访问后比较 PA，再让一方先退出。另一方的页不能被释放。 |
| 复用 buffer cache | 一页一块后，在映射仍存时用其他文件制造缓存替换压力，检查映射的块是否仍固定；最后解除时再查是否可回收。 |
| 统一 lazy 与文件 VMA | 两条相邻区域都无 PTE，但一条首读为零、一条首读为文件字节。删除时只有适用的文件区域涉及写回。 |
| 按需装载可执行程序 | 分别记录 `exec` 读元数据和第一次取指读段的时点，再核对段尾需要清零的部分。 |
| 换出／换入 | 写两个不同哨兵，逐出其中一页再访问。既要恢复旧内容，也要确认进程退出后不泄漏换出位置。 |

基础题也没有要求增加 `msync`、中间挖洞、任意偏移、完整内核 copyin/copyout 缺页机制或所有 exec 与映射的交互。若扩展这些用途，应重新检查它们的语义，不要把“现有测试通过”推广为“完整 mmap 已实现”。

## 引用与验证边界

- **[M1] MIT 6.S081 课程团队，[2020 Lab: mmap](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html)**，课程网站 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。指导中的官方约束据该页；结构设计、推导、排错表与自测为编者整理。
- **[C1] MIT PDOS，`git://g.csail.mit.edu/xv6-labs-2020`，`mmap` 分支，提交 `82bc3d5ee6564de79889bdd146c580399bdf04e6`。** 本页按该实验起始树核对测试、评分脚本和列明的内核路径；原有选取文件与许可见本目录 `sources/code/`。代码采用仓库 `LICENSE`（MIT，© 2006–2019 Frans Kaashoek、Robert Morris、Russ Cox / MIT），不是录课解答工作树。图为编者自绘；四页字母文件、偏移和分段写回练习为自拟场景。
- 背景阅读可按公共资料中的章节索引回到 [LEC 4 页表](#/c/mit-6.s081-2020/lec/lec04?v=materials)、[LEC 8 缺页](#/c/mit-6.s081-2020/lec/lec08?v=materials)、[LEC 14 文件系统](#/c/mit-6.s081-2020/lec/lec14?v=materials)与 [LEC 15 日志](#/c/mit-6.s081-2020/lec/lec15?v=materials)；这些是学习链接，本页未重新翻译教材。
- [LEC 17](#/c/mit-6.s081-2020/lec/lec17?v=notes)提供虚拟内存应用背景；[LEC 24 · 72:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4320)讨论流式偏移与 mmap 的动机，[LEC 24 材料](#/c/mit-6.s081-2020/lec/lec24?v=materials)延伸阅读测试源码。课堂解释不替代本实验的接口约定。
- 未编写完整实验解答，未运行工具链、QEMU、`mmaptest`、`usertests`、`make grade`、历史提交服务或选做项目。这里的阶段现象、测试含义和失败分析都是题面及源码推导，不是实验通过证明。
