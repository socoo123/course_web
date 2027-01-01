---
source: 官方课表所链 Lecture 4 视频，英文自动字幕全读后按原片顺序自主译述；技术词与数字对照原片关键帧、官方提纲及固定 2020 源码
video: Frans Kaashoek · 6.S081 Lecture 4: Page Tables · 93:05
status: 据英文自动字幕按原序整理 31 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
---

# 第 4 讲 · 页表与虚拟内存

同一个 `0x1000`，为什么在不同进程中能指向不同内存？Frans Kaashoek 先在图上拆出页号和偏移，再用 GDB 追踪串口页的三级索引。到 81 分钟后，留下来的同学又把 `walk` 的返回值、页表页放在哪里和 `etext` 的边界问了一遍。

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

## 把一次越界写放进两种内存模型

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　从已有印象开始：页表为什么值得再学一次？

开场完成声音检查后，Frans 向各地同学问好，并关心当时美国西海岸、佛罗里达和阿拉巴马受灾地区的同学。今天讲虚拟内存，具体集中在页表；这个主题之后还会在多次讲座和实验中回来。

他先请同学回忆以前的计算机系统课程里学过什么。自己第一次接触虚拟内存时，觉得它不过是把虚拟地址映射到物理地址的一张表，似乎不难。真正开始编程使用这套机制后，才发现其中的细节既棘手又有力量。接下来的课程和实验，要让大家获得的正是这种实现层面的理解。

几位同学依次作答：有人记得页内偏移不需要单独映射，可以减少映射记录；有人记得它用地址的表示层保护底层物理资源；还有人开始描述每个进程独立的地址空间。Frans 此时没有直接给出完整定义，而是让大家先把“映射”“偏移”“保护”这些已有印象说出来。

> **编者说明：** 自动字幕对开场点名和先修课程编号识别不稳定，这里不据此确定人名或课程号；保留可辨认的技术回答。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　把“映射”与“隔离”连接起来

接着的同学把思路说得更完整：每个进程可以有自己的地址空间，由内存管理单元把其中的虚拟地址翻译成物理地址。翻译以块为单位，低位保持不变；另一位同学强调，这让每个进程都能假定自己拥有独立的一套内存，是隔离的基础。

Frans 归纳出两条主线。第一，存在某种地址映射。第二，映射不是单纯改变数字，而是帮助实现隔离。这正是本课程此时讨论虚拟内存的原因。后续编程会展示它能支持哪些更有意思的行为，但今天首先把基本机制讲清楚。

本讲安排分成三部分：先解释地址空间，明确想得到的抽象；再研究 RISC-V 的分页硬件，看硬件具体如何执行翻译；最后进入 xv6，查看内核地址空间与用户地址空间的安排，以及相关代码。现代处理器普遍有某种分页支持，本课选用的是 xv6 实际使用的 RISC-V 机制。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="课表板书 p.1 · 三步走到 xv6 的页表代码"><img src="assets/slides.local/s081-04-p01.webp" width="1800" height="1013" alt="课表板书 p.1：先把 Address spaces 当成要兑现的承诺，再看 RISC-V 分页硬件给了什么手段，最后看 xv6 怎样利用它。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">三步走到 xv6 的页表代码</h4>
<p>先把 <code>Address spaces</code> 当成要兑现的承诺，再看 RISC-V 分页硬件给了什么手段，最后看 xv6 怎样利用它。贯穿三步的问题是：同一个地址换个进程，为什么能指向不同内存？</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　没有内存隔离时，一个错误指针能破坏谁？

Frans 重新画出用户程序与内核的关系：上面有 shell、cat，以及同学在 util 实验里编写的工具，下面是内核。希望在每个程序周围画出的框，真正成为保护边界：程序之间不能任意干扰，应用也不能因为错误或恶意行为破坏内核。

<section class="lecture-slide rag-ppt" id="s0411" aria-labelledby="s0411-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0411-original" title="课堂板书 06:51 · 先画出共享一个内核的几个程序"><img src="assets/screen.local/s081-04-s0411.webp" width="1398" height="631" alt="课堂板书 06:51：sh 与 cat 分别画在圈里，下面只有一个 Kernel / OS。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=411" title="从 06:51 打开原片（新标签页，原站可能有声音）" aria-label="从 06:51 打开原片（新标签页，原站可能有声音）"><time>06:51</time></a></div></header>
<div>
<h4 id="s0411-title">先画出共享一个内核的几个程序</h4>
<p><code>sh</code> 与 <code>cat</code> 分别画在圈里，下面只有一个 <code>Kernel / OS</code>。桌面上看得见的程序互不相同，机器上却没有三份独立的物理内存。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开画完隔离边界的存档页</summary><figure class="diagram" id="p02-original" title="课表板书 p.2 · 后补的方框才是设计目标"><img src="assets/slides.local/s081-04-p02.webp" width="1800" height="1013" alt="课表板书 p.2：圆圈外各加了一层方框。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">后补的方框才是设计目标</h4>
<p>圆圈外各加了一层方框。要让这层边界生效，内核必须能约束一个程序发出的每一次内存访问，而不是请它在发现指针有问题时主动停下来。</p>
</div>
</div>
</div>
</section>

今天只聚焦这个目标的内存部分。机器实际上只有一组 DRAM 芯片；内核的代码、数据、栈，以及运行中的 shell、cat，都必须存放在这些物理存储单元里。仅仅把它们放在不同位置，并不自动产生隔离。

<section class="lecture-slide rag-ppt" id="s0495" aria-labelledby="s0495-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0495-original" title="课堂板书 08:15 · 把几个程序放回同一根物理地址轴"><img src="assets/screen.local/s081-04-s0495.webp" width="1158" height="884" alt="课堂板书 08:15：从 0 往上依次能看到内核 K、sh 和 cat。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=495" title="从 08:15 打开原片（新标签页，原站可能有声音）" aria-label="从 08:15 打开原片（新标签页，原站可能有声音）"><time>08:15</time></a></div></header>
<div>
<h4 id="s0495-title">把几个程序放回同一根物理地址轴</h4>
<p>从 0 往上依次能看到内核 K、<code>sh</code> 和 <code>cat</code>。它们占据不同位置，但如果所有程序都能使用从 0 到顶部的任意地址，横线就只是在纸上划了区域。</p>
</div>
</div>
</div>
</section>

他用一个简化例子说明风险：假设 shell 的内存位于物理地址 1000 到 2000。cat 的程序出错，把数值 1000 放进 `a0`，然后通过这个地址存入数值 7。如果指令可以直接使用任意物理地址，这次存储就会改写 shell 的内存。问题不是 shell 和 cat 是否合作，而是 cat 根本不应该有凭一个错误数字触及 shell 私有内存的能力。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开含课堂伪指令的完整内存图</summary><figure class="diagram" id="p03-original" title="课表板书 p.3 · 1000 是写到哪里，7 是写入什么"><img src="assets/slides.local/s081-04-p03.webp" width="1800" height="1013" alt="课表板书 p.3：中间的 1000 落在 sh 所占区域的起点，右边的两行则是 cat 的动作。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">1000 是写到哪里，7 是写入什么</h4>
<p>中间的 1000 落在 <code>sh</code> 所占区域的起点，右边的两行则是 <code>cat</code> 的动作。把地址放进寄存器，再拿它当写入位置，错误才真的越过程序边界。</p>
</div>
</div>
</div>
</section>

> **编者说明：** 这里保留的是板书伪指令的含义“向 a0 所指位置写 7”，不把字幕里不完整的指令拼成可执行 RISC-V 汇编。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　每个程序的地址 1000，都可以是它自己的 1000

<section class="lecture-slide rag-ppt" id="s0550" aria-labelledby="s0550-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0550-original" title="课堂板书 09:10 · 从错误程序的一侧读这次越界"><img src="assets/screen.local/s081-04-s0550.webp" width="1232" height="859" alt="课堂板书 09:10：顺着 a0 的值找左侧地址刻度。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=550" title="从 09:10 打开原片（新标签页，原站可能有声音）" aria-label="从 09:10 打开原片（新标签页，原站可能有声音）"><time>09:10</time></a></div></header>
<div>
<h4 id="s0550-title">从错误程序的一侧读这次越界</h4>
<p>顺着 <code>a0</code> 的值找左侧地址刻度。假如硬件把指令给出的 1000 直接送到这里，<code>cat</code> 虽然运行在上方，却能改写下方 shell 的数据。</p>
</div>
</div>
</div>
</section>

解决目标称为**地址空间**：让 cat、shell 和内核分别拥有自己的地址命名范围。它们都可以从地址 0 开始向上编号，但同一个数字在不同空间里不必表示同一个物理位置。

<section class="lecture-slide rag-ppt" id="s0620" aria-labelledby="s0620-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0620-original" title="课堂板书 10:20 · 一根地址轴变成三组编号"><img src="assets/screen.local/s081-04-s0620.webp" width="1594" height="817" alt="课堂板书 10:20：左框 cat 和中框 sh 各有自己的 0，右边内核也单独画了框。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=620" title="从 10:20 打开原片（新标签页，原站可能有声音）" aria-label="从 10:20 打开原片（新标签页，原站可能有声音）"><time>10:20</time></a></div></header>
<div>
<h4 id="s0620-title">一根地址轴变成三组编号</h4>
<p>左框 <code>cat</code> 和中框 <code>sh</code> 各有自己的 0，右边内核也单独画了框。三个框描述的是地址的解释范围，并不表示主板装上了三份 DRAM。</p>
</div>
</div>
</div>
</section>

回到刚才的例子，cat 执行“向地址 1000 写入 7”时，假如这个位置可写，修改的是 cat 自己地址空间里的 1000，而不是 shell 的 1000。理想情况下，cat 根本没有一个可用地址能命名 shell 的私有内存；这比要求 cat 自觉不碰某段地址要强得多。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="课表板书 p.4 · 原来的写操作现在只在 cat 的框里解释"><img src="assets/slides.local/s081-04-p04.webp" width="1800" height="1013" alt="课表板书 p.4：左边保留了 1000 与写 7 的标记。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">原来的写操作现在只在 cat 的框里解释</h4>
<p>左边保留了 1000 与写 7 的标记。若 <code>cat</code> 的 1000 有可写映射，写入就落到它对应的页里；若没有，访问会失败，不会按同一数字继续去找 <code>sh</code>。</p>
</div>
</div>
</div>
</section>

接下来真正的实现问题是：只有一份物理内存，怎样同时承载所有这些相互独立的地址空间？抽象上每个进程都有自己的内存世界，最终仍必须落到那一组实际 DRAM 芯片上。

**学生问：** 物理硬件的空间有限，虚拟地址也有最大值。设计时是不是会把虚拟地址空间限制得足够小，使它能放进物理内存？这个问题引出下一段对“可表示的地址范围”与“实际拥有的内存”的区分。

## 由谁选择地址翻译规则

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　地址空间大小不等于已分配内存

**Frans 回答：** 不一定。虚拟地址空间可以比物理内存大，物理内存也可以比单个虚拟地址空间大；后面会看到这种灵活性从哪里来。

**学生追问：** 如果很多进程都使用大量内存，物理内存会不会耗尽？会。若许多大型应用既需要页表，又分配大量数据页，最终就可能没有可用内存。Frans 请大家联系正在做的 syscall 实验：报告空闲内存时，查看的是哪里？同学答出 `kalloc`。

`kalloc` 管理一份空闲页链表。链表耗尽后，再申请就会返回空指针。操作系统需要合理处理这种失败，并把无法分配内存的结果传回应用；虚拟地址范围很大，不意味着能够无限供应物理页。

讲解随后转向硬件方案。CPU 执行 load、store 或其他涉及地址的指令时，可以把指令产生的地址理解为虚拟地址。它先经过内存管理单元 MMU，再成为实际访问硬件的物理地址。这个转换机制是处理器提供的硬件支持，不需要应用在每次访问前自己调用一个翻译函数。

> **编者校注：** 从下一个例子起，讲者把地址改写为十六进制 `0x1000`，不是前面假设的十进制 1000。等到按页翻译时，这个新数值正好是 4 KiB 页的起点。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　页表在内存中，MMU 负责查表

开启分页后，指令中的地址先交给 MMU。比如 `a0` 里存着某个虚拟地址，MMU 按映射把它换成物理地址，之后才到内存中读取或写入相应位置。此时先把映射想成左右两列：一边虚拟地址，一边物理地址；具体目标位置可以由内核决定。

<section class="lecture-slide rag-ppt" id="s0945" aria-labelledby="s0945-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0945-original" title="课堂板书 15:45 · 先沿箭头分清 VA 和 PA"><img src="assets/screen.local/s081-04-s0945.webp" width="1671" height="695" alt="课堂板书 15:45：从 a0 中的 0x1000 出发，CPU 到 MMU 这一段标 VA，MMU 到内存的一段才标 PA。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=945" title="从 15:45 打开原片（新标签页，原站可能有声音）" aria-label="从 15:45 打开原片（新标签页，原站可能有声音）"><time>15:45</time></a></div></header>
<div>
<h4 id="s0945-title">先沿箭头分清 VA 和 PA</h4>
<p>从 <code>a0</code> 中的 <code>0x1000</code> 出发，CPU 到 MMU 这一段标 VA，MMU 到内存的一段才标 PA。地址经过翻译，指令要写入的那个值并不需要翻译。</p>
</div>
</div>
</div>
</section>

这张映射表本身通常也存放在物理内存里。处理器需要知道从哪里开始寻找它，因此提供一个寄存器。在 RISC-V 上，它叫 `satp`。概念上，它告诉 MMU 当前页表的根在哪里。

<section class="lecture-slide rag-ppt" id="s1040" aria-labelledby="s1040-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1040-original" title="课堂板书 17:20 · 页表本身也要有个存放位置"><img src="assets/screen.local/s081-04-s1040.webp" width="1678" height="728" alt="课堂板书 17:20：CPU 框里和右侧内存旁各写了一个 10，意在把 satp 和存放映射的地方连起来。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1040" title="从 17:20 打开原片（新标签页，原站可能有声音）" aria-label="从 17:20 打开原片（新标签页，原站可能有声音）"><time>17:20</time></a></div></header>
<div>
<h4 id="s1040-title">页表本身也要有个存放位置</h4>
<p>CPU 框里和右侧内存旁各写了一个 10，意在把 <code>satp</code> 和存放映射的地方连起来。下面的两列表只是概念示意；真实的 4 KiB 分页必须保留低 12 位偏移，不能给 <code>0x1000</code> 随手挑一个不对齐的物理地址。</p>
</div>
</div>
</div>
</section>

每个应用都有自己的映射：cat 有一份，shell 也有一份。这些表可以把相同虚拟地址翻译到不同物理位置。

**学生问：** MMU 是不是并不把整份映射保存在自己内部，而是从内存读取它，再执行翻译？

**Frans 回答：** 这正是当前应该建立的理解。映射存放在内存中，MMU 查找或遍历它。不过真正的表结构比眼前画出的两列模型更复杂，稍后会展开。

> **编者校注：** `satp` 的具体字段存根页表的物理页号及分页模式，而非未经编码的完整字节地址。后面的 `MAKE_SATP` 演示会对应这一点。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　切换页表的权限为什么必须属于内核？

当 CPU 从一个应用切换去运行另一个应用，操作系统也切换 `satp`，使其选择新应用的页表。于是同一个 CPU 可以在不同时刻使用不同的地址解释规则：运行 cat 时按 cat 的表翻译，运行 shell 时按 shell 的表翻译。

<section class="lecture-slide rag-ppt" id="s1130" aria-labelledby="s1130-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1130-original" title="课堂板书 18:50 · 切换进程时，换的是哪份映射？"><img src="assets/screen.local/s081-04-s1130.webp" width="1676" height="931" alt="课堂板书 18:50：左下的 10 现在被圈起，上方又写了每个应用有自己的映射。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1130" title="从 18:50 打开原片（新标签页，原站可能有声音）" aria-label="从 18:50 打开原片（新标签页，原站可能有声音）"><time>18:50</time></a></div></header>
<div>
<h4 id="s1130-title">切换进程时，换的是哪份映射？</h4>
<p>左下的 10 现在被圈起，上方又写了每个应用有自己的映射。内核选择另一张根表后，程序里原封不动的 <code>0x1000</code> 就能得到另一种解释。</p>
</div>
</div>
</div>
</section>

**学生问：** 各进程要写进 `satp` 的值，是由内核保存和设置的吗？

**Frans 回答：** 是。尤其是写 `satp`，属于特权操作。用户程序不能自行宣布“我要用这张页表”。否则它就能选择让自己访问别的进程或内核内存的映射，隔离也就失效了。

至此有了基本方案，但朴素画法隐藏了一个巨大问题：如果每个虚拟地址都要占一项，表需要多大？RISC-V 寄存器宽 64 位，可以表示多少个地址？Frans 暂停，请同学在语音或聊天区给出答案。这个算术问题不是形式练习，而是要检查这种数据结构是否真的能装进机器内存。

## 从一个字节算到一页

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　先按页映射，再区分页号与页内偏移

同学给出 $2^{64}$。如果真为每个字节地址放一个表项，映射表本身就大得不可能实现。因此第一步改进是按页而非按单个地址翻译。

本课使用的基本页大小是 4 KiB，即 4096 字节。把虚拟地址拆为两部分：前面是用于查表的页号索引，后面是页内偏移。查表得到目标物理页后，偏移决定访问这页中的哪个字节。例如偏移为 12，就是在选中的物理页起点后再走 12 字节。无须为同一页里的每个字节分别保存映射。

<section class="lecture-slide rag-ppt" id="s1370" aria-labelledby="s1370-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1370-original" title="课堂批注 22:50 · 把一次查表分成选页和找字节"><img src="assets/screen.local/s081-04-s1370.webp" width="1582" height="710" alt="课堂批注 22:50：蓝色的 Index 向下选中页表项，右边的大弯箭头却从 Offset 直接指向页内。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1370" title="从 22:50 打开原片（新标签页，原站可能有声音）" aria-label="从 22:50 打开原片（新标签页，原站可能有声音）"><time>22:50</time></a></div></header>
<div>
<h4 id="s1370-title">把一次查表分成选页和找字节</h4>
<p>蓝色的 Index 向下选中页表项，右边的大弯箭头却从 Offset 直接指向页内。例子里偏移的值是 12，也就是从这一页的首地址再向后走 12 字节。</p>
</div>
</div>
</div>
</section>

RISC-V 是 64 位架构，但本课采用的 Sv39 翻译并不把所有 64 位都用于索引。有效翻译部分是 39 位，因此其地址容量为 $2^{39}$ 字节，即 512 GiB。高出的位数为以后更大的虚拟地址模式留下空间。

<section class="lecture-slide rag-ppt" id="s1435" aria-labelledby="s1435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1435-original" title="课堂批注 23:55 · 圈出 64 位地址里的 EXT"><img src="assets/screen.local/s081-04-s1435.webp" width="1605" height="791" alt="课堂批注 23:55：高位扩展区在蓝条最左端，旁边才是 Index 和 Offset。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1435" title="从 23:55 打开原片（新标签页，原站可能有声音）" aria-label="从 23:55 打开原片（新标签页，原站可能有声音）"><time>23:55</time></a></div></header>
<div>
<h4 id="s1435-title">圈出 64 位地址里的 EXT</h4>
<p>高位扩展区在蓝条最左端，旁边才是 Index 和 Offset。下方刚写出 <code>2^39</code>：参与这套翻译的地址位只有 39 位，不是寄存器的全部 64 位。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 课堂用“高 25 位未使用”简化说明。Sv39 要求它们是位 38 的符号扩展；xv6 还只使用低半区，所以实际 `MAXVA` 是 $2^{38}$。这里讨论的 512 GiB 是 Sv39 容量，不是每个 xv6 进程已分配的内存。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　39 位虚拟地址如何对应 56 位物理地址？

39 位分成 27 位页号索引和 12 位页内偏移，因为 $2^{12}=4096$。物理地址格式则是 56 位，其中 44 位为 PPN，低 12 位沿用原虚拟地址的偏移。因此一个地址空间的容量，与整个系统能表示的物理地址范围，不必相等。

<section class="lecture-slide rag-ppt" id="s1487" aria-labelledby="s1487-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1487-original" title="课堂批注 24:47 · 先算出 12，再算出 27"><img src="assets/screen.local/s081-04-s1487.webp" width="1285" height="414" alt="课堂批注 24:47：从右下的 2^12 = 4096 读起：选一个页内字节需要 12 位。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1487" title="从 24:47 打开原片（新标签页，原站可能有声音）" aria-label="从 24:47 打开原片（新标签页，原站可能有声音）"><time>24:47</time></a></div></header>
<div>
<h4 id="s1487-title">先算出 12，再算出 27</h4>
<p>从右下的 <code>2^12 = 4096</code> 读起：选一个页内字节需要 12 位。左侧的 39 位减去这 12 位，还剩 27 位指明要查哪一页。</p>
</div>
</div>
</div>
</section>

Frans 提醒，56 位只是硬件格式能够表达的范围，实际板子通常远没有这么多 RAM。他停下来让大家提问，强调这些具体位数会直接影响页表实验，不能只理解大意。

**学生问：** 一个 4096 字节的页，在物理内存里是连续的一整块吗？

**Frans 回答：**是，页内是连续的 4096 字节，映射以这样一块为单位。学生进一步确认，12 位偏移恰好足以指定这块里的任意字节。这里连续的是**单个物理页内部**，不是说整个进程的所有物理页都必须相邻。

提问中学生请求讲者切回更清楚的页表画面，随后继续追问：图里的物理地址宽度 56 到底从哪里来？

<section class="lecture-slide rag-ppt" id="s1605" aria-labelledby="s1605-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1605-original" title="课堂批注 26:45 · 另一个位宽属于翻译结果"><img src="assets/screen.local/s081-04-s1605.webp" width="1280" height="534" alt="课堂批注 26:45：沿斜线找到 56，再看下方红条里被分别圈出的 44 和 12。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1605" title="从 26:45 打开原片（新标签页，原站可能有声音）" aria-label="从 26:45 打开原片（新标签页，原站可能有声音）"><time>26:45</time></a></div></header>
<div>
<h4 id="s1605-title">另一个位宽属于翻译结果</h4>
<p>沿斜线找到 <code>56</code>，再看下方红条里被分别圈出的 44 和 12。44 位来自页表项，低 12 位来自原地址；把它们拼起来，才是按字节寻址的物理地址。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　位宽是硬件选择，进程区分来自所选页表

56 位是体系结构设计者的选择，而不是由 39 位虚拟地址推导出来的。Frans 用技术趋势解释设计动机：设计者预留一段未来增长空间，使硬件不必很快因物理内存扩大而更换地址格式。

**学生问：** 那么是否可能多个进程都用满自己的虚拟地址范围，仍没有耗尽整机物理地址范围？Frans 确认这种大小关系在原则上成立。这里必须区分“地址格式能表示多少位置”和“板上实际装了多少 RAM”。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开平面页表全图，核对各段位数</summary><figure class="diagram" id="p06-original" title="课表板书 p.6 · 把容量、页数和页大小分开"><img src="assets/slides.local/s081-04-p06.webp" width="1800" height="1013" alt="课表板书 p.6：图中 2^39 的单位是字节，2^27 的单位是基本页，二者之比正是 4096。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">把容量、页数和页大小分开</h4>
<p>图中 <code>2^39</code> 的单位是字节，<code>2^27</code> 的单位是基本页，二者之比正是 4096。右边的 56 位说的是物理地址格式；这三种数都不能单独告诉你机器装了多少 RAM。</p>
</div>
</div>
</div>
</section>

**另一位学生问：** 56 是地址位数吗？机器不是 64 位的吗？讲者确认：64 位机器不意味着全部 64 位都必须成为有效物理地址位。可以把它想成物理寻址路径只需要处理相应数量的有效位。

**学生又问：** 在 CPU → MMU → 内存的图里，进程之间的区别在哪里？shell 与 ls 都可能使用 `0x1000`，它们怎么得到不同结果？Frans 把问题带回 `satp`：区别不需要写在每一个用户指针里，而是由当前选择的映射决定。

> **编者校注：** 这段提问的 ASR 有“虚拟内存到 $2^{27}$”的表述；27 是页号索引位数，字节地址范围对应的是 39 位，不能混用。

## 把一张大表拆成三级稀疏树

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　为什么还需要三级页表？

ls 和 cat 分别运行在自己的映射下，`satp` 决定当前使用哪一份。这也意味着每个进程都需要页表，于是页表本身的大小更加重要。

<section class="lecture-slide rag-ppt" id="s1819" aria-labelledby="s1819-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1819-original" title="课堂板书 30:19 · 从同一个 0x1000 追到不同的根表"><img src="assets/screen.local/s081-04-s1819.webp" width="1665" height="932" alt="课堂板书 30:19：VA 到 PA 的小表画在 MMU 下方，选择这份映射的依据却在 CPU 左下角。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1819" title="从 30:19 打开原片（新标签页，原站可能有声音）" aria-label="从 30:19 打开原片（新标签页，原站可能有声音）"><time>30:19</time></a></div></header>
<div>
<h4 id="s1819-title">从同一个 0x1000 追到不同的根表</h4>
<p>VA 到 PA 的小表画在 MMU 下方，选择这份映射的依据却在 CPU 左下角。先确定正在用哪张表，才有意义问数字 <code>0x1000</code> 最终会落到哪里。</p>
</div>
</div>
</div>
</section>

即使按页记录，若直接分配 $2^{27}$ 个表项，每项 64 位、也就是 8 字节，一张完整表仍需要 $2^{27}\times 8 = 2^{30}$ 字节，即 1 GiB。小程序只用很少几页，却要承担这么大的管理成本，显然不合理。

RISC-V 实际使用多级结构。把 27 位索引拆成三个 9 位字段。一页页表大小为 4096 字节，每项 8 字节，所以一页正好放 $4096/8=512$ 项，9 位足以选出其中任何一项。

<section class="lecture-slide rag-ppt" id="s1878" aria-labelledby="s1878-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1878-original" title="课堂批注 31:18 · 先读还没有被圈画的三级图"><img src="assets/screen.local/s081-04-s1878.webp" width="665" height="417" alt="课堂批注 31:18：上边三段蓝色索引分别落到三张表里。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1878" title="从 31:18 打开原片（新标签页，原站可能有声音）" aria-label="从 31:18 打开原片（新标签页，原站可能有声音）"><time>31:18</time></a></div></header>
<div>
<h4 id="s1878-title">先读还没有被圈画的三级图</h4>
<p>上边三段蓝色索引分别落到三张表里。下边从 <code>satp</code> 出发，沿红箭头由一个 PPN 找到下一张表。两种箭头解决的问题分别是选哪一项、去哪张表选。</p>
</div>
</div>
</div>
</section>

`satp` 选择根页表，用最高 9 位选出一个 PTE；这项里的 PPN 指向下一页页表。接着用中间 9 位在那页选择 PTE，再由它找到最后一页页表；最低 9 位选出最终映射的叶项。原来的一次大数组索引，被拆成沿三级树的三次选择。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　一个数据页为什么只需要三个页表页？

<section class="lecture-slide rag-ppt" id="s1980" aria-labelledby="s1980-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1980-original" title="课堂批注 33:00 · 把 4096 除以 8，得到每层的 512 个选择"><img src="assets/screen.local/s081-04-s1980.webp" width="1135" height="935" alt="课堂批注 33:00：左下写着一页 4096 字节、每项 64 位，也就是 8 字节。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）" aria-label="从 33:00 打开原片（新标签页，原站可能有声音）"><time>33:00</time></a></div></header>
<div>
<h4 id="s1980-title">把 4096 除以 8，得到每层的 512 个选择</h4>
<p>左下写着一页 4096 字节、每项 64 位，也就是 8 字节。右上的三个圈把 27 位拆成三段，每段 9 位，恰好能在这一页的 512 项中指定一项。</p>
</div>
</div>
</div>
</section>

多级结构的主要好处是：大片地址没有映射时，对应的下级页表完全不必存在。Frans 假设进程只映射最底下的一页，即地址 0–4095。需要一页根表，它的第 0 项指向一页中间表；中间表第 0 项指向一页底层表；底层表第 0 项指向数据页。管理映射只需三个页表页，而非一个完整的巨大数组。

<section class="lecture-slide rag-ppt" id="s2057" aria-labelledby="s2057-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2057-original" title="课堂批注 34:17 · 只映射最底下那一页要花多少空间？"><img src="assets/screen.local/s081-04-s2057.webp" width="1653" height="935" alt="课堂批注 34:17：右图只在底部划出 4096 字节。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2057" title="从 34:17 打开原片（新标签页，原站可能有声音）" aria-label="从 34:17 打开原片（新标签页，原站可能有声音）"><time>34:17</time></a></div></header>
<div>
<h4 id="s2057-title">只映射最底下那一页要花多少空间？</h4>
<p>右图只在底部划出 4096 字节。左边三级表都选第 0 项，沿一条路径就能到达它。下面写的 3 指三页页表，共 12 KiB，目标数据页要另外算。</p>
</div>
</div>
</div>
</section>

**学生问：** 中间项只保存 44 位 PPN，下一层页表的完整地址缺少的 12 位从哪里来？

**Frans 回答：** 所有页表页都按页边界对齐，所以它们的基址低 12 位一定为零。把 44 位 PPN 后面补 12 个零，就得到 56 位物理基址。无需为这些必然为零的位占用存储空间。

<section class="lecture-slide rag-ppt" id="s2147" aria-labelledby="s2147-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2147-original" title="课堂批注 35:47 · 从 44 位页号还原下级表的基址"><img src="assets/screen.local/s081-04-s2147.webp" width="1106" height="943" alt="课堂批注 35:47：下方写出 44 + 12 = 56。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2147" title="从 35:47 打开原片（新标签页，原站可能有声音）" aria-label="从 35:47 打开原片（新标签页，原站可能有声音）"><time>35:47</time></a></div></header>
<div>
<h4 id="s2147-title">从 44 位页号还原下级表的基址</h4>
<p>下方写出 <code>44 + 12 = 56</code>。在还没走到叶项时，这 12 位全部补零，因为下一页页表按 4 KiB 对齐。选表中哪一项要再用索引，不是把数据页偏移接上去。</p>
</div>
</div>
</div>
</section>

PTE 还要携带控制翻译的标志。要分清“PTE 中如何存储 PPN”和“取出 PPN 后如何构造地址”，不能把 PTE 本身当作已经可解引用的物理地址。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　有效、读、写、执行、用户权限

一个 64 位 PTE 中，本课关注 44 位 PPN 和低 10 位标志，剩余高位在这里的基础格式中保留。Frans 依次解释五个重要标志。

`V` 表示有效。刚才仅映射地址 0 所在页的例子中，每层只用到一个条目，其余 511 项都无效；MMU 看到无效项，就知道不能继续按它翻译。`R` 表示可读，`W` 表示可写，`X` 表示可从这一页执行指令，`U` 表示用户态可访问。这些权限让映射既能决定“去哪一页”，也能限制“能对那一页做什么”。

<section class="lecture-slide rag-ppt" id="s2266" aria-labelledby="s2266-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2266-original" title="课堂批注 37:46 · 跟着五根箭头读权限"><img src="assets/screen.local/s081-04-s2266.webp" width="731" height="257" alt="课堂批注 37:46：先看最右端的 V，再看下方被逐一指向的 R、W、X、U。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2266" title="从 37:46 打开原片（新标签页，原站可能有声音）" aria-label="从 37:46 打开原片（新标签页，原站可能有声音）"><time>37:46</time></a></div></header>
<div>
<h4 id="s2266-title">跟着五根箭头读权限</h4>
<p>先看最右端的 <code>V</code>，再看下方被逐一指向的 <code>R</code>、<code>W</code>、<code>X</code>、<code>U</code>。映射有效并不保证用户态能写它，还需是允许用户访问、允许写的合法叶项。</p>
</div>
</div>
</div>
</section>

**学生问：** 三层中的 PPN 是怎么组合为最终物理地址的？

**Frans 回答：** 不是把三个 PPN 拼接起来。根表项给出下一层页表的位置，下一层又给出再下一层的位置；只有最后找到的叶项，才给出真正想访问的数据页的 PPN。三个索引是查找路线，前两层 PPN 是路上的页表地址，最后一层 PPN 才是目标。

讲者准备进一步解释为什么这里必须用物理页号，而不能把下级页表写成虚拟地址。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　页表为什么不能靠另一轮虚拟翻译来找到自己？

Frans 问：页目录里为什么保存物理页号，不保存虚拟地址？同学回答，要用它直接到内存里找到下一层目录。讲者确认，如果翻译本身必须再依赖另一轮同样的翻译，机制就会陷入递归依赖。`satp` 中的根也必须是物理页号，才能让查表有一个确定的起点。

<section class="lecture-slide rag-ppt" id="s2410" aria-labelledby="s2410-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2410-original" title="课堂批注 40:10 · satp 被圈在第一张表下面"><img src="assets/screen.local/s081-04-s2410.webp" width="758" height="489" alt="课堂批注 40:10：如果根页表的位置本身还得靠同一棵树翻译，第一步就走不通。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2410" title="从 40:10 打开原片（新标签页，原站可能有声音）" aria-label="从 40:10 打开原片（新标签页，原站可能有声音）"><time>40:10</time></a></div></header>
<div>
<h4 id="s2410-title">satp 被圈在第一张表下面</h4>
<p>如果根页表的位置本身还得靠同一棵树翻译，第一步就走不通。看圈起的 <code>satp</code> 和第一格 PPN，前者定位根页，后者才决定中间页去哪里找。</p>
</div>
</div>
</div>
</section>

**学生问：** 我知道三段 9 位分别索引三张表，但它们之间为什么还要连起来？在讨论中，讲者再次强调：先根据根页表的某个条目知道下一张表在哪里，才能在那张具体的表里应用下一个索引。并不是全系统只有固定的三张表。

**学生追问：** 如果查到的位置没有下一层表，MMU 会创建它吗？

**Frans 回答：** 不会。硬件报告无法完成翻译，产生缺页异常，交给操作系统处理。讲者在这里打了个比方：处理器不会猜测程序想要什么，而是拒绝继续这次访问。页表页是否要分配，是软件的决策。

> **编者校注：** 用户发起普通内存访问时不会为该地址重新装载 `satp`。当前根页表已经由内核设置；每次访问变化的是索引所用的 VA。

## 查表的代价与缓存的旧答案

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　补零还是补偏移？以及查三次表的代价

**学生确认：** 要得到第二层页表地址，是不是取第一层 PPN，再接上原虚拟地址的 12 位偏移？

**Frans 纠正：** 这里接的是 **12 个零**。下级页表页按 4096 字节对齐，所以先得到整页基址，再用相应的 9 位索引选择其中的条目。原虚拟地址的低 12 位只在最终目标数据页里使用。讲者称这些都是实验中会碰到的关键疑问，现在问清楚很值得。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开保留全部箭头和权限标志的三级图</summary><figure class="diagram" id="p07-original" title="课表板书 p.7 · 完整路径里，只有最后一段保留原偏移"><img src="assets/slides.local/s081-04-p07.webp" width="1800" height="1013" alt="课表板书 p.7：从左向右，前两次读到的 PPN 给出下一级页表的物理页号。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">完整路径里，只有最后一段保留原偏移</h4>
<p>从左向右，前两次读到的 PPN 给出下一级页表的物理页号。对这里的 4 KiB 映射，只有最右边的叶项提供目标物理页号，上方 Offset 直接接到最终物理地址。</p>
</div>
</div>
</div>
</section>

之后转向性能。一次普通内存读取，看起来先要读根页表，再读中间页表，最后读底层页表，才能找到目标。这三次附加查找显然昂贵。

处理器因此保存近期使用过的地址翻译结果，缓存称为 TLB，即 Translation Look-aside Buffer。第一次翻译可能需要完整页表遍历，随后访问同一页时，如果命中 TLB，就可以直接得到对应物理页及相关信息，而不必重复走整棵树。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　TLB 对操作系统最重要的影响：旧翻译必须失效

**学生问：** TLB 到底缓存地址、页，还是中间页表结果？怎样缓存才更高效？

<section class="lecture-slide rag-ppt" id="s2747" aria-labelledby="s2747-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2747-original" title="课堂板书 45:47 · 缓存的是翻译，不是那一页的数据"><img src="assets/screen.local/s081-04-s2747.webp" width="1586" height="722" alt="课堂板书 45:47：板书用方括号把 VA 和 PA 放在一起。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2747" title="从 45:47 打开原片（新标签页，原站可能有声音）" aria-label="从 45:47 打开原片（新标签页，原站可能有声音）"><time>45:47</time></a></div></header>
<div>
<h4 id="s2747-title">缓存的是翻译，不是那一页的数据</h4>
<p>板书用方括号把 VA 和 PA 放在一起。可以把它理解成记住最近用过的页号对应关系及访问条件，之后访问同页的另一个偏移也可能命中。</p>
</div>
</div>
</div>
</section>

Frans 说明，TLB 有多种具体实现，内部组织不是今天课程的重点。需要掌握的是它存在，并且处理器通常把这些细节对操作系统隐藏起来。操作系统最不能忽略的后果，是**缓存可能变旧**。

例如切换到新页表后，旧页表下的翻译结果不一定还有效。如果处理器继续用它，就可能把相同虚拟地址送到错误物理位置。内核必须在合适时机告诉硬件别再使用这些缓存；RISC-V 对应的指令是 `sfence.vma`。

<section class="lecture-slide rag-ppt" id="s2806" aria-labelledby="s2806-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2806-original" title="课堂板书 46:46 · 切换页表后，旧答案可能仍在"><img src="assets/screen.local/s081-04-s2806.webp" width="1561" height="695" alt="课堂板书 46:46：下方新加的 Switch page table → flush TLB 提醒我们：两次查找的虚拟地址相同，不表示翻译结果还能复用。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2806" title="从 46:46 打开原片（新标签页，原站可能有声音）" aria-label="从 46:46 打开原片（新标签页，原站可能有声音）"><time>46:46</time></a></div></header>
<div>
<h4 id="s2806-title">切换页表后，旧答案可能仍在</h4>
<p>下方新加的 <code>Switch page table → flush TLB</code> 提醒我们：两次查找的虚拟地址相同，不表示翻译结果还能复用。这里讨论的是 xv6 切换地址空间时的做法。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开附有 sfence_vma 的存档页</summary><figure class="diagram" id="p08-original" title="课表板书 p.8 · 区分汇编指令与 C 包装函数"><img src="assets/slides.local/s081-04-p08.webp" width="1800" height="1013" alt="课表板书 p.8：右边手写 sfence_vma。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">区分汇编指令与 C 包装函数</h4>
<p>右边手写 <code>sfence_vma</code>。在 xv6 里这是函数名，函数里实际发出 <code>sfence.vma zero, zero</code>，作用于本 hart 的地址翻译缓存，不是清空所有核的普通数据缓存。</p>
</div>
</div>
</div>
</section>

**学生问：** 三级页表的遍历是操作系统实现的，还是硬件实现的？

**Frans 回答：** 普通地址访问的遍历由硬件 MMU 完成。稍后也会在 xv6 里看到一个 `walk` 函数，它用软件模拟相似过程，因为内核在建立和查看页表时也需要查找 PTE。这不意味着每次用户 load/store 都调用 C 函数 `walk`。

最后又有同学问到，普通处理器缓存与这条翻译路径是什么关系。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　普通缓存的位置，以及软件 walk 的两种用途

Frans 先把 MMU 放回处理器芯片的整体图景：CPU 核、MMU 和 TLB 都属于处理器内部机制。同学澄清，自己问的不是 TLB，而是避免每次都访问 DRAM 的普通数据或指令缓存。

<section class="lecture-slide rag-ppt" id="s2941" aria-labelledby="s2941-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2941-original" title="课堂板书 49:01 · 再画一层框，把 CPU 与 MMU 包在一起"><img src="assets/screen.local/s081-04-s2941.webp" width="1667" height="935" alt="课堂板书 49:01：这次多了一圈标作 processor 的外框，CPU 一侧还补了 TLB。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=2941" title="从 49:01 打开原片（新标签页，原站可能有声音）" aria-label="从 49:01 打开原片（新标签页，原站可能有声音）"><time>49:01</time></a></div></header>
<div>
<h4 id="s2941-title">再画一层框，把 CPU 与 MMU 包在一起</h4>
<p>这次多了一圈标作 processor 的外框，CPU 一侧还补了 TLB。地址翻译是处理器内部机制；最右边单独的内存才是存放页表等内容的地方。</p>
</div>
</div>
</div>
</section>

讲者解释，有的缓存按虚拟地址索引，有的按物理地址索引；在当前简化模型中，可以把前者想成位于翻译之前，后者位于翻译之后。这里的目标是区分普通内容缓存与地址翻译缓存，不展开具体芯片的全部缓存设计。

**学生问：** 既然硬件能遍历页表，为何 xv6 还要自己写 `walk`？

**Frans 给出两个用途。** 一是创建页表：内核要找到正确层级、填写表项，必须理解三级结构。二是访问用户传入的地址：xv6 内核使用自己的页表，而每个用户进程使用自己的页表。例如 syscall 实验中，`sysinfo` 要把结果写到用户结构体指针指定的位置；这个数值在内核页表下并不自动具有正确意义。

因此 `copyin`、`copyout` 会用目标进程的用户页表做软件翻译，找到对应物理页，再通过内核能够访问的地址读取或写入。普通硬件翻译使用的是当前装入的那张表，并不会自动知道一个参数指针属于另外的地址空间。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开加入 TLB 和处理器边框后的硬件图</summary><figure class="diagram" id="p05-original" title="课表板书 p.5 · 把硬件翻译和软件查表放回同一张图"><img src="assets/slides.local/s081-04-p05.webp" width="1800" height="1013" alt="课表板书 p.5：这是经过多轮增补的存档页。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">把硬件翻译和软件查表放回同一张图</h4>
<p>这是经过多轮增补的存档页。上面的路线处理当前地址空间的普通访问；若内核要解释另一个地址空间交来的指针，就得明确选用那一方的映射，不能直接沿当前路线解引用。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　间接寻址带来的控制力

**学生继续问：** 硬件为什么不暴露一个可直接调用的遍历指令，省得软件重复写、还可能写错？

Frans 把回答落到接下来的实验：如果调整页表布局，让需要访问的用户内存在内核地址空间中也有合适映射，普通 load/store 就能借助硬件完成翻译。页表实验会让大家这样改造，从而减少 `copyin`、`copyinstr` 中的软件遍历。这时还不急于展开实现，先理解为何现有布局需要它。

进入 xv6 前，他再强调一个看待页表的方法：它提供了一层**间接寻址**。VA 到 PA 的关系由操作系统控制，意味着操作系统可以改变内存访问的解释，而不用修改应用里每个指针。

<section class="lecture-slide rag-ppt" id="s3171" aria-labelledby="s3171-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3171-original" title="课堂板书 52:51 · 圈起来的箭头属于操作系统"><img src="assets/screen.local/s081-04-s3171.webp" width="1327" height="781" alt="课堂板书 52:51：VA 与 PA 之间的连线被单独圈出，下方写着 under control of OS。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3171" title="从 52:51 打开原片（新标签页，原站可能有声音）" aria-label="从 52:51 打开原片（新标签页，原站可能有声音）"><time>52:51</time></a></div></header>
<div>
<h4 id="s3171-title">圈起来的箭头属于操作系统</h4>
<p><code>VA</code> 与 <code>PA</code> 之间的连线被单独圈出，下方写着 <code>under control of OS</code>。内核可以换掉箭头的终点，而保留应用已经拿到的指针数值。</p>
</div>
</div>
</div>
</section>

例如访问无效项会触发 page fault；内核可以在异常处理中修改页表，再让原指令重新执行。这就不仅是遇到错误后终止进程，还可以成为实现更丰富内存机制的基础。相关技巧将在后面的缺页异常课程中展开，今天只建立机制与可能性。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开间接寻址的板书</summary><figure class="diagram" id="p09-original" title="课表板书 p.9 · 没有映射也能成为有用的状态"><img src="assets/slides.local/s081-04-p09.webp" width="1800" height="1013" alt="课表板书 p.9：图上的间接关系还可以暂时断开。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">没有映射也能成为有用的状态</h4>
<p>图上的间接关系还可以暂时断开。等程序真的访问时，内核再决定补上有效映射并重试，还是终止该访问。这是后面用缺页异常实现内存策略的出发点。</p>
</div>
</div>
</div>
</section>

下一步是看 xv6 的具体内存布局。

## 在内核地址图里找 RAM、设备与栈

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　物理地址空间不全是 DRAM

Frans 展示内核虚拟地址与物理地址的对照图，先看物理地址一侧。他马上修正一个容易误导的说法：不能把整条物理地址轴都叫作 DRAM；其中只有一部分是 RAM，另一些地址对应 I/O 设备。

<section class="lecture-slide rag-ppt" id="s3255" aria-labelledby="s3255-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3255-original" title="课堂批注 54:15 · 先读右边的物理地址，再读左边的虚拟地址"><img src="assets/screen.local/s081-04-s3255.webp" width="804" height="873" alt="课堂批注 54:15：右侧最顶端是 2^56−1，中间只有一段标作 RAM。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3255" title="从 54:15 打开原片（新标签页，原站可能有声音）" aria-label="从 54:15 打开原片（新标签页，原站可能有声音）"><time>54:15</time></a></div></header>
<div>
<h4 id="s3255-title">先读右边的物理地址，再读左边的虚拟地址</h4>
<p>右侧最顶端是 <code>2^56−1</code>，中间只有一段标作 RAM。左侧则列着内核选择的映射；两侧的高度只是布局示意，不能按图形比例推算物理容量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3316" aria-labelledby="s3316-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3316-original" title="课堂批注 55:16 · 在 0x80000000 处分开 RAM 和低地址设备"><img src="assets/screen.local/s081-04-s3316.webp" width="1348" height="865" alt="课堂批注 55:16：左边圈住 KERNBASE，右边用横线区分 RAM 所在区域和下方的 I/O 设备。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3316" title="从 55:16 打开原片（新标签页，原站可能有声音）" aria-label="从 55:16 打开原片（新标签页，原站可能有声音）"><time>55:16</time></a></div></header>
<div>
<h4 id="s3316-title">在 0x80000000 处分开 RAM 和低地址设备</h4>
<p>左边圈住 <code>KERNBASE</code>，右边用横线区分 RAM 所在区域和下方的 I/O 设备。括号是粗略分区，上方标为 Unused 的部分并没有全部接上 DRAM。</p>
</div>
</div>
</div>
</section>

他展示开发板照片，指出处理器、处理器之外的 DRAM 芯片及其他器件。每个核有相应的地址翻译机制，而板级硬件决定某段物理地址最终连到哪种资源。xv6 所用 QEMU 平台把 RAM 放在 `0x80000000` 开始的位置；较低的一些地址用于设备。

<section class="lecture-slide rag-ppt" id="s3345" aria-labelledby="s3345-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3345-original" title="课堂批注 55:45 · 内存芯片不在处理器封装里"><img src="assets/screen.local/s081-04-s3345.webp" width="1363" height="827" alt="课堂批注 55:45：中央浅色方块和下方几颗黑色芯片分别被圈住。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3345" title="从 55:45 打开原片（新标签页，原站可能有声音）" aria-label="从 55:45 打开原片（新标签页，原站可能有声音）"><time>55:45</time></a></div></header>
<div>
<h4 id="s3345-title">内存芯片不在处理器封装里</h4>
<p>中央浅色方块和下方几颗黑色芯片分别被圈住。处理器计算出物理地址后，板上的连线和控制逻辑还要把请求送到相应器件。</p>
</div>
</div>
</div>
</section>

随后切到硬件手册的 memory map，说明这不是操作系统随意想象出来的布局。表中会列出保留范围、以太网等设备的寄存器范围，以及哪段地址连接外部内存。写操作系统需要遵守具体平台给出的物理布局。

<section class="lecture-slide rag-ppt" id="s3412" aria-labelledby="s3412-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3412-original" title="硬件手册 56:52 · 从 FU540-C000 手册查物理范围"><img src="assets/screen.local/s081-04-s3412.webp" width="532" height="628" alt="硬件手册 56:52：按列读 Base、Top 和 Description。" /></figure>
<div><span>硬件手册</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3412" title="从 56:52 打开原片（新标签页，原站可能有声音）" aria-label="从 56:52 打开原片（新标签页，原站可能有声音）"><time>56:52</time></a></div></header>
<div>
<h4 id="s3412-title">从 FU540-C000 手册查物理范围</h4>
<p>按列读 Base、Top 和 Description。在中间能找到 <code>Ethernet MAC</code>，下方则从 <code>0x8000_0000</code> 开始列 <code>DDR Memory</code>。后者是地址窗口，不表示开发板实际装满整个窗口。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 开发板照片和手册用来说明“物理地址由平台决定”。课堂运行的 QEMU `virt` 平台有自己的设备布局，不能把照片中每个设备的地址直接套进 xv6。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　CPU 架构与板级布局分别决定什么？

继续查看手册时，讲者定位到 DDR 内存条目，把它与照片中的 DRAM 芯片对应起来。虽然实验运行在 QEMU 软件里，仍应把它想成一台遵循具体硬件布局的机器。

**学生问：** 这里说布局由硬件决定，是指 CPU 本身，还是 CPU 所在的板子？

**Frans 回答：** 主要是把处理器、DRAM 与各种设备组合在一起的平台设计。操作系统不只处理 CPU，还要与 I/O 设备交互；例如发送网络数据，最终有人必须操作网卡，而这个责任落在操作系统及驱动程序上。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表附带的器件标注图</summary><figure class="diagram" id="p13-original" title="课表板书 p.13 · 把 DDR 和以太网接口放回实物"><img src="assets/slides.local/s081-04-p13.webp" width="1800" height="1013" alt="课表板书 p.13：红线把右侧 DDR 芯片、左上 RJ45 接口和中间的 FU540-C000 分别标出。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">课表板书 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">把 DDR 和以太网接口放回实物</h4>
<p>红线把右侧 DDR 芯片、左上 RJ45 接口和中间的 FU540-C000 分别标出。图里还列了复位与电源按钮，正好说明决定设备布局的是整个平台，而不只是 CPU 指令集。</p>
</div>
</div>
</div>
</section>

回到地址图，低地址有启动 ROM；启动时先执行其中代码，再跳到装有内核的 RAM 入口。在 QEMU `virt` 这张图中，boot ROM 位于 `0x1000`，内核入口在 `0x80000000`。图中还有 PLIC 与 CLINT 两类中断相关设备，后续会讲它们如何把设备事件送到合适的处理器。UART 对应控制台串口，virtio 接口用于磁盘。

<section class="lecture-slide rag-ppt" id="s3586" aria-labelledby="s3586-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3586-original" title="课堂批注 59:46 · 从启动 ROM 读到中断控制器和串口"><img src="assets/screen.local/s081-04-s3586.webp" width="1273" height="417" alt="课堂批注 59:46：从右下 0x1000 的 boot ROM 往上，依次可见 CLINT、PLIC、UART0 和 VIRTIO disk。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3586" title="从 59:46 打开原片（新标签页，原站可能有声音）" aria-label="从 59:46 打开原片（新标签页，原站可能有声音）"><time>59:46</time></a></div></header>
<div>
<h4 id="s3586-title">从启动 ROM 读到中断控制器和串口</h4>
<p>从右下 <code>0x1000</code> 的 boot ROM 往上，依次可见 CLINT、PLIC、UART0 和 VIRTIO disk。两个圈强调中断相关硬件，串口和磁盘则是需要驱动的设备。</p>
</div>
</div>
</div>
</section>

重点是：向某个设备寄存器地址执行 store，并不是在 DRAM 中改写一个普通变量，而是在控制那个设备。这样的统一寻址方式叫内存映射 I/O。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　未使用地址、实际 RAM 与设备路由

**学生确认：** 低于 RAM 起点的这些设备地址，并不真的存在于 DRAM 芯片中；访问时直接到其他硬件，对吗？讲者确认，并用以太网控制器说明：内核可以通过 load/store 读写设备寄存器，对它进行编程。

<section class="lecture-slide rag-ppt" id="s3660" aria-labelledby="s3660-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3660-original" title="课堂批注 61:00 · 三个圈标出的器件各有不同任务"><img src="assets/screen.local/s081-04-s3660.webp" width="1377" height="814" alt="课堂批注 61:00：与第一次展示照片相比，右上网络接口附近又加了一个圈。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3660" title="从 61:00 打开原片（新标签页，原站可能有声音）" aria-label="从 61:00 打开原片（新标签页，原站可能有声音）"><time>61:00</time></a></div></header>
<div>
<h4 id="s3660-title">三个圈标出的器件各有不同任务</h4>
<p>与第一次展示照片相比，右上网络接口附近又加了一个圈。发往设备寄存器的访问与发往下方 DRAM 的访问，都可以从一条普通的 load 或 store 开始。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开带三处圈注的开发板存档页</summary><figure class="diagram" id="p12-original" title="课表板书 p.12 · 顺着手写箭头找到实际的 DRAM"><img src="assets/slides.local/s081-04-p12.webp" width="1800" height="1013" alt="课表板书 p.12：手写地址的箭头指向处理器下方的内存芯片；右上网络器件在另一个圈里。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">课表板书 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">顺着手写箭头找到实际的 DRAM</h4>
<p>手写地址的箭头指向处理器下方的内存芯片；右上网络器件在另一个圈里。地址应读手册或 <code>memlayout.h</code> 的完整十六进制值，不能拿照片上的简写当设备地址表。</p>
</div>
</div>
</div>
</section>

**学生问：** 物理地址图上方为什么有那么大一块写着 unused？

**Frans 回答：** 体系结构能表示 $2^{56}$ 字节的物理地址，不意味着主板必须装满这些位置。没安装相应内存或设备的区域可以不用。这里运行的 xv6 配置给了 128 MiB RAM。

<section class="lecture-slide rag-ppt" id="s3696" aria-labelledby="s3696-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3696-original" title="课堂批注 61:36 · 为什么最上面的 Unused 也被圈起来？"><img src="assets/screen.local/s081-04-s3696.webp" width="949" height="396" alt="课堂批注 61:36：物理地址格式允许一直数到 2^56−1，但实际 RAM 在此之前就结束了。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3696" title="从 61:36 打开原片（新标签页，原站可能有声音）" aria-label="从 61:36 打开原片（新标签页，原站可能有声音）"><time>61:36</time></a></div></header>
<div>
<h4 id="s3696-title">为什么最上面的 Unused 也被圈起来？</h4>
<p>物理地址格式允许一直数到 <code>2^56−1</code>，但实际 RAM 在此之前就结束了。把分界线与左边的 <code>PHYSTOP</code> 对齐，再看它上方特意圈出的空白区域。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 投影图把 `PHYSTOP` 标作 `0x86400000`，比 `KERNBASE` 高 100 MiB。它与后加的 128 MB 批注不一致。课堂启动命令为 `-m 128M`，2020 教材辅助快照的 `memlayout.h` 定义 `PHYSTOP = KERNBASE + 128*1024*1024`，即 `0x88000000`。后面页表打印出的根地址 `0x87fff000` 正是这一上界之下的最后一页。

**学生又问：** 从 CPU 发出的访问，到底在哪里决定发往 DRAM 还是某个 I/O 设备？讲者建议用一个分路器来理解：内存控制及互连逻辑根据物理地址把访问路由到目标资源。随后准备回到内核主动安排的虚拟地址一侧。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　恒等映射与高地址内核栈

机器刚启动时，还没有开启页表翻译。xv6 先建立内核将要使用的第一套地址空间。为保持代码简单，其主要映射采用恒等映射：虚拟地址数值等于最终物理地址数值。

图上许多箭头水平直连，正是在表达这一点。不过不要把它理解为“每个低地址都有效”；内核只为需要的 RAM 和设备范围建立映射。

<section class="lecture-slide rag-ppt" id="s3855" aria-labelledby="s3855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3855-original" title="课堂批注 64:15 · 水平箭头表示数值相等"><img src="assets/screen.local/s081-04-s3855.webp" width="1152" height="915" alt="课堂批注 64:15：新画的两支水平箭头把内核代码和数据所用的地址接到 RAM。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3855" title="从 64:15 打开原片（新标签页，原站可能有声音）" aria-label="从 64:15 打开原片（新标签页，原站可能有声音）"><time>64:15</time></a></div></header>
<div>
<h4 id="s3855-title">水平箭头表示数值相等</h4>
<p>新画的两支水平箭头把内核代码和数据所用的地址接到 RAM。左下角特意写了 <code>mostly identity</code>：这些 VA 与 PA 数值相等，翻译和权限检查仍然存在。</p>
</div>
</div>
</div>
</section>

一个重要例外是高地址内核栈。xv6 把栈映射到虚拟地址空间高处，在每个栈下方留下没有有效映射的保护页。如果内核栈向下越界，访问保护页就产生 page fault，比悄悄覆盖别的内核数据更容易定位。

<section class="lecture-slide rag-ppt" id="s3924" aria-labelledby="s3924-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3924-original" title="课堂批注 65:24 · 高处的栈和它下方的空洞"><img src="assets/screen.local/s081-04-s3924.webp" width="864" height="509" alt="课堂批注 65:24：看左上圈内的 Kstack 0 及其下方 Guard page。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3924" title="从 65:24 打开原片（新标签页，原站可能有声音）" aria-label="从 65:24 打开原片（新标签页，原站可能有声音）"><time>65:24</time></a></div></header>
<div>
<h4 id="s3924-title">高处的栈和它下方的空洞</h4>
<p>看左上圈内的 <code>Kstack 0</code> 及其下方 <code>Guard page</code>。栈的斜线能追到右侧 RAM，保护页没有相应的有效映射；栈继续向下增长就会碰到它。</p>
</div>
</div>
</div>
</section>

高地址保护页不需要实际分配一页 RAM 来“填空”。它占的是一段不可访问的虚拟地址，PTE 无效即可。真正的栈物理页既有这个高地址别名，又能通过 RAM 的直接映射地址访问。

这展示了页表的灵活性：同一物理页可以在一个或多个虚拟位置出现；也可以故意留下完全没有映射的地址范围。xv6 使用的技巧不多，但这个例子已足以说明地址映射并非只能一一对应。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　内核权限、每进程内核栈与空闲内存用途

另一个值得注意的安排是权限：内核代码页可读、可执行，不可写；内核数据页可读写，不可执行。这样做可以尽早发现部分程序错误，而不只是防范用户程序。

<section class="lecture-slide rag-ppt" id="s4007" aria-labelledby="s4007-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4007-original" title="课堂批注 66:47 · 同样是直接映射，权限可以不同"><img src="assets/screen.local/s081-04-s4007.webp" width="766" height="237" alt="课堂批注 66:47：在两支水平线左侧找新圈出的 RW- 与 R-X。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4007" title="从 66:47 打开原片（新标签页，原站可能有声音）" aria-label="从 66:47 打开原片（新标签页，原站可能有声音）"><time>66:47</time></a></div></header>
<div>
<h4 id="s4007-title">同样是直接映射，权限可以不同</h4>
<p>在两支水平线左侧找新圈出的 <code>RW-</code> 与 <code>R-X</code>。可变数据需要写权限，代码需要执行权限；两者的物理地址是否和虚拟地址相等，不能用来判断谁可以写。</p>
</div>
</div>
</div>
</section>

**聊天区问题：** 多个进程是否分别拥有内核栈？

**Frans 回答：** 是，每个用户进程都有对应的内核栈。它们为什么需要分开，会在后续讨论中更加明确。

**学生问：** 其他应用的内存放在物理图的哪里？讲者指向可分配内存区域。用户进程的页表页、代码页、数据页都从这里分配；应用越多，空闲页越少，最终 fork 或 exec 可能因为内存不足失败。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="课表板书 p.11 · 把内核栈、空闲页和设备放在一起读"><img src="assets/slides.local/s081-04-p11.webp" width="1800" height="1013" alt="课表板书 p.11：从顶端栈的斜线看别名，从中间的 Free memory 看物理分配来源，从底部的水平线看设备映射。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表板书 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">把内核栈、空闲页和设备放在一起读</h4>
<p>从顶端栈的斜线看别名，从中间的 <code>Free memory</code> 看物理分配来源，从底部的水平线看设备映射。印刷图的 <code>PHYSTOP</code> 和手写的 128 MB 并不相符，配置要以实际启动参数与代码为准。</p>
</div>
</div>
</div>
</section>

**学生追问：** 所以用户进程的虚拟地址空间比内核小吗？讲者区分：原则上的地址范围一样大，但实际填入的映射通常少得多。虚拟范围大小和映射的密度不是一回事。

还有同学问，多个空间里相同的映射能否合并共享以减少开销。Frans 表示可以有这类优化，xv6 当前没有普遍这么做；页表实验的挑战题会涉及类似思路，真实系统也会更认真地处理这些成本。

## 在 GDB 里建立并启用内核页表

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　GDB 演示准备：停在 kvminit

讲解进入代码演示。Frans 启动 xv6，提醒大家 QEMU 在这里负责模拟机器。上次课追过启动到 `main`，这次要看 `main` 中建立内核地址空间的 `kvminit`。

演示开头并不顺利：Frans 检查目录，重新连接 GDB，在 `main` 设置断点，尝试经过控制台初始化与物理内存分配器初始化。

<section class="lecture-slide rag-ppt" id="s4211" aria-labelledby="s4211-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4211-original" title="GDB 单步 70:11 · 第一次继续运行，停下的位置并不对"><img src="assets/screen.local/s081-04-s4211.webp" width="887" height="296" alt="GDB 单步 70:11：上面刚设 b kvminit，下面却出现 ^C、SIGINT 和 timervec。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4211" title="从 70:11 打开原片（新标签页，原站可能有声音）" aria-label="从 70:11 打开原片（新标签页，原站可能有声音）"><time>70:11</time></a></div></header>
<div>
<h4 id="s4211-title">第一次继续运行，停下的位置并不对</h4>
<p>上面刚设 <code>b kvminit</code>，下面却出现 <code>^C</code>、<code>SIGINT</code> 和 <code>timervec</code>。这是人为中断程序后看到的位置，不能把它说成已经命中了页表初始化的断点。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4248" aria-labelledby="s4248-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4248-original" title="GDB 单步 70:48 · 换到 main，一步步走到分配器"><img src="assets/screen.local/s081-04-s4248.webp" width="781" height="411" alt="GDB 单步 70:48：这回明确停在 kernel/main.c:13，一串 n 越过控制台和打印函数，最后到 kinit()。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4248" title="从 70:48 打开原片（新标签页，原站可能有声音）" aria-label="从 70:48 打开原片（新标签页，原站可能有声音）"><time>70:48</time></a></div></header>
<div>
<h4 id="s4248-title">换到 main，一步步走到分配器</h4>
<p>这回明确停在 <code>kernel/main.c:13</code>，一串 <code>n</code> 越过控制台和打印函数，最后到 <code>kinit()</code>。只有先准备好分配器，后面的页表创建才能取到物理页。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4275" aria-labelledby="s4275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4275-original" title="GDB 单步 71:15 · 再次中断，重新启动调试器"><img src="assets/screen.local/s081-04-s4275.webp" width="860" height="364" alt="GDB 单步 71:15：kinit() 之后又出现 ^C 和 timervec。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4275" title="从 71:15 打开原片（新标签页，原站可能有声音）" aria-label="从 71:15 打开原片（新标签页，原站可能有声音）"><time>71:15</time></a></div></header>
<div>
<h4 id="s4275-title">再次中断，重新启动调试器</h4>
<p><code>kinit()</code> 之后又出现 <code>^C</code> 和 <code>timervec</code>。再往下是退出调试器、回到宿主机提示符并输入 <code>riscv64-linux-gnu-gdb</code>，不是 xv6 shell 在执行这条命令。</p>
</div>
</div>
</div>
</section>

运行中又出现了与预期不同的停顿或输出。Frans 重新尝试，让它多跑一会儿，最后停到 `kvminit`。

<section class="lecture-slide rag-ppt" id="s4300" aria-labelledby="s4300-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4300-original" title="GDB 单步 71:40 · 这次确实停在 kvminit"><img src="assets/screen.local/s081-04-s4300.webp" width="820" height="162" alt="GDB 单步 71:40：比较上下两处 Breakpoint 1：第一处给出断点将设在哪里，第二处在 Continuing 后报告实际命中了 kvminit()。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4300" title="从 71:40 打开原片（新标签页，原站可能有声音）" aria-label="从 71:40 打开原片（新标签页，原站可能有声音）"><time>71:40</time></a></div></header>
<div>
<h4 id="s4300-title">这次确实停在 kvminit</h4>
<p>比较上下两处 <code>Breakpoint 1</code>：第一处给出断点将设在哪里，第二处在 <code>Continuing</code> 后报告实际命中了 <code>kvminit()</code>。本次课堂修改版的函数入口在 <code>vm.c:25</code>。</p>
</div>
</div>
</div>
</section>

这段操作没有新的页表算法，却示范了怎样缩小调试范围：先确认运行的是预期目录与构建，再用断点确认实际到了哪个函数。

右侧编辑器显示 `vm.c`，左侧是 QEMU 与 GDB。讲者说明自己稍微改过这个函数，加入页表打印，接下来将单步观察每一步创建了什么映射。

> **编者说明：** 两次按下中断键后的画面都显示 `timervec`，这只表明中断调试时 PC 所在的位置，不能由此推断故障原因。76:00 的分屏可核对本次启动使用 `make CPUS=1 qemu-gdb`。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　UART 映射：沿索引 0、128、0 找到设备页

切换到 GDB 分屏后，首先看到 `kvminit` 调用 `kalloc` 分配根页表页，再清零整页，使所有 PTE 初始都无效。接着逐项映射设备；第一项是 UART0。

<section class="lecture-slide rag-ppt" id="s4339" aria-labelledby="s4339-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4339-original" title="GDB 单步 72:19 · 从一页全零的表开始"><img src="assets/screen.local/s081-04-s4339.webp" width="960" height="414" alt="GDB 单步 72:19：第 26、27 行先 kalloc 再 memset。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4339" title="从 72:19 打开原片（新标签页，原站可能有声音）" aria-label="从 72:19 打开原片（新标签页，原站可能有声音）"><time>72:19</time></a></div></header>
<div>
<h4 id="s4339-title">从一页全零的表开始</h4>
<p>第 26、27 行先 <code>kalloc</code> 再 <code>memset</code>。白条已经移到给 UART 建映射的第 30 行，稍后的第 32 行是讲者为观察结果插入的 <code>vmprint</code>。</p>
</div>
</div>
</div>
</section>

Frans 打开 `memlayout.h`，说明硬件布局被转成代码里的常量。`kvmmap(UART0, UART0, PGSIZE, PTE_R | PTE_W)` 建立串口页的恒等映射，地址为 `0x10000000`。

<section class="lecture-slide rag-ppt" id="s4388" aria-labelledby="s4388-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4388-original" title="课堂源码 73:08 · 同一组设备，在头文件里变成常量"><img src="assets/screen.local/s081-04-s4388.webp" width="639" height="570" alt="课堂源码 73:08：注释先说明平台是 QEMU 的 virt。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4388" title="从 73:08 打开原片（新标签页，原站可能有声音）" aria-label="从 73:08 打开原片（新标签页，原站可能有声音）"><time>73:08</time></a></div></header>
<div>
<h4 id="s4388-title">同一组设备，在头文件里变成常量</h4>
<p>注释先说明平台是 QEMU 的 <code>virt</code>。下面 <code>UART0</code> 是 <code>0x10000000</code>，<code>VIRTIO0</code> 是 <code>0x10001000</code>，两者相差 4096，正好可以分别映射成相邻两页。</p>
</div>
</div>
</div>
</section>

页表实验的第一个任务是实现 `vmprint`，讲者也加了这个函数。执行第一项映射后，输出显示：根表有第 0 项；它指向的中间表使用第 128 项；底层表使用第 0 项；最终物理页为 `0x10000000`。

<section class="lecture-slide rag-ppt" id="s4447" aria-labelledby="s4447-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4447-original" title="控制台页表输出 74:07 · 顺着缩进走完 0、128、0"><img src="assets/screen.local/s081-04-s4447.webp" width="707" height="153" alt="控制台页表输出 74:07：第一行根表在 0x87fff000。" /></figure>
<div><span>控制台页表输出</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4447" title="从 74:07 打开原片（新标签页，原站可能有声音）" aria-label="从 74:07 打开原片（新标签页，原站可能有声音）"><time>74:07</time></a></div></header>
<div>
<h4 id="s4447-title">顺着缩进走完 0、128、0</h4>
<p>第一行根表在 <code>0x87fff000</code>。根的第 0 项指到 <code>0x87ffe000</code>，下一级第 128 项指到 <code>0x87ffd000</code>，最后第 0 项才给出 UART 的 PA <code>0x10000000</code>。高亮的是编码后的 PTE，不是右边的 PA。</p>
</div>
</div>
</div>
</section>

他用 GDB 做移位与进制检查，验证中间索引为什么是 128：先移掉 12 位页内偏移，再越过最低层的 9 位索引，取接下来的 9 位。画面后续保留的计算是 `0x10000 >> 9 = 0x80`，十进制为 128。这与三级结构的实际输出一致。

> **编者校注：** 对该 VA，完整索引为 `(L2,L1,L0)=(0,128,0)`。字幕把若干零和十六进制数识别丢失，数字按实拍与 `PX` 定义校订。一般地，中间索引应写成 `(va >> 21) & 0x1ff`。本例高于它的位全是 0，右移后不加掩码也能直接读出 128。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　映射建好之后，还没有真正启用它

<section class="lecture-slide rag-ppt" id="s4504" aria-labelledby="s4504-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4504-original" title="GDB 单步 75:04 · 两次右移，把中间那九位算出来"><img src="assets/screen.local/s081-04-s4504.webp" width="593" height="141" alt="GDB 单步 75:04：先用 0x10000000 &gt;&gt; 12 得到 0x10000，再右移 9 位得到 0x80。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4504" title="从 75:04 打开原片（新标签页，原站可能有声音）" aria-label="从 75:04 打开原片（新标签页，原站可能有声音）"><time>75:04</time></a></div></header>
<div>
<h4 id="s4504-title">两次右移，把中间那九位算出来</h4>
<p>先用 <code>0x10000000 &gt;&gt; 12</code> 得到 <code>0x10000</code>，再右移 9 位得到 <code>0x80</code>。最后不用十六进制格式再打印一次，得到和页表中相同的十进制 128。</p>
</div>
</div>
</div>
</section>

UART 叶项的标志显示为 `0x7`：`V|R|W`，表示有效且可读写。前两层只需要指向下级表，所以对应标志为 `0x1`。随后内核继续映射 virtio、CLINT、PLIC、内核代码、数据及可用 RAM，最后映射 trampoline。

<section class="lecture-slide rag-ppt" id="s4560" aria-labelledby="s4560-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4560-original" title="源码与运行现场 76:00 · 把两次 vmprint 的位置和输出对起来"><img src="assets/screen.local/s081-04-s4560.webp" width="1841" height="907" alt="源码与运行现场 76:00：右边第一次打印紧跟 UART 映射，第二次在 trampoline 之后。" /></figure>
<div><span>源码与运行现场</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）" aria-label="从 76:00 打开原片（新标签页，原站可能有声音）"><time>76:00</time></a></div></header>
<div>
<h4 id="s4560-title">把两次 vmprint 的位置和输出对起来</h4>
<p>右边第一次打印紧跟 UART 映射，第二次在 trampoline 之后。左下还留着 <code>0x80</code> 的验算；当前高亮的是第 51 行，因而左上三层输出仍来自第一次打印。</p>
</div>
</div>
</div>
</section>

讲者逐步执行并打印完成后的页表，不逐项解释全部输出，因为结构已经说明了要点：这些有效 PTE 共同构造出前面看到的内核虚拟布局。

<section class="lecture-slide rag-ppt" id="s4579" aria-labelledby="s4579-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4579-original" title="控制台页表输出 76:19 · 同一棵树上又出现新的分支"><img src="assets/screen.local/s081-04-s4579.webp" width="716" height="245" alt="控制台页表输出 76:19：两次 page table 后面是同一个根地址。" /></figure>
<div><span>控制台页表输出</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4579" title="从 76:19 打开原片（新标签页，原站可能有声音）" aria-label="从 76:19 打开原片（新标签页，原站可能有声音）"><time>76:19</time></a></div></header>
<div>
<h4 id="s4579-title">同一棵树上又出现新的分支</h4>
<p>两次 <code>page table</code> 后面是同一个根地址。第二次多出中间索引 16，下面能读到 <code>0x02000000</code> 和 <code>0x0200f000</code>，对应 CLINT 这段 64 KiB 区域的首、末两页。</p>
</div>
</div>
</div>
</section>

接下来更关键的是 `kvminithart`。Frans 发现已走过想看的位置。

<section class="lecture-slide rag-ppt" id="s4589" aria-labelledby="s4589-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4589-original" title="GDB 单步 76:29 · 白条已经从第 21 行移到了第 22 行"><img src="assets/screen.local/s081-04-s4589.webp" width="960" height="413" alt="GDB 单步 76:29：kvminithart() 右侧写着打开分页，当前却已停到 procinit()。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4589" title="从 76:29 打开原片（新标签页，原站可能有声音）" aria-label="从 76:29 打开原片（新标签页，原站可能有声音）"><time>76:29</time></a></div></header>
<div>
<h4 id="s4589-title">白条已经从第 21 行移到了第 22 行</h4>
<p><code>kvminithart()</code> 右侧写着打开分页，当前却已停到 <code>procinit()</code>。这次用 <code>next</code> 整个跨过了想看的函数，不能从这里重看刚才写寄存器的瞬间。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4632" aria-labelledby="s4632-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4632-original" title="控制台页表输出 77:12 · 第二份页表输出的最后三层"><img src="assets/screen.local/s081-04-s4632.webp" width="737" height="205" alt="控制台页表输出 77:12：末尾沿缩进读出 255 → 511 → 511，对应 MAXVA 下的最后一页。" /></figure>
<div><span>控制台页表输出</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4632" title="从 77:12 打开原片（新标签页，原站可能有声音）" aria-label="从 77:12 打开原片（新标签页，原站可能有声音）"><time>77:12</time></a></div></header>
<div>
<h4 id="s4632-title">第二份页表输出的最后三层</h4>
<p>末尾沿缩进读出 <code>255 → 511 → 511</code>，对应 <code>MAXVA</code> 下的最后一页。叶项 PA 是 <code>0x80007000</code>，标志 <code>0xb</code> 表示有效、可读、可执行。这里正是 trampoline 的高地址映射。</p>
</div>
</div>
</div>
</section>

于是重新启动并在该函数设置断点。里面将执行 `w_satp(MAKE_SATP(kernel_pagetable))`，使处理器开始使用刚建立的页表。

<section class="lecture-slide rag-ppt" id="s4636" aria-labelledby="s4636-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4636-original" title="GDB 单步 77:16 · 把断点换成 kvminithart"><img src="assets/screen.local/s081-04-s4636.webp" width="1653" height="310" alt="GDB 单步 77:16：左边 b kvminithart 后实际停在 vm.c:60；对照右侧，函数体只有写 satp 与 sfence_vma() 两步。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4636" title="从 77:16 打开原片（新标签页，原站可能有声音）" aria-label="从 77:16 打开原片（新标签页，原站可能有声音）"><time>77:16</time></a></div></header>
<div>
<h4 id="s4636-title">把断点换成 kvminithart</h4>
<p>左边 <code>b kvminithart</code> 后实际停在 <code>vm.c:60</code>；对照右侧，函数体只有写 <code>satp</code> 与 <code>sfence_vma()</code> 两步。先前打印出来的页表要在这里才交给本核使用。</p>
</div>
</div>
</div>
</section>

他提出问题：写完这个寄存器，下一条指令的地址将会怎样解释？这不是只改变一份普通数据，而是即将改变后续所有地址访问的意义。

<section class="lecture-slide rag-ppt" id="s4665" aria-labelledby="s4665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4665-original" title="GDB 单步 77:45 · 源代码行已经指向 csrw，机器指令还在准备参数"><img src="assets/screen.local/s081-04-s4665.webp" width="960" height="414" alt="GDB 单步 77:45：上框第 194 行是 w_satp 的内联汇编。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4665" title="从 77:45 打开原片（新标签页，原站可能有声音）" aria-label="从 77:45 打开原片（新标签页，原站可能有声音）"><time>77:45</time></a></div></header>
<div>
<h4 id="s4665-title">源代码行已经指向 csrw，机器指令还在准备参数</h4>
<p>上框第 194 行是 <code>w_satp</code> 的内联汇编。下框箭头却落在 <code>auipc</code>，接着还能看到取值、右移 12 位和按位或。这张图显示的是写入前的准备，不能据此说新页表已经生效。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　写 satp 的瞬间：下一条指令为什么还能执行？

在启用分页之前，执行位置直接对应物理地址。启用后，接下来的取指地址也必须经过新页表。若新映射随意安排，原来紧接着的指令位置就可能指向别处，或者根本无法翻译。

这里之所以能继续执行，正是因为内核代码做了恒等映射。下一条指令的数值地址虽然现在作为虚拟地址解释，翻译后仍得到原来存放那条指令的物理位置。这个设计让启动从“不翻译”切到“翻译”的过程接得上。

<section class="lecture-slide rag-ppt" id="s4756" aria-labelledby="s4756-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4756-original" title="GDB 单步 79:16 · 被选中的下一行不等于写 satp 后的下一条指令"><img src="assets/screen.local/s081-04-s4756.webp" width="960" height="237" alt="GDB 单步 79:16：白色选区标出地址 0x80001110 上的 ld，PC 仍指在 0x8000110c。" /></figure>
<div><span>GDB 单步</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4756" title="从 79:16 打开原片（新标签页，原站可能有声音）" aria-label="从 79:16 打开原片（新标签页，原站可能有声音）"><time>79:16</time></a></div></header>
<div>
<h4 id="s4756-title">被选中的下一行不等于写 satp 后的下一条指令</h4>
<p>白色选区标出地址 <code>0x80001110</code> 上的 <code>ld</code>，PC 仍指在 <code>0x8000110c</code>。课堂借两个相邻地址解释取指连续性，屏幕并没有在这两条之间执行 <code>csrw satp</code>。</p>
</div>
</div>
</div>
</section>

> **编者校注：** `csrw satp` 是一条 4 字节指令，因此讲者用 PC 加 4 来讨论下一次取指。讲者也说明自己没在汇编窗口里看清这条指令。不要把白条选中的相邻地址当成已经单步跨过 `csrw` 的记录。

Frans 强调，写 `satp` 是一个意义很大的时刻：CPU 的整个地址解释环境改变了。以后每个地址都要服从你建立的规则。

他问，如果页表有错，会发生什么？同学提出可能覆盖内核数据；讲者补充，也可能立即 page fault，因为下一条指令或者某个必要地址根本无法翻译。结果可能是奇怪错误或内核崩溃。

这也是页表实验难的地方：机制很强，错误的后果也强。实验时遇到崩溃，需要仔细调查是哪一项地址解释出了问题，而不是只盯着触发异常的那行 C 代码。

## 课后追问：表项、物理页和指针

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　下课后的第一个问题：walk 返回的是哪一个 PTE？

Frans 收束正式讲授：使用虚拟内存虽然容易碰到复杂问题，也很有趣，实验会帮助大家真正理解它。时间已到，赶下一节课的同学可以离开，有问题的继续留下。他提醒大家完成 syscall 实验，并说明下次课再见。

随后一位学生问 `walk`：为什么已经走到第三级，却似乎只返回“第一个表项”？其他函数又怎样拿到真正对应物理地址的项？

讲者画出一页含 512 个 PTE 的页表，解释返回值是**指向其中某个 PTE 的指针**。内核能通过这个指针读取或修改那个条目，例如把物理页号与权限位组合后写进去。

<section class="lecture-slide rag-ppt" id="s4995" aria-labelledby="s4995-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4995-original" title="课堂板书 83:15 · 指针 p 指向表中的一个格子"><img src="assets/screen.local/s081-04-s4995.webp" width="1356" height="872" alt="课堂板书 83:15：页表页左下是 0，左上是 511。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=4995" title="从 83:15 打开原片（新标签页，原站可能有声音）" aria-label="从 83:15 打开原片（新标签页，原站可能有声音）"><time>83:15</time></a></div></header>
<div>
<h4 id="s4995-title">指针 p 指向表中的一个格子</h4>
<p>页表页左下是 0，左上是 511。<code>p</code> 的箭头落在二者之间，表示 <code>walk</code> 交还的是所选槽的地址。要读槽里的内容还得做一次 <code>*p</code>。</p>
</div>
</div>
</div>
</section>

学生进一步说明，自己困惑的是它到底返回第一层还是最后一层。Frans 澄清：返回的是最底层对应 VA 的那个 PTE。代码先从 level 2 开始，经过 level 1，最后在 level 0 页表中选择表项。它不是返回根表第一个 PTE，也不是直接返回目标数据页地址。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="课表板书 p.10 · 手写的 pa 与代码里的 PA2PTE"><img src="assets/slides.local/s081-04-p10.webp" width="1800" height="1013" alt="课表板书 p.10：下方 *p = pa | perm 是记法，不是可以原样搬进 xv6 的表达式。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">手写的 pa 与代码里的 PA2PTE</h4>
<p>下方 <code>*p = pa | perm</code> 是记法，不是可以原样搬进 xv6 的表达式。以有效叶项为例，应将物理地址编码成 <code>PA2PTE(pa)</code>，再并入权限和 <code>PTE_V</code>。旁边的 <code>satp</code> 选的是根表，而非这个槽。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　缺少中间表时怎么办？页表页又从哪里来？

沿着 `walk` 的代码继续解释：如果需要的中间页表不存在，且允许分配，函数就创建新页表页、清零，再继续下降。若不允许分配而路径缺失，就无法返回对应叶项。

<section class="lecture-slide rag-ppt" id="s5059" aria-labelledby="s5059-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5059-original" title="课堂源码 84:19 · 循环只走两层，第三次索引写在 return 中"><img src="assets/screen.local/s081-04-s5059.webp" width="630" height="423" alt="课堂源码 84:19：level &gt; 0 让循环处理 2 和 1。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5059" title="从 84:19 打开原片（新标签页，原站可能有声音）" aria-label="从 84:19 打开原片（新标签页，原站可能有声音）"><time>84:19</time></a></div></header>
<div>
<h4 id="s5059-title">循环只走两层，第三次索引写在 return 中</h4>
<p><code>level &gt; 0</code> 让循环处理 2 和 1。中间项无效时，<code>!alloc</code> 或分配失败都会返回 0；成功才清页、写入带 <code>PTE_V</code> 的下级页指针。最后一行用 <code>PX(0, va)</code> 取槽地址。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 此版循环实际处理 level 2 和 level 1，循环结束后返回 `&pagetable[PX(0, va)]`；`alloc=0` 且中间项缺失时返回空指针，不是把那个无效中间 PTE 当作成功结果返回。即使找到叶项地址，调用者仍可能需要检查叶项自身是否有效。

**另一位学生问：** 每个进程都要有三级树，内核自己也有三级树，那么这些树以及它们指向的进程内存，放在物理图的哪里？

Frans 回到内核地址布局，指出可分配物理内存区域。创建进程时，内核从那里取出几页用于用户页表，填写 PTE，再分配所需用户数据页。运行该进程时，把这棵树根的物理页号装入 `satp`，CPU 才使用为它构造的地址空间。

<section class="lecture-slide rag-ppt" id="s5179" aria-labelledby="s5179-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5179-original" title="课堂批注 86:19 · 追问页表占哪块内存时，箭头又回到 Free memory"><img src="assets/screen.local/s081-04-s5179.webp" width="841" height="311" alt="课堂批注 86:19：与右边的物理 RAM 对照，左侧新添的箭头指向可分配区域。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5179" title="从 86:19 打开原片（新标签页，原站可能有声音）" aria-label="从 86:19 打开原片（新标签页，原站可能有声音）"><time>86:19</time></a></div></header>
<div>
<h4 id="s5179-title">追问页表占哪块内存时，箭头又回到 Free memory</h4>
<p>与右边的物理 RAM 对照，左侧新添的箭头指向可分配区域。分配出一页做页表后，它仍在内核直接映射范围内，却已不能再作为空闲页交给其他进程。</p>
</div>
</div>
</div>
</section>

学生把它理解成内核从统一物理资源池拿出一部分用于进程。讲者再展示用户地址空间：它也从 0 延伸到 `MAXVA`，但只有实际需要的位置有映射，不能由图画得很高就推断物理内存已经全部准备好了。

<section class="lecture-slide rag-ppt" id="s5205" aria-labelledby="s5205-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5205-original" title="课堂教材图 86:45 · 用户地址空间的顶端和低地址内容"><img src="assets/screen.local/s081-04-s5205.webp" width="434" height="694" alt="课堂教材图 86:45：从底部的 text、data 上升到保护页和用户栈，再到可增长的堆。" /></figure>
<div><span>课堂教材图</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5205" title="从 86:45 打开原片（新标签页，原站可能有声音）" aria-label="从 86:45 打开原片（新标签页，原站可能有声音）"><time>86:45</time></a></div></header>
<div>
<h4 id="s5205-title">用户地址空间的顶端和低地址内容</h4>
<p>从底部的 <code>text</code>、<code>data</code> 上升到保护页和用户栈，再到可增长的堆。最上面是 <code>trapframe</code> 和 <code>trampoline</code>，有映射也不表示用户代码拥有访问权限。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表中的用户栈全图，对照参数位置</summary><figure class="diagram" id="p14-original" title="课表板书 p.14 · 右边的旧栈图不能照抄到 RISC-V"><img src="assets/slides.local/s081-04-p14.webp" width="1800" height="1013" alt="课表板书 p.14：左栏说明地址布局，右栏放大了参数字符串和指针数组。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">课表板书 · 第 14 页</a></div></header>
<div>
<h4 id="p14-title">右边的旧栈图不能照抄到 RISC-V</h4>
<p>左栏说明地址布局，右栏放大了参数字符串和指针数组。图里还画了假返回地址和栈上的 <code>argc</code>、<code>argv</code>，但本课的 2020 RISC-V 代码用 <code>a0</code>、<code>a1</code> 传递这两个参数。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 在 2020 教材辅助快照的 `exec.c` 中，用户栈下的保护页实际分配了物理页，再由 `uvmclear` 撤掉 `PTE_U`。它和前面内核栈旁没有有效映射的保护页不是同一种做法。用户栈上放的是参数字符串和尾端为空指针的指针数组；`exec` 把数组地址写入 `trapframe->a1`，返回的 `argc` 由系统调用分派器写进 `a0`。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　内核把物理地址当指针用，为何仍然有效？

上一位同学确认：实际进程不可能把图上所有地址都填满，否则早已耗尽 RAM；通常进程只有其中一小部分。

**接着的学生问：** 启用 `satp` 后，内核访问也经过翻译。`walk` 却从 PTE 里拿出物理地址，转成指针继续读取；这时那个数值不会被当成虚拟地址吗？

Frans 先带着同学回看 `kvminit` 和 `kvminithart`，确认问题是：`walk` 在启用分页之后是否仍能按原方式工作？答案是能，关键仍是**恒等映射**。从 PTE 得到的 PA 数值，在内核直接映射区也恰好是一个可用 VA，并且指向同一物理页。

<section class="lecture-slide rag-ppt" id="s5299" aria-labelledby="s5299-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5299-original" title="课堂源码 88:19 · 启用分页后，C 指针照样要经过翻译"><img src="assets/screen.local/s081-04-s5299.webp" width="753" height="686" alt="课堂源码 88:19：上方 kvminithart() 写入 satp，下方 walk 仍把 PTE2PA(*pte) 转成 pagetable_t。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5299" title="从 88:19 打开原片（新标签页，原站可能有声音）" aria-label="从 88:19 打开原片（新标签页，原站可能有声音）"><time>88:19</time></a></div></header>
<div>
<h4 id="s5299-title">启用分页后，C 指针照样要经过翻译</h4>
<p>上方 <code>kvminithart()</code> 写入 <code>satp</code>，下方 <code>walk</code> 仍把 <code>PTE2PA(*pte)</code> 转成 <code>pagetable_t</code>。两段代码能配合工作，依靠的是页表页处在内核的直接映射区。</p>
</div>
</div>
</div>
</section>

因此不是内核突然获得了绕过 MMU 的普通指针，而是页表布局让这两个数值相同。讲者强调，xv6 中很多看起来顺理成章的代码，都依赖这个选择。

**学生再问：** 所有进程的 `satp` 寄存器存在哪里？讲者指出，每个核只有当前使用的一个硬件 `satp`；进程自己的页表根记录在 `struct proc` 的 `pagetable` 字段中，需要运行它时再装入硬件寄存器。

<section class="lecture-slide rag-ppt" id="s5398" aria-labelledby="s5398-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5398-original" title="课堂源码 89:58 · 进程结构存的是页表指针"><img src="assets/screen.local/s081-04-s5398.webp" width="870" height="514" alt="课堂源码 89:58：光标停在 pagetable_t pagetable 旁，注释写 User page table。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5398" title="从 89:58 打开原片（新标签页，原站可能有声音）" aria-label="从 89:58 打开原片（新标签页，原站可能有声音）"><time>89:58</time></a></div></header>
<div>
<h4 id="s5398-title">进程结构存的是页表指针</h4>
<p>光标停在 <code>pagetable_t pagetable</code> 旁，注释写 <code>User page table</code>。上面还有内核栈和进程大小，下面紧接 <code>trapframe</code>。内核为每个进程记录这些信息，无需为每个进程准备一套硬件寄存器。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:05　稀疏树的收益与 etext 边界

**学生问：** 三级表到底比一张巨大表好在哪里？自己仍未完全理解。

Frans 再从“缺失的分支”解释：根表中某项为空，就不需要为这一整片地址范围建立中间页表，更不用建立所有底层页表。这里节省的不只是表项内容，而是那些页表页本身根本不存在。开始只建立需要的一条路径，之后按需求再添加其他分支，就能支持巨大但稀疏的虚拟地址范围。

学生将其总结为按需分配这些块，而不是一开始分配整张大表，讲者确认。这里说的是按需建立页表结构，不等于已经实现后续实验里的“用户数据页惰性分配”。

最后一位同学询问 `vm.c` 中用 `PHYSTOP - etext` 作为映射长度的语句：这样会不会跨过不该碰的内存或 free memory？讲者回顾 `KERNBASE` 是内核开始位置，`etext` 表示代码结束边界；相减得到的是长度，而不是另一个新的起点。学生表示自己之前把 `etext` 的位置理解错了。

<section class="lecture-slide rag-ppt" id="s5545" aria-labelledby="s5545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5545-original" title="课堂源码 92:25 · 同一个 etext，上一行拿来算长度，下一行拿来作起点"><img src="assets/screen.local/s081-04-s5545.webp" width="843" height="134" alt="课堂源码 92:25：先看 KERNBASE 开始的 RX 映射，再看从 etext 开始的 RW 映射。" /></figure>
<div><span>课堂源码</span><a class="recording-time" href="https://youtu.be/f1Hpjty3TT8?t=5545" title="从 92:25 打开原片（新标签页，原站可能有声音）" aria-label="从 92:25 打开原片（新标签页，原站可能有声音）"><time>92:25</time></a></div></header>
<div>
<h4 id="s5545-title">同一个 etext，上一行拿来算长度，下一行拿来作起点</h4>
<p>先看 <code>KERNBASE</code> 开始的 RX 映射，再看从 <code>etext</code> 开始的 RW 映射。后者第三个参数为 <code>PHYSTOP - (uint64)etext</code>，正好把区间延长到物理内存上界，不包含上界本身。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 最后回答在字幕中交替提到两个相邻的映射语句，应明确区分：`[KERNBASE, etext)` 是内核代码，长度 `etext - KERNBASE`、权限 RX；`[etext, PHYSTOP)` 包括内核数据及之后可分配 RAM，长度 `PHYSTOP - etext`、权限 RW。收尾时说的“最后一条指令的地址”是口头近似。链接脚本在 `.text` 末尾按页对齐后定义 `etext`；它是区间的右边界，既不是最后一条指令的起始地址，也不是整个内核（含数据）的结束符号 `end`。为 free memory 建立直接映射，不等于把这些页分配给了某个进程。

录像以对这个边界的简短确认结束。

## 来源与整理说明

- Frans Kaashoek 主讲，*6.S081 Lecture 4: Page Tables*；MIT 2020 官方课表对应 9 月 16 日 LEC 4，David Morejon 频道 2020-09-18 发布，视频 ID `f1Hpjty3TT8`，时长 5585 秒。[课表电子板书，共 14 页](https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf)。其中板卡照片与手册插图的权利归原权利人。
- 英文自动字幕共 2461 条，已完整读取。最早 0.080 秒，最后一条结束标记为 5586.560 秒，比视频标称时长多 1.560 秒；正文时间封顶到 93:05。开头 0.080 秒无字幕，未发现由此丢失的实质开场内容，但未对全片逐句听音。
- 上述时间是约三分钟的阅读窗口，不是每句准确起止时间。技术问答均依字幕内容整理，省略语气词与反复确认；发言者未能可靠识别时仅记“学生”，不猜姓名。
- 官方课堂提纲 [`l-vm.txt`](https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm.txt) 用于核对术语与代码主题。提纲里还列有未在录像中完整展开的 `exec`、`sbrk` 等流程，完整阅读见[课程资料 §3.7–3.8](#/c/mit-6.s081-2020/lec/lec04?v=materials)，没有把它们扩写成虚构课堂时间段。
- `walk`、`MAKE_SATP`、`PX`、页权限及内存边界对照 2020-08-28 教材辅助快照 `e23d53f`。这不是录课工作树或实验起始分支；课堂 `kvminit` 中的两次 `vmprint` 是讲者为演示所加。明显 ASR 错词如 risk five、chaotic、cisco lab 分别按上下文校为 RISC-V、`kalloc`、syscall lab。纠正口述简化或教材差异的内容均另作“编者校注”。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 4 讲实录](https://youtu.be/f1Hpjty3TT8)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
