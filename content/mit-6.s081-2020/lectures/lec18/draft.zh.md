---
source: MIT 6.S081 Fall 2020 LEC18；英文自动字幕 dM9PLdaTpnA
video: "6.S081 Lecture 18: OS Organization · 94:19"
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 32 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 18 讲 · 操作系统组织：中文译稿

同一个 `read`，可以在内核里一路调用到磁盘驱动，也可以由几个用户态服务传递消息。Robert Morris 先画这两条路，再追问：假如把整个 Linux 做成一个服务，一次最短的系统调用要多走几步，真实程序又会慢多少？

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

## 为什么把这些功能放在同一个内核里？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　先问内核究竟应当做什么

Robert 在确认大家能听到之后，说明今天主要讨论微内核，但先要回到一个此前学习 xv6 时容易忽略的问题：**为什么内核要提供现在这组功能？** 学习 xv6 时，我们通常接受 Unix 的系统调用、抽象和内部组件，然后研究怎样实现；现在则要把这些目标本身拿出来审视。

内核也可以看成程序员的开发平台。不同程序员喜欢不同接口，不同应用需要的基础设施也不一样。因此，这场讨论很难得到一个对所有人都最好的答案。不过，比较不同答案，仍然能帮助我们理解设计中的取舍。

传统路线的代表是 Unix、Linux 和 xv6。Robert 用 **monolithic，单体式** 来概括它们：内核是一个大程序，各种功能都在里面完成。这里的“大”不仅指代码行数，更是指它承担了很多种工作。

<section class="lecture-slide rag-ppt" id="s0161" aria-labelledby="s0161-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0161-original" title="手写板书 02:41 · 先把单体内核当作比较对象"><img src="assets/screen.local/s081-18-s0161.webp" width="1210" height="305" alt="手写板书 02:41：纸上方是今天的主题 MICROKERNELS，第一行绿字却写着 MONOLITHIC。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=161" title="从 02:41 打开原片（新标签页，原站可能有声音）" aria-label="从 02:41 打开原片（新标签页，原站可能有声音）"><time>02:41</time></a></div></header>
<div>
<h4 id="s0161-title">先把单体内核当作比较对象</h4>
<p>纸上方是今天的主题 <code>MICROKERNELS</code>，第一行绿字却写着 <code>MONOLITHIC</code>。要判断哪些工作能移出去，先得说清 Unix 为什么愿意把它们放在一起。</p>
</div>
</div>
</div>
</section>

这一路线有一个鲜明特点：给应用提供能力很强的抽象。例如，应用面对的是文件、目录和文件描述符，而不是磁盘硬件。实现文件系统很复杂，但应用得到的是方便使用的接口。接下来的问题便是：把这么多能力集中在内核里，有什么好处，又会带来什么代价？

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　强抽象带来可移植性，也集中资源管理

文件系统抽象首先让程序摆脱具体设备。磁盘换品牌、机械硬盘换成 SSD，甚至文件来自网络，程序仍然使用相似的文件与目录接口。不必每换一种硬件就改应用，这就是高层抽象的可移植性收益。

地址空间也一样：Unix 给程序一个可使用的虚拟地址空间，而不是让它直接操作 MMU。复杂性留在实现内部，接口保持相对简单。xv6 的文件描述符尤其直观——调用者只做 `read` 和 `write`，背后却可能有文件系统、磁盘布局、驱动等一长串工作。

<section class="lecture-slide rag-ppt" id="s0292" aria-labelledby="s0292-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0292-original" title="手写板书 04:52 · 文件系统替应用藏起了什么？"><img src="assets/screen.local/s081-18-s0292.webp" width="1273" height="416" alt="手写板书 04:52：从 FS 往下读：PORTABILITY 是换设备时还能用同一个程序，HIDE COMPLEXITY 是写程序时不必知道块号和磁盘布局。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=292" title="从 04:52 打开原片（新标签页，原站可能有声音）" aria-label="从 04:52 打开原片（新标签页，原站可能有声音）"><time>04:52</time></a></div></header>
<div>
<h4 id="s0292-title">文件系统替应用藏起了什么？</h4>
<p>从 <code>FS</code> 往下读：<code>PORTABILITY</code> 是换设备时还能用同一个程序，<code>HIDE COMPLEXITY</code> 是写程序时不必知道块号和磁盘布局。两者有关，却是从不同角度看同一个接口。</p>
</div>
</div>
</div>
</section>

抽象还让内核掌握资源分配的主动权。哪些内存空闲、磁盘哪部分已经被使用，都由内核维护；应用不用自己协调这些事情。若每个程序都能自行判定某个磁盘区域是否空闲，就可能把另一个程序的数据覆盖掉。

因此，资源管理不仅是方便编程，也是共享、可靠性与安全的基础。问题在于，简单接口不等于简单实现：越多复杂工作交给内核，它就越容易变成一个庞大而复杂的程序。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　集成为什么方便：以 exec 为例

单体内核中的文件系统、内存分配器、调度器和虚拟内存系统，都在同一个程序里。它们能直接使用彼此的数据结构，这使跨越多个子系统的功能比较容易实现。

`exec` 就不是单纯属于文件系统或虚拟内存的一件事。它要读取磁盘上的可执行文件，又要分配内存、建立新程序的地址空间。若两个部分被严格隔开，中间需要专门的协作接口；在 xv6 或 Linux 的单体结构里，两边就在同一个内核中，调用起来直接得多。

<section class="lecture-slide rag-ppt" id="s0411" aria-labelledby="s0411-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0411-original" title="手写板书 06:51 · 简单接口背后要有一本共同的账"><img src="assets/screen.local/s081-18-s0411.webp" width="1296" height="556" alt="手写板书 06:51：左侧的线把 BIG 和下面三项连了起来。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=411" title="从 06:51 打开原片（新标签页，原站可能有声音）" aria-label="从 06:51 打开原片（新标签页，原站可能有声音）"><time>06:51</time></a></div></header>
<div>
<h4 id="s0411-title">简单接口背后要有一本共同的账</h4>
<p>左侧的线把 <code>BIG</code> 和下面三项连了起来。最末一项 <code>RESOURCE MGMT</code> 要求有人掌握全局分配情况。装载程序时，文件系统和内存管理器正好都要参与，所以这里拿 <code>exec</code> 来检验集成的好处。</p>
</div>
</div>
</div>
</section>

另一个方便之处是权限。xv6 内核代码运行在 supervisor mode，内部函数不会突然遇到“这部分内核没有权限访问那部分数据”的边界。所有代码都处于高权限环境，对内核开发者来说很省事；而内核开发者构建的强抽象，又方便了应用开发者。

不过，同样的结构也意味着大量互相依赖。Linux 不同部分能查看彼此的状态，容易写出功能，也容易形成复杂关系。Robert 从这里转向批评：如果整个内核既大又紧密关联，理解和维护它就会变得困难。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　复杂性、通用性与一个字节的管道开销

大程序不可避免会有 bug。放在内核中，某些 bug 不只让一个应用失败，还可能成为突破系统安全的入口。因此，“代码很多、关系复杂、权限很高”这一组合值得担忧。

<section class="lecture-slide rag-ppt" id="s0629" aria-labelledby="s0629-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0629-original" title="手写板书 10:29 · 从规模推到安全，中间隔着哪几步？"><img src="assets/screen.local/s081-18-s0629.webp" width="1397" height="277" alt="手写板书 10:29：板书从 BIG 经 COMPLEX 指向 BUGS，再问安全后果。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=629" title="从 10:29 打开原片（新标签页，原站可能有声音）" aria-label="从 10:29 打开原片（新标签页，原站可能有声音）"><time>10:29</time></a></div></header>
<div>
<h4 id="s0629-title">从规模推到安全，中间隔着哪几步？</h4>
<p>板书从 <code>BIG</code> 经 <code>COMPLEX</code> 指向 <code>BUGS</code>，再问安全后果。程序大本身不是漏洞；关键是复杂的代码若有错，出错时又握着整个内核的权限，受影响的可能远不止调用者。</p>
</div>
</div>
</div>
</section>

Linux 又是极其通用的系统：手机、桌面、笔记本、服务器、路由器都可能使用它。能支持这么多场景当然是优点，但也让内核积累了许多功能。一个 Web 服务器通常不需要复杂声卡支持，却运行在同一个追求广泛适用性的体系上。

Robert 并不是说 Linux 一定慢，而是提出疑问：**对某一种特定工作，它是否已经做到可能达到的最快？** 只实现一两个功能的程序，可以集中优化很少的路径；需要支持上千种情况时，就难得多。

他用管道举例：即使只是从一个进程向另一个进程传一个字节，xv6 也会执行相当多的代码，包括缓冲、锁，可能还有 sleep/wakeup，以及调度和上下文切换。这些机制都有用途，但未必都是“传一个字节”在特定使用方式下的最低必要成本。

<section class="lecture-slide rag-ppt" id="s0709" aria-labelledby="s0709-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0709-original" title="手写板书 11:49 · “通用”为什么可能拖慢一条很短的路径？"><img src="assets/screen.local/s081-18-s0709.webp" width="1393" height="375" alt="手写板书 11:49：GENERAL-PURPOSE → SLOW 是有待检验的担心。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=709" title="从 11:49 打开原片（新标签页，原站可能有声音）" aria-label="从 11:49 打开原片（新标签页，原站可能有声音）"><time>11:49</time></a></div></header>
<div>
<h4 id="s0709-title">“通用”为什么可能拖慢一条很短的路径？</h4>
<p><code>GENERAL-PURPOSE → SLOW</code> 是有待检验的担心。想想一个字节的管道通信：在通用实现里，数据很少也仍得面对缓冲、锁和可能的阻塞。它没有说每个 Linux 负载都慢。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　接口也会把设计决定固定下来

管道的例子说明，通用抽象有自己的成本。另一类问题是：内核选择了一种接口之后，应用即便不喜欢，也常常只能接受。

例如，Unix 的 `wait` 允许父进程等待自己的子进程；如果你想等孙进程或一个无关进程，就不能直接使用同一接口完成。又如，应用可以改变自己的地址空间，但一般不能像操作自己的映射那样，替另一个受它管理的进程随意安排映射。

数据库是更有性能意味的例子。数据库知道自己的 B-tree 如何访问，也可能知道怎样在磁盘上安排树节点更快。但当它把数据写入普通文件时，文件系统并不知道这些字节构成 B-tree，也未必采用数据库最希望的布局。应用获得了文件接口的便利，却丢掉一部分决定底层布局的自由。

这引出 1990 年代受到重视的 **extensibility，可扩展性**：能否让应用改变系统提供服务的方式，甚至动态加入新的实现？传统大内核过去往往缺少适合这种需求的机制，程序只能接受既有实现。微内核是针对这些问题发展起来的一条路线，但并非唯一一条。

<section class="lecture-slide rag-ppt" id="s0894" aria-labelledby="s0894-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0894-original" title="手写板书 14:54 · 固定下来的设计还能换吗？"><img src="assets/screen.local/s081-18-s0894.webp" width="1395" height="539" alt="手写板书 14:54：把 DESIGN BAKED IN 与 EXTENSIBILITY 连读。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=894" title="从 14:54 打开原片（新标签页，原站可能有声音）" aria-label="从 14:54 打开原片（新标签页，原站可能有声音）"><time>14:54</time></a></div></header>
<div>
<h4 id="s0894-title">固定下来的设计还能换吗？</h4>
<p>把 <code>DESIGN BAKED IN</code> 与 <code>EXTENSIBILITY</code> 连读。数据库知道树的访问顺序，不等于能要求文件系统按这个顺序分配磁盘块。后一个词问的是应用有没有办法改变这项决定。</p>
</div>
</div>
</div>
</section>

## 把一次读盘拆成一串服务请求

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　微内核的基本图景

微内核不是一个具体产品的名字，而是一类设计思路。许多研究团队沿着这条路线建造了不同系统；其思想有很早的渊源，在 1980 年代中后期成为热门研究方向。

基本设想是，把真正留在内核里的东西缩到很少：能够运行任务、线程，以及让它们通过 **IPC，进程间通信** 交换消息。文件系统等其余能力，改由用户态服务进程实现。

<section class="lecture-slide rag-ppt" id="s1018" aria-labelledby="s1018-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1018-original" title="手写板书 16:58 · 极小内核先留下两件事"><img src="assets/screen.local/s081-18-s1018.webp" width="1048" height="302" alt="手写板书 16:58：在 TINY KERNEL 下方，IPC 和 TASKS 各占一行。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1018" title="从 16:58 打开原片（新标签页，原站可能有声音）" aria-label="从 16:58 打开原片（新标签页，原站可能有声音）"><time>16:58</time></a></div></header>
<div>
<h4 id="s1018-title">极小内核先留下两件事</h4>
<p>在 <code>TINY KERNEL</code> 下方，<code>IPC</code> 和 <code>TASKS</code> 各占一行。任务提供彼此独立的运行环境，消息提供受控的往来；没有这两项，搬出去的服务也无从协作。</p>
</div>
</div>
</div>
</section>

Robert 画出的结构里，上层既有编辑器 `vi`、编译器、窗口系统这些应用，也有文件系统服务器、磁盘驱动服务器、网络协议处理以及负责分页技巧的服务。它们都在用户空间。底下的微内核负责让这些执行实体运行、隔离，并为它们传递消息。

<section class="lecture-slide rag-ppt" id="s1079" aria-labelledby="s1079-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1079-original" title="手写板书 17:59 · 文件系统和编辑器在横线的同一边"><img src="assets/screen.local/s081-18-s1079.webp" width="1275" height="730" alt="手写板书 17:59：上排左边的 vi、cc、X 是应用，右侧的 FS、DISK、NET 是服务。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1079" title="从 17:59 打开原片（新标签页，原站可能有声音）" aria-label="从 17:59 打开原片（新标签页，原站可能有声音）"><time>17:59</time></a></div></header>
<div>
<h4 id="s1079-title">文件系统和编辑器在横线的同一边</h4>
<p>上排左边的 <code>vi</code>、<code>cc</code>、<code>X</code> 是应用，右侧的 <code>FS</code>、<code>DISK</code>、<code>NET</code> 是服务。它们都在 <code>U</code> 区；横线以下才是微内核。这里画的是一种多服务器设计，还不是论文移植 Linux 的布局。</p>
</div>
</div>
</div>
</section>

这里不是取消文件系统或驱动，而是改变其所在位置与调用方式。需要写时复制或文件映射之类功能时，也可以安排用户态服务完成相关策略；后面会具体解释，内核怎样把缺页事件交给它们。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　沿着一次读文件请求看服务协作

编辑器要读文件，可以通过 IPC 给文件系统服务器发请求。文件服务器理解目录、文件和磁盘块之间的关系；若数据还不在内存，它再给磁盘驱动服务器发消息。驱动操作磁盘硬件，取得磁盘块后回复文件服务器，文件服务器最终把所需数据交还编辑器。

<section class="lecture-slide rag-ppt" id="s1113" aria-labelledby="s1113-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1113-original" title="手写板书 18:33 · 先追请求：vi 找谁读盘？"><img src="assets/screen.local/s081-18-s1113.webp" width="1258" height="731" alt="手写板书 18:33：从 vi 向下走，经过 IPC 才能到 FS。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1113" title="从 18:33 打开原片（新标签页，原站可能有声音）" aria-label="从 18:33 打开原片（新标签页，原站可能有声音）"><time>18:33</time></a></div></header>
<div>
<h4 id="s1113-title">先追请求：vi 找谁读盘？</h4>
<p>从 <code>vi</code> 向下走，经过 <code>IPC</code> 才能到 <code>FS</code>。若缺磁盘块，文件服务器还得再走一趟下层去找 <code>DISK</code>。横向看似相邻的两个方框，并不能像同一个程序里的函数那样直接调用。</p>
</div>
</div>
</div>
</section>

这条路径中，很多事情发生在用户态，但并不意味着不经过内核。进程之间发消息，仍由微内核提供受控的通信机制。关键区别是，微内核不解释文件名、不实现文件系统，也不必包含完整网络栈或每一种设备驱动。

<section class="lecture-slide rag-ppt" id="s1198" aria-labelledby="s1198-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1198-original" title="手写板书 19:58 · 再追回程：谁把数据交还给编辑器？"><img src="assets/screen.local/s081-18-s1198.webp" width="1258" height="727" alt="手写板书 19:58：vi 和 FS 下方都多了回程线。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1198" title="从 19:58 打开原片（新标签页，原站可能有声音）" aria-label="从 19:58 打开原片（新标签页，原站可能有声音）"><time>19:58</time></a></div></header>
<div>
<h4 id="s1198-title">再追回程：谁把数据交还给编辑器？</h4>
<p><code>vi</code> 和 <code>FS</code> 下方都多了回程线。驱动回答的是“哪个块读完了”，文件服务器才知道哪些字节是编辑器要的。下方反复经过的微内核负责传递，不负责解释文件。</p>
</div>
</div>
</div>
</section>

内核因而可以小得多，优化工作也更集中，例如把 IPC 做得很快。Robert 随后联系实际使用：按他在 2020 年课堂中的介绍，L4 家族的后代存在于手机中的专用控制器等嵌入式环境，也提到 iPhone 中管理敏感密钥的专用 enclave 处理器。

这些场景运行的工作较专门，不一定需要 Linux 那么复杂的通用服务。另一条影响路径则是把“用户态服务器加 IPC”的思想吸收到普通操作系统中。Robert 以自己授课所用的 macOS 为例：它虽然有完整的大内核，也支持用户进程之间以服务方式协作。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　小内核的吸引力：清晰、验证与优化

在确认大家理解微内核的结构之后，Robert 讨论人们希望从中获得什么。第一项很难直接测量：设计审美。比起把大量不相干功能都塞进一个巨大的程序，少量职责清楚的核心机制显得更集中、更容易理解。

更具体的希望是安全性。代码少，潜在 bug 可能就少，攻击者能利用的错误也可能减少。再进一步，小内核有机会接受形式化验证。课堂提到 L4 后代 seL4：这类工作说明，在规模受控的系统上，可以证明实现满足明确的性质。

这里不能把“内核验证”听成整台机器和全部应用都没有 bug。Robert 的论证重点是规模：人们能对相对小的程序做深入验证，却很难对一个极其庞大的通用内核做同样的工作。

<section class="lecture-slide rag-ppt" id="s1425" aria-labelledby="s1425-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1425-original" title="手写板书 23:45 · 可验证不等于已经验证了全部软件"><img src="assets/screen.local/s081-18-s1425.webp" width="1148" height="262" alt="手写板书 23:45：两条 small 箭头分别落到 secure 和 verifiable；第二条旁边写的是 seL4。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1425" title="从 23:45 打开原片（新标签页，原站可能有声音）" aria-label="从 23:45 打开原片（新标签页，原站可能有声音）"><time>23:45</time></a></div></header>
<div>
<h4 id="s1425-title">可验证不等于已经验证了全部软件</h4>
<p>两条 <code>small</code> 箭头分别落到 <code>secure</code> 和 <code>verifiable</code>；第二条旁边写的是 <code>seL4</code>。能证明的性质要看具体实现、规格和假设，不能把后代 seL4 的证明倒推给论文中的 L4 或上面的 Linux。</p>
</div>
</div>
</div>
</section>

小还可能帮助性能优化。目标代码较少，开发者能集中精力；而如果内核本来就没有实现某个复杂功能，应用也不必因为经过共同路径而承担它的所有成本。下一段会接着讨论，减少功能还会给应用留下哪些选择空间。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　把服务移到用户态能换来什么

较小的内核通常固定了较少的高级策略，应用因而可能拥有更多自由。不过 Robert 特别提醒：这些是人们追求的收益，**不是一采用微内核就必然实现的结果**。

<section class="lecture-slide rag-ppt" id="s1493" aria-labelledby="s1493-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1493-original" title="手写板书 24:53 · 少做一些，给谁留下选择？"><img src="assets/screen.local/s081-18-s1493.webp" width="1121" height="401" alt="手写板书 24:53：新增的 fast 和 more flexible 是两个不同的目标。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1493" title="从 24:53 打开原片（新标签页，原站可能有声音）" aria-label="从 24:53 打开原片（新标签页，原站可能有声音）"><time>24:53</time></a></div></header>
<div>
<h4 id="s1493-title">少做一些，给谁留下选择？</h4>
<p>新增的 <code>fast</code> 和 <code>more flexible</code> 是两个不同的目标。前者关心一条常走的路径有多短；后者关心被内核省掉的策略，能否由应用或服务按需要补上。</p>
</div>
</div>
</div>
</section>

用户态服务器可能推动模块化。把文件服务、设备服务等分别实现，开发者必须更清楚地界定服务之间的关系。与改动内核相比，修改或替换某个用户态服务也可能容易一些，这为定制提供了空间。

故障处理同样如此。内核发生野指针写入后，系统往往无法确定哪些内部状态已损坏，只能 panic 或重启。如果出错的是独立服务，理想情况下只会终止这个服务，其他部分仍保持完整，随后可以尝试重启它。课堂尤其强调驱动：驱动是内核 bug 的重要来源，把它们移出内核可能减少整个内核被带倒的机会。

最后，微内核之上可以有不止一种操作系统服务环境。它本身做得很少，但可以由一个 Unix 服务进程向应用提供熟悉的接口，甚至在同一机器上支持多个这样的环境。这正逐渐接近当天论文的主题：把 Linux 作为 L4 上的一个服务来运行。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　难题：最小接口必须足够强大

<section class="lecture-slide rag-ppt" id="s1639" aria-labelledby="s1639-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1639-original" title="手写板书 27:19 · 让服务可替换，也让故障有边界"><img src="assets/screen.local/s081-18-s1639.webp" width="937" height="322" alt="手写板书 27:19：沿着 user level 一组向下看：模块化、定制和健壮性都与隔离有关。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1639" title="从 27:19 打开原片（新标签页，原站可能有声音）" aria-label="从 27:19 打开原片（新标签页，原站可能有声音）"><time>27:19</time></a></div></header>
<div>
<h4 id="s1639-title">让服务可替换，也让故障有边界</h4>
<p>沿着 <code>user level</code> 一组向下看：模块化、定制和健壮性都与隔离有关。底下另写的 <code>O/S personalities</code> 把粒度放大了：还可以让一个服务提供整套 Unix 语义。</p>
</div>
</div>
</div>
</section>

要设计微内核，第一件困难的事不是简单删代码，而是选择一组最小却有用的接口。太复杂违背“小”的目标；太弱则无法在上面构造完整系统。

例如，最终系统仍要运行程序，可能仍希望支持 `fork`、`exec`、写时复制和文件映射。底层内核却不知道文件是什么。于是问题变成：怎样通过线程、地址空间和消息等原语，让用户态代码组合出这些高级操作？“内核不实现 exec”不等于整个系统可以没有 exec。

此外，被移走的功能并不会自动出现。还必须编写那些文件服务器、驱动和其他服务，并解决它们如何合作的问题。一个小内核后面仍然可能跟着大量操作系统代码。

性能是第三个挑战。系统调用、服务之间的调用、缺页处理、硬件通知，都可能带来 IPC。若每次通信都很贵，拆分服务之后的总开销会很快累积。因此，IPC 是否能快到足以支撑实际系统，是微内核必须回答的问题。

<section class="lecture-slide rag-ppt" id="s1798" aria-labelledby="s1798-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1798-original" title="手写板书 29:58 · 把 exec 和 fork 放到接口问题下面"><img src="assets/screen.local/s081-18-s1798.webp" width="1208" height="439" alt="手写板书 29:58：横线下的 minimum syscall API? 才是问题；exec()、fork() 是待实现的上层能力，并非已经列入微内核的调用清单。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1798" title="从 29:58 打开原片（新标签页，原站可能有声音）" aria-label="从 29:58 打开原片（新标签页，原站可能有声音）"><time>29:58</time></a></div></header>
<div>
<h4 id="s1798-title">把 exec 和 fork 放到接口问题下面</h4>
<p>横线下的 <code>minimum syscall API?</code> 才是问题；<code>exec()</code>、<code>fork()</code> 是待实现的上层能力，并非已经列入微内核的调用清单。即使接口选好了，余下的操作系统也还要有人写。末行又追问 <code>IPC speed?</code>：一次文件访问究竟要跨几道边界？</p>
</div>
</div>
</div>
</section>

## L4 的小接口如何托起地址空间和线程

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　L4 是一个具体答案，不代表所有版本

单体结构的优势还不只在于少几次消息传递。文件系统和虚拟内存紧密集成时，可能出现跨模块优化机会；拆成不同服务或分成内核、用户态之后，这些机会是否还存在，也需要评估。

接下来 Robert 聚焦 L4。它是微内核路线的一个代表，但长期以来经历了许多改版和重新实现。课堂介绍的是他对 1997 年论文时代设计的理解，不能不加区分地套到所有现代 L4 后代上。

> 编者定位：论文主实验使用 L4 第 2 版，L4Linux 基于 Linux 2.0.21；以 Mach 为底层的 MkLinux 基于 Linux 2.0.28。它们不是今天的 Linux 或 seL4。

作为“很小”的直观比较，他给出当时设计约 7 个系统调用、约 13,000 行代码的量级。相比之下，课堂所说的当代 Linux 有三百多个系统调用，xv6 也有 21 个。xv6 内核的代码量还更小，但它是有意删减功能的教学系统。

<section class="lecture-slide rag-ppt" id="s1979" aria-labelledby="s1979-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1979-original" title="手写板书 32:59 · 七个系统调用要用多少代码？"><img src="assets/screen.local/s081-18-s1979.webp" width="682" height="311" alt="手写板书 32:59：7 sys calls 数的是接口，13,000 LOC 数的是实现规模。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1979" title="从 32:59 打开原片（新标签页，原站可能有声音）" aria-label="从 32:59 打开原片（新标签页，原站可能有声音）"><time>32:59</time></a></div></header>
<div>
<h4 id="s1979-title">七个系统调用要用多少代码？</h4>
<p><code>7 sys calls</code> 数的是接口，<code>13,000 LOC</code> 数的是实现规模。它们是讲者给这代 L4 的近似描述，不是对某个现代源码树的统计，也不能据此断定每个入口都很简单。</p>
</div>
</div>
</div>
</section>

这些数字用于帮助理解设计规模，不是在说“系统调用越少越好”。有些 L4 调用本身并不简单，更重要的是：用这少量机制，到底能组合出哪些系统行为？

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　task、thread、address space 和 IPC

L4 中的 **task** 可以先近似理解为一个拥有地址空间的执行容器。与 xv6 的普通进程不同，一个 task 里允许多个 thread。它们在同一地址空间中执行，但分别有自己的执行状态；内核负责调度这些线程。

<section class="lecture-slide rag-ppt" id="s2056" aria-labelledby="s2056-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2056-original" title="手写板书 34:16 · 一个地址空间里有几条执行线？"><img src="assets/screen.local/s081-18-s2056.webp" width="589" height="404" alt="手写板书 34:16：左上小框标 TASK 和 A.S.，里面画出多条线，下方标 THREADS。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2056" title="从 34:16 打开原片（新标签页，原站可能有声音）" aria-label="从 34:16 打开原片（新标签页，原站可能有声音）"><time>34:16</time></a></div></header>
<div>
<h4 id="s2056-title">一个地址空间里有几条执行线？</h4>
<p>左上小框标 <code>TASK</code> 和 <code>A.S.</code>，里面画出多条线，下方标 <code>THREADS</code>。地址空间规定哪些内存可见，线程才有各自的寄存器和执行位置。</p>
</div>
</div>
</div>
</section>

多线程既是程序组织工具，也是利用多处理器并行性的基础。Robert 在这里没有确定论文当时的 L4 是否已经支持多核硬件，因此讲的是线程抽象的作用，不是报告论文做过多核测量。

IPC 以线程为端点。线程有标识符，发送者提供目标线程的 ID，以及想发送的字节。内核知道的是地址空间、线程和通信，不知道这些字节是在表达“打开文件”还是别的服务请求。

<section class="lecture-slide rag-ppt" id="s2116" aria-labelledby="s2116-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2116-original" title="手写板书 35:16 · 消息从一个线程发给另一个线程"><img src="assets/screen.local/s081-18-s2116.webp" width="922" height="738" alt="手写板书 35:16：从左框往下，折过标 L4 的横线，再沿 IPC 走进右框。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2116" title="从 35:16 打开原片（新标签页，原站可能有声音）" aria-label="从 35:16 打开原片（新标签页，原站可能有声音）"><time>35:16</time></a></div></header>
<div>
<h4 id="s2116-title">消息从一个线程发给另一个线程</h4>
<p>从左框往下，折过标 <code>L4</code> 的横线，再沿 <code>IPC</code> 走进右框。箭头跨过两个 task 的地址空间；传送时指定的是接收线程，不是把右边整个地址空间交给发送者。</p>
</div>
</div>
</div>
</section>

课堂接着按功能列出接口：创建线程，并指定它所属的 task；在相应情况下建立新的 task；发送和接收消息；安排页映射。这里不是逐项抄录七个系统调用的正式签名，而是在解释它们承担什么工作。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　用映射消息启动任务，把中断和缺页交给服务

映射操作的特别之处，是它可以影响另一 task 的地址空间。拥有相应权限、并满足接收条件时，发送方可以通过特殊 IPC，把自己持有的页映射给目标。不是让任意进程写别人页表，而是由内核解释这种消息并执行受控操作。

Robert 用新建任务解释组合过程：先创建线程及地址空间，此时里面还没有可用程序内存；再把准备好的代码页、数据页映射进去；最后通过启动消息提供程序计数器和栈指针，让线程从指定位置开始运行。这样，无需在微内核里放入一个完整的 Unix `exec`。

<section class="lecture-slide rag-ppt" id="s2243" aria-labelledby="s2243-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2243-original" title="手写板书 37:23 · 新建一个框，还得让它有页可用"><img src="assets/screen.local/s081-18-s2243.webp" width="1348" height="992" alt="手写板书 37:23：右侧清单已添上 MAPPINGS，中间的新 task 里也添了一个小格。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2243" title="从 37:23 打开原片（新标签页，原站可能有声音）" aria-label="从 37:23 打开原片（新标签页，原站可能有声音）"><time>37:23</time></a></div></header>
<div>
<h4 id="s2243-title">新建一个框，还得让它有页可用</h4>
<p>右侧清单已添上 <code>MAPPINGS</code>，中间的新 task 里也添了一个小格。用消息建立映射时，发送方要持有对应的页，接收方也得同意；内核才会把那个格子落实到受保护的映射。</p>
</div>
</div>
</div>
</section>

用户态驱动需要操作硬件。课堂说明，有权限的 task 可以访问设备控制寄存器；Robert 没有在这里展开初始授权和映射的具体实现。驱动还可以要求把某个设备的中断变成发给自己的 IPC。微内核只需知道中断该通知哪个线程，不必理解设备协议。

<section class="lecture-slide rag-ppt" id="s2339" aria-labelledby="s2339-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2339-original" title="手写板书 38:59 · 驱动访问设备，内核转交中断"><img src="assets/screen.local/s081-18-s2339.webp" width="586" height="215" alt="手写板书 38:59：右边分两行写 DEV ACCESS 和 INTR → IPC。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2339" title="从 38:59 打开原片（新标签页，原站可能有声音）" aria-label="从 38:59 打开原片（新标签页，原站可能有声音）"><time>38:59</time></a></div></header>
<div>
<h4 id="s2339-title">驱动访问设备，内核转交中断</h4>
<p>右边分两行写 <code>DEV ACCESS</code> 和 <code>INTR → IPC</code>。前者关乎谁能操作设备，后者关乎设备有事时谁得到通知。把中断变成消息，仍然需要微内核先接住硬件事件。</p>
</div>
</div>
</div>
</section>

缺页也可以走同一路线。一个 task 的线程发生 page fault，L4 把通知送给指定的 **pager**。按论文 §3 更精确的说法，关联 pager 的单位是线程，不能从课堂按 task 画的简图推出同一 task 的所有线程只能用一个 pager。于是，决定如何处理缺页的代码可以在另一个用户态服务中。这为延迟分配、写时复制等机制留下了入口。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　线程切换仍然熟悉，缺页处理的位置变了

L4 不提供文件系统、Unix `fork`、`exec`、管道、完整设备驱动或网络栈。应用需要它们时，要依靠库或用户态服务实现。小内核并不是隐藏着另一个完整 Unix。

但线程调度本身与已经学过的机制很相似。内核保存每个线程的寄存器状态；选中线程后，恢复状态、安排地址空间，然后进入用户态。运行一段时间后，定时器中断、主动让出 CPU 或等待 IPC，都可能让控制权返回内核。

内核随后保存当前线程状态，选择另一个可运行线程，恢复它的寄存器和映射，再让它执行。定时器是微内核必须知道的一种硬件机制，因为它与 CPU 的复用直接相关。不能因为驱动可以移到用户态，就认为内核完全不参与任何中断处理。

Robert 再次写下 pager 的工作入口：缺页发生后，线程陷入内核，内核把故障转成 IPC。消息告诉 pager 哪个线程出了问题、故障地址是什么。下一步由 pager 决定如何修复，而不是由微内核内置一套文件映射或写时复制策略。

<section class="lecture-slide rag-ppt" id="s2517" aria-labelledby="s2517-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2517-original" title="手写板书 41:57 · 缺页时，谁决定下一页从哪里来？"><img src="assets/screen.local/s081-18-s2517.webp" width="1290" height="713" alt="手写板书 41:57：右侧新画的 PAGER 和中间的 task 在同一层，下面才是 L4。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2517" title="从 41:57 打开原片（新标签页，原站可能有声音）" aria-label="从 41:57 打开原片（新标签页，原站可能有声音）"><time>41:57</time></a></div></header>
<div>
<h4 id="s2517-title">缺页时，谁决定下一页从哪里来？</h4>
<p>右侧新画的 <code>PAGER</code> 和中间的 task 在同一层，下面才是 <code>L4</code>。缺页先陷入微内核，随后以消息形式交给 pager；究竟是补零页还是读文件，取决于后者掌握的策略。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　pager 的用途与 task、thread 问答

以延迟分配为例，程序访问了一个尚未映射、但按约定应该存在的地址。pager 得到缺页消息后，找到可用内存，借助映射 IPC 把它放进故障线程的地址空间，然后使线程继续。微内核提供机制，用户态 pager 决定这次访问应该得到什么页。

写时复制和文件映射也可以沿这个方向构造。Robert 以此说明灵活性：若普通 Unix 没有某种分页功能，在不修改内核的情况下，用户代码往往很难完整补上；L4 则专门提供了把缺页交给用户代码的结构。讲者也随即收窄“不能实现”的说法，承认并非绝对不可能，而是通常很困难。

**学生问：thread 和 task 到底差在哪里？**

Robert 把 task 对应到 xv6 进程中“内存和地址空间”这一面。xv6 的一个进程只有一条用户执行线；现代系统和 L4 的一个 task 则可以有多条执行线。每条线程通常有自己的栈，但共享这个 task 的地址空间。

<section class="lecture-slide rag-ppt" id="s2683" aria-labelledby="s2683-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2683-original" title="课堂答疑 44:43 · 回答同学时，再看左边的小框"><img src="assets/screen.local/s081-18-s2683.webp" width="541" height="477" alt="课堂答疑 44:43：看 THREADS 上方挤在一起的几条竖线。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2683" title="从 44:43 打开原片（新标签页，原站可能有声音）" aria-label="从 44:43 打开原片（新标签页，原站可能有声音）"><time>44:43</time></a></div></header>
<div>
<h4 id="s2683-title">回答同学时，再看左边的小框</h4>
<p>看 <code>THREADS</code> 上方挤在一起的几条竖线。把一条线暂停并不意味着收回整块地址空间，另一条还可以继续执行。它们通常各有栈，却都能看到这个 task 映射的内存。</p>
</div>
</div>
</div>
</section>

如果硬件有多个核，就能让这些线程在不同核上运行，从而使同一个程序获得并行加速。线程不是地址空间的另一种叫法，而是在地址空间里运行的活动。

## 沿着一条消息，数清一次往返的成本

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　先设计一种直观但慢的 IPC

结束线程问答后，Robert 转回通信性能。微内核会频繁传消息：应用找文件服务、文件服务找驱动、缺页找 pager、中断通知驱动。于是，一个看起来只是底层细节的 IPC，会影响整个架构是否可行。

他先构造一个类似 Unix 管道的实现。假设 P1 要向 P2 发送消息，`send` 的参数包含目标线程 ID 和消息地址。P1 进入内核，内核把消息追加到一个等待队列中，然后让 `send` 返回。

为什么需要队列？因为 P2 可能正在做别的事，例如正在处理另一个客户的请求。让发送者把消息留下，接收者以后再取，是一种自然设计。

<section class="lecture-slide rag-ppt" id="s2871" aria-labelledby="s2871-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2871-original" title="手写板书 47:51 · 先让 P1 把消息留下"><img src="assets/screen.local/s081-18-s2871.webp" width="1211" height="808" alt="手写板书 47:51：P1 的 send(ID, MSG) 下方画了一个小队列，P2 一侧还没有接收动作。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2871" title="从 47:51 打开原片（新标签页，原站可能有声音）" aria-label="从 47:51 打开原片（新标签页，原站可能有声音）"><time>47:51</time></a></div></header>
<div>
<h4 id="s2871-title">先让 P1 把消息留下</h4>
<p><code>P1</code> 的 <code>send(ID, MSG)</code> 下方画了一个小队列，<code>P2</code> 一侧还没有接收动作。队列使发送方有机会先返回，代价是内核必须在这段时间里替双方保管消息。</p>
</div>
</div>
</div>
</section>

实际服务调用通常还需要回复。P1 不仅要发送请求，还想知道结果，因此接下来可能再调用 `receive`，等 P2 的应答。不过为了分析机制，Robert 先只看单向消息如何进入内核缓冲区。这个起点很容易理解，却包含后面要逐项消除的成本。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　异步、有缓冲：一次 RPC 如何走完

P1 的 `send` 先把消息从用户空间复制进内核缓冲区，然后返回。稍后 P2 调用 `receive`，内核从队首取出消息，复制到 P2 给出的地址，并告知发送者是谁。

这称为 **asynchronous，异步**：发送方不必等接收方到达接收点就能返回。也称为 **buffered，有缓冲**：消息先在内核保存，之后再交给目标。两者描述的是这套消息机制，不要和“整个应用没有等待”混为一谈。

<section class="lecture-slide rag-ppt" id="s2964" aria-labelledby="s2964-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2964-original" title="手写板书 49:24 · 异步和有缓冲，分别从哪里看？"><img src="assets/screen.local/s081-18-s2964.webp" width="1252" height="869" alt="手写板书 49:24：左侧 send 有返回自己的箭头，右侧另有一对 recv 箭头，说明两次调用可以错开。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=2964" title="从 49:24 打开原片（新标签页，原站可能有声音）" aria-label="从 49:24 打开原片（新标签页，原站可能有声音）"><time>49:24</time></a></div></header>
<div>
<h4 id="s2964-title">异步和有缓冲，分别从哪里看？</h4>
<p>左侧 <code>send</code> 有返回自己的箭头，右侧另有一对 <code>recv</code> 箭头，说明两次调用可以错开。下半区的小格表示数据有中转处：这是 <code>BUFFERED</code> 描述的部分。</p>
</div>
</div>
</div>
</section>

若要实现请求—应答，可以为两个方向各设一个队列。P1 发送请求后调用接收，回复队列还为空，因此必须睡眠并让出 CPU。在论文使用的单核情境里，P2 才有机会继续执行：接收请求、处理请求、发送回复。

P2 的发送也只是先把回复放入队列并返回。之后 P2 让出 CPU，或被定时器打断，P1 才重新运行，从内核取出回复，回到用户态。这个设计功能完整，却让一次简单往返穿过了很多通用机制。

<section class="lecture-slide rag-ppt" id="s3037" aria-labelledby="s3037-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3037-original" title="手写板书 50:37 · 请求走完一半，返回值还在路上"><img src="assets/screen.local/s081-18-s3037.webp" width="1471" height="548" alt="手写板书 50:37：左下多出的第二个队列留给回复。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3037" title="从 50:37 打开原片（新标签页，原站可能有声音）" aria-label="从 50:37 打开原片（新标签页，原站可能有声音）"><time>50:37</time></a></div></header>
<div>
<h4 id="s3037-title">请求走完一半，返回值还在路上</h4>
<p>左下多出的第二个队列留给回复。沿右边绕回来的线看，P2 发出的答复先进入内核；P1 要等到再获执行机会、完成自己的接收才拿得到它。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　数清成本，再换成同步 rendezvous

一次往返有两次发送、两次接收，共四个系统调用，即八次用户态/内核态边界穿越。请求和回复都先进入内核缓冲区再复制出来，还可能有缓冲区管理、睡眠唤醒、通用调度与上下文切换。

<section class="lecture-slide rag-ppt" id="s3136" aria-labelledby="s3136-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3136-original" title="手写板书 52:16 · 把四次调用分开数"><img src="assets/screen.local/s081-18-s3136.webp" width="1483" height="792" alt="手写板书 52:16：沿 P1、P2 两侧分别数一次发、一次收，每次都要进入和离开内核。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3136" title="从 52:16 打开原片（新标签页，原站可能有声音）" aria-label="从 52:16 打开原片（新标签页，原站可能有声音）"><time>52:16</time></a></div></header>
<div>
<h4 id="s3136-title">把四次调用分开数</h4>
<p>沿 P1、P2 两侧分别数一次发、一次收，每次都要进入和离开内核。圈出的队列还要存放回复。八次跨界并不等于八次切换线程，这两项开销要分开算。</p>
</div>
</div>
</div>
</section>

边界穿越的成本不仅是几条入口指令。切换地址空间可能影响 TLB，执行不同代码又会影响指令缓存和数据缓存。Robert 在这里用“切换页表会扰动缓存”说明常见成本；后面的问答还会回到论文怎样避免部分 TLB 开销。

L4 的快路径首先换成 **同步通信**：发送等待接收，接收等待发送。P1 不能把消息丢进队列后就走；只有 P1 的 send 和 P2 的 receive 都已到达，消息传递才真正发生。

<section class="lecture-slide rag-ppt" id="s3231" aria-labelledby="s3231-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3231-original" title="手写板书 53:51 · 新画法里先找会合的两个端点"><img src="assets/screen.local/s081-18-s3231.webp" width="1388" height="589" alt="手写板书 53:51：SYNCHRONOUS 旁边重新画了 P1 和 P2。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3231" title="从 53:51 打开原片（新标签页，原站可能有声音）" aria-label="从 53:51 打开原片（新标签页，原站可能有声音）"><time>53:51</time></a></div></header>
<div>
<h4 id="s3231-title">新画法里先找会合的两个端点</h4>
<p><code>SYNCHRONOUS</code> 旁边重新画了 P1 和 P2。左边停在 <code>send</code>，右边停在 <code>recv</code>；要让这一次交付完成，两个端点必须都准备好，不能靠消息独自在内核里排队。</p>
</div>
</div>
</div>
</section>

这恰好适合常见的服务器模式：服务器闲下来时已经在等待下一条请求。若 P2 正停在 receive，P1 进入内核发送时，内核已经知道下一步应该把 CPU 交给谁，不必再绕一遍一般性的调度流程。这是下一段直接交接执行权的基础。

## 从直接交接到客户与服务器的会合

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　直接交接、一次复制和寄存器消息

当接收者已经等待时，P1 的 send 可以沿着专门的快路径直接返回到 P2 的用户空间，表现得像 P2 的 receive 刚刚返回。它不是先回 P1、再等通用调度器慢慢选 P2。

课堂把它概括成不需要一次普通的完整上下文切换或通用调度。更准确地说，**执行主体确实从 P1 变成了 P2，但省掉了通用切换路径中的很多工作**；线程状态和隔离要求并没有消失。

<section class="lecture-slide rag-ppt" id="s3277" aria-labelledby="s3277-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3277-original" title="手写板书 54:37 · 进入内核的是 P1，返回的却是 P2"><img src="assets/screen.local/s081-18-s3277.webp" width="797" height="473" alt="手写板书 54:37：沿横线以下的弧线从左往右走：从 P1 的发送入口，直接接到 P2 的接收返回点。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3277" title="从 54:37 打开原片（新标签页，原站可能有声音）" aria-label="从 54:37 打开原片（新标签页，原站可能有声音）"><time>54:37</time></a></div></header>
<div>
<h4 id="s3277-title">进入内核的是 P1，返回的却是 P2</h4>
<p>沿横线以下的弧线从左往右走：从 P1 的发送入口，直接接到 P2 的接收返回点。这个走法要求 P2 已经在等；不需要先返回 P1 再请调度器寻找接收者。</p>
</div>
</div>
</div>
</section>

同步还让通信可以无缓冲：发送者提供源地址，接收者提供目标地址，双方已经会合，内核可以直接从一个用户缓冲区复制到另一个，不必先复制到内核队列、以后再复制出去。

<section class="lecture-slide rag-ppt" id="s3325" aria-labelledby="s3325-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3325-original" title="手写板书 55:25 · 省下的是中转缓冲，不一定是所有复制"><img src="assets/screen.local/s081-18-s3325.webp" width="620" height="319" alt="手写板书 55:25：SYNCHRONOUS 下新写了 UNBUFFERED。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3325" title="从 55:25 打开原片（新标签页，原站可能有声音）" aria-label="从 55:25 打开原片（新标签页，原站可能有声音）"><time>55:25</time></a></div></header>
<div>
<h4 id="s3325-title">省下的是中转缓冲，不一定是所有复制</h4>
<p><code>SYNCHRONOUS</code> 下新写了 <code>UNBUFFERED</code>。两个端点在交接时都在场，因而可以从发送缓冲区直接拷进接收缓冲区。只拷一次仍不同于一次也不拷。</p>
</div>
</div>
</div>
</section>

如果消息足够短，可以更进一步，把内容放进约定的寄存器。快路径刻意保留这些寄存器；内核直接进入 P2 时，消息已经在那里。于是，无需做消息数据的内存到内存复制。这里的收益依赖消息大小和特定调用约定，不是任意长消息都能塞进寄存器。

<section class="lecture-slide rag-ppt" id="s3393" aria-labelledby="s3393-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3393-original" title="手写板书 56:33 · 短消息为什么能少一次复制？"><img src="assets/screen.local/s081-18-s3393.webp" width="1438" height="563" alt="手写板书 56:33：REGISTERS 下面紧接着 ZERO COPY。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3393" title="从 56:33 打开原片（新标签页，原站可能有声音）" aria-label="从 56:33 打开原片（新标签页，原站可能有声音）"><time>56:33</time></a></div></header>
<div>
<h4 id="s3393-title">短消息为什么能少一次复制？</h4>
<p><code>REGISTERS</code> 下面紧接着 <code>ZERO COPY</code>。如果消息放得进约定的寄存器，沿右边的交接路径保住它们，接收线程恢复执行时就能取到值；不是把任意大小的缓冲区都装进寄存器。</p>
</div>
</div>
</div>
</section>

对于很大的消息，思路又不同：不搬运全部数据，而是把装着数据的页映射给接收方。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　大消息映射与合并请求—回复调用

大消息可以通过页映射来交付。接收者获得访问这些页的权限，避免逐字节复制；当然，建立映射仍有页表管理成本，也需要明确是共享还是转交访问权。

<section class="lecture-slide rag-ppt" id="s3454" aria-labelledby="s3454-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3454-original" title="手写板书 57:34 · 另一端的极大消息用页映射"><img src="assets/screen.local/s081-18-s3454.webp" width="633" height="449" alt="手写板书 57:34：HUGE MSG 下方是 PAGE MAPPING。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3454" title="从 57:34 打开原片（新标签页，原站可能有声音）" aria-label="从 57:34 打开原片（新标签页，原站可能有声音）"><time>57:34</time></a></div></header>
<div>
<h4 id="s3454-title">另一端的极大消息用页映射</h4>
<p><code>HUGE MSG</code> 下方是 <code>PAGE MAPPING</code>。与上面的寄存器方案不同，数据仍在原来的物理页里；需要改的是谁能通过自己的地址空间访问那些页。</p>
</div>
</div>
</div>
</section>

另一项优化针对 RPC 的固定模式。客户端一般是“发请求，马上等回复”；服务器一般是“发出上一条回复，再等下一条请求”。既然两步几乎总是相邻，就不必每一步都回用户态再进入内核。

客户端使用 `call`，把发送与接收组合起来；服务器使用组合的 send/receive 操作，把回复和等待下一次请求合在一起。这样减少了往返边界的次数。这里的名字是在描述调用语义，具体 ABI 要看对应 L4 版本。

<section class="lecture-slide rag-ppt" id="s3531" aria-labelledby="s3531-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3531-original" title="手写板书 58:51 · 客户和服务器合并的是哪两步？"><img src="assets/screen.local/s081-18-s3531.webp" width="1152" height="328" alt="手写板书 58:51：CALL() = SEND + RECV 指发出这次请求再等这次回复。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3531" title="从 58:51 打开原片（新标签页，原站可能有声音）" aria-label="从 58:51 打开原片（新标签页，原站可能有声音）"><time>58:51</time></a></div></header>
<div>
<h4 id="s3531-title">客户和服务器合并的是哪两步？</h4>
<p><code>CALL() = SEND + RECV</code> 指发出这次请求再等这次回复。下面的 <code>SENDRECV()</code> 用在服务循环里：发出上次的回复，接收下一次的请求。两条语句都省掉了中间一次出内核再进内核。</p>
</div>
</div>
</div>
</section>

Robert 把同步、无缓冲、寄存器消息、页映射和组合调用放在一起，提到早先《Improving IPC by Kernel Design》报告的约 20 倍 IPC 改善。这个数字属于那篇工作及其比较对象，不是说本讲论文中任意应用都快了 20 倍。

<section class="lecture-slide rag-ppt" id="s3565" aria-labelledby="s3565-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3565-original" title="手写板书 59:25 · 箭头后的二十倍，分母是谁？"><img src="assets/screen.local/s081-18-s3565.webp" width="1115" height="457" alt="手写板书 59:25：纸底写的是 20x speedup，上方一直在讨论短 RPC 的开销。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3565" title="从 59:25 打开原片（新标签页，原站可能有声音）" aria-label="从 59:25 打开原片（新标签页，原站可能有声音）"><time>59:25</time></a></div></header>
<div>
<h4 id="s3565-title">箭头后的二十倍，分母是谁？</h4>
<p>纸底写的是 <code>20x speedup</code>，上方一直在讨论短 RPC 的开销。讲者这里回顾早先 IPC 工作的比较结果，并没有在这张纸上给出原生 Linux 与 L4Linux 的应用耗时比。</p>
</div>
</div>
</div>
</section>

**学生开始追问：进程到底什么时候发送或接收，使用的是哪一个系统调用？** Robert 从组合调用与服务器循环的关系继续解释。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　问答：为什么 P2 已经在 receive，如何返回 P1

客户端调用 `call` 时，既提供要发送的消息，也提供放回复的位置。内核把发送与等待回复接起来。Robert 承认这有针对常见模式专门设计的意味，但 IPC 太频繁，值得为它优化。

**学生问：图里的 P2 为什么会去调用 receive？是谁触发它这样做？**

因为 P2 是服务器，它本来就在一个服务循环中：接收任意客户的请求，做一些工作，例如查数据，然后回复，再继续接收。服务器无事可做时，通常就是在内核的 receive 中等下一条请求。快路径正利用了这个常见状态；它不假设任意一个毫无准备的进程都能直接接收消息。

<section class="lecture-slide rag-ppt" id="s3676" aria-labelledby="s3676-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3676-original" title="课堂答疑 61:16 · 为什么服务器恰好已经在等？"><img src="assets/screen.local/s081-18-s3676.webp" width="820" height="557" alt="课堂答疑 61:16：图上新添了客户和服务器的标记。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3676" title="从 61:16 打开原片（新标签页，原站可能有声音）" aria-label="从 61:16 打开原片（新标签页，原站可能有声音）"><time>61:16</time></a></div></header>
<div>
<h4 id="s3676-title">为什么服务器恰好已经在等？</h4>
<p>图上新添了客户和服务器的标记。P2 不是临时被 P1 改成接收者的；它本来就在服务循环里，已经执行到等待下一个客户的 <code>recv</code>。</p>
</div>
</div>
</div>
</section>

**学生接着问：从 P1 进入内核却返回到 P2，那么怎样回到 P1？**

P2 处理完发送回复，控制流沿大致相反的方向走。P1 正阻塞在自己的 `call` 中，收到回复后，这次 call 才完成，内核回到 P1。请求方向的目标是服务器，回复方向的目标是等结果的客户。

<section class="lecture-slide rag-ppt" id="s3768" aria-labelledby="s3768-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3768-original" title="课堂答疑 62:48 · 把回程接回同一次 call"><img src="assets/screen.local/s081-18-s3768.webp" width="820" height="553" alt="课堂答疑 62:48：右边框出 P2，左边 P1 入口附近又添了向上的箭头。" /></figure>
<div><span>课堂答疑</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3768" title="从 62:48 打开原片（新标签页，原站可能有声音）" aria-label="从 62:48 打开原片（新标签页，原站可能有声音）"><time>62:48</time></a></div></header>
<div>
<h4 id="s3768-title">把回程接回同一次 call</h4>
<p>右边框出 P2，左边 P1 入口附近又添了向上的箭头。P2 回复时，P1 已在等这次结果；此时能继续执行的，是先前进入 <code>call</code> 的那条客户线程。</p>
</div>
</div>
</div>
</section>

Robert 用 Unix 管道作对照：通常想象的系统调用，是 P1 进入内核、内核替 P1 工作、再返回 P1；这条 IPC 路径则可以由 P1 进入，却直接从 P2 的接收点返回。它看起来不那么直观，但正是快速交接的关键。

## 让 Linux 自己成为用户态服务器

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　IPC 快了，完整操作系统仍从哪里来

快速 IPC 让微内核重新具有吸引力，但不能自动补齐文件系统、网络栈和其他服务。研究项目通常只有有限人力，必须解决这些功能的来源。

对某些嵌入式控制系统，这并不难。比如只运行少量代码的专用控制器，也许不需要完整文件系统；在小内核上配上少数服务就足够。但很多研究者希望更进一步，让工作站和服务器也能使用这种系统。

这时，兼容已有应用就成为现实门槛。Robert 用自己举例：如果新的系统不能运行熟悉的编辑器和 C 编译器，他就很难把日常机器迁过去。用户并不是为了欣赏内核架构才使用电脑。

最符合纯粹微内核理念的办法，是重新写许多独立服务器，共同模拟 Unix 或 Linux 接口。确实有人这样做过，但工作量巨大。于是出现一种更务实的选择：既然现成的 Linux 已经包含这些能力，能否把 Linux 本身移到微内核之上？

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　把 Linux 内核作为一个用户态服务

论文选择了复用。下层是 L4，上层有一个相当完整的 Linux 内核，但这个 Linux 内核运行在一个 L4 task 中，是用户态服务。听起来有点矛盾，其实内核归根结底也是程序：只要替换它对特权硬件机制的依赖，就能在不同环境里执行。

需要改的是那些低层部分。例如，Linux 原先直接修改页表、访问某些处理器寄存器；在这里必须改成 L4 调用或 IPC。文件系统、网络和大量驱动等高层代码，则可以大幅复用，而不用研究团队从零重写。

<section class="lecture-slide rag-ppt" id="s4075" aria-labelledby="s4075-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4075-original" title="手写板书 67:55 · 名叫 Linux kernel，却在 L4 的上面"><img src="assets/screen.local/s081-18-s4075.webp" width="1344" height="807" alt="手写板书 67:55：横线下的 L4 才直接控制硬件；右上方写着 LINUX KERNEL 的大框是一个用户态 task。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4075" title="从 67:55 打开原片（新标签页，原站可能有声音）" aria-label="从 67:55 打开原片（新标签页，原站可能有声音）"><time>67:55</time></a></div></header>
<div>
<h4 id="s4075-title">名叫 Linux kernel，却在 L4 的上面</h4>
<p>横线下的 <code>L4</code> 才直接控制硬件；右上方写着 <code>LINUX KERNEL</code> 的大框是一个用户态 task。底部加斜线的部分提示移植的难点：原来直接动硬件的操作，要改用 L4 提供的机制。</p>
</div>
</div>
</div>
</section>

Linux 服务器和 Linux 应用不是同一个 task。服务器有自己的 L4 地址空间；每个 Linux 用户进程也对应独立的 L4 task。例如启动 shell、终端里的编辑器时，会建立运行这些程序的任务。

因此，Linux 不能再像裸机内核那样直接把 `vi` 的硬件页表改掉。它要通过 L4 的映射机制，请实际控制硬件的微内核更新 `vi` 的地址空间。这保留了进程间的保护边界，也改变了操作系统服务的实现路径。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　Linux 系统调用变 IPC，出现两层线程

`vi` 仍以为自己运行在 Linux 上。它调用 `fork`、`read` 或 `write` 时，要的是 Linux 服务，不是 L4 的原始接口。这里画的是用户侧的小库把这些请求转成发给 Linux 服务器的 IPC，等到回复后，再按原系统调用的形式返回。

<section class="lecture-slide rag-ppt" id="s4200" aria-labelledby="s4200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4200-original" title="手写板书 70:00 · 三个子系统都在同一台服务器里"><img src="assets/screen.local/s081-18-s4200.webp" width="1321" height="794" alt="手写板书 70:00：左边是 SH 和 VI，VI 下方还接着 LIB。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）" aria-label="从 70:00 打开原片（新标签页，原站可能有声音）"><time>70:00</time></a></div></header>
<div>
<h4 id="s4200-title">三个子系统都在同一台服务器里</h4>
<p>左边是 <code>SH</code> 和 <code>VI</code>，<code>VI</code> 下方还接着 <code>LIB</code>。右边的 <code>FS</code>、<code>NET</code>、<code>DEV</code> 全写在一个 Linux 框内。这里复用的是一个大的 Linux 服务器，和开头把文件服务、网络与驱动分别隔离的设想不同。</p>
</div>
</div>
</div>
</section>

> 编者注：论文还为直接执行原 Linux 系统调用指令的旧二进制安排了 trampoline 路径。图中的 `LIB` 和下文表 2 的 3.95 µs 对应共享库路径，不能当成两种入口都一样快。

服务器空闲时，就阻塞在接收系统调用请求的位置。这个结构与前面讨论的快速 RPC 模式正好吻合：客户发请求，服务器处理，然后回送结果。

<section class="lecture-slide rag-ppt" id="s4226" aria-labelledby="s4226-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4226-original" title="手写板书 70:26 · 库把 Linux 请求送到哪里？"><img src="assets/screen.local/s081-18-s4226.webp" width="1251" height="687" alt="手写板书 70:26：从 VI 下方的库沿线下行，经过 L4，再向上进入 Linux 服务框的底部；另一条线把结果带回。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4226" title="从 70:26 打开原片（新标签页，原站可能有声音）" aria-label="从 70:26 打开原片（新标签页，原站可能有声音）"><time>70:26</time></a></div></header>
<div>
<h4 id="s4226-title">库把 Linux 请求送到哪里？</h4>
<p>从 <code>VI</code> 下方的库沿线下行，经过 L4，再向上进入 Linux 服务框的底部；另一条线把结果带回。理解 <code>read</code>、查文件描述符的是 Linux，不是线条经过的 L4。</p>
</div>
</div>
</div>
</section>

接下来是容易混淆的线程关系。在普通 xv6 的理解里，每个进程有对应的内核执行上下文，系统调用进入这个上下文，内核线程切换与相应用户进程的运行关系紧密。

论文里的 Linux 服务器却只用**一个 L4 主线程**处理系统调用等常规工作。与此同时，它内部仍保留对应不同用户进程的内核执行上下文，并在这些上下文之间切换。Robert 中途重新组织措辞，强调这里存在两种不同层次的“线程”：L4 看见的调度实体，与 Linux 服务器内部用来暂停、继续系统调用的线程或协程。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　为何不把每个 Linux 内核上下文都做成 L4 线程

Linux 内部切换上下文，并不直接决定 L4 接下来运行哪个用户进程。例如，服务器可能正在替 `vi` 处理一次调用，而 L4 随后调度 shell 的用户线程。单核机器不会在同一瞬间并行做这两件事；这里强调的是两个调度层的选择不再一一绑定。

Linux 仍需要内部上下文，是因为系统调用可能等待磁盘等事件。一个调用等待时，服务器要能继续处理另一个调用，而不是把整个服务停住。这些上下文只存在于 Linux 内部，L4 不把它们分别当作普通主服务线程来调度。

<section class="lecture-slide rag-ppt" id="s4367" aria-labelledby="s4367-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4367-original" title="手写板书 72:47 · Linux 内部的小格不是一排 L4 服务器"><img src="assets/screen.local/s081-18-s4367.webp" width="668" height="529" alt="手写板书 72:47：DEV 下方新添的一排小格在同一大框内，表示可暂停和恢复的内核执行上下文。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4367" title="从 72:47 打开原片（新标签页，原站可能有声音）" aria-label="从 72:47 打开原片（新标签页，原站可能有声音）"><time>72:47</time></a></div></header>
<div>
<h4 id="s4367-title">Linux 内部的小格不是一排 L4 服务器</h4>
<p><code>DEV</code> 下方新添的一排小格在同一大框内，表示可暂停和恢复的内核执行上下文。某次系统调用等待磁盘时，主服务线程可以换一份上下文继续做事。</p>
</div>
</div>
</div>
</section>

为什么不直接用多个 L4 线程？课堂给出两方面理由。论文机器是单核，同时执行多个内核线程不会获得多核加速；而移植基于单处理器 Linux 的同步假设，不能任由独立线程在未经保护的数据结构中交错，需要额外同步改造。

> 编者校订：课堂口头把这一点概括为“那时的 Linux 没有多核支持”。论文准确说的是此次采用的 **uniprocessor Linux** 实现及其同步约束，不宜扩大成 Linux 2.0 整个系列从未支持 SMP。

为尽量少改 Linux，这个方案保留内部上下文切换，把主服务执行交给一个 L4 线程。它的代价之一，就是下一段讨论的调度控制权问题。

## 从调度权到性能之争：读 getpid 和 AIM

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　调度语义的代价，以及论文真正要回答的问题

裸机 Linux 可以按自己的策略决定哪个进程运行，实施优先级和公平性。在 L4Linux 中，实际用户线程由 L4 调度；Linux 内部调度自己的服务上下文，并不自动让 L4 按传统 Linux 的策略调度全部用户进程。

<section class="lecture-slide rag-ppt" id="s4520" aria-labelledby="s4520-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4520-original" title="手写板书 75:20 · 一个主服务线程如何保留多个挂起的调用？"><img src="assets/screen.local/s081-18-s4520.webp" width="1273" height="774" alt="手写板书 75:20：小格下方的连线汇向同一片斜线区。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4520" title="从 75:20 打开原片（新标签页，原站可能有声音）" aria-label="从 75:20 打开原片（新标签页，原站可能有声音）"><time>75:20</time></a></div></header>
<div>
<h4 id="s4520-title">一个主服务线程如何保留多个挂起的调用？</h4>
<p>小格下方的连线汇向同一片斜线区。要分清两种数目：可以同时保留多份调用现场，但论文中的常规服务工作由一个 L4 主线程承接。这并没有排除另设中断处理线程。</p>
</div>
</div>
</div>
</section>

Robert 把这称作一个不太方便的地方，并推测其他版本可能提供更好的协调办法。论文的具体安排与可用的优先级机制，见课程资料 §3；这里的重点是两层调度如何破坏原来“内核作决定、用户进程跟着运行”的简单关系。

<section class="lecture-slide rag-ppt" id="s4582" aria-labelledby="s4582-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4582-original" title="手写板书 76:22 · 调度点在椭圆里面，还是右边的方框里？"><img src="assets/screen.local/s081-18-s4582.webp" width="1352" height="808" alt="手写板书 76:22：椭圆圈出 SH 和 VI 所在的应用一侧。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4582" title="从 76:22 打开原片（新标签页，原站可能有声音）" aria-label="从 76:22 打开原片（新标签页，原站可能有声音）"><time>76:22</time></a></div></header>
<div>
<h4 id="s4582-title">调度点在椭圆里面，还是右边的方框里？</h4>
<p>椭圆圈出 <code>SH</code> 和 <code>VI</code> 所在的应用一侧。Linux 在右侧切换自己的内核上下文，并不等于左边也切到对应的用户线程；选择下一个实际运行的 L4 线程还有另一层调度。</p>
</div>
</div>
</div>
</section>

随后他要求读者分清论文的论点：它不是全面回答“微内核是不是好主意”，而是介入一场性能争论。早期 Mach 系统的测量曾显示，把 Unix 作为微内核上的服务运行，会比直接运行 Unix 慢得多。

<section class="lecture-slide rag-ppt" id="s4670" aria-labelledby="s4670-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4670-original" title="手写板书 77:50 · Mach 的名字为什么出现在 L4 图旁？"><img src="assets/screen.local/s081-18-s4670.webp" width="1248" height="981" alt="手写板书 77:50：左上新写 MACH，左下仍标着 L4。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4670" title="从 77:50 打开原片（新标签页，原站可能有声音）" aria-label="从 77:50 打开原片（新标签页，原站可能有声音）"><time>77:50</time></a></div></header>
<div>
<h4 id="s4670-title">Mach 的名字为什么出现在 L4 图旁？</h4>
<p>左上新写 <code>MACH</code>，左下仍标着 <code>L4</code>。上面是引出早期性能争论的比较对象，下面才是眼前这张 Linux 移植图的底座；图中没有把两种微内核叠在一起。</p>
</div>
</div>
</div>
</section>

慢的原因包括昂贵 IPC、过多边界穿越、切换和缓存影响。但不少人据此形成了更强的结论：微内核架构本身注定低效，永远不可能竞争。L4Linux 论文就是要检验这个推论是否成立。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　getpid 微基准：快路径解决了什么，没解决什么

论文的反驳路线是：认真优化底层通信后，同样的大体结构可以达到有竞争力的性能。因此，不能只凭过去一个微内核实现的慢，就把整个设计空间排除掉。

Robert 让大家看表 2 的 `getpid`。在论文的机器和 Linux 版本上，裸机 Linux 一次调用约 1.7 微秒；L4Linux 则要发请求、收回复，约 4 微秒。课堂把它粗略说成两倍，同时指出它也跨越了更多边界。

> 编者校订：[论文第 8 页表 2 与图 5](https://pdos.csail.mit.edu/6.S081/2020/readings/microkernel.pdf#page=8) 分别给出总数与分段成本。表 2 前两行的精确值是 1.68 µs 和 3.95 µs，约 **2.35 倍**。讲者的“约两倍、接近能期待的最低成本”是直觉解释，不是已证明的架构下界。

<section class="lecture-slide rag-ppt" id="s4813" aria-labelledby="s4813-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4813-original" title="论文讲解 80:13 · 在板书上找表 2 多出来的往返"><img src="assets/screen.local/s081-18-s4813.webp" width="1354" height="793" alt="论文讲解 80:13：笔尖落在 VI 和 L4 之间的通信线上。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4813" title="从 80:13 打开原片（新标签页，原站可能有声音）" aria-label="从 80:13 打开原片（新标签页，原站可能有声音）"><time>80:13</time></a></div></header>
<div>
<h4 id="s4813-title">在板书上找表 2 多出来的往返</h4>
<p>笔尖落在 <code>VI</code> 和 L4 之间的通信线上。读论文第 8 页表 2 时，先比较 Linux 的 223 周期和共享库路径的 526 周期；同页图 5 把后者拆开，请求 168 周期、回复 188 周期。两段相加是通信本身的成本，不是两行总数之差。</p>
</div>
</div>
</div>
</section>

即便这个最短系统调用已很快，L4Linux 仍然比原生 Linux 慢。真正的问题是：这会让整个程序慢多少？如果程序只是不停调用极短的系统调用，影响可能很大；如果大多数时间在用户态计算，或系统调用内部本来就要做大量工作，边界成本的相对比例可能很小。

所以微基准不能代替整机或应用基准。表 2 帮助识别额外开销从哪里来，还需要更真实的混合负载判断这些开销是否足以否定系统。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　AIM 与微内核的实际影响

Robert 接着指向图 8 的 AIM 基准。它不是只重复 `getpid`，而是混合执行读写文件、创建进程等多种操作。论文中，L4Linux 在这种更完整的工作负载上只比原生 Linux 慢少量百分比，这使“性能必然糟糕”的判断站不住脚。

课堂没有逐点讲解图 8 的坐标或逐一列出全部实验结果。[论文第 9 页图 8、图 9](https://pdos.csail.mit.edu/6.S081/2020/readings/microkernel.pdf#page=9) 的横轴都是 AIM 模拟负载，不是简单的进程计数；图 8 的时间轴没有注明单位。两图及不同“慢了百分之几”的口径，在课程资料 §4 中展开。

<section class="lecture-slide rag-ppt" id="s4902" aria-labelledby="s4902-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4902-original" title="论文讲解 81:42 · 方框里的 AIM 换掉了衡量的工作量"><img src="assets/screen.local/s081-18-s4902.webp" width="1242" height="986" alt="论文讲解 81:42：讲者在上方框出 AIM，没有切到论文页面。" /></figure>
<div><span>论文讲解</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4902" title="从 81:42 打开原片（新标签页，原站可能有声音）" aria-label="从 81:42 打开原片（新标签页，原站可能有声音）"><time>81:42</time></a></div></header>
<div>
<h4 id="s4902-title">方框里的 AIM 换掉了衡量的工作量</h4>
<p>讲者在上方框出 <code>AIM</code>，没有切到论文页面。对照第 9 页图 8，要在同一模拟负载下比较各曲线的经过时间，越低越快；图 9 换成每分钟完成的工作数，越高越好。不能把一次 <code>getpid</code> 的倍率套在整条曲线上。</p>
</div>
</div>
</div>
</section>

> 编者对读：原生 Linux 与 L4Linux 的最高吞吐分别是 130 和 123 jobs/min，后者低约 5.4%；论文另报跨负载平均运行时间慢 8.3%。一个比较单位时间完成的工作数，一个比较做完工作所花的时间，不能互换。

随后，Robert 快进到课堂所处的 2020 年：微内核及 L4 后代在专用嵌入式环境中取得实际使用，但没有成为普通工作站和服务器的主流替代品。这不一定说明设计有致命缺陷；替换一个成熟系统，通常要求新方案好到足以抵消迁移成本。

<section class="lecture-slide rag-ppt" id="s4971" aria-labelledby="s4971-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4971-original" title="手写板书 82:51 · 下方圈起来的是 L4，不是整个移植系统"><img src="assets/screen.local/s081-18-s4971.webp" width="1319" height="789" alt="手写板书 82:51：看左下被描粗的 L4。" /></figure>
<div><span>手写板书</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=4971" title="从 82:51 打开原片（新标签页，原站可能有声音）" aria-label="从 82:51 打开原片（新标签页，原站可能有声音）"><time>82:51</time></a></div></header>
<div>
<h4 id="s4971-title">下方圈起来的是 L4，不是整个移植系统</h4>
<p>看左下被描粗的 <code>L4</code>。若专用控制器只需少量服务，可以采用这一层的后代而不照搬右边的 Linux 环境。微内核得到实际使用，和通用桌面改用 L4Linux，是两件事。</p>
</div>
</div>
</div>
</section>

与此同时，许多思想留下来了。支持用户态服务促使研究者探索更灵活的虚拟内存接口，这些思想进入主流系统；把完整操作系统放在更低层系统之上的思路，也与后来广泛使用的虚拟机监控器存在联系。Robert 这里讨论的是思想影响，不是把 L4Linux 直接等同于现代硬件虚拟机。

## 课后追问：双地址空间、混合设计与切换代价

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　正式讲授结束，追问 dual-space mistake

Robert 补充两类影响：Linux 的可加载内核模块回应了动态扩展需求；macOS 等系统则具有较强的 IPC 和客户端—服务器支持。正式讲授到这里结束，他留下来回答问题。

**学生问：论文里关于页表的设计是怎么回事，尤其是那个不成功的方案？** 学生先说到 §4.2，Robert 确认讨论的是 §4.3 的 **The Dual-Space Mistake**。

回答从旧版 x86 Linux 的地址空间安排讲起。传统 Linux 会在同一套活动页表中同时安排用户映射和受保护的内核映射，进入系统调用时内核已经可访问，因此不必像 xv6 RISC-V 的 trampoline 那样切换到另一套内核页表。这可以降低进入内核时的成本。

L4Linux 作者尝试保留其中一部分便利：当 Linux 服务器替某个进程处理系统调用时，让服务器所使用的地址空间也包含该进程的用户虚拟映射。这样系统调用参数中的用户指针，就可以较直接地用于读取或写入数据。接下来困难在于，谁能够选择和切换这套映射？

<section class="lecture-slide rag-ppt" id="s5208" aria-labelledby="s5208-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5208-original" title="课后答疑 86:48 · 把 vi 交来的指针放在哪张页表里解释？"><img src="assets/screen.local/s081-18-s5208.webp" width="1384" height="803" alt="课后答疑 86:48：笔尖指着左边的 VI，它要把参数发给右边另一个 task。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5208" title="从 86:48 打开原片（新标签页，原站可能有声音）" aria-label="从 86:48 打开原片（新标签页，原站可能有声音）"><time>86:48</time></a></div></header>
<div>
<h4 id="s5208-title">把 vi 交来的指针放在哪张页表里解释？</h4>
<p>笔尖指着左边的 <code>VI</code>，它要把参数发给右边另一个 task。即使消息忠实地传来了地址数值，服务器也不一定能直接解引用：它此刻的地址空间里未必有客户的映射。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　为什么复制服务器地址空间反而变复杂

在 L4 眼中，应用和 Linux 服务器是不同 task，各自有地址空间。应用发 IPC 给服务器，不是裸机 Linux 那种直接进入“自己页表里已有的内核”；L4 按目标 task 的地址空间执行转移。

若希望服务器总能用当前客户的用户虚拟地址，服务器需要的映射就会随客户而变化。但单个服务器 task 不能同时把不同进程在相同虚拟地址上的内容都当成“当前用户页”。原来的便利无法直接搬过来。

<section class="lecture-slide rag-ppt" id="s5298" aria-labelledby="s5298-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5298-original" title="课后答疑 88:18 · 同一个虚拟地址，换一个客户还能照用吗？"><img src="assets/screen.local/s081-18-s5298.webp" width="703" height="497" alt="课后答疑 88:18：看左侧相邻的 SH、VI。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5298" title="从 88:18 打开原片（新标签页，原站可能有声音）" aria-label="从 88:18 打开原片（新标签页，原站可能有声音）"><time>88:18</time></a></div></header>
<div>
<h4 id="s5298-title">同一个虚拟地址，换一个客户还能照用吗？</h4>
<p>看左侧相邻的 <code>SH</code>、<code>VI</code>。假设它们都传入数值相同的指针，两处可能对应不同的物理页。要在服务端直接用这个数值，就得先知道该带上哪位客户的映射。</p>
</div>
</div>
</div>
</section>

Robert 据论文解释了那个绕行方案：为不同用户进程建立不同的服务器 task，各份服务器共享相同的内核代码和数据，却分别映射各自客户的用户空间。请求送往相应的服务器 task，L4 就会选到含该客户映射的地址空间。

<section class="lecture-slide rag-ppt" id="s5389" aria-labelledby="s5389-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5389-original" title="课后答疑 89:49 · 两侧加出的长框代表不同的服务器视图"><img src="assets/screen.local/s081-18-s5389.webp" width="1402" height="818" alt="课后答疑 89:49：原来的 Linux 框旁多了长方框，下方的线也分了路。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5389" title="从 89:49 打开原片（新标签页，原站可能有声音）" aria-label="从 89:49 打开原片（新标签页，原站可能有声音）"><time>89:49</time></a></div></header>
<div>
<h4 id="s5389-title">两侧加出的长框代表不同的服务器视图</h4>
<p>原来的 Linux 框旁多了长方框，下方的线也分了路。读 §4.3 的失败方案时，把各份视图想成共享服务器代码和数据、却分别带上某位客户的映射。多出来的是地址空间与执行上下文，不是给每个客户重写一套 Linux。</p>
</div>
</div>
</div>
</section>

这看起来达到了方便访问用户指针的目的，却产生额外 task、线程及同步复杂性。Robert 没有在口头回答中完整复述性能原因，明确表示细节比较复杂、该方案没有取得好结果。学生表示，这解释了为何它比 xv6 中直接控制页表要难。

> 编者定位：论文还特别强调大地址空间使 small-space 优化失效、频繁刷新 TLB；精确机制和 18 µs 对约 4 µs 的测量见课程资料 §3.4。课堂这里的“总要切页表”是对失败方案的简化，不能概括全部 L4 IPC。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:00　问答：一定要纯微内核吗

Robert 收束上一个问题：xv6 和裸机 Linux 的结构简单得多，进入内核后它们直接控制分页硬件；Linux 运行在 L4 上时，没有这份直接控制权。

**另一位学生问：为什么似乎只能把全部功能留在内核，或者全部搬出去？能否把分页等适合内核的功能留下，把需要替换的文件系统等放在外面，甚至允许选择内置或外部实现？**

Robert 认可这个思路，解释实际研究中有许多混合方案。例如某些 Mach 版本既具有微内核式 IPC，也把完整 Unix 功能放在同一个内核中；他具体提到 Mach 2.5。应用可以使用不同风格的设施，而不是非得服从最纯粹的拆分。

<section class="lecture-slide rag-ppt" id="s5511" aria-labelledby="s5511-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5511-original" title="课后答疑 91:51 · Mach 2.5 给出了另一种分界"><img src="assets/screen.local/s081-18-s5511.webp" width="1157" height="293" alt="课后答疑 91:51：左上角的 MACH 下新写了 2.5。" /></figure>
<div><span>课后答疑</span><a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5511" title="从 91:51 打开原片（新标签页，原站可能有声音）" aria-label="从 91:51 打开原片（新标签页，原站可能有声音）"><time>91:51</time></a></div></header>
<div>
<h4 id="s5511-title">Mach 2.5 给出了另一种分界</h4>
<p>左上角的 <code>MACH</code> 下新写了 <code>2.5</code>。回答“能否只搬出一部分服务”时，讲者举的是同时提供 IPC 和内核内 Unix 服务的混合设计。纸上其余框线仍是上一问的 L4Linux 草图，不是 Mach 2.5 的结构图。</p>
</div>
</div>
</div>
</section>

macOS 也符合这种混合思路：内核中有完整操作系统服务，同时又提供线程、IPC 等机制供用户态服务使用。课堂还有参与者提到 Google Fuchsia，Robert 简短回应，但没有继续分析其具体实现。

因此，纯微内核是值得探索的一端，不是唯一合法答案。部分同学随后离开去上下一节课；最后还有一位同学对“多做了这么多工作却只慢一点”提出感想。

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/dM9PLdaTpnA?t=5580" title="从 93:00 打开原片（新标签页，原站可能有声音）">93:00</a>–94:19　最后追问：额外工作为什么没有吞掉性能

学生觉得最令人惊讶的是：系统似乎做了更多操作，整体性能却只下降很少。Robert 回答，一方面作者为 IPC 性能投入了非常细致的优化，另一方面真实程序并不只做系统调用。

当一次调用本来就要查文件、遍历目录或做其他较多工作时，IPC 入口占整个调用的比例会缩小；程序在用户态进行的计算，也不会自动因为服务多了一层就全部变慢。因此，“额外工作很多”需要看相对于什么工作量而言。

学生再提醒，系统还会切换页表。Robert 承认这一点，并指出论文还有课堂没有展开的优化，尤其[第 6 页的 **Supporting Tagged TLBs or Small Spaces**](https://pdos.csail.mit.edu/6.S081/2020/readings/microkernel.pdf#page=6)。作者有办法在某些情况下避免传统页表切换带来的代价，他读论文时也觉得这些技巧很有意思。

课程在感谢和道别中结束。这个最后的回应也给前面较简化的说法补上限制：不能只数 IPC 或页表切换的次数，就不看每条路径如何实现、有没有保存 TLB 工作集，以及真实程序的其他工作占了多少时间。

## 来源、校订与覆盖说明

- 主讲 Robert Morris；David Morejon 频道，视频 ID `dM9PLdaTpnA`，2020-11-09 上传，时长 94:19。全片英文自动字幕 2,526 条均已阅读，以上是保持课堂顺序的自主中文译述，不是逐字翻译。
- 首条字幕从 00:07.600 开始；00:00–00:07.600 无字幕，未推测该段内容。最后一条原始 ASR 延至 94:19.840，比元数据时长多 0.840 秒；正文时间封顶 94:19。原始字幕保留不改。
- 明显 ASR 错词如 `mock`→Mach、`copy on right`→copy-on-write、`tag tobs`→tagged TLBs，依据上下文和已读论文核对。重要技术范围收窄已用编者说明标出，详见 `sources/corrections.json`。
- 已对照 MIT 2020 本讲课堂提纲及 Härtig 等人的 1997 年论文；提纲没有独立翻译。提纲中的详细 fork 步骤、copyin/out、驱动等不因存在于提纲就冒充课堂已逐项讲授。
- 未逐句听音；实拍按原片取样，未逐帧核对整场，未运行 L4、Linux 或 xv6 实验；共享 xv6 固定快照只是 2020 参考版本，不是录课工作树。
- 论文机制、实验及局限见[课程资料](#/c/mit-6.s081-2020/lec/lec18?v=materials)；提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec18?v=notes)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 18 讲实录](https://youtu.be/dM9PLdaTpnA)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
