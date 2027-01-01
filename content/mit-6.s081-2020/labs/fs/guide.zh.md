---
source: MIT 6.S081 Fall 2020 fs 实验页；fs 分支 74a81c6 的 mkfs、内核、用户测试与 grade-lab-fs
license: 本页为编者自主实验指导；官方要求据 CC BY 3.0 US 实验页，教材与源码为 MIT 许可
status: 已静态核对盘上布局、边界、源码与评分条件；未运行实验，不含完整实现
---

# 文件系统实验指导

**已经打印 `wrote 65803 blocks`，怎么还会失败？** 假如逻辑块 523 又写进了 267 对应的数据块，文件长度完全可以是对的。第二题也有类似的陷阱：删掉 `a` 以后，先前通过 `b` 打开的文件仍活着，重新打开 `b` 却应该失败。两题都要追踪地址或名字实际指向的对象，而不只看返回值。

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

本页以下均为**编者指导**；官方任务、完整提示和验收输出见[实验说明](#/c/mit-6.s081-2020/lab/fs?v=zh)。

## 1. 先认清四种对象

| 对象 | 保存什么 | 本实验关心什么 |
|---|---|---|
| 目录项 `struct dirent` | 名字、inode 编号 | `path` 在目录中指向哪个 inode |
| 磁盘 inode `struct dinode` | 类型、长度、链接数、块地址 | 不增大结构，重新分配 13 个地址槽的职责 |
| 内存 inode `struct inode` | 磁盘字段的副本，加锁、引用数等 | 地址数组要与磁盘格式匹配；持锁读写内容 |
| 块缓存 `struct buf` | 某个磁盘块的内存副本 | 间接块也是磁盘块；修改须纳入日志，使用后须释放 |

文件描述符又是另一层：`struct file` 保存打开模式、当前偏移以及 inode 引用。跟随符号链接时，应先确定最终 inode，再把它交给原有的打开文件逻辑。

### 建议的代码阅读顺序

1. `kernel/fs.h`、`kernel/file.h`：磁盘与内存 inode，`BSIZE`、`NDIRECT`、`NINDIRECT`、`MAXFILE`。
2. `kernel/fs.c`：`bmap` → `readi` / `writei` → `itrunc`；再看 `balloc` / `bfree`、`iupdate`。
3. `kernel/sysfile.c`：`create`、`sys_open`、`sys_link`、`sys_unlink`；回到 `fs.c` 看 `namei` / `nameiparent`。
4. 遇到资源释放或日志疑问时，看 `bio.c` 的 `bread` / `brelse`、`log.c` 的 `begin_op` / `end_op` / `log_write`。

教材第 8 章是前置阅读。[第 14 讲课程资料](#/c/mit-6.s081-2020/lec/lec14?v=materials)中 §8.8–8.10 讲 inode、引用与文件内容映射，§8.11–8.14 讲目录、路径和系统调用；日志部分见[第 15 讲课程资料](#/c/mit-6.s081-2020/lec/lec15?v=materials)。这里以 `fs` 分支的起始文件为准。先划清环境：**宿主机运行 `make` 和 `mkfs/mkfs` 来构建 `fs.img`，xv6 内核运行的是自己的文件系统代码，三个测试命令都在 xv6 的 `$` 提示符下执行。**

## 2. 大文件：地址槽数量不变，层数增加

原结构有 13 个地址槽：12 个直接地址，加 1 个一级间接地址。现在仍只有 13 个槽，但改成 11 个直接地址、1 个一级间接地址和 1 个二级间接地址。

```text
inode 的 addrs[0..10] ───────────────────→ 数据块
         addrs[11] ─→ 一级地址表 ─────────→ 数据块
         addrs[12] ─→ 二级地址表 ─→ 一级地址表 ─→ 数据块
```

这是编者依据官方布局要求绘制的文字示意。地址表中的项是磁盘块号，不是指向内存的 C 指针。二级地址表里的每一项指向一张一级地址表，不能直接把它当作数据块来读写。

### 为什么是 65803，而不是 65804？

一个块为 1024 字节，一个块号为 4 字节，因此一张地址表有 `1024 / 4 = 256` 项。三个区域分别覆盖：

| 区域 | 容量（数据块数） | 从 0 开始的逻辑块号 |
|---|---:|---|
| 直接区域 | 11 | 0–10 |
| 一级间接区域 | 256 | 11–266 |
| 二级间接区域 | 256 × 256 | 267–65802 |

总数为 `11 + 256 + 65536 = 65803`；最后一个合法块号是 **65802**。最大文件内容是 $65803\times1024=67382272$ 字节。最大文件要另用 1 张独立一级表、1 张二级根表、256 张子表，即 **258 个地址表块**。在数据区占 $65803+258=66061$ 块，不含 inode 和目录本身。对照[第 14 讲 36:00，268 KiB 上限与二级间接](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t2160)。

`MAXFILE` 的单位是**块**；`ip->size` 的单位是**字节**。扩大文件系统总容量 `FSSIZE`，并不会自动扩大 `MAXFILE`，反过来也一样。

### 二级下标怎么拆？

<form class="rag-reel" id="inode-boundary" tabindex="-1" aria-labelledby="inode-boundary-title">
<div class="rag-toolbar">
<strong id="inode-boundary-title">在第 522 和 523 块之间，哪张表要换？</strong>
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
<figure class="diagram" id="inode-boundary-full" title="全图 · 13 个地址槽的三条路径"><img src="assets/diagrams/inode-boundary.svg" width="500" height="371" alt="左边是 inode 的槽下标，最右是容量；播放后最右改为逻辑块号。箭头实际保存的是磁盘块号，不是这些逻辑编号。" /></figure>
<p><strong>13 个地址槽的三条路径</strong>左边是 inode 的槽下标，最右是容量；播放后最右改为逻辑块号。箭头实际保存的是磁盘块号，不是这些逻辑编号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="inode-boundary-1" title="1 / 4　266：一级区最后一项"><img src="assets/diagrams/inode-boundary-1.svg" width="500" height="371" alt="先跨过 11 个直接块。相对编号 255 仍在一级表中，不用访问二级根表。" /></figure>
<p><strong>266：一级区最后一项</strong>先跨过 11 个直接块。相对编号 255 仍在一级表中，不用访问二级根表。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="inode-boundary-2" title="2 / 4　267：二级区第一项"><img src="assets/diagrams/inode-boundary-2.svg" width="500" height="371" alt="扣掉 11 和 256，余下 0。必须经根表第 0 项找到一张子表，再通过子表第 0 项找到数据。" /></figure>
<p><strong>267：二级区第一项</strong>扣掉 11 和 256，余下 0。必须经根表第 0 项找到一张子表，再通过子表第 0 项找到数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="inode-boundary-3" title="3 / 4　522：第一张子表的末尾"><img src="assets/diagrams/inode-boundary-3.svg" width="500" height="371" alt="相对编号是 255，商为 0，余数为 255。这次仍沿原来的根表项走。" /></figure>
<p><strong>522：第一张子表的末尾</strong>相对编号是 255，商为 0，余数为 255。这次仍沿原来的根表项走。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="inode-boundary-4" title="4 / 4　523：进位"><img src="assets/diagrams/inode-boundary-4.svg" width="500" height="371" alt="相对编号为 256。商变成 1，余数回到 0。若读到块 267 的内容，检查是否忽略了商。" /></figure>
<p><strong>523：进位</strong>相对编号为 256。商变成 1，余数回到 0。若读到块 267 的内容，检查是否忽略了商。</p>
</div>
</div>
</form>

先判断逻辑块落在哪个区域。落入二级区域后，减去前两个区域覆盖的块数，得到相对于二级区域开头的编号 `r`。接着问两个问题：

- 它属于第几组 256 个数据块？用整除决定二级表的槽位。
- 它是该组内第几个数据块？用余数决定一级表的槽位。

先在纸上验算 `r = 0、255、256`：它们应依次落到第一组首项、第一组末项、第二组首项。还要检查整个文件的块号 10/11、266/267、65802/65803。把“文件中的编号”和“二级区域内部的编号”写成不同变量含义，能避免反复减偏移造成的错位。

**最小反例：只写 524 个整块。** 从一个空文件连续写入，每块开头放它自己的逻辑块号，关闭、重开、顺序读回。重点比较下表。这个自拟检查不需要 `lseek`，也没有把 xv6 假设成支持稀疏写入。`writei` 会拒绝 `off > ip->size`，直接跳到 523 写一个块不能证明映射错了。

| 逻辑块号 | 首字节偏移 | 预期路径 | 若读错，先检验什么 |
|---|---:|---|---|
| 10 / 11 | 10240 / 11264 | 最后一个直接槽 / 一级表第 0 项 | 是否仍按旧的 12 直接槽解释 |
| 266 / 267 | 272384 / 273408 | 一级表末项 / 二级 `(0,0)` | 切换区域时是否多减或少减 1 |
| 522 / 523 | 534528 / 535552 | 二级 `(0,255)` / `(1,0)` | 子表有没有真正换掉，旧内容是否仍可读 |
| 65802 / 65803 | 67381248 / 67382272 | 二级 `(255,255)` / 越界 | 最后一块可写满，下一次追加应被上限挡住 |

前 3 行可用小文件观察；末行留给完整测试。若给 267 和 523 的数据块返回了同一个盘块号，按顺序回读时先暴露的是**块 267 被改成 523**，不一定在写 523 时就报错。若 `readi` 读旧文件时又触发 `balloc`，先查上一次写入有没有发布且持久化每级表项：这版 `bmap` 遇到缺项会分配，不是无副作用的查询。

## 3. 分配、持久化、释放必须配套

### 按需分配一条路径

写入二级区域的一个数据块时，沿映射路径逐层检查：二级根块是否存在？对应的一级表是否存在？最终的数据块是否存在？只补齐当前访问路径上缺少的部分。

一开始就分配 256 张一级表，既浪费空间，也违背官方“按需分配”的提示。反过来，每次调用都分配新表会丢掉旧映射：已有非零块号应当复用。

### 修改在哪里，日志就记在哪里

| 修改对象 | 应追踪的持久化路径 |
|---|---|
| `ip->addrs[]` 的地址槽 | 内存 inode 的修改最终由 `iupdate` 写入磁盘 inode |
| 某个地址表块中的项 | 修改相应 `buf` 后用 `log_write` 登记该块 |
| 新块的占用位与初始化内容 | 沿已有 `balloc` 路径处理，不自行绕开位图和日志 |

`brelse` 是释放缓冲区锁和引用，**不等于把修改登记进日志**。一级表和二级表是两个不同的缓冲区：改了哪一张，就应审视哪一张需要 `log_write`。把二级表地址、一级表地址、最终数据地址混放在一个不断覆盖的变量中，很容易把日志记错对象。

`bread` 返回持锁的缓冲区。安排好每次 `bread` 对应的 `brelse`，包括已有块直接返回的路径；不要释放缓冲区后继续把其 `data` 当作自己独占的地址表使用。已有 `bmap` 位于调用者的文件系统操作与 inode 锁范围中，应沿用这套调用关系。

### itrunc 是映射树的逆过程

<form class="rag-reel" id="truncate-tree" tabindex="-1" aria-labelledby="truncate-tree-title">
<div class="rag-toolbar">
<strong id="truncate-tree-title">只写到块 268，截断时二级子树要归还几块？</strong>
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
<figure class="diagram" id="truncate-tree-full" title="全图 · 先数磁盘块"><img src="assets/diagrams/truncate-tree.svg" width="500" height="365" alt="画的是仍需处理的依赖，虚线表示已处理，并非逐项清零的盘面快照。四个位按 268、267、S、R 排列，不要求实际相邻。" /></figure>
<p><strong>先数磁盘块</strong>画的是仍需处理的依赖，虚线表示已处理，并非逐项清零的盘面快照。四个位按 268、267、S、R 排列，不要求实际相邻。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="truncate-tree-1" title="1 / 4　处理一个叶子"><img src="assets/diagrams/truncate-tree-1.svg" width="500" height="365" alt="示例逆序访问。归还块 268 的位图项之后，还需要子表里另一个非零项。遍历顺序不是题目规定。" /></figure>
<p><strong>处理一个叶子</strong>示例逆序访问。归还块 268 的位图项之后，还需要子表里另一个非零项。遍历顺序不是题目规定。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="truncate-tree-2" title="2 / 4　两个内容块都归还了"><img src="assets/diagrams/truncate-tree-2.svg" width="500" height="365" alt="此时不能停。子表 S 和根表 R 都由磁盘分配器取来，仍各占一个磁盘块。" /></figure>
<p><strong>两个内容块都归还了</strong>此时不能停。子表 S 和根表 R 都由磁盘分配器取来，仍各占一个磁盘块。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="truncate-tree-3" title="3 / 4　不再使用子表"><img src="assets/diagrams/truncate-tree-3.svg" width="500" height="365" alt="结束对 S 的缓存访问，与归还 S 的磁盘空间是两件事。对不存在的其余分支不做分配。" /></figure>
<p><strong>不再使用子表</strong>结束对 S 的缓存访问，与归还 S 的磁盘空间是两件事。对不存在的其余分支不做分配。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="truncate-tree-4" title="4 / 4　最后处理根表"><img src="assets/diagrams/truncate-tree-4.svg" width="500" height="365" alt="子树共释放四块。还要清掉 inode 对它的入口，并与其余区域一起完成长度与 inode 的持久化更新。" /></figure>
<p><strong>最后处理根表</strong>子树共释放四块。还要清掉 inode 对它的入口，并与其余区域一起完成长度与 inode 的持久化更新。</p>
</div>
</div>
</form>

把二级结构看成树，释放时要先处理子节点，再处理保存子节点地址的表：

1. 遍历实际存在的一级表，释放其中实际分配的数据块。
2. 用完一张一级表后释放它的缓存引用，并释放这张表占据的磁盘块。
3. 全部子表处理完后，释放二级根表。
4. 清理 inode 的地址槽、长度，并保持原来的 inode 更新路径。

这里有两个不同的“释放”：`brelse` 结束对缓存的使用；`bfree` 把磁盘块归还空闲位图。只做前者会泄漏磁盘空间，只做后者会留下缓存锁或引用。

不要借助会分配块的 `bmap` 去枚举本不存在的分支。一个只写了一部分的文件也必须能正常截断；遇到零项就说明相应子树不存在。

把图里的两块数据扩回整个样例文件：269 个内容块，1 张原有的一级表，1 张根表，1 张子表，共 272 块。把所有描述符都关闭，再删除最后的名字，检查这些块是否都从占用变为空闲。若还开着一个 fd，`iput` 的最后引用条件就未满足；此时没归还空间不能直接诊断为泄漏。另一条入口是 `sys_open` 对普通文件执行 `O_TRUNC`，不需要等到最后一个名字被删。

同一张位图可能被反复修改。`log_write` 会按盘块号吸收重复登记；释放 272 块不等于在日志里抄入 272 个旧数据块。判断日志压力应数一次事务里涉及的不同盘块，而不是只数 `bfree` 调用。[第 15 讲 45:00](#/c/mit-6.s081-2020/lec/lec15?v=draft&section=t2700)解释登记和固定的区别。

### 格式变了，旧镜像不能继续当作新格式使用

即使 `sizeof(struct dinode)` 没变，地址槽的含义也变了。内核和 `mkfs` 必须使用同一布局，内存与磁盘的 `addrs[]` 都要保持 13 项。若只将 `NDIRECT` 改成 11，而让某个数组仍写成 `NDIRECT + 1`，数组就会少一项。

按实验说明重建 `fs.img` 后再测，避免旧镜像中的第 12 个直接地址被新内核误认为一级地址表。重建镜像会重置 xv6 内的文件，这是该步骤本来的效果。

**重建前先复算盘面。** `fs.h` 里的 `dinode` 是 4 个 2 字节 `short`、1 个 4 字节 `uint` 大小字段和 13 个 4 字节盘块号，即 $8+4+52=64$ 字节，一块放 16 个。若缩成 12 个地址，大小变 60，1024 不能整除 60，`mkfs` 的断言就会先失败。内存 `inode` 本身另有锁等字段，不能拿它的总大小来算 `IPB`。

| 盘块范围 | 用途 | 从 `mkfs/mkfs.c` 和 `kernel/param.h` 复算 |
|---|---|---|
| 0、1 | 引导块、超级块 | 各 1 块 |
| 2–31 | 日志区 | `LOGSIZE = MAXOPBLOCKS × 3 = 30` |
| 32–44 | inode 区 | `NINODES = 200`，整数除法 `200 / 16 + 1 = 13` |
| 45–69 | 位图区 | 一块有 8192 位；`200000 / 8192 + 1 = 25` |
| 70–199999 | 数据区 | 共 199930 块，已有根目录及镜像程序，不等于初始空闲数 |

例如 inode 编号 17 在块 33 的槽 1；盘块 8192 对应块 46 的第 0 位。这是两套不同的换算。对照[第 14 讲 27:00 的布局图](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t1620)，具体数字按本分支重算。宿主机 `make clean` 会删除 `fs.img`，随后 `make qemu` 重新生成，先保留需要的测试数据。`mkfs:iappend` 的起始代码只处理直接和一级寻址，不能据 `MAXFILE` 变大就认定生成镜像时也能塞入任意大文件；原题的 `bigfile` 是**在启动后由 xv6 写入**的。

## 4. 符号链接：创建名字与解析目标是两件事

<form class="rag-reel" id="symlink-identity" tabindex="-1" aria-labelledby="symlink-identity-title">
<div class="rag-toolbar">
<strong id="symlink-identity-title">删掉 a 又创建 a，旧 fd 和新 open 会走到哪？</strong>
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
<figure class="diagram" id="symlink-identity-full" title="全图 · 路径在打开时再解释"><img src="assets/diagrams/symlink-identity.svg" width="500" height="364" alt="路径 a、b 在图中简写，实际测试用绝对路径。链接 B 存的是名字，不是指向普通文件 F 的固定引用。" /></figure>
<p><strong>路径在打开时再解释</strong>路径 a、b 在图中简写，实际测试用绝对路径。链接 B 存的是名字，不是指向普通文件 F 的固定引用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="symlink-identity-1" title="1 / 4　先查链接本身"><img src="assets/diagrams/symlink-identity-1.svg" width="500" height="364" alt="带 O_NOFOLLOW 打开 b 再做 fstat，观察的是链接 B 的类型。a 的文件内容与这次检查无关。" /></figure>
<p><strong>先查链接本身</strong>带 O_NOFOLLOW 打开 b 再做 fstat，观察的是链接 B 的类型。a 的文件内容与这次检查无关。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="symlink-identity-2" title="2 / 4　普通打开 b"><img src="assets/diagrams/symlink-identity-2.svg" width="500" height="364" alt="按 B 里保存的路径去查 a。得到 F 后，fd 经打开文件对象持有它，后续读写不再重新解释 b。" /></figure>
<p><strong>普通打开 b</strong>按 B 里保存的路径去查 a。得到 F 后，fd 经打开文件对象持有它，后续读写不再重新解释 b。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="symlink-identity-3" title="3 / 4　删除 a"><img src="assets/diagrams/symlink-identity-3.svg" width="500" height="364" alt="名字消失，新的普通 open(b) 无法找到目标。旧 fd 仍持有 F；旧对象还活着不等于名字仍存在。" /></figure>
<p><strong>删除 a</strong>名字消失，新的普通 open(b) 无法找到目标。旧 fd 仍持有 F；旧对象还活着不等于名字仍存在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="symlink-identity-4" title="4 / 4　同名不等于同一对象"><img src="assets/diagrams/symlink-identity-4.svg" width="500" height="364" alt="把 a 重新建成指向 b 的链接。新的普通查找会绕圈，必须以错误结束；旧 fd 不会自动改指向新 a。" /></figure>
<p><strong>同名不等于同一对象</strong>把 a 重新建成指向 b 的链接。新的普通查找会绕圈，必须以错误结束；旧 fd 不会自动改指向新 a。</p>
</div>
</div>
</form>

设普通文件为 `a`，符号链接为 `s`，其内容表示路径 `a`：

```text
目录项 s → 符号链接 inode → 路径字符串 "a"
                                  ↓ open 时再次查找
目录项 a → 普通文件 inode → 文件内容
```

硬链接则是两个目录项直接指向同一个 inode。创建符号链接不应给目标 inode 增加硬链接计数；目标甚至可能尚不存在。

先把以下行为写成自己的检查表：

| 操作 | 本实验要求的对象与结果 |
|---|---|
| `symlink("a", "s")` | 在 `s` 创建新的符号链接，保存目标路径 `a` |
| `a` 暂不存在时创建 `s` | 允许成功；创建时不要求解析目标 |
| 普通 `open("s", ...)` | 跟随链接；最终目标不存在则失败 |
| 带 `O_NOFOLLOW` 打开 `s` | 打开 `s` 的符号链接 inode 本身 |
| `s → t → a` | 连续跟随，直到普通目标或错误 |
| `s → t → s` | 以错误结束，不能无限跟随 |
| `unlink("s")` | 删除 `s` 这个名字，不删除目标 `a` |
| `link("s", "u")` | 为符号链接 inode 增加硬链接名字，不跟随到 `a` |

目录符号链接不在任务范围内。官方也没有在本页完整规定各种 Unix 路径边界语义；不要把宿主系统 man 手册里的全部行为自行升级为本实验的评分要求。

从[第 14 讲 12:00，删名后仍可使用 fd](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t0720)回看图中最后一格。实际测试在检查悬空和成环时还持有旧文件的 fd；旧对象可访问，不等于查同名路径仍会命中旧对象。

## 5. symlink 的实现骨架

### 先打通系统调用入口

新调用号、用户头文件声明、`user/usys.pl` 的生成入口、内核处理函数必须一致。还要检查 `kernel/syscall.c` 的处理函数声明和分发表：只有 `sys_symlink` 函数体，并不意味着系统调用号已经能分派到它。无需手改自动生成的 `user/usys.S`。

`T_SYMLINK` 是文件类型；`O_NOFOLLOW` 是打开方式的位标志。这两者处在不同的命名空间。检查当前分支已有标志，选择未使用的位，并用位运算判断它是否出现。不要用“整个 `omode` 是否恰好等于 `O_NOFOLLOW`”替代检查，因为它可以和读写模式组合。

**为什么 `stat_slink` 过了也不能证明位判断正确？** `kernel/fcntl.h` 的 `O_RDONLY = 0x000`，而测试用的恰是 `O_RDONLY | O_NOFOLLOW`，数值等于 `O_NOFOLLOW` 本身。另做一次 `O_RDWR | O_NOFOLLOW` 配合 `fstat`，不对链接内容写入。若只读组合成功而读写组合打开了目标，优先看掩码。旧的写、读写、创建、截断位分别是 `0x001`、`0x002`、`0x200`、`0x400`。`kernel/stat.h` 则是文件类型的定义处，不要混用这两类常量。

### 创建过程只负责保存目标字符串

可沿现有 `sys_mkdir` / `create` 的结构思考：

1. 取出两个路径参数，明确哪个是新名字，哪个是要保存的内容。
2. 在文件系统操作的日志范围内创建新类型 inode。
3. 将目标路径写入选定的存储位置，检查写入结果。
4. 释放 inode 锁与引用，结束操作，返回成功或失败。

这是工作顺序，不是完整实现。需要自行决定目标字符串的磁盘编码：是否保存结尾 NUL，还是依赖 inode 长度？选哪种都要让写入方和读取方一致，并保证读入内核缓冲区后有合法的字符串终止位置。把路径读到内核缓冲区再传给 `readi` / `writei` 时，要核对“用户地址还是内核地址”的参数含义。

`create` 成功返回的 inode **已经持锁**，`namei` 返回的 inode **没有持锁**；二者不能照抄同一套上锁步骤。每条失败分支也要明确当前持有什么资源。

日志的崩溃原子性不等于 C 函数返回 -1 时会自动撤销前面所有修改。尤其是创建成功但目标写入失败的情况，要检查自己留下了什么状态；`end_op` 本身不是回滚函数。

## 6. open：逐次跟随，每次只管理当前对象

在原有 `open` 找到并锁住 inode 后，思考一个有界的跟随过程：

1. 当前不是符号链接，或本次带有 `O_NOFOLLOW`，就不再跟随。
2. 否则读取并检查当前链接保存的路径。
3. 结束对旧链接 inode 的使用，再查找并锁住下一个目标。
4. 目标不存在或达到跟随深度上限，走错误清理；否则继续检查当前对象。
5. 取得最终 inode 后，再衔接原有设备检查、文件对象与 fd 分配、读写模式设置，以及适用的截断处理。

“递归跟随”描述的是语义，不要求用 C 递归。循环加计数器同样可以表达链接链；深度上限是环检测的近似，因此过长但没有环的链也可能被拒绝，这正是官方允许的取舍。

### 为什么必须先放下旧锁？

如果 `s` 指向自身，拿着 `s` 的 inode 锁又尝试锁住查找到的 `s`，会在第二次加锁时死锁，甚至还没来得及执行下一轮深度检查。更长的环也有同类问题。把目标字符串复制出来后，明确交接旧 inode 的锁与引用，不让跟随过程积累一串 inode 锁。

inode 的三个量不要混淆：

- 锁保护当下对内容的访问。
- `ref` 保护内存 inode 引用的生命周期。
- `nlink` 记录有多少目录项指向这个 inode。

仅 `iunlock` 不会释放引用；对未持锁的对象调用 `iunlockput` 也不正确。可在纸上为每个返回路径标注“无 inode／有引用未锁／有引用已锁”，再检查是否恰好释放一次。

### 为什么不要直接让所有 namei 都跟随？

因为 `link`、`unlink` 等调用必须操作符号链接本身。把跟随语义无条件塞进共享的路径查找函数，可能让 `open` 看似成功，却改变了其他系统调用的对象。按任务要求，把新增行为约束在需要它的调用路径中。

## 7. 用现象定位问题

先在宿主机的 `Makefile` 检查 `fs` 分支那段 `UPROGS`：起点只额外列出 `_bigfile`，`user/symlinktest.c` 在仓库里并不等于它已进入镜像。能启动 shell 却报找不到 `symlinktest`，先查镜像中的程序，再查系统调用。下表是编者的定位方法。

| 现象 | 优先检查 |
|---|---|
| 文件仍只能写到原来的长度 | `MAXFILE`、`writei` 上限、是否运行了新内核和正确分支 |
| 在 11、267 等边界附近出错 | 区域起点、偏移是否重复扣减、地址槽位置 |
| 二级区域第 256/257 个数据块交界出错 | 商与余数是否用反，是否仍误用第一张子表 |
| 大文件能写，读取却错位 | 返回的是数据块号还是某一级地址表的块号；旧镜像是否重建 |
| 删除后再建大文件，越来越早耗尽空间 | `itrunc` 是否回收所有叶子和两级地址表，是否清零 inode 地址 |
| `bget: no buffers` 或逐渐卡住 | `bread` / `brelse` 是否配对、是否有缓冲区锁泄漏 |
| 创建悬空符号链接失败 | 是否错误地在 `symlink` 内要求 `target` 已存在 |
| `O_NOFOLLOW` 无效 | 新位是否冲突；是否把组合标志当作相等值比较 |
| 自环测试挂住而不是报错 | 是否带着旧 inode 锁再次锁同一 inode；深度计数是否推进 |
| 普通测试通过，并发测试失败 | inode 锁、引用、日志范围和失败清理是否沿用现有协议 |
| 删除符号链接影响了目标文件 | 是否让 `unlink` 也跟随了链接 |

先完成大文件，再做符号链接，最后跑官方完整验收。官方专用命令在 xv6 shell 内执行：`bigfile`、`symlinktest`、`usertests`；`make grade` 在宿主系统的实验目录执行。应看到哪些输出，直接对照[实验说明](#/c/mit-6.s081-2020/lab/fs?v=zh)。时间统计与提交见[公共资料「实验的共同验收与提交步骤」](#/c/mit-6.s081-2020)。

### 对照 `grade-lab-fs` 看测试覆盖了什么

- **`bigfile`，40 分，QEMU 超时参数 180 秒。** 持续按 `BSIZE` 写 `big.file`，每 100 块打印一点。写入循环结束先核对块数，关闭、重开后逐块读，检查块首的 `int` 是否为逻辑编号。脚本分别匹配 `wrote 65803 blocks` 与 `bigfile done; ok`。测试并不核对每个字节；也没有主动删除 `big.file`，重跑不等于重测了空间回收。要单独验证回收，可以在 xv6 内 `rm big.file` 后再测。
- **`symlinktest`，共用一次 20 秒的 QEMU 调用。** `testsymlink` 的成功行 20 分：检查 `b → a` 的类型及读回、删名后的打开失败、再建 `a → b` 成环、创建指向不存在路径的 `c`，再建 `1 → 2 → 3 → 4`、最后创建普通文件 `4`。通过 `1` 写入 `#`，从独立打开的 `4` 读出 `#`；前者偏移推进不应挪动后者的偏移。
- **`concur` 的成功行另 20 分。** 两个子进程各循环 100 次，交错尝试为 `z` 建名为 `y` 的链接、检查类型或删除 `y`。一次查找失败不一定是 bug，名字可被另一进程删除；若 `stat_slink` 成功，类型必须是 `T_SYMLINK`。注意测试辅助函数自身未逐次关闭打开的 fd，不能把后续每次失败都解释为目录项丢失。自拟重复检查要配对 `close`，再区分文件描述符耗尽和 inode 泄漏。`fs` 的 Makefile 默认配一个 CPU，进程交错仍然存在。
- **完整 `usertests`，19 分，360 秒；`time.txt`，1 分。** 这些是本版脚本参数，不是要求所有机器都能按网页估时完成。手算、局部反例和一次读回均不能代替完整验收。

## 8. 自测：能否解释自己的修改？

<details><summary>从 523 个内容块增到 524 个，理想情况下还要取几个新盘块？</summary>

原文件最后一个逻辑块是 522。到 523 时已有根表，但第一次进入第二张子表，需新子表与数据块各一个。这里不计目录变化等无关开销。

</details>

<details><summary>断开目标名字后，带 O_NOFOLLOW 打开链接还能成功吗？</summary>

可以。这个标志要求取得链接本身。普通打开应在再次查找目标名字时失败；先前已打开的普通文件描述符不参与这次查找。

</details>

<details><summary>文件有 65803 个内容块，是否只占 65803 个磁盘块？</summary>

不是。一级、二级地址表也占磁盘块，但不是用户文件内容；最大文件长度只计算数据块。目录和 inode 等元数据又有各自的存储位置。

</details>

<details><summary>为什么只改 bmap、不改 itrunc 不够？</summary>

新增的地址树让文件能够分配更多块，也增加了需要回收的节点。旧的释放逻辑不认识二级子树，会漏掉数据块或地址表；一次成功写入不能证明生命周期完整。

</details>

<details><summary>为什么创建时目标不存在可以成功，打开时却可能失败？</summary>

创建只把目标路径保存到符号链接 inode；打开才查找该路径。两次操作发生在不同时间，也解决不同的问题。

</details>

<details><summary>增加深度上限后，为什么符号链接仍可能死锁？</summary>

深度上限只保证能继续执行循环时最终结束；若拿着旧锁去锁住同一个 inode，线程可能在进入下一轮之前就阻塞。因此循环次数与锁交接都要正确。

</details>

## 来源、版本与许可

- MIT 6.S081 课程团队，[2020 Lab: file system](https://pdos.csail.mit.edu/6.S081/2020/labs/fs.html)，[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。原题致谢 UW CSEP551（Fall 2019）课程团队的符号链接练习。本页的边界算例、排错步骤和自绘动画为编者补充。
- MIT `git://g.csail.mit.edu/xv6-labs-2020`，`fs` 分支 `74a81c619dcb9f5daad16b227d799c30c4d563ab`（2020-10-24，MIT 许可）。盘面据 `kernel/{types,fs,file,param}.h`、`mkfs/mkfs.c:main/iappend`；分配与生命周期据 `kernel/fs.c:balloc/bmap/itrunc/readi/writei/ilock/iput/namex`、`kernel/log.c`；符号链接据 `kernel/{stat,fcntl}.h`、`sysfile.c:create/sys_open/sys_link/sys_unlink`。验收据 `Makefile`、`user/{bigfile,symlinktest}.c` 和 `grade-lab-fs`。
- 机制另见 Cox、Kaashoek、Morris，[xv6 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf) 第 8 章。镜像参数采用实验分支，不用教材快照替代。这里只作静态核对与数字推导，未运行 `mkfs`、xv6、QEMU、实验测试、评分或提交。
