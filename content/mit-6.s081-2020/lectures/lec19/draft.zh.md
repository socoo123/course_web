---
source: MIT 6.S081 Fall 2020 Lecture 19；英文原语言自动字幕，2,642 条
video: Robert Morris · Virtual Machines · 97:28
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 33 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 19 讲 · 虚拟机：从陷入模拟到 Dune

客体内核说“我要换页表”，谁允许它这么做？先跟着 Robert Morris 在 RISC-V 上用软件模拟这次操作，再看 Intel VT-x 和 EPT 怎样拆开两层权限。最后，Dune 把这套硬件交给一个 Linux 进程，用它隔离插件、追踪垃圾回收期间的写入。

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

## 让两套操作系统共享机器，又互不越界

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　让操作系统运行在一台“模拟出来的计算机”上

Robert 将本讲分为三个部分：先用熟悉的 RISC-V 说明如何构造 trap-and-emulate（陷入并模拟）虚拟机，再介绍处理器后来加入的虚拟化支持，最后讨论 Dune 如何把这些硬件用在普通进程上。

虚拟机首先是一种足够逼真的计算机模拟，逼真到能运行操作系统。课程使用的 QEMU 可以作为直观例子，但这里接下来要讨论的实现策略，不应与 QEMU 的所有执行方式画等号。

板书从最底层的硬件画起：其上是虚拟机监控器 VMM，再往上是一个或多个 guest。某个 guest 可以运行 Linux 内核，内核上有 vi 和 C 编译器；另一个 guest 可以运行 Windows 及其应用。真正控制底层机器的一侧叫 host，运行被虚拟化操作系统的一侧叫 guest。

<section class="lecture-slide rag-ppt" id="s0167" aria-labelledby="s0167-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0167-original" title="手写板书 02:47 · 两个客体，谁真正掌管机器？"><img src="assets/screen.local/s081-19-s0167.webp" width="1321" height="852" alt="手写板书 02:47：左右两列各有自己的内核，左列 Linux 上方还有 vi 和 cc。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=167" title="从 02:47 打开原片（新标签页，原站可能有声音）" aria-label="从 02:47 打开原片（新标签页，原站可能有声音）"><time>02:47</time></a></div></header>
<div>
<h4 id="s0167-title">两个客体，谁真正掌管机器？</h4>
<p>左右两列各有自己的内核，左列 Linux 上方还有 <code>vi</code> 和 <code>cc</code>。两列共用底下的 <code>HOST / VMM</code>，所以 Windows 不是 Linux 上的一个应用；它们是同一台物理机上的两个客体。</p>
</div>
</div>
</div>
</section>

这比“用户程序在内核上运行”的旧图多了一层。VMM 的职责不是替应用实现文件接口，而是向整个操作系统提供机器环境。因此后面说到权限时，要同时问清楚：是在 host 还是 guest 中？是在 guest 内核还是 guest 用户程序中？

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　guest 的两种权限，以及为什么需要多台虚拟机

guest supervisor mode 是 guest 内核以为自己所在的内核态，guest user mode 则是其应用所在的用户态。经典目标是让未经修改的 Linux 或 Windows 直接启动，甚至不知道自己被放进了虚拟机。VMM 因而必须把两种模式的差别也模拟出来，而不是只让程序的算术运算得到正确答案。

<section class="lecture-slide rag-ppt" id="s0234" aria-labelledby="s0234-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0234-original" title="手写板书 03:54 · 两个 guest 标签回答的是不同问题"><img src="assets/screen.local/s081-19-s0234.webp" width="1315" height="837" alt="手写板书 03:54：先看左边的大括号，把两个客体和下面的宿主分开。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=234" title="从 03:54 打开原片（新标签页，原站可能有声音）" aria-label="从 03:54 打开原片（新标签页，原站可能有声音）"><time>03:54</time></a></div></header>
<div>
<h4 id="s0234-title">两个 guest 标签回答的是不同问题</h4>
<p>先看左边的大括号，把两个客体和下面的宿主分开。再看右边的 <code>GUEST USER</code> 与 <code>GUEST SUPERVISOR</code>：每个客体内部还要把应用和内核分开。给客体内核高级权限，不等于让它拥有宿主。</p>
</div>
</div>
</div>
</section>

为什么在一台机器上放几个操作系统？企业可能需要名称服务、安全服务等很多服务器，每个负载都很轻。为每个服务购买一台物理机器，会让大量资源闲置；把它们放在同一台硬件上的不同虚拟机中，可以提高利用率。

云计算进一步利用这种间接层。以课堂提到的 AWS 为例，提供者可以把“租给用户的机器”与具体物理服务器分开，根据负载决定放在哪里、是否把更多客户装进同一台服务器。实现方式就是把现有内核整体往上移，在它们下面加入一个新的资源管理层。

课程自己的内核开发也受益：大家能在自己的环境里启动 xv6，而不必每次操作专用裸机。虚拟环境也让调试支持更容易安排，下一段继续说明这一点。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　调试、检查点与迁移：新的一层带来新能力

在 QEMU 中运行 xv6，提供 GDB 调试入口比直接对真实机器做同样的事方便。VMM 知道 guest 的执行状态，因此还能把整个运行中的操作系统及其进程保存成检查点，之后从那个状态恢复。这可用于调试、可靠性，也可以复制同一机器映像，启动多个副本。

<section class="lecture-slide rag-ppt" id="s0408" aria-labelledby="s0408-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0408-original" title="手写板书 06:48 · 做检查点时，框里连内核也得保存"><img src="assets/screen.local/s081-19-s0408.webp" width="495" height="492" alt="手写板书 06:48：加粗的轮廓从 vi、cc 一直包到 GUEST LINUX。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=408" title="从 06:48 打开原片（新标签页，原站可能有声音）" aria-label="从 06:48 打开原片（新标签页，原站可能有声音）"><time>06:48</time></a></div></header>
<div>
<h4 id="s0408-title">做检查点时，框里连内核也得保存</h4>
<p>加粗的轮廓从 <code>vi</code>、<code>cc</code> 一直包到 <code>GUEST LINUX</code>。若只记应用的寄存器，就丢了它打开的文件、页表和调度状态。VMM 所见的机器状态使得保存这整个客体成为可能。</p>
</div>
</div>
</div>
</section>

另一个技巧是迁移：某台物理服务器要关闭或替换时，把正在运行的虚拟机搬到另一台机器。guest 使用的是虚拟硬件环境，所以这个间接层提供了移动运行状态的空间，而不必让应用重新认识一套底层设备。

虚拟机不是最近才出现的概念，讲者把其历史追溯到 1960 年代。它今天的重要性还在于，它改变了操作系统设计的讨论对象：内存分配、调度、保护这些熟悉的问题仍然存在，但管理对象从进程变成了整台虚拟机器。

随着虚拟机普及，相当一部分系统研发活动也向 VMM 这一层移动。研究它不仅是学习一种部署工具，也是换个视角重新看传统内核的职责。接下来进入 RISC-V 上的软件虚拟化设计。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　两项目标：足够兼容，不能逃逸

假设要构造能运行 xv6 的 RISC-V 虚拟机。第一项目标是兼容：guest 在真实硬件上依赖的行为，在虚拟机上也应成立。理想情况下，不仅熟悉的操作系统能运行，连 VMM 作者没有见过的操作系统也能运行，所以不能只为某段已知内核代码写特例。

第二项目标是隔离。云客户提供的不一定是普通 Linux，也可能是故意试图越界的修改版内核。VMM 不能因为 guest 自称“我现在是内核”就让它读别人的内存、控制任意磁盘或网卡。guest 只能使用分配给它的资源。

<section class="lecture-slide rag-ppt" id="s0668" aria-labelledby="s0668-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0668-original" title="手写板书 11:08 · 隔离必须能约束客体内核"><img src="assets/screen.local/s081-19-s0668.webp" width="1334" height="852" alt="手写板书 11:08：看加粗外框的下沿，左边的 Linux 也在框内。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=668" title="从 11:08 打开原片（新标签页，原站可能有声音）" aria-label="从 11:08 打开原片（新标签页，原站可能有声音）"><time>11:08</time></a></div></header>
<div>
<h4 id="s0668-title">隔离必须能约束客体内核</h4>
<p>看加粗外框的下沿，左边的 Linux 也在框内。对 VMM 来说，需要被约束的不只是里面的应用，还包括可能不合作的内核；否则它只要改变自己的映射，就能碰到右边客体的内存。</p>
</div>
</div>
</div>
</section>

Robert 用普通 Unix 进程作对比：按权限规则，进程之间往往可以通过文件、管道或信号交互；而虚拟机通常把各 guest 放进更分离的系统环境。这里谈的是设计上的隔离目标，而不是证明所有现实 VMM 都不存在漏洞。

这一点解释了为什么“把内核当作一段普通代码启动”还不够。即使它功能上可以跑，只要它能任意控制真实机器上的页表，就失去了虚拟化最重要的边界。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　完全模拟很直观，但逐条解释太贵

现实实现会对“guest 完全不知道自己被虚拟化”作折中。Linux 和常见 VMM 会协同演进，在受控接口上让 guest 主动配合，以提高设备访问效率。保留隔离并不要求对每一个接口都坚持模仿旧硬件。

最容易想象的实现，是写一个解释器：读入 xv6 的机器指令，逐条判断是 load、move 还是其他操作；用软件变量保存 32 个通用寄存器、控制寄存器及其他机器状态，再按照指令语义修改这些变量。这样在概念上能实现完整机器，难点主要是把所有细节做对。

性能问题也很直观。一条 guest 指令可能需要解释器执行几十条 host 指令才能完成，guest 的执行速度因而只是真实硬件的一小部分。对于云计算这样重视资源利用率的环境，这种纯解释路径通常不合适。

这一段不是说任何软件模拟器都只能逐条解释；讲者是在拿最简单的方案作基线，引出下一个问题：能否让大多数 guest 指令直接在真实 CPU 上运行，只对危险操作作特殊处理？

## 让普通指令直接运行，截获特权操作

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　直接执行与权限之间的矛盾

如果真实处理器和 guest 使用相同指令集，就可以把 guest 内核的指令装进内存，然后跳到入口，让 CPU 真正执行它们。普通计算因此可以很快，但内核迟早会执行特权指令，例如向 RISC-V 的 `satp` 写入页表根。

若把 guest 放在真实用户态，写 `satp` 会成为非法操作；若直接把它放到真实 supervisor mode，它就可能配置自己的页表，访问不属于它的物理内存。前者不能原样工作，后者不安全。

陷入模拟采用的基本策略是：**guest 内核也在真实用户态执行。** VMM 为它安排好初始内存环境，再通过自己的返回指令进入 guest。加法、普通函数调用和合法内存访问都可以直接运行；碰到不允许在用户态执行的特权操作，硬件自动把控制权交回 VMM。

<section class="lecture-slide rag-ppt" id="s1068" aria-labelledby="s1068-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1068-original" title="手写板书 17:48 · 把 guest 内核放到哪种真实权限下？"><img src="assets/screen.local/s081-19-s1068.webp" width="1242" height="226" alt="手写板书 17:48：纸上写 GUEST KERNEL IN USER MODE。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1068" title="从 17:48 打开原片（新标签页，原站可能有声音）" aria-label="从 17:48 打开原片（新标签页，原站可能有声音）"><time>17:48</time></a></div></header>
<div>
<h4 id="s1068-title">把 guest 内核放到哪种真实权限下？</h4>
<p>纸上写 <code>GUEST KERNEL IN USER MODE</code>。前两个词说的是这段代码在客体中担当的角色，最后两个词说的是真实 CPU 直接执行它时的权限。这个安排针对接下来的软件方案。</p>
</div>
</div>
</div>
</section>

因此，guest 尝试写页表根并不意味着真的写成了。VMM 有机会在操作生效前查看导致异常的指令，并决定怎样模拟它应有的效果。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　谁安装 trap handler？VMM 本身必须有权限

guest 执行到写 `satp` 的指令时，处理器因权限不够而陷入。VMM 的处理程序能检查指令，知道 guest 原本想做什么；关键在于真实页表根还没有被 guest 任意改变。

<section class="lecture-slide rag-ppt" id="s1158" aria-labelledby="s1158-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1158-original" title="手写板书 19:18 · 一条特权指令让控制流绕到下面"><img src="assets/screen.local/s081-19-s1158.webp" width="687" height="826" alt="手写板书 19:18：沿小框左侧的弧线，从 GUEST O/S 穿过横线到 VMM，再沿另一边回去。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1158" title="从 19:18 打开原片（新标签页，原站可能有声音）" aria-label="从 19:18 打开原片（新标签页，原站可能有声音）"><time>19:18</time></a></div></header>
<div>
<h4 id="s1158-title">一条特权指令让控制流绕到下面</h4>
<p>沿小框左侧的弧线，从 <code>GUEST O/S</code> 穿过横线到 <code>VMM</code>，再沿另一边回去。上面的内核尝试写 <code>satp</code> 时并没有先改成真实页表根；正因为硬件先拦下操作，下面的代码才有机会检查。</p>
</div>
</div>
</div>
</section>

**学生提问：** 安装异常处理入口本来就是特权操作，VMM 如果也是 host 上的用户程序，怎么截获这些异常？

**讲者澄清：** 当前示意图假定 VMM 就是在真实 supervisor mode 运行的内核：机器启动的是 VMM，它能设置真实 `stvec` 等控制寄存器。有些系统正是如此实现。

另一类实现先启动 Linux，再把需要权限的 VMM 部分放进 Linux 内核，可能作为可加载内核模块运行。Dune 就属于这种组织方式。这里不能把“界面上像一个应用程序”与“实现虚拟化所需的全部代码都在用户态”混为一谈。

<section class="lecture-slide rag-ppt" id="s1254" aria-labelledby="s1254-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1254-original" title="课堂答疑 20:54 · 宿主也是 Linux 时，陷入入口归谁管？"><img src="assets/screen.local/s081-19-s1254.webp" width="1110" height="824" alt="课堂答疑 20:54：横线下添了括号里的 LINUX，旁边单独框出 VMM。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1254" title="从 20:54 打开原片（新标签页，原站可能有声音）" aria-label="从 20:54 打开原片（新标签页，原站可能有声音）"><time>20:54</time></a></div></header>
<div>
<h4 id="s1254-title">宿主也是 Linux 时，陷入入口归谁管？</h4>
<p>横线下添了括号里的 <code>LINUX</code>，旁边单独框出 <code>VMM</code>。这次 Linux 是宿主内核，所需特权可以由其中的模块使用；上面被虚拟化的 <code>GUEST O/S</code> 仍然不能安装宿主的异常入口。</p>
</div>
</div>
</div>
</section>

本段的信任关系是：VMM 是我们信任、允许控制真实硬件的软件；guest 是被限制的一侧。即便 guest 认为自己处于 supervisor mode，它也没有因此取得 host 的 supervisor 权限。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　为 guest 保存一份虚拟控制寄存器

在这套 RISC-V 设计中，关键是 supervisor 专用指令在真实用户态执行会产生陷入。guest 读取 `scause`、修改 `stvec` 等动作因此都会被 VMM 看见。页表项本身是内存，不能单凭这条规则解决，稍后单独讨论。

VMM 为每个 guest 建立一份虚拟状态表。例如所谓 guest 的 `stvec`、`sepc`，可以只是 VMM 内存中的变量。guest 写这些寄存器时，VMM 更新变量；guest 读取时，VMM 返回变量的值，而不是让它直接观察 host 当前的真实控制寄存器。

<section class="lecture-slide rag-ppt" id="s1398" aria-labelledby="s1398-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1398-original" title="手写板书 23:18 · 把 stvec 和 sepc 变成软件里的两项"><img src="assets/screen.local/s081-19-s1398.webp" width="1087" height="588" alt="手写板书 23:18：VIRTUAL STATE 写在横线之下，下面是客体眼中的异常入口 stvec 和返回位置 sepc。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1398" title="从 23:18 打开原片（新标签页，原站可能有声音）" aria-label="从 23:18 打开原片（新标签页，原站可能有声音）"><time>23:18</time></a></div></header>
<div>
<h4 id="s1398-title">把 stvec 和 sepc 变成软件里的两项</h4>
<p><code>VIRTUAL STATE</code> 写在横线之下，下面是客体眼中的异常入口 <code>stvec</code> 和返回位置 <code>sepc</code>。软件模拟时，这些值保存在 VMM 管理的内存里；真实 CPU 的同名寄存器还要为宿主处理异常。</p>
</div>
</div>
</div>
</section>

讲者开始推演一个读取特权寄存器的例子：guest 想把 `sepc` 读入普通寄存器 `a0`。这条指令会先陷入 VMM，VMM 解码出它要读的寄存器，再取出为该 guest 保存的虚拟 `sepc`。

讲者一时没有想起指令名，用了口头的“supervisor read”说明其效果。纸上实际写的是 `sread a0, sepc`。对应的 RISC-V 写法是 `csrr a0, sepc`；这是术语校订，不是课堂已运行的命令演示。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　模拟读取，以及区分不同 guest 的状态

继续上一个例子：进入 VMM 后，入口代码会在 trapframe 中保存 guest 的通用寄存器。VMM 不必立即对真实 `a0` 做最终修改，可以直接把虚拟 `sepc` 填进 trapframe 的 `a0` 槽位。随后恢复通用寄存器，并让 guest 从被模拟指令之后继续执行。guest 看到的就是“读取成功，a0 得到 sepc 的值”。

<section class="lecture-slide rag-ppt" id="s1440" aria-labelledby="s1440-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1440-original" title="手写板书 24:00 · 板书里的 sread 应当怎样读？"><img src="assets/screen.local/s081-19-s1440.webp" width="1298" height="992" alt="手写板书 24:00：中间写的 sread a0, sepc 是讲者临时起的示意名。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）" aria-label="从 24:00 打开原片（新标签页，原站可能有声音）"><time>24:00</time></a></div></header>
<div>
<h4 id="s1440-title">板书里的 sread 应当怎样读？</h4>
<p>中间写的 <code>sread a0, sepc</code> 是讲者临时起的示意名。按 RISC-V 汇编写作 <code>csrr a0, sepc</code>：目的寄存器在前，被读的 CSR 在后。对应的值来自下方客体的 <code>sepc</code>，不是宿主这次陷入的返回地址。</p>
</div>
</div>
</div>
</section>

这里必须前进的是那条被模拟的读取指令的 PC，而不是反复返回到同一条指令。若实现遗漏这一点，就会不断重入同一个 trap。真实返回由 VMM 的 `sret` 完成，但 guest 感受到的是它自己的读取指令已经执行。

<section class="lecture-slide rag-ppt" id="s1519" aria-labelledby="s1519-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1519-original" title="手写板书 25:19 · 下划线标出要改的寄存器"><img src="assets/screen.local/s081-19-s1519.webp" width="1302" height="997" alt="手写板书 25:19：把上面的 a0 和下方圈出的 sepc 连起来。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1519" title="从 25:19 打开原片（新标签页，原站可能有声音）" aria-label="从 25:19 打开原片（新标签页，原站可能有声音）"><time>25:19</time></a></div></header>
<div>
<h4 id="s1519-title">下划线标出要改的寄存器</h4>
<p>把上面的 <code>a0</code> 和下方圈出的 <code>sepc</code> 连起来。VMM 把后者的值放进保存现场的 <code>a0</code> 槽，恢复时才回到真实寄存器。还要把恢复执行的位置移到下一条指令，否则又会读一次。</p>
</div>
</div>
</div>
</section>

**学生问如何区分多个 guest。** Robert 类比 xv6 的当前进程：VMM 给每个 guest 保存独立状态，并在每个核上记录当前运行的是哪一个 guest；处理陷入时查相应的状态结构。下文提到的虚拟 hart 也要区分，同一 guest 内不同虚拟核的 `sepc` 等寄存器不能共用一份。

<section class="lecture-slide rag-ppt" id="s1571" aria-labelledby="s1571-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1571-original" title="课堂答疑 26:11 · 两份 sepc 为什么不会串起来？"><img src="assets/screen.local/s081-19-s1571.webp" width="1093" height="408" alt="课堂答疑 26:11：监控器里并排画了两份状态，右边也有 sepc。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1571" title="从 26:11 打开原片（新标签页，原站可能有声音）" aria-label="从 26:11 打开原片（新标签页，原站可能有声音）"><time>26:11</time></a></div></header>
<div>
<h4 id="s1571-title">两份 sepc 为什么不会串起来？</h4>
<p>监控器里并排画了两份状态，右边也有 <code>sepc</code>。同一个物理核可以轮流运行两个 guest；陷入后要先找到当前 guest 的那一份，不能把“当前核上次保存的值”直接交出去。</p>
</div>
</div>
</div>
</section>

**学生再问能否给一个 guest 多个核。** 成熟 VMM 可以。另一个问题则追问：既然部分计算使用真实寄存器，为什么 `sepc` 等寄存器必须另设虚拟副本？这就要区分真实陷入的原因和 guest 应当看到的原因。

## 两套异常原因、两种权限和两次返回

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　真实 scause 与 guest scause 为什么不能共用

假设 guest 用户程序刚发起系统调用，guest 内核进入了它自己的处理逻辑。它读取 `scause` 时，希望看到的是“用户程序系统调用”。然而这次读取本身是在真实用户态执行的特权指令，于是 host 的真实 `scause` 表示的却是“非法指令／权限异常”。两者描述的是不同层的事件。

如果直接把真实 `scause` 交给 guest，它的异常处理代码就会误判。VMM 自己需要真实寄存器来处理真实陷入，同时必须维护另一组值，表现出 guest 机器应该经历的状态变化。这正是 trap-and-emulate 中“emulate”的含义。

<section class="lecture-slide rag-ppt" id="s1680" aria-labelledby="s1680-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1680-original" title="手写板书 28:00 · 第二次陷入不是第一次陷入的原因"><img src="assets/screen.local/s081-19-s1680.webp" width="1297" height="975" alt="手写板书 28:00：上方示例已从读 sepc 改成读 scause。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1680" title="从 28:00 打开原片（新标签页，原站可能有声音）" aria-label="从 28:00 打开原片（新标签页，原站可能有声音）"><time>28:00</time></a></div></header>
<div>
<h4 id="s1680-title">第二次陷入不是第一次陷入的原因</h4>
<p>上方示例已从读 <code>sepc</code> 改成读 <code>scause</code>。左上小框内是应用发起的系统调用，外侧弧线是读特权寄存器又引起的真实异常。客体内核要看前一个原因，VMM 得先处理后一个。</p>
</div>
</div>
</div>
</section>

这种方案可以主要靠软件实现，甚至可以设想修改 xv6，让它在 supervisor mode 充当 VMM，再运行另一个 xv6 guest。需要保存的不只是一组以 `s` 开头的寄存器，还包括**虚拟权限模式**。

为什么模式也要记？guest 内核读取特权寄存器可以被模拟成功，guest 用户程序做同样的事却应当被判为非法。它们在 host 看来都是真实用户态，所以 VMM 必须查询虚拟模式，才能决定是完成操作，还是向 guest 内核呈现一个权限异常。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　虚拟模式、hart，以及“普通指令还会不会执行”

guest 内核通过 `sret` 返回用户程序时，这条特权指令会让 VMM 得到控制权，因而 VMM 知道应该改变虚拟模式。除了模式，VMM 还要知道自己正在模拟哪一个 hart，即 guest 所见的执行核身份。

<section class="lecture-slide rag-ppt" id="s1848" aria-labelledby="s1848-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1848-original" title="手写板书 30:48 · 状态表末尾还有 mode 和 hartid"><img src="assets/screen.local/s081-19-s1848.webp" width="1063" height="471" alt="手写板书 30:48：在 sepc 下找新添的两项。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1848" title="从 30:48 打开原片（新标签页，原站可能有声音）" aria-label="从 30:48 打开原片（新标签页，原站可能有声音）"><time>30:48</time></a></div></header>
<div>
<h4 id="s1848-title">状态表末尾还有 mode 和 hartid</h4>
<p>在 <code>sepc</code> 下找新添的两项。<code>mode</code> 决定这次读取在客体看来是否合法，<code>hartid</code> 标记正在模拟哪条硬件执行线。一个 guest 有多个虚拟核时，不能把所有核的寄存器混成一套。</p>
</div>
</div>
</div>
</section>

RISC-V 的设计使这种方案相对清晰：如果敏感操作在低权限下能悄悄执行出不同结果而不触发异常，VMM 就难以介入。讲者强调不同处理器在这方面的友好程度不同，后面会提到传统 x86 的困难。

**学生问：** guest 内核中真的会执行东西，还是每一步都陷入 VMM？

**回答：** 普通指令直接执行。例如把两个寄存器相加、做一次普通函数调用，都不需要 VMM 逐条模拟。陷入只发生在需要特殊处理的事件上。

<section class="lecture-slide rag-ppt" id="s1942" aria-labelledby="s1942-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1942-original" title="课堂答疑 32:22 · 两条指令都写 a0，只有一条需要模拟"><img src="assets/screen.local/s081-19-s1942.webp" width="781" height="382" alt="课堂答疑 32:22：上行读取 scause，下行 add a0, a1, a2 只用普通寄存器。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1942" title="从 32:22 打开原片（新标签页，原站可能有声音）" aria-label="从 32:22 打开原片（新标签页，原站可能有声音）"><time>32:22</time></a></div></header>
<div>
<h4 id="s1942-title">两条指令都写 a0，只有一条需要模拟</h4>
<p>上行读取 <code>scause</code>，下行 <code>add a0, a1, a2</code> 只用普通寄存器。是否陷入取决于操作本身和权限，与目的寄存器是否同为 <code>a0</code> 无关。</p>
</div>
</div>
</div>
</section>

**学生进一步确认 guest 是否还有用户态和内核态。** 从未经修改的 xv6/Linux 的角度，两种模式都存在；它可以执行特权操作，也知道 `sret` 后应进入用户环境。VMM 必须让这些操作呈现正确效果，虽然在当前软件方案中，这两个 guest 模式在真实机器上都以用户态运行。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　逐步推演 sret 与 ecall

先看 guest 内核执行 `sret`。真实 CPU 将它视作用户态执行特权指令，进入 VMM。VMM 把虚拟模式改成 user；准备离开 VMM 时，把真实 `sepc` 设置为虚拟 `sepc` 中保存的目标，然后执行自己的 `sret`，到达 guest 内核希望恢复的用户程序位置。为了兑现 guest 用户态的内存权限，还需要切换相应的页表视图。

<section class="lecture-slide rag-ppt" id="s2055" aria-labelledby="s2055-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2055-original" title="手写板书 34:15 · 模拟 sret 时，哪一个地址用来返回？"><img src="assets/screen.local/s081-19-s2055.webp" width="1313" height="1044" alt="手写板书 34:15：笔尖在 VIRTUAL STATE 的 sepc 附近。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2055" title="从 34:15 打开原片（新标签页，原站可能有声音）" aria-label="从 34:15 打开原片（新标签页，原站可能有声音）"><time>34:15</time></a></div></header>
<div>
<h4 id="s2055-title">模拟 sret 时，哪一个地址用来返回？</h4>
<p>笔尖在 <code>VIRTUAL STATE</code> 的 <code>sepc</code> 附近。客体要回到上方用户程序的某个位置；VMM 取这个虚拟值作为自己真正返回时的目标，不能把刚才引发异常的客体 <code>sret</code> 再执行一遍。</p>
</div>
</div>
</div>
</section>

再看反方向：guest 用户程序执行 `ecall`。这同样先进入 VMM，而不是直接进入 guest 内核。VMM 查看虚拟模式和导致陷入的指令，模拟一次 guest 的系统调用异常：把 guest 的调用位置记到虚拟 `sepc`，把虚拟模式改成 supervisor，把虚拟 `scause` 设为系统调用。

最后，VMM 令自己的真实返回 PC 指向 guest 虚拟 `stvec` 所指定的入口，再通过真实 `sret` 回到 guest 世界。接下来执行的是 guest 的 trap handler，或它的 trampoline。guest 内核因此开始正常处理系统调用。

注意这里的两种“返回”：VMM 从真实 trap 返回，可能恰恰是在**进入** guest 的 trap handler。若只用一个“内核／用户”的二分法理解，会把这两层控制流混在一起。

<section class="lecture-slide rag-ppt" id="s2158" aria-labelledby="s2158-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2158-original" title="手写板书 35:58 · 从 VMM 返回，也可能是进入客体内核"><img src="assets/screen.local/s081-19-s2158.webp" width="1313" height="1031" alt="手写板书 35:58：小框内上半部是应用，下半部是 GUEST O/S。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2158" title="从 35:58 打开原片（新标签页，原站可能有声音）" aria-label="从 35:58 打开原片（新标签页，原站可能有声音）"><time>35:58</time></a></div></header>
<div>
<h4 id="s2158-title">从 VMM 返回，也可能是进入客体内核</h4>
<p>小框内上半部是应用，下半部是 <code>GUEST O/S</code>。应用的 <code>ecall</code> 经过下方 VMM 后，下一站是客体 <code>stvec</code> 指定的入口；客体的 <code>sepc</code> 则要记住发出调用的位置。这次不能照搬前面模拟 CSR 读取时的“跳到下一条”。</p>
</div>
</div>
</div>
</section>

## 从客体页表合成真实硬件要用的影子表

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　guest 页表里的物理地址不是真实物理地址

CPU 控制状态之外，还剩两块关键内容：页表和设备。guest 会写 `satp`，VMM 虽然能截获这件事，却不能简单照抄到真实 `satp`。那样仍会允许 guest 通过自己构造的页表接触任意内存。

另一方面，VMM 必须尊重 guest 要求的映射效果。guest 程序的取指、load 和 store，都应落到它的操作系统安排的数据上。因此需要区分 guest virtual address（GVA）、guest physical address（GPA）和 host physical address（HPA）。

guest 自己的页表描述 GVA→GPA。VMM 可能给 guest 看起来连续的一段物理内存，但真实 backing pages 可以散布在 host RAM 中。guest 所见的“物理地址”只是这个虚拟机器内部的地址，并不直接等于真实机器地址。

<section class="lecture-slide rag-ppt" id="s2328" aria-labelledby="s2328-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2328-original" title="手写板书 38:48 · 先问“物理”是相对于谁"><img src="assets/screen.local/s081-19-s2328.webp" width="952" height="301" alt="手写板书 38:48：第一行只有 gva → gpa。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2328" title="从 38:48 打开原片（新标签页，原站可能有声音）" aria-label="从 38:48 打开原片（新标签页，原站可能有声音）"><time>38:48</time></a></div></header>
<div>
<h4 id="s2328-title">先问“物理”是相对于谁</h4>
<p>第一行只有 <code>gva → gpa</code>。客体页表的输出仍带一个 g：它是客体认为的物理地址。宿主并未承诺把这个数字原封不动地送往内存总线。</p>
</div>
</div>
</div>
</section>

课堂用几十 GB 的分配规模作示意，口述中容量单位有来回变化；推导并不依赖具体容量。关键是：VMM 另外知道每个 GPA 对应的真实 HPA，而且只能把分给该 guest 的页放入这张对应表。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　把两层映射合成为 shadow page table

VMM 为 guest 维护 GPA→HPA 的映射。当 guest 请求把某个页表装进 `satp`，VMM 读取其页表项：先取得某个 GVA 对应的 GPA，再查出 GPA 实际对应的 HPA，最后把 GVA→HPA 的结果写入一张新的 **shadow page table（影子页表）**。

<section class="lecture-slide rag-ppt" id="s2395" aria-labelledby="s2395-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2395-original" title="手写板书 39:55 · 第二行把同一个 gpa 接起来"><img src="assets/screen.local/s081-19-s2395.webp" width="902" height="612" alt="手写板书 39:55：上行 gva → gpa 的终点，正好是 VMM MAP 下那行的起点。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2395" title="从 39:55 打开原片（新标签页，原站可能有声音）" aria-label="从 39:55 打开原片（新标签页，原站可能有声音）"><time>39:55</time></a></div></header>
<div>
<h4 id="s2395-title">第二行把同一个 gpa 接起来</h4>
<p>上行 <code>gva → gpa</code> 的终点，正好是 <code>VMM MAP</code> 下那行的起点。前者由客体安排，后者记录宿主实际为它分配的物理页；相邻的两个 GPA 未必要落在相邻的 HPA 上。</p>
</div>
</div>
</div>
</section>

真正装进硬件 `satp` 的是影子页表，而不是 guest 提供的那张表。于是 CPU 在直接执行 guest 普通访存时，只需要用真实硬件理解的一套映射，不需要每次 load 都先陷入软件。

<section class="lecture-slide rag-ppt" id="s2460" aria-labelledby="s2460-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2460-original" title="手写板书 41:00 · 把两次查表的结果写进第三张表"><img src="assets/screen.local/s081-19-s2460.webp" width="1321" height="805" alt="手写板书 41:00：从上到下读三行：客体提供 GVA → GPA，监控器提供 GPA → HPA，下方 shadow 表直接记录 GVA → HPA。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2460" title="从 41:00 打开原片（新标签页，原站可能有声音）" aria-label="从 41:00 打开原片（新标签页，原站可能有声音）"><time>41:00</time></a></div></header>
<div>
<h4 id="s2460-title">把两次查表的结果写进第三张表</h4>
<p>从上到下读三行：客体提供 <code>GVA → GPA</code>，监控器提供 <code>GPA → HPA</code>，下方 <code>shadow</code> 表直接记录 <code>GVA → HPA</code>。这时合成者是软件，CPU 实际使用最后一张表，还没有引入 EPT。</p>
</div>
</div>
</div>
</section>

隔离也在合成过程中落实：影子页表只能包含 VMM 允许该 guest 使用的 HPA。如果 guest 在原页表中填入一个没有分配给它的 GPA，VMM 不能把那个数字当成真实物理地址照用。guest 再怎么安排自己的 GVA，都不能扩大 VMM 为它分配的物理内存集合。

**学生问创建新进程、新页表时怎么办。** guest 仍像正常 xv6/Linux 一样建立页表，然后尝试写 `satp`；这一步触发 VMM 来建立或选择对应的影子映射。下面继续把这个过程说完整。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　新页表建立后，修改现有 PTE 又怎么办

在创建 guest 进程的例子里，VMM 看到的是“guest 想把这张表作为当前表”。它检查其 PTE，利用 GPA→HPA 映射转换地址，对无权使用的地址按虚拟机器的规则处理，最后安装影子表并返回。guest 的操作步骤并没有因为虚拟化而改成一套新的 API。

<section class="lecture-slide rag-ppt" id="s2538" aria-labelledby="s2538-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2538-original" title="课堂答疑 42:18 · 被框住的 hpa 不能由客体指定"><img src="assets/screen.local/s081-19-s2538.webp" width="1323" height="831" alt="课堂答疑 42:18：新进程可以带来一张全新的客体页表，却不能借此给自己分配真实内存。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2538" title="从 42:18 打开原片（新标签页，原站可能有声音）" aria-label="从 42:18 打开原片（新标签页，原站可能有声音）"><time>42:18</time></a></div></header>
<div>
<h4 id="s2538-title">被框住的 hpa 不能由客体指定</h4>
<p>新进程可以带来一张全新的客体页表，却不能借此给自己分配真实内存。中间框住的 <code>hpa</code> 必须能从 VMM 的授权记录中查到，才可写入下面的影子表。</p>
</div>
</div>
</div>
</section>

更棘手的是，guest 内核可能不切换 `satp`，而是直接读写当前页表项。PTE 就是普通内存，写 PTE 并不天然是一条会陷入的特权指令。

Robert 利用 RISC-V 页表同步规则解释如何获得介入点：修改 PTE 后，软件不能假定 MMU 立刻使用新映射；要用 `sfence.vma` 建立所需的同步。该指令属于特权操作，在当前方案中会陷入 VMM。

<section class="lecture-slide rag-ppt" id="s2697" aria-labelledby="s2697-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2697-original" title="手写板书 44:57 · 原地写 PTE 时，截获哪一步？"><img src="assets/screen.local/s081-19-s2697.webp" width="1319" height="807" alt="手写板书 44:57：右上沿着 gva → gpa 一行添了 sfence.vma。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2697" title="从 44:57 打开原片（新标签页，原站可能有声音）" aria-label="从 44:57 打开原片（新标签页，原站可能有声音）"><time>44:57</time></a></div></header>
<div>
<h4 id="s2697-title">原地写 PTE 时，截获哪一步？</h4>
<p>右上沿着 <code>gva → gpa</code> 一行添了 <code>sfence.vma</code>。修改页表项的普通 store 不一定触发异常，要求地址翻译同步的这条特权指令却会把控制交回 VMM。</p>
</div>
</div>
</div>
</section>

因此 VMM 可以在这个同步点检查 guest 当前页表的变化，再把合法变化反映到影子页表，而不必把每一条普通 store 都变成异常。这里是教学级设计思路，不是完整实现所有 A/D 位、并发页表更新等细节的算法。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　同步点、直接映射，以及陷入的成本

guest 的 `sfence.vma` 陷入后，VMM 扫描并更新相应影子映射，再执行真实的页表同步操作，让硬件使用更新后的影子表，最后返回 guest。

**学生确认：** 此时 MMU 实际只走影子表，并没有 EPT？**回答：** 正是如此。这里还没使用专门的虚拟化硬件；EPT 属于后面另一种实现。guest 的 GVA→GPA 表供 VMM 解释，CPU 当前实际使用 GVA→HPA 的影子表。

<section class="lecture-slide rag-ppt" id="s2758" aria-labelledby="s2758-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2758-original" title="课堂答疑 45:58 · MMU 现在读哪张表？"><img src="assets/screen.local/s081-19-s2758.webp" width="1360" height="824" alt="课堂答疑 45:58：右上给 sfence.vma 画了下划线，下面又给 gva → hpa 加了双线。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2758" title="从 45:58 打开原片（新标签页，原站可能有声音）" aria-label="从 45:58 打开原片（新标签页，原站可能有声音）"><time>45:58</time></a></div></header>
<div>
<h4 id="s2758-title">MMU 现在读哪张表？</h4>
<p>右上给 <code>sfence.vma</code> 画了下划线，下面又给 <code>gva → hpa</code> 加了双线。前者是让 VMM 赶上修改的机会，后者才是这时真实硬件用来翻译访存的映射。</p>
</div>
</div>
</div>
</section>

**学生问 guest 内核的直接映射会不会失效。** 以 xv6 的直接映射区为例，在客体内部，某页的 GVA 可以仍然等于 GPA；映射到真实物理机之后，同一个 GPA 却可能落在数值完全不同的 HPA 上。虚拟化保留的是 guest 观察到的关系。

**学生担心大量 trap 的性能。** 讲者认可：如果程序大量进入内核，guest 内核又频繁使用特权指令，这些陷入会明显增加成本。过去这样的方案已经很有用、广泛使用，但减少这些陷入正是后来 Intel/AMD 加入虚拟化硬件的重要动机。

> 编者校订：`sfence.vma` 的意义是同步与失效相应地址翻译缓存；不应把课堂简化说法读成“执行 fence 以前硬件绝不可能观察到新 PTE”。

## 模拟旧设备、设计虚拟接口，还是直通？

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　模拟真实设备：让寄存器访问引发异常

要让操作系统启动，还需要磁盘、网卡、控制台，可能还需要显卡、声音、鼠标与键盘。VMM 不能只实现 CPU 和内存，就宣称提供了完整机器。

第一种办法是挑选一种广泛支持的真实设备，准确模拟它的接口。guest 已有该设备驱动，所以只要模拟足够好，就可以不修改 guest。

以 xv6 的 UART 为例：驱动预期在固定地址读写设备控制寄存器。VMM 可以故意不给这些地址建立有效的普通内存映射，使访问产生 page fault。异常处理代码识别 guest 要读或写哪个“设备寄存器”，更新软件维护的设备状态，再返回合适的值或者完成相应动作。

<section class="lecture-slide rag-ppt" id="s3029" aria-labelledby="s3029-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3029-original" title="手写板书 50:29 · 第一种办法：让旧驱动看见熟悉的设备"><img src="assets/screen.local/s081-19-s3029.webp" width="768" height="287" alt="手写板书 50:29：DEVICES 的第一项是 EMULATION。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3029" title="从 50:29 打开原片（新标签页，原站可能有声音）" aria-label="从 50:29 打开原片（新标签页，原站可能有声音）"><time>50:29</time></a></div></header>
<div>
<h4 id="s3029-title">第一种办法：让旧驱动看见熟悉的设备</h4>
<p><code>DEVICES</code> 的第一项是 <code>EMULATION</code>。用串口来想：驱动按原规则向固定地址写字符，VMM 截获这次访问，再把效果送到宿主窗口。要模仿的是寄存器行为，不必真的接一只串口。</p>
</div>
</div>
</div>
</section>

因此 guest 以为自己把一个字符写到了串口，底层实际上可能只是把字符送到宿主显示窗口或终端；它访问的并不是一块真实串口硬件。对于慢速设备这很实用，但如果每一次寄存器交互都要陷入，吞吐和延迟就会受到影响。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　专门设计虚拟设备：用队列减少同步交互

若 guest 必须完全不知道虚拟化，模拟它认识的真实设备往往是必要途径。但现代 guest 可以安装专门的虚拟设备驱动。于是第二种策略是重新设计接口，使它适合软件实现，而不必逐个模仿真实硬件寄存器。

例如，guest 把一批命令描述结构写到共享内存队列，VMM 读取队列并完成工作。这使设备驱动与设备实现不必每一步都同步“问一句、答一句”，从而减少需要陷入的交互。

<section class="lecture-slide rag-ppt" id="s3174" aria-labelledby="s3174-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3174-original" title="手写板书 52:54 · 第二种办法：把接口也一起换掉"><img src="assets/screen.local/s081-19-s3174.webp" width="1001" height="490" alt="手写板书 52:54：VIRTUAL DEVICE 与第一项分开列。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3174" title="从 52:54 打开原片（新标签页，原站可能有声音）" aria-label="从 52:54 打开原片（新标签页，原站可能有声音）"><time>52:54</time></a></div></header>
<div>
<h4 id="s3174-title">第二种办法：把接口也一起换掉</h4>
<p><code>VIRTUAL DEVICE</code> 与第一项分开列。既然可以为客体配套写驱动，接口就能用内存队列一次说明一批请求，不必照搬旧设备一次访问一个寄存器的交互方式。</p>
</div>
</div>
</div>
</section>

课程中的 `virtio_disk.c` 就是一个具体例子。xv6 组织磁盘请求，QEMU 根据请求读写宿主上的 `fs.img` 文件。guest 看到的是磁盘接口，真正保存数据的却可以是宿主文件。

课堂把重点放在“减少控制寄存器访问与陷入”，不是说 virtio 完全没有 MMIO。其初始化、队列通知等仍涉及控制接口；区别在于主要请求信息能够通过内存中的描述符和队列传递。这是对课堂口头简化的技术说明。

<section class="lecture-slide rag-ppt" id="s3232" aria-labelledby="s3232-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3232-original" title="手写板书 53:52 · 第二项下面写的是驱动文件"><img src="assets/screen.local/s081-19-s3232.webp" width="955" height="324" alt="手写板书 53:52：VIRTIO_DISK.C 对应 xv6 的 kernel/virtio_disk.c。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3232" title="从 53:52 打开原片（新标签页，原站可能有声音）" aria-label="从 53:52 打开原片（新标签页，原站可能有声音）"><time>53:52</time></a></div></header>
<div>
<h4 id="s3232-title">第二项下面写的是驱动文件</h4>
<p><code>VIRTIO_DISK.C</code> 对应 xv6 的 <code>kernel/virtio_disk.c</code>。它在客体里组织请求，不是宿主负责读写 <code>fs.img</code> 的后端。描述符存在内存中，通知设备仍可以使用 MMIO。</p>
</div>
</div>
</div>
</section>

相较于第一种方案，它能提供更高效率，但 guest 必须认识这个新接口，也就是配备相应驱动。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　设备直通，以及设备模拟为什么仍很难

第三种策略是把真实设备或设备的一部分直接分给 guest。讲者以现代 NIC 为例：一块网卡可以提供多个彼此隔离的接口，让不同 guest 与各自那一部分硬件直接通信。VMM 先完成授权和配置，之后数据路径可以减少软件模拟，获得很高效率。

这依赖合适的硬件支持。讲者谨慎区分理论上可以让 guest 很少察觉，与现实驱动通常知道自己在使用某类特殊接口这两件事。

<section class="lecture-slide rag-ppt" id="s3324" aria-labelledby="s3324-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3324-original" title="手写板书 55:24 · 第三种办法：把网卡的一部分交出去"><img src="assets/screen.local/s081-19-s3324.webp" width="970" height="540" alt="手写板书 55:24：第三行 PASS-THRU 指向框中的 NIC。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3324" title="从 55:24 打开原片（新标签页，原站可能有声音）" aria-label="从 55:24 打开原片（新标签页，原站可能有声音）"><time>55:24</time></a></div></header>
<div>
<h4 id="s3324-title">第三种办法：把网卡的一部分交出去</h4>
<p>第三行 <code>PASS-THRU</code> 指向框中的 <code>NIC</code>。框里分开的线提示，同一块物理设备可以划出相互隔离的接口；直通需要先做好资源分配，并非让所有客体随意操作整块卡。</p>
</div>
</div>
</div>
</section>

把三种策略放在一起看：模拟真实设备强调兼容，专门的虚拟接口强调软件交互效率，直通强调直接利用真实硬件。它们并非只能三选一，一个 VMM 可以同时用多种办法服务不同设备。

Robert 认为，实际 VMM 的大量实现难度在设备模拟和驱动：必须准确到能与真实 guest 操作系统协同工作，尤其模拟已有复杂设备时，细节远比画一张 CPU 虚拟化示意图多。

<section class="lecture-slide rag-ppt" id="s3406" aria-labelledby="s3406-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3406-original" title="手写板书 56:46 · 哪些设备细节得由 VMM 原样复现？"><img src="assets/screen.local/s081-19-s3406.webp" width="1019" height="858" alt="手写板书 56:46：三个编号被一道长括号连在一起，第一项 EMULATION 又被单独圈出。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3406" title="从 56:46 打开原片（新标签页，原站可能有声音）" aria-label="从 56:46 打开原片（新标签页，原站可能有声音）"><time>56:46</time></a></div></header>
<div>
<h4 id="s3406-title">哪些设备细节得由 VMM 原样复现？</h4>
<p>三个编号被一道长括号连在一起，第一项 <code>EMULATION</code> 又被单独圈出。若要让已有驱动完全不改，软件连状态寄存器何时改变、什么操作触发中断都必须模拟得足够像。</p>
</div>
</div>
</div>
</section>

**学生追问：** 虚拟设备与设备模拟看起来都是软件，究竟差在哪？接下来用驱动预期的接口来区别它们。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　设备问答：区别在“模仿谁的接口”

一个不了解虚拟化的操作系统可能已有很多磁盘驱动，但那些驱动针对的是可以购买的真实设备。若想原样运行它，VMM 就必须选择其中一种设备，准确实现它的寄存器和响应语义。

这种真实设备接口并不一定适合 trap-and-emulate。驱动可能频繁读状态、写控制寄存器，每次都期待立即得到响应；在模拟环境里，每次操作就可能变成一次昂贵的 trap。

专用虚拟设备则允许重新设计交互方式。例如把请求批量放进队列，避免频繁同步访问。代价是 guest 必须有对应驱动。学生用“系统既有某型号磁盘驱动，也加一个虚拟磁盘驱动”来确认，讲者表示这正是 xv6 的情况。

virtio 还是多个虚拟化系统支持的标准，但讲者没有声称 xv6 已在那些系统上测试过。另有学生问，把 xv6 移到此前展示的真实开发板是否需要换磁盘驱动。回答是通常需要按板上实际接口实现；不能把“CPU 指令集相同”当作“所有设备驱动都能复用”。

<section class="lecture-slide rag-ppt" id="s3578" aria-labelledby="s3578-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3578-original" title="课堂答疑 59:38 · 同样用软件实现，为什么还要新驱动？"><img src="assets/screen.local/s081-19-s3578.webp" width="1084" height="844" alt="课堂答疑 59:38：新添的两个箭头分别指向第一、第二项，第二项下的驱动名被圈起来。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3578" title="从 59:38 打开原片（新标签页，原站可能有声音）" aria-label="从 59:38 打开原片（新标签页，原站可能有声音）"><time>59:38</time></a></div></header>
<div>
<h4 id="s3578-title">同样用软件实现，为什么还要新驱动？</h4>
<p>新添的两个箭头分别指向第一、第二项，第二项下的驱动名被圈起来。判断区别要站在客体一侧：它使用原来就懂的硬件协议，还是得学会 virtio 这套协议？</p>
</div>
</div>
</div>
</section>

## VT-x 把哪些工作交给了处理器？

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　VT-x：让许多特权操作不再经过 VMM 软件

设备问题告一段落后，课堂转入硬件辅助虚拟化。Intel VT-x 的动机包括：虚拟机使用越来越普遍；软件陷入模拟开销较大；传统 x86 的一些行为又使纯 trap-and-emulate 很难正确实现。

<section class="lecture-slide rag-ppt" id="s3686" aria-labelledby="s3686-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3686-original" title="手写板书 61:26 · 现在换到 Intel 的硬件方案"><img src="assets/screen.local/s081-19-s3686.webp" width="1302" height="187" alt="手写板书 61:26：新页标题直接写 HARDWARE VMs – VT-x。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3686" title="从 61:26 打开原片（新标签页，原站可能有声音）" aria-label="从 61:26 打开原片（新标签页，原站可能有声音）"><time>61:26</time></a></div></header>
<div>
<h4 id="s3686-title">现在换到 Intel 的硬件方案</h4>
<p>新页标题直接写 <code>HARDWARE VMs – VT-x</code>。接下来用前面熟悉的寄存器名字作类比，但处理器和可执行的指令都已经换了，不再假设客体内核只能以真实用户权限运行。</p>
</div>
</div>
</div>
</section>

核心思路是把先前由 VMM 软件维护的一部分“虚拟控制状态”交给硬件。guest 执行特权指令时，不一定先退出到 VMM，而是直接作用于属于 guest 的受控状态。这既可以降低执行成本，也可以简化监控器实现。

讲者画出 host 与 guest 使用的两组控制状态，并借用熟悉的 RISC-V 寄存器名称说明角色。这里是在解释原理；真实 VT-x 属于 x86，不意味着 x86 真的有 `stvec` 或 `satp`。

普通 VMM 运行时使用 host 状态；进入 guest 后，处理器切换到相应 guest 状态，并继续施加防止逃逸所需的限制。这样让 guest 拥有它需要的内核行为，不再等于把整台 host 的控制权交给它。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　root、non-root 与 VMCS

<section class="lecture-slide rag-ppt" id="s3837" aria-labelledby="s3837-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3837-original" title="手写板书 63:57 · 上下两组同名状态，该改动哪一组？"><img src="assets/screen.local/s081-19-s3837.webp" width="1425" height="870" alt="手写板书 63:57：右边把 stvec、scause 各写两遍，分别对齐到上面的客体和下面的 VMM。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3837" title="从 63:57 打开原片（新标签页，原站可能有声音）" aria-label="从 63:57 打开原片（新标签页，原站可能有声音）"><time>63:57</time></a></div></header>
<div>
<h4 id="s3837-title">上下两组同名状态，该改动哪一组？</h4>
<p>右边把 <code>stvec</code>、<code>scause</code> 各写两遍，分别对齐到上面的客体和下面的 VMM。读的是各自拥有控制状态这个想法，并不是在列 x86 的寄存器。</p>
</div>
</div>
</div>
</section>

Intel 把 host 一侧的运行环境称为 VMX root，把 guest 一侧称为 VMX non-root。在 non-root 中，guest 仍有自己的 supervisor/user 区分。不能把 non-root 误解成普通用户态：guest 内核可以在 non-root 的高权限级执行。

<section class="lecture-slide rag-ppt" id="s3898" aria-labelledby="s3898-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3898-original" title="手写板书 64:58 · non-root 内为什么还能有内核？"><img src="assets/screen.local/s081-19-s3898.webp" width="1401" height="832" alt="手写板书 64:58：先沿大横线辨认下方 root 和上方 non-root，再看左上小框自己的分隔线：guest kernel 位于小框的下半部。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3898" title="从 64:58 打开原片（新标签页，原站可能有声音）" aria-label="从 64:58 打开原片（新标签页，原站可能有声音）"><time>64:58</time></a></div></header>
<div>
<h4 id="s3898-title">non-root 内为什么还能有内核？</h4>
<p>先沿大横线辨认下方 <code>root</code> 和上方 <code>non-root</code>，再看左上小框自己的分隔线：<code>guest kernel</code> 位于小框的下半部。VMX 环境与其中的权限级是两件事，不能把 non-root 翻成用户态。</p>
</div>
</div>
</div>
</section>

在允许直接执行的配置下，guest 对自己的控制状态进行读写，硬件即可完成，而不需要每次陷入 VMM。这就是相较前面软件方案最重要的性能变化。

VMM 仍需明确配置 guest。它在内存中准备 VMCS，即 Virtual-Machine Control Structure：保存与 guest 运行相关的状态、初始值及控制选项。硬件和 VMM 借助它完成进入、退出与恢复。

<section class="lecture-slide rag-ppt" id="s3954" aria-labelledby="s3954-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3954-original" title="手写板书 65:54 · VMCS 是进入客体之前就准备的"><img src="assets/screen.local/s081-19-s3954.webp" width="1426" height="854" alt="手写板书 65:54：VMCS 被画在 VMM 一侧，和右边的两组状态分开。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3954" title="从 65:54 打开原片（新标签页，原站可能有声音）" aria-label="从 65:54 打开原片（新标签页，原站可能有声音）"><time>65:54</time></a></div></header>
<div>
<h4 id="s3954-title">VMCS 是进入客体之前就准备的</h4>
<p><code>VMCS</code> 被画在 VMM 一侧，和右边的两组状态分开。进入客体前，监控器要准备哪些状态要装入、哪些事件要退出等控制信息；这不是客体自己可以改写的任意内存块。</p>
</div>
</div>
</div>
</section>

新指令 `VMLAUNCH` 用于首次进入相应 guest，`VMRESUME` 用于恢复已经启动过的 guest。讲者还引出 `VMCALL`：它让 non-root 一侧主动请求退出，交回 root 一侧处理。这里介绍的是各指令的角色，不是完整的 VMCS 初始化代码。

> 编者校订：课堂概括为“特权指令可直接执行”；实际是否 VM exit 取决于指令类型和 VMCS 控制，不是所有特权操作都无条件直通。VMCS 也不等于自动替软件保存全部通用寄存器。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　能直接执行，不代表失去调度与内存控制

guest 可以通过 `VMCALL` 主动返回 VMM，但 host 不能只等 guest 自愿交回 CPU。课堂所述配置让设备中断、尤其定时器中断触发 VM exit。VMM 因而能重新获得控制，在多个 guest 之间分时调度。

<section class="lecture-slide rag-ppt" id="s4044" aria-labelledby="s4044-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4044-original" title="手写板书 67:24 · 往上进入与向下请求退出"><img src="assets/screen.local/s081-19-s4044.webp" width="1444" height="860" alt="手写板书 67:24：下半部并列 VMLAUNCH 和 VMRESUME，分别用于首次进入与后续恢复。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4044" title="从 67:24 打开原片（新标签页，原站可能有声音）" aria-label="从 67:24 打开原片（新标签页，原站可能有声音）"><time>67:24</time></a></div></header>
<div>
<h4 id="s4044-title">往上进入与向下请求退出</h4>
<p>下半部并列 <code>VMLAUNCH</code> 和 <code>VMRESUME</code>，分别用于首次进入与后续恢复。上半部另写 <code>VMCALL</code>，这是客体显式请求回到监控器的方向。不能从“可以主动退出”推成“只能等它主动退出”。</p>
</div>
</div>
</div>
</section>

这与 xv6 利用定时器切换进程的目的相似，只是现在被调度的是 guest。所谓 guest 拥有自己的内核态，也不能让它无限独占真实 CPU。

另一个大问题是页表。x86 的 `%cr3` 扮演类似 RISC-V `satp` 的页表根角色。如果让 guest 直接加载自己的 `%cr3`，可以避免此前每次切表都要陷入、合成影子表的开销。但只凭这一层页表，guest 仍可能构造映射去访问不属于它的内存。

<section class="lecture-slide rag-ppt" id="s4134" aria-labelledby="s4134-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4134-original" title="手写板书 68:54 · 别把板书上的等号当作寄存器别名"><img src="assets/screen.local/s081-19-s4134.webp" width="1447" height="1002" alt="手写板书 68:54：%cr3 = satp 的等号只是对比页表根这一角色。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4134" title="从 68:54 打开原片（新标签页，原站可能有声音）" aria-label="从 68:54 打开原片（新标签页，原站可能有声音）"><time>68:54</time></a></div></header>
<div>
<h4 id="s4134-title">别把板书上的等号当作寄存器别名</h4>
<p><code>%cr3 = satp</code> 的等号只是对比页表根这一角色。客体能装入自己的 <code>%cr3</code>，仍没有回答“这些页表项指向的物理页属于谁”。下方的 VMM 还得有最后一道限制。</p>
</div>
</div>
</div>
</section>

所以 VT-x 还需要一个由 VMM 掌握、guest 不能任意控制的内存约束层。讲者开始画 Extended Page Table（EPT），下一段推演它与 guest 页表的配合。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　EPT 把地址管理权和物理内存授权拆开

在 non-root 中，guest 页表把 GVA 转成 GPA；EPT 再把 GPA 转成 HPA。EPT 由 VMM 配置，guest 并不能因为拥有自己的 `%cr3` 就修改它。

<section class="lecture-slide rag-ppt" id="s4200" aria-labelledby="s4200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4200-original" title="手写板书 70:00 · 控制流和地址翻译是两条线索"><img src="assets/screen.local/s081-19-s4200.webp" width="1448" height="1014" alt="手写板书 70:00：左边看 VMLAUNCH、VMRESUME 与 VMCALL，它们解释执行环境如何切换。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）" aria-label="从 70:00 打开原片（新标签页，原站可能有声音）"><time>70:00</time></a></div></header>
<div>
<h4 id="s4200-title">控制流和地址翻译是两条线索</h4>
<p>左边看 <code>VMLAUNCH</code>、<code>VMRESUME</code> 与 <code>VMCALL</code>，它们解释执行环境如何切换。中间看 <code>%cr3</code> 和新框出的 <code>EPT</code>：前者决定第一段 <code>GVA → GPA</code>，后者由宿主配置，决定第二段 <code>GPA → HPA</code>。</p>
</div>
</div>
</div>
</section>

由此得到两个同时成立的性质：guest 可以快速改变自己的地址空间布局；host 仍决定 guest 最终能接触哪些真实物理页。guest 在第一层随意安排映射，第二层仍然把结果限制在授权范围内。

与影子页表不同，这里的硬件直接理解两阶段转换。先前是 VMM 软件预先合成 GVA→HPA 的表；现在让 MMU 在硬件支持下完成组合，从而减少 guest 切表和改表所需的 VMM 软件工作。

**学生问两个核是否要再增加第三套寄存器。** 讲者回答，每个核本来就有各自的执行状态和虚拟化设施，可以在两个核上同时运行不同 guest。关键不是给整个系统只准备一份 guest 状态，而是正确管理每个正在运行的虚拟 CPU 状态。

<section class="lecture-slide rag-ppt" id="s4294" aria-labelledby="s4294-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4294-original" title="课堂答疑 71:34 · 虚拟核多了，是否再叠一层寄存器？"><img src="assets/screen.local/s081-19-s4294.webp" width="964" height="850" alt="课堂答疑 71:34：右边两栏随上下两种运行环境分组，并非一栏代表一颗物理核。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4294" title="从 71:34 打开原片（新标签页，原站可能有声音）" aria-label="从 71:34 打开原片（新标签页，原站可能有声音）"><time>71:34</time></a></div></header>
<div>
<h4 id="s4294-title">虚拟核多了，是否再叠一层寄存器？</h4>
<p>右边两栏随上下两种运行环境分组，并非一栏代表一颗物理核。两个核可以分别运行不同的客体执行线；每个正在运行的虚拟 CPU 都需要自己的状态，不是把第三栏接到这张图下面。</p>
</div>
</div>
</div>
</section>

## Dune：给 Linux 进程自己的页表与保护边界

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　一个 VMM 可以管理多个 guest；Dune 改变的是抽象

学生继续问，是否每个 guest 都要另有一个 VMM。Robert 再用 xv6 类比：一个 xv6 内核可以用多个 `struct proc` 管理多个进程；同样，一个 VMM 可以为每个 guest 维护状态结构。一个核上运行多个 guest，则由定时器中断驱动切换。

基础机制讲完后，课堂转向 Dune。它的有趣之处，是使用本来为虚拟机准备的硬件，却不向应用提供“再启动一个完整 guest OS”的机器抽象。

设想先运行普通 Linux，再加载 Dune 内核模块。程序仍希望拥有 Linux 进程的功能：使用系统调用、与现有系统服务配合。Dune 让选择进入其模式的进程，获得额外的特权硬件能力。

<section class="lecture-slide rag-ppt" id="s4428" aria-labelledby="s4428-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4428-original" title="论文讲解 73:48 · Dune 放进了谁的内核？"><img src="assets/screen.local/s081-19-s4428.webp" width="1335" height="953" alt="论文讲解 73:48：看最下面的长框：左边 DUNE 是右边 Linux 的一部分，横线上面的小框才是应用进程。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4428" title="从 73:48 打开原片（新标签页，原站可能有声音）" aria-label="从 73:48 打开原片（新标签页，原站可能有声音）"><time>73:48</time></a></div></header>
<div>
<h4 id="s4428-title">Dune 放进了谁的内核？</h4>
<p>看最下面的长框：左边 <code>DUNE</code> 是右边 Linux 的一部分，横线上面的小框才是应用进程。与上一讲相反，这里没有把 Linux 移到另一个内核之上做用户态服务器。</p>
</div>
</div>
</div>
</section>

这样的进程运行在 VMX non-root 的 supervisor/ring 0 环境，拥有自己的 guest 控制状态，例如 `%cr3`。它因此能够设置自己的页表；而 Dune 模块仍通过 EPT 限定它可接触的物理内存。其目的不是让应用比其他进程拥有更多系统权限，而是让应用更灵活地管理自己的那一份资源。

<section class="lecture-slide rag-ppt" id="s4487" aria-labelledby="s4487-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4487-original" title="论文讲解 74:47 · 给一个进程自己的页表根"><img src="assets/screen.local/s081-19-s4487.webp" width="1314" height="909" alt="论文讲解 74:47：上方进程旁添了 %cr3。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4487" title="从 74:47 打开原片（新标签页，原站可能有声音）" aria-label="从 74:47 打开原片（新标签页，原站可能有声音）"><time>74:47</time></a></div></header>
<div>
<h4 id="s4487-title">给一个进程自己的页表根</h4>
<p>上方进程旁添了 <code>%cr3</code>。它可以在 VMX non-root 的 ring 0 操作自己的第一层页表，底下 Linux 仍管理这个进程；应用没有因此变成宿主内核。</p>
</div>
</div>
</div>
</section>

> 编者对读：[Dune 论文第 3 页表 1](https://pdos.csail.mit.edu/6.S081/2020/readings/belay-dune.pdf#page=3) 按异常、虚拟内存、权限模式和分段列出可用机制，没有给出性能数字。这里的“特权”是对被限制的机器状态而言，不是变成 Linux 的 root 用户。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　在一个进程内部建立可信与不可信两层

EPT 的映射反映进程正常获准使用的内存。因此 Dune 进程即使任意修改自己的 `%cr3`，也不能凭此读写其他进程或 Linux 内核的内存。改变的是进程内部的管理能力，不是对外授权。

<section class="lecture-slide rag-ppt" id="s4523" aria-labelledby="s4523-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4523-original" title="论文讲解 75:23 · 第一层自己选，第二层仍受限制"><img src="assets/screen.local/s081-19-s4523.webp" width="1314" height="911" alt="论文讲解 75:23：把小框右侧的 %cr3 与下沿的 EPT 连起来。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4523" title="从 75:23 打开原片（新标签页，原站可能有声音）" aria-label="从 75:23 打开原片（新标签页，原站可能有声音）"><time>75:23</time></a></div></header>
<div>
<h4 id="s4523-title">第一层自己选，第二层仍受限制</h4>
<p>把小框右侧的 <code>%cr3</code> 与下沿的 <code>EPT</code> 连起来。进程能改第一层映射，却不能给第二层添加一个属于别人的真实页。这里的授权基准是这个 Linux 进程本来就能访问的内存。</p>
</div>
</div>
</div>
</section>

除了页表，进程还可以利用 non-root 内部的 supervisor/user 权限分层。课堂用浏览器插件说明：浏览器希望运行第三方视频解码器或广告拦截插件，但不完全信任它。可信浏览器部分运行在 guest supervisor 模式，不可信插件运行在 guest user 模式。

浏览器配置自己的页表，让插件只能访问被允许的一部分页面；其余浏览器状态则不对 guest user 开放。插件不能因为与浏览器同属一个 Linux 进程，就任意改写浏览器的全部内存。

<section class="lecture-slide rag-ppt" id="s4606" aria-labelledby="s4606-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4606-original" title="论文讲解 76:46 · 同一个 Dune 进程内部又画了一条横线"><img src="assets/screen.local/s081-19-s4606.webp" width="1314" height="915" alt="论文讲解 76:46：sandbox 指向 user 所在的上半部，下面 super 留给可信运行时。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4606" title="从 76:46 打开原片（新标签页，原站可能有声音）" aria-label="从 76:46 打开原片（新标签页，原站可能有声音）"><time>76:46</time></a></div></header>
<div>
<h4 id="s4606-title">同一个 Dune 进程内部又画了一条横线</h4>
<p><code>sandbox</code> 指向 <code>user</code> 所在的上半部，下面 <code>super</code> 留给可信运行时。两部分都在 non-root；下方 Linux 中的 Dune 模块不等于这里的 <code>super</code>。插件的访问范围由可信部分配置的页表进一步收紧。</p>
</div>
</div>
</div>
</section>

> 编者对读：[论文第 4 页图 1](https://pdos.csail.mit.edu/6.S081/2020/readings/belay-dune.pdf#page=4) 把沙箱代码放在 non-root ring 3，Dune 程序和 libDune 放在 non-root ring 0，Linux 与内核模块位于 root ring 0。旁边的普通进程仍在 root ring 3。图中每格都要同时读 VMX 环境和权限级。

插件还可能需要发起 `fork`、`read`、`write` 等调用。其普通系统调用入口会先到进程内部的可信部分，而非直接越过浏览器进入 Linux。于是浏览器获得一个审核这些行为的位置，下一段继续说明这个边界。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　沙箱调用拦截，以及并发 GC 的新问题

插件尝试执行系统调用时，浏览器的可信 runtime 可以选择拒绝、在内部处理，或者代表它执行获准的 Linux 调用。内存限制与调用拦截结合，才形成课堂这里所说的沙箱。

<section class="lecture-slide rag-ppt" id="s4719" aria-labelledby="s4719-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4719-original" title="论文讲解 78:39 · 插件请求一次系统调用，先经过哪条线？"><img src="assets/screen.local/s081-19-s4719.webp" width="783" height="440" alt="论文讲解 78:39：看 user 与 super 之间的箭头。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4719" title="从 78:39 打开原片（新标签页，原站可能有声音）" aria-label="从 78:39 打开原片（新标签页，原站可能有声音）"><time>78:39</time></a></div></header>
<div>
<h4 id="s4719-title">插件请求一次系统调用，先经过哪条线？</h4>
<p>看 <code>user</code> 与 <code>super</code> 之间的箭头。调用先到进程内部的可信运行时，那里可以拒绝、自己处理或再请求 Linux。内存隔离不能代替对这些调用及其参数的检查。</p>
</div>
</div>
</div>
</section>

Robert 特别说明，普通 Linux 上也能用其他技术实现类似效果；Dune 的贡献是让硬件保护机制直接服务于进程内部，提供一种较优雅且高效的实现途径。

另一个应用是垃圾回收，这次不再考虑不可信插件。假设应用使用追踪式 GC：从寄存器等根出发，沿对象中的指针遍历，能到达的对象仍然存活，最终不可达的对象可以回收。

<section class="lecture-slide rag-ppt" id="s4790" aria-labelledby="s4790-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4790-original" title="论文讲解 79:50 · 擦掉沙箱分界后，换一个用途"><img src="assets/screen.local/s081-19-s4790.webp" width="1314" height="923" alt="论文讲解 79:50：原来上下分层的位置现在写成 GC，旁边仍是 %cr3，底下仍有 EPT。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4790" title="从 79:50 打开原片（新标签页，原站可能有声音）" aria-label="从 79:50 打开原片（新标签页，原站可能有声音）"><time>79:50</time></a></div></header>
<div>
<h4 id="s4790-title">擦掉沙箱分界后，换一个用途</h4>
<p>原来上下分层的位置现在写成 <code>GC</code>，旁边仍是 <code>%cr3</code>，底下仍有 <code>EPT</code>。这一例把页表交给可信回收器使用，不是给上一例的受限插件开放改页表的权限。</p>
</div>
</div>
</div>
</section>

若 GC 与应用线程同时运行，遍历到一半时，应用可能改写一个已经扫描过的对象，新增或移动指针。GC 之前建立的可达性认识就可能过时。讲者用对象图说明：已经看过的节点后来又有变化，因此需要知道哪些位置值得重新检查。

<section class="lecture-slide rag-ppt" id="s4847" aria-labelledby="s4847-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4847-original" title="论文讲解 80:47 · 已经追踪过的指针还会再变"><img src="assets/screen.local/s081-19-s4847.webp" width="540" height="435" alt="论文讲解 80:47：分支是对象间的引用。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4847" title="从 80:47 打开原片（新标签页，原站可能有声音）" aria-label="从 80:47 打开原片（新标签页，原站可能有声音）"><time>80:47</time></a></div></header>
<div>
<h4 id="s4847-title">已经追踪过的指针还会再变</h4>
<p>分支是对象间的引用。设右侧圈得很重的节点已经被回收器访问过，若应用这时更改其中一个指针，回收器先前得到的可达对象集合就可能不再完整。</p>
</div>
</div>
</div>
</section>

这把问题从“怎样扫描所有对象”收敛成一个硬件相关的问题：怎样低成本地发现扫描期间发生的写入？

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　用 PTE dirty bit 找到需要重扫的页

<section class="lecture-slide rag-ppt" id="s4860" aria-labelledby="s4860-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4860-original" title="论文讲解 81:00 · 从对象图转到页表，追踪粒度变了"><img src="assets/screen.local/s081-19-s4860.webp" width="1319" height="929" alt="论文讲解 81:00：左边 GC 旁的 %cr3 给出页表入口，右侧的圆圈却表示对象。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）" aria-label="从 81:00 打开原片（新标签页，原站可能有声音）"><time>81:00</time></a></div></header>
<div>
<h4 id="s4860-title">从对象图转到页表，追踪粒度变了</h4>
<p>左边 <code>GC</code> 旁的 <code>%cr3</code> 给出页表入口，右侧的圆圈却表示对象。硬件记录写入时按页记，不会逐个报告哪个圆圈的哪条边改变；回收器还得把线索转回对象。</p>
</div>
</div>
</div>
</section>

Dune 允许应用自己的页表由其 `%cr3` 指向。页面可以保持正常可访问，硬件在写入时设置对应 PTE 的 dirty bit。GC 完成一轮追踪后，读取这些 D 位，就知道哪些页中的对象可能已经被修改，需要重扫。

重点是应用能够直接用 load/store 访问自己的 PTE，而不必为了查询这些状态反复进入 Linux。讲者说有些操作系统提供相关系统调用，也坦言此处并不确定普通 Linux 的具体接口；不能把这句课堂判断扩大成对所有现代 Linux 版本的断言。

<section class="lecture-slide rag-ppt" id="s4911" aria-labelledby="s4911-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4911-original" title="论文讲解 81:51 · 沿着箭头找到最右边的 D 位"><img src="assets/screen.local/s081-19-s4911.webp" width="1312" height="930" alt="论文讲解 81:51：最右边窄表中的标记表示某页发生过写入。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=4911" title="从 81:51 打开原片（新标签页，原站可能有声音）" aria-label="从 81:51 打开原片（新标签页，原站可能有声音）"><time>81:51</time></a></div></header>
<div>
<h4 id="s4911-title">沿着箭头找到最右边的 D 位</h4>
<p>最右边窄表中的标记表示某页发生过写入。它只给出值得复查的页，既不说明写入了哪个字段，也不说明这页上的对象全都存活。此处读的是进程控制的页表项，不是让 GC 改 Linux 管理的 EPT。</p>
</div>
</div>
</div>
</section>

这种机制对垃圾回收负载较重的程序可能很有价值。它也呼应了前面应用级虚拟内存课程讨论的问题：如果应用知道自己的内存访问语义，把某些机制交给它使用，可能比固定的通用接口更高效。

**学生问能否让沙箱里的插件也自行使用这个 GC 技巧。** 讲者指出两种用法不能直接叠加：插件被放在 guest user 模式，恰恰不能控制 `%cr3`，否则它可能破坏沙箱。当前设计中，直接管理页表和 D 位的能力属于 guest supervisor 一侧，并没有自动多出第三层权限给插件使用。

<section class="lecture-slide rag-ppt" id="s5023" aria-labelledby="s5023-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5023-original" title="课堂答疑 83:43 · 为什么不能把这套 GC 权限直接给插件？"><img src="assets/screen.local/s081-19-s5023.webp" width="941" height="723" alt="课堂答疑 83:43：左上 U 区里的页表根被划掉，旁边仍有指向 D 位的线。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5023" title="从 83:43 打开原片（新标签页，原站可能有声音）" aria-label="从 83:43 打开原片（新标签页，原站可能有声音）"><time>83:43</time></a></div></header>
<div>
<h4 id="s5023-title">为什么不能把这套 GC 权限直接给插件？</h4>
<p>左上 <code>U</code> 区里的页表根被划掉，旁边仍有指向 D 位的线。插件若能自己换根，就能推翻 <code>S</code> 区为它设置的访问限制。画叉否定的是插件直接掌管页表，不是否定它使用垃圾回收语言。</p>
</div>
</div>
</div>
</section>

## 从插件 fork 追问到页表代价与 GC 收尾

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　部署条件、“进程抽象”与 fork 的疑问

**学生问浏览器若依赖 Dune，遇到不支持它的电脑怎么办。** 回答是这确实有部署前提：底层要支持 VT-x，Linux 中也要加载 Dune 模块。它是研究系统，展示的是一种可能值得推广的能力，而不是已经能无条件部署到每台机器上的通用浏览器功能。若以后成为标准系统能力，应用才可能像依赖其他 Linux 功能一样依赖它。

<section class="lecture-slide rag-ppt" id="s5093" aria-labelledby="s5093-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5093-original" title="课堂答疑 84:53 · 浏览器能否直接依赖这两层保护？"><img src="assets/screen.local/s081-19-s5093.webp" width="972" height="933" alt="课堂答疑 84:53：从下往上读：底部 VT-x 是硬件前提，横线下框起的 DUNE 是 Linux 里要加载的模块。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5093" title="从 84:53 打开原片（新标签页，原站可能有声音）" aria-label="从 84:53 打开原片（新标签页，原站可能有声音）"><time>84:53</time></a></div></header>
<div>
<h4 id="s5093-title">浏览器能否直接依赖这两层保护？</h4>
<p>从下往上读：底部 <code>VT-x</code> 是硬件前提，横线下框起的 <code>DUNE</code> 是 Linux 里要加载的模块。仅有支持虚拟化的 CPU，浏览器也不能在普通进程里自行进入这种运行环境。</p>
</div>
</div>
</div>
</section>

**另一位学生确认高层理解：** 是否可以说，以前在这套硬件环境中运行一台 VM，现在换成运行一个进程？Robert 认可这种直观说法，但强调它提供的主要还是进程抽象，只是使用了具有额外功能的 CPU 虚拟化机制。

约 86:11，讲者表示正常授课时间已到，愿意继续回答问题；录像随后仍有实质讨论。

**课后提问：** 论文说 Dune 进程 fork 后的子进程不是 Dune 模式，这会不会让被隔离的代码通过 fork 逃出去？讲者先要求明确攻击场景：对 Linux 本就拥有正常调用权限的可信进程部分，fork 不会凭空增加权限；真正需要分析的是进程内部的不可信插件。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　fork 不会自动绕过沙箱 runtime

不可信插件请求 fork 时，其系统调用先被可信 supervisor 部分截获。沙箱 runtime 必须决定是否允许以及怎样实现，而不能机械转发所有调用。Dune 提供硬件能力，并不替应用写好所有沙箱策略。

<section class="lecture-slide rag-ppt" id="s5262" aria-labelledby="s5262-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5262-original" title="课后答疑 87:42 · 先确认是谁想 fork"><img src="assets/screen.local/s081-19-s5262.webp" width="670" height="513" alt="课后答疑 87:42：左框上方 U 里的圆圈代表不可信代码。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5262" title="从 87:42 打开原片（新标签页，原站可能有声音）" aria-label="从 87:42 打开原片（新标签页，原站可能有声音）"><time>87:42</time></a></div></header>
<div>
<h4 id="s5262-title">先确认是谁想 fork</h4>
<p>左框上方 <code>U</code> 里的圆圈代表不可信代码。沿 <code>fork</code> 旁的箭头先到同一框的 <code>S</code> 区；可信运行时有机会拒绝这个请求，不能把画在上方的调用直接当作 Linux 已创建子进程。</p>
</div>
</div>
</div>
</section>

如果可信部分自己调用 Linux fork，子进程确实继承相应内存映像，且按论文约定不在 Dune 模式。可信代码随后必须理解这一状态变化；不能在没有建立保护的情况下继续运行插件。讲者还指出，原来用于切换 guest 权限模式的特权指令，在普通进程状态下也不能照常执行。

<section class="lecture-slide rag-ppt" id="s5328" aria-labelledby="s5328-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5328-original" title="课后答疑 88:48 · 复制了内存映像，不等于复制了保护模式"><img src="assets/screen.local/s081-19-s5328.webp" width="1116" height="816" alt="课后答疑 88:48：右边新画的子进程也有那段代码，却没有照左框再画一条 U/S 分界。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5328" title="从 88:48 打开原片（新标签页，原站可能有声音）" aria-label="从 88:48 打开原片（新标签页，原站可能有声音）"><time>88:48</time></a></div></header>
<div>
<h4 id="s5328-title">复制了内存映像，不等于复制了保护模式</h4>
<p>右边新画的子进程也有那段代码，却没有照左框再画一条 <code>U/S</code> 分界。按论文的实现，子进程起初不在 Dune 模式。若还要执行插件，可信部分必须先保证保护重新建立。</p>
</div>
</div>
</div>
</section>

学生随后澄清自己的误解：插件不是另一个独立的 Dune 进程；Dune 进程是承载沙箱机制的那一方，插件是其中受限制的代码。讲者确认，并再次强调可信 runtime 必须谨慎处理调用。

接着学生确认：Dune 程序的 supervisor 权限之所以不危及 Linux，是因为它处在 non-root 中，仍被 EPT 约束。讲者同意。

<section class="lecture-slide rag-ppt" id="s5364" aria-labelledby="s5364-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5364-original" title="课后答疑 89:24 · 谁负责约束谁？"><img src="assets/screen.local/s081-19-s5364.webp" width="1084" height="893" alt="课后答疑 89:24：左边被圈起的 S 区负责检查同一进程里插件的请求。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5364" title="从 89:24 打开原片（新标签页，原站可能有声音）" aria-label="从 89:24 打开原片（新标签页，原站可能有声音）"><time>89:24</time></a></div></header>
<div>
<h4 id="s5364-title">谁负责约束谁？</h4>
<p>左边被圈起的 <code>S</code> 区负责检查同一进程里插件的请求。更下方是 Dune 模块，它借 EPT 约束整个进程。插件不能控制可信运行时，可信运行时也没有因此获得对宿主全部内存的访问权。</p>
</div>
</div>
</div>
</section>

最后出现一个更具体的问题：论文所说用户页表把压缩过的地址恢复到原布局是什么意思？Robert 开始从物理地址位宽小于虚拟地址位宽解释，并明确表示这是现场推测。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:00　地址位宽与两阶段 page walk 的代价

对于地址布局，讲者用“虚拟地址可能是 48 位、物理地址可能是 36 位”作例子，说明 EPT 所接受的 guest physical 空间比进程习惯的虚拟地址空间窄，需要安排映射才能把地址放进去。他提醒这些数字只是当场用来说明问题的例子。

<section class="lecture-slide rag-ppt" id="s5471" aria-labelledby="s5471-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5471-original" title="课后答疑 91:11 · 左框上方多出一截，先分清两种地址范围"><img src="assets/screen.local/s081-19-s5471.webp" width="1109" height="994" alt="课后答疑 91:11：讲者给左侧的框向上延了一截，用来比画虚拟地址范围与中间物理地址范围的差别。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5471" title="从 91:11 打开原片（新标签页，原站可能有声音）" aria-label="从 91:11 打开原片（新标签页，原站可能有声音）"><time>91:11</time></a></div></header>
<div>
<h4 id="s5471-title">左框上方多出一截，先分清两种地址范围</h4>
<p>讲者给左侧的框向上延了一截，用来比画虚拟地址范围与中间物理地址范围的差别。图上没有标比例或位数。要核对压缩的是哪一层，得读论文 §3.4，而不能用长方形的高度推算。</p>
</div>
</div>
</div>
</section>

> 编者核对：[论文第 5 页图 2 和 §3.4](https://pdos.csail.mit.edu/6.S081/2020/readings/belay-dune.pdf#page=5) 把 Dune 进程的 GVA → GPA → HPA 与普通进程的 HVA → HPA 并列。作者确实用 36 位物理／48 位虚拟作例，并把代码与堆、mmap、栈三个区域各限为 4GB，压入 GPA 的前 12GB，再由用户页表恢复原来的 GVA 布局。受到限制的是中间 GPA 的可表示范围，不能把课堂口头解释读成“Dune 的最终 GVA 只能有 36 位”。具体机制见课程资料 §3。

**学生问 EPT 是否让地址翻译更慢。** 回答是可能，而且最坏情况不只是简单多一次访存。guest 页表本身是多级结构，读取每一级 PTE 也是内存访问，这些访问还可能各自需要 EPT 翻译；EPT 同样有多级。实际硬件有缓存，所以通常不会每次遇到最坏情况。

> 编者推演：假设客体页表和 EPT 都恰好是四级，全程没有翻译缓存命中、没有大页，忽略 A/D 位写回。每次读取客体 PTE 先读 4 个 EPT 项，再读该 PTE 本身；4 级共 4 × (4 + 1) = 20 次读。得到目标 GPA 后再读 4 个 EPT 项，共 24 次，尚未算最后的数据访问。这是为理解提问而列的假设，不是讲者给出的实测值。

**学生追问既然如此，为何 AWS 看起来仍很快。** 讲者的判断是，硬件辅助虚拟化再加上高效的设备方案，能够使整体开销保持较低，接近真实机器。这里是课堂对工程实践的解释，并非对某项云产品做了实测。

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5580" title="从 93:00 打开原片（新标签页，原站可能有声音）">93:00</a>–96:00　影子页表一定要重建吗？缓存与增量更新

学生回到[前面合成影子表的软件方案](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t2340)：VMM 是否真的要创建一张影子页表？每次切换是否都重新生成，还是可以记住旧版本？

讲者回答两点。第一，影子表确实是实际存在的页表，因为真实 MMU 要用它直接翻译 guest 普通内存访问，不能只把两张逻辑表留在软件里而不提供硬件可用的映射。

第二，实际实现完全可以缓存和复用。若发现 guest 只改了一个 PTE，聪明的 VMM 可以只更新对应部分；切换到另一个虚拟机时，也可以保留暂时不运行 guest 的影子表，回来时继续使用，而不是每次丢弃。

guest 内部还有多个进程和页表，VMM 能看到 guest 的页表根切换，也就可能维护多份相关影子表。如何追踪、缓存和保持一致，确实曾经耗费很多工程工作。EPT 的意义之一正是把这部分组合工作交给硬件，让软件不必为每个 guest 地址空间都自己合成完整映射。

约 95:51，课堂出现告别，但录像还没有结束；随后还有关于 GC 收敛性的最后一个问题。

<span class="lecture-point" id="t5760" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/R8obXHAIPY0?t=5760" title="从 96:00 打开原片（新标签页，原站可能有声音）">96:00</a>–97:28　GC 会不会永远追着 dirty pages 跑

**学生问：**[刚才的 GC](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4860) 扫描完发现 dirty pages，再扫一遍又有新的 dirty pages，这个过程会不会一直继续下去？

**讲者回答：** 这是实际需要解决的问题。在这里讨论的策略中，先让 GC 完成一轮并发扫描，然后暂停其他应用线程。暂停后再检查 dirty pages、重扫相关对象，此时没有其他线程继续制造新的改写，因此可以完成收尾、形成可回收对象集合，再恢复此前暂停的线程。

这解释了“并发垃圾回收”不等于“整个周期绝无暂停”。主要扫描可以与应用并发，但最后仍可能用一个停止其他线程的阶段保证完成。本讲只交代这个收尾思路，没有展开 Boehm GC 所有算法细节；讲者也说明 Dune 论文没有篇幅完整解释 GC。

最后是简短的感谢和告别。原始自动字幕最后一条延伸到 97:30.159，超过视频元数据时长 97:28；本页按实际视频时长封顶，不把超出的字幕持续时间当成另有内容。

## 来源与校订说明

- Robert Morris，*6.S081 Fall 2020 Lecture 19: Virtual Machines*；课程官方课表所链视频，David Morejon 频道，2020-11-16 发布，97:28。视频 ID：`R8obXHAIPY0`。论文对照使用 Belay 等人的 OSDI 2012 版《Dune》，与 2020 年课堂板书分列。
- 文字依据为英文原语言 ASR（`en-orig`），无人工英文字幕；全部 2,642 条已读。窗口按字幕起始时间与语义组织，不是精确逐句对齐。开头 0–2.800 秒无字幕。
- 本页用自主组织的中文说明保留讲授次序、推导和问答；未全片听音，未逐帧复核。原 ASR、规范化字幕与校订记录分开保存。
- 官方 `l-vmm.txt` 用于核对专名和机制。讲义含性能表讨论，但本片未讲这些实验结果；它们放在[课程资料](#/c/mit-6.s081-2020/lec/lec19?v=materials)，不伪造课堂讲授。
- 课堂主要是板书与问答，没有可据字幕确认的现场代码运行。本页的 RISC-V 指令写法用于说明其含义；不能把前半课的软件 RISC-V 方案、后半课的 x86 VT-x 与 Dune 混作一种 ISA。
- 固定 xv6 参考快照不等于录课工作树；未运行 xv6 实验或 Dune 评测。概念提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec19?v=notes)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 19 讲实录](https://youtu.be/R8obXHAIPY0)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
