---
source: MIT 6.S081 Fall 2020 课表所链 pointers.c、K&R 指定节、C 与 2018 GDB 课件；另对照 2020 xv6 代码及 GNU GDB 观察点手册
license: 课程网站 CC BY 3.0 US；K&R 只作阅读定位与自主讲解；其余资料保留各自署名
status: 书面材料精读：复算指针示例，区分语言保证、目标架构与调试工具。原页见中文译稿，不是课堂录像。
---

# 读 pointers.c：类型、地址和对象寿命要分别证明

一段程序打印了六行数字，其中哪些可以凭 C 的规则推出来？先看[原例的逐段分析](#pointer-walk)，再回查[数组类型](#array-types)、[位标志](#flag-width)、[固定位置观察点](#gdb-watch)和[K&R 节号](#kr-index)。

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

读代码时把纸分成三栏。**语言**一栏写对象类型、边界和存储期；**机器**一栏写 `int` 宽度、对齐和字节序等额外假设；**实测**一栏只填自己在相同版本、相同构建上的观察。前两栏推不出唯一输出时，第三栏只是一轮记录，不会倒过来变成语言保证。

## §1 从课件简写回到 C 的对象规则

对照[课件里 Python 的两个 +=](#/c/mit-6.s081-2020/lec/lec02?v=draft&section=c-p02)。若在 C 中执行一次指针赋值，先画出两个指针对象，再画它们共同指向的第三个对象。任何一笔写入都要能圈定一个具体的目标。下文保留课件小节定位，重点是哪些说法必须补上条件。

### §1.2 三种常见存储期（C p.3）

| 讲义中的分类 | 常见对象 | 何时失效 | 典型错误 |
|---|---|---|---|
| 静态存储 | 文件作用域对象、带 `static` 的局部对象 | 程序结束 | 把共享的长期状态误当成每次调用独立的数据 |
| 栈上的自动对象 | 普通局部变量、局部数组 | 离开相应作用域 | 返回局部数组的地址，稍后仍访问它 |
| 动态分配对象 | `malloc` 分配的区域 | `free` 后 | 忘记释放导致泄漏；释放后继续访问 |

**编者校正：** 存储期与可见范围是两件事。函数内的 `static` 局部对象长期存在，却不因此能被整个程序直接按名字访问；文件作用域的 `static` 对象也不是跨文件公开的。普通自动对象通常放在栈上，但 C 语言不要求每个局部变量都有一个实际栈槽，编译器可能使用寄存器或消去对象。

### §1.3 地址、解引用与指针声明（C p.4–5）

`int x = 5; int *x_addr = &x;` 建立了一个指向 `x` 的指针。`&x` 取得地址；执行 `*x_addr = 6` 修改的是 `x`；再读取 `*x_addr` 得到 6。声明里的 `*` 表示变量的类型，表达式里的 `*` 才表示解引用。

- `int *x_addr` 与 `int* x_addr` 是同一个声明。
- `int *arr2[20]` 声明的是“20 个 `int *` 元素组成的数组”。
- `void *` 可以承载对象指针，使用它访问具体对象时，需要适当的类型信息。
- 指针本身也可以是对象，因此能再取其地址，形成指向指针的指针。

**编者校正：** p.4 把指针说成“64 位整数”，这是理解本课 RV64 地址的直观模型，不是通用 C 类型规则。指针与整数是不同类型；指针宽度、可用转换由实现决定。也不是任意变量都能在源码中合法取地址，例如位域不能直接取地址。p.5 的“数组其实就是指针”要按 §1.6 的数组到指针转换理解。

### §1.4 返回局部数组为什么出错？（C p.6）

讲义的 `makeABC` 在函数里建立 `char y[3] = {'a', 'b', 'c'}`，然后 `return y`。返回时传出了首元素地址，却没有延长数组的存储期；离开函数后，调用者不能再通过这个地址访问原数组。

还有一个独立问题：三个元素没有包含结尾 `\0`，即便对象仍存活，也不能把它直接当作 C 字符串交给 `%s`。这两个问题分别是**对象生命周期**和**字符串终止约定**。笔记 §2 用不同的接口设计推导怎样解决它们。

### §1.5 指针加法按元素大小移动（C p.7–8）

讲义对比两组地址计算：

| 指针 | 初值 | 执行 `++` | 再执行 `+= 4` |
|---|---|---|---|
| `char *c` | `0x100002` | `0x100003` | `0x100007` |
| `int *i`，假设 `sizeof(int) == 4` | `0x100002` | `0x100006` | `0x100016` |

最后一列是在上一列基础上继续计算。第二行先增加 4 字节，再增加 16 字节；`0x10` 是十六进制的 16。

**编者校正：** 这张表只展示步长，原例中的 `0x100002` 不满足常见的 4 字节 `int` 对齐要求，不能拿它当作合法解引用示例。有效的指针运算还受对象边界限制：通常只能在同一数组内部及其尾后一位之间移动；尾后一位可作循环终止标记，不能解引用。转成别的类型并不扩大对象范围。

<span id="array-types" tabindex="-1"></span>

### §1.6 数组、下标与边界（C p.9–11）

数组是在内存中连续排列的同类型元素。讲义用 `arr[2] = 50`、`*(arr + 2) = 50`、`2[arr] = 50` 展示下标规则：`E1[E2]` 等价于 `*((E1) + (E2))`。因此第三种写法在这个例子中合法，但日常代码不应以难读为目标。

**编者校正：** p.9 将数组名在常见表达式中的转换结果写成了数组本身的类型，应区分如下：

| 声明 | 对象的实际类型 | 常见表达式中转换成 |
|---|---|---|
| `char myString[40]` | `char[40]` | `char *` |
| `char *myArrayOfStrings[20]` | `char *[20]` | `char **` |
| `int counting[5]` | `int[5]` | `int *` |

例如对数组直接使用 `sizeof`，得到整个数组的字节大小；取 `&counting`，得到指向整个数组的指针，而不是 `int *`。数组不是一个可随意重新赋值的指针变量。

p.11 提醒 C 不自动进行普通数组下标的运行时边界检查，程序员要跟踪长度。越界访问是未定义行为，不是语言允许访问“邻居变量”的特性；可能崩溃，也可能悄悄改坏数据，不能根据一次成功运行认定合法。

<span id="flag-width" tabindex="-1"></span>

### §1.7 按位运算与标志（C p.12–14）

以下按讲义使用二进制记数，省略的高位暂不显示：

| 运算 | 例子 | 作用 |
|---|---|---|
| `&` | `10001 & 10000 = 10000` | 只保留两边都是 1 的位 |
| `\|` | `10001 \| 10000 = 10001` | 任意一边为 1 就保留 |
| `^` | `10001 ^ 10000 = 00001` | 两边不同的位置为 1 |
| `~` | 五位视图中 `~10000 = 01111` | 对每一位取反 |
| `<<` | `1 << 4 = 10000`，十进制 16 | 向高位移动 |
| `>>` | `10101 >> 3 = 10` | 向低位移动 |

**编者校正：** `~` 实际作用于整型提升后的完整类型宽度，不会只翻转你写出来的五位。需要五位结果时必须再用五位掩码截取。位操作通常优先使用无符号类型；移位量必须小于该类型位宽，负数或过大的移位量无定义，带符号溢出等情况也不能按无限精度整数计算。

p.14 先定义 `flag0 = 0, flag1 = 1, flag2 = 2` 为**位号**，再组合第 0、2 位：`(1 << flag0) | (1 << flag2)` 得到二进制 `101`。

**原页笔误：** 接下来的 `if (flags & flag1)` 却把 `flag1` 当成了二进制 `010` 的掩码。按前面的定义，`flag1` 的数值实际是 1。检验第 1 位应写成：

```c
if (flags & (1U << flag1)) {
  /* 第 flag1 位已置位 */
}
```

位号与掩码不能混用。笔记 §4 用一组自测把“设置、清除、检查”连起来。

### §1.8 类型转换与 kfree（C p.15–16）

C 的显式转换写成 `(目标类型)表达式`。讲义列出 `void *` 到 `char *`，以及整数表达式或指针到 `uint64` 的转换。

在 `kernel/kalloc.c` 中，`kfree(void *pa)` 释放一页物理内存。讲义摘出下面的条件：地址必须按 `PGSIZE` 对齐，不能低于内核结束位置 `end`，也不能达到或超过 `PHYSTOP`，否则 `panic("kfree")`。

这里转换为 `uint64`，是为了按数值检查地址对齐和上界；转为 `char *` 后与 `end` 比较，使用本内核所依赖的地址布局约定。`extern char end[]` 对应的是链接脚本定义的内核结束符号。

**编者说明：** 这属于 xv6 在特定编译器、RV64 与内存布局上的系统代码，不是“任意 C 指针都可以当整数随便操作”的证明。固定 2020 快照中的检查与 slides 一致。通过这些检查也不意味着能检测重复释放等所有错误。有关分配器与页表的完整机制留给相应后续讲次。

<form class="rag-reel" id="page-as-link" tabindex="-1" aria-labelledby="page-as-link-title">
<div class="rag-toolbar">
<strong id="page-as-link-title">编者伴读 · 强制转换之前和之后，物理地址变过吗？</strong>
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
<figure class="diagram" id="page-as-link-full" title="全图 · 先认出两个不同的地址"><img src="assets/diagrams/page-as-link.svg" width="480" height="345" alt="图只画表头和新页 P，旧表头指向的 Q 可能还有后继。页首的小框被放大了，并不按字节比例绘制。" /></figure>
<p><strong>先认出两个不同的地址</strong>图只画表头和新页 P，旧表头指向的 Q 可能还有后继。页首的小框被放大了，并不按字节比例绘制。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="page-as-link-1" title="1 / 4　传入一页待释放内存"><img src="assets/diagrams/page-as-link-1.svg" width="480" height="345" alt="先通过对齐和范围检查。白色的待用区域已经存在，不是强制转换新分配出来的。" /></figure>
<p><strong>传入一页待释放内存</strong>先通过对齐和范围检查。白色的待用区域已经存在，不是强制转换新分配出来的。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="page-as-link-2" title="2 / 4　用填充值暴露悬空使用"><img src="assets/diagrams/page-as-link-2.svg" width="480" height="345" alt="这个版本在取得分配器锁以前就用 1 填满整页。此时原使用者必须已放弃该页，否则填充本身就会破坏仍在用的数据。" /></figure>
<p><strong>用填充值暴露悬空使用</strong>这个版本在取得分配器锁以前就用 1 填满整页。此时原使用者必须已放弃该页，否则填充本身就会破坏仍在用的数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="page-as-link-3" title="3 / 4　先接后继"><img src="assets/diagrams/page-as-link-3.svg" width="480" height="345" alt="本地指针 r 指到同一页。持锁后，将当时的表头写到 r 的 next 字段，覆盖页首少数字节。" /></figure>
<p><strong>先接后继</strong>本地指针 r 指到同一页。持锁后，将当时的表头写到 r 的 next 字段，覆盖页首少数字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="page-as-link-4" title="4 / 4　再发布新表头"><img src="assets/diagrams/page-as-link-4.svg" width="480" height="345" alt="freelist 改为 P，然后释放锁。下一次取 P 时能顺着 next 找回 Q；只有转换而没有这两次写入，链表不会自己改变。" /></figure>
<p><strong>再发布新表头</strong>freelist 改为 P，然后释放锁。下一次取 P 时能顺着 next 找回 Q；只有转换而没有这两次写入，链表不会自己改变。</p>
</div>
</div>
</form>

<details><summary>思考：为什么不能先替空闲页写好 next，再取锁？</summary>

填入调试字节只需要对该页已有独占权，读旧表头却会接触其他 CPU 也能修改的共享状态。若先在锁外读到 Q，别人随后把 R 挂在 Q 前，你最后再让 P 指向旧 Q 并发布 P，新到的 R 就可能从链上消失。检查对齐、转换指针和保护共享状态是三个独立问题。

</details>

### §1.9 头文件、定义与 extern（C p.17）

讲义建议 `.h` 放接口声明，`.c` 放实现定义；通常不要 `#include` 一个 `.c` 文件。头文件可能间接或重复被包含，include guard 可避免重复引入相同定义。

**编者校正：** `extern` 不是把某个名字“自动广播到所有文件”。其他翻译单元仍需要看到声明，链接时还必须找到相应定义。`extern int total;` 一般是声明，而不是分配第二份 `total`；普通函数声明通常已具有外部链接，不必一律加 `extern`。文件作用域 `static` 则可把对象或函数限制为本翻译单元内部链接。

## §2 换到 RISC-V 之前，先把旧例算通

先对照[旧版栈快照](#/c/mit-6.s081-2020/lec/lec02?v=draft&section=gdb-p10)，亲手核算两处返回地址，再把工具命令迁移到本学期。下文使用的是 PDF 物理页号，页脚的 16 页是逻辑页数。

### §2.1 旧版启动示例与栈表（逻辑 1–4；PDF p.1–10）

讲义封面标注 **6.828 Fall 2018，2018-09-12**。开头的作业解析是 x86 启动示例：`bootasm.S` 把 `%esp` 设为 `start`，随后 `call bootmain`；`bootmain` 从 ELF 头取得入口，将其转成无参数、无返回值的函数指针，再调用 `entry()`。

在这个 x86 示例里，`call bootmain` 先把返回地址压栈。`bootmain` 的函数序言保存 `%ebp`，把 `%esp` 复制到 `%ebp`，再保存 `%edi`、`%esi`、`%ebx`，最后 `sub $0x1c,%esp` 为局部数据留空间；调用 `entry()` 又压入一个返回地址。

<form class="rag-reel" id="x86-stack" tabindex="-1" aria-labelledby="x86-stack-title">
<div class="rag-toolbar">
<strong id="x86-stack-title">编者伴读 · 不看表格，能反推出最后的栈顶吗？</strong>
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
<figure class="diagram" id="x86-stack-full" title="全图 · 32 位旧例，不能移植地址"><img src="assets/diagrams/x86-stack.svg" width="480" height="391" alt="左边列出各阶段 esp 的值。按区间下沿读地址，两个绿色区分别对应两次 call 留下的返回地址。" /></figure>
<p><strong>32 位旧例，不能移植地址</strong>左边列出各阶段 esp 的值。按区间下沿读地址，两个绿色区分别对应两次 call 留下的返回地址。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="x86-stack-1" title="1 / 4　第一层调用"><img src="assets/diagrams/x86-stack-1.svg" width="480" height="391" alt="从 0x7c00 往低地址挪四字节，0x7bfc 这一格才是第一个返回地址的位置。" /></figure>
<p><strong>第一层调用</strong>从 0x7c00 往低地址挪四字节，0x7bfc 这一格才是第一个返回地址的位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="x86-stack-2" title="2 / 4　保留寄存器"><img src="assets/diagrams/x86-stack-2.svg" width="480" height="391" alt="保存 ebp、edi、esi、ebx，一共十六字节。中间设置帧指针的 mov 并不再减四。" /></figure>
<p><strong>保留寄存器</strong>保存 ebp、edi、esi、ebx，一共十六字节。中间设置帧指针的 mov 并不再减四。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="x86-stack-3" title="3 / 4　为局部变量预留空间"><img src="assets/diagrams/x86-stack-3.svg" width="480" height="391" alt="0x7bec 减 0x1c 落到 0x7bd0。注意这里的 1c 是十六进制，图上把这整段空间合成了一块。" /></figure>
<p><strong>为局部变量预留空间</strong>0x7bec 减 0x1c 落到 0x7bd0。注意这里的 1c 是十六进制，图上把这整段空间合成了一块。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="x86-stack-4" title="4 / 4　进入 ELF 入口"><img src="assets/diagrams/x86-stack-4.svg" width="480" height="391" alt="调用 entry 又压入四字节，得到表里最后一行的地址。RISC-V 一般把返回地址交给 ra，不会照此轨迹自动压栈。" /></figure>
<p><strong>进入 ELF 入口</strong>调用 entry 又压入四字节，得到表里最后一行的地址。RISC-V 一般把返回地址交给 ra，不会照此轨迹自动压栈。</p>
</div>
</div>
</form>

原页 p.10 的表格是到达 `0x0010000c` 时的快照，按地址从高到低排列：

| 地址 | 原页的值 | 原页解释 |
|---|---|---|
| `0x7c00` | `0x8ec031fa` | **不是栈内容**，原图用红字强调 |
| `0x7bfc` | `0x00007c4d` | `bootmain()` 的返回地址 |
| `0x7bf8` | `0x00000000` | 旧 `%ebp` |
| `0x7bf4` | `0x00000000` | 旧 `%edi` |
| `0x7bf0` | `0x00000000` | 旧 `%esi` |
| `0x7bec` | `0x00000000` | 旧 `%ebx` |
| `0x7be8` 到 `0x7bd0`，每 4 字节一项 | 均显示为 0 | `sub $0x1c,%esp` 留出的 28 字节 |
| `0x7bcc` | `0x00007db7` | `entry()` 的返回地址 |

原页已实际查看，上表重排其内容。它说明栈里的数值必须结合指令及调用过程解释，不能看到一个地址就断言是返回地址。

**版本边界：** 这些固定地址、寄存器和 `bootasm.S` 属于旧 x86 环境，不是 2020 RISC-V xv6 的启动步骤。RISC-V 调用一般把返回地址放入 `ra`，不会由一条 x86 式 `call` 自动把返回地址压栈；函数是否保存 `ra` 取决于生成的代码。RISC-V 栈帧另见第 5 讲。

<span id="gdb-target" tabindex="-1"></span>

### §2.2 把 GDB 连到模拟器（逻辑 5；PDF p.11–12）

原讲义依靠实验目录里的 `.gdbinit` 设置 QEMU 连接，要求从实验或 xv6 目录启动 GDB；如果 GDB 拒绝自动加载，需允许相应初始化文件。2018 命令写作 `make qemu[-nox]-gdb`，不调试时用 `make qemu[-nox]`。

**2020 适配：** 已核对本课固定参考快照的 Makefile：对应目标是 `make qemu-gdb`，普通运行是 `make qemu`，这里没有 `qemu-nox-gdb` 目标。`qemu-gdb` 使用 QEMU 的 `-S` 暂停 CPU，等待调试器继续；另一个终端从同一 xv6 根目录启动支持 RISC-V 的 GDB。`.gdbinit` 从 `.gdbinit.tmpl-riscv` 生成，设置 `riscv:rv64`、远程连接与 `symbol-file kernel/kernel`。

模板写 `127.0.0.1:1234`，Makefile 会替换成依据用户 ID 计算的端口；不要脱离生成文件硬填 1234。若出现 auto-load 拒绝，按 GDB 的诊断为这份可信的 `.gdbinit` 添加确切路径。工具链安装与公共环境说明见[公共资料](#/c/mit-6.s081-2020)。本页没有执行这些命令。

<details><summary>用 2020 util 分支复核：连上的是目标，还是只读进了符号？</summary>

打开 `Makefile` 的 `qemu-gdb` 目标和生成出来的 `.gdbinit`，逐项对照：

1. `-S` 让模拟 CPU 停在起点。若看到 xv6 已经自行启动并出现提示符，先排查是否误用了 `make qemu` 或连接的是残留实例。
2. `.gdbinit` 模板中的 `:1234` 要被 `GDBPORT` 替换。用 `make print-gdbport` 检查当前用户的端口，别把其他同学的数字写死。
3. `target remote ...` 负责连接，`symbol-file kernel/kernel` 负责解释地址。前者成功时检查 `info registers`，后者用 `info address main` 等命令看符号。能显示函数名不等于调试器正在控制那台虚拟机。
4. 先在 `main` 设断点，再继续。多核启动时几个 hart 可能先后走到同一位置。需要隔离时单独比较单核和默认配置，别把单核现象当作并发正确性的证明。

</details>

### §2.3 帮助、缩写与单步（逻辑 6–7；PDF p.13–18）

不知道参数时使用 `help 命令名`。无歧义的前缀可作为缩写，例如 `c`、`co`、`cont` 都可表示 `continue`；还存在明确的别名，如 `s` 对应 `step`、`si` 对应 `stepi`。

| 命令 | 前进的单位 | 遇到函数调用 |
|---|---|---|
| `step` / `s` | 源代码行 | 尝试进入被调用函数 |
| `next` / `n` | 源代码行 | 运行完调用，在调用者继续 |
| `stepi` / `si` | 机器指令 | 跟随指令进入调用 |
| `nexti` / `ni` | 机器指令 | 越过调用，停在调用之后 |

这些单步命令可带数字指定重复次数，例如 `si 4`。空回车通常重复上条命令。编者补充：一行 C 可以对应很多指令，优化也会使源码行和机器执行顺序不完全一致；遇到断点或异常时，命令可能提前停止，`next` 并不表示被调用函数没有执行。

### §2.4 继续、返回与到达位置（逻辑 8；PDF p.19–21）

- `continue`：继续执行，直到断点等停止事件；也可用 Ctrl-C 中断。
- `finish`：运行到当前栈帧所对应的函数返回。
- `advance 位置`：朝指定位置运行，正常到达那里时停止。

编者补充：`advance` 不是无视调用边界强行跳转；如果当前帧先返回，它也会停下。它与 `set $pc = ...` 之类直接修改执行位置的操作不同。

### §2.5 断点与条件断点（逻辑 9–10；PDF p.22–26）

`break 位置` 设置断点。位置可以是函数名、`文件:行号`，或前面带星号的指令地址，如原例 `*0x7c00`、`mon_backtrace`、`monitor.c:71`。这里的名字和地址是旧版例子，应在自己的程序中换成实际符号。

使用 `delete` 删除断点，`disable` 暂时停用，`enable` 再启用。`break 位置 if 条件` 只在条件满足时停下；也可对已有断点使用 `condition 编号 条件`，讲义简写为 `cond`。

条件断点适合反复执行的代码：例如只在某个 PID、下标或输入值出现时暂停，不必每次手动略过正常情况。断点位置上的语句通常尚未执行，读变量时要分清“执行前”和“执行后”。

<span id="gdb-watch" tabindex="-1"></span>

### §2.6 观察点：找到谁修改了数据（逻辑 11；PDF p.27–31）

`watch 表达式` 在表达式的值改变时停止。`rwatch 表达式` 则关注读取。与“到达哪一行”相比，观察点直接回答“数据在哪里改变”。

**原讲义的语法需要校正：** 原页把 `watch -l <address>` 解释为监视给定地址，还提出 `wa var` 与 `wa -l &var` 的区别。GNU GDB 手册说明：`-location`（`-l`）会求表达式的结果，取得该结果的地址，并按其类型宽度监视对应内存；表达式没有可取的地址时会报错。因此不要把 `watch -l &var` 当成普遍可用写法。

可靠的表达方式是：

```text
watch var                 # 监视变量表达式，保留其作用域语义
watch -l var              # 固定监视 var 当前所在的存储位置
watch -l *p               # 固定监视 p 当前指向的对象
watch *(int *)0x12345678   # 按 int 类型监视指定地址；需换成实际有效地址
```

`watch p` 关注指针变量自身的值，`watch *p` 关注它指向的值，二者不是一回事。`-l *p` 固定的是设置时的位置，后续 `p` 改指向不会让它跟着换对象。读观察点需要目标的硬件/远程调试支持；普通观察点也可能因硬件资源限制退回较慢的软件方式。这里的校正来自额外核对的 GDB 手册，不是虚构的课堂问答。

### §2.7 按字节看，还是按类型看？（逻辑 12；PDF p.32–34）

`x` 读取内存并按指定格式显示，例如 `x/x` 用十六进制、`x/i` 反汇编。`print` 求一个 C 表达式，并利用其类型显示结果。

原例比较 `p *((struct elfhdr *)0x10000)` 与 `x/13x 0x10000`：前者按 ELF 头的字段组织输出，比逐个看十六进制数更易读。它要求符号信息中有相应结构体定义，且地址确实指向这种对象。

编者补充：`x/数量格式单位 地址` 可以同时指定观察尺度，例如 `x/16bx p` 表示 16 个字节、十六进制显示；`x/4wx p` 表示 4 个 4 字节单元。格式改变只是改变解释与显示方式，没有转换或重写内存内容。

### §2.8 寄存器、栈帧与调用链（逻辑 13；PDF p.35–38）

- `info registers`：查看寄存器。
- `info frame`：查看当前栈帧的信息。
- `list 位置`：查看相应源码。
- `backtrace`（`bt`）：查看调用链。

讲义提到 `backtrace` 对“lab 1”有用，这指 2018 课程语境，不能据此把本课 2020 util 实验改成栈回溯实验。调试时，源码、寄存器和调用链是相互补充的证据；缺符号或栈已损坏时，显示结果可能不完整。

### §2.9 界面、修改变量与切换符号（逻辑 14–16；PDF p.39–44）

GDB 提供文本界面 TUI，可在同一窗口显示源码、反汇编或寄存器，用 `layout 名称` 切换布局。`set` 可在暂停时改变变量值，用于探索一个假设，但不会修改源码。

调试内核之外的程序时，要加载匹配的符号。讲义给的是 JOS 路径 `symbol-file obj/user/<name>` 和 `symbol-file obj/kern/kernel`，不是本课 xv6 路径。本课内核符号来自 `kernel/kernel`；用户程序符号要对应具体编译产物，如 `user/_echo`。**加载符号只帮助 GDB 解释地址，不会自动让目标切换进程、地址空间或执行该程序。**

最后三张增量页的结论是：使用 `help` 和手册；这些命令只是 GDB 功能的一小部分，值得专门花时间练习。面向一个具体错误的调试路线见笔记 §5。

<span id="pointer-walk" tabindex="-1"></span>

## §3 pointers.c：逐阶段读代码

这份示例包含宿主机标准库头文件 `<stdio.h>`、`<stdlib.h>`，不是直接按 xv6 用户头文件编写的程序。它的目的在于展示指针与字节布局，也故意含有不安全用法。以下行号来自保存的原始 47 行文件。

### §3.1 声明与第一次打印（L1–12）

函数 `f` 建立 `int a[4]`，用 `malloc(16)` 取得动态区域并交给 `b`，另声明尚未初始化的 `int *c` 和循环变量 `i`。第一条 `printf` 打印三个地址。

在常见 `sizeof(int) == 4` 的环境里，16 字节可装四个 `int`，但更清楚的分配表达式是按元素数乘以 `sizeof *b`。`malloc` 失败返回空指针，严谨程序还应检查。**原文件在赋值之前就读取 `c`，这不是可依赖的“随机地址演示”，已经存在未定义行为。** 标准 C 的 `%p` 参数应为 `void *`；本例也没有显式做相应转换。

因此，不能宣称原程序从头执行后具有一套标准 C 保证的输出。下面只把初始化后的语句分段分析；数值表不是本次实际运行日志。

### §3.2 指针别名和下标（L14–25）

令 `c = a`，循环把数组设成 `{100, 101, 102, 103}`。`c[0] = 200` 修改的是 `a[0]`，并没有第二个数组；第 2 次打印在这个局部推演中应看到 `{200, 101, 102, 103}`。

随后 `c[1] = 300`、`*(c + 2) = 301`、`3[c] = 302` 分别修改第 1、2、3 号元素。第 3 次打印对应 `{200, 300, 301, 302}`。三种写法都通过同一个基地址定位元素；第三种写法只是交换了下标运算两边的位置。

### §3.3 指针自己移动，数组没有移动（L27–30）

`c = c + 1` 使 `c` 指向 `a[1]`。`*c = 400` 随后写入 `a[1]`，局部结果为 `{200, 400, 301, 302}`。改变的是指针变量的值，数组对象仍处在原来的位置。

### §3.4 强制按一个字节移动（L32–35）

`c = (int *)((char *)c + 1)` 先把 `c` 当作字节指针，加 1 字节，再转回 `int *`。它相对 `a` 的首地址到了偏移 5 字节处，而不是第 2 个或第 3 个 `int` 的起点。

接下来的 `*c = 500` 可能未对齐，也不再指向正常的 `int` 数组元素，属于不能依赖的 C 行为。硬件是否支持这种访问、编译器如何处理，都不能由 cast 保证。

为了看清作者想暴露的现象，可以**有条件地**做一次字节模型推演：假设 4 字节 `int`、小端序，并假设机器实际发出了从偏移 5 开始的连续 4 字节写入。400 是 `0x00000190`，301 是 `0x0000012d`，500 是 `0x000001f4`：

```text
              a[1] 的四字节       a[2] 的四字节
写前          90 01 00 00         2d 01 00 00
写入位置         f4 01 00         00
写后          90 f4 01 00         00 01 00 00
```

<form class="rag-reel" id="unaligned-window" tabindex="-1" aria-labelledby="unaligned-window-title">
<div class="rag-toolbar">
<strong id="unaligned-window-title">编者伴读 · 假定机器真的按这个地址写入，会覆盖哪几格？</strong>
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
<figure class="diagram" id="unaligned-window-full" title="全图 · 别把模型当作执行保证"><img src="assets/diagrams/unaligned-window.svg" width="480" height="340" alt="上行是语句前的局部状态，中行是假设发出的写入，下行是按原边界重新分组。数字都是十六进制字节。" /></figure>
<p><strong>别把模型当作执行保证</strong>上行是语句前的局部状态，中行是假设发出的写入，下行是按原边界重新分组。数字都是十六进制字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="unaligned-window-1" title="1 / 4　先写出两格原值"><img src="assets/diagrams/unaligned-window-1.svg" width="480" height="340" alt="从数组起点编号，偏移 4 至 7 是 400，下一组 8 至 11 是 301。小端下两者的低字节分别为 90 和 2d。" /></figure>
<p><strong>先写出两格原值</strong>从数组起点编号，偏移 4 至 7 是 400，下一组 8 至 11 是 301。小端下两者的低字节分别为 90 和 2d。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="unaligned-window-2" title="2 / 4　将 500 拆开"><img src="assets/diagrams/unaligned-window-2.svg" width="480" height="340" alt="500 的十六进制是 0x1f4。低字节在前，中间条从偏移 5 开始放 f4、01、00、00。" /></figure>
<p><strong>将 500 拆开</strong>500 的十六进制是 0x1f4。低字节在前，中间条从偏移 5 开始放 f4、01、00、00。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="unaligned-window-3" title="3 / 4　只替换覆盖范围"><img src="assets/diagrams/unaligned-window-3.svg" width="480" height="340" alt="旧的 90 完全没被写到，而右边原来为 2d 的低字节被最后一个 00 替换。一次写跨了两个对象的原始分界。" /></figure>
<p><strong>只替换覆盖范围</strong>旧的 90 完全没被写到，而右边原来为 2d 的低字节被最后一个 00 替换。一次写跨了两个对象的原始分界。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="unaligned-window-4" title="4 / 4　重新按四字节合并"><img src="assets/diagrams/unaligned-window-4.svg" width="480" height="340" alt="左侧变成 0x0001f490，右侧为 0x00000100。这个计算只解释一种可能的字节布局，不保证编译器会执行该写入。" /></figure>
<p><strong>重新按四字节合并</strong>左侧变成 0x0001f490，右侧为 0x00000100。这个计算只解释一种可能的字节布局，不保证编译器会执行该写入。</p>
</div>
</div>
</form>

按这组额外假设重新解释，`a[1]` 成为 `0x0001f490`（128144），`a[2]` 成为 256，另外两项仍是 200、302。**这不是语言保证的第五行输出，也不是在 RISC-V 上实测的结果。** 示例的教学重点是：一个类型转换不能把错位的地址修成合法对象。

### §3.5 两种加 1 与函数结束（L37–47）

- `b = (int *)a + 1`：按 `int` 步长，常见环境中相对 `a` 前进 4 字节。
- `c = (int *)((char *)a + 1)`：先按 `char` 步长，相对 `a` 前进 1 字节；转回后的对齐仍可能不成立。

最后一条打印想对比这三个地址。原来保存在 `b` 中的 `malloc` 返回值被覆盖，又没有其他地方保留它，也没有 `free`，于是产生泄漏。不能用 `free(b)` 补救，因为此时 `b` 已经指向栈数组内部。`f` 返回后数组 `a` 的生命周期结束，`main` 返回 0。

<span id="kr-index" tabindex="-1"></span>

## §4 K&R 指定阅读定位

这里按课程课表列出阅读任务，**不是书籍逐节译文，也不声称已逐页审读原书**。以下学习问题是编者自主设计。不同版本的页码可能不同，以节号定位。

| 课表指定节 | 阅读时要解决的问题 | 本站对应讲解 |
|---|---|---|
| §2.9 位运算 | 位号、掩码、逻辑真假有什么区别？ | 本页 §1.7；笔记 §4 自测 |
| §5.1 指针与地址 | `p`、`&p`、`*p` 各是什么？ | 本页 §1.3；笔记 §1 |
| §5.2 指针与函数参数 | 按值传递为什么仍能修改调用者对象？ | 笔记 §2 |
| §5.3 指针与数组 | 数组转换为何不等于数组就是指针？ | 本页 §1.6；笔记 §3 |
| §5.4 地址运算 | “加 1”究竟增加多少字节？允许移动到哪里？ | 本页 §1.5、§3 |
| §5.5 字符指针与函数 | 字符数组、字符串字面量、结束符如何配合？ | 笔记 §2–3 |
| §5.6 指针数组与多级指针 | `argv` 的每层地址和两个结束约定是什么？ | 笔记 §3 |
| §6.4 指向结构体的指针 | `p->field` 修改的是哪个对象？复制结构体是否深拷贝？ | 笔记 §3 |

### 换一个完全有定义的例子来验证

不需要运行有未定义行为的原程序，仍可检验步长和别名。用同一个 `int a[4] = {10,20,30,40}`，在纸上令 `p = &a[1]`、`q = p`，再依次做 `++p`、`*q = 9`。预测 `p - a`、`q - a` 和四个元素，然后才看答案。

<details><summary>展开：两个指针的距离和四个元素</summary>

`p - a = 2`，`q - a = 1`，数组为 `{10,9,30,40}`。两次减法都在同一数组中进行，单位是元素。若将地址差改成字节差，就必须再说明元素宽度。若改由 `p` 写，命中的是 `a[2]`，而固定观察 `a[1]` 不会因为 `p` 的改写就自动换目标。

</details>

## 引用、来源性质与许可

- **S0**：MIT 课程团队，[6.S081 Fall 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)，2020-09-09 LEC 2，讲师栏 `TAs/dm`。该行没有视频链接。
- **C**：MIT 6.S081 课程团队，[C, Pointers, gdb](https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf)，封面标为 Fall 2020，17 页。[逐页译读](#/c/mit-6.s081-2020/lec/lec02?v=draft)与本页的条件分析互补。
- **G**：MIT 6.828 课程团队，[Using the GNU Debugger](https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf)，封面标为 2018-09-12，由 2020 课表链接；44 个 PDF 页对应 16 个逻辑页。保留其历史示例，同时区分 2020 适配。
- **P**：MIT 课程团队，[pointers.c](https://pdos.csail.mit.edu/6.S081/2020/lec/pointers.c)，完整读取 L1–47，本文以分段分析代替整段照贴代码。
- **X**：MIT PDOS，[xv6-riscv 固定参考提交 e23d53f](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05) 的 `kernel/kalloc.c`、`Makefile`、`.gdbinit.tmpl-riscv`；用于核对转换、调试目标与符号路径，不代表录课工作树。
- **U**：MIT `xv6-labs-2020` 的 `util` 起点 `40db4f085bf3b28df45858ff8bbf084743b2c03c`，`Makefile` 与 `.gdbinit.tmpl-riscv`。
- **GW**：GNU GDB，[Setting Watchpoints](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Set-Watchpoints.html)，本次抓取的当前文档，仅自主概括观察点语义，用于校正讲义；不冒充 2020 文档或对该手册作全文翻译。
- **KR**：Brian W. Kernighan、Dennis M. Ritchie，*The C Programming Language*，课表指定 §2.9、§5.1–5.6、§6.4。未获取可全文再利用的授权版本，仅提供节号与自主学习讲解。

课程官网页脚采用 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。本站对同站课程 slides 和示例的整理保留 MIT 课程团队署名、原始链接、许可链接及修改说明；这不把许可延伸至 K&R。本文是**无视频讲次的书面课程资料**，不是课堂讲授、口述或问答的重建。两套课件的原页在中文译稿按序展示，不把存档页说成课堂实拍。

来源获取于 2026-11-06，原始文件、SHA-256、实际阅读范围和图片检查记录见本讲 `sources/manifest.json`、`sources/coverage.json`。三个课程文件的 HTTP Last-Modified 均显示 2025-09-05，不能保证与 2020 发布时逐字相同。未运行 `pointers.c`、GDB 或 xv6 实验。
