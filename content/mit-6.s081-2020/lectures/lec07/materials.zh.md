---
source: 编者选读 · MIT xv6-labs-2020 的 pgtbl 起始分支 773d70bb9c12e6e39932fce95228ced8b0fd58df；2020 官方实验页与 L7 问答
license: 中文源码导读与自绘图；课程材料署名、xv6 分支许可见页底
status: 本讲无官方指定阅读；按原分支源码与测试静态推演，未执行评分脚本
---

# 第 7 讲 · 测试究竟看到了页表的哪一部分？

**两份实现打印了相同的物理地址，也都让两次 `stats` 相差 28 和 3，能断定它们赋予各页的权限都对吗？**

本讲是实验问答，课表没有另列指定阅读。这里选读的是 **MIT 2020 `pgtbl` 起点**的程序和测试，不是课堂解答的逆向复原，也不是一份新的交付清单。目标是把测试当作文献来读：先确定它能观察什么，再找一个它区分不了的反例。任务与提交规定看[原题中译](#/c/mit-6.s081-2020/lab/pgtbl?v=zh)，实际排查另见[实验指导](#/c/mit-6.s081-2020/lab/pgtbl?v=guide)。

| 先读谁 | 再回到谁 | 要找的证据 |
|---|---|---|
| `grade-lab-pgtbl:8–42` | `kernel/riscv.h:329–351` | 脚本把哪些数替换成可变项，哪些关系仍然固定？ |
| `kernel/vm.c:22–57,95–110` | `kernel/proc.c:26–46,457–485` | 哪张表在用？是根的声明，还是实际安装？ |
| `user/usertests.c:28–232,2020–2078` | `kernel/vmcopyin.c:30–58` | 失败来自地址、长度、终止符还是映射变化？ |
| `grade-lab-pgtbl:49–93` | `kernel/stats.c:30–58`、`user/stats.c:10–24` | 计数点、显示点、判分点是否同一个点？ |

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

## 1. 看一条非叶项，不要先背物理地址

**原件定位。** 官方示例与 `PTE_PRINT` 都从 `page table` 开始。其下各行依次给出层级、槽号、完整 PTE 和由它抽出的 PA。挑一行不会泄露用户程序内容的非叶项：根项 0，`pte 0x0000000021fda801`，`pa 0x0000000087f6a000`。这是脚本内置样例，不是本站的运行输出。

<form class="rag-reel" id="qa-decoder" tabindex="-1" aria-labelledby="qa-decoder-title">
<div class="rag-toolbar">
<strong id="qa-decoder-title">逐行读评分脚本：为什么右移 10 再左移 12？</strong>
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
<figure class="diagram" id="qa-decoder-full" title="全图 · 以样例的非叶项作证"><img src="assets/diagrams/qa-decoder.svg" width="480" height="388" alt="一条打印行中同时有原始 PTE 和抽出的 PA。图中位段宽度是示意，两个字段之间没有简单的十六进制删零关系。" /></figure>
<p><strong>以样例的非叶项作证</strong>一条打印行中同时有原始 PTE 和抽出的 PA。图中位段宽度是示意，两个字段之间没有简单的十六进制删零关系。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-decoder-1" title="1 / 4　先看被舍弃的部分"><img src="assets/diagrams/qa-decoder-1.svg" width="480" height="388" alt="低 10 位是 0x001，本例 V 有效且 R/W/X 都为 0。它指向下一层页表，而不是用户数据。" /></figure>
<p><strong>先看被舍弃的部分</strong>低 10 位是 0x001，本例 V 有效且 R/W/X 都为 0。它指向下一层页表，而不是用户数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-decoder-2" title="2 / 4　去掉标志区"><img src="assets/diagrams/qa-decoder-2.svg" width="480" height="388" alt="右移 10 得到物理页号 0x87f6a。移位数来自 PTE 格式，并不是页内偏移位数。" /></figure>
<p><strong>去掉标志区</strong>右移 10 得到物理页号 0x87f6a。移位数来自 PTE 格式，并不是页内偏移位数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-decoder-3" title="3 / 4　补足页内偏移"><img src="assets/diagrams/qa-decoder-3.svg" width="480" height="388" alt="页号左移 12 得页首 0x87f6a000，与样例 PA 一致。此处提取出来的是下级页表页的基址。" /></figure>
<p><strong>补足页内偏移</strong>页号左移 12 得页首 0x87f6a000，与样例 PA 一致。此处提取出来的是下级页表页的基址。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-decoder-4" title="4 / 4　试着只改变低十位"><img src="assets/diagrams/qa-decoder-4.svg" width="480" height="388" alt="单看提取算式，生成的 PA 不会变化；但权限甚至是否仍是非叶项都可能变化。脚本能验证地址关系，不等于验证了每一个标志。" /></figure>
<p><strong>试着只改变低十位</strong>单看提取算式，生成的 PA 不会变化；但权限甚至是否仍是非叶项都可能变化。脚本能验证地址关系，不等于验证了每一个标志。</p>
</div>
</div>
</form>

**逐行解释。** `test_pteprint` 先通过 `echo hi` 检查系统能跑到 shell 输出，再对样例每行构造正则表达式。`INDENT_RE` 允许点组前后有空白，`VAL_RE` 让特定格式的十六进制数变化。因而页表根地址、所分配的物理页号不必与样例完全相同。点组数量、索引和 `pte`、`pa` 所在的位置却不能随意省去。对根地址行以外的匹配，它还抽取两个数，检查下式：

$$
\mathrm{PA}=(\mathrm{PTE} \gg 10)\ll 12.
$$

**编者推导。** 物理页首要求低 12 位为零，PTE 的页号却从第 10 位开始；所以这不是把原数最低 12 位直接清零。相反，只改标志、保持 PPN 不变，抽出的 PA 就不变。脚本逐行寻找预期模式，并对捕获的第一组相应数值做关系检查；不是从输出重建整棵树再逐项证明权限、唯一性、遍历次序。它也不能替代题目对有效项、格式和书面解释的完整要求。

<details><summary>用一条满足提取等式的行，就能证明它指向合法的下级页表吗？</summary>

不能。地址提取没有验证 V、是否为叶项、目标是否仍由页表分配器持有，更没有验证该目标页内容。判断“能否继续走”还要看权限位与层级；判断“能否释放”还要看所有权。

</details>

对照 [12:00 vmprint 打印时机](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t0720)、[18:00 高地址映射](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t1080)，以及 [共享子树的反例](#/c/mit-6.s081-2020/lec/lec07?v=notes&section=qa-subtree)。原题要求在 `exec` 即将成功返回时观察 `pid==1` 的表，不是 `userinit` 刚铺好最初一页的状态。`kernel/exec.c:67–77,111–121` 还能解释为什么成功装载时栈与保护区已就位。

**再和课堂提纲比一次。** `l-QA1.txt` 的 `Part 1` 示例在 `pa` 后还多印一列 `fl`，根页首给的是 `0x87f67000`。这适合课堂读位，却不是原始 `PTE_PRINT` 要求的输出形状：脚本为目标行加了行首、行尾锚点，多出来的列不能靠“物理地址本来就会变”解释。提纲 `Part 2` 写的 `1..512` 也不能读成 512 号槽存在。4096 字节除以 8 字节一项得到 512 项，索引范围是 0 到 511。

## 2. 从一张表的名字，到真正生效的那张表

**原件定位。** 起点 `kernel/vm.c` 顶层有 `kernel_pagetable`；`kvminit` 建表，`kvminithart` 才把编码写入当前 hart 的 `satp` 并做 `sfence_vma()`。`kernel/proc.c:26–46` 在初始化进程槽时就为内核栈建立高地址映射。`scheduler` 原有的 `swtch` 参数是两份上下文，不是两棵页表。这些都是**改动前**的事实。

为什么还要读 `kernel/trap.c` 与 `kernel/trampoline.S`？调度器进入进程内核线程是一条边，从用户态再次陷入是另一条边。后一条边使用 `usertrapret` 填写的 `kernel_satp`。单看调度器中的局部指针，不能证明两条边最终选中的根一致。对照 [42:00 调度器切回](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2520)、[48:00 再次陷入选哪张表](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2880) 与 [回收前必须消失的引用](#/c/mit-6.s081-2020/lec/lec07?v=notes&section=qa-lifetime)。

### 题面说 PLIC，起点实际映射了什么？

| 地址对象 | 起点位置 | 由此能断言的事 |
|---|---|---|
| CLINT | `memlayout.h:29–31`、`vm.c:33–34` | 起点全局表覆盖 `[0x02000000, 0x02010000)`，低端 32 MiB，长度 64 KiB |
| PLIC | `memlayout.h:34–42`、`vm.c:36–37` | 起点全局表从 `0x0c000000` 映射 4 MiB；题面取这个起始地址作为上界 |
| 计时器 | `start.c:62–71`、`kernelvec.S:89–109` | 可以看到 M 态定时器路径使用 CLINT；不能只凭常量名断定所有 S 态地址空间都必须照搬同址窗口 |
| 进程扩张 | `user/usertests.c:2020–2078` | `BIG=100*1024*1024=0x06400000`，在上面两个设备起点之间 |

**编者推导。** 100 MiB 的连续低区与上述 CLINT 区间相交整整 16 页，即使它完全没有碰到 PLIC。这个冲突在原有两张分离的表中可以不出现，合并两类映射才使它显形。这里没有把设备地址改成别的数来迁就课堂口述。课堂录屏中的完整工作树不可得，不能从 [45:00 学生的追问](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2700) 推出讲者最终如何处理每个窗口。

另一个容易漏看的细节在同一测试末尾：增长参数是 `BIG` **减去当前大小**，并非再申请整整 100 MiB。测试逐页触及，向末字节写入 99，缩去一页，再把大小恢复，检查该字节不再是 99，最后缩回原来大小。注释期待清零，而这一个断言只排除了 99；不能把它当成逐字节清零证明。

## 3. 旧函数接受一棵树，新函数为什么还保留同一形参？

**原件定位。** 并排读 `kernel/vm.c:379–末尾` 与 `kernel/vmcopyin.c:30–58`。前者的 `copyin` 逐页调用 `walkaddr(pagetable, va0)`，每轮只复制本页剩余范围内的字节。后者的 `copyin_new` 虽然有 `pagetable` 形参，却用当前 `myproc()` 的 `sz` 检查范围，实际把 `srcva` 转为指针交给 `memmove`。`copyinstr_new` 同样直接读取 `s[i]`。形参兼容不等于地址翻译仍取决于这个参数。

| 要比较的情况 | 旧路径静态可见的条件 | 给定新函数静态可见的条件 |
|---|---|---|
| 读哪个地址空间 | 显式传入的用户页表，另借内核直接映射读数据 | 当前 hart 安装的地址翻译；边界取当前进程的 `sz` |
| 长度复制 | 每轮 `walkaddr` 查 `MAXVA`、`V`、`U`，再按页切片 | 检查起点、末端及无符号加法回绕，再 `memmove` |
| 字符串复制 | 外层跨页重查，内层找 NUL 并消耗 `max` | 循环同时受 `max` 和进程上界约束，见到 NUL 才报成功 |
| 能否据此写回 | 这里只是向内核读 | 仍然只是读；实验没有把 `copyout` 换成同一条路径 |

**读原式而不是背理想接口。** `copyin_new` 的第二个比较实际用的是 `srcva+len >= p->sz`，所以即使一个半开区间恰好结束在 `sz`，这个版本也会拒绝。`copyinstr_new` 则逐字节比较，能读到 `sz−1`。另有无符号加法的回绕判定，不能从两个端点单独与上界比较就证明和没有回到低地址。原题另要求自行给出反例；这里不代写书面作答，也不把起点实现改成别的比较符。

<form class="rag-reel" id="qa-strings" tabindex="-1" aria-labelledby="qa-strings-title">
<div class="rag-toolbar">
<strong id="qa-strings-title">为什么 copyinstr2 和 copyinstr3 都要有？</strong>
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
<figure class="diagram" id="qa-strings-full" title="全图 · 两个上界可以分别出错"><img src="assets/diagrams/qa-strings.svg" width="480" height="387" alt="横轴是相对 srcva 的字节下标。紫条给出 max，橙条只画进程上界前的可用段，二者重叠处才可能读到终止符。" /></figure>
<p><strong>两个上界可以分别出错</strong>横轴是相对 srcva 的字节下标。紫条给出 max，橙条只画进程上界前的可用段，二者重叠处才可能读到终止符。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-strings-1" title="1 / 4　先做能成功的对照"><img src="assets/diagrams/qa-strings-1.svg" width="480" height="387" alt="预算为 4，源中依次是三个 x 和一个 NUL。第 4 格即下标 3，循环恰好能看到它。" /></figure>
<p><strong>先做能成功的对照</strong>预算为 4，源中依次是三个 x 和一个 NUL。第 4 格即下标 3，循环恰好能看到它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-strings-2" title="2 / 4　把终止符右移一格"><img src="assets/diagrams/qa-strings-2.svg" width="480" height="387" alt="地址仍在进程范围内，预算却已耗尽。原测试使用 MAXPATH 或 PGSIZE，而非图中的 4。" /></figure>
<p><strong>把终止符右移一格</strong>地址仍在进程范围内，预算却已耗尽。原测试使用 MAXPATH 或 PGSIZE，而非图中的 4。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-strings-3" title="3 / 4　另换一个起点"><img src="assets/diagrams/qa-strings-3.svg" width="480" height="387" alt="把第一个 x 放在 top−1。下一格已到 top，即使 max 仍够，也不能再向前读取。问号表示不该观察的地址。" /></figure>
<p><strong>另换一个起点</strong>把第一个 x 放在 top−1。下一格已到 top，即使 max 仍够，也不能再向前读取。问号表示不该观察的地址。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-strings-4" title="4 / 4　只改最后一字节"><img src="assets/diagrams/qa-strings-4.svg" width="480" height="387" alt="若 top−1 本身是 NUL，在本例允许读取这一字节的条件下，空字符串复制成功。这不保证拿空文件名去 open 会成功。" /></figure>
<p><strong>只改最后一字节</strong>若 top−1 本身是 NUL，在本例允许读取这一字节的条件下，空字符串复制成功。这不保证拿空文件名去 open 会成功。</p>
</div>
</div>
</form>

### 逐个读 usertests 的失败判据

- `copyin`（28 行起）分别把 `0x80000000` 与 `0xffffffffffffffff` 当作写入源，长度 8192。普通文件路径要求负返回；对控制台和管道，它检查的是**不能为正**。三处条件不能概括成同一个等号。
- `copyinstr1`（113 行起）把上述地址直接当作 `open` 的路径名，防止把能在内核中解释的高地址当成合法用户字符串。
- `copyinstr2`（132 行起）让第一个 NUL 恰好落在目标预算之外。除了路径名，它还让子进程试用长参数 `exec`，父进程检查约定退出状态 `747`，以区别预期失败与成功替换程序。
- `copyinstr3`（194 行起）先把上界对齐，再给 `top−1` 放一个非零字符，要求 `unlink/open/link/exec` 拒绝这条不完整的字符串。它与“用户指针第一字节本身就非法”不是一个病例。

<details><summary>看到 copyinstr3 返回错误，是否已证明它从未读取 top 之外的字节？</summary>

不能只靠外部返回值证明内部从未越界。这里还需读循环条件的求值顺序和实际访问位置。相反，一个内部成功复制的空串交给文件系统也可能返回错误，所以必须把复制层与系统调用层的结论分开。

</details>

对照 [51:00 软件与硬件 walk](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3060)、[57:00 别名的权限](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3420) 以及 [跨页的六个字节](#/c/mit-6.s081-2020/lec/lec07?v=notes&section=qa-buffer)。讲者讲的是复制路径的动机；这些具体边界来自分支原件。

## 4. 读数是谁写下的，读数又改变了什么？

**原件定位。** `kernel/vmcopyin.c` 的两个静态计数由 `statscopyin` 格式化。`kernel/stats.c:30–58` 在当前统计缓冲区为空时生成内容，按偏移向调用者送出；本次内容耗尽后又在后续读取中重置。`user/statistics.c:7–23` 打开 `statistics` 读入数据，`user/stats.c:15–21` 逐字节调用 `write` 打印。把这条链与 `grade-lab-pgtbl:49–59` 的两次 `stats` 对起来看。

<form class="rag-reel" id="qa-stats" tabindex="-1" aria-labelledby="qa-stats-title">
<div class="rag-toolbar">
<strong id="qa-stats-title">两次 stats 之间，计数器究竟数了什么？</strong>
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
<figure class="diagram" id="qa-stats-full" title="全图 · 先定位加一，再看两次快照"><img src="assets/diagrams/qa-stats.svg" width="480" height="389" alt="左右两列是给定的两个新函数，实色块是计数点。图中只列与本问题有关的步骤，不能把这两个数当作成功字节数。" /></figure>
<p><strong>先定位加一，再看两次快照</strong>左右两列是给定的两个新函数，实色块是计数点。图中只列与本问题有关的步骤，不能把这两个数当作成功字节数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-stats-1" title="1 / 4　长度复制被拒绝"><img src="assets/diagrams/qa-stats-1.svg" width="480" height="389" alt="若 copyin_new 在范围判断处就返回，根本没有走到 memmove 后的加一。这个失败不会计入 C。" /></figure>
<p><strong>长度复制被拒绝</strong>若 copyin_new 在范围判断处就返回，根本没有走到 memmove 后的加一。这个失败不会计入 C。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-stats-2" title="2 / 4　字符串复制被拒绝"><img src="assets/diagrams/qa-stats-2.svg" width="480" height="389" alt="copyinstr_new 的加一在循环之前。即便后来没读到 NUL，它已经执行过计数语句。" /></figure>
<p><strong>字符串复制被拒绝</strong>copyinstr_new 的加一在循环之前。即便后来没读到 NUL，它已经执行过计数语句。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-stats-3" title="3 / 4　读第一次快照"><img src="assets/diagrams/qa-stats-3.svg" width="480" height="389" alt="设备把数值格式化后输出。用户程序还要逐个字节 write，这些输出和 shell 活动会参与下一次观测。" /></figure>
<p><strong>读第一次快照</strong>设备把数值格式化后输出。用户程序还要逐个字节 write，这些输出和 shell 活动会参与下一次观测。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-stats-4" title="4 / 4　只比较增量"><img src="assets/diagrams/qa-stats-4.svg" width="480" height="389" alt="评分脚本在指定命令序列里比较两对整数。28 和 3 属于这份脚本的断言，不是每台机器上每次调用应有的开销。" /></figure>
<p><strong>只比较增量</strong>评分脚本在指定命令序列里比较两对整数。28 和 3 属于这份脚本的断言，不是每台机器上每次调用应有的开销。</p>
</div>
</div>
</form>

**编者推演。** 若第一份快照是假设的 `(125, 14)`，满足脚本差值的下一份应是 `(153, 17)`。不需要第一次从零开始。`kernel/console.c:59–72` 的输出路径逐字节进 `either_copyin`，因此统计文本的输出本身也可能贡献后续计数；不能把这两个差值说成一个 `read` 内部固定调用了多少次。两个递增点旁还留有锁的注释；读统计设备的锁不等于每处计数更新都有同一把锁保护。

最后把三类证据分栏：`grade-lab-pgtbl:61–93` 运行 `usertests` 后，分别在输出中找若干用例与后继用例之间的 `OK`，另查 `ALL TESTS PASSED`。这检查程序可见结果；计数差值观察特定路径是否活动；打印行观察部分页表结构。没有一项单独证明所有回收路径、每个权限位或速度改进。

<details><summary>如果两次计数差值完全符合预期，却把父子内核别名接反了，为什么并不矛盾？</summary>

计数只知道函数走到了计数点，不记录实际读到哪个物理页。两个内核别名都能成功读取时，结果字节可以不同，计数仍相同。回到 [让两份内容分叉的反例](#/c/mit-6.s081-2020/lec/lec07?v=notes&section=qa-family)。

</details>

## 来源、版本与许可

- MIT 课程团队，[2020 课程表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)、[实验原页](https://pdos.csail.mit.edu/6.S081/2020/labs/pgtbl.html)、[L7 问答提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-QA1.txt)。课程页面和讲义按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名。录像链接只定位讨论，不把网站许可延伸到视频。
- **分支原件：** MIT `git://g.csail.mit.edu/xv6-labs-2020`，`pgtbl`，提交 `773d70bb9c12e6e39932fce95228ced8b0fd58df`（2020-09-21）。本文行号据此；不是上游教材快照 `e23d53f`，也不是讲者的解答工作树。核对范围是以上函数和脚本段，不声称执行过 QEMU、GDB 或评分程序。
- 中文解读、缩尺字符串、假想计数、图解和自测为编者自拟。下列为该分支 `LICENSE`，不以教材仓库的年份替换。

<details><summary>xv6 分支 MIT 版权及许可全文</summary>

```text
The xv6 software is:

Copyright (c) 2006-2019 Frans Kaashoek, Robert Morris, Russ Cox,
                        Massachusetts Institute of Technology

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

</details>
