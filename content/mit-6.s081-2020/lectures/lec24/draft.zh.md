---
source: MIT 6.S081 Fall 2020 LEC 24；原片英文自动字幕、课堂板书、硬件图与源码画面
video: 6.S081 Fall 2020 Lecture 24 · Final Q&A lecture · 84:49
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 28 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 24 讲 · 课程问答

一个请求从网卡进来，为什么会让内核在发送函数里等自己的锁？十个回复都到了，进程为什么还在等？Frans Kaashoek 用同一块 E1000 回答这两个问题。最后他把文件画成一列记录，问大家：刚读完第一条，紧接着写，会改掉哪一条？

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

## 走出 6.S081，下一步学什么？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　最后一讲：想继续学什么，还留下了什么问题？

声音检查之后，Frans 说明今天没有预设的新理论主题，而是本学期最后一次集中答疑。准备讨论的内容来自学生邮件：网络实验的实现、可能涉及的 mmap 实验，以及学完 6.S081 后可以选择什么课程。他决定先回答最后一个问题，同时欢迎学生随时改变讨论方向。

他提醒大家填写课程评价，也感谢学生持续参与：尤其是课程后半段的论文，即使与当周实验没有直接联系，很多人仍认真阅读、尝试理解，并提交了有质量的问题。随后留出时间征集其他问题，字幕中没有记录到这一轮的实质提问。

<section class="lecture-slide rag-ppt" id="s0114" aria-labelledby="s0114-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0114-original" title="课堂板书 01:54 · 三个邮件话题，先答最后一个"><img src="assets/screen.local/s081-24-s0114.webp" width="689" height="605" alt="课堂板书 01:54：Last lecture 下面依次写着网络实验、mmap 实验和 follow-on。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=114" title="从 01:54 打开原片（新标签页，原站可能有声音）" aria-label="从 01:54 打开原片（新标签页，原站可能有声音）"><time>01:54</time></a></div></header>
<div>
<h4 id="s0114-title">三个邮件话题，先答最后一个</h4>
<p><code>Last lecture</code> 下面依次写着网络实验、<code>mmap</code> 实验和 <code>follow-on</code>。最下一行的课程评价是给全班的提醒。Frans 先从第三个话题说起：哪些问题值得在这门课之后接着做？</p>
</div>
</div>
</div>
</section>

约 02:21 开始讨论后续学习。Frans 强调，系统方向相当宽，下面只是部分选择。对于尚未修过 6.033 的同学，这门课值得考虑，尤其可以训练读系统论文的能力。他接着介绍原来的操作系统课程 6.828，为下一段区分本科课与研究生课作铺垫。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　从本科操作系统走向研究与相邻方向

Frans 解释当时的课程分工：6.S081 面向本科操作系统学习；6.828 是研究生层次，默认已有本科 OS 基础，进一步通过项目构建系统，并阅读更现代的研究论文。这里不是建议初学者立刻跳过基础，而是在已经能理解内核机制以后，把问题扩展到研究与设计。

如果更喜欢操作系统与硬件之间的联系，可以继续学计算机体系结构 6.823，或通过 6.111 动手构建硬件。性能和编译器方向则包括 6.172、6.035；Frans 提到有学生正同时修 6.172 和本课，也顺带提及动态语言相关的编译课程，但字幕不足以可靠恢复该课的完整名称与编号。

<section class="lecture-slide rag-ppt" id="s0248" aria-labelledby="s0248-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0248-original" title="课堂板书 04:08 · 按兴趣读这三对课号"><img src="assets/screen.local/s081-24-s0248.webp" width="929" height="263" alt="课堂板书 04:08：从左到右看红括号：第一组是读系统论文和做操作系统研究，第二组靠近硬件，第三组关心性能与编译器。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=248" title="从 04:08 打开原片（新标签页，原站可能有声音）" aria-label="从 04:08 打开原片（新标签页，原站可能有声音）"><time>04:08</time></a></div></header>
<div>
<h4 id="s0248-title">按兴趣读这三对课号</h4>
<p>从左到右看红括号：第一组是读系统论文和做操作系统研究，第二组靠近硬件，第三组关心性能与编译器。括号把方向相近的课放在一起，没有给出一条必修的先后顺序。</p>
</div>
</div>
</div>
</section>

网络与数据库又各自形成一条课程路线。6.829 会深入本课只触及一部分的网络内容；6.830 研究数据库这种重要的存储系统。课程组相关的其他选择包括分布式系统 6.824、计算机安全 6.858，以及涉及系统软件验证的 6.826。关于哪门课下学期或下一学年开设，讲者说的是 **2020 年末的安排**，不应直接当作今天的选课日历。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　研究论文、Linux 实践与网络实验的讨论入口

对于“研究界现在在做什么”，Frans 建议直接浏览系统会议。他以刚结束不久的 OSDI 为例：论文可公开阅读，线上会议也留下了演讲录像，可以先看主题，再挑感兴趣的论文深入。想跟踪 Linux 的实际发展，则可以阅读 LWN.net 上有关内核变化的文章。若最享受的是实验，继续扩展实验或自己提出小项目，也是一条有效路线；课程组强调的仍然是动手学习。

<section class="lecture-slide rag-ppt" id="s0434" aria-labelledby="s0434-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0434-original" title="课堂板书 07:14 · 读近期论文，也可以接着改实验"><img src="assets/screen.local/s081-24-s0434.webp" width="1069" height="608" alt="课堂板书 07:14：右侧标着 PDOS 的括号旁有三支红箭头，最下面的 6.826 是 Frans 推荐给想学系统验证的同学的课。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=434" title="从 07:14 打开原片（新标签页，原站可能有声音）" aria-label="从 07:14 打开原片（新标签页，原站可能有声音）"><time>07:14</time></a></div></header>
<div>
<h4 id="s0434-title">读近期论文，也可以接着改实验</h4>
<p>右侧标着 <code>PDOS</code> 的括号旁有三支红箭头，最下面的 <code>6.826</code> 是 Frans 推荐给想学系统验证的同学的课。左下的 <code>SOSP</code> 和 <code>OSDI</code> 是找系统研究论文的入口，再往下是跟踪 Linux 内核进展的 <code>LWN.net</code>。右下的弯箭头给出另一种选择：挑一个项目亲手做。</p>
</div>
</div>
</div>
</section>

约 07:41，讨论转到刚截止的网络实验。Frans 把影响设计的四个方面分开：硬件如何限制驱动结构；驱动与内核其他部分如何组织；收发环（ring）如何协调双方；环中的描述符（descriptor）又规定了什么。最后再看实现及 mbuf 的作用。

学生邮件中的疑惑不是单纯“这一行代码怎么写”，而是为什么接收函数没有锁、为什么接收处理必须循环，以及描述符 command 字段中的位究竟通知硬件做什么。接下来的讲解围绕这些问题展开。

## 从处理器写寄存器到网卡搬运数据

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　驱动难在哪里：规范，以及两种并发

<section class="lecture-slide rag-ppt" id="s0583" aria-labelledby="s0583-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0583-original" title="课堂板书 09:43 · 读驱动前，先给四个疑问归类"><img src="assets/screen.local/s081-24-s0583.webp" width="645" height="574" alt="课堂板书 09:43：上面的四条线把硬件、软件、环和描述符连在一起。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=583" title="从 09:43 打开原片（新标签页，原站可能有声音）" aria-label="从 09:43 打开原片（新标签页，原站可能有声音）"><time>09:43</time></a></div></header>
<div>
<h4 id="s0583-title">读驱动前，先给四个疑问归类</h4>
<p>上面的四条线把硬件、软件、环和描述符连在一起。下面的 <code>mbufs</code>、<code>locking</code>、<code>loop</code>、<code>cmd</code> 各自牵出一个具体问题：包放在哪里、谁能并发改状态、一次收几个包、提交时又要告诉设备什么？</p>
</div>
</div>
</div>
</section>

Frans 先请学生回想实验的主要困难。第一项是读硬件规范：E1000 虽然适合教学，仍是一块功能很多的网卡。手册包含远超本实验需求的模式与选项，真正困难的往往是弄清驱动必须遵守哪些约定，而不是把几行 C 语法写出来。

第二项是并发，而且要区分两类。**硬件—软件并发**中，网卡可以持续发送、接收数据，CPU 同时运行驱动；双方必须有明确的协调协议，约定当前谁可以读写哪个对象。**软件—软件并发**中，多个内核执行流可能同时进入驱动，也可能有中断处理介入；需要分析它们是否会操作同一份状态。

这两种问题不能混成“加一把锁就好”。锁可以限制某些软件执行流，却不意味着网卡也会遵守这把锁。反过来，描述符状态已经建立了硬件交接协议，也不代表多个发送进程之间不会互相覆盖。Frans 为后面的锁与 ring 问答先分开这两条线。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　看不到包时如何思考，以及 QEMU 背后的硬件模型

第三项困难是调试。给控制寄存器写值，相当于告诉设备开始工作；如果抓包记录里没有出现预期的数据包，通常不能像普通 C 函数那样直接在网卡内部设置断点、一步步追踪。需要回到寄存器、缓冲区和硬件规范之间核对，寻找哪项约定没有满足。Frans 询问这些困难是否符合学生体验，字幕没有记录新的具体问题。

<section class="lecture-slide rag-ppt" id="s0755" aria-labelledby="s0755-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0755-original" title="课堂板书 12:35 · 在硬件里打不了断点，先分清谁在并发"><img src="assets/screen.local/s081-24-s0755.webp" width="999" height="591" alt="课堂板书 12:35：右栏把 Concurrency 分成 HW/SW 和 SW/SW，左侧的箭头指向 locking。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=755" title="从 12:35 打开原片（新标签页，原站可能有声音）" aria-label="从 12:35 打开原片（新标签页，原站可能有声音）"><time>12:35</time></a></div></header>
<div>
<h4 id="s0755-title">在硬件里打不了断点，先分清谁在并发</h4>
<p>右栏把 <code>Concurrency</code> 分成 <code>HW/SW</code> 和 <code>SW/SW</code>，左侧的箭头指向 <code>locking</code>。如果错的是两个发送者争用同一槽，就查锁；如果设备取到了没填好的描述符，就得回头查交接顺序。</p>
</div>
</div>
</div>
</section>

约 13:18，他把话题转向硬件，提醒大家不要因为实验运行在 QEMU 里，就忘记自己正在编写设备驱动。随后他调出了一张主板照片。QEMU 模拟的是包含处理器和多个设备的整台机器，而不只是运行用户程序的环境。照片中 CPU 只是风扇下面的一部分；以太网接口、内存和其他外设同样参与系统工作。

<section class="lecture-slide rag-ppt" id="s0892" aria-labelledby="s0892-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0892-original" title="主板照片 14:52 · 从风扇下面的芯片追到网线插口"><img src="assets/screen.local/s081-24-s0892.webp" width="504" height="336" alt="主板照片 14:52：蓝圈标出风扇下的处理器，左上蓝箭头落在 RJ45 Gigabit Ethernet 插口，右边还标出 DDR 内存。" /></figure>
<div><span>主板照片</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=892" title="从 14:52 打开原片（新标签页，原站可能有声音）" aria-label="从 14:52 打开原片（新标签页，原站可能有声音）"><time>14:52</time></a></div></header>
<div>
<h4 id="s0892-title">从风扇下面的芯片追到网线插口</h4>
<p>蓝圈标出风扇下的处理器，左上蓝箭头落在 <code>RJ45 Gigabit Ethernet</code> 插口，右边还标出 DDR 内存。让数据从内存走到这只插口，需要处理器以外的硬件参与。</p>
</div>
</div>
</div>
</section>

讲者明确说明，QEMU 并不精确模拟照片里的这一块主板。照片提供的是思考模型：CPU 写设备寄存器，经过硬件动作，最终有一个包从网络接口发出去。后面会把这张现实硬件图进一步简化，便于讨论软件与设备的协作。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　CPU、RAM、网卡与内存映射寄存器

从带多个核心、缓存、内存连接和以太网控制器的结构图，Frans 抽出一个更简单的模型：RISC-V 核、RAM 与 E1000 通过互连联系。真实机器中，内存通常有更直接、更快的连接，设备通过 PCI/PCIe 一类总线接入；课堂把连接画得简单，是为了突出交互关系，而不是规定物理布线。

<section class="lecture-slide rag-ppt" id="s0949" aria-labelledby="s0949-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0949-original" title="课堂硬件图 15:49 · 从实物照片换到芯片框图"><img src="assets/screen.local/s081-24-s0949.webp" width="437" height="339" alt="课堂硬件图 15:49：在 SiFive 的 FU540-C000 图上，左侧蓝框圈出含四个 U54 核的处理器部分，向下的箭头通往 DDR 控制器，右上另圈出 GbE。" /></figure>
<div><span>课堂硬件图</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=949" title="从 15:49 打开原片（新标签页，原站可能有声音）" aria-label="从 15:49 打开原片（新标签页，原站可能有声音）"><time>15:49</time></a></div></header>
<div>
<h4 id="s0949-title">从实物照片换到芯片框图</h4>
<p>在 SiFive 的 FU540-C000 图上，左侧蓝框圈出含四个 U54 核的处理器部分，向下的箭头通往 DDR 控制器，右上另圈出 <code>GbE</code>。这张图说明三者怎样连接，不是说 QEMU 把这里的以太网模块当作 E1000。</p>
</div>
</div>
</div>
</section>

RAM 中保存内核代码和数据，也将保存网络数据包。E1000 内部则有控制器及其寄存器。软件访问的是 **memory-mapped I/O registers**：这些寄存器占据物理地址空间中的某些地址，CPU 使用 load/store，硬件按地址把访问送到设备，而不是普通 RAM。

<section class="lecture-slide rag-ppt" id="s1063" aria-labelledby="s1063-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1063-original" title="课堂板书 17:43 · 把控制寄存器画在网卡里面"><img src="assets/screen.local/s081-24-s1063.webp" width="994" height="588" alt="课堂板书 17:43：左上四个小框是执行驱动的核，右上是 RAM。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1063" title="从 17:43 打开原片（新标签页，原站可能有声音）" aria-label="从 17:43 打开原片（新标签页，原站可能有声音）"><time>17:43</time></a></div></header>
<div>
<h4 id="s1063-title">把控制寄存器画在网卡里面</h4>
<p>左上四个小框是执行驱动的核，右上是 RAM。下方 E1000 内部竖排的小格才是它自己的寄存器。中间的横线省略了互连细节，不能照着它把 RAM 也当作一块 PCIe 设备。</p>
</div>
</div>
</div>
</section>

因此，“通过指针写一个地址”不一定只是在改普通内存。若地址对应设备控制寄存器，写入的位就可能意味着更新队列尾部、启动工作等操作。Frans 在图中举出 head、tail 这样的寄存器，后面会把它们与描述符环对应起来。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　描述符在 RAM 中，DMA 让设备直接搬运数据

<section class="lecture-slide rag-ppt" id="s1125" aria-labelledby="s1125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1125-original" title="课堂板书 18:45 · 同一类访存指令，目的地却不同"><img src="assets/screen.local/s081-24-s1125.webp" width="987" height="595" alt="课堂板书 18:45：从处理器下面的 *0x… 出发，一条曲线指向 RAM，另一条指向 E1000 的寄存器。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1125" title="从 18:45 打开原片（新标签页，原站可能有声音）" aria-label="从 18:45 打开原片（新标签页，原站可能有声音）"><time>18:45</time></a></div></header>
<div>
<h4 id="s1125-title">同一类访存指令，目的地却不同</h4>
<p>从处理器下面的 <code>*0x…</code> 出发，一条曲线指向 RAM，另一条指向 E1000 的寄存器。编者对照：<code>net</code> 分支的 <code>kernel/pci.c</code> 把网卡寄存器安排在从物理地址 <code>0x40000000</code> 开始的区域。写这块区域里的控制寄存器会改变设备状态。</p>
</div>
</div>
</div>
</section>

Frans 继续区分控制路径和数据路径。控制寄存器用于告诉网卡该做什么；真正要发送或接收的包存放在 RAM 中。RAM 里还放着 TX ring 和 RX ring，两者都由一组描述符组成。初始化时，驱动把这些 ring 的地址告诉网卡，之后网卡就可以据此找到待发送的数据或可接收数据的缓冲区。

发送时，E1000 按描述符指出的地址直接读取包的内容，再送上网络。CPU 不需要逐字节把整个包搬进网卡；这就是 **DMA，直接内存访问**。接收方向同样需要预先准备好可供设备写入的内存。

<section class="lecture-slide rag-ppt" id="s1232" aria-labelledby="s1232-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1232-original" title="课堂板书 20:32 · 哪条线运送真正的包？"><img src="assets/screen.local/s081-24-s1232.webp" width="1038" height="612" alt="课堂板书 20:32：右上方 tx、rx 两排小格是描述符，旁边单独画出的方块是包缓冲区。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1232" title="从 20:32 打开原片（新标签页，原站可能有声音）" aria-label="从 20:32 打开原片（新标签页，原站可能有声音）"><time>20:32</time></a></div></header>
<div>
<h4 id="s1232-title">哪条线运送真正的包？</h4>
<p>右上方 <code>tx</code>、<code>rx</code> 两排小格是描述符，旁边单独画出的方块是包缓冲区。沿最右侧标着 <code>DMA</code> 的路径往下看，网卡直接从 RAM 取数据。左边从 CPU 指向控制寄存器的那条线只负责发出指令。</p>
</div>
</div>
</div>
</section>

约 20:41，讲解回到硬件—软件并发：CPU 与 E1000 都会操作这些环，所以“它们共享内存”只是起点，还必须约定访问权。某些描述符当前归设备处理，另一些由驱动准备或回收。接下来的 head、tail 和状态位，就是这种交接协议的一部分。

## 两个驱动入口，哪些调用会同时发生？

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　学生问：网卡和 RAM 是否各有一份 ring？

**问题。** 学生看到驱动中的数组与硬件图里的环，想知道 RAM 中是否有一组收发环，而 E1000 或驱动里又有另外一组。

**回答。** 硬件规范中的 TX/RX 描述符环就位于 RAM，CPU 与网卡访问的是这些同一份结构。不要把图中的设备与内存理解成各持一份、再互相复制的 ring。

不过，xv6 驱动确实还维护另一类数组，例如保存 mbuf 指针的 `tx_mbufs`。这是操作系统自己的记录：网卡并不知道它的存在，只知道驱动通过寄存器公布的描述符环，以及描述符中填写的数据地址。两类数组按槽位对应，但用途不同；后面的代码会解释为什么发送完成后回收内存需要这份软件记录。

<section class="lecture-slide rag-ppt" id="s1359" aria-labelledby="s1359-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1359-original" title="课堂板书 22:39 · 给同一个槽记下两种地址"><img src="assets/screen.local/s081-24-s1359.webp" width="426" height="282" alt="课堂板书 22:39：放大 RAM 一角。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1359" title="从 22:39 打开原片（新标签页，原站可能有声音）" aria-label="从 22:39 打开原片（新标签页，原站可能有声音）"><time>22:39</time></a></div></header>
<div>
<h4 id="s1359-title">给同一个槽记下两种地址</h4>
<p>放大 RAM 一角。上排是发送描述符，后来补写的 <code>tx_mbufs</code> 指向相应槽位。这里要按下标配对理解：硬件读描述符里的数据地址，驱动另存整个 <code>mbuf</code> 的指针。这个箭头不表示网卡也要遍历软件的指针数组。</p>
</div>
</div>
</div>
</section>

约 22:49，Frans 开始画软件结构：E1000 驱动有发送和接收两个主要入口。收到设备中断时，内核通过既有 trap/中断路径识别设备，再进入接收处理。这为之后讨论“上半部、下半部”与执行上下文建立基础。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　用户发送路径与中断接收路径如何相遇

课堂把在中断处理上下文中执行的部分称为驱动的 bottom half，把普通进程或内核线程调用的部分称为 top half。驱动上面是实现 IP、UDP 等协议的网络栈，再上面才是用户程序，例如 `nettests`。

用户通过文件描述符调用 `write`，内核识别这是网络相关对象，交给协议栈组织数据包，然后调用驱动的发送函数，填写 TX ring。对照 `net` 分支，`filewrite` 看到文件类型是 `FD_SOCK` 就转交 `sockwrite`，后者把数据送入 UDP 路径。之后若响应到达，网卡发出中断，内核进入接收函数检查 RX ring。

<section class="lecture-slide rag-ppt" id="s1559" aria-labelledby="s1559-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1559-original" title="课堂板书 25:59 · 一次 write 怎样走到发送端"><img src="assets/screen.local/s081-24-s1559.webp" width="951" height="559" alt="课堂板书 25:59：从红线上方写着 nettests 的椭圆出发，经过 write 进入 Net，再向下到 transmit。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1559" title="从 25:59 打开原片（新标签页，原站可能有声音）" aria-label="从 25:59 打开原片（新标签页，原站可能有声音）"><time>25:59</time></a></div></header>
<div>
<h4 id="s1559-title">一次 write 怎样走到发送端</h4>
<p>从红线上方写着 <code>nettests</code> 的椭圆出发，经过 <code>write</code> 进入 <code>Net</code>，再向下到 <code>transmit</code>。另一条箭头从左下的 <code>interrupt</code> 进入 <code>recv</code>。框内虚线分的是这两条路径通常所在的执行上下文，两侧都属于内核。</p>
</div>
</div>
</div>
</section>

关键是：接收中断不必等用户程序走到某个“收包函数”。CPU 可以原本正在执行用户代码，也可以正在执行允许中断的内核代码；一旦中断被接收，就转去执行处理程序。在本课的 xv6 自旋锁用法中，持锁会关闭本核中断，但这不等于其他核心或设备停止工作。

与此同时，发送侧可能由多个进程同时调用。课堂由此把调用层次图变成并发分析：不仅问函数在哪里，还要问**是谁在调用它、哪些调用可能同时存在**。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　发送需要锁，接收为什么可能不需要？

`nettests` 中的多进程测试会用 `fork` 创建多个子进程，让它们分别经网络栈进入发送函数。所以发送侧必须有锁或其他纪律，避免两个发送者使用同一个描述符槽，或者互相覆盖尾指针更新。

<section class="lecture-slide rag-ppt" id="s1672" aria-labelledby="s1672-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1672-original" title="课堂板书 27:52 · 三个调用者都能走到同一个发送入口"><img src="assets/screen.local/s081-24-s1672.webp" width="947" height="312" alt="课堂板书 27:52：现在红线上方三个椭圆里都写了测试进程，下面的箭头汇到 transmit()，右侧补上了 lock。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1672" title="从 27:52 打开原片（新标签页，原站可能有声音）" aria-label="从 27:52 打开原片（新标签页，原站可能有声音）"><time>27:52</time></a></div></header>
<div>
<h4 id="s1672-title">三个调用者都能走到同一个发送入口</h4>
<p>现在红线上方三个椭圆里都写了测试进程，下面的箭头汇到 <code>transmit()</code>，右侧补上了 <code>lock</code>。进程各有自己的 socket，并不意味着它们各有一个硬件发送环。</p>
</div>
</div>
</div>
</section>

Frans 对本实验接收路径给出的前提不同：同一设备的接收中断处理不会同时出现多个正在执行的 `receive` 实例；已有中断尚在处理中时，后续事件不会直接变成另一个并行接收处理。接收可以与另一个核心上的发送并行，但这还不能单独推出它需要与发送共享一把锁。

> 编者对照：`net` 起始分支的 `kernel/trap.c` 把同一设备 IRQ 的处理放在 `plic_claim()` 与 `plic_complete(irq)` 之间。这个例子依赖同一中断源的交付规则；仅凭“当前核关了中断”，推不出别的核不能运行接收代码。

**学生问：怎样判断代码属于 top half 还是 bottom half？** 回答再次强调执行上下文：这里把中断处理调用的接收路径称为下半部，把普通进程或线程上下文称为上半部。这是课堂当前采用的说法，不是仅凭函数名或代码文件位置划分。

约 29:43，Frans 开始直接回答“为什么 receive 不加锁”：首先，本实验没有多个接收实例互相竞争。还需进一步确认接收与发送是否修改相同的数据结构，不能只检查前一条。

## 回复 ARP 请求时，谁在等自己的锁？

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　接收与发送状态分离，但 ARP 会从接收回到发送

在课堂讨论的实现中，收发环及其软件记录是分离的；接收函数没有与另一接收实例竞争，也没有与发送函数并发修改同一套 ring 状态。因此课程组的接收实现没有在入口处取得发送所用的锁。

为什么一些同学“为了保险”加锁后反而 panic？Frans 画出一个平时容易忽略的调用链。收到 ARP 请求时，外部主机是在询问某个 IP 地址对应的以太网地址。接收中断进入 `e1000_recv`，把包交给 `net_rx`，协议栈识别为 ARP 请求，继续到 `net_rx_arp`，然后为了回复请求调用 `e1000_transmit`。

<section class="lecture-slide rag-ppt" id="s1977" aria-labelledby="s1977-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1977-original" title="课堂板书 32:57 · 为什么收进一个 ARP 请求会发出一个包？"><img src="assets/screen.local/s081-24-s1977.webp" width="1083" height="588" alt="课堂板书 32:57：从左上 interrupt 沿阶梯往下读。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1977" title="从 32:57 打开原片（新标签页，原站可能有声音）" aria-label="从 32:57 打开原片（新标签页，原站可能有声音）"><time>32:57</time></a></div></header>
<div>
<h4 id="s1977-title">为什么收进一个 ARP 请求会发出一个包？</h4>
<p>从左上 <code>interrupt</code> 沿阶梯往下读。<code>net_rx_arp</code> 认出询问本机地址的请求后要回信，最下面就出现了发送函数和一次 <code>acquire</code>。板书省掉了中间两步：<code>net</code> 分支的 <code>kernel/net.c</code> 还经过 <code>net_tx_arp</code> 和 <code>net_tx_eth</code>。</p>
</div>
</div>
</div>
</section>

这个发送函数仍然必须取得发送锁，因为别的进程也可能正在发送。于是，一次接收中断可以先向上调用协议栈，再从协议栈回到驱动的发送入口。软件分层图上的“上、下”并不是彼此隔绝的执行世界；这次回调仍处在原来的调用链中。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　同一调用链重复取锁：panic 的真正原因

<section class="lecture-slide rag-ppt" id="s1997" aria-labelledby="s1997-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1997-original" title="课堂板书 33:17 · 从下半部绕回上半部，执行流没有换"><img src="assets/screen.local/s081-24-s1997.webp" width="942" height="566" alt="课堂板书 33:17：大弧线从接收侧绕到 Net，再由协议栈回到虚线上方的发送入口。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=1997" title="从 33:17 打开原片（新标签页，原站可能有声音）" aria-label="从 33:17 打开原片（新标签页，原站可能有声音）"><time>33:17</time></a></div></header>
<div>
<h4 id="s1997-title">从下半部绕回上半部，执行流没有换</h4>
<p>大弧线从接收侧绕到 <code>Net</code>，再由协议栈回到虚线上方的发送入口。沿线走一遍不需要第二个进程参与，第一次接收调用此时还没有返回。</p>
</div>
</div>
</div>
</section>

**Frans 提问：** 如果 `e1000_recv` 一进来就持有 `e1000_lock`，ARP 回复继续调用发送函数，会发生什么？

**学生回答：** 发送函数会再次尝试取得同一把锁。Frans 确认：持锁者就是当前执行流自己，然而释放锁要等内部调用返回，内部调用又在等锁。xv6 的检查会发现这种重复获取并 panic，避免静默地陷入自锁等待。

<section class="lecture-slide rag-ppt" id="s2040" aria-labelledby="s2040-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2040-original" title="课堂板书 34:00 · 把新增的 acquire 放回调用栈"><img src="assets/screen.local/s081-24-s2040.webp" width="1080" height="597" alt="课堂板书 34:00：左侧添上的 acquire 位于接收入口和 net_rx 之间，右下的 acquire 仍在发送函数里。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2040" title="从 34:00 打开原片（新标签页，原站可能有声音）" aria-label="从 34:00 打开原片（新标签页，原站可能有声音）"><time>34:00</time></a></div></header>
<div>
<h4 id="s2040-title">把新增的 acquire 放回调用栈</h4>
<p>左侧添上的 <code>acquire</code> 位于接收入口和 <code>net_rx</code> 之间，右下的 <code>acquire</code> 仍在发送函数里。两处如果拿的是同一把 <code>e1000_lock</code>，内层调用就要等待外层释放它。<code>net</code> 分支的 <code>acquire</code> 发现本核已持锁，会直接触发 <code>panic(&quot;acquire&quot;)</code>。</p>
</div>
</div>
</div>
</section>

**追问：** 如果改变锁的实现，已经持有锁的执行流再次 acquire 时不阻塞呢？Frans 说，这类机制叫递归锁或可重入锁。有学生在邮件里提到，自己确实为解决这个问题修改了 xv6 的锁。它可以解决这里的重复获取问题；课程组采用的更简单方案则是接收端不取得这把不必要的锁。

**另一位学生问：为什么 receive 里会有两个线程？** Frans 纠正这个理解：问题并不需要两个接收线程。只有一次接收调用，它沿协议栈调用到了发送函数；在这条调用链里，第二次获取了已经持有的锁。下一段继续澄清这一区别。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　不是嵌套接收中断；何时接收路径才需要锁？

学生进一步确认，是不是第一个接收中断还没完成，另一个中断又进入了接收函数。Frans 明确说不是：这里的问题是 **receive → 网络栈 → ARP → transmit**，同一个执行流绕回了驱动，而不是两个接收中断同时运行。

他列出几种针对当前问题的安排：允许递归取锁；接收不取锁；或者收发使用不同的锁。对于本实验，接收没有需要这把锁保护的共享状态，因此课程组选择了最简单的一种。

<section class="lecture-slide rag-ppt" id="s2278" aria-labelledby="s2278-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2278-original" title="课堂板书 37:58 · 三种办法分别改了什么？"><img src="assets/screen.local/s081-24-s2278.webp" width="1075" height="581" alt="课堂板书 37:58：右边方框写的是递归锁，下面简写的 No recv. 指接收端不拿这把锁，不是停掉接收；Two locks 则把收发用的锁分开。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2278" title="从 37:58 打开原片（新标签页，原站可能有声音）" aria-label="从 37:58 打开原片（新标签页，原站可能有声音）"><time>37:58</time></a></div></header>
<div>
<h4 id="s2278-title">三种办法分别改了什么？</h4>
<p>右边方框写的是递归锁，下面简写的 <code>No recv.</code> 指接收端不拿这把锁，不是停掉接收；<code>Two locks</code> 则把收发用的锁分开。三种办法都针对同一条回调链，只有第一种改变了锁的语义。</p>
</div>
</div>
</div>
</section>

**追问：有没有应该给 receive 加锁的情况，例如有两块网卡？** Frans 把讨论拉回判断标准：常见原因是中断路径与进程路径共享数据结构。例如前面学过的 console/UART 相关路径，输入处理与读取侧会共同操作队列，这时需要锁保护队列。设备数量只是可能改变并发关系的条件，真正要分析的是谁与谁共享了什么。

约 38:48，他准备重画一张更抽象的软件组织图，解释如何通过队列把中断工作与后续工作分开。

## 从线程间的队列到设备的描述符环

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　用队列分开中断与线程，再看收发环

另一种常见驱动组织是让中断处理只做少量工作，例如取出到达的数据并放到队列；之后由另一个线程从队列取走，完成后续处理。这样下半部不必直接沿协议栈再调用回驱动，刚才那条递归调用链也就不会以同样方式出现。

本实验为了减少代码、简化结构，没有完全采用这种分离方式；某些数据仍会进入队列，但 ARP 这样的路径会在中断调用链里立即形成回复。Frans 并未据此说“所有驱动都应该这样写”，而是解释为什么本实验的锁安排与之前的 console 例子看起来不同。

<section class="lecture-slide rag-ppt" id="s2416" aria-labelledby="s2416-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2416-original" title="课堂板书 40:16 · 中间的队列和外侧的大弧线代表两条路"><img src="assets/screen.local/s081-24-s2416.webp" width="777" height="479" alt="课堂板书 40:16：虚线上的小方格是一条软件队列，中断处理把数据放进去，上方线程以后再取。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2416" title="从 40:16 打开原片（新标签页，原站可能有声音）" aria-label="从 40:16 打开原片（新标签页，原站可能有声音）"><time>40:16</time></a></div></header>
<div>
<h4 id="s2416-title">中间的队列和外侧的大弧线代表两条路</h4>
<p>虚线上的小方格是一条软件队列，中断处理把数据放进去，上方线程以后再取。大弧线却绕过小方格，从下半部上去又折回来。对照前面的 ARP：回复在原来的中断调用链里就发出，而交给用户的 UDP 数据可以留在 socket 队列里。</p>
</div>
</div>
</div>
</section>

约 40:31，主题转回 ring。TX/RX ring 都在 RAM 中，由 CPU 与网卡共同使用。每个槽位是一条固定格式的 descriptor；软硬件的配合可以看成生产者—消费者关系。以发送环为例，软件不断提供发送任务，网卡消耗这些任务，head 与 tail 记录双方推进到哪里。

<section class="lecture-slide rag-ppt" id="s2507" aria-labelledby="s2507-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2507-original" title="课堂板书 41:47 · 队列里排的是描述符"><img src="assets/screen.local/s081-24-s2507.webp" width="976" height="534" alt="课堂板书 41:47：这次画的是 RAM 中的两条硬件队列，不是上一张图里的线程间队列。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2507" title="从 41:47 打开原片（新标签页，原站可能有声音）" aria-label="从 41:47 打开原片（新标签页，原站可能有声音）"><time>41:47</time></a></div></header>
<div>
<h4 id="s2507-title">队列里排的是描述符</h4>
<p>这次画的是 RAM 中的两条硬件队列，不是上一张图里的线程间队列。<code>descriptors</code> 的引线落在 <code>tx</code> 的一个格子里；格子大小固定，里面用地址和长度描述大小可变的包。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　推进 tail 就是在移交描述符使用权

发送环中，软件控制 tail，硬件推进 head。驱动填好新描述符后更新 tail，通知网卡增加了可处理的任务；网卡按描述符找到数据并发送，完成后继续推进自己的位置。环的关键不是“数组能绕回去”这一点，而是每一段当前由谁管理。

Frans 在图上标出交给硬件的区域：一旦描述符已经提交给设备，软件就不能继续随意修改它。否则网卡读到的地址、长度或数据会在处理途中改变。只有设备完成工作，软件才能回收相应资源。课堂先用 head/tail 说明概念，后面的代码通过 DD 状态检查是否完成。

<section class="lecture-slide rag-ppt" id="s2640" aria-labelledby="s2640-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2640-original" title="课堂板书 44:00 · 画上短横线的几格已经交出去了"><img src="assets/screen.local/s081-24-s2640.webp" width="981" height="532" alt="课堂板书 44:00：上方 tail 连到 sw，下方 head 连到 hw。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）" aria-label="从 44:00 打开原片（新标签页，原站可能有声音）"><time>44:00</time></a></div></header>
<div>
<h4 id="s2640-title">画上短横线的几格已经交出去了</h4>
<p>上方 <code>tail</code> 连到 <code>sw</code>，下方 <code>head</code> 连到 <code>hw</code>。软件从队尾提交工作，硬件从队头取工作。上排有四格画上了内容，顶部划出已交给设备的这一段。即使 CPU 已退出发送函数，网卡也可能还在取这些字节。</p>
</div>
</div>
</div>
</section>

约 44:18，讨论切到接收方向：硬件把收到的内容放入预先提供的缓冲区，并填写描述符状态；软件检查完成状态，取走已收到的包，再将槽位交还设备。字幕在切换时仍出现了 “transmission” 一词，但随后的“已接收到的数据”及 DD 检查明确是在讲接收。

> 编者核对：约 42:12 的字幕出现了“t 加一”。不要用这句口头描述选发送槽。2020 实验页明确：TX 先使用当前 `TDT` 指向的槽，之后才把尾寄存器推进一格；RX 的下一待检查槽则是 `(RDT + 1) % RX_RING_SIZE`。对照 `net` 的初始化：发送尾部从 0 开始，接收尾部从 15 开始，第一次要看的却都是第 0 格。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　为什么采用环形队列，而不是只有一个槽？

接收描述符的 DD 位由设备设置，表示设备已完成该描述符。软件据此知道可以处理数据，处理后推进接收尾部，把缓冲能力交还设备。双方通过状态和位置配合，避免同时把同一个槽当作自己的工作区。

<section class="lecture-slide rag-ppt" id="s2727" aria-labelledby="s2727-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2727-original" title="课堂板书 45:27 · 接收方向：沿着 DD 的箭头看"><img src="assets/screen.local/s081-24-s2727.webp" width="984" height="614" alt="课堂板书 45:27：下排新增了几个叉，表示接连收到的包。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2727" title="从 45:27 打开原片（新标签页，原站可能有声音）" aria-label="从 45:27 打开原片（新标签页，原站可能有声音）"><time>45:27</time></a></div></header>
<div>
<h4 id="s2727-title">接收方向：沿着 DD 的箭头看</h4>
<p>下排新增了几个叉，表示接连收到的包。左下的 <code>DD</code> 箭头指向软件要查看的那一项，右边标的是硬件的 <code>HEAD</code>。叉是板书里的包，不是错误标记；是否完成要读对应描述符的状态位。</p>
</div>
</div>
</div>
</section>

**学生问：这是共享内存通信的一种通用方式吗？** Frans 回答，生产者—消费者式协调很常见，不仅软件之间会用，许多设备也采用类似的结构。

他进一步反问：为什么需要多个槽？像之前的 UART 示例那样，用一个发送位置、发送后等待完成，不是更简单吗？学生指出，这是为了应对突发的数据包。Frans 认可：高速网络可能以很高速度连续发送或收到一批包。发送侧一次准备多个任务，设备可以连续处理；接收侧则先把一批到来的包存进缓冲区，让 CPU 稍后逐个处理。环形布局使有限大小的队列可以循环使用。

临近 48:00，Frans 问接收队列满了会发生什么。学生想起手册中似乎有一种丢尾策略（drop-tail），试着用它来解释。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　队列满会丢包；head/tail 不是纯软件变量

**回答队列满的问题。** 这个实验模型中，如果没有可用接收槽，后来到达的包就无法放入 ring，会被丢弃。网卡没有坏、网络链路没有坏，也可能因为操作系统来不及处理突发流量而丢包。Frans 补充，TCP 等更高层协议可能负责重传，但“上层会补救”不是当前驱动能无限存储数据的理由。

<section class="lecture-slide rag-ppt" id="s2905" aria-labelledby="s2905-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2905-original" title="课堂板书 48:25 · 两端也被填上了叉，新包往哪里放？"><img src="assets/screen.local/s081-24-s2905.webp" width="955" height="241" alt="课堂板书 48:25：和刚才相比，rx 这排的右端和绕回来的左端都多了叉。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2905" title="从 48:25 打开原片（新标签页，原站可能有声音）" aria-label="从 48:25 打开原片（新标签页，原站可能有声音）"><time>48:25</time></a></div></header>
<div>
<h4 id="s2905-title">两端也被填上了叉，新包往哪里放？</h4>
<p>和刚才相比，<code>rx</code> 这排的右端和绕回来的左端都多了叉。图示的是设备用完了可用缓冲的情形：此后到达的包进不了环，已经入环的包不会为了它被覆盖。不能按草图中的格数推算实际容量。</p>
</div>
</div>
</div>
</section>

> 编者对照：这里举 TCP 是为了说明上层有可能恢复丢失的数据。`net` 中名为 `ping` 的测试用的是 UDP，与宿主机的 `server.py` 收发消息，并不是 ICMP 回显测试，也没有 TCP 替它保证重传。

**学生问：head 和 tail 只是软件对队列的抽象吗？** Frans 回到前面的硬件图：它们对应控制器寄存器，驱动与网卡都知道这些状态。“由软件控制 tail”指的是谁负责更新，不是说 tail 只存在于某个普通 C 变量里。收发方向各有相应的寄存器。

<section class="lecture-slide rag-ppt" id="s2997" aria-labelledby="s2997-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2997-original" title="课堂板书 49:57 · 红箭头指向控制器，没指向 RAM"><img src="assets/screen.local/s081-24-s2997.webp" width="836" height="258" alt="课堂板书 49:57：讲者翻回硬件图，在 E1000 内画了两条红箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=2997" title="从 49:57 打开原片（新标签页，原站可能有声音）" aria-label="从 49:57 打开原片（新标签页，原站可能有声音）"><time>49:57</time></a></div></header>
<div>
<h4 id="s2997-title">红箭头指向控制器，没指向 RAM</h4>
<p>讲者翻回硬件图，在 E1000 内画了两条红箭头。这里画的是头尾寄存器；<code>net</code> 分支的 <code>e1000_dev.h</code> 分别命名为发送侧 <code>TDH</code>、<code>TDT</code> 和接收侧 <code>RDH</code>、<code>RDT</code>（宏名均带 <code>E1000_</code> 前缀）。软件负责写尾寄存器，不等于尾指针只在软件里。</p>
</div>
</div>
</div>
</section>

约 50:09，开始看描述符格式。其字段布局由硬件规定，驱动不能按自己的喜好改变。接收描述符中最重要的字段之一是地址：它告诉网卡把收到的包写进 RAM 的哪块缓冲区。随后还有描述实际收到的数据长度和状态的字段。

<section class="lecture-slide rag-ppt" id="s3045" aria-labelledby="s3045-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3045-original" title="硬件手册画面 50:45 · 同样的地址栏，数据方向相反"><img src="assets/screen.local/s081-24-s3045.webp" width="1021" height="567" alt="硬件手册画面 50:45：两条手写箭头分别标出 rx 和 tx。" /></figure>
<div><span>硬件手册画面</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3045" title="从 50:45 打开原片（新标签页，原站可能有声音）" aria-label="从 50:45 打开原片（新标签页，原站可能有声音）"><time>50:45</time></a></div></header>
<div>
<h4 id="s3045-title">同样的地址栏，数据方向相反</h4>
<p>两条手写箭头分别标出 <code>rx</code> 和 <code>tx</code>。两种描述符的偏移 0 处都是 64 位缓冲区地址，从偏移 8 开始字段就分开了。接收时网卡往这个地址写，发送时则从这里读。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　RX 的 DD，TX 的 EOP 与 RS

接收图中用阴影区分硬件填写的字段与软件预先提供的字段。软件提供缓冲区地址；硬件收到数据后填写长度、状态等信息。DD 表示 descriptor done，是驱动检查完成情况的依据。这种字段归属再次体现了软硬件各自承担的职责。

<section class="lecture-slide rag-ppt" id="s3120" aria-labelledby="s3120-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3120-original" title="硬件手册画面 52:00 · 从接收描述符的 Status 展开到第 0 位"><img src="assets/screen.local/s081-24-s3120.webp" width="1033" height="279" alt="硬件手册画面 52:00：上行白底 Buffer Address 由软件预先填入，灰底一行包括硬件回写的 Length、Status 等字段。" /></figure>
<div><span>硬件手册画面</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3120" title="从 52:00 打开原片（新标签页，原站可能有声音）" aria-label="从 52:00 打开原片（新标签页，原站可能有声音）"><time>52:00</time></a></div></header>
<div>
<h4 id="s3120-title">从接收描述符的 Status 展开到第 0 位</h4>
<p>上行白底 <code>Buffer Address</code> 由软件预先填入，灰底一行包括硬件回写的 <code>Length</code>、<code>Status</code> 等字段。顺着蓝色弯箭头看右表：圈出的第 0 位是 <code>DD</code>。旁边的 <code>EOP</code> 表示包尾，和“本描述符已完成”是两件事。</p>
</div>
</div>
</div>
</section>

发送描述符同样有数据地址，但含义变成“去这里读取要发出的字节”。command 字段告诉网卡如何处理描述符。课堂特别解释两个位：**EOP（End of Packet）** 表示这是一个包的最后一条描述符；**RS（Report Status）** 要求设备报告处理完成状态，让驱动之后能判断是否可以回收旧缓冲区。本实验一个包放在一个描述符中，因此该描述符也就是包尾。

<section class="lecture-slide rag-ppt" id="s3215" aria-labelledby="s3215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3215-original" title="硬件手册画面 53:35 · 圈了三处，发送时用的是哪两位？"><img src="assets/screen.local/s081-24-s3215.webp" width="1048" height="311" alt="硬件手册画面 53:35：下方展开的是发送描述符的 CMD。" /></figure>
<div><span>硬件手册画面</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3215" title="从 53:35 打开原片（新标签页，原站可能有声音）" aria-label="从 53:35 打开原片（新标签页，原站可能有声音）"><time>53:35</time></a></div></header>
<div>
<h4 id="s3215-title">圈了三处，发送时用的是哪两位？</h4>
<p>下方展开的是发送描述符的 <code>CMD</code>。由右往左看，第 0 位 <code>EOP</code> 表示包尾，第 3 位 <code>RS</code> 请求状态回写。第 4 位 <code>RSV/RPS</code> 也有笔圈，但不是本实验要求的 <code>RS</code>。不能把圈过的位一律设成 1。</p>
</div>
</div>
</div>
</section>

Frans 再次强调，这些结构由硬件定义。接下来不是设计一种任意的数据结构，而是看 C 结构如何精确表达硬件格式，以及驱动怎样配合。约 53:44，Frans 提议接下来看代码，检查 mbuf、发送和接收实现。此时仍可见手册的位图，随后才切到编辑器。

## 发送：先确认旧任务完成，再提交新任务

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　发送代码：先检查完成，再回收旧 mbuf

<section class="lecture-slide rag-ppt" id="s3248" aria-labelledby="s3248-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3248-original" title="课堂终端 54:08 · 先辨认终端里留下的运行记录"><img src="assets/screen.local/s081-24-s3248.webp" width="448" height="205" alt="课堂终端 54:08：上方是服务器曾收到的 a message from xv6!，下面的 ^C 和 KeyboardInterrupt 表明它已被中断。" /></figure>
<div><span>课堂终端</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3248" title="从 54:08 打开原片（新标签页，原站可能有声音）" aria-label="从 54:08 打开原片（新标签页，原站可能有声音）"><time>54:08</time></a></div></header>
<div>
<h4 id="s3248-title">先辨认终端里留下的运行记录</h4>
<p>上方是服务器曾收到的 <code>a message from xv6!</code>，下面的 <code>^C</code> 和 <code>KeyboardInterrupt</code> 表明它已被中断。提示符写着 <code>xv6-riscv-sol-fall20</code> 和 <code>riscv-sol-fall20</code>。这是课堂演示环境的旧输出，不能据此说刚刚跑过整套 <code>nettests</code>。</p>
</div>
</div>
</div>
</section>

讲者把 `e1000.c` 翻回文件开头，那里有两组不同的东西：`tx_ring` 保存硬件描述符，另一数组保存相应槽位的 mbuf 指针。后者只是软件记录。

<section class="lecture-slide rag-ppt" id="s3267" aria-labelledby="s3267-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3267-original" title="源码走读 54:27 · 两组各有 16 项，类型却不同"><img src="assets/screen.local/s081-24-s3267.webp" width="623" height="217" alt="源码走读 54:27：同一方向的两行要配对读：tx_ring 的元素是 struct tx_desc，tx_mbufs 的元素是 struct mbuf *。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3267" title="从 54:27 打开原片（新标签页，原站可能有声音）" aria-label="从 54:27 打开原片（新标签页，原站可能有声音）"><time>54:27</time></a></div></header>
<div>
<h4 id="s3267-title">两组各有 16 项，类型却不同</h4>
<p>同一方向的两行要配对读：<code>tx_ring</code> 的元素是 <code>struct tx_desc</code>，<code>tx_mbufs</code> 的元素是 <code>struct mbuf *</code>。接收侧也照此分成两种数组。下方 <code>regs</code> 才是指向映射寄存器的指针。</p>
</div>
</div>
</div>
</section>

切换到定义后，Frans 逐项指出 `struct tx_desc` 对应硬件格式中的 64 位地址、长度、若干字节字段和 special 字段；RX 也有自己的结构声明。

<section class="lecture-slide rag-ppt" id="s3320" aria-labelledby="s3320-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3320-original" title="源码走读 55:20 · 把表格的位号对回 C 字段"><img src="assets/screen.local/s081-24-s3320.webp" width="599" height="345" alt="源码走读 55:20：先看 EOP 的 0x01 和 RS 的 0x08，正好对应命令表的第 0、3 位。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3320" title="从 55:20 打开原片（新标签页，原站可能有声音）" aria-label="从 55:20 打开原片（新标签页，原站可能有声音）"><time>55:20</time></a></div></header>
<div>
<h4 id="s3320-title">把表格的位号对回 C 字段</h4>
<p>先看 <code>EOP</code> 的 <code>0x01</code> 和 <code>RS</code> 的 <code>0x08</code>，正好对应命令表的第 0、3 位。再看 <code>struct tx_desc</code>，<code>cmd</code> 和 <code>status</code> 各占一字节。即使 <code>EOP</code> 和 <code>DD</code> 的掩码都是 1，一个用来发命令，另一个用来读完成情况。</p>
</div>
</div>
</div>
</section>

约 55:35 开始检查发送逻辑。课堂画面的 `SOL_NET` 段先排除超过 `DATA_MAX` 的包。多个进程或内核执行流可能同时发送，所以函数在访问共享状态之前要先取锁，再读 tail，检查该槽的 DD。**DD 没有置位，表示前一份任务仍未完成，不能覆盖该槽，函数返回失败。** 若已完成，才进入复用路径。

<section class="lecture-slide rag-ppt" id="s3388" aria-labelledby="s3388-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3388-original" title="源码走读 56:28 · 能靠 TDH 断定发送完毕吗？"><img src="assets/screen.local/s081-24-s3388.webp" width="540" height="204" alt="源码走读 56:28：这段位于课堂的 SOL_NET 条件内。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3388" title="从 56:28 打开原片（新标签页，原站可能有声音）" aria-label="从 56:28 打开原片（新标签页，原站可能有声音）"><time>56:28</time></a></div></header>
<div>
<h4 id="s3388-title">能靠 TDH 断定发送完毕吗？</h4>
<p>这段位于课堂的 <code>SOL_NET</code> 条件内。首先有长度上限检查，再取发送锁、读 <code>TDT</code>。注释明确说不能靠 <code>TDH</code> 可靠判断完成，紧跟着测试的是这个槽的 <code>E1000_TXD_STAT_DD</code>。</p>
</div>
</div>
</div>
</section>

如果该槽的软件记录里还有一个旧 mbuf，就可以释放它，再记录这次提交的新 mbuf。软件需要保留这个指针，因为描述符里只保存包数据地址，而发送完成后还要回收整个缓冲对象。这里不是“函数返回就发送完成”，而是旧任务完成后，在下一次复用这个槽时回收旧对象。

> 编者对照：第一次使用槽位时还没有旧包。起始代码的 `e1000_init` 就把每个 TX 槽的 DD 设好、把软件指针清零了。若本次提交失败，`kernel/net.c` 的 `net_tx_eth` 负责释放**这次没送出去的新包**，这与驱动稍后回收旧包是两回事。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　填描述符之后，为什么还要内存屏障？

接着，驱动把新 mbuf 中当前数据起点 `head` 填入描述符地址字段，填写长度，清除旧状态，设置 RS 和 EOP。**描述符准备完成之后，才更新设备的 tail 寄存器**；后者相当于告诉网卡：新任务已经可以读取了。

<section class="lecture-slide rag-ppt" id="s3420" aria-labelledby="s3420-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3420-original" title="源码走读 57:00 · 要释放的是整个对象，要发送的是其中一段"><img src="assets/screen.local/s081-24-s3420.webp" width="498" height="140" alt="源码走读 57:00：上方 mbuffree 拿到的是旧的 tx_mbufs[tail]。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）" aria-label="从 57:00 打开原片（新标签页，原站可能有声音）"><time>57:00</time></a></div></header>
<div>
<h4 id="s3420-title">要释放的是整个对象，要发送的是其中一段</h4>
<p>上方 <code>mbuffree</code> 拿到的是旧的 <code>tx_mbufs[tail]</code>。下面新描述符的 <code>addr</code> 却取自 <code>m-&gt;head</code>，并且另填 <code>length</code>。对象的起点、有效字节的起点和环上的下标，三者各有用途。</p>
</div>
</div>
</div>
</section>

在两者之间，代码使用同步屏障。Frans 解释，这要防止编译器或处理器把“通知设备”提前到“数据已准备好”之前。设备发现 tail 改变，就可能立即读描述符；如果地址、长度或 command 还不是新值，网卡就可能处理错误的数据。最后，发送函数释放锁并返回。

<section class="lecture-slide rag-ppt" id="s3472" aria-labelledby="s3472-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3472-original" title="源码走读 57:52 · 写 tail 之前的那道屏障"><img src="assets/screen.local/s081-24-s3472.webp" width="482" height="125" alt="源码走读 57:52：先找到 __sync_synchronize()，再看它下面的 regs[E1000_TDT]。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3472" title="从 57:52 打开原片（新标签页，原站可能有声音）" aria-label="从 57:52 打开原片（新标签页，原站可能有声音）"><time>57:52</time></a></div></header>
<div>
<h4 id="s3472-title">写 tail 之前的那道屏障</h4>
<p>先找到 <code>__sync_synchronize()</code>，再看它下面的 <code>regs[E1000_TDT]</code>。更新 MMIO 寄存器会让设备开始取新任务。下面的 <code>release</code> 让别的软件发送者继续，不能代替前面面向设备的发布次序。</p>
</div>
</div>
</div>
</section>

**学生要求再次解释同步调用。** Frans 从内存次序和缓存的角度解释：前面的写入必须先对后续消费者有效，不能跨越屏障随意重排。他回到 CPU、RAM、E1000 的图，说明设备需要看到新描述符，而不是旧值。

<section class="lecture-slide rag-ppt" id="s3565" aria-labelledby="s3565-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3565-original" title="课堂板书 59:25 · 如果网卡先看到了红箭头处的新值呢？"><img src="assets/screen.local/s081-24-s3565.webp" width="1040" height="617" alt="课堂板书 59:25：先看右上 RAM 里的 tx 小格，再看下方 E1000 的红箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3565" title="从 59:25 打开原片（新标签页，原站可能有声音）" aria-label="从 59:25 打开原片（新标签页，原站可能有声音）"><time>59:25</time></a></div></header>
<div>
<h4 id="s3565-title">如果网卡先看到了红箭头处的新值呢？</h4>
<p>先看右上 RAM 里的 <code>tx</code> 小格，再看下方 E1000 的红箭头。若设备先看到队尾前移，去上面却仍读到上一次的地址，它就可能取错包。学生追问的屏障，要防的就是这两处更新被反过来观察。</p>
</div>
</div>
</div>
</section>

> 编者说明：课堂用“写入落实到 RAM”作直观说明。这里可靠的结论是**先准备描述符，再发布 tail，保证设备所需的可见性与次序**；不能把普通内存屏障概括成所有平台通用的缓存刷写或非一致 DMA 同步机制。

约 59:46，Frans 抛出下一个问题：既然已经有描述符，为什么还需要 mbuf？

## 接收：一次中断通知，队列里有几个包？

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　学生问：mbuf 的链表在哪里使用？

一位学生指出，驱动向硬件交代地址是一件事，但收到的包还需要一种对象交给网络栈。Frans 认可：mbuf 是操作系统的抽象，与网卡规定的描述符格式不是一回事。收到一个包后，上层可能先把它排队，等用户进程稍后 `read`；在这段时间里，数据必须有独立的保存位置。

**追问：** 学生在自己写的驱动代码里没有调用那些链表入队、出队操作，因此不明白 mbuf 为什么要设计成可以连成链。课堂随即查找相关代码。他在 `net.c` 里先搜到的是队列操作本身。学生说，自己就只找到这里：既然驱动里没有调用这些函数，能不能把 mbuf 当作普通字节数组？

<section class="lecture-slide rag-ppt" id="s3715" aria-labelledby="s3715-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3715-original" title="源码走读 61:55 · 搜到 pop，只找到了队列的定义"><img src="assets/screen.local/s081-24-s3715.webp" width="496" height="216" alt="源码走读 61:55：编辑器把 Pops 和 mbufq_pophead 里的 pop 都高亮了。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3715" title="从 61:55 打开原片（新标签页，原站可能有声音）" aria-label="从 61:55 打开原片（新标签页，原站可能有声音）"><time>61:55</time></a></div></header>
<div>
<h4 id="s3715-title">搜到 pop，只找到了队列的定义</h4>
<p>编辑器把 <code>Pops</code> 和 <code>mbufq_pophead</code> 里的 <code>pop</code> 都高亮了。函数把队首换成原队首的 <code>next</code>，再返回旧队首。这里说明了链表怎么取元素，还没有回答到底谁在使用它。</p>
</div>
</div>
</div>
</section>

Frans 随后定位到 `sysnet.c` 里的 socket 接收路径。UDP 包经过网络栈分派后，对应的 mbuf 被放入接收 socket 的队列。

<section class="lecture-slide rag-ppt" id="s3738" aria-labelledby="s3738-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3738-original" title="源码走读 62:18 · UDP 包先得找到接收它的 socket"><img src="assets/screen.local/s081-24-s3738.webp" width="634" height="468" alt="源码走读 62:18：sockrecvudp 的参数中有远端地址和两个端口。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3738" title="从 62:18 打开原片（新标签页，原站可能有声音）" aria-label="从 62:18 打开原片（新标签页，原站可能有声音）"><time>62:18</time></a></div></header>
<div>
<h4 id="s3738-title">UDP 包先得找到接收它的 socket</h4>
<p><code>sockrecvudp</code> 的参数中有远端地址和两个端口。往下看 <code>while (si)</code>：它在查 socket 链表。匹配时跳到 <code>found</code>，找不到就释放包。这里的 <code>si-&gt;next</code> 串的是 socket，不是学生问的包链表。</p>
</div>
</div>
</div>
</section>

用户进程此刻可能正在做别的事，并未阻塞在读取上。包先留下来，待进程对这个 socket 发起读取，再从队列里取出。对照 `net` 分支，取队首的正是 `sockread`，它取出 mbuf 后把有效数据复制给用户再释放对象。一个 socket 可以累积多个 mbuf，因此需要队列链接。学生只编写最底层的发送、接收函数，没有亲自使用这些队列函数，并不表示上层提供的代码也没有使用它们。

<section class="lecture-slide rag-ppt" id="s3766" aria-labelledby="s3766-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3766-original" title="源码走读 62:46 · 真正用到 mbuf 链表的地方"><img src="assets/screen.local/s081-24-s3766.webp" width="454" height="165" alt="源码走读 62:46：在 found: 下面，mbufq_pushtail 把 m 加到这个 socket 的 rxq，wakeup 再通知读者。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3766" title="从 62:46 打开原片（新标签页，原站可能有声音）" aria-label="从 62:46 打开原片（新标签页，原站可能有声音）"><time>62:46</time></a></div></header>
<div>
<h4 id="s3766-title">真正用到 mbuf 链表的地方</h4>
<p>在 <code>found:</code> 下面，<code>mbufq_pushtail</code> 把 <code>m</code> 加到这个 socket 的 <code>rxq</code>，<code>wakeup</code> 再通知读者。两行夹在 <code>si-&gt;lock</code> 的获取与释放之间。接收驱动入口不拿发送锁，并不表示上层队列也不用锁。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　接收代码为何必须循环，而非一次中断只取一个包？

回答完 socket 队列的问题，课堂回到接收实现。函数根据接收尾部定位下一个槽，检查 DD；没有完成的新数据就停止，有则读取实际长度、更新 mbuf 的长度，并调用 `net_rx` 交给网络栈。然后为这个槽准备新的接收缓冲、清除完成状态，再更新 RDT，把该槽重新交还设备。

<section class="lecture-slide rag-ppt" id="s3852" aria-labelledby="s3852-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3852-original" title="源码走读 64:12 · 交给协议栈的包还可能有人在用"><img src="assets/screen.local/s081-24-s3852.webp" width="461" height="136" alt="源码走读 64:12：黑色光标停在 net_rx 那一行。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3852" title="从 64:12 打开原片（新标签页，原站可能有声音）" aria-label="从 64:12 打开原片（新标签页，原站可能有声音）"><time>64:12</time></a></div></header>
<div>
<h4 id="s3852-title">交给协议栈的包还可能有人在用</h4>
<p>黑色光标停在 <code>net_rx</code> 那一行。上方把硬件报告的长度记入 <code>mbuf</code> 并检查上限，下方另分配接收缓冲并检查分配结果。旧包可能还排在 socket 队列里，不能立刻让网卡在原地写下一个包。</p>
</div>
</div>
</div>
</section>

**核心问题：为什么这些步骤包在循环里？** 有些同学最初只处理一个包，结果 `nettests` 运行到某个阶段就不再收到响应。学生猜测，批量处理能摊薄中断成本。Frans 说这的确是好处，但先要看到更根本的正确性问题。

<section class="lecture-slide rag-ppt" id="s3900" aria-labelledby="s3900-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3900-original" title="源码走读 65:00 · 中断把处理程序叫来，什么决定退出？"><img src="assets/screen.local/s081-24-s3900.webp" width="503" height="155" alt="源码走读 65:00：看 while(1) 和下面的 break。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）" aria-label="从 65:00 打开原片（新标签页，原站可能有声音）"><time>65:00</time></a></div></header>
<div>
<h4 id="s3900-title">中断把处理程序叫来，什么决定退出？</h4>
<p>看 <code>while(1)</code> 和下面的 <code>break</code>。注释说 <code>RDT</code> 在下次应查位置的前一格；下一项没有 <code>DD</code> 才停止。这里没有用一个“待兑现的中断个数”限制循环次数。</p>
</div>
</div>
</div>
</section>

第一个包到来时，设备提出中断请求；CPU 可能还在关闭中断的临界区，尚未执行接收函数。这期间更多包仍然可以被 DMA 到空闲描述符中。**设备提出的通知，不是软件可以逐个兑现的“每包一张票”。** 等处理程序终于运行时，ring 中可能已积累多包。如果只取第一个，其他包就会留下来。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　突发响应的反例，以及“扫描整环”没有得到定论

Frans 用并发测试说明后果：假设同时发出约十个请求，多个响应接连回来；第一个响应触发通知，其余响应进入 ring。若接收函数只拿走一个就退出，上层会继续等待剩下的响应，可它们实际上已经在 ring 里，未必还会有新中断推动处理，于是程序看上去卡住了。

这里和前面讲过的“队满丢包”有一个关键区别：**那时是新包没能入环，这次是包已经入环，却没有交给等它的进程。**

如果测试始终“发一个、等一个”，可能完全暴露不出这个错误。因此循环不只是提高效率，还要清理已经到达的工作。正确的停止条件来自描述符状态，而不是“本次已经处理了一条中断”。

> 编者对照：`user/nettests.c` 的单进程部分顺次调用 100 次 `ping`，每次写完等到回复才返回。多进程部分则创建 10 个子进程，用不同的本地端口各做一次 `ping`。后者允许多个回复挤在一起；“一次通知、九个滞留”是课堂构造的一种可能时序，不是每次运行都固定丢掉九个包。

**学生问：改成一个 for 循环，扫描整条队列，会不会也错？** Frans 最初说，可以考虑检查 DD，只处理完成的项；但马上补充自己没有尝试过，不能确认这个方案。学生又提醒，在软件读取 tail 之后，设备仍可能收到更多包。Frans 随后强调，任意绕环扫描很危险：必须遵守 tail/head 所表达的所有权边界，并只消费已经交给软件的完成项。

<section class="lecture-slide rag-ppt" id="s4128" aria-labelledby="s4128-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4128-original" title="源码走读 68:48 · 遍历一圈以后，敢把尾寄存器写到哪里？"><img src="assets/screen.local/s081-24-s4128.webp" width="454" height="93" alt="源码走读 68:48：追问期间屏幕仍是原来的接收函数。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4128" title="从 68:48 打开原片（新标签页，原站可能有声音）" aria-label="从 68:48 打开原片（新标签页，原站可能有声音）"><time>68:48</time></a></div></header>
<div>
<h4 id="s4128-title">遍历一圈以后，敢把尾寄存器写到哪里？</h4>
<p>追问期间屏幕仍是原来的接收函数。末尾的 <code>Move the tail pointer</code> 更新的是设备寄存器 <code>RDT</code>，不只是改一个遍历变量。如果跳过仍在使用的槽，再把边界推到它后面，就无法说明交还给设备的整段是否都已准备好。</p>
</div>
</div>
</div>
</section>

区别不在于写 `for` 还是 `while`，而在于从哪里开始、能否跳过一个还没完成的槽，以及可以把边界推进到哪里。课堂**没有给出“任意扫描所有槽位一定正确”的结论**，也没有运行这个替代方案。保留下来的结论是按环的协议和完成状态推进，而不是把一次遍历当作已验证的新实现。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　mbuf 的 head 指针为什么不能代替 buf 数组？

**学生追问 mbuf：** 既然 `head` 已经指向数据，为什么还需要那个叫 backing store 的字符数组？课堂查看 `net.h` 中的定义。Frans 解释，`buf` 才是真正分配出来、用来容纳数据包字节的空间；`head` 只是指向这块空间内部、标识当前包数据从哪里开始的指针。

换句话说，“地址在哪里”与“那里实际有多少存储空间”不是同一件事。只保留一个指针不会自动产生包的存储。画面中的注释还显示，这样的对象可以通过移动有效数据边界支持头部空间等操作。

<section class="lecture-slide rag-ppt" id="s4200" aria-labelledby="s4200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4200-original" title="源码走读 70:00 · 头部空间怎样变成包的一部分？"><img src="assets/screen.local/s081-24-s4200.webp" width="635" height="378" alt="源码走读 70:00：上面的 *head 保存地址，buf[MBUF_SIZE] 提供实际存储，next 指向另一只 mbuf。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）" aria-label="从 70:00 打开原片（新标签页，原站可能有声音）"><time>70:00</time></a></div></header>
<div>
<h4 id="s4200-title">头部空间怎样变成包的一部分？</h4>
<p>上面的 <code>*head</code> 保存地址，<code>buf[MBUF_SIZE]</code> 提供实际存储，<code>next</code> 指向另一只 <code>mbuf</code>。对照下方三段：在预留的 <code>headroom</code> 内，<code>push</code> 向左扩展有效数据，可以加协议头；<code>pull</code> 向右收回开头，可以剥掉协议头。移动边界不需要把整包搬一次。</p>
</div>
</div>
</div>
</section>

Frans 补充，类似 mbuf 的结构在网络栈中很常见，课程也可以把它进一步简化，只是这里保留了更接近实际系统的组织。讲者提到 Linux 有相似结构。编者术语说明：Linux 常用的是 `sk_buff`，并非所有系统都将其命名为 mbuf。

约 70:49，他征询学生意见：继续讲网卡的更多细节，还是留下时间谈 mmap？没有明确偏好后，约 71:31 决定转到 mmap。他说明这次要回答的更接近“为什么要有 mmap”，而不是完整展开它的实验实现。

## 用地址选取文件记录，课后再问一次中断

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　文件里的结构数组：读出修改后直接 write，会写回原处吗？

切换话题之后，Frans 从文件 API 讲起。文件系统除了目录、链接等接口，还提供最熟悉的 `open`、`read`、`write`、`close`。假设应用把一个文件解释为一组结构，每个结构例如占 16 字节，现在想修改其中某个结构的字段。

一个直觉做法是：打开文件，把开头 16 字节读到缓冲区，在内存里把某个字段改为 1，再调用 `write` 写回，最后关闭文件。Frans 在文件示意图上指出目标记录，并问：这次写入真的会改变刚读出的那条记录吗？

<section class="lecture-slide rag-ppt" id="s4490" aria-labelledby="s4490-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4490-original" title="课堂板书 74:50 · 问号指的是文件，不是 buf"><img src="assets/screen.local/s081-24-s4490.webp" width="851" height="610" alt="课堂板书 74:50：右边的长条从底部的 0 往上数，每格代表一条记录。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4490" title="从 74:50 打开原片（新标签页，原站可能有声音）" aria-label="从 74:50 打开原片（新标签页，原站可能有声音）"><time>74:50</time></a></div></header>
<div>
<h4 id="s4490-title">问号指的是文件，不是 buf</h4>
<p>右边的长条从底部的 0 往上数，每格代表一条记录。左边已经写好 <code>buf[0] = 1</code>，右边问号却指着文件开头。内存中的第一个字节确实改了；还没有确定的是，下一次 <code>write</code> 会把这个 1 放到文件的哪一格。</p>
</div>
</div>
</div>
</section>

课堂停下来等待回答，随后反复引导学生关注“写入从文件的哪里开始”。重要的不是改的是第几个字节，而是 `read` 和 `write` 还通过打开文件对象共享了**当前偏移量**。本段字幕对所指字段位置有“首字节／第三字节”的不一致。板书可以核实的是 `buf[0] = 1`，所以这个例子按缓冲区首字节来读。后面改用指针时才写出成员名 `b`，没有给出结构体声明。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　read 推进偏移；lseek 修正位置；mmap 改变访问方式

Frans 提醒，读取成功后文件偏移会推进。读完开头的 16 字节，当前偏移就是 16；接着调用没有显式位置参数的 `write`，写入会从 16 开始，而不是回到 0。学生回答“从长度那里开始”，讲者确认这会改变后面的区域，而非原先想修改的第一条记录。

<section class="lecture-slide rag-ppt" id="s4557" aria-labelledby="s4557-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4557-original" title="课堂板书 75:57 · 读完 16 字节，写入起点跟着走了"><img src="assets/screen.local/s081-24-s4557.webp" width="860" height="612" alt="课堂板书 75:57：左边补了 offset 0 → 16。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4557" title="从 75:57 打开原片（新标签页，原站可能有声音）" aria-label="从 75:57 打开原片（新标签页，原站可能有声音）"><time>75:57</time></a></div></header>
<div>
<h4 id="s4557-title">读完 16 字节，写入起点跟着走了</h4>
<p>左边补了 <code>offset 0 → 16</code>。右边新写的 1 在标着 16 的分界线上方：若读写都完整传送 16 字节，读到的是偏移 0 至 15，写到的是 16 至 31。两次都用 <code>buf</code>，不代表两次都从文件开头算起。</p>
</div>
</div>
</div>
</section>

> 编者对照：在 `mmap` 起始分支的 `kernel/file.c` 里，普通文件的 `fileread` 和 `filewrite` 都把同一个打开文件对象的 `f->off` 交给下层，并按实际传输的字节数推进它。若只读到 8 字节，偏移就是 8，不是请求的 16。

通常的 Unix 接口可以用 `lseek` 调整偏移：在写之前把位置设置回 0，就能写回刚才读出的那段。课堂只是说明该调用的目的，没有实现它；原始 xv6 也不提供完整 Unix 的全部调用，不能据此假定基础 xv6 已有 `lseek`。

<section class="lecture-slide rag-ppt" id="s4606" aria-labelledby="s4606-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4606-original" title="课堂板书 76:46 · 把文件位置拨回去，再写"><img src="assets/screen.local/s081-24-s4606.webp" width="868" height="611" alt="课堂板书 76:46：buf[0] = 1 和 write 之间多了一行 lseek，旁边的 off = 0 是这一步的目的。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4606" title="从 76:46 打开原片（新标签页，原站可能有声音）" aria-label="从 76:46 打开原片（新标签页，原站可能有声音）"><time>76:46</time></a></div></header>
<div>
<h4 id="s4606-title">把文件位置拨回去，再写</h4>
<p><code>buf[0] = 1</code> 和 <code>write</code> 之间多了一行 <code>lseek</code>，旁边的 <code>off = 0</code> 是这一步的目的。右图的叉和箭头对比的是原本想改的一格与先前写错的一格。板书省略了 Unix 调用中指定定位基准的参数。</p>
</div>
</div>
</div>
</section>

为什么 mmap 对这种场景方便？Frans 开始写另一组操作：先打开文件，再把它以可读写权限、`MAP_SHARED` 和文件偏移 0 映射到地址空间，得到指向映射起点的指针。接下来就可以通过该指针定位结构和字段，而不必每改一处都手动安排 read、seek、write 的文件位置。

<section class="lecture-slide rag-ppt" id="s4677" aria-labelledby="s4677-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4677-original" title="课堂板书 77:57 · 换成映射，位置写进了参数"><img src="assets/screen.local/s081-24-s4677.webp" width="1031" height="289" alt="课堂板书 77:57：第一行仍是打开文件。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4677" title="从 77:57 打开原片（新标签页，原站可能有声音）" aria-label="从 77:57 打开原片（新标签页，原站可能有声音）"><time>77:57</time></a></div></header>
<div>
<h4 id="s4677-title">换成映射，位置写进了参数</h4>
<p>第一行仍是打开文件。下一行用 <code>h</code> 接住返回地址，<code>len</code> 描述范围，读写权限和 <code>shared</code> 各管一件事。末尾 <code>fd, 0</code> 指明映射哪个文件、从文件哪里开始；这个 0 并不是在重置 <code>fd</code> 的当前位置。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　mmap 适合随机访问结构，流式 I/O 仍有自己的优势

在映射方案里，应用用指针修改相应字段，之后解除映射。Frans 对照图中的文件与内存位置，强调这种接口在操作“文件内部的数据结构”时更自然：把文件看作一个可寻址的字节数组，按地址访问所需部分，而不是靠不断改变隐含偏移定位。

<section class="lecture-slide rag-ppt" id="s4740" aria-labelledby="s4740-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4740-original" title="课堂板书 79:00 · 这一次，箭头就落在第一条记录上"><img src="assets/screen.local/s081-24-s4740.webp" width="1034" height="503" alt="课堂板书 79:00：h-&gt;b = 1 通过映射起点访问字段，右边箭头指向底部的小格。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）" aria-label="从 79:00 打开原片（新标签页，原站可能有声音）"><time>79:00</time></a></div></header>
<div>
<h4 id="s4740-title">这一次，箭头就落在第一条记录上</h4>
<p><code>h-&gt;b = 1</code> 通过映射起点访问字段，右边箭头指向底部的小格。上一版得先复制、再定位、再写回；这里用地址选取目标。末行 <code>munmap(h)</code> 是简写，实验接口还要给解除映射的长度。</p>
</div>
</div>
</div>
</section>

**学生问：大型存储系统或数据库会使用这种方式吗？** Frans 回答，有不少应用会用 mmap，这类数据结构访问是它吸引人的用途。这个回答说明接口的适用场景，没有比较具体数据库产品，也不构成“所有数据库都使用 mmap”的结论。

他同时为传统接口辩护：标准输入不断产生字节、程序顺序读取，再向另一个流写出结果时，read/write 很合适，偏移自动推进反而有利。mmap 的方便之处在于对文件不同位置的结构化访问。两种接口各有擅长的访问模式，而不是旧接口完全被新接口取代。

> 编者对照：`mmap` 起始分支中的 `user/mmaptest.c` 会先关闭文件描述符，再访问映射。它允许只读打开的文件建立私有可写映射，却要求拒绝同一打开方式下的共享可写映射。共享写入的例子改用读写方式打开文件，解除前两页的映射后再打开文件，检查原有范围里的字节是否已改。2020 实验不要求各进程共享同一物理页。

> 课堂讲的是访问接口与便利性，没有展开落盘时机、事务、崩溃一致性或持久化保证。能在文件里读回修改，不能证明掉电后修改仍在。

约 80:36，Frans 因时间所限结束 mmap 话题；本讲没有继续演示页故障处理或 mmap 实验完整解法。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:49　课程结束之后，还有一道中断问题

Frans 宣布本学期课程结束，再次邀请大家填写评价。他提到远程学期无法面对面交流的遗憾，也感谢学生在讲座、论文和实验中的投入。助教随后感谢同学参加 office hours 和 check-off：这是他们第一次采用这种实验面谈形式，也一起应对了远程教学中的变化。

<section class="lecture-slide rag-ppt" id="s4909" aria-labelledby="s4909-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4909-original" title="课堂板书 81:49 · 板书写了结束，答疑还没结束"><img src="assets/screen.local/s081-24-s4909.webp" width="811" height="365" alt="课堂板书 81:49：The end 下面是开场时写过的 Subject evaluation。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=4909" title="从 81:49 打开原片（新标签页，原站可能有声音）" aria-label="从 81:49 打开原片（新标签页，原站可能有声音）"><time>81:49</time></a></div></header>
<div>
<h4 id="s4909-title">板书写了结束，答疑还没结束</h4>
<p><code>The end</code> 下面是开场时写过的 <code>Subject evaluation</code>。课程总结和致谢之后，学生又把问题拉回网卡：在收包循环之外，谁通知硬件这次中断已经被看见了？</p>
</div>
</div>
</div>
</section>

**约 83:00 的课后提问。** 一位学生道谢后继续问：硬件怎么知道软件已经处理完前一次接收中断，从而允许后续中断？

**回答。** Frans 指着驱动的中断相关寄存器操作，解释有多个层次：软件要告诉网卡已经看到这次中断，让它可以继续报告后续事件；但这不等于 CPU 当场就已经允许响应中断。处理器还有自己的中断使能状态，等处理器重新允许接收中断、设备又有请求时，处理程序才可能再次进入。学生表示自己忘了这一处寄存器操作。

<section class="lecture-slide rag-ppt" id="s5040" aria-labelledby="s5040-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5040-original" title="源码走读 84:00 · 先确认中断原因，后进入收包循环"><img src="assets/screen.local/s081-24-s5040.webp" width="554" height="262" alt="源码走读 84:00：从上往下读 e1000_intr()：先写 regs[E1000_ICR] = 0xffffffff，再调用 e1000_recv()。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/W9m6m0OGNB8?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）" aria-label="从 84:00 打开原片（新标签页，原站可能有声音）"><time>84:00</time></a></div></header>
<div>
<h4 id="s5040-title">先确认中断原因，后进入收包循环</h4>
<p>从上往下读 <code>e1000_intr()</code>：先写 <code>regs[E1000_ICR] = 0xffffffff</code>，再调用 <code>e1000_recv()</code>。所以这次写寄存器只能表示软件已看到通知，不可能证明下面的接收循环已经跑完。这两行在 <code>net</code> 起始分支中就已经存在。</p>
</div>
</div>
</div>
</section>

> 编者核对：画面补足了字幕没有念清的寄存器名及顺序。讲者口头说“重新允许中断”，这里具体显示的是对 ICR 中断原因状态的确认/清除，不是修改 CPU 中断使能位，也不是展示 IMS 屏蔽设置。设备状态确认、平台中断控制器的完成通知和 CPU 中断使能是不同层次；末段没有逐项推演平台控制器的完整协议。对照 `net` 的 `devintr()`，要等 `e1000_intr()` 返回，才会调用 `plic_complete(irq)` 通知 PLIC 这次 IRQ 的处理已结束。这一步和图中写 ICR 的时间点也不同。

最后是征询其他问题和相互道谢。最后一条自动字幕从 84:48.400 延续到 84:50.480，超过视频元数据时长；本页时间上限按 84:49 截止，不把尾部单词扩写成新的内容。

## 来源与说明

- **V24**：Frans Kaashoek 主讲，David Morejon 频道，*6.S081 Fall 2020 Lecture 24: Final Q&A lecture*，2020-12-09 上传；视频 ID `W9m6m0OGNB8`，时长 84:49。视频入口见课程页视频信息。
- **C24**：YouTube 原语言英文自动字幕，无人工字幕可用；完整阅读 2,257 条有效文本事件，范围 00:06.960–84:50.480，按 28 个窗口自主组织为中文译述。时间窗口用于定位，不声称是逐句对齐译文。未全片听音或连续观看。
- **S24**：[2020 官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html) 将 12 月 9 日列为 LEC 24 Q&A，没有列出本讲的 PDF 或指定阅读。板书、SiFive 实物与框图、描述符位图均取自课堂实录，不是单独发布的课件。硬件手册只对照了课堂显示的部分。
- **网络实验**：[2020 年实验页](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html) 与 `net` 起始分支 `8c336ca`。对照了 `kernel/e1000.c`、`e1000_dev.h`、`pci.c`、`trap.c`、`plic.c`、`spinlock.c`、`net.c`、`net.h`、`sysnet.c`、`file.c`、`user/nettests.c`、`server.py` 和 `grade-lab-net`。起始分支给出了初始化与中断确认，两个收发函数留给学生补全；课堂展示的是 `riscv-sol-fall20` 的片段。
- **文件映射实验**：[2020 年实验页](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html) 与 `mmap` 起始分支 `82bc3d5`。对照了 `kernel/file.c`、`fcntl.h`、`syscall.h`、`trap.c`、`user/user.h`、`usys.pl`、`mmaptest.c` 和 `grade-lab-mmap`。该分支已有权限常量和测试，尚未接入两个映射系统调用。课堂展示的是应用侧的省略式板书。
- **版本与使用范围**：教材辅助快照 `e23d53f`、两条实验起始分支和录课工作树不是同一版本。这里的源码与测试对照为静态阅读，未执行评分或复现实验结果。原片与课堂资料权利归原作者，仅按授权用于个人非商业学习；英文自动字幕保留原始记录，技术名词按板书和对应代码校订。

- **画面与定位**：MIT 6.S081 Fall 2020，[第 24 讲实录](https://youtu.be/W9m6m0OGNB8)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
