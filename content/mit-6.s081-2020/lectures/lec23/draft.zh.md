---
source: MIT 6.S081 Fall 2020 LEC23；原片英文自动字幕 KUwyCGMTeq8，全文 2369 条
video: Robert Morris · Lecture 23 RCU · 88:06
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 30 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 23 讲 · RCU 中文译述

为什么同一条链表，十六个核只读也会慢？Robert Morris 用红笔追踪两个地址：读锁里每个读者都要写的计数，以及写者想释放、读者却还握着的旧节点。

**两套材料分开读。** 带时码的是 2020 年白板和纸面伪代码。当年课表另列的 *2018 slides* 是 Adam Belay 的《Kernel Scalability》，不是本次投影。与课堂直接相关的旧页按议题折叠对照；独立的商品示例、每核引用计数与交换律留到实录结束后，按书面页码阅读。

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

## 从独立的系统调用追到同一条链表

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　多核硬件为什么没有自动带来内核加速

本讲从多核性能问题切入，但只研究其中一个具体情形：**内核中被很多线程共享、读取远多于修改的数据**。Linux 的 read-copy update，简称 RCU，是这个情形下很成功的办法。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 1 页（非本次实拍）</summary><figure class="diagram" id="p01-original" title="2018 课件对照 p.1 · 先分清两门课的讲者和题名"><img src="assets/slides.local/s081-23-p01.webp" width="1800" height="1350" alt="2018 课件对照 p.1：封面是 Adam Belay 的《Kernel Scalability》，来自 2018 年 6.828。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">2018 课件对照 · 第 1 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p01-title">先分清两门课的讲者和题名</h4>
<p>封面是 Adam Belay 的《Kernel Scalability》，来自 2018 年 6.828。2020 年这一讲由 Robert Morris 主讲，聚焦 RCU；有时间链接的白板和纸面代码才是当堂画面。</p>
</div>
</div>
</div>
</section>

机器有四、八、十六乃至更多核时，内核本身就是一个并行程序。理想情况下，八个核同时做有用工作，就能比只用一个核完成更多工作；买到更多核，必须让内核也能并行，应用才能真正获益。

从应用行为看，这似乎不应该很难。多个程序如果一直在用户空间独立计算，本来就容易并行；即使它们不断发起系统调用，很多操作仍然没有明显依赖。例如两个进程各自 fork、从不同管道读取，或访问不同文件，逻辑上通常不必相互等待。这里说的是“很多情况”，并非所有系统调用都互不相关。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 2 页（非本次实拍）</summary><figure class="diagram" id="p02-original" title="2018 课件对照 p.2 · 内核若排成长队，增加用户线程有用吗？"><img src="assets/slides.local/s081-23-p02.webp" width="1800" height="1350" alt="2018 课件对照 p.2：从网络与文件系统两行读到最后的 system calls：即使应用已经拆成独立任务，若每次进入内核都得等前一个请求退出，核数也很难转化为吞吐量。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">2018 课件对照 · 第 2 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p02-title">内核若排成长队，增加用户线程有用吗？</h4>
<p>从网络与文件系统两行读到最后的 system calls：即使应用已经拆成独立任务，若每次进入内核都得等前一个请求退出，核数也很难转化为吞吐量。</p>
</div>
</div>
</div>
</section>

问题藏在实现层：不同操作最后可能碰到相同的内核资源。表面上独立，不等于内部访问的数据结构独立。讲者由此转向共享状态如何限制吞吐量的问题。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　共享资源与读多写少的单链表

内存分配器、CPU 调度器、磁盘缓存、inode 缓存，都可能被许多进程共同使用。两个完全不知道对方存在的程序，只要系统调用需要分配内存或查缓存，就可能同时进入同一套共享数据结构。生产内核为消除这类瓶颈投入了大量工作。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 3 页（非本次实拍）</summary><figure class="diagram" id="p03-original" title="2018 课件对照 p.3 · 从系统调用往下追到共享的表"><img src="assets/slides.local/s081-23-p03.webp" width="1800" height="1350" alt="2018 课件对照 p.3：进程表、描述符表、缓冲区缓存和调度队列各有必须保持的约束。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">2018 课件对照 · 第 3 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p03-title">从系统调用往下追到共享的表</h4>
<p>进程表、描述符表、缓冲区缓存和调度队列各有必须保持的约束。两个请求是否要等同一把锁，取决于它们会碰哪些表，而不只看调用名是否相同。</p>
</div>
</div>
</div>
</section>

已经学过的自旋锁首先解决正确性：把可能相互干扰的执行排除出去。代价也来自这一点——锁通过禁止某些并行执行，让代码更容易推理。它很通用，但如果不必互斥的操作也被串行化，性能就受损。

课堂建立一个贯穿全讲的例子：全局 `head` 指向单链表，每个节点装有字符串以及 `next` 指针，末尾指向空。多数调用者只扫描链表寻找目标，并不改内容；偶尔有写者修改字符串、插入节点或删除节点。

<section class="lecture-slide rag-ppt" id="s0345" aria-labelledby="s0345-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0345-original" title="2020 课堂板书 05:45 · 链表中哪两个字段最怕并发写？"><img src="assets/screen.local/s081-23-s0345.webp" width="1262" height="428" alt="2020 课堂板书 05:45：从 HEAD 进入，第一个框里上面是字符串 hello，下面是 next。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=345" title="从 05:45 打开原片（新标签页，原站可能有声音）" aria-label="从 05:45 打开原片（新标签页，原站可能有声音）"><time>05:45</time></a></div></header>
<div>
<h4 id="s0345-title">链表中哪两个字段最怕并发写？</h4>
<p>从 <code>HEAD</code> 进入，第一个框里上面是字符串 <code>hello</code>，下面是 <code>next</code>。读者不只读字符，还会相信后继指针，把它当作下一个合法地址；最右的叉才表示结束。</p>
</div>
</div>
</div>
</section>

如果永远没有写者，读者直接遍历即可，无需讨论同步。恰恰是这些不频繁却真实存在的修改，使我们必须给并发读取一个正确性解释。不能因为“通常没人在写”就假定读取安全。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 6 页（非本次实拍）</summary><figure class="diagram" id="p06-original" title="2018 课件对照 p.6 · 读密集需要同时满足哪几项目标？"><img src="assets/slides.local/s081-23-p06.webp" width="1800" height="1350" alt="2018 课件对照 p.6：路由表和 ARP 表是旧讲义给出的例子。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">2018 课件对照 · 第 6 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p06-title">读密集需要同时满足哪几项目标？</h4>
<p>路由表和 ARP 表是旧讲义给出的例子。下方列了三个不同的目标：更新时也能读、空间成本低、执行开销低。页中 Linux 的使用数量属于这版课件，不作 2020 年实测。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　读写锁的承诺，以及它不会强制的规则

按 xv6 的常规做法，链表由一把锁保护。写者当然要取锁，读者也必须取锁，否则可能看到更新一半的数据，或者跟随失效指针。这能保证安全，却让两个纯读者也无法同时使用链表。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 7 页（非本次实拍）</summary><figure class="diagram" id="p07-original" title="2018 课件对照 p.7 · 第一种办法先牺牲了什么？"><img src="assets/slides.local/s081-23-p07.webp" width="1800" height="1350" alt="2018 课件对照 p.7：自旋锁把访问同一受保护对象的临界区串行化。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">2018 课件对照 · 第 7 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p07-title">第一种办法先牺牲了什么？</h4>
<p>自旋锁把访问同一受保护对象的临界区串行化。即便两次遍历都不会改节点，后来者也得等先到者完成；因此页面最后追问如何只排除写者。</p>
</div>
</div>
</div>
</section>

自然的改进是读写锁。读者调用 `r_lock` / `r_unlock`，写者调用 `w_lock` / `w_unlock`。允许的状态有两类：多个读者同时持锁，或者一个写者独占。不能既有写者又有读者，也不能有两个写者。

<section class="lecture-slide rag-ppt" id="s0525" aria-labelledby="s0525-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0525-original" title="2020 课堂板书 08:45 · 同一个 l，有两对进入和退出操作"><img src="assets/screen.local/s081-23-s0525.webp" width="1311" height="440" alt="2020 课堂板书 08:45：上行以 r 开头，下行以 w 开头。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=525" title="从 08:45 打开原片（新标签页，原站可能有声音）" aria-label="从 08:45 打开原片（新标签页，原站可能有声音）"><time>08:45</time></a></div></header>
<div>
<h4 id="s0525-title">同一个 l，有两对进入和退出操作</h4>
<p>上行以 <code>r</code> 开头，下行以 <code>w</code> 开头。读者可以有多个，写者必须独占；这四个调用依赖调用者选对入口，并不检查后面执行的是 load 还是 store。</p>
</div>
</div>
</div>
</section>

这个接口看起来正好满足读多写少的场景：常见情况下让很多读者并行，少见的写入再独占。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 8 页（非本次实拍）</summary><figure class="diagram" id="p08-original" title="2018 课件对照 p.8 · 把“一把锁”改成“能容纳多个读者”"><img src="assets/slides.local/s081-23-p08.webp" width="1800" height="1350" alt="2018 课件对照 p.8：旧课件只提出实现问题。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">2018 课件对照 · 第 8 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p08-title">把“一把锁”改成“能容纳多个读者”</h4>
<p>旧课件只提出实现问题。若仍用一个表示忙或空的位，第二个读者无从知道第一个持有者是读者还是写者，更不知道最后一位读者何时离开。</p>
</div>
</div>
</div>
</section>

**学生问：持有读锁的代码，如果实际上执行写操作，机制如何阻止？**

讲者回答：它不会阻止。这与 xv6 的自旋锁一样，是内核开发者必须遵守的约定，不是硬件为每次内存访问自动检查的权限。若调用者不按规则使用，代码就是错的。下一窗口继续说明这个信任前提。

## 读锁也在写：从 CAS 到缓存失效

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　用一个整数表示读写锁

内核代码由受信任的开发者编写；同步机制的正确性依赖所有相关代码遵守同一套协议。采用读写锁的目标，是使真正只读的访问可以利用多核，而不是提供隔离恶意内核代码的能力。

然而，如果普通读写锁已经足够快，就没有必要研究这篇 RCU 论文。要找到问题，必须看锁的实现。课堂给出一个简化 Linux 风格的模型：锁里只有计数 `n`。

- `n == 0`：没有持有者。
- `n == -1`：有一个写者。
- `n > 0`：有 `n` 个读者。

<section class="lecture-slide rag-ppt" id="s0645" aria-labelledby="s0645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0645-original" title="2020 纸面伪代码 10:45 · 一份整数，三种状态"><img src="assets/screen.local/s081-23-s0645.webp" width="685" height="261" alt="2020 纸面伪代码 10:45：纸面题头说明这是简化版本。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=645" title="从 10:45 打开原片（新标签页，原站可能有声音）" aria-label="从 10:45 打开原片（新标签页，原站可能有声音）"><time>10:45</time></a></div></header>
<div>
<h4 id="s0645-title">一份整数，三种状态</h4>
<p>纸面题头说明这是简化版本。看 <code>struct rwlock</code> 上方三行：0 空闲，−1 表示有写者，正数直接记录读者数；这张表里没有“有写者正在等”的状态。</p>
</div>
</div>
</div>
</section>

读锁获取在循环中先把 `l->n` 读到局部变量 `x`。若 `x < 0`，说明写者正在工作，继续等待。否则希望把读者数加一。但这里不能写成普通的 `n = n + 1`：刚检查完非负，另一个核上的写者就可能抢先把它改成 `-1`。读取、检查、更新之间的空隙，正是接下来要解决的竞态。

<section class="lecture-slide rag-ppt" id="s0705" aria-labelledby="s0705-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0705-original" title="2020 纸面伪代码 11:45 · 先读到局部变量，再决定是否重试"><img src="assets/screen.local/s081-23-s0705.webp" width="453" height="192" alt="2020 纸面伪代码 11:45：x = l-&gt;n 保存本轮观察，负数时执行 continue。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=705" title="从 11:45 打开原片（新标签页，原站可能有声音）" aria-label="从 11:45 打开原片（新标签页，原站可能有声音）"><time>11:45</time></a></div></header>
<div>
<h4 id="s0705-title">先读到局部变量，再决定是否重试</h4>
<p><code>x = l-&gt;n</code> 保存本轮观察，负数时执行 <code>continue</code>。笔尖所指的最后一个 <code>if</code> 才尝试改变共享计数；仅从上一行跳下来，还不能进入临界区。</p>
</div>
</div>
</div>
</section>

约 11 分钟处讲者短暂确认聊天区是否有问题，随后继续实现推导；字幕没有给出可辨认的实质性聊天提问。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　CAS 把“检查并更新”变成一个原子动作

读者需要的不是无条件加一，而是：**只有当前值仍等于刚才看到的 `x`，才改成 `x + 1`。** Compare-and-swap，简称 CAS，提供这种原子操作。

<section class="lecture-slide rag-ppt" id="s0735" aria-labelledby="s0735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0735-original" title="2020 纸面伪代码 12:15 · 把比较、写入和返回值连在一起读"><img src="assets/screen.local/s081-23-s0735.webp" width="714" height="93" alt="2020 纸面伪代码 12:15：纸上的注释以 p, a, b 表示地址、期望值、新值。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=735" title="从 12:15 打开原片（新标签页，原站可能有声音）" aria-label="从 12:15 打开原片（新标签页，原站可能有声音）"><time>12:15</time></a></div></header>
<div>
<h4 id="s0735-title">把比较、写入和返回值连在一起读</h4>
<p>纸上的注释以 <code>p, a, b</code> 表示地址、期望值、新值。只有比较相等才写入并返回真，否则返回假。因此调用者必须检查结果，而不是仅仅执行一条 CAS。</p>
</div>
</div>
</div>
</section>

课堂使用 `CAS(p, expected, desired)` 的教学记法。硬件比较 `*p` 与 `expected`；相等就写入 `desired` 并报告成功，不相等则不修改并报告失败。关键是比较与写入之间不能被另一次针对该位置的原子操作插入。读者执行 `CAS(&l->n, x, x + 1)`，失败后回到循环重新读取。

<section class="lecture-slide rag-ppt" id="s0825" aria-labelledby="s0825-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0825-original" title="2020 纸面伪代码 13:45 · 红线下的两个值必须出自同一次观察"><img src="assets/screen.local/s081-23-s0825.webp" width="411" height="180" alt="2020 纸面伪代码 13:45：左边 &amp;l-&gt;n 是所有核争用的地址；红线分别标出 x 和 x + 1。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=825" title="从 13:45 打开原片（新标签页，原站可能有声音）" aria-label="从 13:45 打开原片（新标签页，原站可能有声音）"><time>13:45</time></a></div></header>
<div>
<h4 id="s0825-title">红线下的两个值必须出自同一次观察</h4>
<p>左边 <code>&amp;l-&gt;n</code> 是所有核争用的地址；红线分别标出 <code>x</code> 和 <code>x + 1</code>。这两个实参互相配套，是否仍适用于此刻的锁，由原子比较决定。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 9 页（非本次实拍）</summary><figure class="diagram" id="p09-original" title="2018 课件对照 p.9 · 把纸上的 n 换成旧页上的 cnt"><img src="assets/slides.local/s081-23-p09.webp" width="1800" height="1350" alt="2018 课件对照 p.9：CMPXCHG 对应刚才的条件更新。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">2018 课件对照 · 第 9 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p09-title">把纸上的 n 换成旧页上的 cnt</h4>
<p><code>CMPXCHG</code> 对应刚才的条件更新。再看页面底部，读解锁采用原子减一，因为别的读者可能在这段时间进入或离开；<code>volatile</code> 不能代替原子读改写。</p>
</div>
</div>
</div>
</section>

写者只允许在没有任何读者或写者时进入，因此反复尝试 `CAS(&l->n, 0, -1)`。这个条件既排除现有写者，也排除任何非零读者数。

<section class="lecture-slide rag-ppt" id="s0855" aria-labelledby="s0855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0855-original" title="2020 纸面伪代码 14:15 · 写锁只接受从零到负一"><img src="assets/screen.local/s081-23-s0855.webp" width="443" height="126" alt="2020 纸面伪代码 14:15：下面的 w_lock 不需要一个先读出来的期望变量。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=855" title="从 14:15 打开原片（新标签页，原站可能有声音）" aria-label="从 14:15 打开原片（新标签页，原站可能有声音）"><time>14:15</time></a></div></header>
<div>
<h4 id="s0855-title">写锁只接受从零到负一</h4>
<p>下面的 <code>w_lock</code> 不需要一个先读出来的期望变量。它在循环里直接比较 0，只有能把 0 改为 −1 的那个写者才能返回。</p>
</div>
</div>
</div>
</section>

**学生问：解锁是不是把计数恢复成之前的 `x`？** 讲者区分两种解锁：写者是唯一持有者，写解锁把 `n` 置回零；读解锁则通过原子操作把读者数减一，不能恢复某次调用之前的旧值。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 10 页（非本次实拍）</summary><figure class="diagram" id="p10-original" title="2018 课件对照 p.10 · 旧版写者先读一遍，再决定要不要尝试"><img src="assets/slides.local/s081-23-p10.webp" width="1800" height="1350" alt="2018 课件对照 p.10：纸面版直接循环 CAS，这一页先读 cnt，非零就继续等。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">2018 课件对照 · 第 10 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p10-title">旧版写者先读一遍，再决定要不要尝试</h4>
<p>纸面版直接循环 CAS，这一页先读 <code>cnt</code>，非零就继续等。写解锁用原子加一把唯一合法的写锁状态 −1 还原为 0；不要与读解锁的减一混淆。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 11 页（非本次实拍）</summary><figure class="diagram" id="p11-original" title="2018 课件对照 p.11 · 红色 Why 指的是哪一步？"><img src="assets/slides.local/s081-23-p11.webp" width="1800" height="1350" alt="2018 课件对照 p.11：高亮的是 if (x != 0)，不是 CMPXCHG。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">2018 课件对照 · 第 11 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p11-title">红色 Why 指的是哪一步？</h4>
<p>高亮的是 <code>if (x != 0)</code>，不是 <code>CMPXCHG</code>。当锁显然非空时，可先用普通读等一等，减少注定不会成功的原子尝试。即便读到零，最后也不能省掉原子比较。</p>
</div>
</div>
</div>
</section>

学生随后追问：如果写者恰好在读者计算 `x`、执行判断的过程中进入，会怎样？讲者先确认提问所指的位置，再选取最危险的交错，逐步演算。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　交错演算：写者抢先与计算参数时的中断

设读者已经读到 `x = 0`，也通过了 `x < 0` 的检查，尚未执行 CAS。此时另一核上的写者先成功执行 `CAS(&l->n, 0, -1)`，共享计数已经变为 `-1`。

<section class="lecture-slide rag-ppt" id="s0945" aria-labelledby="s0945-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0945-original" title="2020 纸面伪代码 15:45 · 让读者停在红箭头，先执行下面的写者"><img src="assets/screen.local/s081-23-s0945.webp" width="726" height="410" alt="2020 纸面伪代码 15:45：箭头指向读者还没执行的 CAS。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=945" title="从 15:45 打开原片（新标签页，原站可能有声音）" aria-label="从 15:45 打开原片（新标签页，原站可能有声音）"><time>15:45</time></a></div></header>
<div>
<h4 id="s0945-title">让读者停在红箭头，先执行下面的写者</h4>
<p>箭头指向读者还没执行的 CAS。若读者刚保存了 0，下面的写者就可能先把共享值改成 −1。此时局部值没有改变，改变的是这个地址里的计数。</p>
</div>
</div>
</div>
</section>

读者随后仍传入自己保存的两个参数 `0` 和 `1`。这不是错误，反而是安全性所在：CAS 发现内存中的当前值是 `-1`，不等于预期零，于是不修改计数、报告失败。读者回到循环，现在读到 `-1`，便等待写者退出。旧的观察不能使它误闯写者临界区。

<section class="lecture-slide rag-ppt" id="s0975" aria-labelledby="s0975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0975-original" title="2020 纸面伪代码 16:15 · 失败的 CAS 不会覆盖已经入场的写者"><img src="assets/screen.local/s081-23-s0975.webp" width="438" height="199" alt="2020 纸面伪代码 16:15：笔尖移回读者的期望值 x。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=975" title="从 16:15 打开原片（新标签页，原站可能有声音）" aria-label="从 16:15 打开原片（新标签页，原站可能有声音）"><time>16:15</time></a></div></header>
<div>
<h4 id="s0975-title">失败的 CAS 不会覆盖已经入场的写者</h4>
<p>笔尖移回读者的期望值 <code>x</code>。让它带着 0 和 1 继续执行，比较对象却是内存中的 −1，结果为假，因而执行不到下面的 <code>return</code>。</p>
</div>
</div>
</div>
</section>

**另一名学生问：如果在计算 CAS 参数 `x + 1` 的时候来了中断，会不会算错？**

讲者指出，计算参数发生在真正执行原子指令之前；`x` 是当前代码保存的局部变量。中断或线程切换不会凭空修改这个局部值。原先保存了零，那么恢复后仍给 CAS 传零和一。共享计数可能已改变，但 CAS 正是用来检测这一点的。

这里必须分清两件事：局部快照是否稳定，以及共享内存是否仍匹配它。前者由局部变量保存，后者由原子比较验证，不能混为一谈。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　两个读者如何都进入，以及公平性疑问

学生确认，保存局部变量很重要；如果把 CAS 的两个参数分别写成对共享 `l->n` 的重新读取，期间的变化就可能使“预期值”和“新值”失去对应。讲者认同：先固定一次观察，再用 CAS 检查它，才是这里的意思。

现在考虑两个读者同时从 `n = 0` 开始。二者都读取零，都尝试把零改为一。但同一内存位置上的 CAS 不能都以旧值零成功：第一个成功后，第二个看到的当前值已经是一，所以失败。

失败的读者重新循环，读到一，再尝试把一改成二。如果没有其他干扰，这次成功。最终两个读者都进入临界区，计数为二。接口确实允许并行读取，但获取权限的过程仍然包含串行竞争与重试。

<section class="lecture-slide rag-ppt" id="s1155" aria-labelledby="s1155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1155-original" title="2020 纸面伪代码 19:15 · 换为两个读者，第二个要重新取样"><img src="assets/screen.local/s081-23-s1155.webp" width="434" height="199" alt="2020 纸面伪代码 19:15：最上面的 x 也加了下划线。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1155" title="从 19:15 打开原片（新标签页，原站可能有声音）" aria-label="从 19:15 打开原片（新标签页，原站可能有声音）"><time>19:15</time></a></div></header>
<div>
<h4 id="s1155-title">换为两个读者，第二个要重新取样</h4>
<p>最上面的 <code>x</code> 也加了下划线。第一位读者把 0 改成 1 后，第二位仍想用 0 就会失败；重新走到 <code>x = l-&gt;n</code>，它才能用 1 作为期望值，把计数改为 2。</p>
</div>
</div>
</div>
</section>

**学生进一步问：已经有读者进入，一个写者开始等，后来又有新读者到达；新读者能否一直越过等待中的写者？**

这个问题把正确性与公平性区分开来。锁可以始终不让读写同时发生，却仍然让某类请求长时间得不到执行机会。讲者在下一窗口解释为什么这个简化实现会出现写者饥饿。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　写者饥饿与每核缓存

只要仍有读者持锁，`n` 就大于零；写者要求的 `CAS(..., 0, -1)` 因而一直失败。与此同时，新读者只检查是否有写者持锁，并不会因为“有写者正在等待”而停止进入。如果读者不断到来，计数可能始终降不到零，写者便可能一直饥饿。讲者明确承认这是当前方案的缺点。

<section class="lecture-slide rag-ppt" id="s1305" aria-labelledby="s1305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1305-original" title="2020 纸面伪代码 21:45 · 为什么后到的读者能够插队？"><img src="assets/screen.local/s081-23-s1305.webp" width="721" height="422" alt="2020 纸面伪代码 21:45：对照两组红线：读者只在 x &lt; 0 时退回，而写者等的是精确的 0。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1305" title="从 21:45 打开原片（新标签页，原站可能有声音）" aria-label="从 21:45 打开原片（新标签页，原站可能有声音）"><time>21:45</time></a></div></header>
<div>
<h4 id="s1305-title">为什么后到的读者能够插队？</h4>
<p>对照两组红线：读者只在 <code>x &lt; 0</code> 时退回，而写者等的是精确的 0。哪怕已经有写者在下面反复尝试，只要仍有读者持锁，上面的检查就看不出有人排队。</p>
</div>
</div>
</div>
</section>

**另一名学生问：两个读者时，第二个已经需要重试；推广到很多读者，是不是越来越浪费？** 讲者说，这正是接下来要讨论的核心问题。即使完全没有写者，许多核同时获取读锁也可能十分昂贵。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 12 页（非本次实拍）</summary><figure class="diagram" id="p12-original" title="2018 课件对照 p.12 · 先自己给一次读加锁记账"><img src="assets/slides.local/s081-23-p12.webp" width="1800" height="1350" alt="2018 课件对照 p.12：这一页只留了问题。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">2018 课件对照 · 第 12 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p12-title">先自己给一次读加锁记账</h4>
<p>这一页只留了问题。先假定没有写者，再分别数读取计数、成功修改、失败重试和退出所需的操作。若只数对链表本身的读取，恰好漏掉最贵的部分。</p>
</div>
</div>
</div>
</section>

为说明原因，课堂画出多个核及各自的一级缓存，中间通过互连网络通信。普通读取可以把数据保存在本核缓存中；但一个核要修改其他核也缓存了的数据，就必须使那些旧副本失效，即 invalidation。

<section class="lecture-slide rag-ppt" id="s1438" aria-labelledby="s1438-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1438-original" title="2020 课堂板书 23:58 · 同一个计数可以同时在多个核的缓存里"><img src="assets/screen.local/s081-23-s1438.webp" width="630" height="377" alt="2020 课堂板书 23:58：纸张右边补画两个 core/cache 方框，底部横线是互连。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1438" title="从 23:58 打开原片（新标签页，原站可能有声音）" aria-label="从 23:58 打开原片（新标签页，原站可能有声音）"><time>23:58</time></a></div></header>
<div>
<h4 id="s1438-title">同一个计数可以同时在多个核的缓存里</h4>
<p>纸张右边补画两个 <code>core/cache</code> 方框，底部横线是互连。两份副本都只读时各自可以命中；任何一方要更新这一行，都要同其他副本协调。</p>
</div>
</div>
</div>
</section>

当很多核几乎同时读取锁计数，大家都会缓存它。随后某个读者 CAS 成功，虽然它只是为了取得“读”权限，却对这个共享计数实施了一次写入，于是触发跨核一致性通信。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　为什么读锁也会让缓存行来回争抢

假设有 `N` 个核同时获取同一把读锁。它们首先都读到旧计数。第一个成功的 CAS 修改计数，必须让其他缓存副本失效。其他核再执行比较时，需要获取较新的计数，发现已不等于原来的预期值，于是失败并重试。

<section class="lecture-slide rag-ppt" id="s1500" aria-labelledby="s1500-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1500-original" title="2020 纸面伪代码 25:00 · 读者写的不是链表，是锁的缓存行"><img src="assets/screen.local/s081-23-s1500.webp" width="1187" height="672" alt="2020 纸面伪代码 25:00：左边笔尖落在 CAS(&amp;l-&gt;n, …) 的地址参数下方，右边两个核都可能缓存这份计数。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1500" title="从 25:00 打开原片（新标签页，原站可能有声音）" aria-label="从 25:00 打开原片（新标签页，原站可能有声音）"><time>25:00</time></a></div></header>
<div>
<h4 id="s1500-title">读者写的不是链表，是锁的缓存行</h4>
<p>左边笔尖落在 <code>CAS(&amp;l-&gt;n, …)</code> 的地址参数下方，右边两个核都可能缓存这份计数。某个核成功加一后，其他核不能继续拿旧值完成同样的加一。</p>
</div>
</div>
</div>
</section>

剩下的 `N-1` 个核重新读取，再由其中一个成功修改，其余继续失败。按课堂采用的同时竞争模型，共有约 `N` 轮成功更新，每轮伴随数量级为 `N` 的一致性相关工作；累计通信、重读与尝试呈现二次增长。讲者口头先说了一次 `O(N)`，随即更正为总工作 `O(N²)`。

<section class="lecture-slide rag-ppt" id="s1575" aria-labelledby="s1575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1575-original" title="2020 课堂板书 26:15 · 红笔划掉的是单轮开销"><img src="assets/screen.local/s081-23-s1575.webp" width="1152" height="362" alt="2020 课堂板书 26:15：一旁的 O(n) 被划掉，下面补成 O(n²)。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1575" title="从 26:15 打开原片（新标签页，原站可能有声音）" aria-label="从 26:15 打开原片（新标签页，原站可能有声音）"><time>26:15</time></a></div></header>
<div>
<h4 id="s1575-title">红笔划掉的是单轮开销</h4>
<p>一旁的 <code>O(n)</code> 被划掉，下面补成 <code>O(n²)</code>。按课堂同时争抢的模型，第一轮有 n 个候选者，下一轮至多剩 n−1 个，如此走下去；这里数的是总工作量。</p>
</div>
</div>
</div>
</section>

理想的并行读是：十六个核同时读已缓存的链表，耗时接近一个核的读取时间。实际却可能是链表访问只有几十个周期，读锁获取耗费数百乃至数千周期，锁反过来主导开销。

> 编者注：这里的二次量级是讲者针对同时争抢的简化推演，不是每一种缓存协议、每一种读写锁的普遍墙钟时间定律。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 13 页（非本次实拍）</summary><figure class="diagram" id="p13-original" title="2018 课件对照 p.13 · 退出读锁时还要再写一次"><img src="assets/slides.local/s081-23-p13.webp" width="1800" height="1350" alt="2018 课件对照 p.13：旧页用 S → M 表示从共享副本到取得修改权的变化。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">2018 课件对照 · 第 13 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p13-title">退出读锁时还要再写一次</h4>
<p>旧页用 <code>S → M</code> 表示从共享副本到取得修改权的变化。<code>read_unlock()</code> 同样要改计数。即使能让读者彼此并行，写者占锁时读者仍要等。</p>
</div>
</div>
</div>
</section>

## 直接拿掉读锁，会坏在哪里

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　真正的目标：读取共享数据时不写共享状态

这个实现把便宜的只读访问，变成了昂贵的读写访问。链表本来很少变化，各个核可以长期使用本地缓存；为了进入临界区，却必须修改共享锁计数，造成跨核通信，可能抹掉原本希望获得的并行收益。

讲者强调，比重试循环的精确细节更重要的是：**读操作为了同步，产生了共享写入。** 对没有被修改的数据，本地缓存可以用极低代价满足读请求；对多个核缓存的数据进行写入，则需要协调其他副本。只要每次读都带着这种共享写，扩展性就受到限制。

因此目标不只是“把锁实现得稍快”，而是让扫描链表真正成为只读访问，包括不再做那些为了加锁而产生的共享写入。

<section class="lecture-slide rag-ppt" id="s1755" aria-labelledby="s1755-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1755-original" title="2020 纸面伪代码 29:15 · 红框里只是一次读，为什么还不够便宜？"><img src="assets/screen.local/s081-23-s1755.webp" width="601" height="185" alt="2020 纸面伪代码 29:15：框住的 l-&gt;n 可以由本核缓存供应，下面的 CAS 却要写同一个位置。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1755" title="从 29:15 打开原片（新标签页，原站可能有声音）" aria-label="从 29:15 打开原片（新标签页，原站可能有声音）"><time>29:15</time></a></div></header>
<div>
<h4 id="s1755-title">红框里只是一次读，为什么还不够便宜？</h4>
<p>框住的 <code>l-&gt;n</code> 可以由本核缓存供应，下面的 CAS 却要写同一个位置。RCU 设法让遍历者连这一步共享写都省掉，而非只把重试循环写得短些。</p>
</div>
</div>
</div>
</section>

先做一个思想实验：保留写者之间的锁，让读者完全不加锁直接遍历，行不行？有时特定数据确实可以这样处理，但不能直接假定本例安全。接下来逐一检查写者会做的三种事情，寻找读者可能遇到的具体故障。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　去掉读锁后出现的三类错误

第一种是原地修改节点内容。若字符串逐字节从旧内容改为新内容，读者同时取字节，可能得到一半旧、一半新的混合值。即使没有非法地址，读到的逻辑内容也已经错误。

<section class="lecture-slide rag-ppt" id="s1865" aria-labelledby="s1865-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1865-original" title="2020 课堂板书 31:05 · 先把不加读锁的风险分成三项"><img src="assets/screen.local/s081-23-s1865.webp" width="1338" height="778" alt="2020 课堂板书 31:05：上面是三个带字符串的节点，下面依次写 content、insert、delete。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1865" title="从 31:05 打开原片（新标签页，原站可能有声音）" aria-label="从 31:05 打开原片（新标签页，原站可能有声音）"><time>31:05</time></a></div></header>
<div>
<h4 id="s1865-title">先把不加读锁的风险分成三项</h4>
<p>上面是三个带字符串的节点，下面依次写 <code>content</code>、<code>insert</code>、<code>delete</code>。先看第一项：即使地址完全有效，逐字节改写字符串也会让读者拼出并不存在的版本。</p>
</div>
</div>
</div>
</section>

第二种是插入节点。以表头插入为例，写者需要分配新节点、填写字符串和 `next`，然后让 `head` 指向它。若先暴露新指针，节点内容尚未初始化，读者就可能读到垃圾字符串，或把垃圾 `next` 当作合法地址继续访问。

<section class="lecture-slide rag-ppt" id="s1927" aria-labelledby="s1927-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1927-original" title="2020 课堂板书 32:07 · 在表头插入需要接好两条边"><img src="assets/screen.local/s081-23-s1927.webp" width="1342" height="384" alt="2020 课堂板书 32:07：上方多出一个空框，向下弯的线要把它接回旧首节点。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1927" title="从 32:07 打开原片（新标签页，原站可能有声音）" aria-label="从 32:07 打开原片（新标签页，原站可能有声音）"><time>32:07</time></a></div></header>
<div>
<h4 id="s1927-title">在表头插入需要接好两条边</h4>
<p>上方多出一个空框，向下弯的线要把它接回旧首节点。读者从 H 出发，只有当新节点已经填好并能带它走回旧链时，改写入口才是安全的。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1947" aria-labelledby="s1947-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1947-original" title="2020 课堂板书 32:27 · 若先发布，读者会跟着问号走"><img src="assets/screen.local/s081-23-s1947.webp" width="1321" height="400" alt="2020 课堂板书 32:27：这次从 H 出发已能进入上方的框，框内却是未填好的内容，后继还打了问号。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1947" title="从 32:27 打开原片（新标签页，原站可能有声音）" aria-label="从 32:27 打开原片（新标签页，原站可能有声音）"><time>32:27</time></a></div></header>
<div>
<h4 id="s1947-title">若先发布，读者会跟着问号走</h4>
<p>这次从 H 出发已能进入上方的框，框内却是未填好的内容，后继还打了问号。读者无法凭一个看似正常的地址，辨认接下来读到的是不是有效指针。</p>
</div>
</div>
</div>
</section>

第三种是删除节点。写者把 `head` 改为第二个节点，再释放原来的首节点。更新后才读取 `head` 的读者可以正常从第二个节点开始；但在更新前已经拿到首节点地址的读者，并不会自动忘掉自己的指针。

所以，“链表已经不再指向它”与“已经没有人使用它”是两回事。最后一种情况的后果，需要跟踪被释放内存如何再分配来理解，课堂在下一窗口继续展开。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　RCU 是对读写双方的组织规则

旧节点一旦进入空闲链表，就可能被分配给完全不同的用途。原来的读者还在看它，内存却被其他代码覆盖；从读者角度，正常节点突然变成垃圾，最终可能沿错误指针访问。这就是过早回收带来的问题。

<section class="lecture-slide rag-ppt" id="s2011" aria-labelledby="s2011-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2011-original" title="2020 课堂板书 33:31 · 绕过首节点，只挡住了后来者"><img src="assets/screen.local/s081-23-s2011.webp" width="1331" height="315" alt="2020 课堂板书 33:31：从 H 新画的弧线直接跳到第二个节点，下面的旧首节点仍在原地。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2011" title="从 33:31 打开原片（新标签页，原站可能有声音）" aria-label="从 33:31 打开原片（新标签页，原站可能有声音）"><time>33:31</time></a></div></header>
<div>
<h4 id="s2011-title">绕过首节点，只挡住了后来者</h4>
<p>从 H 新画的弧线直接跳到第二个节点，下面的旧首节点仍在原地。沿旧路线已经拿到它的读者，下一步还要读它的字段；摘链不能代替等待。</p>
</div>
</div>
</div>
</section>

本讲始终假设写者之间仍使用普通锁。现在要解决的不是两个写者互相覆盖，而是读者不取这把锁后，怎样与写者共存。单纯删掉读锁显然不够，但刚才三类具体错误可以分别修复。

讲者把 RCU 描述为一种组织并发代码的方式，而不只是某个神奇函数：写者遵守更多规则、做更多工作，换来读者非常便宜的访问。写者通常更慢，读者则无需互斥锁或争抢共享计数。

第一条规则对准内容混合问题：不要直接改动读者正在使用的旧内容。若要改变节点 `E2` 的字符串，分配一个新节点，用它表达更新后的版本，再把这个新版本接入结构。旧版本先保持原样，留给已经走到那里的读者。

## 复制后用一枚指针发布新版本

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　复制、初始化、切换指针，旧节点先保留

课堂画出 `head → E1 → E2 → E3`。写者创建 `E2'`，填好新的内容，并让它的 `next` 也指向 `E3`。等新节点完整可用后，再通过一次指针写，把 `E1->next` 从旧 `E2` 改为 `E2'`。

<section class="lecture-slide rag-ppt" id="s2161" aria-labelledby="s2161-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2161-original" title="2020 课堂板书 36:01 · 要改的是 E2，不能在它身上直接改"><img src="assets/screen.local/s081-23-s2161.webp" width="1062" height="260" alt="2020 课堂板书 36:01：第一条规则下方，E2 被双线标出，原链仍是 H → E1 → E2 → E3。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2161" title="从 36:01 打开原片（新标签页，原站可能有声音）" aria-label="从 36:01 打开原片（新标签页，原站可能有声音）"><time>36:01</time></a></div></header>
<div>
<h4 id="s2161-title">要改的是 E2，不能在它身上直接改</h4>
<p>第一条规则下方，<code>E2</code> 被双线标出，原链仍是 <code>H → E1 → E2 → E3</code>。先确定更新的单位是节点，并保留所有不需要变化的前驱和后继。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2184" aria-labelledby="s2184-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2184-original" title="2020 课堂板书 36:24 · 新框先接到旧后继"><img src="assets/screen.local/s081-23-s2184.webp" width="1081" height="479" alt="2020 课堂板书 36:24：下方的新节点已经带着新内容，并有向上的箭头通往 E3。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2184" title="从 36:24 打开原片（新标签页，原站可能有声音）" aria-label="从 36:24 打开原片（新标签页，原站可能有声音）"><time>36:24</time></a></div></header>
<div>
<h4 id="s2184-title">新框先接到旧后继</h4>
<p>下方的新节点已经带着新内容，并有向上的箭头通往 <code>E3</code>。此时 <code>E1</code> 仍沿原链进入 <code>E2</code>，所以读者看不到正在准备的副本。</p>
</div>
</div>
</div>
</section>

读者在 `E1` 处读取 `next`，会走向旧节点或者新节点。走向旧节点时，旧字符串没有被改；走向新节点时，看到的是准备好的新字符串。两条路径都能继续到 `E3`，不必让读者与写者互相等待。

<section class="lecture-slide rag-ppt" id="s2220" aria-labelledby="s2220-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2220-original" title="2020 课堂板书 37:00 · 提交只改 E1 的后继"><img src="assets/screen.local/s081-23-s2220.webp" width="1084" height="475" alt="2020 课堂板书 37:00：原先 E1 到 E2 的箭头已擦掉，新箭头向下进入替代节点。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2220" title="从 37:00 打开原片（新标签页，原站可能有声音）" aria-label="从 37:00 打开原片（新标签页，原站可能有声音）"><time>37:00</time></a></div></header>
<div>
<h4 id="s2220-title">提交只改 E1 的后继</h4>
<p>原先 <code>E1</code> 到 <code>E2</code> 的箭头已擦掉，新箭头向下进入替代节点。上方 <code>E2 → E3</code> 仍在，已经走到旧节点的读者和走新路线的读者都能继续读 <code>E3</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 14 页（非本次实拍）</summary><figure class="diagram" id="p14-original" title="2018 课件对照 p.14 · 不要把复制和发布当成同一个动作"><img src="assets/slides.local/s081-23-p14.webp" width="1800" height="1350" alt="2018 课件对照 p.14：看蓝色方框间的粗箭头，再看从下方出发的虚线。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">2018 课件对照 · 第 14 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p14-title">不要把复制和发布当成同一个动作</h4>
<p>看蓝色方框间的粗箭头，再看从下方出发的虚线。前者是准备新副本，后者是改变对外入口。图中橙点是新内容，左边旧副本并没有被改写。</p>
</div>
</div>
</div>
</section>

**学生问：旧 `E2` 到 `E3` 的连接要删除吗？** 讲者说，暂时都保留。这恰好通向 RCU 最复杂的一部分：如何确定何时能释放旧节点。

另一个追问认为，这个连接本来就是 `E2` 的一部分，普通删除会连同节点一起释放。讲者再次指出区别：可能有读者恰好在替换之前已经走进 `E2`，因此目前不能释放；不是永远不回收，而是现在还不能回收。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　一次提交写与适合 RCU 的数据结构

讲者把切换 `E1->next` 的那次写称作 **committing write，提交写**。在本课假定的适当指针对齐与机器条件下，一次指针存储不可分割：读者看到的是旧指针或新指针，而不是半个旧地址加半个新地址。普通字符串更新却需要多次写，不能享受这种性质。

<section class="lecture-slide rag-ppt" id="s2355" aria-labelledby="s2355-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2355-original" title="2020 课堂板书 39:15 · 版本选择发生在读 E1 的 next 时"><img src="assets/screen.local/s081-23-s2355.webp" width="1071" height="526" alt="2020 课堂板书 39:15：笔尖落在向下弯折的起点。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2355" title="从 39:15 打开原片（新标签页，原站可能有声音）" aria-label="从 39:15 打开原片（新标签页，原站可能有声音）"><time>39:15</time></a></div></header>
<div>
<h4 id="s2355-title">版本选择发生在读 E1 的 next 时</h4>
<p>笔尖落在向下弯折的起点。下方替身已标成 <code>E2′</code>，读者只需从同一个位置装载一枚完整指针，不必把两个节点的字段拼起来。这个结论还需要后面的发布顺序保证。</p>
</div>
</div>
</div>
</section>

这种做法的适用性依赖数据结构：能否把一次复杂更新整理成“私下准备，最后用一个指针发布”？单链表很自然；读者需要双向遍历的双链表就困难得多，因为两侧指针要协同改变，普通机器不能把两个不同地址的更新当成一次原子存储。

树也可以适配。若要更新树中某个位置，可以创建通往该位置的新节点或新分支，让新旧版本共享那些未改动的子树，最后切换根指针。读者从某个根进入后，就沿着那个版本的结构读取。

<section class="lecture-slide rag-ppt" id="s2513" aria-labelledby="s2513-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2513-original" title="2020 课堂板书 41:53 · 把链表上的一次改指针推广到树"><img src="assets/screen.local/s081-23-s2513.webp" width="1095" height="963" alt="2020 课堂板书 41:53：下半图圈出了要变的叶子，并用虚线标记路径。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2513" title="从 41:53 打开原片（新标签页，原站可能有声音）" aria-label="从 41:53 打开原片（新标签页，原站可能有声音）"><time>41:53</time></a></div></header>
<div>
<h4 id="s2513-title">把链表上的一次改指针推广到树</h4>
<p>下半图圈出了要变的叶子，并用虚线标记路径。复制路径上的节点时，旁边未变的分支仍可由新旧版本共用；最后只需切换进入这棵树的根。</p>
</div>
</div>
</div>
</section>

这不是要求每次复制整棵树，而是说明：**把版本选择集中到一个可发布的入口**，能使多次准备工作对读者表现成一次版本选择。不具备这种结构的数据，直接使用本课这套方案就不容易。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　源码顺序不等于其他核看到的顺序

“先初始化 `E2'`，再改变 `E1->next`”听起来很简单，但普通 C 代码按这个顺序写，并不足以保证其他核也按这个顺序观察。编译器与处理器都可能调整内存操作的顺序。

课堂再次拆开步骤：分配 `e`，填写它的内容，令 `e->next = E3`，最后 `E1->next = e`。若发布指针的效果先被读者看到，而节点初始化尚未对它可见，就重现了插入时读取半成品的问题。这样的程序可能测试时一直正常，实际运行偶尔才出错。

<section class="lecture-slide rag-ppt" id="s2625" aria-labelledby="s2625-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2625-original" title="2020 课堂板书 43:45 · 三行代码里，哪行把节点交给其他核？"><img src="assets/screen.local/s081-23-s2625.webp" width="998" height="845" alt="2020 课堂板书 43:45：前两行分配 e 并把 e-&gt;next 指向 E3，最后才写 E1-&gt;next = e。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2625" title="从 43:45 打开原片（新标签页，原站可能有声音）" aria-label="从 43:45 打开原片（新标签页，原站可能有声音）"><time>43:45</time></a></div></header>
<div>
<h4 id="s2625-title">三行代码里，哪行把节点交给其他核？</h4>
<p>前两行分配 <code>e</code> 并把 <code>e-&gt;next</code> 指向 <code>E3</code>，最后才写 <code>E1-&gt;next = e</code>。上图两条路线在 <code>E3</code> 会合；纸上省略的字符串初始化同样要在发布前完成。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2655" aria-labelledby="s2655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2655-original" title="2020 课堂板书 44:15 · 问号表示看得见指针，却看不清后继"><img src="assets/screen.local/s081-23-s2655.webp" width="956" height="849" alt="2020 课堂板书 44:15：从 E1 到 E2′ 的箭头被加粗，而新节点往右的线变成了问号。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2655" title="从 44:15 打开原片（新标签页，原站可能有声音）" aria-label="从 44:15 打开原片（新标签页，原站可能有声音）"><time>44:15</time></a></div></header>
<div>
<h4 id="s2655-title">问号表示看得见指针，却看不清后继</h4>
<p>从 <code>E1</code> 到 <code>E2′</code> 的箭头被加粗，而新节点往右的线变成了问号。即便源码下两行写的顺序没错，也得保证看到了新入口的读者能看到初始化结果。</p>
</div>
</div>
</div>
</section>

第二条规则因此是处理内存顺序。写者在提交写之前使用适当的屏障，保证初始化不会被挪到发布之后。从语义上说，看到新指针的读者应该也能看到为该版本准备好的内容。

<section class="lecture-slide rag-ppt" id="s2694" aria-labelledby="s2694-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2694-original" title="2020 课堂板书 44:54 · 写侧屏障插在两次存储之间"><img src="assets/screen.local/s081-23-s2694.webp" width="707" height="378" alt="2020 课堂板书 44:54：在 e-&gt;next = E3 和 E1-&gt;next = e 之间挤进了 BARRIER。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2694" title="从 44:54 打开原片（新标签页，原站可能有声音）" aria-label="从 44:54 打开原片（新标签页，原站可能有声音）"><time>44:54</time></a></div></header>
<div>
<h4 id="s2694-title">写侧屏障插在两次存储之间</h4>
<p>在 <code>e-&gt;next = E3</code> 和 <code>E1-&gt;next = e</code> 之间挤进了 <code>BARRIER</code>。它约束的是发布的先后次序，不能把一串原地改写变成一次原子操作。</p>
</div>
</div>
</div>
</section>

读者侧也需要使用对应的访问机制：先取得指针，再按正确的顺序读取指针所指对象。讲者在白板上把指针保存到临时寄存器 `r1`，准备在指针读取与对象读取之间画出屏障。下一窗口围绕这一点出现了很重要的追问。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　读者屏障的疑问：讲者保留不确定性

读者先读取 `E1->next` 得到 `r1`，然后访问 `r1` 所指节点的内容与后继。课堂用屏障表述所需顺序：不能把后面的内容访问放到取得指针之前。配合写者的发布顺序，若读者得到新节点指针，应读取到已初始化的新节点。

<section class="lecture-slide rag-ppt" id="s2730" aria-labelledby="s2730-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2730-original" title="2020 课堂板书 45:30 · 左右两栏分别是谁的顺序？"><img src="assets/screen.local/s081-23-s2730.webp" width="1334" height="405" alt="2020 课堂板书 45:30：竖线左边先准备、后发布，右边先取 r1 = E1-&gt;next，再从 r1 读内容和后继。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2730" title="从 45:30 打开原片（新标签页，原站可能有声音）" aria-label="从 45:30 打开原片（新标签页，原站可能有声音）"><time>45:30</time></a></div></header>
<div>
<h4 id="s2730-title">左右两栏分别是谁的顺序？</h4>
<p>竖线左边先准备、后发布，右边先取 <code>r1 = E1-&gt;next</code>，再从 <code>r1</code> 读内容和后继。两处 <code>BARRIER</code> 表示需要的先后关系，不是说每台机器都必须发出相同的全屏障指令。</p>
</div>
</div>
</div>
</section>

**学生问：不知道 `r1` 的值，怎么可能先读取 `r1` 指向的内容？这不是天然的数据依赖吗？**

讲者承认这个问题把自己问住了。他尝试提出一种可能性：同一地址过去曾被用作别的对象，该核可能缓存过旧内容；若读取新对象时竟使用了先前的缓存值，就会有麻烦。但他明确说，自己并不确定具体机器是否会这样，也没有现场给出一个经过验证的例子。

随后他又考虑编译器行为，但仍没有把猜想说成结论。这个问答的实质并不是证明了某一种缓存故障，而是暴露出课堂简化屏障说法需要进一步核对具体架构与编译器规则。

> 编者注：此处保留讲者的不确定性。论文明确讨论依架构而异的屏障，并特别提到 DEC Alpha；具体阅读说明见「课程资料」§2。不能把现场提出的缓存猜想当作已证实的硬件解释。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 20 页（非本次实拍）</summary><figure class="diagram" id="p20-original" title="2018 课件对照 p.20 · 旧课件能补充到哪一步？"><img src="assets/slides.local/s081-23-p20.webp" width="1800" height="1350" alt="2018 课件对照 p.20：上栏处理写者之间的互斥，下栏处理发布和解引用的顺序，并点名 DEC Alpha。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=20" title="打开课表 PDF 第 20 页（新标签页）">2018 课件对照 · 第 20 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p20-title">旧课件能补充到哪一步？</h4>
<p>上栏处理写者之间的互斥，下栏处理发布和解引用的顺序，并点名 DEC Alpha。它提醒读者要查架构和编译器的约束，不能当成现场那个“复用旧缓存值”猜想的证明。</p>
</div>
</div>
</div>
</section>

## 摘链以后，等哪些读者离开

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　什么时候才能释放旧版本

讲者表示还需要回去想一个具体例子，就此结束读者屏障的问答，然后回到第三个问题：新节点发布后，旧 `E2` 迟早需要释放，但此刻可能仍有读者持有旧指针。

<section class="lecture-slide rag-ppt" id="s2895" aria-labelledby="s2895-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2895-original" title="2020 课堂板书 48:15 · 学生问的是同一个 r1 的两次出现"><img src="assets/screen.local/s081-23-s2895.webp" width="589" height="429" alt="2020 课堂板书 48:15：右栏上方划线的 r1 是刚取回的指针，下面划线的是经这个指针取得的字段。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=2895" title="从 48:15 打开原片（新标签页，原站可能有声音）" aria-label="从 48:15 打开原片（新标签页，原站可能有声音）"><time>48:15</time></a></div></header>
<div>
<h4 id="s2895-title">学生问的是同一个 r1 的两次出现</h4>
<p>右栏上方划线的 <code>r1</code> 是刚取回的指针，下面划线的是经这个指针取得的字段。地址有依赖，这正是追问屏障必要性的出发点；讲者没有在现场证明某一种具体的乱序过程。</p>
</div>
</div>
</div>
</section>

一种直觉办法是为每个节点加入引用计数：读者开始使用时加一，结束时减一，写者等它归零。但这会立刻把问题带回来——每次读都必须修改共享计数，多个核争抢同一缓存行。RCU 希望避免的，恰恰就是这些看似微小的共享写入。

另一种可能是垃圾回收语言。运行时跟踪可达性，确认所有线程和数据结构都不再引用旧节点后，再回收内存。讲者认为这是可以想象的途径，但 Linux 并不是用这种语言实现的，而且不能凭空认定换成普通垃圾回收器就一定提升性能。

<section class="lecture-slide rag-ppt" id="s3015" aria-labelledby="s3015-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3015-original" title="2020 课堂板书 50:15 · 找不到通往旧 E2 的入口，就可以 free 吗？"><img src="assets/screen.local/s081-23-s3015.webp" width="983" height="387" alt="2020 课堂板书 50:15：笔尖重新指向旧的 E2。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3015" title="从 50:15 打开原片（新标签页，原站可能有声音）" aria-label="从 50:15 打开原片（新标签页，原站可能有声音）"><time>50:15</time></a></div></header>
<div>
<h4 id="s3015-title">找不到通往旧 E2 的入口，就可以 free 吗？</h4>
<p>笔尖重新指向旧的 <code>E2</code>。从当前 <code>E1</code> 出发已经到不了那里，但另一个核的寄存器可能还装着 <code>E2</code> 的地址。判断能否释放，得把这些短暂的引用也包括进来。</p>
</div>
</div>
</div>
</section>

RCU 转而利用内核已经掌握的执行事件。目标是建立一对规则：约束读者在什么范围内使用指针，再让写者等一个足以证明这些使用已经结束的事件。这样无需让每一次读取向共享引用计数报到。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 15 页（非本次实拍）</summary><figure class="diagram" id="p15-original" title="2018 课件对照 p.15 · 可达性还包括读者已经取得的引用"><img src="assets/slides.local/s081-23-p15.webp" width="1800" height="1350" alt="2018 课件对照 p.15：页面先提旧副本，再提临界区里暂存在栈或寄存器中的指针。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=15" title="打开课表 PDF 第 15 页（新标签页）">2018 课件对照 · 第 15 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p15-title">可达性还包括读者已经取得的引用</h4>
<p>页面先提旧副本，再提临界区里暂存在栈或寄存器中的指针。把公开入口摘掉只解决一半问题；另一半要证明先前取得的引用不会继续被使用。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　用上下文切换证明旧读者已经离开

课堂给出第三条核心规则的两部分。

第一，读者不能把指向 RCU 数据的引用带过上下文切换。也就是说，在本课讨论的读侧临界区里，不能主动 `yield` 或睡眠，把 CPU 交给别的线程后再回来继续使用该指针。

第二，写者摘除旧节点后，推迟 `free`，直到每个核都至少经过一次上下文切换。由于任何旧引用都不能跨过这个事件，等所有核都经历它，摘除前可能存在的读者就一定已经结束相关访问。

<section class="lecture-slide rag-ppt" id="s3135" aria-labelledby="s3135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3135-original" title="2020 课堂板书 52:15 · 把读者的限制与写者的等待配在一起"><img src="assets/screen.local/s081-23-s3135.webp" width="1332" height="479" alt="2020 课堂板书 52:15：第一行约束 R：不能拿着受保护引用跨越上下文切换。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3135" title="从 52:15 打开原片（新标签页，原站可能有声音）" aria-label="从 52:15 打开原片（新标签页，原站可能有声音）"><time>52:15</time></a></div></header>
<div>
<h4 id="s3135-title">把读者的限制与写者的等待配在一起</h4>
<p>第一行约束 R：不能拿着受保护引用跨越上下文切换。第二行约束 W：先推迟释放，等每个核经过相应的切换。两行合起来才构成本课简化模型里的安全证明。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 16 页（非本次实拍）</summary><figure class="diagram" id="p16-original" title="2018 课件对照 p.16 · 若读者中途被抢占，证明断在哪儿？"><img src="assets/slides.local/s081-23-p16.webp" width="1800" height="1350" alt="2018 课件对照 p.16：先暂停在这道问题上：设线程 A 手里已有旧指针，刚被换下去；同一核改跑 B。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=16" title="打开课表 PDF 第 16 页（新标签页）">2018 课件对照 · 第 16 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p16-title">若读者中途被抢占，证明断在哪儿？</h4>
<p>先暂停在这道问题上：设线程 A 手里已有旧指针，刚被换下去；同一核改跑 B。若只记录 CPU 已切换过，A 恢复时会拿到什么？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 17 页（非本次实拍）</summary><figure class="diagram" id="p17-original" title="2018 课件对照 p.17 · CPU 换过线程，不必然等于旧读者结束"><img src="assets/slides.local/s081-23-p17.webp" width="1800" height="1350" alt="2018 课件对照 p.17：答案的关键是第二个圆点：被抢占的任务仍可能持有旧指针。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=17" title="打开课表 PDF 第 17 页（新标签页）">2018 课件对照 · 第 17 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p17-title">CPU 换过线程，不必然等于旧读者结束</h4>
<p>答案的关键是第二个圆点：被抢占的任务仍可能持有旧指针。禁止这种抢占是本例让两件事对应起来的办法；其他 RCU 实现可以另外追踪未结束的读者。</p>
</div>
</div>
</div>
</section>

等待可能达到毫秒量级或毫秒的一部分，所以这不是“免费删除”。不过读多写少是本讲前提，少量写者承担较高成本，可能换来大量读者的收益。

一个易理解、但并非最高效的实现是：让发起等待的线程短暂地在每个核上运行一次。它能在某核运行，说明该核至少完成了所需的调度切换。论文用这个方法说明 `synchronize_rcu()` 的基本正确性。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 18 页（非本次实拍）</summary><figure class="diagram" id="p18-original" title="2018 课件对照 p.18 · 看数组下标：读者只动本核的计数"><img src="assets/slides.local/s081-23-p18.webp" width="1800" height="1350" alt="2018 课件对照 p.18：两处 cpu_id() 让加减只落在当前核，计数还可表示嵌套深度。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=18" title="打开课表 PDF 第 18 页（新标签页）">2018 课件对照 · 第 18 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p18-title">看数组下标：读者只动本核的计数</h4>
<p>两处 <code>cpu_id()</code> 让加减只落在当前核，计数还可表示嵌套深度。下面 <code>run_on(cpu)</code> 是说明等待原理的简化写法，不是 Linux 在每个宽限期必须逐核运行同一线程。</p>
</div>
</div>
</div>
</section>

写者流程由此变成：修改结构、调用 `synchronize_rcu()`、再释放旧对象。要在摘链后等那些可能已拿到旧指针的读者结束，不能把摘链前很早发生过的切换当作证明。此后才开始、只会走新入口的读者不必全部消失。

> 编者注：课堂用不可抢占的简化模型解释宽限期。通用的判断是原有读侧临界区已经结束，不是所有配置的 Linux 都以每核恰好调度一次来判定。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　同步等待与异步回调

讲者沿时间顺序重述证明：先把 `E1->next` 指向新节点；此前可能取得旧指针的核，随后都经历一次合格的上下文切换。按读者规则，它们此时不能再持有旧对象的有效引用，所以旧节点才允许释放。

<section class="lecture-slide rag-ppt" id="s3255" aria-labelledby="s3255-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3255-original" title="2020 课堂板书 54:15 · 第二行是等待，第三行才是释放"><img src="assets/screen.local/s081-23-s3255.webp" width="1181" height="426" alt="2020 课堂板书 54:15：上面先写 E1-&gt;next = e，笔尖正指着 synchronize_rcu()。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3255" title="从 54:15 打开原片（新标签页，原站可能有声音）" aria-label="从 54:15 打开原片（新标签页，原站可能有声音）"><time>54:15</time></a></div></header>
<div>
<h4 id="s3255-title">第二行是等待，第三行才是释放</h4>
<p>上面先写 <code>E1-&gt;next = e</code>，笔尖正指着 <code>synchronize_rcu()</code>。如果把它移到提交之前，等待结束到提交之间仍可能有新读者拿到旧节点。</p>
</div>
</div>
</div>
</section>

`synchronize_rcu()` 的等待确实可能很长。写者稀少时，这未必影响整体性能；若调用者不想在这里停下来，还可以使用 `call_rcu`。

课堂把这个接口抽象为“回调函数加对象指针”：把未来要执行的释放动作交给 RCU，RCU 将它记到待处理列表后立即返回。后台记录各核的进展，确认相关旧读者结束，再用保存的参数调用回调。例如回调可以释放那个旧节点。

<section class="lecture-slide rag-ppt" id="s3385" aria-labelledby="s3385-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3385-original" title="2020 课堂板书 56:25 · 横线下的 call_rcu 是另一种选择"><img src="assets/screen.local/s081-23-s3385.webp" width="1206" height="546" alt="2020 课堂板书 56:25：横线上面是先等后释放，下面是把 old 与回调 cb 交给 RCU。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3385" title="从 56:25 打开原片（新标签页，原站可能有声音）" aria-label="从 56:25 打开原片（新标签页，原站可能有声音）"><time>56:25</time></a></div></header>
<div>
<h4 id="s3385-title">横线下的 call_rcu 是另一种选择</h4>
<p>横线上面是先等后释放，下面是把 <code>old</code> 与回调 <code>cb</code> 交给 RCU。横线表示替代方案，不是让写者在 <code>free(old)</code> 之后再安排释放同一对象。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 19 页（非本次实拍）</summary><figure class="diagram" id="p19-original" title="2018 课件对照 p.19 · 把接口分成保护、发布和等待三组"><img src="assets/slides.local/s081-23-p19.webp" width="1800" height="1350" alt="2018 课件对照 p.19：读侧入口和出口界定使用期；rcu_dereference 与 rcu_assign_pointer 处理取到和交出指针的顺序；synchronize_rcu 与 call_rcu 决定谁来等。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=19" title="打开课表 PDF 第 19 页（新标签页）">2018 课件对照 · 第 19 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p19-title">把接口分成保护、发布和等待三组</h4>
<p>读侧入口和出口界定使用期；<code>rcu_dereference</code> 与 <code>rcu_assign_pointer</code> 处理取到和交出指针的顺序；<code>synchronize_rcu</code> 与 <code>call_rcu</code> 决定谁来等。此页的回调参数记法是示意，顺序也与白板不同，不能拼成函数原型。</p>
</div>
</div>
</div>
</section>

异步只是把等待移走，并没有让旧内存立即可用。若更新不停地提交回调，等待列表可能增长很长，每个条目还关联一份尚未释放的对象。于是写者虽然返回得很快，系统却积压越来越多的待回收内存。讲者特别提醒，这种压力在极端情况下会耗尽内存；下一窗口继续强调这一代价。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　延迟释放不等于内容一致，临界区也不能任意变长

大量 `call_rcu` 可能把可用内存变成“已经不用、却尚未达到回收条件”的对象。讲者据此解释，为何不应只因接口立即返回，就忽略其后台成本。

<section class="lecture-slide rag-ppt" id="s3440" aria-labelledby="s3440-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3440-original" title="2020 课堂板书 57:20 · 排队的不只是一条回调记录"><img src="assets/screen.local/s081-23-s3440.webp" width="1110" height="259" alt="2020 课堂板书 57:20：old 被红笔反复划线，它还对应一份不能释放的旧对象。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3440" title="从 57:20 打开原片（新标签页，原站可能有声音）" aria-label="从 57:20 打开原片（新标签页，原站可能有声音）"><time>57:20</time></a></div></header>
<div>
<h4 id="s3440-title">排队的不只是一条回调记录</h4>
<p><code>old</code> 被红笔反复划线，它还对应一份不能释放的旧对象。若回收落后于提交，队列里每多一项，就可能多留一份这样的内存。</p>
</div>
</div>
</div>
</section>

**学生问：等待解决的是过早释放，可读者仍可能看见正在修改、尚未完整的新对象吧？**

讲者把三条规则重新分开：避免半改内容靠第一条，即不原地改旧节点，而是构造新节点后用单次指针写切换；初始化与发布的顺序由第二条保证；第三条才负责回收。学生确认，切换是一个原子的指针存储，而覆盖整个字符串不是。

<section class="lecture-slide rag-ppt" id="s3495" aria-labelledby="s3495-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3495-original" title="2020 纸面伪代码 58:15 · 在代码中分辨两类保证"><img src="assets/screen.local/s081-23-s3495.webp" width="491" height="305" alt="2020 纸面伪代码 58:15：在 rcu_assign_pointer 之前，写者已经给 e 填好内容和后继。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3495" title="从 58:15 打开原片（新标签页，原站可能有声音）" aria-label="从 58:15 打开原片（新标签页，原站可能有声音）"><time>58:15</time></a></div></header>
<div>
<h4 id="s3495-title">在代码中分辨两类保证</h4>
<p>在 <code>rcu_assign_pointer</code> 之前，写者已经给 <code>e</code> 填好内容和后继。<code>synchronize_rcu()</code> 出现在发布之后，它管的是还能否使用 <code>old</code>，并不负责补齐 <code>e</code> 的内容。</p>
</div>
</div>
</div>
</section>

**另一名学生问：读者不能切换线程，是否意味着临界区必须控制工作量，否则会长时间占用核？**

讲者回答，确实应保持短小。实际中，RCU 往往替换的是原先已被锁保护的短临界区；那些临界区原本就承受着缩短持锁时间的压力，因此通常不会突然变成长计算。尽管如此，限制是真实存在的，特别是不能在持有这类指针时执行可能让出 CPU 的操作。

## 逐行核对读者与写者的保护范围

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　读侧 API 实际做什么

一个典型禁例是持有 RCU 指针时发起磁盘读取，然后睡眠等待完成。问题不只是“时间长”，更是它跨越了本课禁止的调度边界。若要那样组织代码，就不能直接依赖当前这套生命周期规则。

课堂转到链表读者与替换首节点的伪代码。读者在遍历前调用 `rcu_read_lock()`，结束后调用 `rcu_read_unlock()`。名字里有 lock，但这里几乎不做普通互斥锁的工作。

讲者在此说得比早先的简写更精确：进入临界区时设置本地状态，使定时器中断**不触发抢占式上下文切换**；中断本身仍然可以发生。退出时恢复相应状态。为了支持嵌套，实际可以用计数，而不是单个布尔标志。

<section class="lecture-slide rag-ppt" id="s3719" aria-labelledby="s3719-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3719-original" title="2020 纸面伪代码 61:59 · 轮到读者：只在一对括号内借用节点"><img src="assets/screen.local/s081-23-s3719.webp" width="426" height="275" alt="2020 纸面伪代码 61:59：读链表的代码以 rcu_read_lock() 开始，以 rcu_read_unlock() 结束。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3719" title="从 61:59 打开原片（新标签页，原站可能有声音）" aria-label="从 61:59 打开原片（新标签页，原站可能有声音）"><time>61:59</time></a></div></header>
<div>
<h4 id="s3719-title">轮到读者：只在一对括号内借用节点</h4>
<p>读链表的代码以 <code>rcu_read_lock()</code> 开始，以 <code>rcu_read_unlock()</code> 结束。两处红记号之间没有修改全局读者计数的 CAS；本例限制的是这段期间能否发生抢占式切换。</p>
</div>
</div>
</div>
</section>

遍历时使用 `rcu_dereference` 取得需要遵循 RCU 访问规则的指针，再读取节点内容、走向下一个节点。课堂把它讲成“取指针加适当顺序约束”；并不是像普通读锁那样更新一个全局读者数。

<section class="lecture-slide rag-ppt" id="s3765" aria-labelledby="s3765-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3765-original" title="2020 纸面伪代码 62:45 · 红框所圈的动作与读锁入口不同"><img src="assets/screen.local/s081-23-s3765.webp" width="430" height="275" alt="2020 纸面伪代码 62:45：红框是 rcu_dereference(e)，下方才读取 e-&gt;x、再走 e-&gt;next。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3765" title="从 62:45 打开原片（新标签页，原站可能有声音）" aria-label="从 62:45 打开原片（新标签页，原站可能有声音）"><time>62:45</time></a></div></header>
<div>
<h4 id="s3765-title">红框所圈的动作与读锁入口不同</h4>
<p>红框是 <code>rcu_dereference(e)</code>，下方才读取 <code>e-&gt;x</code>、再走 <code>e-&gt;next</code>。纸面上初始化和推进都用 <code>e</code>，循环条件却印成 <code>while(p)</code>；按同一个游标理解，这是伪代码中的变量笔误。</p>
</div>
</div>
</div>
</section>

> 编者注：纸面演示的是步骤，不是可直接编译的内核源码。读侧应在取得共享入口和受保护的后继指针时用相应的 RCU 取指针操作，不能指望事后对局部副本调用宏就能约束先前的普通读取。

写侧仍必须先处理写者之间的互斥。本例用普通自旋锁，确保只有一个写者同时改变链表。RCU 没有替写者解决这个问题。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　替换表头的完整次序与指针逃逸

写者取得锁后，先把原首节点保存到 `old`，否则替换完成就不知道该回收谁。接着分配新节点 `e`，写好数据，把新节点的 `next` 设成旧首节点的后继。

<section class="lecture-slide rag-ppt" id="s3780" aria-labelledby="s3780-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3780-original" title="2020 纸面伪代码 63:00 · 从遍历切到替换表头，先留一份 old"><img src="assets/screen.local/s081-23-s3780.webp" width="511" height="433" alt="2020 纸面伪代码 63:00：上半是遍历，下半另起 replace the first list element。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）" aria-label="从 63:00 打开原片（新标签页，原站可能有声音）"><time>63:00</time></a></div></header>
<div>
<h4 id="s3780-title">从遍历切到替换表头，先留一份 old</h4>
<p>上半是遍历，下半另起 <code>replace the first list element</code>。这里要改的是 <code>head</code> 本身，不是前面例子的 <code>E1-&gt;next</code>。<code>old = head</code> 必须发生在换表头之前，否则回收时找不到旧对象。</p>
</div>
</div>
</div>
</section>

通过 `rcu_assign_pointer` 发布新表头，初始化与提交之间的顺序由该接口处理。随后可以释放写者锁；保存着的 `old` 仍不能立刻释放。要先执行 `synchronize_rcu()`，等可能拿到旧表头的读者完成，最后才 `free(old)`。

<section class="lecture-slide rag-ppt" id="s3839" aria-labelledby="s3839-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3839-original" title="2020 纸面伪代码 63:59 · 赋给新节点的是旧首节点的后继"><img src="assets/screen.local/s081-23-s3839.webp" width="496" height="227" alt="2020 纸面伪代码 63:59：对照红框 old 与下划线 head-&gt;next。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3839" title="从 63:59 打开原片（新标签页，原站可能有声音）" aria-label="从 63:59 打开原片（新标签页，原站可能有声音）"><time>63:59</time></a></div></header>
<div>
<h4 id="s3839-title">赋给新节点的是旧首节点的后继</h4>
<p>对照红框 <code>old</code> 与下划线 <code>head-&gt;next</code>。如果写成 <code>e-&gt;next = head</code> 就是普通头插，而这里要替换首节点。余下节点不复制，<code>rcu_assign_pointer</code> 改变它们前面的入口。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3878" aria-labelledby="s3878-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3878-original" title="2020 纸面伪代码 64:38 · 自旋锁先松开，宽限期随后才结束"><img src="assets/screen.local/s081-23-s3878.webp" width="521" height="292" alt="2020 纸面伪代码 64:38：release(lock) 与后两行之间留了空行。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3878" title="从 64:38 打开原片（新标签页，原站可能有声音）" aria-label="从 64:38 打开原片（新标签页，原站可能有声音）"><time>64:38</time></a></div></header>
<div>
<h4 id="s3878-title">自旋锁先松开，宽限期随后才结束</h4>
<p><code>release(lock)</code> 与后两行之间留了空行。普通锁在这里排斥其他写者；解锁不能证明旧读者已经离开，还须等 <code>synchronize_rcu()</code> 返回，最后才轮到 <code>free(old)</code>。</p>
</div>
</div>
</div>
</section>

> 编者注：纸面把发布写成 `rcu_assign_pointer(&head, e)`，用地址说明改的是哪一个槽位。Linux 宏的第一个实参是要赋值的指针变量，写作 `rcu_assign_pointer(head, e)`。还要假设原链非空、分配成功。

接下来讲者强调一个接口约束：在读侧临界区中可以使用节点，但不能在退出临界区后，简单把该节点或节点内部字符串的裸指针返回给任意调用者。那样调用者可能被抢占或睡眠，而你已经失去了保护其生命周期的依据。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　能返回副本，不能无保护地返回内部地址

**学生问：那是否连“读取第 i 个节点的值”这样的接口都无法实现？**

<section class="lecture-slide rag-ppt" id="s3985" aria-labelledby="s3985-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3985-original" title="2020 纸面伪代码 66:25 · 临界区结束的那一行就是借用期限"><img src="assets/screen.local/s081-23-s3985.webp" width="461" height="282" alt="2020 纸面伪代码 66:25：左侧括线一直落到读侧解锁处。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=3985" title="从 66:25 打开原片（新标签页，原站可能有声音）" aria-label="从 66:25 打开原片（新标签页，原站可能有声音）"><time>66:25</time></a></div></header>
<div>
<h4 id="s3985-title">临界区结束的那一行就是借用期限</h4>
<p>左侧括线一直落到读侧解锁处。下划线标出取值的位置：若返回的是指向这个字段的地址，调用者稍后再读时，这段保护已经结束。</p>
</div>
</div>
</div>
</section>

讲者区分值与地址。可以在读侧临界区里复制字符串，再把独立副本交给调用者；不能随便返回仍位于 RCU 节点内部的那个字符串地址。后者仍依赖旧节点继续存在，退出临界区后就没有这份保证。

<section class="lecture-slide rag-ppt" id="s4035" aria-labelledby="s4035-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4035-original" title="2020 纸面伪代码 67:15 · 圈住的是 x，能带走的也只能是独立的值"><img src="assets/screen.local/s081-23-s4035.webp" width="474" height="282" alt="2020 纸面伪代码 67:15：读者仍在括线内时就可以复制 e-&gt;x 的内容。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4035" title="从 67:15 打开原片（新标签页，原站可能有声音）" aria-label="从 67:15 打开原片（新标签页，原站可能有声音）"><time>67:15</time></a></div></header>
<div>
<h4 id="s4035-title">圈住的是 x，能带走的也只能是独立的值</h4>
<p>读者仍在括线内时就可以复制 <code>e-&gt;x</code> 的内容。若它表示字符串，要复制字符到自己拥有的存储中，而不是只抄下地址；这样解锁后使用副本才不依赖原节点。</p>
</div>
</div>
</div>
</section>

当然，也可以设计更复杂的约定，让调用者负责保持保护范围，但不能把普通查找函数的返回值默认当作长期有效引用。当前课堂例子强调的是最简单的、临界区内完成使用的方式。

讲者随后回到性能：RCU 近乎消除了读取中的同步开销，不是消除了业务工作。一条十亿节点的链表仍要很久才能扫描完，那是读取量本身造成的。设置本地读侧状态、执行必要的访问顺序机制也有成本，只是比争抢共享锁低得多。

写者则既要保留原来的锁，还要构造替代对象、等待回收条件。`synchronize_rcu()` 内部可以让出 CPU，不一定一直自旋，但从调用到返回的经过时间仍可能很长。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　性能必须看工作负载；多插槽机器的共享内存

若读侧操作很短、读很多而写很少，RCU 的收益可能非常明显；若写入频繁，反而可能更慢。因此把一个内核子系统改成 RCU 后，必须用不同负载测量，不能仅凭接口名字判断性能。

<section class="lecture-slide rag-ppt" id="s4155" aria-labelledby="s4155-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4155-original" title="2020 纸面伪代码 69:15 · 对比上下两条括线的长度还不够"><img src="assets/screen.local/s081-23-s4155.webp" width="564" height="605" alt="2020 纸面伪代码 69:15：读者的括线止于读侧解锁，写者的括线止于普通锁释放。" /></figure>
<div><span>2020 纸面伪代码</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4155" title="从 69:15 打开原片（新标签页，原站可能有声音）" aria-label="从 69:15 打开原片（新标签页，原站可能有声音）"><time>69:15</time></a></div></header>
<div>
<h4 id="s4155-title">对比上下两条括线的长度还不够</h4>
<p>读者的括线止于读侧解锁，写者的括线止于普通锁释放。下方大箭头指向括线外的 <code>synchronize_rcu()</code>，这段时间仍要算进一次同步更新的延迟。</p>
</div>
</div>
</div>
</section>

**学生提出一个旁支问题：多核原子操作依赖共享内存；如果机器实际上有多套 RAM，如何统一？**

讲者先区分程序员可见的逻辑模型与物理布局。在本课讨论的普通多核机器上，硬件呈现一个所有核可访问的共享物理内存空间。但物理上未必是一组均匀连接的 RAM。

例如一个处理器芯片有 32 个核，要构造 64 核机器，可以在主板上装两个芯片。为了让本地内存访问快，每个芯片附近连接自己的 RAM，通过宽数据通道访问。于是会出现一个芯片上的代码需要读取另一个芯片旁边内存的情况。

<section class="lecture-slide rag-ppt" id="s4305" aria-labelledby="s4305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4305-original" title="2020 课堂板书 71:45 · 先在纸上分清两块芯片"><img src="assets/screen.local/s081-23-s4305.webp" width="380" height="503" alt="2020 课堂板书 71:45：右边画了两个独立的 CHIP 方框。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4305" title="从 71:45 打开原片（新标签页，原站可能有声音）" aria-label="从 71:45 打开原片（新标签页，原站可能有声音）"><time>71:45</time></a></div></header>
<div>
<h4 id="s4305-title">先在纸上分清两块芯片</h4>
<p>右边画了两个独立的 <code>CHIP</code> 方框。这里每一框可以装很多核；不要把它们和前面演算读锁时单个 core 的小框混作同一层。</p>
</div>
</div>
</div>
</section>

课堂画出两个 CPU 芯片、各自的 RAM，并开始说明芯片之间的高速互连如何让这个物理布局仍呈现共享内存的编程模型。

## 多插槽、写密集数据与旧版本问答

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　远端内存访问与 RCU 的适用边界

芯片知道哪些物理地址属于本地 RAM，哪些属于另一端。访问远端地址时，它经互连发出请求，让对端读取其 RAM，再把结果送回来。四插槽等更复杂布局也遵循类似思路；背后有大量工程工作，才能把直观的共享内存抽象映射到真实硬件连接上。

<section class="lecture-slide rag-ppt" id="s4358" aria-labelledby="s4358-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4358-original" title="2020 课堂板书 72:38 · 远端地址要多走一段芯片间互连"><img src="assets/screen.local/s081-23-s4358.webp" width="361" height="628" alt="2020 课堂板书 72:38：两个 CHIP 外侧各有一块本地 RAM，中间用红线连起来。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4358" title="从 72:38 打开原片（新标签页，原站可能有声音）" aria-label="从 72:38 打开原片（新标签页，原站可能有声音）"><time>72:38</time></a></div></header>
<div>
<h4 id="s4358-title">远端地址要多走一段芯片间互连</h4>
<p>两个 <code>CHIP</code> 外侧各有一块本地 RAM，中间用红线连起来。若上方的核访问下方 RAM，地址仍属于同一个物理地址空间，但请求和数据都要穿过这条连接。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4395" aria-labelledby="s4395-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4395-original" title="2020 课堂板书 73:15 · 插槽可以再加，物理距离却没有消失"><img src="assets/screen.local/s081-23-s4395.webp" width="551" height="617" alt="2020 课堂板书 73:15：右边又补了两个较淡的框。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4395" title="从 73:15 打开原片（新标签页，原站可能有声音）" aria-label="从 73:15 打开原片（新标签页，原站可能有声音）"><time>73:15</time></a></div></header>
<div>
<h4 id="s4395-title">插槽可以再加，物理距离却没有消失</h4>
<p>右边又补了两个较淡的框。把更多插槽连在一起，仍能给软件呈现共享地址空间；这不等于访问任一物理地址的延迟都相同。</p>
</div>
</div>
</div>
</section>

学生表示这个物理背景解答了疑问。讲者回到 RCU：它不是所有锁瓶颈的通用替代品。

首先，RCU 不加速写入，通常还使写入更复杂，所以需要读显著多于写。其次，不能把本课这种受保护引用跨越睡眠；如果确实需要睡眠，可以在醒来后重新进入读侧临界区并重新查找，但对象可能已经不存在，代码必须面对这一事实。

再次，最直接的方案要求更新能靠一次提交指针发布，不能任意原地改共享对象。链表、树等容易解释，其他结构可能需要额外设计。讲者提到论文还讨论 sequence locks 等更复杂方案，但本次课堂没有逐步展开其实现；相关课外内容见「课程资料」§5。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　旧数据语义，以及写多读少时的分区

另一个限制是读者可能继续看到旧版本。某个读者在替换前拿到旧对象地址，之后可以在自己的合法临界区里继续读它。相对于现代机器的指令速度，这段时间可能并不短；RCU 本身不是“所有读者立刻转向最新对象”的机制。

讲者认为许多场景允许这种并发重叠，但也坦承，论文提及某些必须更严格处理旧对象的例子，自己并没有在课堂上完全解释其业务要求。这里不把未解释的例子包装成已完成的课堂推导。

接着问题反过来：若共享数据主要被写，该怎么办？最有力的办法是重新组织数据，消除不必要的共享；次之是使常见操作只访问本核的半私有分区。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开 2018 课件第 4 页（非本次实拍）</summary><figure class="diagram" id="p04-original" title="2018 课件对照 p.4 · 减少共享也会有代价"><img src="assets/slides.local/s081-23-p04.webp" width="1800" height="1350" alt="2018 课件对照 p.4：这页从大锁写到细粒度锁，再列 FOS 和 Barrelfish 等研究系统。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">2018 课件对照 · 第 4 页</a><span>Adam Belay · 6.828</span></div></header>
<div>
<h4 id="p04-title">减少共享也会有代价</h4>
<p>这页从大锁写到细粒度锁，再列 FOS 和 Barrelfish 等研究系统。末行把负载均衡列为挑战：拆成局部资源后，某个核缺资源时，别的核可能仍有富余。</p>
</div>
</div>
</div>
</section>

课程 locking 实验的内存分配器就是例子：把一条全局空闲链表拆成每核空闲链表，常见分配和释放只修改本核的那一份，只有资源不足才去看别的核。Linux 的分配器和调度队列也有类似方向。讲者是在回顾已有实验思想，本讲没有现场运行或布置新的 RCU 实验。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　把代价移到少见操作；RCU 总结与旧值追问

对调度器，每个核通常从自己的线程队列取工作，没工作时才到别的核寻找。对统计计数器，如果增加次数远多于读取总数，也可以让每个核维护一份计数：频繁的更新只改本地状态，少见的读取则获取各份计数并求和。

这样做使写入快、全局读取慢，恰好与 RCU 把成本放在写侧的方向相反。没有一种技巧对所有访问比例都最好；关键是让高频操作避免跨核共享写，把协调成本推给低频操作。

讲者总结，Linux 中有大量读密集的内核数据，因此 RCU 的适用面很广。其重要突破是让读者摆脱普通锁以及与之相伴的共享写入，还允许读者在更新过程中继续执行。使这一切成立的关键，是类似垃圾回收的 **grace period，宽限期**：旧对象必须等到相关读者不可能继续使用后再释放。

**学生在总结后追问：读者在临界区里不就是读当时的数据，读完离开吗？为什么还要特别说“旧数据”？** 这个提问触发了最后一轮细致的时间顺序解释。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　发布已经完成，重叠读者仍可能读取旧对象

讲者先用普通直觉说明疑惑：如果代码把某值改成一，再输出“完成”，之后有人仍读到修改前的值，似乎很奇怪。RCU 的版本替换需要更仔细地区分时间点。

<section class="lecture-slide rag-ppt" id="s4895" aria-labelledby="s4895-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4895-original" title="2020 课堂板书 81:35 · 先看最容易误解的两行"><img src="assets/screen.local/s081-23-s4895.webp" width="663" height="256" alt="2020 课堂板书 81:35：上方写 x = 1，紧接 print “done”。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4895" title="从 81:35 打开原片（新标签页，原站可能有声音）" aria-label="从 81:35 打开原片（新标签页，原站可能有声音）"><time>81:35</time></a></div></header>
<div>
<h4 id="s4895-title">先看最容易误解的两行</h4>
<p>上方写 <code>x = 1</code>，紧接 <code>print “done”</code>。这是讲者引出问题的直觉例子：若说写完了，为什么稍后还能读到旧值？接下来要把一次赋值改成一次对象替换。</p>
</div>
</div>
</div>
</section>

设链表中的一个节点原先装着一，写者构造装着二的新节点并发布替换。一个读者在替换前已取得旧节点指针，但尚未读取其中的值。写者完成发布并宣布“完成”后，这个读者才继续读取自己保存的旧节点，读到的仍是一。

<section class="lecture-slide rag-ppt" id="s4932" aria-labelledby="s4932-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4932-original" title="2020 课堂板书 82:12 · 把赋值换成从 1 到 2 的节点替换"><img src="assets/screen.local/s081-23-s4932.webp" width="892" height="294" alt="2020 课堂板书 82:12：上面变成了把链表中的 1 换成 2，下面仍然打印 done。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4932" title="从 82:12 打开原片（新标签页，原站可能有声音）" aria-label="从 82:12 打开原片（新标签页，原站可能有声音）"><time>82:12</time></a></div></header>
<div>
<h4 id="s4932-title">把赋值换成从 1 到 2 的节点替换</h4>
<p>上面变成了把链表中的 1 换成 2，下面仍然打印 <code>done</code>。这两行没有写等待宽限期，只说明新入口已经发布；重叠的读者可能更早就取得了旧指针。</p>
</div>
</div>
</div>
</section>

这不是加一个内存屏障就能解决的问题：读者访问的确实是旧对象，不是新对象的初始化没有传播。旧对象被刻意保留，正是为了让这个访问安全。

**学生确认：也就是说，读取开始得比替换早，只是实际读内容比较慢？** 讲者答是。二者本来重叠，大多数应用不能要求任意重叠操作都有唯一确定顺序，因此通常可以接受；但具体接口若有更强要求，就需要额外处理。讲者再次说明，对论文某个旧值引发实际问题的例子，自己此刻没有完全理解。

<section class="lecture-slide rag-ppt" id="s4995" aria-labelledby="s4995-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4995-original" title="2020 课堂板书 83:15 · 两次读取不在同一时刻"><img src="assets/screen.local/s081-23-s4995.webp" width="1221" height="431" alt="2020 课堂板书 83:15：右下新增 e-&gt;x，它与左边的 done 分开摆放。" /></figure>
<div><span>2020 课堂板书</span><a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=4995" title="从 83:15 打开原片（新标签页，原站可能有声音）" aria-label="从 83:15 打开原片（新标签页，原站可能有声音）"><time>83:15</time></a></div></header>
<div>
<h4 id="s4995-title">两次读取不在同一时刻</h4>
<p>右下新增 <code>e-&gt;x</code>，它与左边的 <code>done</code> 分开摆放。读者可以先取得 <code>e</code>，等写者换完入口才解引用。它所读的是原节点的 1，而不是在新节点中读出了一个未传播的值。</p>
</div>
</div>
</div>
</section>

> 编者注：这里的“完成”指发布新版本，不应与“同步等待宽限期已经返回”混淆；后者会保证对应的旧读侧临界区已结束。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　RCU 的名字、自旋锁竞争与分布式锁

学生询问 read-copy update 的名字是否来自第一条“复制后更新”的想法，讲者表示自己的理解是这样：先读出旧状态、创建副本，再发布替换，而不是原地覆盖。

**另一名学生问：前面说读写锁争抢导致缓存一致性开销，自旋锁难道没有同样问题？它如何解决？**

讲者回答，普通 xv6 式自旋锁并没有自动解决。竞争少时，它非常快；很多核同时争抢时，它可以非常慢。确实存在扩展性更好的锁，但高负载下更好，可能要付出低负载开销较大的代价。多核同步的性能取舍没有简单的万能答案。

**学生最后问：锁能不能跨越不同系统，例如多台服务器？**

讲者肯定这种做法存在。分布式数据库把数据放在多台服务器上，一项事务若要访问不同服务器的数据，就可能需要从多处取得锁。还有一些系统尝试在独立机器之间模拟共享内存：访问远端机器的数据时，由基础设施负责发送请求并取回内存内容。

讨论没有把单机 RCU 直接扩展成分布式协议，而是在回答“跨机器同步是否存在”这个问题。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/KUwyCGMTeq8?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–88:06　跨机器通信的代价与结束

模拟分布式共享内存的一种动机，是在工作站集群上运行原有并行程序，替代昂贵的大型共享内存机器。要让这件事可行，锁与内存访问需要适应远高于本机缓存访问的通信成本，研究者因此设计了不同的协调方式。

讲者指出，跨机器时减少通信与同步成本的压力只会更大，实际技术也往往不完全等同于本讲的单机方法。随后询问是否还有问题，学生致谢，讲者回应，课程结束。

## 课后书面对照｜2018 年《Kernel Scalability》

**2020 年实录到此结束。** 下面回到 2018 年第 5 页的议程，再读第 21–35 页。商品计价是另一套例子；每核引用计数的模式转换与可扩展交换律是旧课件后半的独立议题。以下没有对应的课堂时码。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="2018 课件对照 p.5 · 先看 2018 年的三项议程"><img src="assets/slides.local/s081-23-p05.webp" width="1800" height="1350" alt="2018 课件对照 p.5：第一项 RCU 与刚才的 2020 年课堂直接相关。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">2018 课件对照 · 第 5 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p05-title">先看 2018 年的三项议程</h4>
<p>第一项 RCU 与刚才的 2020 年课堂直接相关。后两项是每核引用计数和可扩展交换律。2020 年提过每核统计计数，却没有逐步讲解这里的引用计数模式转换和交换律。</p>
</div>
</div>
</div>
</section>

**2018 年第 21–25 页 · 商品的两项价格数据，怎样只换一次版本？**

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="2018 课件对照 p.21 · 另换一个对象：商品的价格和折扣"><img src="assets/slides.local/s081-23-p21.webp" width="1800" height="1350" alt="2018 课件对照 p.21：item_t 同时装有 price 和 discount。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=21" title="打开课表 PDF 第 21 页（新标签页）">2018 课件对照 · 第 21 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p21-title">另换一个对象：商品的价格和折扣</h4>
<p><code>item_t</code> 同时装有 <code>price</code> 和 <code>discount</code>。若把它们分别原地改写，读者可能把新价格减去旧折扣。目标是一次结算使用同一版商品里的两个字段。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="2018 课件对照 p.22 · 只取一次商品指针，返回计算结果"><img src="assets/slides.local/s081-23-p22.webp" width="1800" height="1350" alt="2018 课件对照 p.22：get_cost 在临界区中只取一次 item，把指针放进 p，然后两次都通过 p 读字段。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=22" title="打开课表 PDF 第 22 页（新标签页）">2018 课件对照 · 第 22 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p22-title">只取一次商品指针，返回计算结果</h4>
<p><code>get_cost</code> 在临界区中只取一次 <code>item</code>，把指针放进 <code>p</code>，然后两次都通过 <code>p</code> 读字段。解锁后返回的是局部变量 <code>cost</code>，没有交出 <code>p</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="2018 课件对照 p.23 · 写者复制整条商品记录，再同时发布两项变化"><img src="assets/slides.local/s081-23-p23.webp" width="1800" height="1350" alt="2018 课件对照 p.23：先在 item_lock 下取出 oldp，把它复制到 newp，在新对象中填写两个字段。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=23" title="打开课表 PDF 第 23 页（新标签页）">2018 课件对照 · 第 23 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p23-title">写者复制整条商品记录，再同时发布两项变化</h4>
<p>先在 <code>item_lock</code> 下取出 <code>oldp</code>，把它复制到 <code>newp</code>，在新对象中填写两个字段。发布后解锁，等宽限期过去才释放旧对象。图中写作 <code>rcu_synchronize()</code>，按本套课件第 18、19 页及 2020 年提纲应读 <code>synchronize_rcu()</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="2018 课件对照 p.24 · 避免一次引用计数需要什么前提？"><img src="assets/slides.local/s081-23-p24.webp" width="1800" height="1350" alt="2018 课件对照 p.24：页面把链表、哈希表、等待并行工作和省略引用计数放在一起。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=24" title="打开课表 PDF 第 24 页（新标签页）">2018 课件对照 · 第 24 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p24-title">避免一次引用计数需要什么前提？</h4>
<p>页面把链表、哈希表、等待并行工作和省略引用计数放在一起。最后一项只适用于能把引用限制在受保护期间的用法；要跨越很长时间持有对象，仍需另外管理寿命。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="2018 课件对照 p.25 · 回到第 6 页的三个目标"><img src="assets/slides.local/s081-23-p25.webp" width="1800" height="1350" alt="2018 课件对照 p.25：并行读、空间和执行时间各占一项。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=25" title="打开课表 PDF 第 25 页（新标签页）">2018 课件对照 · 第 25 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p25-title">回到第 6 页的三个目标</h4>
<p>并行读、空间和执行时间各占一项。单个 RCU 指针可以和普通指针一样大，但旧版本必须暂留；读端省下的同步成本，也不能抵消所有负载上的分配、复制和等待。</p>
</div>
</div>
</div>
</section>

**2018 年第 26–31 页 · 把共享引用计数拆到各核，怎样安全地合回来？**

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="2018 课件对照 p.26 · 这一次要知道的是真实持有数"><img src="assets/slides.local/s081-23-p26.webp" width="1800" height="1350" alt="2018 课件对照 p.26：引用计数记录对象还有多少有效引用。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=26" title="打开课表 PDF 第 26 页（新标签页）">2018 课件对照 · 第 26 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p26-title">这一次要知道的是真实持有数</h4>
<p>引用计数记录对象还有多少有效引用。在遵守取得和释放协议的前提下，降至零才能销毁对象。页中的 true sharing 表示大家确实要改同一个计数，不只是两个变量碰巧在同一缓存行。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="2018 课件对照 p.27 · 最后一次 put 有特殊责任"><img src="assets/slides.local/s081-23-p27.webp" width="1800" height="1350" alt="2018 课件对照 p.27：上面的 kref_get 增加已有对象的引用，警告行提示不能从已经为零的对象随意取得新引用。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=27" title="打开课表 PDF 第 27 页（新标签页）">2018 课件对照 · 第 27 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p27-title">最后一次 put 有特殊责任</h4>
<p>上面的 <code>kref_get</code> 增加已有对象的引用，警告行提示不能从已经为零的对象随意取得新引用。下面的 <code>ATOMIC_DEC_AND_TEST</code> 把减一和检测归零合成一个操作，只有观察到这次归零的人调用 <code>release</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="2018 课件对照 p.28 · 假设两个核都只读对象内容"><img src="assets/slides.local/s081-23-p28.webp" width="1800" height="1350" alt="2018 课件对照 p.28：这张提问页故意不列答案。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=28" title="打开课表 PDF 第 28 页（新标签页）">2018 课件对照 · 第 28 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p28-title">假设两个核都只读对象内容</h4>
<p>这张提问页故意不列答案。沿上一页的代码，让两核各取一次引用、读完再各放一次：对象内容未动，计数却已经有四次读改写。它们会争用哪一条缓存行？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="2018 课件对照 p.29 · 读内容与拥有计数所在的缓存行是两回事"><img src="assets/slides.local/s081-23-p29.webp" width="1800" height="1350" alt="2018 课件对照 p.29：不论 get 还是 put，都要取得计数所在行的修改权。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=29" title="打开课表 PDF 第 29 页（新标签页）">2018 课件对照 · 第 29 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p29-title">读内容与拥有计数所在的缓存行是两回事</h4>
<p>不论 <code>get</code> 还是 <code>put</code>，都要取得计数所在行的修改权。若两个核交替操作，这条缓存行的所有权便可能来回转移；代价与业务对象是否只读无关。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="2018 课件对照 p.30 · 拆成本地增减，再切回共享计数"><img src="assets/slides.local/s081-23-p30.webp" width="1800" height="1350" alt="2018 课件对照 p.30：先用每核数组分担高频的 get 和 put。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=30" title="打开课表 PDF 第 30 页（新标签页）">2018 课件对照 · 第 30 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p30-title">拆成本地增减，再切回共享计数</h4>
<p>先用每核数组分担高频的 <code>get</code> 和 <code>put</code>。<code>percpu_ref_kill</code> 指的是退出本地计数模式，不是立即销毁对象。只有大多数增减发生在这次转换之前，额外空间和转换成本才容易摊薄。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="2018 课件对照 p.31 · 为什么转换前先垫一笔计数？"><img src="assets/slides.local/s081-23-p31.webp" width="1800" height="1350" alt="2018 课件对照 p.31：照编号读：先给共享计数加上偏置，再置转换标志，等可能仍走旧路径的操作离开。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=31" title="打开课表 PDF 第 31 页（新标签页）">2018 课件对照 · 第 31 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p31-title">为什么转换前先垫一笔计数？</h4>
<p>照编号读：先给共享计数加上偏置，再置转换标志，等可能仍走旧路径的操作离开。随后把每核余额合入共享计数，扣回偏置；在合并完成前，不能把暂时的零误判为最后一个引用离开。</p><p>这里同样把 <code>synchronize_rcu()</code> 的两个词写反了。等待的作用是让旧路径结束；它本身不会替程序加总计数。</p>
</div>
</div>
</div>
</section>

**2018 年第 32–35 页 · 如果次序不重要，接口为什么还要规定它？**

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="2018 课件对照 p.32 · 从两个例子转向接口本身"><img src="assets/slides.local/s081-23-p32.webp" width="1800" height="1350" alt="2018 课件对照 p.32：这一页问能否把任何程序都做成可扩展的。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=32" title="打开课表 PDF 第 32 页（新标签页）">2018 课件对照 · 第 32 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p32-title">从两个例子转向接口本身</h4>
<p>这一页问能否把任何程序都做成可扩展的。先别从实现中的锁下结论：如果换一种实现仍要向调用者保证相同的返回结果，哪些操作确实必须区分先后？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="2018 课件对照 p.33 · 可交换是关于可观察结果的条件"><img src="assets/slides.local/s081-23-p33.webp" width="1800" height="1350" alt="2018 课件对照 p.33：在给定情境里调换操作顺序，若每个调用者得到的结果和后续可观察行为都不变，规则指出可以有无冲突的实现。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=33" title="打开课表 PDF 第 33 页（新标签页）">2018 课件对照 · 第 33 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p33-title">可交换是关于可观察结果的条件</h4>
<p>在给定情境里调换操作顺序，若每个调用者得到的结果和后续可观察行为都不变，规则指出可以有无冲突的实现。它说的是存在性，不保证现成实现就没有共享写；反过来也不能仅凭不满足这条规则断言必然慢。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="2018 课件对照 p.34 · 两个 open 为什么不能随意交换？"><img src="assets/slides.local/s081-23-p34.webp" width="1800" height="1350" alt="2018 课件对照 p.34：设两个线程共用描述符表，最小可用槽是 3 和 4。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=34" title="打开课表 PDF 第 34 页（新标签页）">2018 课件对照 · 第 34 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p34-title">两个 open 为什么不能随意交换？</h4>
<p>设两个线程共用描述符表，最小可用槽是 3 和 4。即便打开不同文件，谁先执行谁拿到 3；换序会改变各自的返回值。若接口允许分配任一空闲槽，就可以再考虑不同线程分区取号。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="2018 课件对照 p.35 · 把三条结论放回各自的适用条件"><img src="assets/slides.local/s081-23-p35.webp" width="1800" height="1350" alt="2018 课件对照 p.35：RCU 让短时只读访问少做同步，代价落在更新与延迟回收；每核引用计数用空间换取局部操作；交换律则从接口判断哪里有机会避免冲突。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf#page=35" title="打开课表 PDF 第 35 页（新标签页）">2018 课件对照 · 第 35 页</a><span>课后书面对照 · 无录像时码</span></div></header>
<div>
<h4 id="p35-title">把三条结论放回各自的适用条件</h4>
<p>RCU 让短时只读访问少做同步，代价落在更新与延迟回收；每核引用计数用空间换取局部操作；交换律则从接口判断哪里有机会避免冲突。页上的“零成本”指额外同步趋近于零，不包含真正的遍历和计算。</p>
</div>
</div>
</div>
</section>

## 来源、校订与覆盖说明

- V23：Robert Morris，*6.S081 Fall 2020 Lecture 23: RCU*，David Morejon 频道，2020-12-07 上传，视频 ID `KUwyCGMTeq8`，时长 5286 秒。本文根据原语言英文自动字幕自主组织，不逐句复制或机械翻译英文。
- 共读取 2369 条非空字幕，起点 00:05.440，原始末尾 88:06.120；最后窗口按视频 88:06 封顶。开头 5.440 秒没有字幕，不据此补造发言；中间停顿与 ASR 的 `[Music]` 标记未当作课程内容。
- 专名及 API 以 2020 [课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-rcu.txt)、[答疑](https://pdos.csail.mit.edu/6.S081/2020/lec/rcu-faq.txt)与[指定论文](https://pdos.csail.mit.edu/6.S081/2020/readings/rcu-decade-later.pdf)核对：ASR 的 `rights` 多数实际为 writes，`freeze` 多数为 frees，`rc/rcu/recopy` 按语境校订为 RCU。提问者统一匿名，未推定身份。
- **2018 年书面对照**：Adam Belay，*Kernel Scalability*，[MIT 6.828 原课件](https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf)，共 35 页。2020 课表标注为 2018 slides；2020 同名 PDF 链接在课程存档中记为 404，故各页直连 2018 原件。这些页的中文说明不是 2020 年的课堂发言。
- 46:21–48:18 的读者依赖顺序追问，以及约 75:50、83:42 对旧值业务例子的保留意见，均保留讲者不确定性；补充解释单独放在编者注或课程资料。
- 官方提纲包含 NMI、IP options 与更高效的宽限期实现等内容，本次录像没有逐项讲完。它们不补写进课堂时间轴，课外阅读见[课程资料](#/c/mit-6.s081-2020/lec/lec23?v=materials)。

- **画面与定位**：MIT 6.S081 Fall 2020，[第 23 讲实录](https://youtu.be/KUwyCGMTeq8)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
