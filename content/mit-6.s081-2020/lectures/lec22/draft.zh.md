---
source: MIT 6.S081 Fall 2020 LEC22 英文自动字幕；官方课堂提纲用于校对术语
video: 6.S081 Fall 2020 Lecture 22 Meltdown · 90:47
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 30 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 22 讲 · Meltdown 中文译述

**一条读取最终产生了正确的权限异常。** 如果它在被取消以前就做过一些事，谁能保证那些事也一起消失了？跟着 Robert Morris 从一页条件语句读到两幅缓存图，再回到第 6 讲学过的页表切换。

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

## 用户态看不见结果，隔离就成立了吗？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　页表隔离为什么还值得怀疑

操作系统的安全并不是第一次出现在课程里。此前讨论用户态与监督态、页表、系统调用参数检查，都是为了建立隔离：用户程序不能读取内核中的秘密，也不能随意读取其他用户的进程。内核既依赖硬件限制访问，也需要谨慎处理用户传来的地址，避免自己成为越权访问的帮手。

<section class="lecture-slide rag-ppt" id="s0024" aria-labelledby="s0024-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0024-original" title="课堂板书 00:24 · 先问上一章没有回答的问题"><img src="assets/screen.local/s081-22-s0024.webp" width="1079" height="198" alt="课堂板书 00:24：白板上是课程号和 Meltdown。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=24" title="从 00:24 打开原片（新标签页，原站可能有声音）" aria-label="从 00:24 打开原片（新标签页，原站可能有声音）"><time>00:24</time></a></div></header>
<div>
<h4 id="s0024-title">先问上一章没有回答的问题</h4>
<p>白板上是课程号和 <code>Meltdown</code>。此前用页表解释的是一次操作最终被允许还是被拒绝；今天要追问的是，拒绝返回以前发生过的工作还能不能被人察觉。</p>
</div>
</div>
</div>
</section>

Robert 从这个熟悉的基础引入 Meltdown：只学习保护机制的正常工作方式还不够，还应看它们如何失效。2018 年初公开的这个攻击尤其令人不安，因为它挑战的不是某个系统调用里漏了一次检查，而是“正确设置页表就能保证用户／内核隔离”这一基本信念。

攻击属于微架构攻击。这里的“微架构”指处理器内部的实现细节，而不是程序员从指令手册看到的抽象规则。许多细节没有完整公开，研究人员通过实验和推断了解它们，再把这些隐藏行为组合起来。讲者以录课时的认识说明，Meltdown 本身已有有效修复；更令人担心的是，是否还存在一长串同类问题。这也是这篇论文值得放进操作系统课程的原因。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　先看一个看起来必然失败的程序

先限定场景：讲者假定一个分时系统允许普通用户在本机运行程序。这个程序可以读自己的数据，却没有读取其他用户或内核数据的权限。这不是只向一台陌生服务器发出一次请求的场景。

Robert 把一页带行号的教学片段放在镜头下。纸上用 `r1`、`r2`、`r3` 表示寄存器。先不要把它看成一段能够顺利执行到底的 C 程序。按之前学过的规则，其中一条读取就应该失败，那么讨论它后面的语句还有什么意义？

<section class="lecture-slide rag-ppt" id="s0195" aria-labelledby="s0195-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0195-original" title="课堂纸稿 · 题头 03:15 · 开场摆到镜头下的是纸上的问题，不是一次运行结果"><img src="assets/screen.local/s081-22-s0195.webp" width="622" height="103" alt="课堂纸稿 · 题头 03:15：标题把这一页称为核心例子。" /></figure>
<div><span>课堂纸稿 · 题头</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=195" title="从 03:15 打开原片（新标签页，原站可能有声音）" aria-label="从 03:15 打开原片（新标签页，原站可能有声音）"><time>03:15</time></a></div></header>
<div>
<h4 id="s0195-title">开场摆到镜头下的是纸上的问题，不是一次运行结果</h4>
<p>标题把这一页称为核心例子。读它先回到已学过的权限规则：一条指令如果必须报错，用户程序能指望哪一样结果正式保留下来？这张纸不能充当一次机器测试。</p>
</div>
</div>
</div>
</section>

错误来自特权边界。课程用 RISC-V 的 `PTE_U` 来提醒大家用户访问资格如何表示；这不是在给 x86 页表位起正式名称，更不是说论文的测试对象就是本课的 xv6。

现在把手册和真实处理器分开看。手册告诉我们这次访问不会合法地返回一个值，却未必完整说明在异常正式出现以前，处理器内部会做多少工作。后半讲的实验正是用来检查这两类结论能不能画等号。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　映射存在和允许访问是两回事

如果在片段后面加一条打印寄存器的语句，会发生什么？程序会在访问内核地址时异常，根本不会正常走到打印位置。所以 Meltdown 并不是“普通 load 已经可以合法返回内核数据”。问题在于，这串最终会失败的指令，仍然能够留下可利用的信息。

论文的一个重要前提是：用户程序运行时所用的页表，也包含内核映射。映射的用户可访问位为零，所以普通用户代码不能使用它，但虚拟地址仍然对应一个明确的物理位置。

为什么操作系统要这么做？因为系统调用进入内核后可以继续使用同一张页表，只改变权限级别，不必再换页表。进入和退出内核因此更快，也能减少地址转换缓存失效带来的后续代价。

**学生问：能再解释一次内核和用户的映射吗？** Robert 改用 xv6 对比。课程里的 RISC-V xv6 在用户页表中保留用户地址、trampoline 和 trapframe 等少数必要映射，并不把整个内核放进去。论文攻击的是另一种组织方式：用户程序执行期间，完整内核映射已经在当前页表里，只靠权限位挡住访问。学生的问题促使他把“有映射但不许读”和“根本没有映射”分开讲清楚。

> 编者校订：此处关于切换页表会清缓存的讨论，主要应理解为 TLB／地址转换管理成本；不能概括成所有处理器每次换页表都清空全部数据缓存。后面的缓存图也是教学简化。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　为什么知道内核地址不是可靠防线

Robert 继续解释共用页表：系统调用一进入监督态，同一组内核页表项立刻可用；操作系统过去广泛采用这种方式，也符合当时硬件接口鼓励的设计。移除用户页表中的内核映射，恰好会成为后面讨论的修复方法。

**学生问：攻击者必须知道自己想读的地址吧？** 是的，这确实是额外工作。攻击者拿到的必须是相应内核虚拟地址，不能只说“我要找密码”就自动知道位置。

但讲者提醒，不应把“地址难找”当作完整的安全论证。研究者可以掌握特定软件版本的布局知识，秘密本身的价值也会改变对方愿意付出的代价。权限机制必须能在地址已经公开的条件下独立成立。

内核并非没有意识到这个问题。为增加猜地址的难度，系统早已使用内核地址空间布局随机化 KASLR：在不同启动中改变内核的位置。它出现得比 Meltdown 更早，本来就是为了妨碍其他依赖地址的攻击。接下来讨论机制时，课堂暂时假定攻击者知道、能够猜中，或能通过搜索得到一个有价值的地址。

## 一个本来不该报错的程序

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　转向处理器内部：条件尚未算完时怎么办

<section class="lecture-slide rag-ppt" id="s0737" aria-labelledby="s0737-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0737-original" title="课堂板书 12:17 · 页表权限和地址随机化各自负责什么"><img src="assets/screen.local/s081-22-s0737.webp" width="420" height="218" alt="课堂板书 12:17：上一页右侧新写的 KASLR，回答的是内核放在什么位置；访问者是否有权使用那里的数据，仍要由隔离机制回答。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=737" title="从 12:17 打开原片（新标签页，原站可能有声音）" aria-label="从 12:17 打开原片（新标签页，原站可能有声音）"><time>12:17</time></a></div></header>
<div>
<h4 id="s0737-title">页表权限和地址随机化各自负责什么</h4>
<p>上一页右侧新写的 <code>KASLR</code>，回答的是内核放在什么位置；访问者是否有权使用那里的数据，仍要由隔离机制回答。讲者接下来换纸，暂时把安全问题放到一边。</p>
</div>
</div>
</div>
</section>

如果 CPU 真像指令手册描述得那么简单，刚才的攻击没有意义：非法 load 触发异常，故事就结束了。要理解它为什么仍有效，需要两块背景：推测执行，以及缓存。Robert 先暂时放下安全，解释推测执行原本解决的性能问题。

他构造一个普通程序：`r0` 保存一个可能有效、也可能尚未初始化的地址；内存中的变量 `valid` 说明该地址能否使用。程序先把 `valid` 读进 `r1`，只有它等于 1 才读取 `*r0`，然后对读出的数加一；否则走另一条路径，把结果设成零。

<section class="lecture-slide rag-ppt" id="s0871" aria-labelledby="s0871-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0871-original" title="课堂纸稿 14:31 · 先看正常程序中的那条分支"><img src="assets/screen.local/s081-22-s0871.webp" width="862" height="374" alt="课堂纸稿 14:31：看第 1、2 行：r0 和 r1 扮演不同角色。" /></figure>
<div><span>课堂纸稿</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=871" title="从 14:31 打开原片（新标签页，原站可能有声音）" aria-label="从 14:31 打开原片（新标签页，原站可能有声音）"><time>14:31</time></a></div></header>
<div>
<h4 id="s0871-title">先看正常程序中的那条分支</h4>
<p>看第 1、2 行：<code>r0</code> 和 <code>r1</code> 扮演不同角色。前者已经保存一个地址，后者要从内存拿到 <code>valid</code>。只有后者表明有效，第 4 行才应该执行。</p>
</div>
</div>
</div>
</section>

这里的条件检查在正常程序中完全合理。`valid=0` 时，程序根本不应该解引用 `r0`，即使 `r0` 是坏指针，也不应出错。困难是 `valid` 自己位于内存，CPU 可能很久以后才知道它的值。

读这个例子时，要分别追踪条件、地址和数据：CPU 还不知道条件是否成立，不等于它不知道 `r0` 的内容；而知道一个地址，也不等于已经拿到那个地址所指的数据。这些独立的等待正是并行执行能够发挥作用的地方。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　分支预测怎样填补访存等待

若读取 `valid` 真要访问 DRAM，可能耗费几百个周期。讲者用约 2 GHz 的处理器作数量级示例：核心本来可以很快执行指令，却因为一项慢速内存请求而空等大量周期。这会严重浪费执行资源。

因此处理器会预测分支方向。一个简化理解是，CPU 记住最近执行过的分支以及它们过去走了哪一边，再以此猜下一次。即便没有历史，它也可能先挑一个方向执行，而不是完全停止。这里讲的是预测思想，不是某款 CPU 分支预测器的完整算法。

假设它预测 `valid==1`，便可以在 `valid` 返回前发起 `*r0` 的读取。这个 load 得到数据后，还可以继续算加一，把后续依赖链向前推进。它此时不知道这些工作最终是否有用，但猜对时就提前完成了大量工作。

<section class="lecture-slide rag-ppt" id="s1035" aria-labelledby="s1035-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1035-original" title="指读纸稿 17:15 · 红笔停在慢的那一步"><img src="assets/screen.local/s081-22-s1035.webp" width="1035" height="219" alt="指读纸稿 17:15：第 2 行右边特意注明 valid 在 RAM 里。" /></figure>
<div><span>指读纸稿</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1035" title="从 17:15 打开原片（新标签页，原站可能有声音）" aria-label="从 17:15 打开原片（新标签页，原站可能有声音）"><time>17:15</time></a></div></header>
<div>
<h4 id="s1035-title">红笔停在慢的那一步</h4>
<p>第 2 行右边特意注明 <code>valid</code> 在 RAM 里。决定走哪条路的值还没有回来，而两条路各自要做的工作已经能在纸上列出。猜测只是为了填补这段等待。</p>
</div>
</div>
</div>
</section>

等 `valid` 真正从内存返回，CPU 再核对预测。如果猜对，已经完成的计算可以继续使用；如果猜错，就必须撤销错误路径的效果，转到正确分支。核心思想是把“已经做了工作”与“这项工作已经成为程序的正式结果”分开。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　撤销推测需要保留什么状态

当 `valid=0`，原先沿 `valid=1` 路径执行的读取和加一都不应成为正式结果。CPU 会取消它们对寄存器的修改，并从正确分支重新开始。从普通程序的最终行为看，应该像从未走错一样。

Robert 用“影子寄存器”解释这个机制：推测阶段写入的是暂时的寄存器状态，成功后才成为正式结果；失败则丢弃这些暂态值。因而 `r2`、`r3` 赋值可以被撤销。这是帮助理解提交与回滚的模型，不是在公开某款处理器的全部电路设计。

<section class="lecture-slide rag-ppt" id="s1155" aria-labelledby="s1155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1155-original" title="课堂板书 19:15 · 先在空白处写出 speculation"><img src="assets/screen.local/s081-22-s1155.webp" width="937" height="457" alt="课堂板书 19:15：左边的八行没有改。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1155" title="从 19:15 打开原片（新标签页，原站可能有声音）" aria-label="从 19:15 打开原片（新标签页，原站可能有声音）"><time>19:15</time></a></div></header>
<div>
<h4 id="s1155-title">先在空白处写出 speculation</h4>
<p>左边的八行没有改。右边新写的词解释了为什么机器内部可能已经开始读对象，而程序还没有得到执行该分支的许可。分支预测的“开始算”和指令语义的“算数”是两回事。</p>
</div>
</div>
</div>
</section>

讲者特别强调，支持这些动作的硬件非常复杂，很多实现细节并不公开。围绕 Meltdown 的解释中，有一部分是通过外部现象推测 CPU 内部发生了什么。不能把每一句“可能这样实现”都改写成已被厂商确认的事实。

接下来把问题推进一步：如果 CPU 提前执行 `*r0` 时，`r0` 恰好是无效指针，该怎么办？普通指针有效时，处理器可以先读取数据；但坏指针所导致的异常不能像一个普通计算结果那样不加判断就暴露出来。否则预测错误也会让本来正确的程序崩溃。

<section class="lecture-slide rag-ppt" id="s1245" aria-labelledby="s1245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1245-original" title="指读纸稿 20:45 · 如果这个地址一开始就无效呢？"><img src="assets/screen.local/s081-22-s1245.webp" width="1024" height="101" alt="指读纸稿 20:45：笔尖折回第 1 行的 r0。" /></figure>
<div><span>指读纸稿</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1245" title="从 20:45 打开原片（新标签页，原站可能有声音）" aria-label="从 20:45 打开原片（新标签页，原站可能有声音）"><time>20:45</time></a></div></header>
<div>
<h4 id="s1245-title">如果这个地址一开始就无效呢？</h4>
<p>笔尖折回第 1 行的 <code>r0</code>。这次把条件设为假来读：即使地址无效，正确路径也只要求把结果设成零。若提前报告异常，处理器自己猜错就会使正确程序失败。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　异常为什么也必须等到正确时刻

假如 `r0` 非法，但 `valid` 最后是零，那么解引用发生在一条本来不该走的路径上。CPU 必须抛弃它，不能对程序报告这个 page fault。只有 `valid=1`、这条读取确实属于正确执行路径时，才应报告异常。

<section class="lecture-slide rag-ppt" id="s1275" aria-labelledby="s1275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1275-original" title="指读纸稿 21:15 · 第 4 行的异常要不要报告"><img src="assets/screen.local/s081-22-s1275.webp" width="988" height="156" alt="指读纸稿 21:15：笔尖沿着 if 下方的读取移动。" /></figure>
<div><span>指读纸稿</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1275" title="从 21:15 打开原片（新标签页，原站可能有声音）" aria-label="从 21:15 打开原片（新标签页，原站可能有声音）"><time>21:15</time></a></div></header>
<div>
<h4 id="s1275-title">第 4 行的异常要不要报告</h4>
<p>笔尖沿着 <code>if</code> 下方的读取移动。此处不是在判断坏地址能不能变成好地址，而是在判断这一次读取最终是否属于程序真正走过的路径。</p>
</div>
</div>
</div>
</section>

这就引出了 retirement，即指令退休／提交。课堂的关键规则是：一条指令不仅要执行完，而且所有更早的指令也必须已经退休，它才可能正式提交。这样才能知道前面的分支没有把它排除，也没有更早的异常使后续执行失效。

因此，执行单元已经尝试了一次内存访问，与操作系统真正收到异常之间，可能隔着相当长的时间。前面的 `valid` 读取还没结束，后面的非法访问就不能先改变程序可见的控制流。

<section class="lecture-slide rag-ppt" id="s1425" aria-labelledby="s1425-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1425-original" title="课堂板书 23:45 · 第二个红字是 retired"><img src="assets/screen.local/s081-22-s1425.webp" width="1022" height="553" alt="课堂板书 23:45：把上面的 speculation 和下面的 retired 分开读。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1425" title="从 23:45 打开原片（新标签页，原站可能有声音）" aria-label="从 23:45 打开原片（新标签页，原站可能有声音）"><time>23:45</time></a></div></header>
<div>
<h4 id="s1425-title">第二个红字是 retired</h4>
<p>把上面的 <code>speculation</code> 和下面的 <code>retired</code> 分开读。某项工作可以提前完成，却还没有资格改变正式状态；更早的分支或异常仍可能让它作废。</p>
</div>
</div>
</div>
</section>

这不是为了让攻击有机可乘而额外发明的机制，而是为了让推测执行仍遵守程序语义。安全问题出现在另一个层面：**在异常正式报告以前，处理器是否已经把不该给出的值传给了后续计算，以及这些计算留下了什么。**

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　数据暂时流入寄存器，为什么仍可能危险

Robert 把“非法地址”进一步拆成两种：没有任何页表映射，以及有映射但当前用户没有权限。对于第一种，他明确没有给出完整内部行为解释；对第二种，受影响 Intel 处理器表现出关键现象：即便用户权限不允许，数据仍可能暂时流入内部寄存器，并被后续指令使用。

在教学例子里，`*r0` 暂时进入 `r2`，随后加一产生 `r3`。等到这条 load 要退休时，CPU 报告权限异常，撤销相关寄存器结果。从最终寄存器状态看，用户并没有成功读到秘密。

<section class="lecture-slide rag-ppt" id="s1515" aria-labelledby="s1515-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1515-original" title="指读纸稿 25:15 · 相邻两行里有一条真正的数据依赖"><img src="assets/screen.local/s081-22-s1515.webp" width="988" height="156" alt="指读纸稿 25:15：看第 4、5 行。" /></figure>
<div><span>指读纸稿</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1515" title="从 25:15 打开原片（新标签页，原站可能有声音）" aria-label="从 25:15 打开原片（新标签页，原站可能有声音）"><time>25:15</time></a></div></header>
<div>
<h4 id="s1515-title">相邻两行里有一条真正的数据依赖</h4>
<p>看第 4、5 行。后一行的加法需要前一行的结果，乱序执行也不能忽略这条依赖。能否让后续运算过早接触不允许使用的值，正是学生接下来要确认的问题。</p>
</div>
</div>
</div>
</section>

因此有两种不同的“先做再决定”：一是猜分支该往哪里走；二是在更早的操作还没有正式完成、异常结果尚未对程序生效时，继续执行后面的指令。Meltdown 真正需要的是后者所产生的暂态窗口，不一定需要一个写在攻击代码里的 `if`。

**学生追问：是不是先把 `r0` 指向的内容放进 `r2`，以后才处理权限问题？** Robert 确认课堂要表达的正是这种可观察效果：后续计算短暂接触到了数据，最终异常又把架构状态恢复回非法读取之前。

> 编者校订：不能由“异常在退休时交付”推出“权限位一定直到退休才开始检查”。论文 §5.1 描述地址转换与权限检查可并行发生；漏洞的核心是检查失败仍未及时阻断秘密向暂态依赖指令传播。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　能否更早阻止不合法的数据传播

对前一个问题，Robert 补充：最终出现异常时，错误路径的寄存器修改已经撤销，异常处理看到的仍是符合指令语义的状态。

**另一位学生问：既然权限信息可以读到，为什么不在推测 load 时就拦住？** 讲者分两层回答。第一，受影响的 Intel 芯片实际没有以这种方式阻断数据，所以攻击才能成功。第二，从设计上说，这样做是可行的：即便异常仍要等到正确的时刻报告，也不必先把秘密交给后续暂态计算。

他用 AMD 作对照。同样支持大体相同的 x86 指令集，不代表内部实现相同；论文没有在所测 AMD 处理器上复现这一 Meltdown。一个广为接受的解释是，它们不会在这种无权限访问中把真实数据提供给暂态依赖指令。讲者认为当时较新的 Intel 处理器也在采取类似办法。

这段回答的重要性不是记住某个品牌永远安全，而是理解：**同样的指令集语义，可以由安全性质不同的微架构实现。** Robert 随后再次提醒，厂商公开的信息有限，关于检查究竟安排在哪一级、性能影响多大，课堂里包含推测。

<section class="lecture-slide rag-ppt" id="s1785" aria-labelledby="s1785-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1785-original" title="答疑 · 纸稿 29:45 · 阻止数据传播不必改变这八行的正常含义"><img src="assets/screen.local/s081-22-s1785.webp" width="988" height="156" alt="答疑 · 纸稿 29:45：红笔再次指向读取。" /></figure>
<div><span>答疑 · 纸稿</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1785" title="从 29:45 打开原片（新标签页，原站可能有声音）" aria-label="从 29:45 打开原片（新标签页，原站可能有声音）"><time>29:45</time></a></div></header>
<div>
<h4 id="s1785-title">阻止数据传播不必改变这八行的正常含义</h4>
<p>红笔再次指向读取。可以让程序仍在正确时刻收到异常，同时不把无权使用的真实值交给下一条运算。这是对实现的要求，不是在源码里再添一条分支。</p>
</div>
</div>
</div>
</section>

## 时间为什么也算观察结果

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　架构正确不等于所有可观察行为都安全

讲者给两个词下定义。Architectural 指手册承诺给程序的行为，例如加法使用哪些寄存器、无权限访问会产生什么异常；microarchitectural 指内部怎样实现这些承诺，例如缓存、推测执行和暂时寄存器。

优化的原始目标是透明：内部可以做非常复杂的事情，但程序计算出来的结果，应该与一台按指令顺序直接执行的简单机器一致。非法读取最终触发异常，并撤销不应存在的寄存器值，乍看已经实现这种透明性。

<section class="lecture-slide rag-ppt" id="s1918" aria-labelledby="s1918-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1918-original" title="课堂板书 31:58 · 把四行红字分成两对"><img src="assets/screen.local/s081-22-s1918.webp" width="938" height="866" alt="课堂板书 31:58：上两行区分工作什么时候开始、什么时候成为正式结果。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1918" title="从 31:58 打开原片（新标签页，原站可能有声音）" aria-label="从 31:58 打开原片（新标签页，原站可能有声音）"><time>31:58</time></a></div></header>
<div>
<h4 id="s1918-title">把四行红字分成两对</h4>
<p>上两行区分工作什么时候开始、什么时候成为正式结果。下两行区分对程序作出的承诺和芯片内部兑现承诺的方法。课堂绘制的影子寄存器属于后一层的解释。</p>
</div>
</div>
</div>
</section>

Meltdown 恰好利用了这个“乍看”。架构层面不允许用户获得的值，曾经影响过微架构状态；如果这些状态还有别的观察方法，最终撤销寄存器就不够了。换句话说，安全边界不能只检查最后留在通用寄存器中的数。

讲者接着转向第二块背景——缓存。缓存本来也被当作不会改变程序含义的优化，但它显著改变指令耗时。接下来的推导会把这种耗时差别变成读取隐藏状态的工具。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　核心、L1、TLB 和更远的存储层

Robert 画出一幅简化缓存图。最上面是 core：解释指令、保存寄存器、执行加法和除法等操作的部分；load／store 则与内存系统交互。

<section class="lecture-slide rag-ppt" id="s2025" aria-labelledby="s2025-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2025-original" title="课堂板书 33:45 · 新的图从核心开始"><img src="assets/screen.local/s081-22-s2025.webp" width="678" height="399" alt="课堂板书 33:45：CACHES 下面先圈出 CORE，把执行指令的一侧与向它供应数据的一侧分开。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2025" title="从 33:45 打开原片（新标签页，原站可能有声音）" aria-label="从 33:45 打开原片（新标签页，原站可能有声音）"><time>33:45</time></a></div></header>
<div>
<h4 id="s2025-title">新的图从核心开始</h4>
<p><code>CACHES</code> 下面先圈出 <code>CORE</code>，把执行指令的一侧与向它供应数据的一侧分开。后面不断增加的栏目都在回答：核心等待一次访问时，什么信息可以更早得到？</p>
</div>
</div>
</div>
</section>

靠近核心的是小而快的 L1 数据缓存。他以几十 KB、每行大约 64 字节说明数量级。板书把 L1 画成含虚拟地址、数据、权限的信息表，并用“可能包含从页表复制的权限”解释为什么缓存命中仍须受访问控制约束。命中时几周期就能得到数据。

<section class="lecture-slide rag-ppt" id="s2115" aria-labelledby="s2115-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2115-original" title="课堂板书 35:15 · 一级缓存旁为什么还有一列权限"><img src="assets/screen.local/s081-22-s2115.webp" width="1154" height="579" alt="课堂板书 35:15：从左到右是 va、data、perms。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2115" title="从 35:15 打开原片（新标签页，原站可能有声音）" aria-label="从 35:15 打开原片（新标签页，原站可能有声音）"><time>35:15</time></a></div></header>
<div>
<h4 id="s2115-title">一级缓存旁为什么还有一列权限</h4>
<p>从左到右是 <code>va</code>、<code>data</code>、<code>perms</code>。这是把查哪一项、取什么、能否使用并排写成一行的教学画法，不是从具体 CPU 上读出的缓存标签格式。</p>
</div>
</div>
</div>
</section>

若在 L1 找不到，教学图接着经过 TLB：它缓存页表转换，帮助获得物理地址。TLB 本身未命中时，需要进一步读取页表；命中则有了查询更低层缓存和主存所需的物理地址。后面是更大的缓存，再后面才是 RAM。

这幅图的作用是建立“数据越远，等待越长”的直觉，并为缓存中同时存在用户和内核数据作铺垫。它不要求学习者把真实芯片理解为一条严格串行的流水线。

> 编者校订：现代 x86 L1 常用虚拟索引、物理标记，TLB 与 L1 查询可以并行。图中的 `VA | data | perms` 是课堂推演模型，不能据此认定实际 L1 完全按虚拟地址标记，或权限位必定存放在每条缓存行内。课后问答也补充了并行查询。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　缓存中的内核数据与权限检查

<section class="lecture-slide rag-ppt" id="s2160" aria-labelledby="s2160-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2160-original" title="课堂板书 36:00 · 此时图刚画到 TLB"><img src="assets/screen.local/s081-22-s2160.webp" width="1149" height="677" alt="课堂板书 36:00：TLB 出现在 L1 的下面。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）" aria-label="从 36:00 打开原片（新标签页，原站可能有声音）"><time>36:00</time></a></div></header>
<div>
<h4 id="s2160-title">此时图刚画到 TLB</h4>
<p><code>TLB</code> 出现在 <code>L1</code> 的下面。缓存翻译结果和缓存用户数据是两件事；这里的上下位置不能推出两次查询必须严格先后发生。</p>
</div>
</div>
</div>
</section>

L1 未命中但更低层命中，会比 L1 慢；一直到 RAM 才找到数据，则慢得多。返回的数据会进入缓存，供后续访问使用。课堂给出的量级是：L1 几周期，L2 十几到几十周期，主存几百周期；2 GHz 时一个周期约半纳秒。这些是帮助理解的示例，不是论文所有机器共享的测量值。

<section class="lecture-slide rag-ppt" id="s2205" aria-labelledby="s2205-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2205-original" title="课堂板书 36:45 · 画到 RAM，再沿原路看回来"><img src="assets/screen.local/s081-22-s2205.webp" width="1141" height="979" alt="课堂板书 36:45：下面的 L2 一行用 pa 表示物理地址，底下是 RAM。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2205" title="从 36:45 打开原片（新标签页，原站可能有声音）" aria-label="从 36:45 打开原片（新标签页，原站可能有声音）"><time>36:45</time></a></div></header>
<div>
<h4 id="s2205-title">画到 RAM，再沿原路看回来</h4>
<p>下面的 <code>L2</code> 一行用 <code>pa</code> 表示物理地址，底下是 <code>RAM</code>。读延迟时从核心向外看，读数据返回时从下往上看。课堂省掉了某些机器还有的中间层。</p>
</div>
</div>
</div>
</section>

缓存会同时保留不同来源的数据。例如系统调用执行过内核代码后，即使已经回到用户态，一些内核数据仍可能留在 CPU 缓存里。保持这些热数据，是重复系统调用能够更快的原因之一。

那么用户态能不能直接把缓存中的内核数据读走？正常情况下不行：缓存加速的是访问，不能取消权限规则。对应映射不允许用户访问，最终仍应产生 page fault。攻击所依赖的是受影响硬件在暂态阶段没有完全遵守这个数据传播边界。

课堂也讨论了虚拟地址随页表切换而改变含义的问题，并以清缓存说明如何避免误用旧条目。但这里应沿用上一节的限定：真实系统可用物理标记、地址空间标识等方法管理缓存；“切页表必清 L1”不是对所有现代 CPU 都成立的结论。

<section class="lecture-slide rag-ppt" id="s2325" aria-labelledby="s2325-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2325-original" title="指读板书 38:45 · 同一串虚拟地址还能认作同一份数据吗？"><img src="assets/screen.local/s081-22-s2325.webp" width="1102" height="549" alt="指读板书 38:45：笔尖指出 va。" /></figure>
<div><span>指读板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2325" title="从 38:45 打开原片（新标签页，原站可能有声音）" aria-label="从 38:45 打开原片（新标签页，原站可能有声音）"><time>38:45</time></a></div></header>
<div>
<h4 id="s2325-title">同一串虚拟地址还能认作同一份数据吗？</h4>
<p>笔尖指出 <code>va</code>。切换地址空间后，同一个虚拟地址可能翻译到不同物理页；反过来也可能有两个虚拟地址指向同一物理页。于是要分清如何辨认数据，和怎样作废旧翻译。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　时间让微架构不再透明

Robert 指出，性能优化不可能在所有意义上透明，因为它的目的本来就是改变时间。如果有缓存和没有缓存完全无法区分，那它就没有带来速度收益。类似地，只要计时够精细，一次 load 很快返回，便暗示数据很可能已缓存；等待很久则暗示它要从更远处取得。

因此，微架构虽然不属于普通指令的结果语义，却能通过时间间接观察。几纳秒与几十、上百纳秒的差别已经很大，不必直接打开 CPU 查看缓存内部位。

这也解释了为什么微架构并不是真正无人关心的秘密：编译器作者、优化关键路径的程序员一直在研究它。厂商会发布优化指南，公开一些有用信息，但通常不足以让读者完全重建芯片内部逻辑。公开接口、间接可测行为与未公开实现，构成了一个复杂的中间地带。

下一步不是立刻窃取秘密，而是先解决更小的问题：给定一个自己有权访问的地址，能不能判断某段代码刚才是否访问过它？这正是 Flush+Reload 在课堂里的用途。

## 课堂纸稿、时间差与一处现场勘误

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　Flush+Reload 先建立一个已知的起点

Robert 换上白板，先问一个不涉及内核权限的问题：一个普通函数 `f()` 是否碰过一份我们本来就能访问的数据？他把这份数据的地址叫作 `X`。这比问“函数内部具体干了什么”窄得多。

<section class="lecture-slide rag-ppt" id="s2570" aria-labelledby="s2570-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2570-original" title="课堂板书 42:50 · 白板换题：时间差究竟说明了什么"><img src="assets/screen.local/s081-22-s2570.webp" width="920" height="224" alt="课堂板书 42:50：写下的 Flush + Reload 是文中讨论的一种缓存观察方法。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2570" title="从 42:50 打开原片（新标签页，原站可能有声音）" aria-label="从 42:50 打开原片（新标签页，原站可能有声音）"><time>42:50</time></a></div></header>
<div>
<h4 id="s2570-title">白板换题：时间差究竟说明了什么</h4>
<p>写下的 <code>Flush + Reload</code> 是文中讨论的一种缓存观察方法。它先把问题缩小到一份合法数据有没有留下可辨的访问痕迹；光凭这一层还不能推出发生了越权。</p>
</div>
</div>
</div>
</section>

课堂把这类观察称为 Flush+Reload。解释一段耗时变化时，需要把原来就处于缓存中的数据，和这段计算留下的效果区分开。否则同一份数据早就离核心很近，即使 `f()` 什么也没做，观察者也可能把以前的状态错算在它头上。

这里有两层不同的共享。两个进程都能合法看到同一份内存，是一种共享；它们在机器内部利用相同的资源，又是另一种共享。既不能假定一方能直接读取另一方的私有页，也不能因为不能直接读取，就断言它们一定没有相互影响。

于是问题变成：不用打开处理器机箱查看内部的缓存表，外面有没有什么量会跟着变化？

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　Reload 用访问时间读取痕迹

讲者把注意力从返回的数值移到等待时间。读出的数据可以完全相同，第一次从远处取得和已经留在近处的耗时却不一样。这里讨论的是一段相对时间，不是某个寄存器中可直接看见的“缓存命中”标志。

图里的两个字母是两个时刻。它们的差才是一个时间间隔；差值较小与数据离核心较近相容，但还要考虑别的活动、测量本身和处理器内部的重排。一次快或慢不是对内部原因的唯一证明。

<section class="lecture-slide rag-ppt" id="s2835" aria-labelledby="s2835-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2835-original" title="课堂板书 47:15 · 划线的是差值，不是读取所得的内容"><img src="assets/screen.local/s081-22-s2835.webp" width="491" height="230" alt="课堂板书 47:15：纸上保留下来的是一个时间间隔。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2835" title="从 47:15 打开原片（新标签页，原站可能有声音）" aria-label="从 47:15 打开原片（新标签页，原站可能有声音）"><time>47:15</time></a></div></header>
<div>
<h4 id="s2835-title">划线的是差值，不是读取所得的内容</h4>
<p>纸上保留下来的是一个时间间隔。访问返回的数值即便一样，耗时也可能不同；相反，时间差又会受干扰，不能把一个数当作芯片内部状态的完整读数。</p>
</div>
</div>
</div>
</section>

到这一步仍没有证明用户能读内核。例子只涉及已经允许访问的数据，回答的是另一段计算的效果能否在返回以后留下。若要提出更强的越权主张，论证中必须另外给出受保护数据确实参与了暂态活动的证据。

> 编者校订：课堂借 x86 时间戳说明“能观察时间”这件事。时间戳计数与动态频率下的实际核心周期数不能不加条件地画等号。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　为什么相隔一页，为什么先放慢指令

讲者翻回纸稿。纸上特意把同一页内的地址和不同页中的地址分开写，是要提醒大家：比较两个观察对象时，不能假设它们的缓存状态一定独立。相邻数据可能一同被带入，一页也不等于一条缓存行。

再看纸上相邻几行旁边的英文。老师刻意标出哪些工作是在结果尚未确定时做的。提前发生和最终生效之间的距离受许多因素影响，无法从这张纸读出一个固定的周期数。

<section class="lecture-slide rag-ppt" id="s3045" aria-labelledby="s3045-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3045-original" title="纸稿边注 50:45 · 右栏的三次注记是对指令状态的判断"><img src="assets/screen.local/s081-22-s3045.webp" width="280" height="98" alt="纸稿边注 50:45：只看页边并排的 speculated：这些行是在讲暂态活动。" /></figure>
<div><span>纸稿边注</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3045" title="从 50:45 打开原片（新标签页，原站可能有声音）" aria-label="从 50:45 打开原片（新标签页，原站可能有声音）"><time>50:45</time></a></div></header>
<div>
<h4 id="s3045-title">右栏的三次注记是对指令状态的判断</h4>
<p>只看页边并排的 <code>speculated</code>：这些行是在讲暂态活动。注释本身并不证明某个型号的每一级流水线都按讲者的设想实现。</p>
</div>
</div>
</div>
</section>

关于例子中较慢的指令，Robert 明确说它不是每个实现都必需的条件。它让“先做了工作”和“稍后才承认结果”在教学上容易分开。性能差异不能让本来不合法的访问变成合法。

这一轮讨论的作用，是把两个看似独立的结论接起来：机器可能取消一部分已经做过的工作，做过的工作又可能改变以后的耗时。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　秘密不留在寄存器，却留在缓存选择中

再从功能正确性的角度读这页：异常交付以后，寄存器里并没有多出一个本不该有的合法结果。如果只看这份现场，最初的隔离检查似乎已经结束了。

可是假如内部曾作过不应有的数据传播，后面的时间观察就还需要单独解释。讲者说明，即使控制流已经转到异常处理一侧，也不能由此推出所有共享状态都回到了原样。纸稿最下面一行写着对观察结果的判断，末尾印了一个 `1`。

<section class="lecture-slide rag-ppt" id="s3225" aria-labelledby="s3225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3225-original" title="课堂勘误 · 改前 53:45 · 先把印刷版的结论记下来"><img src="assets/screen.local/s081-22-s3225.webp" width="547" height="78" alt="课堂勘误 · 改前 53:45：第 24 行末尾印着 1。" /></figure>
<div><span>课堂勘误 · 改前</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3225" title="从 53:45 打开原片（新标签页，原站可能有声音）" aria-label="从 53:45 打开原片（新标签页，原站可能有声音）"><time>53:45</time></a></div></header>
<div>
<h4 id="s3225-title">先把印刷版的结论记下来</h4>
<p>第 24 行末尾印着 <code>1</code>。这里的 <code>probably</code> 也很重要：即使先不管下一刻要改的标号，讲者写的仍是对观测的解释，不是没有误差的硬件输出。</p>
</div>
</div>
</div>
</section>

**约 53:47，学生指出这里的对应关系是不是反了？** 他重新检查了哪一段间隔更短，认为按例子原先的标号应该得到另一个结论。不要只记纸上的排字；这个问题在下一段得到确认。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　现场纠错，以及为什么不需要那个 if

**Robert 确认学生说得对：本例最后应当写成 0。** 他低头看了看纸稿，划去印错的数字，在旁边改写并感谢学生指出问题。这里修正的是结果的解释，不是重新运行一次实验。

<section class="lecture-slide rag-ppt" id="s3260" aria-labelledby="s3260-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3260-original" title="课堂勘误 · 改后 54:20 · 提问之后，纸上多了一个红色的 0"><img src="assets/screen.local/s081-22-s3260.webp" width="547" height="78" alt="课堂勘误 · 改后 54:20：对照上一张，印刷的 1 被划过，右边补写了 0。" /></figure>
<div><span>课堂勘误 · 改后</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3260" title="从 54:20 打开原片（新标签页，原站可能有声音）" aria-label="从 54:20 打开原片（新标签页，原站可能有声音）"><time>54:20</time></a></div></header>
<div>
<h4 id="s3260-title">提问之后，纸上多了一个红色的 0</h4>
<p>对照上一张，印刷的 <code>1</code> 被划过，右边补写了 <code>0</code>。老师改的是对这次观察的解释，不是重新测出了一组数值。若只按课前提纲读，会把这个结论读反。</p>
</div>
</div>
</div>
</section>

一个重要的限定是，这段讨论假设观察差异足够清楚。若结果含混，就不能因为纸上只列了两种判断而强迫每一次观测都得出确定答案。

**学生又问：前面解释推测执行的代码有 `if`，现在为什么没有？** Robert 澄清，前面的普通条件分支是为了说明合法程序为什么需要推测执行。指令尚未退休、异常还未正式交付时，也可能存在暂态工作；二者不需要同一段显式条件语句。

**另一位学生问：为什么只讨论一位，能一次讨论整个 64 位寄存器吗？** 讲者用可能性数目作答：一位只有两种可能，一个字节有 256 种，64 位有 $2^{64}$ 种。要求每个值都能单独辨认时，资源需求会迅速变得不现实。

> 字幕在约 55:51–56:02 有一段空隙。不能据此判断现场是否无声，也不替提问者补写原话。

## 实验能证明什么，不能外推到哪里

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　读得更多不一定更快；攻击程序在哪里运行

继续上一问，Robert 区分了一次表示多少信息和单位时间可以可靠辨认多少信息。扩大一次讨论的取值范围，也会扩大分辨这些值所需的工作。只算第一次内部活动耗去的时间，会漏掉后续辨认和处理不确定结果的代价。

**学生问：这样的程序在什么地方运行？是不是要放进一个有特殊权限的环境？** 讲者回到分时系统的例子。论文讨论的主体是本机普通用户，而不是已经能直接读内核的超级用户。若先假定它拥有内核权限，论文的核心问题反而消失了。

内核负责多个进程的 I/O，内核管理的数据因而可能关系到不止一个用户。不同虚拟地址也可能是同一物理页的不同入口。这说明了为什么后果会超出单个进程，但不是说用户程序获得了一条可以任意访问物理地址的指令。

接下来要问的是，换成云服务和浏览器以后，这些前提里究竟保留了哪些。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　云、浏览器，以及失败的内存转储

课堂把场景扩展到云服务：多个客户共享硬件时，是否能互相观察，取决于虚拟机监控器或容器如何组织隔离。Robert 使用“可能”“取决于细节”的表述，并没有说所有虚拟化模式都能被同一种 Meltdown 直接跨越。

另一个可能入口是浏览器。网页、插件或 JavaScript 会把不完全可信的代码带到用户机器上，浏览器再执行它们。**学生问：有人通过 JavaScript 或 WebAssembly 真正展示过这种攻击吗？** 讲者明确回答自己不知道，尤其不确定具体细节是否成立。他提到精确计时可能是 JavaScript 方案的困难，WebAssembly 更接近底层，但没有把猜测说成已有演示。

随后转向论文最后一页的转储输出。研究人员确实从自己的测试机器读取出了数据，但输出里也有大量 `XX`。这些标记表示没有成功恢复相应字节，并不是原始秘密就包含字母 X。课堂开始用这些“洞”说明，机制能够成立，不等于每次读取都稳定成功。

<section class="lecture-slide rag-ppt" id="s3770" aria-labelledby="s3770-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3770-original" title="课堂翻阅论文 62:50 · 老师拿出的不是现场终端，而是论文最后一页"><img src="assets/screen.local/s081-22-s3770.webp" width="861" height="309" alt="课堂翻阅论文 62:50：纸上方左右并列两份列表。" /></figure>
<div><span>课堂翻阅论文</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3770" title="从 62:50 打开原片（新标签页，原站可能有声音）" aria-label="从 62:50 打开原片（新标签页，原站可能有声音）"><time>62:50</time></a></div></header>
<div>
<h4 id="s3770-title">老师拿出的不是现场终端，而是论文最后一页</h4>
<p>纸上方左右并列两份列表。左边每一行都留有空缺，右表涉及敏感示例，遮去数据区。讲者在解释作者已经发表的结果，并没有在课堂又运行一次程序。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　低速、重试和未完全解释的成功条件

Robert 指出，论文讨论过只有每秒约十字节的情形。如此低的有效速率说明，攻击需要很多次尝试，才偶尔得到可辨别的缓存信号；附录中连续的 `XX` 则显示，某些字节即使重试也未在那次转储里恢复出来。

<section class="lecture-slide rag-ppt" id="s3810" aria-labelledby="s3810-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3810-original" title="论文现场批注 63:30 · 左表新划的红线穿过一段缺测区域"><img src="assets/screen.local/s081-22-s3810.webp" width="409" height="244" alt="论文现场批注 63:30：列表中的 XX 是没有得到可辨结果的位置，不是十六进制的零，也不表示原文里有两个字母 X。" /></figure>
<div><span>论文现场批注</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3810" title="从 63:30 打开原片（新标签页，原站可能有声音）" aria-label="从 63:30 打开原片（新标签页，原站可能有声音）"><time>63:30</time></a></div></header>
<div>
<h4 id="s3810-title">左表新划的红线穿过一段缺测区域</h4>
<p>列表中的 <code>XX</code> 是没有得到可辨结果的位置，不是十六进制的零，也不表示原文里有两个字母 X。转储能读出片段与整段都正确，是强弱不同的结论。</p>
</div>
</div>
</div>
</section>

一个容易想到的解释是，目标内核数据已经位于 L1 时更容易成功，因为距离核心近；不在 L1 时需要更多访存工作，可能赶不上异常取消前的窗口。但讲者马上限定：不能简单归纳成“不在 L1 就永远不行”。论文报告重试后仍可能成功，说明还有更复杂的时序竞争。

他建议阅读论文附录，尤其注意作者究竟在什么环境中取得了哪些结果。附录研究的是作者自己控制的机器，不是已知恶意攻击事件的记录。

最后进入修复。Meltdown 与 Spectre 在相近时间公开，引发强烈反应，是因为它们触及了长期依赖的隔离基础。即使操作系统软件没有常见内存错误，硬件优化仍可能让秘密跨出边界。

> 编者校订：共享论文 §6.1.6 明确用跨物理核实验说明目标无需位于攻击者 L1；§6.2 对未缓存数据写的是多数系统 **低于 10 B/s**，还有特定优化后的 3.2 KB/s。课堂的“约十字节”和 L1 猜测不能替代这些带条件的实测结果。

## 拆页表与硬件修复各自解决什么

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　KAISER／KPTI：把映射本身拿走

短期软件修复的想法直接对应攻击前提：不要让完整内核映射出现在用户态所用页表里。论文称为 KAISER，Linux 后来的名称是 KPTI。课堂用 xv6 的进入过程类比：用户态运行时使用用户页表，系统调用经过少量过渡代码后，切换到包含内核映射的页表。

这样，原先那个内核虚拟地址不再只是“能翻译但不准访问”，而是在当前用户页表中根本没有目标映射。CPU 没有相应转换，就不能沿原来的路径获得秘密数据。这个防御不需要把所有缓存都关掉，而是撤掉攻击依赖的一条寻址关系。

代价是进入和离开内核都要处理页表切换。若地址转换缓存不能保留，后续还要重新填充 TLB，系统调用就可能变慢。课堂再次使用了较粗的 L1 描述；准确理解仍应是具体缓存组织决定代价，不能把数据缓存必然整体失效当作 KPTI 的定义。

讲者接着提到 PCID 一类机制，可以让不同地址空间的转换带上标识，减轻切换时的冲刷成本。它不能让切换完全免费，但能避免把所有有用转换都丢掉。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　软件代价与硬件修复的设计取舍

Robert 回顾当时对软件补丁性能的担忧：人们一开始怕拆分页表会太慢，而实际影响与工作负载有关。课堂以约 5% 说明一些常见负载的估计值，并提醒大量应用并不是一直进入、退出内核。这里没有课堂实测，也不能把它当成论文给所有机器测出的固定损失。

硬件修复则是更早阻止不允许的数据交给暂态指令。即使最终异常交付仍要保持精确顺序，也可以让无权限 load 无法把真实秘密供给依赖操作。讲者认为 AMD 原有实现和当时较新的 Intel 改动体现了这一方向，但保持了实现细节不完全公开的限定。

<section class="lecture-slide rag-ppt" id="s4245" aria-labelledby="s4245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4245-original" title="防御讨论 70:45 · 这一次在权限栏画了双下划线"><img src="assets/screen.local/s081-22-s4245.webp" width="1096" height="391" alt="防御讨论 70:45：白板又换回先前的缓存图，perms 被强调，笔停在 data 上。" /></figure>
<div><span>防御讨论</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4245" title="从 70:45 打开原片（新标签页，原站可能有声音）" aria-label="从 70:45 打开原片（新标签页，原站可能有声音）"><time>70:45</time></a></div></header>
<div>
<h4 id="s4245-title">这一次在权限栏画了双下划线</h4>
<p>白板又换回先前的缓存图，<code>perms</code> 被强调，笔停在 <code>data</code> 上。关键问题从“是否最终抛错”移到“在结果交出去以前，有没有阻止不允许的数据传播”。</p>
</div>
</div>
</div>
</section>

**学生问：如果多做这个检查似乎不难，Intel 当初为什么不做？** Robert 只能猜测：设计者可能认为寄存器最终会回滚，用户看不到秘密，提前阻断就没有架构层面的额外收益；而 L1 到核心的数据通路又极其关键，多几级逻辑也可能影响时钟或延迟。

<section class="lecture-slide rag-ppt" id="s4275" aria-labelledby="s4275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4275-original" title="防御讨论 71:15 · 从数据一栏指回 CORE 的箭头"><img src="assets/screen.local/s081-22-s4275.webp" width="1141" height="983" alt="防御讨论 71:15：顺着弯箭头回到核心，可看出为什么学生的问题会涉及性能：这里处于高频读取的关键路径。" /></figure>
<div><span>防御讨论</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4275" title="从 71:15 打开原片（新标签页，原站可能有声音）" aria-label="从 71:15 打开原片（新标签页，原站可能有声音）"><time>71:15</time></a></div></header>
<div>
<h4 id="s4275-title">从数据一栏指回 CORE 的箭头</h4>
<p>顺着弯箭头回到核心，可看出为什么学生的问题会涉及性能：这里处于高频读取的关键路径。图只标出需要约束的关系，没有给某款处理器标流水级或具体门延时。</p>
</div>
</div>
</div>
</section>

他不是在报告厂商内部决策，而是在解释这种错误判断如何发生：如果只把最终寄存器结果当作观察范围，内部暂态传播就显得无害；一旦把缓存时间纳入观察，结论就不同了。

<section class="lecture-slide rag-ppt" id="s4305" aria-labelledby="s4305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4305-original" title="答疑 · 板书 71:45 · 笔换成手指，解释仍是设计推测"><img src="assets/screen.local/s081-22-s4305.webp" width="1369" height="392" alt="答疑 · 板书 71:45：手指点着核心，右侧是已加双线的权限栏。" /></figure>
<div><span>答疑 · 板书</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4305" title="从 71:45 打开原片（新标签页，原站可能有声音）" aria-label="从 71:45 打开原片（新标签页，原站可能有声音）"><time>71:45</time></a></div></header>
<div>
<h4 id="s4305-title">笔换成手指，解释仍是设计推测</h4>
<p>手指点着核心，右侧是已加双线的权限栏。可以从公开的行为提出设计要求，却不能倒过来把这张示意图当成厂商当年为什么这样决策的证据。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　硬件修好后是否还拆页表，漏洞又是怎样找到的

前一个回答还有一个细节：即便提前阻断秘密，退休阶段的异常处理机制仍然必需。提前阻断不是把所有后面的精确异常逻辑删掉，因此在旧的思维框架里，它可能被当成一份额外工作。

**学生问：有了硬件修复，内核会撤回 KAISER 以恢复性能吗？** Robert 表示不少系统可以选择开关，但自己不完全掌握当时 Intel 修复与内核策略的具体状况。另一位课堂参与者补充，Linux 会根据处理器报告的能力调整缓解措施，也可以查看相关状态；他同样说明近期没有重新检查，不能把这段讨论写成现场验证结果。字幕没有可靠给出所说命令名称。

**学生继续问：研究者原本想做什么，怎么发现这类问题？** 课堂回答，这是安全研究的一部分。一些研究团队此前就长期研究如何绕过地址随机化，另一些如 Project Zero 的工作则可能来自不同方向。许多微架构侧信道问题已经研究了多年，并不是突然从零发现一个孤立技巧。

这一窗口中的问题都指向同一件事：攻击与防御不是静止的产品标签，而是研究、处理器实现和操作系统策略之间持续变化的关系。

## 共享机器上还有哪些观察面

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　还会不会有下一个 Meltdown

**学生问：微架构优化这么多，是不是很可能还有类似漏洞？** Robert 的回答并不乐观，也没有给一个可量化概率。几十年来，CPU 厂商不断加入提高性能的巧妙机制；现在安全研究意识到了新的观察方式，就需要重新检查这些积累下来的设计。

课堂参与者补充，录课前两年的安全会议里，经常能看到利用推测执行性质的新攻击。这说明 Meltdown 并非讨论的终点。

更大的问题是：究竟只要逐个修好若干实现错误，最后就能恢复原来的安全直觉；还是我们对“共享同一机器但互相隔离”的总体信任需要重新思考？云计算把不同客户放到同一硬件上，浏览器把远程代码带进本地执行，都依赖隔离足够可靠。

Robert 并没有宣布隔离完全不可行。他认为它大概仍能做好，但这些攻击削弱了那种“权限位设置正确就不必再考虑底层”的简单故事。后面的问题会进一步把视野扩展到缓存以外的共享资源。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　安全代价不只发生在 CPU 内部

**学生问：能不能把处理器做得更直白，少用复杂微架构，同时保留高性能？** 讲者把具体漏洞与广泛问题分开。Meltdown 这种禁止数据过早传播的修复，可能不需要明显损失性能；但其他侧信道并不都这么容易消除。

在共享服务器上，即使完全不讨论推测执行，磁盘、网络、内存带宽也在共享。一个租户的访问影响另一个租户的等待时间，后者就可能通过干扰推断前者的行为。讲者没有声称每一个设想都已实用，而是提醒，过去不少看似麻烦的攻击后来确实变得可行。

密码学长期面对类似问题：加密程序使用秘密决定访问模式时，缓存时间可能泄露密钥信息。这样的泄漏不一定来自某个违反功能规范的“硬件 bug”，也可能是资源共享本身带来的可观察差异。

一位学生还提到通过 CPU 电磁辐射与机器学习推断执行活动的研究。课堂把它作为更广的侧信道例子，并未核实特定论文、精度或实验设置。这里的收获是认识观察面很多，而不是把这一提问当成一条已经验证的性能结论。

## 课后白板：分别画出两颗核心

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　威胁模型会变化；课后补充缓存层次

Robert 用“现实可行的攻击”和“理论上可以但代价太高的攻击”之间的边界收束主讲。系统往往不能不计成本地防御每一个物理上可能的观察方式；但秘密价值提高、攻击技术进步、共享环境更普遍，都会移动这条边界。

约 82 分钟，他宣布主讲结束并继续接受问题。**学生问：L1 是每个 CPU 独有的吗，L2 是否共享？** 他说明不同型号结构不同，前面的图是简化。常见组织是每个核心有自己的小型 L1 和更大的 L2，再共享一个 L3；也有让各核心利用其他核心缓存、使总体缓存容量更容易共享的设计。

<section class="lecture-slide rag-ppt" id="s4982" aria-labelledby="s4982-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4982-original" title="课后问答 83:02 · 主讲结束以后，又从一颗核画起"><img src="assets/screen.local/s081-22-s4982.webp" width="753" height="259" alt="课后问答 83:02：上排沿 C 向右是紧邻的一小块 L1 和一块更大的 L2。" /></figure>
<div><span>课后问答</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=4982" title="从 83:02 打开原片（新标签页，原站可能有声音）" aria-label="从 83:02 打开原片（新标签页，原站可能有声音）"><time>83:02</time></a></div></header>
<div>
<h4 id="s4982-title">主讲结束以后，又从一颗核画起</h4>
<p>上排沿 <code>C</code> 向右是紧邻的一小块 <code>L1</code> 和一块更大的 <code>L2</code>。先看这一个核心旁边的部分，再和下图比较：哪些资源离一颗核更近，哪些可能共用？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s5025" aria-labelledby="s5025-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5025-original" title="课后问答 83:45 · 两份较小的缓存与一块 L3"><img src="assets/screen.local/s081-22-s5025.webp" width="1267" height="883" alt="课后问答 83:45：左边上下各有一套近核缓存，右边才是单独画出的大块 L3。" /></figure>
<div><span>课后问答</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=5025" title="从 83:45 打开原片（新标签页，原站可能有声音）" aria-label="从 83:45 打开原片（新标签页，原站可能有声音）"><time>83:45</time></a></div></header>
<div>
<h4 id="s5025-title">两份较小的缓存与一块 L3</h4>
<p>左边上下各有一套近核缓存，右边才是单独画出的大块 <code>L3</code>。前半讲没有画 L3，原因是简化，不是断言机器只有两级缓存。两排之间的箭头也不是所有型号共有的固定布线。</p>
</div>
</div>
</div>
</section>

**学生又问：使用物理地址的缓存有什么好处，是为了处理不同进程吗？** Robert 用别名解释：同一份物理数据可能通过不同虚拟地址访问。若只按虚拟地址辨认，原先以另一个虚拟地址缓存的副本就不容易直接找到；按物理地址辨认则能跨这些不同映射复用数据。

这组问答修正了把一幅课堂图当作所有 CPU 结构的误解。L1、L2、L3 的存在、共享范围、索引与标记方式，都要结合具体实现讨论。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　MMU 不是一个孤立方块；页表也是内存数据

**学生问：MMU 在这些缓存和 TLB 的什么位置？** Robert 回答，不能把它想成只放在某一处、所有请求都串行穿过的单一盒子。地址转换、TLB、缓存查询和权限相关逻辑分布在访存路径上。他补充，实际机器常常同时查询 TLB 与 L1：若 L1 没找到数据，物理地址可能已经准备好了，可以继续后续查询。

<section class="lecture-slide rag-ppt" id="s5055" aria-labelledby="s5055-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5055-original" title="答疑 · 指读 84:15 · 画到哪一层才算经过了 MMU？"><img src="assets/screen.local/s081-22-s5055.webp" width="1246" height="789" alt="答疑 · 指读 84:15：红笔指向上排的 L2。" /></figure>
<div><span>答疑 · 指读</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=5055" title="从 84:15 打开原片（新标签页，原站可能有声音）" aria-label="从 84:15 打开原片（新标签页，原站可能有声音）"><time>84:15</time></a></div></header>
<div>
<h4 id="s5055-title">画到哪一层才算经过了 MMU？</h4>
<p>红笔指向上排的 <code>L2</code>。把前一张图中的翻译问题带回来：下一级要用物理地址，转换工作却可以更早开始，并不需要在这一层单独插一个串行盒子。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s5115" aria-labelledby="s5115-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5115-original" title="课后问答 85:15 · 上排补上了一个小小的 TLB"><img src="assets/screen.local/s081-22-s5115.webp" width="1259" height="923" alt="课后问答 85:15：新增的方框在 L1 上方，箭头落在走向下一级的位置。" /></figure>
<div><span>课后问答</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=5115" title="从 85:15 打开原片（新标签页，原站可能有声音）" aria-label="从 85:15 打开原片（新标签页，原站可能有声音）"><time>85:15</time></a></div></header>
<div>
<h4 id="s5115-title">上排补上了一个小小的 TLB</h4>
<p>新增的方框在 <code>L1</code> 上方，箭头落在走向下一级的位置。把这张图和 36:00 的竖排图合起来看，就不会把书写顺序错当成硬件的强制时间顺序。</p>
</div>
</div>
</div>
</section>

**学生确认：但这些仍然是硬件吧？** 是的，但“硬件”不代表简单。芯片有极多晶体管，利用复杂设计工具和结构化方式实现，其内部行为可以像大型软件系统一样复杂。

**另一个问题：页表项本身会进入普通缓存，还是只存在 TLB 里？** Robert 解释，TLB 未命中后需要读取内存中的页表；从更低层缓存的角度，这也是内存访问，所以页表内容可以被缓存。TLB 保存的是翻译结果，普通数据缓存保存的是页表在内存里的字节，两者不是同一类对象。

<section class="lecture-slide rag-ppt" id="s5175" aria-labelledby="s5175-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5175-original" title="课后问答 86:15 · 页表的字节和已经算好的翻译"><img src="assets/screen.local/s081-22-s5175.webp" width="699" height="440" alt="课后问答 86:15：放大刚补过的左上角：从 TLB 出来的箭头和数据路径会合。" /></figure>
<div><span>课后问答</span><a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=5175" title="从 86:15 打开原片（新标签页，原站可能有声音）" aria-label="从 86:15 打开原片（新标签页，原站可能有声音）"><time>86:15</time></a></div></header>
<div>
<h4 id="s5175-title">页表的字节和已经算好的翻译</h4>
<p>放大刚补过的左上角：从 <code>TLB</code> 出来的箭头和数据路径会合。页表本身也是内存对象，遍历时可以利用普通缓存；这不等于 TLB 直接装下整张页表。</p>
</div>
</div>
</div>
</section>

他对 L1 是否参与这条路径仍使用简化模型表达推测，不应推广为所有实现的定律。窗口末尾，学生转问 Spectre 与 Meltdown 的关系，课堂进入最后一组机制比较。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/WpKVr3p5rjE?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:47　Spectre 的区别与披露问答

Robert 以一种 Spectre 场景作解释：一个程序有权使用自己的数据，但处理器可能沿着错误预测的路径提前处理它们。若由此造成的共享状态差异能被其他程序观察到，程序间的隔离仍然可能出问题。讲者提到预测器和缓存，是为了说明两种不同的共享资源，不是说所有变体都以同一种方式使用它们。

这与课堂的 Meltdown 例子不同：Meltdown 的非法 load 在攻击者自己执行的指令中；这里则是诱导受害者的代码访问秘密。两者都可能利用暂态执行与缓存，但越过安全边界的方式不同。课堂没有完整展开所有 Spectre 变体。

**学生理解为：是不是不用自己知道并读取秘密地址，只要让对方去读？** Robert 确认“不用自己直接执行那个 load”这个区别，同时马上补充：攻击者仍需要很深入地了解受害程序，不是随便训练分支就能无条件让它读取任何秘密。

**最后的问题是漏洞披露：论文公开也会教会攻击者，研究者会先通知厂商吗？** 课堂说明，作者在公开前通知了 CPU 与操作系统厂商，研究领域有相应协调披露流程。参与者补充，这种协调并不总是顺畅，公开时间与各系统更新到位的时间也可能有差异。

讲者提到“不能排除别人更早知道”的可能性，这不是已经发现早期恶意利用的证据。学生又转述自己在百科页面看到 Ubuntu 补丁发布时间的担忧，课堂没有进一步核实该时间线。最后大家道谢，下课；视频结束于 90:47，原始最后一条自动字幕延伸超过片长约 2.12 秒。

## 来源与校订说明

- Robert Morris 主讲，MIT 6.S081 Fall 2020 Lecture 22，课程课表所链视频，David Morejon 频道于 2020-12-02 上传，90:47。英文自动字幕 2,435 条全部阅读，按原片顺序自主改写；没有做全片听音或全画面核对。
- 官方课堂提纲：[l-meltdown.txt](https://pdos.csail.mit.edu/6.S081/2020/lec/l-meltdown.txt)，用于核对 retirement、KAISER／KPTI 等术语。提纲计时结论写反；课堂 53:47–54:14 的学生提问和教师确认已经纠正，本文保留该过程。
- 字幕里的 `colonels`、`risk 5`、`flesh and reload`、`cash`、`default` 等，按上下文分别校为 kernel、RISC-V、Flush+Reload、cache、fault；不可靠的说话人统一写作“课堂参与者”，未猜测 Linux 命令名。
- 画面读法：开头是纸稿，第 14 分钟前后换成合法条件读取示例，约 33 分钟重新画缓存；第 54 分钟的红笔改动与附录上的横线都是现场批注。第 72–82 分钟以同一幅图上的口头问答为主，不把静止画面重复排成新板书。
- 课堂对缓存组织、权限检查位置、AMD／Intel 内部原因、浏览器可行性和约 5% 补丁代价的说法，保留其示意或推测性质。历史结论不作为当前所有处理器、操作系统的安全判断。
- 论文的实际环境、单位、统计口径、未缓存与不可缓存内存、KAISER 残余映射，详见[课程资料](#/c/mit-6.s081-2020/lec/lec22?v=materials)；机制提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec22?v=notes)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 22 讲实录](https://youtu.be/WpKVr3p5rjE)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
- 以体系结构、隔离边界和防御为主线，纸稿中的实验操作只保留论证、观察结果及讨论，不提供越权程序、复现步骤或敏感转储内容。
