---
source: RISC-V User-Level ISA V2.1draft，第 18 章 Calling Convention，课表所链 PDF 印刷页 89–92
license: 旧版摘录未见明确再利用许可；本文为技术规则的自主中文讲解，不是全文译文
status: 精读课表指定的四页 V2.1draft 摘录。后续 ABI 规则仅作版本对照。
---

# 第 5 讲 · 从类型到寄存器：精读 Calling Convention

函数调用的二进制接口需要回答三个问题：**一个值有多大、这个值放在哪里、调用结束后哪些状态仍然有效？** C 的函数声明只提供类型层信息；真正让不同目标文件协作的是数据布局和调用约定。

试着先在纸上画出 `a0` 和 `a1`。一个参数就一定从 `a0` 开始吗？一个返回值就一定用不着 `a1` 吗？带着这两个预测读印刷页 89–92；看见 pointer-word 时先写出这一列究竟是 4 字节还是 8 字节。

**版本范围。** 课表链接的是 *User-Level ISA V2.1draft* 的历史摘录。下面按技术问题重述 §18.1–18.3 与两张表的全部寄存器分组，并标明原页位置；不是逐段翻译，也不把其中的旧约定当成 2020 年或今天某个工具链的运行记录。三组分步图与核对题均为编者推导。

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

## §1 数据模型：64 位机器不代表每个类型都是 64 位

对应指定阅读 §18.1、表 18.1。这里的 RV32、RV64 区分的是整数寄存器宽度，通常记作 XLEN。指定材料采用下面两种 C 数据模型：

| 类型 | RV32 大小 | RV64 大小 | 阅读时应记住什么 |
|---|---:|---:|---|
| `char` | 1 字节 | 1 字节 | 字节仍是 8 位 |
| `short` | 2 字节 | 2 字节 | 不随 XLEN 增长 |
| `int` | 4 字节 | 4 字节 | RV64 的 `int` 仍是 32 位 |
| `long` | 4 字节 | 8 字节 | 跟随该数据模型的寄存器宽度 |
| 指针 | 4 字节 | 8 字节 | RV64 指针占 8 字节 |
| `long long` | 8 字节 | 8 字节 | RV64 中也不是 128 位 |
| `float` | 4 字节 | 4 字节 | IEEE 单精度 |
| `double` | 8 字节 | 8 字节 | IEEE 双精度 |
| `long double` | 16 字节 | 16 字节 | 该文档规定的 128 位浮点格式 |

因此 RV32 使用 ILP32，RV64 使用 LP64。名称描述的是 `int`、`long`、pointer 的大小组合，并不表示所有 C 实现都必须采用它。

### §1.1 放进较宽寄存器时，剩下的位是什么？

把 8 位或 16 位数装进整数寄存器，需要规定高位如何填写。指定阅读规定：普通 `char` 和 `unsigned char` 按无符号 8 位处理，`unsigned short` 按无符号 16 位处理；它们扩展时补零。`signed char` 与 `short` 扩展时复制符号位。

例如把有符号 8 位的 `-2` 扩展为 64 位，应保持数学意义上的 `-2`，所以高位全是 1；把无符号 8 位的 `254` 扩展，则高位补零。这两个值原来的低 8 位相同，扩展后的 64 位表示却不同。

**RV64 的 32 位值有一条尤其容易漏读的规定：即便是无符号 32 位类型，也以其 32 位表示的符号扩展形式保存在整数寄存器中。** 因此看到寄存器高 32 位全是 1，不能直接推断源变量的 C 类型一定有符号。这里讨论的是 ABI 表示，不是改写 C 无符号数的算术含义。

内存中的类型还要满足自然对齐。直观上，4 字节整数的地址通常按 4 对齐，8 字节对象按其要求对齐。结构体中间和末尾可能出现 padding，所以 `sizeof(struct)` 不必等于各成员大小之和。最后一句是编者对“自然对齐”的应用解释；原材料没有逐一展开结构体布局算法。

### 编者精读 · 先问是在描述寄存器，还是在转换 C 类型

印刷页 89 最容易跳过的是 `bits 63..31` 中的 **31**。这句话连同原符号位一起说了 33 个相等的位，并不是说内存里多存四个字节。

<form class="rag-reel" id="unsigned-register" tabindex="-1" aria-labelledby="unsigned-register-title">
<div class="rag-toolbar">
<strong id="unsigned-register-title">精读 §18.1：高 32 位全是 1，源变量就一定是负数吗？</strong>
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
<figure class="diagram" id="unsigned-register-full" title="全图 · 同一数值的两个问题"><img src="assets/diagrams/unsigned-register.svg" width="480" height="360" alt="上排问这份约定怎样在 RV64 寄存器里表示一个 32 位整数；下排问把同一个 C 无符号值转换成 64 位无符号数会得到什么。" /></figure>
<p><strong>同一数值的两个问题</strong>上排问这份约定怎样在 RV64 寄存器里表示一个 32 位整数；下排问把同一个 C 无符号值转换成 64 位无符号数会得到什么。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="unsigned-register-1" title="1 / 3　先只看低半"><img src="assets/diagrams/unsigned-register-1.svg" width="480" height="360" alt="设 unsigned int x 的位模式是 0x80000001，数学值为 2 的 31 次方加 1。位 31 等于 1。" /></figure>
<p><strong>先只看低半</strong>设 unsigned int x 的位模式是 0x80000001，数学值为 2 的 31 次方加 1。位 31 等于 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="unsigned-register-2" title="2 / 3　按旧文档补全寄存器"><img src="assets/diagrams/unsigned-register-2.svg" width="480" height="360" alt="文档要求整数寄存器内的 32 位表示做符号扩展，即使类型是无符号。于是高 32 位全为 1，低半不动。" /></figure>
<p><strong>按旧文档补全寄存器</strong>文档要求整数寄存器内的 32 位表示做符号扩展，即使类型是无符号。于是高 32 位全为 1，低半不动。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="unsigned-register-3" title="3 / 3　真正转换成 unsigned long"><img src="assets/diagrams/unsigned-register-3.svg" width="480" height="360" alt="转换后的值仍是 2147483649，64 位的高半必须为零。不能把上排整串位直接当成已经转好的 64 位结果。" /></figure>
<p><strong>真正转换成 unsigned long</strong>转换后的值仍是 2147483649，64 位的高半必须为零。不能把上排整串位直接当成已经转好的 64 位结果。</p>
</div>
</div>
</form>

**换个反例。** 对 `unsigned short` 的 `0x8001`，这份摘录要求补零，不是把位 15 一路复制到位 63。对 `unsigned int` 的 `0x80000001` 却要用上图的寄存器形式。即使低半看似相似，也不能省掉类型这一步。课堂关于指令和寄存器宽度的讨论见 [36:00 ABI 名称与位宽](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2160)。

<details><summary>已知某个 RV64 寄存器为 0xffffffff80000001，能唯一确定 C 声明吗？</summary>

不能。仅在这份约定内，同一个低 32 位模式的 int 和 unsigned int 便可产生同一串寄存器位。需要函数声明、调试类型或后续操作才能继续区分。

</details>

## §2 参数怎样进入被调用函数？

对应指定阅读 §18.2。先固定一个便于推理的单位：**pointer-word 是一个指针的大小**，RV32 是 4 字节，RV64 是 8 字节；不要与汇编里固定 32 位的 word 混为一谈。

### §2.1 整数参数、寄存器槽与栈

文档用一幅概念模型描述传参：把参数排成按指针大小对齐的记录，前八个 pointer-word 对应参数寄存器，其余部分放到栈上。普通整数参数使用 `a0` 至 `a7`。小于槽宽的参数占槽的低有效位；在该文档的小端内存布局里，小对象对应栈槽的低地址部分。

编者例：一个函数接收九个 RV64 的 `long`，前八个分别通过 `a0` 至 `a7` 传入，第九个通过栈传入。在被调函数刚进入、尚未调整 `sp` 时，可以以入口 `sp` 为基准寻找栈参数。若函数随后把 `sp` 减去 32，那么同一参数相对于新 `sp` 的偏移也会增加 32。**“参数在 sp 处”必须连同观察时刻一起理解。**

**编者复算 · 印刷页 90 的入口 `sp`。** 令第九、十个参数也都是 `long`，入口 `sp = 0x9000`，序言将它减 32。此时寄存器参数有没有另存一份并不由这个概念模型保证。

| 观察对象 | 入口时 | 序言结束 `sp=0x8fe0` 后 | 绝对地址 |
|---|---|---|---|
| 第九个参数 | `0(sp)` | `32(sp)` | `0x9000` |
| 第十个参数 | `8(sp)` | `40(sp)` | `0x9008` |

若调试器在序言之后才停下，读 `0(sp)` 查到的是当前栈帧的一部分，未必是任何参数。这里假设普通整数定参、无隐含参数、没有其他动态栈调整。

### §2.2 比一个槽宽更大的参数

旧文档为两倍 pointer-word 大小的基本类型规定：放到栈上时自然对齐，放进整数参数寄存器时使用偶数开头的一对寄存器，低半部分在偶数编号的参数寄存器里。比两个槽还大的参数则按引用传递。

编者例：按照这份旧文档，在 RV32 调用 `void combine(int tag, long long value)` 时：

1. `tag` 用 `a0`。
2. `value` 需要两个 32 位槽。
3. 按偶数寄存器对规则，低 32 位放 `a2`，高 32 位放 `a3`。
4. `a1` 在这次传参中留空。

“有空寄存器却不用”并不必然是编译器浪费；它可能是在遵守对齐约定。**这个偶数对例子用于理解课表指定的 V2.1draft，不能直接当作现行 psABI 对所有定参调用的规则。** 现代工具链的整数及变参传递规则已有调整，调试时应同时看所用 ABI 与实际反汇编。

### §2.3 浮点数与可变参数

旧版 RVG 约定另外使用 `fa0` 至 `fa7`。该文档按前述概念槽的位置，把适用的浮点参数交给对应编号的浮点参数寄存器。它还指出两类例外：

- 作为 union 内容或结构体数组字段传递的浮点数，走整数寄存器规则。
- 可变参数函数中，声明里没有逐个命名的浮点参数，也走整数传参规则。

例如理解 `printf` 时，不能只看到一个实参在 C 中是 `double`，就认定它一定从 `fa0` 开始传递；还要看它是不是变参部分。这里是阅读规则的解释，并不是本讲视频做过的浮点演示。

这份旧文档的浮点寄存器分配描述同样具有版本性，不能替代当前工具链对应的硬浮点 ABI 规范。

**编者核对 · 同一位模式换通道。** 只按这份旧摘录的 RV64G 规则，比较 `f(int tag, double x)` 与 `g(int tag, ...)`，两边各传一个 `int` 和一个 `double`。前者的 `x` 是具名浮点参数，对应旧模型的 `fa1`；后者的这个 `double` 属于未具名部分，走 `a1`。两者都是 8 字节，差别来自原型，而不是数值大小。此例特意采用历史文档的混排编号，不用于预测现行硬浮点 ABI。

## §3 返回结果怎样回到调用者？

对应指定阅读 §18.2 后半。整数返回值主要通过 `a0`，需要两个 pointer-word 时还会用到 `a1`；符合文档条件的浮点返回值通过 `fa0`、`fa1`。文档允许基本浮点值，或只含一至两个浮点值的结构体，使用相应浮点返回通道；其他能放进两个 pointer-word 的结果使用整数返回寄存器。

普通 RV64 `long long` 只有 64 位，一个整数寄存器就够。需要使用 `a0/a1` 的原因是**结果宽度或聚合类型的 ABI 分类**，不是“函数可以随便选其中一个寄存器”。调用者与被调者必须就返回位置达成一致。

结果太大时，流程改成：

1. 调用者准备可容纳结果的内存。
2. 把该内存的地址作为隐含的第一个参数交给被调者。
3. 被调者把结果写到那里。

这样返回的是大对象，但跨调用边界传递的是一个地址。对反汇编而言，源代码里看不见的隐含参数可能占据原本以为属于“第一个显式参数”的位置。

### 编者精读 · 源码里没有写出来的参数

对照印刷页 90 的返回规则，假设有 `struct Pair { long x, y; }` 和 `struct Triple { long x, y, z; }`，两个函数都只接收一个显式的 `long tag`。这里不含浮点字段，不涉及特殊浮点分类。

<form class="rag-reel" id="hidden-result" tabindex="-1" aria-labelledby="hidden-result-title">
<div class="rag-toolbar">
<strong id="hidden-result-title">精读 §18.2：函数只有一个显式参数，为什么要看 a1？</strong>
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
<figure class="diagram" id="hidden-result-full" title="全图 · 比较同类整数结构体的两种大小"><img src="assets/diagrams/hidden-result.svg" width="480" height="360" alt="上排画小结果返回后的寄存器。下面画大结果在调用前的参数和返回后落在内存中的三个字段；两排属于不同调用。" /></figure>
<p><strong>比较同类整数结构体的两种大小</strong>上排画小结果返回后的寄存器。下面画大结果在调用前的参数和返回后落在内存中的三个字段；两排属于不同调用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="hidden-result-1" title="1 / 4　两个 long 刚好装下"><img src="assets/diagrams/hidden-result-1.svg" width="480" height="360" alt="在这份 RV64 规则中，两个 long 共 16 字节。普通整数聚合若恰好这么大，返回时可用 a0、a1。" /></figure>
<p><strong>两个 long 刚好装下</strong>在这份 RV64 规则中，两个 long 共 16 字节。普通整数聚合若恰好这么大，返回时可用 a0、a1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="hidden-result-2" title="2 / 4　再添一个 long"><img src="assets/diagrams/hidden-result-2.svg" width="480" height="360" alt="三个 long 占 24 字节，超过两槽。调用者必须先准备足够大的结果区，不能靠第三个返回寄存器补齐。" /></figure>
<p><strong>再添一个 long</strong>三个 long 占 24 字节，超过两槽。调用者必须先准备足够大的结果区，不能靠第三个返回寄存器补齐。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="hidden-result-3" title="3 / 4　隐含参数挤占第一槽"><img src="assets/diagrams/hidden-result-3.svg" width="480" height="360" alt="被调函数开始时，a0 是结果区地址，显式整数参数 tag 顺延到 a1。这一步画的是入口状态。" /></figure>
<p><strong>隐含参数挤占第一槽</strong>被调函数开始时，a0 是结果区地址，显式整数参数 tag 顺延到 a1。这一步画的是入口状态。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="hidden-result-4" title="4 / 4　通过地址交付结果"><img src="assets/diagrams/hidden-result-4.svg" width="480" height="360" alt="被调者把三个字段写到该区域。调用者从自己的结果区取得对象，不依赖调用后 a0 仍保留原地址。" /></figure>
<p><strong>通过地址交付结果</strong>被调者把三个字段写到该区域。调用者从自己的结果区取得对象，不依赖调用后 a0 仍保留原地址。</p>
</div>
</div>
</form>

| RV64 的两个原型 | 进入函数时 | 结果交付时 |
|---|---|---|
| `struct Pair pair(long tag)` | `a0` 是 tag | `a0/a1` 容纳结果 |
| `struct Triple triple(long tag)` | `a0` 指向调用者的结果区，`a1` 是 tag | 结果已经写入内存 |

**边界反例。** 若改成 RV32，三个 `long` 只占 12 字节，但两个 pointer-word 也缩成 8 字节，所以仍需走内存。分类不是拿一个固定的“16 字节阈值”套两列。对照 [42:00 a1 可否参与返回](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2520)。

<details><summary>返回 Triple 时，若另有八个显式的 long 参数，它们还能全进整数参数寄存器吗？</summary>

按上述旧版 RV64 整数模型，结果区地址先占一槽，显式的前七个占 a1 到 a7，第八个就需要栈槽。这里没有变参、浮点数和额外对齐空槽。

</details>

## §4 哪些寄存器必须恢复？

对应指定阅读表 18.2。理解这张表的关键不是“谁执行了一条 store”，而是**返回时谁对旧值负责**。

| 角色 | 整数寄存器 | 浮点寄存器（旧版 RVG） | 对调用者的承诺 |
|---|---|---|---|
| 参数与结果 | `a0–a7`，其中 `a0–a1` 也放结果 | `fa0–fa7`，其中 `fa0–fa1` 也放结果 | 调用后旧内容不保证保留 |
| 临时值 | `t0–t6` | `ft0–ft11` | 调用后旧内容不保证保留 |
| 被调者保存值 | `s0–s11` | `fs0–fs11` | 被调函数若改变，就要在返回前恢复 |
| 返回控制位置 | `ra` | — | 调用者负责保护仍需使用的旧返回地址 |
| 栈位置 | `sp` | — | 返回时恢复调用者的栈指针 |

还有几个不能当成普通临时寄存器使用的名字：`zero` 恒为零，`gp` 是全局指针，`tp` 是线程指针。`s0` 与 `fp` 是同一个整数寄存器的两个名字；当它作为帧指针使用时，仍然遵守被调者保存规则。

寄存器号的对应关系是：`ra=x1`，`sp=x2`，`gp=x3`，`tp=x4`；`t0–t2=x5–x7`；`s0=x8`、`s1=x9`；`a0–a7=x10–x17`；`s2–s11=x18–x27`；`t3–t6=x28–x31`。浮点寄存器则分为 `f0–f7` 临时、`f8–f9` 保存、`f10–f17` 参数、`f18–f27` 保存、`f28–f31` 临时。

### §4.1 栈的两个独立要求

指定阅读明确规定：栈向低地址增长，`sp` 保持 **16 字节对齐**。

在 RV64 保存一个 `ra` 需要 8 字节，但标准调用边界下只把一个原本对齐的 `sp` 减去 8，会破坏 16 字节对齐。减去 16 同时满足空间与对齐要求。**“寄存器占 8 字节”与“栈指针按 16 字节对齐”是两条规则，不应互相替代。**

印刷页 91 的表 18.2 把 `ra` 列为 Caller，把 `sp`、`s0/fp` 列为 Callee；“栈帧内的返回地址一定在 `fp−8`”却不是这张表给出的保证。回看 [48:00 课堂序言和尾声](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t2880)、[51:00 手写的非叶函数](#/c/mit-6.s081-2020/lec/lec05?v=draft&section=t3060) 与[有明确帧记录时的数值推演](#/c/mit-6.s081-2020/lec/lec05?v=notes&section=frame-chain)。

## §5 没有浮点硬件时怎么办？

对应指定阅读 §18.3。Soft-float 调用约定不使用 F、D、Q 扩展的浮点指令，也不依赖浮点寄存器组。整数参数与栈规则保持一致，浮点参数和结果则按照同样大小的整数值规则通过整数寄存器或内存传递。

用一个与原文同类型组合的编者例子检查自己是否理解：

```c
double evaluate(int mode, double x, long double scale);
```

按照该旧文档的 soft-float 规则：

| 项目 | RV32 | RV64 |
|---|---|---|
| `mode` | `a0` | `a0` |
| `x` | `a2/a3` | `a1` |
| `scale` | 大于两个 pointer-word，用 `a4` 传地址 | 正好两个 pointer-word，用 `a2/a3` |
| 返回的 `double` | `a0/a1` | `a0` |

### 编者精读 · 逐槽检查空位和分界

<form class="rag-reel" id="soft-slots" tabindex="-1" aria-labelledby="soft-slots-title">
<div class="rag-toolbar">
<strong id="soft-slots-title">精读 §18.3：同一个 long double，何时要传地址？</strong>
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
<figure class="diagram" id="soft-slots-full" title="全图 · 运输位模式，先算两个槽的容量"><img src="assets/diagrams/soft-slots.svg" width="480" height="360" alt="蓝绿两行是入口状态，紫线是返回时的寄存器复用。这里只推演课表链接的旧版 soft-float 示例，不推断真实编译器的选择。" /></figure>
<p><strong>运输位模式，先算两个槽的容量</strong>蓝绿两行是入口状态，紫线是返回时的寄存器复用。这里只推演课表链接的旧版 soft-float 示例，不推断真实编译器的选择。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="soft-slots-1" title="1 / 4　先放整数 mode"><img src="assets/diagrams/soft-slots-1.svg" width="480" height="360" alt="32 位和 64 位的 a0 都能放下一个 int。还要留意第二个参数 double 需要多少个槽。" /></figure>
<p><strong>先放整数 mode</strong>32 位和 64 位的 a0 都能放下一个 int。还要留意第二个参数 double 需要多少个槽。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="soft-slots-2" title="2 / 4　再放 double x"><img src="assets/diagrams/soft-slots-2.svg" width="480" height="360" alt="在旧版 RV32 规则下，x 需要偶奇寄存器对，于是 a1 空着，低高半分别在 a2、a3。RV64 的一个 a1 就够。" /></figure>
<p><strong>再放 double x</strong>在旧版 RV32 规则下，x 需要偶奇寄存器对，于是 a1 空着，低高半分别在 a2、a3。RV64 的一个 a1 就够。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="soft-slots-3" title="3 / 4　比较 long double scale"><img src="assets/diagrams/soft-slots-3.svg" width="480" height="360" alt="16 字节大于 RV32 的两槽，改用 a4 传地址。在 RV64 正好两槽，a2 与 a3 各存一半。" /></figure>
<p><strong>比较 long double scale</strong>16 字节大于 RV32 的两槽，改用 a4 传地址。在 RV64 正好两槽，a2 与 a3 各存一半。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="soft-slots-4" title="4 / 4　返回时角色改变"><img src="assets/diagrams/soft-slots-4.svg" width="480" height="360" alt="返回值 double 为 8 字节，按同宽整数规则分配。RV32 使用 a0、a1，RV64 只用 a0，无须沿用输入 x 的位置。" /></figure>
<p><strong>返回时角色改变</strong>返回值 double 为 8 字节，按同宽整数规则分配。RV32 使用 a0、a1，RV64 只用 a0，无须沿用输入 x 的位置。</p>
</div>
</div>
</form>

**如何交叉核对。** 印刷页 91 末段的 RV32 例子同时触发两条规则：第二个参数先因偶数对而跳过 `a1`，第三个参数再因超过两槽而传地址。若误把 `long double` 当成 8 字节，RV32 的 `a4` 就会被误判成一半数据；若误把返回值也从 `a2` 开始排，又会错过结果通道对 `a0/a1` 的重新使用。第 92 页接续的是浮点环境接口，并没有再定义一组返回寄存器。

同一个 `double` 的位表示并没有变成整数运算语义；只是运输这些位的通道改成了整数寄存器。文档最后指出，动态舍入模式和累计异常标志可通过 C99 的 `fenv.h` 接口访问。

## 阅读检查

<details><summary>为什么看到 RV64 的寄存器有 64 位，仍不能用 ld 去读任意 int？</summary>

寄存器宽度与内存对象宽度不同。`int` 只有 4 字节，`ld` 会读 8 字节，可能把相邻对象一起读入。应使用匹配对象大小和有符号性的加载方式。

</details>

<details><summary>调用者把一个仍要用的值放在 t0，随后调用外部函数，能否要求对方保留它？</summary>

不能。`t0` 是 caller-saved；调用者应提前保存，或选择合适的被调者保存寄存器并履行自己对上层调用者的恢复义务。

</details>

<details><summary>只有一个 8 字节返回地址要保存，为什么仍可能分配 16 字节？</summary>

空间要求只回答“放得下吗”；16 字节对齐回答“sp 是否满足调用约定”。两者都要成立。

</details>

<details><summary>RV32 空着的 a1，为什么在返回时又可以用？</summary>

参数布局约束入口，返回布局约束出口。空槽来自入参 double 的对齐，不代表该寄存器被永久保留；8 字节的返回结果按返回规则从 a0 开始。

</details>

<details><summary>一组寄存器转储能否区分 RV64 的 double x 是走 soft-float，还是可变参数的未具名部分？</summary>

仅看到 x 的位模式处在某个整数参数寄存器，通常不能。两条规则都可能这样传递。应先查调用双方的 ABI、声明和该实参是否具名，再看调用点附近怎样布置参数。

</details>

## 来源、版本与许可核对

- [Fall 2020 课表 · 9 月 21 日](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)只将下列 Calling Convention 摘录列作本讲预习。涉及现行约定时可另查 [RISC-V ELF psABI · Calling Convention](https://riscv-non-isa.github.io/riscv-elf-psabi-doc/)，不能用它倒改旧版原文。

- 指定阅读：[Calling Convention](https://pdos.csail.mit.edu/6.S081/2020/readings/riscv-calling.pdf)，第 18 章 §18.1–18.3，PDF 4 页，对应印刷页 89–92。页眉为 *Volume I: RISC-V User-Level ISA V2.1draft*；不是“2020 版 psABI”。
- PDF 第 3 页明确署名 **Copyright © 2010–2014, The Regents of the University of California. All rights reserved.** 四页摘录中没有找到授权翻译或再分发的许可正文。因此本页自主讲解技术规则，没有把摘录逐段翻成全文，也没有把原页图片放入公开页面。
- 另外查看了现行 [riscv-isa-manual LICENSE](https://github.com/riscv/riscv-isa-manual/blob/master/LICENSE)，其为 CC BY 4.0；没有把该现行许可直接套到这份历史摘录上。核对记录见本地 `sources/license-review.json`。
- 表 18.1 与表 18.2 已从原 PDF 第 2、3 页渲染并实际查看。上文表格是技术事实的重新组织，例子是编者用于解释规则的示例。
- [课堂 slides](https://pdos.csail.mit.edu/6.S081/2020/lec/l-riscv-slides.pdf) 六页均已查看，仅用于核对课堂内容，不在课程资料重复翻译。课堂的 GDB 演示、问答和栈帧图见中文译稿。
- 抓取日期、文件哈希与 Last-Modified 保存在 `sources/manifest.json`。旧版文档与现行 ABI 的差异已在 §2 标明；本文没有运行编译器、xv6 或实验验证这些示例。
