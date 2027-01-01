---
source: MIT 6.S081 Fall 2020 第 15 讲英文自动字幕、原片板书、源码与终端演示、课表所链 10 页板书；固定 2020 源码辅助校核
video: 6.S081 Fall 2020 Lecture 15：Crash Recovery · 90:30
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 31 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第15讲 · 崩溃恢复

把位图块 45 写完，却来不及更新 inode 块 33，重启以后谁还找得到新分配的 595？Frans Kaashoek 先在上讲的块号旁标出断电点，再去看日志代码，最后把打印位置从 `log_write` 移到 `bwrite`。板书是在假设故障；终端演示的是正常运行的写入序列。

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:none; color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:0; font-size:.9em; line-height:1.75}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:anywhere}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; min-height:2.5rem; font-size:14px; color:rgb(var(--ink-2))}
.reading .rag-pair .study-figure {margin:0}
.reading .rag-pair .figure-open img {width:100%; height:auto; max-height:none; border:1px solid rgb(var(--line)); border-radius:6px}
.rag-pair .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:3px}
.rag-pair .figure-canvas {min-height:min(92dvh, 42rem)}
.rag-pair .figure-canvas [aria-live="polite"] {max-height:min(18dvh, 10rem); overflow-y:auto; overscroll-behavior:contain}
.rag-pair .figure-open > span, .rag-pair header:has(.figure-open) > span {display:none}
.rag-pair header:has(.figure-open) > div::after {content:"点图放大"; margin-left:auto; color:rgb(var(--course))}
.reading .rag-pair > div,
.reading .rag-ppt .slide-copy > :not(.rag-pair) {margin-block:0; padding:.45em 1em; border-inline-start:3px solid rgb(var(--course) / .6); background:rgb(var(--course) / .05)}
.reading .rag-pair > div {padding-top:.75em}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
.reading .rag-pair .figure-open {display:block; width:100%}
.reading .rag-pair header:has(img[src^="assets/screen.local/"],img[src^="assets/slides.local/"]) .study-figure {display:none}
.reading .rag-pair header:has(img[src^="assets/screen.local/"],img[src^="assets/slides.local/"]) > div::after {content:""}
.reading .rag-pair header > div a {min-height:2.5rem;display:inline-flex;align-items:center}
.reading .rag-pair code {overflow-wrap:anywhere}
.reading .rag-pair > div p {margin-top:.4em}
.reading .rag-pair summary {cursor:pointer;color:rgb(var(--course))}
</style>

## 从并发调试到重启后的文件

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　lock 实验的进展与无锁实现

Frans 确认大家能看到共享白板，然后先问 lock 实验做得怎样：是否已经开始，哪部分最难？一位同学说，内存分配器部分还算顺利，buffer cache 部分明显更难。难点不只是想出一个看似不会死锁的方案，还要检查特殊交错：例如已经持有一个桶的锁，又试图获取某个桶锁时，会不会再次拿到同一把锁？把这些情形想清楚后，实现才比较有把握。

另一位同学问，能否不按“每 CPU 分配器”的典型路线做，而直接采用无锁算法？教师回答，满足实验验收的方案可以采用，不过建议先做细粒度锁，再考虑无锁版本。学生解释自己的理由：若保留一条全局空闲链表，只把释放与分配变成原子操作，表面上反而不用管理多条链表及 CPU 间转移。

教师认为，对 `kalloc` 的单链表，这确实可以是值得探索的方向；但 buffer cache 的无锁实现会复杂得多。学生表示自己也不敢轻易尝试后一部分，教师回应，这种谨慎是合理的。这里讨论的是实验实现选择，并没有在课堂上给出一个经过证明的无锁算法。

> 编者注：开头 ASR 把 lock lab 识别成 log lab；结合后续 `kalloc`、桶锁、buffer cache 的讨论，本段指锁实验，不是日志实验。`make grade` 也被识别成近音词，正文按实验命令校正。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　怎样调试并发程序

有同学说，这类错误很难调试，因为看不出究竟发生了什么，只能在 GDB 中不断打断执行。教师回应，并发实验确实令他担心：bug 不一定每次运行都出现，复现和定位都很困难；但在内核里学习锁和并发，本身就是重要的真实工程经验。下一次实验基本不涉及这样的并发问题，希望会更直接一些。

学生继续问：多个线程一起运行时，有没有高效使用 GDB 的方法？教师介绍自己的朴素习惯：会用打印语句，但更重要的是写下自己认为始终应成立的不变量，再把它们变成断言。断言失败，说明代码不符合预期，或者这个“应该成立”的判断本身就错了；此时先停下来分析，而不是继续随机改代码。

在其他开发环境里，还可以使用 race detector，寻找共享变量在缺少相应同步时被读写的情形。但这需要一套额外工具和配置，课程没有要求大家搭建。竞争检测也不等于死锁检测。对本实验中的某些死锁，若已触发 panic 或能在调试器中停住，可从调用栈和持锁路径检查涉及哪些函数、锁和线程；相较于偶发数据破坏，这种固定卡住的状态有时反而更容易分析。

本段末尾转向课堂组织：反馈里有人提到，随着实际参会人数减少，或许可以鼓励提问者开摄像头，让讨论更接近线下课堂。教师将在下一段接着说明。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　本讲要恢复的是什么

教师鼓励愿意提问的同学开启摄像头，然后进入主题：今天讲文件系统的 crash safety。这里聚焦一种具体失败——电源中断或内核 panic，发生在文件系统操作中间，使磁盘上的结构进入不一致状态。例子是一个数据块错误地属于两个不同文件，或者一个 inode 被错误地分配给两个本应独立的文件。

可以想象用户正在运行 `make`。编译过程不断创建、读写文件，某一刻笔记本没电、家庭供电中断，或者内核 bug 导致整个系统停止。电源恢复后重启，用户希望仍能看到 shell 提示符，运行 `ls`，继续使用原来的文件系统。

<section class="lecture-slide rag-ppt" id="s0496" aria-labelledby="s0496-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0496-original" title="课堂板书 08:16 · 把故障放在 make 和下一次 ls 之间"><img src="assets/screen.local/s081-15-s0496.webp" width="1482" height="731" alt="课堂板书 08:16：沿左侧向下读：make 还在跑，叉号处断电，重启后只能重新执行 ls。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=496" title="从 08:16 打开原片（新标签页，原站可能有声音）" aria-label="从 08:16 打开原片（新标签页，原站可能有声音）"><time>08:16</time></a></div></header>
<div>
<h4 id="s0496-title">把故障放在 make 和下一次 ls 之间</h4>
<p>沿左侧向下读：<code>make</code> 还在跑，叉号处断电，重启后只能重新执行 <code>ls</code>。问号指的是旧的目录和文件还可不可用，不是上次编译的进程能不能继续跑。</p>
</div>
</div>
</div>
</section>

为什么这竟然需要特别设计？直觉上，磁盘是持久介质，写进去的字节不会因为 RAM 断电而消失。然而文件系统的一项逻辑操作往往对应多个磁盘写。中间步骤可能暂时违反结构之间的关系；若恰好在那个时刻停机，暂态就会成为重启后唯一可见的状态。

因此，今天关心的是“多步修改执行到一半”的问题。进程、文件描述符、内存缓存不会因磁盘还在而自动恢复；文件系统首先要保证留下的磁盘结构仍然可用。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　日志的目标与课程转折

教师明确区分两种失败：如果磁盘本身起火、介质毁坏，里面的数据根本不存在了，就需要备份、重新安装等其他手段。今天假定持久介质仍能保存已经完成的写，研究的是运行途中停止造成的多步操作残缺。

解决方案叫 logging，也常称 journaling。它最初在数据库领域得到广泛发展，后来也成为文件系统中常见的技术。它受欢迎的重要原因，是能够给出有原则、可推理的恢复规则，而不只是为每一种坏状态单独写修补代码。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="课表板书 p.1 · 盘还在，文件系统却可能坏了"><img src="assets/slides.local/s081-15-p01.webp" width="2000" height="1125" alt="课表板书 p.1：上面写的是盘上文件系统进入错误状态，左下是断电的时间线，右下才引出 logging。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">盘还在，文件系统却可能坏了</h4>
<p>上面写的是盘上文件系统进入错误状态，左下是断电的时间线，右下才引出 <code>logging</code>。如果整个设备都丢了，同一块盘上的日志也救不了它；这里要处理的是多步写入被打断。</p>
</div>
</div>
</div>
</section>

xv6 的实现非常精简，目的是把关键思想暴露出来。但即使这样一个最小实现，也有不能忽略的细节：缓存里的修改何时落盘，日志满了怎么办，并发调用怎样共用它。今天将逐步讨论这些问题。

简单也带来代价：xv6 的日志不是高性能实现。下一讲会阅读 Linux ext3 日志设计，研究如何兼顾正确性、快速恢复和正常运行性能。教师也说明，这是本课程最后一讲以 xv6 为主要对象的代码讲解；之后将转向论文，利用已经学到的基本概念理解更进阶的操作系统设计。

接下来回到问题本身：创建文件、向文件写入内容，都不是单个磁盘写，而是多步磁盘操作。

## 把电源切在两次块写之间

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　不变量比“重启不崩溃”更重要

回忆上一讲创建文件的过程：先分配一个 inode，再把文件名和 inode 编号写入目录，还可能更新目录 inode。若机器在两步之间停止，就可能破坏文件系统不变量。例如，对普通文件数据块，应该是尚未分配，或者属于一个文件，而不能被两个本应独立的文件意外占用。

<section class="lecture-slide rag-ppt" id="s0791" aria-labelledby="s0791-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0791-original" title="课堂板书 13:11 · 第一步和最后一步之间，哪些关系会暂时不成立？"><img src="assets/screen.local/s081-15-s0791.webp" width="1486" height="537" alt="课堂板书 13:11：把 multistep 和 invariants violated 连起来看。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=791" title="从 13:11 打开原片（新标签页，原站可能有声音）" aria-label="从 13:11 打开原片（新标签页，原站可能有声音）"><time>13:11</time></a></div></header>
<div>
<h4 id="s0791-title">第一步和最后一步之间，哪些关系会暂时不成立？</h4>
<p>把 <code>multistep</code> 和 <code>invariants violated</code> 连起来看。单独一块里的字节可以完全写对，另外一块却仍保留旧值；例如目录项已经指向某个编号，分配器却还认为它空闲。</p>
</div>
</div>
</div>
</section>

违反不变量后可能有两种后果。第一种是重启后马上再次崩溃：文件系统读到它根本无法处理的数据结构。另一种更隐蔽：系统看似正常，却读错内容、覆盖别的文件，或者不断丢失数据。不能仅以“还能启动、还能列目录”判定恢复成功。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="课表板书 p.2 · 重启后没再崩溃，够不够？"><img src="assets/slides.local/s081-15-p02.webp" width="2000" height="1125" alt="课表板书 p.2：最下方把重启结果分成两支。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">重启后没再崩溃，够不够？</h4>
<p>最下方把重启结果分成两支。立刻又崩溃容易察觉；另一支让程序继续跑，却读错或覆盖了别处的数据。后面检查每一个断电点时，都要核对磁盘结构之间的关系。</p>
</div>
</div>
</div>
</section>

教师问大家是否遇到过电脑或手机突然重启后变得不可用的经历，并指出文件系统恢复出错是可能原因之一。随后把讨论缩小到 xv6，准备通过具体块号分析，而不是只用抽象的“数据损坏”描述问题。

磁盘布局仍然是上一讲的布局：超级块、日志区、inode 区、空闲块位图和数据区。今天终于要使用此前暂时跳过的日志区。在接下来的推导中，先假设没有日志保护，看看直接写各结构会留下什么状态。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　创建文件：只分配 inode 就断电

教师展示 `echo "hi" > x` 的创建部分。板书记录了几个逻辑修改：写块 33 为 `x` 分配 inode，再写块 33 初始化它；写块 46，把 `x` 及其 inode 编号加入根目录的数据块；写块 32，更新根目录 inode；随后还有对 `x` inode 的更新。一个块中可以放多个 inode，所以“块 33”和“某个 inode”不能混为一谈。

<section class="lecture-slide rag-ppt" id="s0975" aria-labelledby="s0975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0975-original" title="课堂板书 16:15 · 先只看创建 x 所需的五条修改"><img src="assets/screen.local/s081-15-s0975.webp" width="1463" height="675" alt="课堂板书 16:15：上方的 32、45、46 是分区起点。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=975" title="从 16:15 打开原片（新标签页，原站可能有声音）" aria-label="从 16:15 打开原片（新标签页，原站可能有声音）"><time>16:15</time></a></div></header>
<div>
<h4 id="s0975-title">先只看创建 x 所需的五条修改</h4>
<p>上方的 32、45、46 是分区起点。下面只有三种目的块：33 装新文件的 inode，46 装根目录项，32 装根目录 inode。33 重复三次并不意味着创建了三个文件。</p>
</div>
</div>
</div>
</section>

现在在分配 inode 之后、目录项写入之前放一个故障点。断电会抹掉所有内存状态，包括进程、打开文件、内存里的缓存和尚未完成的工作；重启后能依靠的只有已经写在磁盘上的字节。

<section class="lecture-slide rag-ppt" id="s1055" aria-labelledby="s1055-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1055-original" title="课堂板书 17:35 · 在目录项出现之前拔掉电源"><img src="assets/screen.local/s081-15-s1055.webp" width="1472" height="332" alt="课堂板书 17:35：斜线指向写 46 前的断点。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1055" title="从 17:35 打开原片（新标签页，原站可能有声音）" aria-label="从 17:35 打开原片（新标签页，原站可能有声音）"><time>17:35</time></a></div></header>
<div>
<h4 id="s1055-title">在目录项出现之前拔掉电源</h4>
<p>斜线指向写 46 前的断点。假设上面两条 33 已直接落盘，把线以下的动作都遮住：新 inode 的类型已不再是空闲，根目录却还没有名字 <code>x</code>。这是无日志的假设，不是终端实测。</p>
</div>
</div>
</div>
</section>

如果不增加任何恢复机制，此时磁盘表明某个 inode 已被分配，但没有目录项能找到它。教师让学生推断这意味着什么，而不是立刻给答案。关键是追问两件事：分配器以后是否还会使用它？用户能否通过文件名把它删除？

这段推导中的写入序列是用来说明文件系统的逻辑修改；稍后的真实 `bwrite` 演示会显示，加入日志后，实际设备写入比这多得多。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　换个顺序，会从泄漏变成错误共享

学生认为“这个块丢了”。教师校正得更精确：不是整个 inode 块丢失，而是为 `x` 分配的那个 inode 被占用了，却没有进入任何目录。普通用户既找不到它，也不能通过名字删除它，因此泄漏了一个 inode。

能否换一下写入顺序，避免先分配却找不到？假设先写块 46 建立目录项，再写块 32 更新目录 inode，最后才写块 33，把目标 inode 标为已分配。教师把故障点放在最后一步之前，要求大家再次只根据磁盘状态推理。

<section class="lecture-slide rag-ppt" id="s1245" aria-labelledby="s1245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1245-original" title="课堂板书 20:45 · 先写目录，再写分配标志，问题消失了吗？"><img src="assets/screen.local/s081-15-s1245.webp" width="725" height="347" alt="课堂板书 20:45：看右下角另排的 46、32、33。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1245" title="从 20:45 打开原片（新标签页，原站可能有声音）" aria-label="从 20:45 打开原片（新标签页，原站可能有声音）"><time>20:45</time></a></div></header>
<div>
<h4 id="s1245-title">先写目录，再写分配标志，问题消失了吗？</h4>
<p>看右下角另排的 46、32、33。横线截在 32 和 33 之间，意味着目录先拥有了一个名字，所指的 inode 却还是空闲的。重排把无法回收的对象变成了可能被重复分配的对象。</p>
</div>
</div>
</div>
</section>

这时目录里已经有 `x`，但它引用的 inode 仍然被标成空闲。读 `x` 会遇到一个根本没分配好的 inode；更严重的是，之后分配器可能把这个 inode 分配给另一个新文件。于是两个本应独立的文件却共享同一个 inode。

教师用多用户系统说明这种错误的严重性：如果文件分别属于不同用户，一个用户可能读写另一个用户的数据。xv6 本身并没有完整多用户权限模型，这里是在说明同类结构错误在真实系统中的后果。调换顺序并未消除多步操作的危险，只是把“丢掉一个 inode”的问题换成了更危险的别名关系。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照两种顺序和两处断电标记</summary><figure class="diagram" id="p03-original" title="课表板书 p.3 · 同一个创建操作的两个断点"><img src="assets/slides.local/s081-15-p03.webp" width="2000" height="1125" alt="课表板书 p.3：左侧原序在两次 33 后停下，结果是 lose inode；右下改成先写目录，在 33 之前停下，同样不安全。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">同一个创建操作的两个断点</h4>
<p>左侧原序在两次 33 后停下，结果是 <code>lose inode</code>；右下改成先写目录，在 33 之前停下，同样不安全。丢的是一个槽位的可达性，或一个引用的有效性，不是整块 33 消失了。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　写入文件：位图和 inode 分属两个块

第二个例子假定 `x` 已成功创建，现在要写入内容。相关逻辑修改包括：更新位图块 45，将一个数据块标成已占用；写入新分配的数据块 595；更新 inode 块 33，让 inode 记录数据块号及文件长度。

教师在位图已写、inode 尚未更新的位置设置故障点。学生指出，数据块会丢失。原因与 inode 泄漏类似：位图认为 595 已经被分配，但没有 inode 指向它。因此它既不在空闲集合中，也无法作为文件内容被访问。

<section class="lecture-slide rag-ppt" id="s1378" aria-labelledby="s1378-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1378-original" title="课堂板书 22:58 · 位图说“已占用”，谁能找到 595？"><img src="assets/screen.local/s081-15-s1378.webp" width="1647" height="328" alt="课堂板书 22:58：箭头指向块 45 的分配位。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1378" title="从 22:58 打开原片（新标签页，原站可能有声音）" aria-label="从 22:58 打开原片（新标签页，原站可能有声音）"><time>22:58</time></a></div></header>
<div>
<h4 id="s1378-title">位图说“已占用”，谁能找到 595？</h4>
<p>箭头指向块 45 的分配位。假如只有这一行生效，块 33 内的 inode 还没有新地址，595 就既分配不出去，又没法从 <code>x</code> 找到。这里要看前后依赖；中间两行关于字符的标注稍后会纠正。</p>
</div>
</div>
</div>
</section>

再试着反过来：先把 595 写入 inode 的地址信息，再写位图块 45 标记占用。如果故障发生在两者之间，留下的又是什么？一位学生先想到文件大小与已分配块数不匹配。教师说，若大小和块指针在同一次 inode 块写入中更新，这两者本身可以一致；若拆成不同写，才会另外引出那种问题。这里还有一个更根本的危险，需要继续检查“inode 所说的占用”和“位图所说的空闲”是否一致。

<section class="lecture-slide rag-ppt" id="s1436" aria-labelledby="s1436-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1436-original" title="课堂板书 23:56 · 把地址先写进块 33 再断电"><img src="assets/screen.local/s081-15-s1436.webp" width="1653" height="649" alt="课堂板书 23:56：括号里的 w.595 说明块 33 里已有指向 595 的地址。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1436" title="从 23:56 打开原片（新标签页，原站可能有声音）" aria-label="从 23:56 打开原片（新标签页，原站可能有声音）"><time>23:56</time></a></div></header>
<div>
<h4 id="s1436-title">把地址先写进块 33 再断电</h4>
<p>括号里的 <code>w.595</code> 说明块 33 里已有指向 595 的地址。叉号在写位图 45 之前。即便文件长度和地址在 inode 内部互相吻合，位图仍允许把这块分给别人。</p>
</div>
</div>
</div>
</section>

> 编者注：板书把写 `h`、写 `i` 分列；65 分钟附近教师明确纠正：实际 `echo hi` 对 `hi` 做一次 `write`，换行另做一次。第 14 讲 53:36 打开的 `echo` 源码也按参数写。按参考快照，首次分配时清零与随后写入参数各登记一次 595，提交时又会合并。不能把两行 595 当成两次字符级系统调用。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　真正需要的是多块修改的原子性

另一个学生给出关键答案：inode 以为自己拥有 595，但位图仍说它空闲，所以其他文件以后也可能得到 595。最终两个文件的 inode 都指向同一个数据块；写其中一个就会改掉另一个，用户之间也可能读写彼此内容。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="课表板书 p.4 · 两个独立的文件，为什么能改到对方的数据？"><img src="assets/slides.local/s081-15-p04.webp" width="2000" height="1125" alt="课表板书 p.4：右下方写的是 block is shared among multiple files。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">两个独立的文件，为什么能改到对方的数据？</h4>
<p>右下方写的是 <code>block is shared among multiple files</code>。这是错误的块共享：两个不同的 inode 可能都指向 595。不要与硬链接混淆，后者的两个名字本来就该指向同一 inode。</p>
</div>
</div>
</div>
</section>

所以，不能仅靠调整先后顺序来实现我们想要的保证。先标占用会泄漏，先写引用可能造成错误共享。共同的根因是：**逻辑上必须一起生效的修改，被分散成了多个独立磁盘写。** 我们希望恢复后的效果像一个原子操作——这次操作的全部修改都在，或者全部都不在。

日志就是本讲选用的解决方案。第一项目标是让文件系统操作相对于崩溃具有原子性；第二项是快速恢复，避免每次重启都扫描整个文件系统、逐一核查 inode 和位图再修补。

日志还可以支持高性能，但那是下一讲的主题。今天先证明最简单的机制确实能保证崩溃恢复，再看它在 xv6 中怎样实现。

> 编者注：教师此处先用“系统调用原子”建立直觉；72:00–75:00 会明确收窄这个说法：大 `write` 被拆成多个事务，并不保证整个调用一次性生效。

## 一份可重放的日志和一个提交决定

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　先写日志，再宣布完成

与遍历整个文件系统检查一致性相比，日志把恢复所需的信息集中到一小块区域。教师把磁盘画成两部分：较小的 log，以及保存正常文件系统结构的区域。接下来所谓块的 home location，指它在正常文件系统中的原位置。

<section class="lecture-slide rag-ppt" id="s1660" aria-labelledby="s1660-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1660-original" title="课堂板书 27:40 · 先分别要求原子性和快速恢复"><img src="assets/screen.local/s081-15-s1660.webp" width="876" height="616" alt="课堂板书 27:40：板上已经列出 atomic fs calls 与 fast recovery。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1660" title="从 27:40 打开原片（新标签页，原站可能有声音）" aria-label="从 27:40 打开原片（新标签页，原站可能有声音）"><time>27:40</time></a></div></header>
<div>
<h4 id="s1660-title">先分别要求原子性和快速恢复</h4>
<p>板上已经列出 <code>atomic fs calls</code> 与 <code>fast recovery</code>。前者限制掉电后允许留下什么状态，后者限制找回这个状态要做多少工作；日志要让恢复程序只查有限的区域。</p>
</div>
</div>
</div>
</section>

假设内存里已经修改了位图块 45。原本会直接写回磁盘块 45，现在先把新内容写进日志，并记住这份内容最终应该放到 45。若同时修改了 inode 块 33，也把它的新内容写进日志，登记目的块号 33。对本次操作的所有修改都这样处理，而暂时不改变它们的原位置。

<section class="lecture-slide rag-ppt" id="s1755" aria-labelledby="s1755-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1755-original" title="课堂板书 29:15 · 缓存里的 45 先写向哪一边？"><img src="assets/screen.local/s081-15-s1755.webp" width="1680" height="853" alt="课堂板书 29:15：从竖着画的缓存框找到 45，顺着弧线走到上方 log。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1755" title="从 29:15 打开原片（新标签页，原站可能有声音）" aria-label="从 29:15 打开原片（新标签页，原站可能有声音）"><time>29:15</time></a></div></header>
<div>
<h4 id="s1755-title">缓存里的 45 先写向哪一边？</h4>
<p>从竖着画的缓存框找到 45，顺着弧线走到上方 <code>log</code>。右面的 <code>fs</code> 是正常位置；此时准备的是新内容的一份日志副本，还不能直接覆盖原来的位图。</p>
</div>
</div>
</div>
</section>

等操作所需的全部块都进入磁盘日志后，才提交这次操作。教师用一个固定位置的计数表示提交记录：例如写入“5”，表示日志里已经有本次操作的五个完整块。这个记录不只是普通统计，它是在持久介质上宣布：恢复程序现在可以依赖这些块。

<section class="lecture-slide rag-ppt" id="s1799" aria-labelledby="s1799-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1799-original" title="课堂板书 29:59 · 最后再写那一个 5"><img src="assets/screen.local/s081-15-s1799.webp" width="804" height="572" alt="课堂板书 29:59：看横条里单独写下的 5，再读下面的第 1、2 步。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1799" title="从 29:59 打开原片（新标签页，原站可能有声音）" aria-label="从 29:59 打开原片（新标签页，原站可能有声音）"><time>29:59</time></a></div></header>
<div>
<h4 id="s1799-title">最后再写那一个 5</h4>
<p>看横条里单独写下的 5，再读下面的第 1、2 步。5 在这个示意中表示已经备齐的块数，不是某条记录的目的块号，更不是稍后 xv6 演示中的磁盘块 5。</p>
</div>
</div>
</div>
</section>

由此把一次逻辑操作分成两层：先在日志保存完整的新状态，再以一处明确的记录决定它是否生效。接下来才把新块内容逐个复制到各自的 home location。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　安装与重启恢复规则

第三阶段叫 installation：把日志里标为目的块 45 的内容复制到磁盘块 45，把标为 33 的内容复制到块 33，其余依次类推。全部安装成功后清理日志，在这个简单方案中就是把提交记录的数量设为 0，并不需要把每个数据字节都擦除。

<section class="lecture-slide rag-ppt" id="s1854" aria-labelledby="s1854-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1854-original" title="课堂板书 30:54 · 箭头转到 fs 一侧，才是安装"><img src="assets/screen.local/s081-15-s1854.webp" width="1685" height="857" alt="课堂板书 30:54：横条上方的弧线从日志走向正常文件系统区。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1854" title="从 30:54 打开原片（新标签页，原站可能有声音）" aria-label="从 30:54 打开原片（新标签页，原站可能有声音）"><time>30:54</time></a></div></header>
<div>
<h4 id="s1854-title">箭头转到 fs 一侧，才是安装</h4>
<p>横条上方的弧线从日志走向正常文件系统区。右边四步中，<code>install</code> 要在 <code>commit</code> 之后，<code>clean log</code> 又必须等安装全部结束。清的是提交标记，不是要擦掉日志里的每一份数据。</p>
</div>
</div>
</div>
</section>

重启时，恢复代码只需读提交记录。数量为 0，视为没有待安装的已提交事务，忽略日志中的残留数据；数量大于 0，说明有一个已提交事务可能还没安装完，于是重新安装所有记录的块，完成后再清零。

<section class="lecture-slide rag-ppt" id="s1905" aria-labelledby="s1905-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1905-original" title="课堂板书 31:45 · 重启后只需先问日志头一个问题"><img src="assets/screen.local/s081-15-s1905.webp" width="1415" height="201" alt="课堂板书 31:45：底部从 reboot 分两路。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1905" title="从 31:45 打开原片（新标签页，原站可能有声音）" aria-label="从 31:45 打开原片（新标签页，原站可能有声音）"><time>31:45</time></a></div></header>
<div>
<h4 id="s1905-title">重启后只需先问日志头一个问题</h4>
<p>底部从 <code>reboot</code> 分两路。0 表示不取用旧日志内容；正数表示重新安装，再清头。恢复程序不必知道断电前原系统调用执行到了哪一行。</p>
</div>
</div>
</div>
</section>

教师先问第一种故障：日志数据写了一部分或全部，但提交记录还没成功，怎么办？学生回答，恢复时什么也不做，因为正常文件系统还没有被改过。教师确认，这等价于故障发生在系统调用开始前；对于崩溃原子性而言，这是一种合法结果。

第二种故障：已经提交，但安装尚未开始。学生说，重启后完成全部安装即可。之所以敢这么做，正因为提交之前已经保证所有需要的新块内容都在磁盘日志里，不需要从丢失的内存中再找任何东西。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　安装做到一半也可以重新执行

教师继续把故障点移到安装过程中，或者安装完成但尚未清零的时刻。学生指出，从恢复程序看，提交记录仍在，所以照样重放整个日志。虽然有些块已经写过，但再写一次没有问题。

<section class="lecture-slide rag-ppt" id="s2100" aria-labelledby="s2100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2100-original" title="课堂板书 35:00 · 三处叉号，为什么只有两种恢复结果？"><img src="assets/screen.local/s081-15-s2100.webp" width="1691" height="952" alt="课堂板书 35:00：右侧把断点分散在写日志之后、提交之后和安装途中。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）" aria-label="从 35:00 打开原片（新标签页，原站可能有声音）"><time>35:00</time></a></div></header>
<div>
<h4 id="s2100-title">三处叉号，为什么只有两种恢复结果？</h4>
<p>右侧把断点分散在写日志之后、提交之后和安装途中。提交之前可忽略；提交之后只要还没清头，都沿下方的 <code>re-install + clean log</code> 重做，哪怕已有部分目的块写完。</p>
</div>
</div>
</div>
</section>

为什么不会把操作执行两遍？因为日志记录的是“把这些确定字节放到这个确定位置”，不是“再增加一次”。教师举例，若块 45 应包含值 10，每次都把同一个 10 放到块 45，结果仍相同。这就是幂等性：执行一次或多次，最终效果一致。

不过有一个边界：不能在恢复途中同时服务其他文件系统调用，否则别的新修改可能插进来，再次重放旧日志就可能覆盖它们。恢复要在正常文件系统活动重新开始之前进行。

学生追问：如果接口是 append，重复执行岂不是不安全？教师区分了层次：直接重复“追加”这个高层动作，确实不像覆盖固定地址那样自然幂等；但文件追加可以先转成对数据块、inode 等的修改，再使用当前这种日志保证它的原子性。不能把重放块映像误解为重新调用一次用户的 append。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　提交过程中断电，依靠什么判断

学生问得更尖锐：若要原子地完成多个写，却在“提交到一半”时崩溃怎么办？教师强调要分清两件事。把所有数据块写入日志，是提交之前的准备阶段；只有当这些写都已完成，才允许写提交记录。不能数据还没准备齐，就宣布提交成功。

提交动作本身写一个日志头。这里依赖底层的原子写假设：承载提交决定的磁盘写，要么完整生效，要么不生效，而不能留下半个有效的提交记录。若新记录成功写入，数量比如是 5，恢复就安装前五个日志块；若没写入，仍是旧的 0，恢复就按操作没有发生处理。

<section class="lecture-slide rag-ppt" id="s2235" aria-labelledby="s2235-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2235-original" title="课堂板书 37:15 · 若电恰好断在提交记录这一写呢？"><img src="assets/screen.local/s081-15-s2235.webp" width="787" height="845" alt="课堂板书 37:15：粗箭头特意指向第 2 步 commit。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2235" title="从 37:15 打开原片（新标签页，原站可能有声音）" aria-label="从 37:15 打开原片（新标签页，原站可能有声音）"><time>37:15</time></a></div></header>
<div>
<h4 id="s2235-title">若电恰好断在提交记录这一写呢？</h4>
<p>粗箭头特意指向第 2 步 <code>commit</code>。重启时应该看见 <code>n</code> 仍为 0 的旧日志头，或完整的新日志头；若头中的数量已更新而目的块号只写了一半，前面的二分法就失去了依据。</p>
</div>
</div>
</div>
</section>

教师由此引出 write-ahead rule：在允许正常文件系统位置接收新块内容之前，必须先有完整的磁盘日志；在当前协议中，还必须先完成提交记录。否则一旦原位置已经改了一个块、接着断电，恢复却缺少其他块，就又回到了不完整修改的困境。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开含故障点与重放规则的整页推导</summary><figure class="diagram" id="p05-original" title="课表板书 p.5 · 把示意顺序改写成一条不可颠倒的规则"><img src="assets/slides.local/s081-15-p05.webp" width="2000" height="1125" alt="课表板书 p.5：先备齐全部新块，再持久化提交决定，之后才能覆盖任意一个原位置。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">把示意顺序改写成一条不可颠倒的规则</h4>
<p>先备齐全部新块，再持久化提交决定，之后才能覆盖任意一个原位置。横条画的是协议，不是精确块号图；下一页才把 xv6 的提交记录明确放在日志最前面。左侧的高性能是目标，不是这里测得的结果。</p>
</div>
</div>
</div>
</section>

不同日志系统可以推迟安装、推迟清理，或采用更复杂的组织方式，但它们都必须守住相应的持久化依赖顺序。下一讲才会比较这些实现选择。

> 编者注：课堂在 block、sector 之间有简化表达。这里真正需要的是提交决定的原子性及规定的持久化顺序；不能由这段讨论推出任意设备上的任意大小写天然原子，也不能把坏盘、静默损坏算进本讲证明。

## 从缓存登记到磁盘提交点

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　xv6 的两份日志头与一份块缓存

教师把磁盘状态与内存状态分开画。磁盘日志最前面是 header，其中包含数量 `n`，以及每个日志数据块对应的 home block number。随后顺序存放这些块的完整数据。若第一个编号是 45，紧跟头部的第一个日志数据块就保存块 45 的新内容；编号和数据的位置要一一对应。

内存中也有一个日志头：一个 `n` 和一个块号数组。它用来记录当前操作已经修改哪些块。但块数据并不另存成一个独立的内存日志副本，而是仍留在 buffer cache。比如编号数组中出现 45，实际的新位图内容在缓存中那个标识为磁盘块 45 的 buffer 里。

<section class="lecture-slide rag-ppt" id="s2485" aria-labelledby="s2485-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2485-original" title="课堂板书 41:25 · 同样一个 H，上下两份的命运不同"><img src="assets/screen.local/s081-15-s2485.webp" width="1463" height="810" alt="课堂板书 41:25：横线以上的 H 在盘上，后面跟着各个块的完整映像；下面一份 H 有 n 和按序号排的格子，存在内存中。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2485" title="从 41:25 打开原片（新标签页，原站可能有声音）" aria-label="从 41:25 打开原片（新标签页，原站可能有声音）"><time>41:25</time></a></div></header>
<div>
<h4 id="s2485-title">同样一个 H，上下两份的命运不同</h4>
<p>横线以上的 <code>H</code> 在盘上，后面跟着各个块的完整映像；下面一份 <code>H</code> 有 <code>n</code> 和按序号排的格子，存在内存中。即使下面已经记了目的块号，上面那份也未必已经提交。</p>
</div>
</div>
</div>
</section>

所以必须同时记住三种对象：内存里的日志头、缓存里的修改后数据、磁盘上的日志头和日志数据。前两者用于组织当前操作，断电都会丢失；第三者才供重启恢复使用。不能因为内存 `n` 已经增长，就认为磁盘上的事务已经提交。

这个布局也解释了稍后代码中为什么要先按块号从缓存取数据，再写到日志槽位。日志头提供“哪些块、各自原位置在哪”的目录，buffer cache 提供准备写出的内容。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　begin_op、end_op 给原子修改划边界

<section class="lecture-slide rag-ppt" id="s2535" aria-labelledby="s2535-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2535-original" title="课堂板书 42:15 · 左下只填一个编号，右下才放一整块内容"><img src="assets/screen.local/s081-15-s2535.webp" width="1643" height="476" alt="课堂板书 42:15：内存日志头的第 0 格写入 45，旁边 bcache 里相应的横条画上斜线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2535" title="从 42:15 打开原片（新标签页，原站可能有声音）" aria-label="从 42:15 打开原片（新标签页，原站可能有声音）"><time>42:15</time></a></div></header>
<div>
<h4 id="s2535-title">左下只填一个编号，右下才放一整块内容</h4>
<p>内存日志头的第 0 格写入 45，旁边 <code>bcache</code> 里相应的横条画上斜线。一个记录“将来写到哪儿”，一个保存“到时要写什么”；掉电时这两份内存状态都会消失。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开磁盘日志、内存头和缓存的完整位置图</summary><figure class="diagram" id="p06-original" title="课表板书 p.6 · 用同一个下标配对目的块号和日志映像"><img src="assets/slides.local/s081-15-p06.webp" width="2000" height="1125" alt="课表板书 p.6：把盘上头里的第 i 个块号与头后第 i 份数据配成一对。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">用同一个下标配对目的块号和日志映像</h4>
<p>把盘上头里的第 i 个块号与头后第 i 份数据配成一对。若内存登记的首项为 45，提交时要把缓存中 45 的内容复制到第一个日志槽；恢复时则按盘上头的 45 把该槽复制回原位。</p>
</div>
</div>
</div>
</section>

教师切换到 Emacs，确认屏幕上的代码足够大，同时保留旁边的结构图。首先看对应创建操作的 `open` 路径：在文件系统操作开始处调用 `begin_op()`，结束时调用 `end_op()`。日志层需要这两个边界，才能知道哪些修改属于同一个不能被提交切开的操作。

<section class="lecture-slide rag-ppt" id="s2625" aria-labelledby="s2625-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2625-original" title="源码走读 43:45 · 进入创建之前，先划出操作边界"><img src="assets/screen.local/s081-15-s2625.webp" width="751" height="450" alt="源码走读 43:45：从 sys_open 的参数检查往下看，begin_op() 在 O_CREATE 分支之前。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2625" title="从 43:45 打开原片（新标签页，原站可能有声音）" aria-label="从 43:45 打开原片（新标签页，原站可能有声音）"><time>43:45</time></a></div></header>
<div>
<h4 id="s2625-title">进入创建之前，先划出操作边界</h4>
<p>从 <code>sys_open</code> 的参数检查往下看，<code>begin_op()</code> 在 <code>O_CREATE</code> 分支之前。若创建失败，内层先 <code>end_op()</code> 再返回；否则未结束的操作数就会一直多算一个。</p>
</div>
</div>
</div>
</section>

在这对边界之间，文件系统更新内存数据结构和 buffer cache，并登记哪些块被改过。真正把数据写入磁盘日志、写提交记录的动作，发生在适当的 `end_op()` 中。教师暂时采用没有其他文件系统操作并发进行的简单情形；稍后再说明为什么不是每一次 `end_op()` 都马上提交。

<section class="lecture-slide rag-ppt" id="s2655" aria-labelledby="s2655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2655-original" title="源码走读 44:15 · 成功返回的路径在哪里结束？"><img src="assets/screen.local/s081-15-s2655.webp" width="708" height="458" alt="源码走读 44:15：沿 FD_INODE 分支往下走，可能还有 O_TRUNC 触发的 itrunc。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2655" title="从 44:15 打开原片（新标签页，原站可能有声音）" aria-label="从 44:15 打开原片（新标签页，原站可能有声音）"><time>44:15</time></a></div></header>
<div>
<h4 id="s2655-title">成功返回的路径在哪里结束？</h4>
<p>沿 <code>FD_INODE</code> 分支往下走，可能还有 <code>O_TRUNC</code> 触发的 <code>itrunc</code>。紧接着先 <code>iunlock(ip)</code>，再 <code>end_op()</code>，最后才返回 fd；截断引起的修改也在这道边界内。</p>
</div>
</div>
</div>
</section>

接着看 `fs.c` 的 `ialloc`。它找到一个空闲 inode，修改包含它的缓存块，但调用的不是原来那种直接落盘的 `bwrite`，而是 `log_write`。这就是日志层嵌入原有文件系统的位置：上层仍负责怎样分配和修改 inode，日志层负责安排这些修改何时、按什么持久化顺序写入。

<section class="lecture-slide rag-ppt" id="s2695" aria-labelledby="s2695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2695-original" title="源码走读 44:55 · ialloc 改的是缓存块，随后只登记"><img src="assets/screen.local/s081-15-s2695.webp" width="670" height="550" alt="源码走读 44:55：找到 dip-&gt;type = type 后的一行：调用的是 log_write(bp)，下方随即 brelse(bp)。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2695" title="从 44:55 打开原片（新标签页，原站可能有声音）" aria-label="从 44:55 打开原片（新标签页，原站可能有声音）"><time>44:55</time></a></div></header>
<div>
<h4 id="s2695-title">ialloc 改的是缓存块，随后只登记</h4>
<p>找到 <code>dip-&gt;type = type</code> 后的一行：调用的是 <code>log_write(bp)</code>，下方随即 <code>brelse(bp)</code>。右边注释说要标记盘上的分配状态，不能据此认为这行已经把 inode 块写回原位置。</p>
</div>
</div>
</div>
</section>

不要被函数名误导。`log_write` 并不意味着“此刻已经把日志写到磁盘”。下一段会看到，它主要维护内存中的登记表。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　log_write：登记、吸收与固定缓存块

假设块 45 的缓存内容已被改过，`log_write` 的工作是记住：本次提交时必须把它写进日志。它先获取保护日志头的锁，再遍历已登记的块号数组。

<section class="lecture-slide rag-ppt" id="s2710" aria-labelledby="s2710-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2710-original" title="源码走读 45:10 · 源码里的日志头有块号，却没有数据数组"><img src="assets/screen.local/s081-15-s2710.webp" width="952" height="410" alt="源码走读 45:10：上面注释按顺序列出 header、块 A、块 B、块 C。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2710" title="从 45:10 打开原片（新标签页，原站可能有声音）" aria-label="从 45:10 打开原片（新标签页，原站可能有声音）"><time>45:10</time></a></div></header>
<div>
<h4 id="s2710-title">源码里的日志头有块号，却没有数据数组</h4>
<p>上面注释按顺序列出 header、块 A、块 B、块 C。再看 <code>struct logheader</code>，里面只有 <code>n</code> 和 <code>block[LOGSIZE]</code>；数组中的每个 <code>int</code> 都是一个目的块号，并不是一份文件内容。</p>
</div>
</div>
</div>
</section>

若 45 已经在数组中，就不再增加一个槽位。因为缓存里仍是同一块数据，等真正提交时写出其最终内容即可；在同一事务里多次修改该块，不必在磁盘日志里保存每个中间版本。这种合并叫 log absorption，日志吸收。

若块号尚未出现，就把它放入下一个数组位置，增加计数 `n`，并调用 `bpin` 把这个 buffer 固定在缓存中。教师此时先留下 `bpin` 的原因，后面会专门分析缓存淘汰问题。

<section class="lecture-slide rag-ppt" id="s2780" aria-labelledby="s2780-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2780-original" title="源码走读 46:20 · 第二次登记同一块，n 为什么不增加？"><img src="assets/screen.local/s081-15-s2780.webp" width="852" height="703" alt="源码走读 46:20：循环发现相等的 blockno 就退出。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2780" title="从 46:20 打开原片（新标签页，原站可能有声音）" aria-label="从 46:20 打开原片（新标签页，原站可能有声音）"><time>46:20</time></a></div></header>
<div>
<h4 id="s2780-title">第二次登记同一块，n 为什么不增加？</h4>
<p>循环发现相等的 <code>blockno</code> 就退出。只有搜索到数组已有项的末尾，即 <code>i == log.lh.n</code>，才走到 <code>bpin</code> 和 <code>n++</code>。同一个事务里的 <code>bzero</code> 和正文写因此可以共用 595 的一个日志槽。</p>
</div>
</div>
</div>
</section>

于是 `log_write` 的整体行为很短：登记块号，必要时固定 buffer，释放日志锁。文件系统对缓存内容的修改仍留在内存，直到提交阶段才进入磁盘日志。

学生问：那是不是不应该在文件系统里直接使用 `bwrite`？教师确认，可以把这个改造理解为：原来上层文件系统直接调用 `bwrite` 的地方，改用 `log_write`。日志实现内部当然仍需要 `bwrite`，否则无法把日志及其安装结果送到设备。关键是上层修改不能绕过日志直接写回原位置。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　commit 的准备阶段与真正提交点

教师暂时跳过 `end_op` 中处理并发的分支，只看唯一操作完成时调用 `commit` 的路径。`commit` 先调用 `write_log()`，再调用 `write_head()`，接着安装，最后清零。

<section class="lecture-slide rag-ppt" id="s2925" aria-labelledby="s2925-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2925-original" title="源码走读 48:45 · 同一个 write_head 出现了两次"><img src="assets/screen.local/s081-15-s2925.webp" width="893" height="319" alt="源码走读 48:45：commit() 中第一次写头发生在 write_log 之后，第二次则在 install_trans(0) 与 log.lh.n = 0 之后。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2925" title="从 48:45 打开原片（新标签页，原站可能有声音）" aria-label="从 48:45 打开原片（新标签页，原站可能有声音）"><time>48:45</time></a></div></header>
<div>
<h4 id="s2925-title">同一个 write_head 出现了两次</h4>
<p><code>commit()</code> 中第一次写头发生在 <code>write_log</code> 之后，第二次则在 <code>install_trans(0)</code> 与 <code>log.lh.n = 0</code> 之后。前者宣布新事务有效，后者宣布这一轮已经不需要再重放。</p>
</div>
</div>
</div>
</section>

讲解开头短暂混淆了两个函数，随后自行纠正：`write_log` 写的是各块的内容；`write_head` 才写数量和目的块号数组。前者逐个读取内存日志头中的块号，取得对应缓存块，取得磁盘日志中的目标槽位，把一个完整块的数据复制过去，再用 `bwrite` 写日志块。

<section class="lecture-slide rag-ppt" id="s2955" aria-labelledby="s2955-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2955-original" title="源码走读 49:15 · 写日志的目的地按位置连续递增"><img src="assets/screen.local/s081-15-s2955.webp" width="952" height="396" alt="源码走读 49:15：先辨认 to 和 from：前者取 log.start + tail + 1，加 1 是为了越过日志头；后者按 log.lh.block[tail] 取缓存中的原块。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=2955" title="从 49:15 打开原片（新标签页，原站可能有声音）" aria-label="从 49:15 打开原片（新标签页，原站可能有声音）"><time>49:15</time></a></div></header>
<div>
<h4 id="s2955-title">写日志的目的地按位置连续递增</h4>
<p>先辨认 <code>to</code> 和 <code>from</code>：前者取 <code>log.start + tail + 1</code>，加 1 是为了越过日志头；后者按 <code>log.lh.block[tail]</code> 取缓存中的原块。复制 <code>BSIZE</code> 字节后，<code>bwrite(to)</code> 只写日志槽。</p>
</div>
</div>
</div>
</section>

完成 `write_log` 还不算提交。假如就在它返回后、写日志头之前崩溃，磁盘日志里虽然已经有了新数据，但旧头仍表示 0，所以恢复会忽略它们。正常文件系统原位置还没改，因此结果等价于本事务未发生。

接着看 `write_head`：它取得日志头块，把内存中的 `n` 和块号数组复制进去，然后调用 `bwrite(buf)`。教师把注意力集中到这一行：真正区分“尚未发生”和“必须恢复完成”的，是这一处磁盘写成功，而不是前面给内存字段赋值。

## 安装会中断，恢复也会中断

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　在提交点前后分别推理

教师问，如果在 `write_head` 的 `bwrite` 之前崩溃，怎样恢复？学生回答，此时改的只是内存中的 `hb` 数据，磁盘上还没有新的日志头。教师确认：即使一些日志数据块已经存在，恢复依旧忽略它们。

<section class="lecture-slide rag-ppt" id="s3060" aria-labelledby="s3060-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3060-original" title="源码走读 51:00 · 沿着光标，找唯一改变恢复选择的那一写"><img src="assets/screen.local/s081-15-s3060.webp" width="808" height="584" alt="源码走读 51:00：对 hb-&gt;n 和块号数组的赋值都在内存缓冲区中。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）" aria-label="从 51:00 打开原片（新标签页，原站可能有声音）"><time>51:00</time></a></div></header>
<div>
<h4 id="s3060-title">沿着光标，找唯一改变恢复选择的那一写</h4>
<p>对 <code>hb-&gt;n</code> 和块号数组的赋值都在内存缓冲区中。光标落在下面的 <code>bwrite(buf)</code> 上；当这里把完整的非零头可靠写到磁盘，恢复规则才从忽略变为必须安装。</p>
</div>
</div>
</div>
</section>

如果故障在这一行之后呢？学生指出，磁盘头中的数量不再为零，恢复会读到正确的头并重放。由此可见，提交点之后，即便应用暂时还没看到函数返回，只要恢复正确，本次事务也一定会完成。

<section class="lecture-slide rag-ppt" id="s3135" aria-labelledby="s3135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3135-original" title="源码走读 52:15 · 讲者把 commit point 注在了 bwrite 旁边"><img src="assets/screen.local/s081-15-s3135.webp" width="566" height="182" alt="源码走读 52:15：新添的箭头没有指向 hb-&gt;n。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3135" title="从 52:15 打开原片（新标签页，原站可能有声音）" aria-label="从 52:15 打开原片（新标签页，原站可能有声音）"><time>52:15</time></a></div></header>
<div>
<h4 id="s3135-title">讲者把 commit point 注在了 bwrite 旁边</h4>
<p>新添的箭头没有指向 <code>hb-&gt;n</code>。记住上面拷贝的目的块号也属于这次提交记录：只知道有几块，却不知道分别应写回哪里，仍不能完成恢复。</p>
</div>
</div>
</div>
</section>

随后看 `install_trans`：按日志头记录，读一个日志块，再取得它的目的块，把数据复制到目的 buffer，然后写回目的位置。若途中崩溃，不需要记住“上次安装到了第几项”，因为重启后从第一项重做也安全。

<section class="lecture-slide rag-ppt" id="s3165" aria-labelledby="s3165-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3165-original" title="源码走读 52:45 · 把刚才 write_log 的复制方向反过来"><img src="assets/screen.local/s081-15-s3165.webp" width="954" height="460" alt="源码走读 52:45：lbuf 按日志槽的位置取，dbuf 按头中记录的目的块号取。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3165" title="从 52:45 打开原片（新标签页，原站可能有声音）" aria-label="从 52:45 打开原片（新标签页，原站可能有声音）"><time>52:45</time></a></div></header>
<div>
<h4 id="s3165-title">把刚才 write_log 的复制方向反过来</h4>
<p><code>lbuf</code> 按日志槽的位置取，<code>dbuf</code> 按头中记录的目的块号取。<code>memmove</code> 从前者复制到后者，接着 <code>bwrite(dbuf)</code>。注意 <code>recovering == 0</code> 才 <code>bunpin</code>：刚重启时没有上次运行留下的内存固定引用。</p>
</div>
</div>
</div>
</section>

安装结束，代码把内存 `n` 设为 0，再写一次日志头，实现清理。这个清零动作也必须持久化；仅在 RAM 里清零，并不能改变下一次重启会看到的提交记录。

> 编者注：录课树与本项目固定的 `e23d53f` 参考快照有差异。该快照的签名是 `install_trans(void)`，循环内直接执行 `bunpin(dbuf)`。课堂 48:45 的常规提交调用 `install_trans(0)`，51:00 画面底部的恢复调用是 `install_trans(1)`；52:45 可见函数签名为 `install_trans(int recovering)`，且只在 `recovering == 0` 时 `bunpin`。正常安装与重启重放都按块复制，解除固定引用的条件却不能混用。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　为何先读再覆盖，以及恢复入口

学生问，这些函数先把将被覆盖的块放进 buffer cache，又做一次 `memmove`，能否省掉读和复制，直接写设备，从而加速？讨论中双方先辨认具体指的是 `write_log`、`install_trans` 还是 `write_head`，最终问题落在共同的“取得旧 buffer 再覆盖”模式上。

教师回答，这些路径确实有优化空间。若内容马上会完整覆盖，读取旧内容本身并不是算法所必需；额外复制也可以通过接口设计减少。xv6 沿用简单的 buffer 接口，优先使代码清楚，没有把这些优化都做进去。

<section class="lecture-slide rag-ppt" id="s3315" aria-labelledby="s3315-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3315-original" title="源码走读 55:15 · 问题里的“多读了一次”，对应哪两行？"><img src="assets/screen.local/s081-15-s3315.webp" width="954" height="132" alt="源码走读 55:15：这里先 bread 日志块，也 bread 即将被覆盖的目的块；下一句就用 BSIZE 字节完整覆盖后者。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3315" title="从 55:15 打开原片（新标签页，原站可能有声音）" aria-label="从 55:15 打开原片（新标签页，原站可能有声音）"><time>55:15</time></a></div></header>
<div>
<h4 id="s3315-title">问题里的“多读了一次”，对应哪两行？</h4>
<p>这里先 <code>bread</code> 日志块，也 <code>bread</code> 即将被覆盖的目的块；下一句就用 <code>BSIZE</code> 字节完整覆盖后者。讨论能否免读旧内容，针对的是取得目的缓冲区的方式，并不允许省去写回新内容。</p>
</div>
</div>
</div>
</section>

> 编者注：课堂口头把可减少的 I/O 泛称为读写开销。`bread` 若命中缓存，并不会再发起实际读盘；因此不能根据函数调用次数直接断言每次提交必有多少额外设备读取，也不能把可省去的读取说成一定能少写几个持久化必需块。

教师再次走过提交的四步，然后转到重启。初始化日志时调用 `recover_from_log`；它用 `read_head` 从磁盘载入日志头，随后调用同样的安装函数。代码不必先单独写一个 `if (n > 0)`：安装循环只处理 `0 ≤ tail < n` 的记录，当 `n == 0` 时自然什么也不复制。此时仍会走到清头的 `write_head()`；“忽略”指不把旧日志数据装回原位，不等于启动时一条块写请求都不会出现。

<section class="lecture-slide rag-ppt" id="s3375" aria-labelledby="s3375-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3375-original" title="源码走读 56:15 · 启动时先从超级块取日志的地址"><img src="assets/screen.local/s081-15-s3375.webp" width="639" height="337" alt="源码走读 56:15：initlog 先检查头能否装入一个块，再用 sb-&gt;logstart 和 sb-&gt;nlog 确定起点与长度。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3375" title="从 56:15 打开原片（新标签页，原站可能有声音）" aria-label="从 56:15 打开原片（新标签页，原站可能有声音）"><time>56:15</time></a></div></header>
<div>
<h4 id="s3375-title">启动时先从超级块取日志的地址</h4>
<p><code>initlog</code> 先检查头能否装入一个块，再用 <code>sb-&gt;logstart</code> 和 <code>sb-&gt;nlog</code> 确定起点与长度。准备好设备号后才进入 <code>recover_from_log()</code>，而不是沿文件名去找一份日志文件。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　恢复可以再次崩溃；打印位置也很重要

`recover_from_log` 安装完日志后清零日志头。若恢复执行到一半再次断电，下次启动仍会读到未清除的提交记录，再次从头重放。这个过程可以重复很多次；只要最终有一次能执行完，就能完成全部安装。

<section class="lecture-slide rag-ppt" id="s3429" aria-labelledby="s3429-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3429-original" title="源码走读 57:09 · 恢复到一半又断电，下一次从哪里继续？"><img src="assets/screen.local/s081-15-s3429.webp" width="826" height="242" alt="源码走读 57:09：先 read_head()，再 install_trans(1)，返回后才把 n 改成 0 并写头。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3429" title="从 57:09 打开原片（新标签页，原站可能有声音）" aria-label="从 57:09 打开原片（新标签页，原站可能有声音）"><time>57:09</time></a></div></header>
<div>
<h4 id="s3429-title">恢复到一半又断电，下一次从哪里继续？</h4>
<p>先 <code>read_head()</code>，再 <code>install_trans(1)</code>，返回后才把 <code>n</code> 改成 0 并写头。如果在安装循环里再次掉电，盘上的非零头仍在，下一次依旧从第 0 项开始，而不是从某个保存在 RAM 的进度继续。</p>
</div>
</div>
</div>
</section>

学生问，从进程角度看，程序似乎已经完成一些工作，但在日志提交和安装之前失败，重启后这些工作没有了，会不会有问题？教师先确认问题含义，然后回答：对当前保证来说，没有破坏文件系统。效果相当于那次文件系统操作没有发生。进程本身也随崩溃消失了，我们本来就不要求普通进程状态跨断电存活。真正持久的对象是磁盘状态，而不是进程对自己执行进度的记忆。

接下来用真实运行印证前面的分析。教师说明，上一讲为简化观察，把打印放在 `log_write` 里，所以显示的是逻辑上“某块被修改并登记”的轨迹，并非全部设备写入。现在把打印移到 `bwrite`，才能看到日志、提交头、安装和清理真正产生的磁盘写。

他这次运行 `echo hi > x`，准备把更长的输出按事务阶段拆开。这个对比本身就是调试技巧：同样写着“write”的输出，放在不同抽象层，代表的事件完全不同。

<section class="lecture-slide rag-ppt" id="s3599" aria-labelledby="s3599-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3599-original" title="终端演示 59:59 · 先把 shell 启动前的写请求划掉"><img src="assets/screen.local/s081-15-s3599.webp" width="278" height="258" alt="终端演示 59:59：光标还在 $ echo hi &gt; x 后面，命令尚未送出，前面却已有一串 bwrite。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3599" title="从 59:59 打开原片（新标签页，原站可能有声音）" aria-label="从 59:59 打开原片（新标签页，原站可能有声音）"><time>59:59</time></a></div></header>
<div>
<h4 id="s3599-title">先把 shell 启动前的写请求划掉</h4>
<p>光标还在 <code>$ echo hi &gt; x</code> 后面，命令尚未送出，前面却已有一串 <code>bwrite</code>。以 <code>init: starting sh</code> 为界，这些写发生在启动阶段，不能算作创建 <code>x</code> 的代价。本次命令没有引号。</p>
</div>
</div>
</div>
</section>

## 在终端拆开三次事务

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　读懂真实 bwrite 轨迹

实际输出明显比前面板书上的逻辑修改长。教师先问，连续写块 3、4、5 是什么，随后写块 2 又是什么？学生回答先写日志，随后写“超级块”；教师结合布局校正：块 2 是日志头，不是超级块，块 3 起才是日志数据。

<section class="lecture-slide rag-ppt" id="s3645" aria-labelledby="s3645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3645-original" title="终端演示 60:45 · 从 3、4、5 突然回到 2，为什么？"><img src="assets/screen.local/s081-15-s3645.webp" width="240" height="99" alt="终端演示 60:45：只看命令后最先出现的四次 bwrite。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3645" title="从 60:45 打开原片（新标签页，原站可能有声音）" aria-label="从 60:45 打开原片（新标签页，原站可能有声音）"><time>60:45</time></a></div></header>
<div>
<h4 id="s3645-title">从 3、4、5 突然回到 2，为什么？</h4>
<p>只看命令后最先出现的四次 <code>bwrite</code>。前三次把三个新块顺序写入日志数据区，接着写块 2 的日志头。超级块在 1；块 2 既不是超级块，也不是第一份数据。</p>
</div>
</div>
</div>
</section>

创建 `x` 的事务可以分成四组：先写 3、4、5，把三个不同 home block 的新内容放入日志；再写 2，提交日志头；接着写 33、46、32，把 `x` 的 inode、目录内容、目录 inode 安装到原位置；最后再写 2，把日志头数量清零。

教师让学生辨认中间的 33、46、32 是哪一阶段。一开始有人想到“设置位图”，另一位同学指出是在创建文件的相关结构。教师强调，在前面的日志写里这些 home location 还没有改变，现在才是 installation。

<section class="lecture-slide rag-ppt" id="s3750" aria-labelledby="s3750-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3750-original" title="终端演示 62:30 · 反白的 33、46、32 是安装，不是新一轮分配"><img src="assets/screen.local/s081-15-s3750.webp" width="248" height="469" alt="终端演示 62:30：在命令下方找到第一次写 2，紧接着三行反白，把日志槽 3、4、5 的内容分别装回 33、46、32。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3750" title="从 62:30 打开原片（新标签页，原站可能有声音）" aria-label="从 62:30 打开原片（新标签页，原站可能有声音）"><time>62:30</time></a></div></header>
<div>
<h4 id="s3750-title">反白的 33、46、32 是安装，不是新一轮分配</h4>
<p>在命令下方找到第一次写 2，紧接着三行反白，把日志槽 3、4、5 的内容分别装回 33、46、32。再往下才是写参数和写换行的两轮；它们重复使用同一段日志空间。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3765" aria-labelledby="s3765-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3765-original" title="终端演示 62:45 · 同一个块 2，第二次写的意义恰好相反"><img src="assets/screen.local/s081-15-s3765.webp" width="244" height="138" alt="终端演示 62:45：反白行紧跟创建事务的最后一块 32。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3765" title="从 62:45 打开原片（新标签页，原站可能有声音）" aria-label="从 62:45 打开原片（新标签页，原站可能有声音）"><time>62:45</time></a></div></header>
<div>
<h4 id="s3765-title">同一个块 2，第二次写的意义恰好相反</h4>
<p>反白行紧跟创建事务的最后一块 32。此时安装已经完成，再写 2 是把 <code>n</code> 置零。它下面的 3、4、5 属于写正文的新事务；不能把前后的日志槽串起来当作一次提交。</p>
</div>
</div>
</div>
</section>

以下只摘出画面中这条命令后的块号，不包括 `init: starting sh` 之前的启动写入。用竖线标记“日志数据｜提交｜安装｜清零”，竖线不是终端输出：

```text
创建 x：  3 4 5 | 2 | 33 46 32  | 2
写 hi：   3 4 5 | 2 | 45 595 33 | 2
写换行：  3 4   | 2 | 595 33    | 2
```

> **编者对照：** 创建组的五次 `log_write` 只涉及 33、46、32 三个不同位置，写参数时两次登记 595 也只占一个槽。一次有 `k` 个不同目的块的非空事务，在这里产生 `k + 1 + k + 1` 次 `bwrite`，三组共 `8 + 8 + 6 = 22` 次。这里数的是 xv6 块写请求，不能凭打印测出设备何时真正断电不失，也没有现场拔电再开机。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　双写成本与 echo 的口头纠正

学生问，能否从这段轨迹反推出 `begin_op`、`end_op` 在哪里？教师说，不能从这些磁盘打印精确看到开始时刻，因为 `begin_op` 本身不一定产生设备写；但可以知道，某次操作进入结束阶段后，日志头提交写会在适当的 `end_op` 路径中出现。

随后评价性能。一个学生指出，相同内容写了两次。教师确认：先把数据写日志，再把它写回文件系统原位置。仅从数据写入量看，这就带来大约两倍的工作；大文件也不能逃过这个代价。下一讲读 ext3 论文时，要带着这个问题：怎样避免所有文件数据一律付出这种双写成本？这里的“两倍”是成本直觉，不是课堂做过的吞吐测量。

<section class="lecture-slide rag-ppt" id="s3885" aria-labelledby="s3885-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3885-original" title="终端演示 64:45 · 正文用三个槽，换行只用两个"><img src="assets/screen.local/s081-15-s3885.webp" width="230" height="289" alt="终端演示 64:45：第一轮安装到 45、595、33，第二轮只安装到 595、33：换行还落在同一个内容块，无须再改位图。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3885" title="从 64:45 打开原片（新标签页，原站可能有声音）" aria-label="从 64:45 打开原片（新标签页，原站可能有声音）"><time>64:45</time></a></div></header>
<div>
<h4 id="s3885-title">正文用三个槽，换行只用两个</h4>
<p>第一轮安装到 45、595、33，第二轮只安装到 595、33：换行还落在同一个内容块，无须再改位图。每轮另有两次写 2；因此分别是八次和六次块写请求。</p>
</div>
</div>
</div>
</section>

另一位学生追问，轨迹是不是说明 `h` 和 `i` 分别写？教师起初说“我想是”，随后保留判断，学生也重新澄清自己指的是换行。最终课堂明确纠正：`h` 和 `i` 是同一次写，换行是另一次写。

> 编者注：固定参考快照的 `user/echo.c` 对一个参数调用一次 `write(1, argv[i], strlen(argv[i]))`，随后单独写空格或换行，与本段最终澄清一致。不能沿用前面板书分列 `h`、`i` 的形式，声称程序做了两个字符级系统调用。

## 固定缓存、切小请求、限制并发

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　挑战一：缓存淘汰不能偷偷写回

现在讨论简单日志仍必须处理的复杂情形。第一个是 eviction。设事务已经修改了缓存中的块 45，还要继续处理其他块；此时 buffer cache 满了，缓存层想淘汰 45 为别的块腾位置。

<section class="lecture-slide rag-ppt" id="s4005" aria-labelledby="s4005-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4005-original" title="课堂板书 66:45 · 如果缓存现在需要给别的块腾位置"><img src="assets/screen.local/s081-15-s4005.webp" width="1634" height="496" alt="课堂板书 66:45：下方右侧的 45 仍有修改过的内容，左下的日志头却只保留编号。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4005" title="从 66:45 打开原片（新标签页，原站可能有声音）" aria-label="从 66:45 打开原片（新标签页，原站可能有声音）"><time>66:45</time></a></div></header>
<div>
<h4 id="s4005-title">如果缓存现在需要给别的块腾位置</h4>
<p>下方右侧的 45 仍有修改过的内容，左下的日志头却只保留编号。若现在扔掉这份缓存，稍后按 45 重新从原位置读取，读回来的只会是旧位图。</p>
</div>
</div>
</div>
</section>

如果采用普通写回缓存的思路，把脏的 45 写回 home location 再淘汰，是否可以？学生回答，若其他相关修改还没完成就崩溃，事务的原子性会被破坏。教师确认，这直接违反先写日志的规则：不能在整个事务的日志和提交决定都可靠之前，把部分修改写到正常文件系统。

另一方面，也不能直接丢掉这个缓存内容，因为它是尚未提交的新数据的唯一副本。因此需要同时避免两件事：过早写回和无声丢弃。xv6 的办法是让参与当前日志事务的修改块留在缓存，直到可以安全释放。

<section class="lecture-slide rag-ppt" id="s4131" aria-labelledby="s4131-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4131-original" title="课堂板书 68:51 · 直接写回 45，为什么也不行？"><img src="assets/screen.local/s081-15-s4131.webp" width="1697" height="945" alt="课堂板书 68:51：上面的分支标了 write-ahead rule violations。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4131" title="从 68:51 打开原片（新标签页，原站可能有声音）" aria-label="从 68:51 打开原片（新标签页，原站可能有声音）"><time>68:51</time></a></div></header>
<div>
<h4 id="s4131-title">直接写回 45，为什么也不行？</h4>
<p>上面的分支标了 <code>write-ahead rule violations</code>。若抢先覆盖原位置，重启后可能读到零日志头，却已经有一块发生变化。下方的办法是先不淘汰这一轮登记过的修改块。</p>
</div>
</div>
</div>
</section>

教师回到 `log_write`，指出前面暂时跳过的 `bpin` 正是在解决这个问题。事务完成前，块可以不再由原调用者持有 buffer 的 sleep lock，但其缓存槽位不能被重新分配给另一个块。

> 编者注：此处是教师提出的“若缓存采用脏块淘汰写回会怎样”的反例；固定快照的 `bget` 实际按 `refcnt == 0` 回收 buffer，并没有另一个自动脏块写回线程。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　引用计数固定 buffer，日志空间也有限

教师让正在做锁实验的同学猜 `bpin` 如何实现。学生回答，增加引用计数，使它不满足可淘汰条件。正是如此：buffer cache 只会回收引用计数为 0 的槽位，额外的 pin 引用保证原调用者 `brelse` 后，buffer 仍被保留。后面的安装路径会配对解除这种固定。

<section class="lecture-slide rag-ppt" id="s4155" aria-labelledby="s4155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4155-original" title="源码走读 69:15 · 只在首次加入日志时多留一份引用"><img src="assets/screen.local/s081-15-s4155.webp" width="783" height="326" alt="源码走读 69:15：光标停在 bpin(b) 旁。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4155" title="从 69:15 打开原片（新标签页，原站可能有声音）" aria-label="从 69:15 打开原片（新标签页，原站可能有声音）"><time>69:15</time></a></div></header>
<div>
<h4 id="s4155-title">只在首次加入日志时多留一份引用</h4>
<p>光标停在 <code>bpin(b)</code> 旁。这句和 <code>log.lh.n++</code> 放在同一条件内；若同一事务第二次登记同一块也加引用，安装时只解除一次就会残留一个无法回收的槽位。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开缓存淘汰反例的板书全页</summary><figure class="diagram" id="p07-original" title="课表板书 p.7 · 固定缓冲区，不是把内容锁一直拿在手里"><img src="assets/slides.local/s081-15-p07.webp" width="2000" height="1125" alt="课表板书 p.7：板书底部说的是不要淘汰已在本轮日志里的块。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">固定缓冲区，不是把内容锁一直拿在手里</h4>
<p>板书底部说的是不要淘汰已在本轮日志里的块。固定引用保证这个槽还表示 45，原调用者依旧可以释放睡眠锁；同一事务里后续的修改仍能通过这把锁访问同一份内容。</p>
</div>
</div>
</div>
</section>

第二个挑战是空间。xv6 的日志区大小有限，课堂用 30 块说明。增加日志大小可以缓解压力，却不能消除问题：无论定多少，一次必须原子完成的操作都不能无限大。

<section class="lecture-slide rag-ppt" id="s4277" aria-labelledby="s4277-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4277-original" title="课堂板书 71:17 · 30 块是整段预算，不是 30 份正文"><img src="assets/screen.local/s081-15-s4277.webp" width="1456" height="430" alt="课堂板书 71:17：标题要求一次操作装得进日志，下一行写下 30。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4277" title="从 71:17 打开原片（新标签页，原站可能有声音）" aria-label="从 71:17 打开原片（新标签页，原站可能有声音）"><time>71:17</time></a></div></header>
<div>
<h4 id="s4277-title">30 块是整段预算，不是 30 份正文</h4>
<p>标题要求一次操作装得进日志，下一行写下 30。回到布局，2 到 31 共 30 块，先用掉块 2 存头，留下 3 到 31 这 29 个位置放映像。</p>
</div>
</div>
</div>
</section>

如果操作需要的块数超过日志容量，又不能提前把一部分挪到 home location 来腾空间，就会陷入困境。后者会违反前面证明所依赖的顺序，因此不能当作溢出的补救办法。

教师问，30 这个数是怎样选的？真正需要估算的是一个文件系统操作最多会修改多少个不同的块。普通创建操作只有少数块；但不能只靠几个小例子判断上界，要逐个检查所有可能路径。下一段将用大 `write` 说明，单个用户调用甚至可以远超这个固定大小。

> 编者注：课堂把日志总量简称为30块。固定快照中 `LOGSIZE` 为30，同时 `log_write` 检查 `log.size - 1`，磁盘日志头也占一个块；不要把口头数字理解成“任意30个数据块加一个头都必然放得下”。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　挑战二：大 write 拆成多个事务

教师说明，课程实现者确实逐项查看了文件系统操作，估算每个操作的块修改上界，常见操作远不到30块。然后问，什么操作可能需要很多块？学生回答，对大文件写入。

<section class="lecture-slide rag-ppt" id="s4365" aria-labelledby="s4365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4365-original" title="课堂板书 72:45 · 估上界时数不同的块，不只数字节"><img src="assets/screen.local/s081-15-s4365.webp" width="1683" height="676" alt="课堂板书 72:45：板书的不等式把 30 与一次操作可能写的最大块数比较。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4365" title="从 72:45 打开原片（新标签页，原站可能有声音）" aria-label="从 72:45 打开原片（新标签页，原站可能有声音）"><time>72:45</time></a></div></header>
<div>
<h4 id="s4365-title">估上界时数不同的块，不只数字节</h4>
<p>板书的不等式把 30 与一次操作可能写的最大块数比较。一段文件内容还可能引出位图、地址表和 inode 的更新，所以不能把整个日志空间都算成用户可写的数据。</p>
</div>
</div>
</div>
</section>

例如调用 `write` 传入大约一兆字节的数据，可能对应约一千个块，显然不可能一次放入这个小日志。教师沿 `sys_write` 找到 `filewrite`，让大家看循环及其注释：它将一个大的写入请求切成许多较小的写入，每一小段使用自己的 `begin_op` / `end_op` 边界。

<section class="lecture-slide rag-ppt" id="s4428" aria-labelledby="s4428-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4428-original" title="源码走读 73:48 · 从用户的 n 追到内部循环"><img src="assets/screen.local/s081-15-s4428.webp" width="785" height="292" alt="源码走读 73:48：sys_write 取出描述符、字节数和地址，末尾把 f, p, n 交给 filewrite。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4428" title="从 73:48 打开原片（新标签页，原站可能有声音）" aria-label="从 73:48 打开原片（新标签页，原站可能有声音）"><time>73:48</time></a></div></header>
<div>
<h4 id="s4428-title">从用户的 n 追到内部循环</h4>
<p><code>sys_write</code> 取出描述符、字节数和地址，末尾把 <code>f, p, n</code> 交给 <code>filewrite</code>。这里还看不到日志边界；要知道一次写被拆成几段，必须继续看接收 <code>n</code> 的那一层。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4455" aria-labelledby="s4455-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4455-original" title="源码走读 74:15 · begin_op 和 end_op 在循环里面"><img src="assets/screen.local/s081-15-s4455.webp" width="693" height="613" alt="源码走读 74:15：上方的 max 先给 inode、间接块及非对齐写留余量，再限制本轮 n1。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4455" title="从 74:15 打开原片（新标签页，原站可能有声音）" aria-label="从 74:15 打开原片（新标签页，原站可能有声音）"><time>74:15</time></a></div></header>
<div>
<h4 id="s4455-title">begin_op 和 end_op 在循环里面</h4>
<p>上方的 <code>max</code> 先给 inode、间接块及非对齐写留余量，再限制本轮 <code>n1</code>。<code>writei</code> 返回正数才推进 <code>f-&gt;off</code>；这一轮到 <code>end_op()</code> 就有机会提交，不必等整个用户请求写完。</p>
</div>
</div>
</div>
</section>

这意味着整个大 `write` 并不具有一次性全有或全无的崩溃语义。已经完成的前几个小事务可以留下，后面的部分可以尚未发生。但每一小段引发的分配、位图修改、inode 地址更新和数据写，都作为完整事务处理。因此不会留下“inode 指向空闲块”这样的结构性错误。

教师强调，这不违反这里讨论的 Unix 文件系统要求：目标是写的过程中不要把文件系统结构破坏，而不是保证一个任意大的用户缓冲区必定整体原子落盘。最初“把系统调用变成原子操作”的说法，到这里必须按实际事务边界理解。

> **编者注：** 一兆字节是用来比较数量级的假设，并不是在原版 xv6 上成功写出的文件。未做大文件实验时上限是 268 KiB。按屏幕的 `max` 算式代入参考快照 `MAXOPBLOCKS = 10`、`BSIZE = 1024`，每段至多 `(10 - 1 - 1 - 2) / 2 × 1024 = 3072` 字节。这是每次循环的上限；若还有并发操作，多个这样的操作又可能共用一次提交。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　挑战三：并发操作不能一起挤爆日志

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="课表板书 p.8 · 一次用户写，可能跨过多个提交点"><img src="assets/slides.local/s081-15-p08.webp" width="2000" height="1125" alt="课表板书 p.8：底部箭头把 write 连向多个事务。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">一次用户写，可能跨过多个提交点</h4>
<p>底部箭头把 <code>write</code> 连向多个事务。设前一段已经提交、下一段还没提交就断电，恢复可以只留下前缀；绝不能让某一段的数据块已经被引用，却仍在位图中标为空闲。</p>
</div>
</div>
</div>
</section>

大写分段解决的是单个调用太大。还有相关资源约束：修改块在提交前都被 pin 在缓存中，因此缓存也必须能容纳事务需要固定的工作集。这个问题会在课后问答继续追到缓存耗尽的行为。

接下来考虑两个并发文件系统操作 `T0`、`T1`。它们交错产生块修改，假设直到日志接近尾部，两者都还没结束，各自还要继续登记新块。现在可否把其中一个先提交来腾空间？不能，因为它还没有完成；提交一半的修改正是日志原本要避免的事情。

<section class="lecture-slide rag-ppt" id="s4635" aria-labelledby="s4635-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4635-original" title="课堂板书 77:15 · T0 与 T1 共用同一段空间"><img src="assets/screen.local/s081-15-s4635.webp" width="1373" height="535" alt="课堂板书 77:15：两端的 2 和 32 标的是整段日志的起点和右边界，不是每个调用各有 30 块。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4635" title="从 77:15 打开原片（新标签页，原站可能有声音）" aria-label="从 77:15 打开原片（新标签页，原站可能有声音）"><time>77:15</time></a></div></header>
<div>
<h4 id="s4635-title">T0 与 T1 共用同一段空间</h4>
<p>两端的 2 和 32 标的是整段日志的起点和右边界，不是每个调用各有 30 块。若两者都还没做完，又都需要再加记录，等空间已经用光才阻止新写就太迟了。</p>
</div>
</div>
</div>
</section>

因此，“每个操作单独能放进日志”仍然不够，**所有已经获准执行的并发操作，其合计最坏需求也必须放得下**。不能等实际填满再决定拒绝，因为那时前面的操作可能都无法收尾，既不能提交，也没有空间继续。

教师画出多项操作交织占据同一个日志的情形，引出入口控制。解决问题的位置应在 `begin_op`：新操作还没有修改共享结构时，就要判断是否允许它加入，而不是让它做了一半再失败返回。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　入口预留与组提交

`begin_op` 检查当前已经有多少个未结束的文件系统操作，并按它们可能修改的最大块数预留空间。若再加入一个可能超出容量，新调用就睡眠；已进入的操作继续执行，最终完成并提交，为等待者释放空间。

<section class="lecture-slide rag-ppt" id="s4749" aria-labelledby="s4749-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4749-original" title="课堂板书 79:09 · 限制应该放在进入操作之前"><img src="assets/screen.local/s081-15-s4749.webp" width="1467" height="820" alt="课堂板书 79:09：下方两行先写所有并发操作必须放得下，再推出限制并发调用数。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4749" title="从 79:09 打开原片（新标签页，原站可能有声音）" aria-label="从 79:09 打开原片（新标签页，原站可能有声音）"><time>79:09</time></a></div></header>
<div>
<h4 id="s4749-title">限制应该放在进入操作之前</h4>
<p>下方两行先写所有并发操作必须放得下，再推出限制并发调用数。关键是给每个已经放行的调用保留做完的余地；只看眼下是否还剩一个空槽并不够。</p>
</div>
</div>
</div>
</section>

当一组重叠执行的操作都结束时，xv6 将它们的修改一次性提交，称为 group commit。对磁盘恢复来说，这是一个更大的事务：这些修改共同生效，或者共同不生效。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="课表板书 p.9 · 共用一份日志，右边只画一个提交箭头"><img src="assets/slides.local/s081-15-p09.webp" width="2000" height="1125" alt="课表板书 p.9：图中不同调用的修改交错排列，右侧的 group commit 把它们归到一次提交。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">共用一份日志，右边只画一个提交箭头</h4>
<p>图中不同调用的修改交错排列，右侧的 <code>group commit</code> 把它们归到一次提交。若两个调用还改过同一缓存块，最终块映像里含有双方的修改，更不能随手挑一个操作先写回。</p>
</div>
</div>
</div>
</section>

学生问，组提交是必须的吗？能不能某个系统调用先结束，就单独提交它，其余稍后再提交？教师提醒，不能随意改变操作的可观察先后关系。例如某次读取看到了一个写入，然后产生第二个写入；如果把第二个写入持久化，却把它所依赖的第一个写入丢掉，重启后的状态可能违背程序已经观察到的关系。

教师在此用“日志体现写入次序”解释保持依赖关系的重要性，并指出一起提交是安全而简单的方案。它不表示所有日志系统只能采用 xv6 这种组提交；若想独立提交，就必须更仔细地维护依赖、版本和提交顺序。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　outstanding 如何决定谁负责提交

教师结束上一问题，重新打开之前跳过的 `begin_op`。第一种等待条件是日志正在提交：这时不能让新操作进来改变本轮要安装的数据。第二种是现有使用量加上并发操作的保守预留，会超过日志容量，也需要睡眠。只有通过这两项检查，才将 `log.outstanding` 增加 1，继续执行文件系统操作。

<section class="lecture-slide rag-ppt" id="s4935" aria-labelledby="s4935-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4935-original" title="源码走读 82:15 · 两条等待路径守住不同的条件"><img src="assets/screen.local/s081-15-s4935.webp" width="891" height="471" alt="源码走读 82:15：第一条在 committing 时等本轮结束；第二条把已登记数与 (outstanding + 1) × MAXOPBLOCKS 相加。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4935" title="从 82:15 打开原片（新标签页，原站可能有声音）" aria-label="从 82:15 打开原片（新标签页，原站可能有声音）"><time>82:15</time></a></div></header>
<div>
<h4 id="s4935-title">两条等待路径守住不同的条件</h4>
<p>第一条在 <code>committing</code> 时等本轮结束；第二条把已登记数与 <code>(outstanding + 1) × MAXOPBLOCKS</code> 相加。只有合计不超过检查上限才执行 <code>outstanding += 1</code>，醒来后还要从循环顶部重查。</p>
</div>
</div>
</div>
</section>

再看 `end_op`：先将 `outstanding` 减 1。如果仍有别的操作没结束，当前调用不能提交整个日志；必要时唤醒等待者，让它们重新检查预留条件。如果减到 0，则当前调用是这组操作中最后结束的一个，它负责发起提交。

提交期间设置 `committing`，防止新的 `begin_op` 进入；提交结束后撤销这个状态并唤醒等待者。这样，修改缓存的阶段与从缓存生成已提交日志的阶段不会重叠。短暂的日志状态锁与整个可能等待磁盘的提交过程，也不是同一个持续持有的大锁。

<section class="lecture-slide rag-ppt" id="s4965" aria-labelledby="s4965-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4965-original" title="源码走读 82:45 · 哪一次减一会触发整组提交？"><img src="assets/screen.local/s081-15-s4965.webp" width="760" height="830" alt="源码走读 82:45：光标停在设置 log.committing 的分支。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=4965" title="从 82:45 打开原片（新标签页，原站可能有声音）" aria-label="从 82:45 打开原片（新标签页，原站可能有声音）"><time>82:45</time></a></div></header>
<div>
<h4 id="s4965-title">哪一次减一会触发整组提交？</h4>
<p>光标停在设置 <code>log.committing</code> 的分支。若还有人没结束，<code>else</code> 只是唤醒别人重新检查空间；最后一个退出者才在锁外 <code>commit</code>，然后重新拿锁、撤销标记并唤醒等待者。</p>
</div>
</div>
</div>
</section>

教师总结：即使是这样一个精简日志，也必须协调缓存保留、容量预留和并发结束条件。它很好地解决了多步文件系统操作的崩溃一致性，但正常运行性能仍有明显代价。阅读下一讲 ext3 论文时，应继续追问如何改善这些代价。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="课表板书 p.10 · 正确性已经有了，正常写入要付什么代价？"><img src="assets/slides.local/s081-15-p10.webp" width="2000" height="1125" alt="课表板书 p.10：上面一句回应多步操作，下面的 BUT: performance? 问的是平时运行的代价。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">正确性已经有了，正常写入要付什么代价？</h4>
<p>上面一句回应多步操作，下面的 <code>BUT: performance?</code> 问的是平时运行的代价。回看创建事务：三个不同的原位置，先写三份日志副本，再安装三块，另加两次写头。这就是下一讲要改善的成本。</p>
</div>
</div>
</div>
</section>

## 课后追问：空间不足与提交次序

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　课后问答：缓存真的满了怎么办

教师允许有事的同学离开，继续回答问题。学生指出，代码里 buffer cache 的大小似乎和日志容量相同。如果日志 pin 住了所有 buffer，另一个操作再申请缓存块，会发生什么？

<section class="lecture-slide rag-ppt" id="s5115" aria-labelledby="s5115-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5115-original" title="源码走读 85:15 · 查到的是 NBUF 的定义，还不是容量证明"><img src="assets/screen.local/s081-15-s5115.webp" width="862" height="120" alt="源码走读 85:15：搜索结果在 param.h，NBUF 写成 MAXOPBLOCKS * 3。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=5115" title="从 85:15 打开原片（新标签页，原站可能有声音）" aria-label="从 85:15 打开原片（新标签页，原站可能有声音）"><time>85:15</time></a></div></header>
<div>
<h4 id="s5115-title">查到的是 NBUF 的定义，还不是容量证明</h4>
<p>搜索结果在 <code>param.h</code>，<code>NBUF</code> 写成 <code>MAXOPBLOCKS * 3</code>。这只能说明缓存槽数怎样选，不能证明扣除固定块、正被读写的块之后，提交过程一定还拿得到所需的临时缓冲区。</p>
</div>
</div>
</div>
</section>

教师检查 `bio.c` 和相关大小定义，没有给出一个对所有情况都足够的容量证明。他沿着找不到空闲 buffer 的路径确认：xv6 会 panic。这个行为当然不理想；实现希望所选容量使这种情况不容易发生，而不是提供了优雅的资源不足处理。

<section class="lecture-slide rag-ppt" id="s5145" aria-labelledby="s5145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5145-original" title="源码走读 85:45 · 如果没有一个 refcnt 为零的候选块"><img src="assets/screen.local/s081-15-s5145.webp" width="689" height="358" alt="源码走读 85:45：遍历从 bcache.head.prev 开始，找到可复用槽才会在循环内返回。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=5145" title="从 85:45 打开原片（新标签页，原站可能有声音）" aria-label="从 85:45 打开原片（新标签页，原站可能有声音）"><time>85:45</time></a></div></header>
<div>
<h4 id="s5145-title">如果没有一个 refcnt 为零的候选块</h4>
<p>遍历从 <code>bcache.head.prev</code> 开始，找到可复用槽才会在循环内返回。光标旁的 <code>panic(&quot;bget: no buffers&quot;)</code> 是整圈都找不到时的出口。这里是在看源码，画面没有显示一次实际触发的 panic。</p>
</div>
</div>
</div>
</section>

随后教师反问，为什么不简单返回错误，让调用者一路返回 -1？考虑一个多步文件系统调用已经完成前两个修改，第三步却因为缺少缓存槽位失败。如果直接返回，之前的部分修改怎么办？例如目录块可能已经变了，其他对应结构却还没完成，不能假装整个操作从未开始。

因此，通用的“申请失败就返回”并不足以解决此处问题。这类路径需要回滚已做的内存修改，或者在进入前保证拥有完成所需的资源，或采用其他明确的失败处理设计。xv6 选择简单，当前路径没有实现完整回滚机制。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　回滚代价与操作次序的追问

教师继续解释，要把缓存不足处理为正常系统调用失败，就必须撤销此前属于这个调用的修改；这会很麻烦，因此当前实现没有这样做。学生确认，极端情况下还是会 panic；教师也只是表达希望这种边角情况不要发生，并没有声称缓存容量已经被严格证明永远充足。

随后，之前询问 group commit 的学生试着构造具体例子：一个进程产生 1 到 `n` 的数，另外两个进程分别消费奇数、偶数，把它们写到同一个文件。如果原本最后应出现偶数，却允许较早的那次写更晚提交，是否可能最终留下倒数第二个奇数？

教师没有立即认定这个例子在所有细节上成立，而是说需要再仔细想，但它确实抓住了“重排操作会造成异常可观察结果”的方向。他指出，讲义中有一个 shell 命令的例子，强调的核心是事务之间需要维持应有的次序。

这和“所有系统都必须组提交”不是同一命题。真正危险的是：较晚的操作先完成，就为了腾空间把它先提交，而更早且相关的操作尚未结束。xv6 的组提交避免了这种随意挑选提交对象的诱惑，但更一般的设计还需要独立分析依赖关系。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–90:30　原片截断在讲义定位问题上

教师补完上一回答：不能因为较晚的事务已经完成，就先提交它来释放空间，而把更早尚未完成的事务留在后面。学生表示理解，接着问讲义里例子在哪里。

教师说是一个 shell 命令，用来说明顺序很重要；它没有直接绑定到 group commit 这个词，而是在解释为什么不能任意改变文件系统操作的持久化次序。学生随后确认是否指文本讲义，原片在这个追问尚未完整结束时终止，没有录到后续回答。

<section class="lecture-slide rag-ppt" id="s5429" aria-labelledby="s5429-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5429-original" title="课堂板书 90:29 · 追问停在这张并发图上"><img src="assets/screen.local/s081-15-s5429.webp" width="1674" height="817" alt="课堂板书 90:29：最后一秒仍是 group commit 与并发操作共用的日志，没有切到文字讲义，也没有显示学生举例的运行结果。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/7Hk2dIorDkk?t=5429" title="从 90:29 打开原片（新标签页，原站可能有声音）" aria-label="从 90:29 打开原片（新标签页，原站可能有声音）"><time>90:29</time></a></div></header>
<div>
<h4 id="s5429-title">追问停在这张并发图上</h4>
<p>最后一秒仍是 <code>group commit</code> 与并发操作共用的日志，没有切到文字讲义，也没有显示学生举例的运行结果。箭头说明这组一起提交，不能据此补出讲者对最后一个定位问题的回答。</p>
</div>
</div>
</div>
</section>

> 编者补充：已核对的 `l-crash.txt` 在“no order anomalies”下给出 `echo 99 > result ; echo done > status`。它说明不能只留下“完成”标志却丢失相应结果。命令未在片尾被完整念出，这里只是帮助定位教师提到的文本，不补造未录到的对话。

## 来源、核对方式与覆盖边界

- 主讲 Frans Kaashoek；David Morejon 频道，*6.S081 Fall 2020 Lecture 15: Crash Recovery*，2020-10-28 上传，90:30。片尾仍是并发提交板书，最后的提问在字幕和录像时长边界中均不完整。
- 全部2345条原语言英文 ASR 已读；不存在人工字幕。原始第一条从00:00.240开始，最后一条原始结束时间为90:31.600，超过视频时长1.600秒，阅读窗口封顶90:30。开头0.240秒无字幕；70:17.840–70:29.920、77:40.560–77:54.880还有两段超过10秒的字幕空隙，未凭字幕推断有无讲话或补造内容。片尾学生问题未完；未逐句听音。
- 官方课堂提纲：[l-crash.txt](https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.txt)，文本标题仍写“2019 Lecture 13”，这里只把它作为2020课表所链接的辅助提纲，不据此改讲次；[l-crash.pdf](https://pdos.csail.mit.edu/6.S081/2020/lec/l-crash.pdf) 的 10 页板书按物理页转正展示。提纲的终端例子用 `echo a > x`，这里的实拍则是 `echo hi > x`，不以提纲示例替换终端输入。
- 源码辅助校对使用2020参考提交 `e23d53f27f6e187732a92a2b4705639d1c260f05` 的 `kernel/log.c`、`bio.c`、`file.c`、`fs.c`、`sysfile.c`、`param.h`、`user/echo.c`。它不是录课工作树，也不是 fs 实验分支；已发现的安装函数签名差异见51:00–54:00。
- 本文保留讲授的推导、示例和实质问答，以自主中文组织表达；不提供英文字幕全文的网页再版，课程网站材料的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 许可不延及外链录像。源文件、获取记录及逐段证据见本讲 `sources/manifest.json`、`sources/coverage.json`。
- 提炼和自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec15?v=notes)；教材日志三节全文中译见[课程资料](#/c/mit-6.s081-2020/lec/lec15?v=materials)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 15 讲实录](https://youtu.be/7Hk2dIorDkk)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
