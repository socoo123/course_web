---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 12: Cache Consistency: Frangipani；视频 jPrUxfIcWWs 的英文原语言自动字幕
video: Lecture 12: Cache Consistency: Frangipani · 87:58 · MIT 6.824: Distributed Systems · 上传日期 2021-04-06
license: 本视频独立查询为 Creative Commons Attribution license (reuse allowed)，具体版本未明；本文为自主中文逐段整理译述。
status: 对照 2021 录像的 27 个课堂定格，未核音。全部 2198 条字幕已顺序文本阅读，整理为 33 个时间段，含课后问答。板上的消息顺序、故障位置和版本比较与口述分列。66 分钟附近进入分组，72:21.840 出现返场话语，期间稀疏识别不能恢复讨论。字幕并集有 147 处间隙，共 653.148 秒，最长 166.071 秒，不代表静音；首条始于 00:01.280，末条结束 87:59.920，比整数片长超出 1.920 秒，保留原件。
---

# Frangipani：一台工作站改了文件，另一台怎么知道？

<style>
.reading :not(pre) > code {overflow-wrap:anywhere}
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
</style>

把 `d/f` 这个名字记到下课。第一次出现，它和 `d/g` 争同一个目录；第二次，创建走到一半，工作站出了故障；最后，旧日志里删除的那个 `d/f`，和别人刚创建的同名文件还算不算同一个？

可从[交锁的最后两支箭头](#/c/mit-6.824-2021/lec/lec12?v=draft&section=s1812)、[日志和正式位置](#/c/mit-6.824-2021/lec/lec12?v=draft&section=s2689)或[版本判据](#/c/mit-6.824-2021/lec/lec12?v=draft&section=s4592)接着读。

## 文件系统搬到工作站以后

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 借一个文件系统学习三种反复出现的机制

讲师向各个时区的同学问好。今天讨论 1997 年的 Frangipani，背景是网络文件系统：像 Athena 的 AFS，或者用较现代的 Dropbox 作共享文件的直觉类比，目的都是让一组用户访问共同的文件。

Frangipani 本身并没有在 DEC 之外广泛使用。读这篇论文主要是理解三件事：缓存一致性协议、分布式锁、分布式崩溃恢复。后面几周的复杂事务系统还会使用这些思想，这一讲是比较温和的入口。

<section class="lecture-slide rag-ppt" id="s0109" aria-labelledby="s0109-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0109-original" title="课堂板书 01:49 · 三个问题，共用同一次交接"><img src="assets/screen/mit-6824-12-t0109.webp" width="1703" height="945" alt="课堂板书 01:49：Frangipani 1997 标题下列出缓存一致性、分布式锁和分布式故障恢复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=109" title="从 01:49 打开原片（新标签页，原站可能有声音）" aria-label="从 01:49 打开原片（新标签页，原站可能有声音）"><time>01:49</time></a></div></header>
<div>
<h4 id="s0109-title">三个问题，共用同一次交接</h4>
<p>Focus 下列着 cache coherence、distributed locking 和 distributed crash recovery。先把“能不能读”“谁有权读”和“持有人倒下怎么办”留在纸上，后面每换一张图就回来核对一项。</p>
</div>
</div>
</div>
</section>

它的设计也值得单独研究。先画传统网络文件系统：许多客户端经网络连接文件服务器，磁盘挂在服务器后面。文件服务器实现大部分复杂逻辑；客户端主要把应用程序的文件请求转发过去。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00 把文件系统代码移到使用文件的机器上

传统服务器负责 `open`、`close`、`read`、`write`、`stat`，以及怎样以可恢复的方式更新磁盘。客户端可以有缓存，但文件系统的主要工作仍集中在服务器。

这种划分有安全方面的好处：信任服务器即可，不必相信公共客户端上的系统软件没有被更换。MIT 的公共机器就属于很难完全信任客户端的环境。

<section class="lecture-slide rag-ppt" id="s0239" aria-labelledby="s0239-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0239-original" title="课堂板书 03:59 · 传统架构把复杂性放在可信的一侧"><img src="assets/screen/mit-6824-12-t0239.webp" width="1703" height="945" alt="课堂板书 03:59：左边 C1 至 C3，右边两台 FS 及磁盘，服务器被标为可信。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=239" title="从 03:59 打开原片（新标签页，原站可能有声音）" aria-label="从 03:59 打开原片（新标签页，原站可能有声音）"><time>03:59</time></a></div></header>
<div>
<h4 id="s0239-title">传统架构把复杂性放在可信的一侧</h4>
<p>三个 C 在分界线左侧，simple 指向客户端；右侧 FS 旁同时写有 complexity 和 trusted。做文件系统决策的位置，也是需要相信其正确执行权限检查的位置。</p>
</div>
</div>
</div>
</section>

Frangipani 则把管理 inode、文件和目录的代码放在工作站上。每台工作站都运行文件系统代码，底下共同使用一个大虚拟磁盘。可以把这个接口想成所有机器共享一个大 SSD，不过实际论文系统不是一块现代 SSD。

虚拟磁盘由 Petal 提供，内部有多台机器、磁盘块复制和协调机制；对 Frangipani 暴露的却只是读块、写块。复杂的文件系统计算因此可以在工作站上完成。

<section class="lecture-slide rag-ppt" id="s0374" aria-labelledby="s0374-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0374-original" title="课堂板书 06:14 · 对照两边，找出移动的 FS"><img src="assets/screen/mit-6824-12-t0374.webp" width="1703" height="945" alt="课堂板书 06:14：Network FS 与 Frangipani 并排，右侧两套 FS 连接到 Petal virtual disk。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=374" title="从 06:14 打开原片（新标签页，原站可能有声音）" aria-label="从 06:14 打开原片（新标签页，原站可能有声音）"><time>06:14</time></a></div></header>
<div>
<h4 id="s0374-title">对照两边，找出移动的 FS</h4>
<p>左边的 FS 靠近磁盘，右边的 FS 进入了每台使用文件的机器。最右侧 Petal 虚拟盘给两台机器提供的是共同块地址，不是直接替它们执行 create。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00 工作负载决定这种分散设计是否值得

增加工作站不仅增加请求量，也增加执行文件系统代码的 CPU。相比之下，传统设计里客户端越来越多，文件服务器可能变成瓶颈；常见应对方式是把文件系统再分到更多服务器。

作者的目标环境是 DEC Systems Research Center 的研究人员和工程师，大约几十到一百人的研究实验室。他们编译程序、编辑代码、撰写文档，机器和操作系统处于可信管理范围内。

大部分时间，每个人处理自己的文件，因此希望本地操作很快。但也确实存在共享：几个人一起写论文，要访问论文目录；同一个人也可能登录另一台工作站，继续读写自己的文件。系统要同时照顾“常见的不共享”和“偶尔发生但必须正确的共享”。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–11:00 写回缓存与强一致性要同时成立

例如研究人员走到实验室图书馆，用另一台机器登录，也应能访问自己的数据。这样的使用方式促使设计采用缓存：文件在某台工作站反复使用时，让读写尽量留在本机。

缓存是 **write-back**，不是每次写都立即传给 Petal 的 write-through。修改先留在工作站，稍后才写回共享存储，从而减少网络通信。

但共享发生时，用户仍期待强一致性：一台机器写完文件，另一台机器随后读取，应该看到前面的修改。性能优化不能把文件共享变成“过一阵子也许能看见”。接下来的协议要解释这两个目标怎样兼容。

<section class="lecture-slide rag-ppt" id="s0716" aria-labelledby="s0716-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0716-original" title="课堂板书 11:56 · 为什么同时写下 write-back 和 strong consistency"><img src="assets/screen/mit-6824-12-t0716.webp" width="1703" height="945" alt="课堂板书 11:56：Use case 左列指向设计选择，右列列出写回、强一致性与性能。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=716" title="从 11:56 打开原片（新标签页，原站可能有声音）" aria-label="从 11:56 打开原片（新标签页，原站可能有声音）"><time>11:56</time></a></div></header>
<div>
<h4 id="s0716-title">为什么同时写下 write-back 和 strong consistency</h4>
<p>左侧有编译、编辑、文档，还有同一人登录不同工作站的情形。右侧的缓存写回、一致性、性能因此必须一起考虑：本地可以迟写，换机器却不能任由用户读旧。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=660" title="从 11:00 打开原片（新标签页，原站可能有声音）">11:00</a>–14:00 为什么 GFS、Frangipani 和 ZooKeeper 不可互换

讲师用 GFS 作对照。GFS 面向 MapReduce 一类大文件顺序处理，文件可能大到根本放不进这里讨论的工作站缓存，应用常常从头读到尾。客户端会缓存 chunk 的位置，但没有这里这种文件数据缓存，因此不需要同一种数据缓存一致性协议。

Frangipani 希望现成 Unix 程序直接工作，如编辑器、编译器，使用起来像普通文件系统。GFS 则通过专用库访问，并不是为完整 Unix/POSIX 文件接口兼容设计的。

这些区别来自负载和接口目标，不是说某一种设计全面优于其他设计。ZooKeeper 又是另一例：虽然有类似文件树的命名接口，但主要提供协调服务，不是存大文件的文件系统。

<span class="lecture-point" id="t0840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）">14:00</a>–16:00 问答：代码放在客户端，扩展性到底增加在哪里

**问：为什么把文件服务器代码放到客户端，比把客户端和服务器放在不同机器上更容易扩展？**

讲师暂时把传统图简化成一个服务器：所有客户端都让它做目录查找、文件打开、权限检查等计算。这台服务器必须承担整个文件系统的工作。

在 Frangipani 中，上述计算由各工作站分别执行，工作站越多，可用于处理这些操作的计算资源也越多。

**追问：传统架构的多个服务器，是各自保存整个文件系统的一份副本，还是每台只管一部分？**

<section class="lecture-slide rag-ppt" id="s0937" aria-labelledby="s0937-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0937-original" title="课堂板书 15:37 · 加一台使用者，也增加一个执行者"><img src="assets/screen/mit-6824-12-t0937.webp" width="1703" height="945" alt="课堂板书 15:37：左侧暂时去掉一台服务器，右边强调客户端本机的文件系统代码。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=937" title="从 15:37 打开原片（新标签页，原站可能有声音）" aria-label="从 15:37 打开原片（新标签页，原站可能有声音）"><time>15:37</time></a></div></header>
<div>
<h4 id="s0937-title">加一台使用者，也增加一个执行者</h4>
<p>回到比较图，传统一侧的第二台 FS 被绿色叉划去，用来讨论单一服务器的瓶颈；右侧绿箭头直接点在使用者机器里的 FS 上。这里不是在演示一次磁盘故障。</p>
</div>
</div>
</div>
</section>

可以分片。AFS 就有 volume，不同用户的数据分在不同 volume，由不同服务器管理。但同一 volume 的访问仍可能集中在一个服务器，热门 volume 仍有瓶颈。确认这一点后，课堂进入协议细节。

## 锁和缓存能不能一起留在本地？

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–19:00 缓存带来的第一、第二个问题

设工作站 WS1 读取文件 f，例如成绩文件，并在本地编辑。文件内容进入缓存，修改不会立即进入 Petal。

第一种挑战：WS2 随后执行 `cat f`。它必须看到此前 WS1 的写，不能直接从 Petal 拿到旧数据就返回。这里使用 cache coherence 或 cache consistency 来描述这个问题；coherence 这个词在计算机体系结构领域也很常见。

第二种挑战：WS1 在目录 d 创建 f，同时 WS2 在同一目录创建 g。两台机器都会修改目录内容。如果各自在旧目录副本上添加一个名字，然后整块覆盖回去，一次修改可能擦掉另一次修改。两个创建操作需要受到协调，不能任意交错导致丢失更新。

<span class="lecture-point" id="t1140" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1140" title="从 19:00 打开原片（新标签页，原站可能有声音）">19:00</a>–21:00 第三个问题：机器在复杂操作中间崩溃

创建文件不是一次磁盘写。它可能要分配 inode、初始化 inode，再把“文件名、inode 编号”加入目录。这些步骤涉及多个存储位置。

如果工作站在中间故障，系统不能留下无法使用的内部结构，例如分配了 inode，却没有正确完成相关目录更新。恢复首先要保证文件系统内部数据结构一致。

因此今天按三个问题展开：缓存一致性、操作原子性、崩溃恢复。三者不是互相无关的功能，后面会看到一个机制的正确性依赖另一个机制。

<section class="lecture-slide rag-ppt" id="s1239" aria-labelledby="s1239-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1239-original" title="课堂板书 20:39 · cat、两个名字与一次宕机"><img src="assets/screen/mit-6824-12-t1239.webp" width="1703" height="945" alt="课堂板书 20:39：Challenges 板书并列跨机读、目录创建和工作站操作中停机。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1239" title="从 20:39 打开原片（新标签页，原站可能有声音）" aria-label="从 20:39 打开原片（新标签页，原站可能有声音）"><time>20:39</time></a></div></header>
<div>
<h4 id="s1239-title">cat、两个名字与一次宕机</h4>
<p>左边 WS1 用 vi 编辑 f。右边第一行换到 WS2 运行 cat，第二行是 d/f 与 d/g，第三行把宕机插到文件操作之中。注意第二行争的是共同的目录 d，不要求两个文件同名。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00 两张锁表与 sticky lock

系统有一个锁服务。简化地看，它记录“哪个文件的锁由哪台工作站持有”；实际锁名可以是 inode 编号。锁服务本身可以是分布式、容错的，论文采用了基于 Paxos 的配置协调，可以借 ZooKeeper 的协调角色形成直觉。

每台工作站也有本地锁状态。例如 WS1 缓存 f 和 g，h 则由 WS2 缓存。先看 WS1 的本地表：f 标记 **busy**，表示正在执行使用它的操作；g 标记 **idle**，表示此刻没有操作在用，但工作站仍持有锁。

idle 不是把锁交回锁服务器，而是把它粘在本地，即 sticky lock。下一次本地使用 g，可以直接开始，不必重新联系锁服务，也不必重新读 Petal，因为中间没有别的工作站合法取得冲突锁。

<section class="lecture-slide rag-ppt" id="s1497" aria-labelledby="s1497-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1497-original" title="课堂板书 24:57 · 左表看 owner，右表看 busy 和 idle"><img src="assets/screen/mit-6824-12-t1497.webp" width="1703" height="945" alt="课堂板书 24:57：锁服务的 file 与 owner 表并排 WS1 的 busy、idle 两种本地状态，sticky 指向 idle。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1497" title="从 24:57 打开原片（新标签页，原站可能有声音）" aria-label="从 24:57 打开原片（新标签页，原站可能有声音）"><time>24:57</time></a></div></header>
<div>
<h4 id="s1497-title">左表看 owner，右表看 busy 和 idle</h4>
<p>左表 g 行的机器编号有覆写，不能只认最深的一笔；对照右表 WS1 下的 f、g 和讲述，g 是 WS1 留在本地的闲置锁。sticky 的箭头指向 idle，而不是“无人持有”。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00 先有锁，才有资格缓存

基本规则是：要缓存某个文件，先取得保护它的锁。论文实际有共享读锁和独占写锁；课堂为简化推导，以下先把所有锁都视作独占锁。共享读是重要优化，但不改变交接时必须处理脏数据的核心思路。

目标是让分布式文件系统表现得像单一文件系统，无法从操作结果区分是否分布式。讲师把它联系到线性一致性。

协议有四种消息：工作站发 `request` 请求锁；锁服务发 `grant` 授锁；锁服务发 `revoke` 要求旧持有者交还；旧持有者发 `release` 真正归还。

起初无人持有 f。WS1 请求 f，锁服务把 owner 设为 WS1，再发 grant。收到授予后，WS1 才可以从 Petal 读取 f。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00 旧持有者写回之后，新持有者才能读取

WS1 得锁后读入数据，进行本地修改。操作结束可以把本地状态从 busy 改为 idle；锁仍留在 WS1，下次访问仍可走本地缓存。实际还有租约，必须定期续约，不能永远只凭旧授锁消息行动。

<section class="lecture-slide rag-ppt" id="s1664" aria-labelledby="s1664-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1664-original" title="课堂板书 27:44 · 先授锁，才读入，再让锁闲置"><img src="assets/screen/mit-6824-12-t1664.webp" width="1703" height="945" alt="课堂板书 27:44：WS1、LS、WS2 三列，左侧完成申请和授予，右侧尚未参与。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1664" title="从 27:44 打开原片（新标签页，原站可能有声音）" aria-label="从 27:44 打开原片（新标签页，原站可能有声音）"><time>27:44</time></a></div></header>
<div>
<h4 id="s1664-title">先授锁，才读入，再让锁闲置</h4>
<p>顺着 WS1 这条竖线往下：request f 向右，grant f 向左，read from P 与本地修改排在后面。左下 idle 只是 WS1 的记号，此时还没有向 LS 交还的箭头。</p>
</div>
</div>
</div>
</section>

现在 WS2 请求读取 f。锁服务发现 WS1 仍持有 f，于是给 WS1 发 revoke。

<section class="lecture-slide rag-ppt" id="s1738" aria-labelledby="s1738-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1738-original" title="课堂板书 28:58 · 右边申请，左边收到撤销要求"><img src="assets/screen/mit-6824-12-t1738.webp" width="1703" height="945" alt="课堂板书 28:58：WS2 请求锁，锁服务发 revoke 给 WS1，尚未给 WS2 授锁。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1738" title="从 28:58 打开原片（新标签页，原站可能有声音）" aria-label="从 28:58 打开原片（新标签页，原站可能有声音）"><time>28:58</time></a></div></header>
<div>
<h4 id="s1738-title">右边申请，左边收到撤销要求</h4>
<p>沿第二对箭头从右向左读：先是 WS2 到 LS 的 request，接着才是 LS 到 WS1 的 revoke。老持有者现在接到了要求，新的持有者还不能使用文件。</p>
</div>
</div>
</div>
</section>

WS1 必须先把 f 的修改写到 Petal。这里只先把它看作一次 flush，后面会补充日志顺序。等 Petal 确认数据已写好，WS1 才向锁服务发 release。

锁服务收到 release 后才能把 owner 改成 WS2，向 WS2 发 grant。此时 WS2 从 Petal 读到的数据必然包含此前交接前的修改。这就是锁与强一致性之间的联系。

<section class="lecture-slide rag-ppt" id="s1812" aria-labelledby="s1812-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1812-original" title="课堂板书 30:12 · 最下方的先后次序不能交换"><img src="assets/screen/mit-6824-12-t1812.webp" width="1703" height="945" alt="课堂板书 30:12：WS1 先写回 Petal，再向 LS 释放；LS 最后向 WS2 授予。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1812" title="从 30:12 打开原片（新标签页，原站可能有声音）" aria-label="从 30:12 打开原片（新标签页，原站可能有声音）"><time>30:12</time></a></div></header>
<div>
<h4 id="s1812-title">最下方的先后次序不能交换</h4>
<p>底部从左到右是 write … to P、release f、grant f。前两项是 WS1 的责任，最后一支箭头才是 LS 给 WS2 的许可。图上没有 WS1 直接给 WS2 传脏块的路线。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00 问答：共享写会不会让缓存来回搬

**问：读锁释放为什么也需要向 Petal 写？**

讲师暂不展开读写锁区别，提醒当前讨论的是独占锁简化模型。

> **论文补注：** 干净的读缓存释放时需要失效，不必无故重写数据；独占写锁释放或降级时才要先把脏数据写回。见课程资料 §4。

**问：两台工作站一直修改同一个文件，是不是会很低效？**

是。锁和缓存会来回迁移，需要不断写回和重新读取。目标负载是工程师多数时间处理私有文件，偶尔共享。可以类比各自取出代码副本、独立修改，再把成果放回共同位置，而不是同时反复写同一文件。

**问：刚才说缓存还在，却可以释放锁，是什么意思？**

这里指本地 busy→idle，不是向锁服务发 release。锁服务仍认为 WS1 是持有者。

**接着有人问：如果 WS1 还 busy，WS2 的请求已经来了呢？** 下一段继续回答。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00 revoke 要等正在执行的文件操作完成

讲师请同学猜测是否应该拒绝请求。实际不是简单拒绝，而是等待 WS1 完成本地操作。操作结束时发现有待处理 revoke，便进入写回流程，最后交还锁，而不是继续把锁闲置保留。

这也解释原子性。应用只发一个 `create f`，内部却要分配 inode、初始化它、更新目录项。系统在执行期间持有相关锁，使其他工作站不能观察到半成品。

<section class="lecture-slide rag-ppt" id="s2152" aria-labelledby="s2152-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2152-original" title="课堂板书 35:52 · 一个 create，里面有三次结构修改"><img src="assets/screen/mit-6824-12-t2152.webp" width="1703" height="945" alt="课堂板书 35:52：create 的取得和释放之间依次分配 inode、写 inode、更新目录。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2152" title="从 35:52 打开原片（新标签页，原站可能有声音）" aria-label="从 35:52 打开原片（新标签页，原站可能有声音）"><time>35:52</time></a></div></header>
<div>
<h4 id="s2152-title">一个 create，里面有三次结构修改</h4>
<p>沿左边 acquire 与 release 之间向下读：allocate inode、write inode、update dir。目录中要放名字与 inode 编号。若此时再有人要锁，不能只完成前两行就交出去。</p>
</div>
</div>
</div>
</section>

即使中途收到 revoke，也不能在 inode 刚分配、目录还未改好时交出锁。只有本地文件操作完成后，才写回并回应撤销。

这里说的是没有故障时的原子观察；若机器恰好在这些步骤之间故障，还需要日志恢复。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00 问答：多个锁、目录和死锁

**问：创建 f 不仅改 f 的 inode，还要改所在目录，是否实际上要持有两把锁？**

是。目录也是有特定内容格式的文件，有自己的 inode。操作要保护目录 d 与新文件 f，而不是只锁文件名。

<section class="lecture-slide rag-ppt" id="s2205" aria-labelledby="s2205-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2205-original" title="课堂板书 36:45 · 中途来的 revoke 可以等"><img src="assets/screen/mit-6824-12-t2205.webp" width="1703" height="945" alt="课堂板书 36:45：撤销箭头进入创建操作内部，写回符号在释放位置旁。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2205" title="从 36:45 打开原片（新标签页，原站可能有声音）" aria-label="从 36:45 打开原片（新标签页，原站可能有声音）"><time>36:45</time></a></div></header>
<div>
<h4 id="s2205-title">中途来的 revoke 可以等</h4>
<p>右侧 revoke 箭头伸入操作中间，左下 release 却仍排在目录更新之后，下面另写 flush its cached state。图用一处 acquire 示意临界区；完整目录操作还得保护目录等相关对象。</p>
</div>
</div>
</div>
</section>

**问：多个锁按什么顺序取得？**

若一台机器先拿 A 后拿 B，另一台先拿 B 后拿 A，就可能死锁。论文把锁全局排序，以固定顺序取得，课堂指出按 inode 编号／地址排序。

> **实现补注：** 论文还有“先查找所需对象，再排序拿锁，最后重新验证查找结果”的两阶段过程。不能把第一次目录查找的结果永远当真；具体见课程资料 §4。

锁保证正常并发执行时的原子性，但工作站仍可能在分配 inode 后、目录更新前故障。这引出下一部分。

## 用日志恢复操作，而不是只恢复几块数据

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00 写回不是随意把几块数据发出去

真正危险的是只有部分更新已经抵达 Petal。若所有修改还在崩溃机器的内存里，数据会丢失，但共享磁盘还没有被半成品破坏；若已经写出一部分，就必须有办法补齐。

<section class="lecture-slide rag-ppt" id="s2365" aria-labelledby="s2365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2365-original" title="课堂板书 39:25 · 红色 crash 不能像蓝色 revoke 那样等"><img src="assets/screen/mit-6824-12-t2365.webp" width="1703" height="945" alt="课堂板书 39:25：红色 crash 与蓝色 revoke 都插在创建流程中间。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2365" title="从 39:25 打开原片（新标签页，原站可能有声音）" aria-label="从 39:25 打开原片（新标签页，原站可能有声音）"><time>39:25</time></a></div></header>
<div>
<h4 id="s2365-title">红色 crash 不能像蓝色 revoke 那样等</h4>
<p>左右箭头落在差不多的位置，后果却不同。收到撤销时原进程还能走到底；红色故障发生后，不能指望它自己把目录项补完。</p>
</div>
</div>
</div>
</section>

方法是 **write-ahead logging，预写日志**。把虚拟磁盘想成很长的块数组，一部分是日志区，另一部分是文件系统正式结构区，保存 inode、目录和文件数据。

写回时先把修改说明记入日志，再更新正式位置。创建 f 的说明应包含所需 inode 变化和目录变化，不能只记录一个含糊的“执行过 create”而没有恢复所需的信息。

Frangipani 每台服务器有自己的日志，课堂暂时先用单日志讲基本机制。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–44:00 日志持久化后，恢复者可以补齐正式结构

第一步是把更新描述写到 Petal 的日志区。第二步才是安装更新：把真正的 inode、目录块写到正式位置。

<section class="lecture-slide rag-ppt" id="s2552" aria-labelledby="s2552-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2552-original" title="课堂板书 42:32 · 同一张虚拟盘上先找日志"><img src="assets/screen/mit-6824-12-t2552.webp" width="1703" height="945" alt="课堂板书 42:32：虚拟盘按一根竖线分成 log 与 fs，左下标注分配和目录变更。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2552" title="从 42:32 打开原片（新标签页，原站可能有声音）" aria-label="从 42:32 打开原片（新标签页，原站可能有声音）"><time>42:32</time></a></div></header>
<div>
<h4 id="s2552-title">同一张虚拟盘上先找日志</h4>
<p>格子长条左边标 log，右侧 fs 区写着 i 和 D。最下面只列出第 1 步：先记下要更新什么。正式块还没装好，不表示日志已经没用。</p>
</div>
</div>
</div>
</section>

**问：如果在这两步之间崩溃，可以恢复吗？**

同学回答可以由恢复 daemon 查看日志并应用更新。讲师确认：日志已经包含所需信息，恢复者可以完成未完成的工作。

daemon 在这里是后台服务进程，不是特殊的硬件。它替故障工作站做恢复和清理。

**问：为什么不直接更新文件系统？** 同学指出可能在两次写之间崩溃；下一段继续讨论这个原因。

<span class="lecture-point" id="t2640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）">44:00</a>–47:00 问答：日志本身写一半怎么办

inode 和目录在不同块里，直接写可能只成功一个。虽然可以考虑扫描整个磁盘找出不一致结构，但代价很高。先记录两处修改，再安装更新，就不必靠全盘猜测操作原意。

<section class="lecture-slide rag-ppt" id="s2689" aria-labelledby="s2689-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2689-original" title="课堂板书 44:49 · 把断电位置移到两步之间"><img src="assets/screen/mit-6824-12-t2689.webp" width="1703" height="945" alt="课堂板书 44:49：日志区与文件系统区分开，两个正式位置用绿叉标记，红字指向操作间隙。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2689" title="从 44:49 打开原片（新标签页，原站可能有声音）" aria-label="从 44:49 打开原片（新标签页，原站可能有声音）"><time>44:49</time></a></div></header>
<div>
<h4 id="s2689-title">把断电位置移到两步之间</h4>
<p>绿色叉标出正式区中分开的两个目标；下面 crash? 的箭头指向先记日志、再安装之间。日志完整时，恢复者不必从一个残缺目录里猜原操作。</p>
</div>
</div>
</div>
</section>

**问：第一步写日志本身怎样保证原子？**

讲师说论文对此不够明确，讨论两种常见思路：用校验和检查记录是否完整；或者先写记录内容，最后写一个扇区大小的 commit 记录，以单扇区原子写为基础判断是否完成。

> **技术校注：** 这是课堂对可能实现的解释，不应直接标成论文已实现的两种方案。论文 §4 明确写的是每个 512 字节日志块的递增序号、日志末尾判定与单扇区新／旧值原子性假设；没有清楚指定课堂所说的“每记录校验和”布局。论文提到的 CRC 是损坏扇区读取问题。原文细节见课程资料 §3。

**追问：如果在任何数据写向 Petal 之前就崩溃，是否不会留下不一致状态？**

是。缓存随机器丢失，最近修改可能全没了，但没有破坏 Petal 上原本一致的结构。这里要区分数据持久性与结构一致性。

<span class="lecture-point" id="t2820" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）">47:00</a>–50:00 每台工作站一份日志，记录里面是什么

Frangipani 的特殊之处是每台工作站各有一份日志，而不是所有人串行追加同一日志。这提高分散程度，但同一个对象的历史可能散布在不同日志中，稍后要处理恢复顺序问题。

<section class="lecture-slide rag-ppt" id="s2838" aria-labelledby="s2838-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2838-original" title="课堂板书 47:18 · 写在最底下的变化：Log per server"><img src="assets/screen/mit-6824-12-t2838.webp" width="1703" height="945" alt="课堂板书 47:18：预写日志图下新增 Frangipani: Log per server。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2838" title="从 47:18 打开原片（新标签页，原站可能有声音）" aria-label="从 47:18 打开原片（新标签页，原站可能有声音）"><time>47:18</time></a></div></header>
<div>
<h4 id="s2838-title">写在最底下的变化：Log per server</h4>
<p>相对前一张图，新增的是每服务器一份日志。它改变了谁向哪一段追加记录，没有把日志搬出 Petal；这才允许另一台工作站后来读到它。</p>
</div>
</div>
</div>
</section>

课堂把日志画成带序号的记录序列，每条记录含一组更新：目标块号、新版本号、新字节。比如创建 f，数组里一项描述 inode 块修改，另一项描述目录数据块修改。版本号的用途稍后解释。

<section class="lecture-slide rag-ppt" id="s2970" aria-labelledby="s2970-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2970-original" title="课堂板书 49:30 · 序号在外，更新数组在内"><img src="assets/screen/mit-6824-12-t2970.webp" width="1703" height="945" alt="课堂板书 49:30：Log record 包含更新数组，字段包括 block #、version # 和 new bytes。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=2970" title="从 49:30 打开原片（新标签页，原站可能有声音）" aria-label="从 49:30 打开原片（新标签页，原站可能有声音）"><time>49:30</time></a></div></header>
<div>
<h4 id="s2970-title">序号在外，更新数组在内</h4>
<p>左上横向相邻的 SN 与下方 version # 不在同一层。沿弧线从单个记录走到 array of updates，再看右边 create f 对应 2 entries。这里是课堂示意，不是论文给出的精确扇区编码。</p>
</div>
</div>
</div>
</section>

收到 revoke 时，顺序是：**先强制日志写入 Petal，再写回修改后的块，最后释放锁。** 不能把最后两步提前到日志之前。

> **格式校注：** 讲义自己也把具体日志记录格式标为推测。论文明确的日志序号以 512 字节日志块为单位；“下一条必须恰好加一”的课堂说法不是完整磁盘格式规格。

<span class="lecture-point" id="t3000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）">50:00</a>–52:00 问答：“新字节”到底是哪类数据

**问：新字节是什么意思？单块最多 512 字节，可一次修改不是可能更大吗？**

新字节描述对目标块某部分的修改，例如 inode 的某些字段。一个文件操作涉及多个块，可以有多项更新，不是要求全部修改都挤进一个目标块。

这也提醒讲师强调一个关键限制：**普通文件内容不进入 Frangipani 日志，只有元数据进入日志。** inode、目录内容属于元数据；应用写入普通文件的那一串内容不是。

<section class="lecture-slide rag-ppt" id="s3105" aria-labelledby="s3105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3105-original" title="课堂板书 51:45 · 再看 Revoke 的三步，先写的是元数据日志"><img src="assets/screen/mit-6824-12-t3105.webp" width="1703" height="945" alt="课堂板书 51:45：右上撤销清单按日志、正式块、释放锁排列，右下 metadata 带下划线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3105" title="从 51:45 打开原片（新标签页，原站可能有声音）" aria-label="从 51:45 打开原片（新标签页，原站可能有声音）"><time>51:45</time></a></div></header>
<div>
<h4 id="s3105-title">再看 Revoke 的三步，先写的是元数据日志</h4>
<p>右侧已补齐 force log to P、send updated blocks to P、release lock。下方划线的 metadata 限定左边 new bytes 指什么；并非把整个用户文件塞入日志。</p>
</div>
</div>
</div>
</section>

普通文件数据仍然先在缓存里，写回时直接进入 Petal 的文件数据区。接下来需要讨论不记录这部分数据会失去什么保证。

<span class="lecture-point" id="t3120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3120" title="从 52:00 打开原片（新标签页，原站可能有声音）">52:00</a>–55:00 十块文件内容不保证故障后全有或全无

讲师让大家考虑写一个十块文件时发生崩溃。可能只有部分块写入，可能全没写，或全写了；日志不保证这十块作为一个整体恢复。

**问：这与应用需要的原子写有什么关系？不要原子性是否就可以不要日志？**

讲师先区分应用数据与文件系统自身结构。应用若要自己的文件内容原子更新，需要另外安排协议；普通 Unix 文件系统也不会保证写一整个虚拟机映像就天然成为一次可恢复的原子操作。

课堂举的常见策略是先写临时文件，再用原子 rename 替换目标文件。Frangipani 希望沿用类似的应用编程方式。

> **持久性补注：** rename 的原子命名切换不等于此前内容已经持久化。需要抗崩溃保存时，还要按照具体文件系统接口使用 `fsync` 等同步机制；不能把课堂两句话读成完整、跨平台的持久替换配方。

**问：不记录用户数据有什么收益？** 同学说元数据小、内容可能很大，省去日志写可以提高性能。讲师以 1 GB 文件为例：若先写日志再写正式数据，就可能要传写两遍，而不是一遍。

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）">55:00</a>–57:00 元数据仍然必须一起恢复

回到先前的问题：可以接受应用自己组织内容，但不能让文件系统的 inode、目录等内部结构随意坏掉，所以元数据修改仍须经过日志。创建文件所需的 inode 和目录变化要能一致恢复。

**问：文件数据写发生在第二步和第三步之间吗？**

讲师判断它们会作为写回阶段的一部分，直接发到 Petal，可能与其他块写并行；没有给精确的实现调度。

**问：日志跨多个块，传输到一半崩溃怎么办？** 讲师说正要按崩溃位置分情况讨论。

> **数量校注：** 此处口头提及大范围日志空间，不能当成每台机器实际日志大小。论文虚拟布局给总日志区预留 1 TB、分成 256 份，实际实现每台日志只有 128 KB。

## 租约何时到期，锁何时才能再发？

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00 超时不是死亡证明，租约要先到期

第一种情况：写日志前崩溃，尚在缓存中的修改丢失。

第二种情况：日志已经到 Petal，工作站故障。其他工作站请求它持有的锁，锁服务发 revoke，却收不到回复。接下来不是立即把锁发给别人，而是等租约到期，再安排恢复。

**问：为什么要等？**

同学先谈到旧工作站没有续租，可以自行清理；讲师追问背后的分布式问题。答案是网络分区：WS1 可能没有死，只是联系不上锁服务，却仍可联系 Petal。若直接把锁给别人，两个工作站可能同时写同一数据。

按协议，工作站租约失效后不得继续使用那些锁。锁服务等租约到期，再委托另一工作站读取旧日志、执行恢复。

<section class="lecture-slide rag-ppt" id="s3595" aria-labelledby="s3595-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3595-original" title="课堂板书 59:55 · 等的是租约结束，不是任意一次超时"><img src="assets/screen/mit-6824-12-t3595.webp" width="1703" height="945" alt="课堂板书 59:55：Crash 清单把日志之前和日志之后分开，第二种需要考虑分区与租约。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3595" title="从 59:55 打开原片（新标签页，原站可能有声音）" aria-label="从 59:55 打开原片（新标签页，原站可能有声音）"><time>59:55</time></a></div></header>
<div>
<h4 id="s3595-title">等的是租约结束，不是任意一次超时</h4>
<p>第一项 before writing log 指向 lost。第二项已经把日志送到 P，下面另写 lease expires，旁注 network partition。暂时失联与真正停机在这里不能区分。</p>
</div>
</div>
</div>
</section>

> **重要边界：** “到期后不会再写”的抽象仍需落实到存储接收端。论文承认已在途旧写可能在租约结束后抵达；课堂 86:00–87:58 专门回来讨论此漏洞。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–62:00 恢复完成，才允许重新授锁

恢复 daemon 读取故障工作站在 Petal 上的日志，把尚未完成的更新应用到文件系统。完成以后锁服务才能重新授予相关锁，让其他机器继续。

<section class="lecture-slide rag-ppt" id="s3650" aria-labelledby="s3650-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3650-original" title="课堂板书 60:50 · 租约到期后还多一行恢复"><img src="assets/screen/mit-6824-12-t3650.webp" width="1703" height="945" alt="课堂板书 60:50：租约到期下新增由后台进程执行恢复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3650" title="从 60:50 打开原片（新标签页，原站可能有声音）" aria-label="从 60:50 打开原片（新标签页，原站可能有声音）"><time>60:50</time></a></div></header>
<div>
<h4 id="s3650-title">租约到期后还多一行恢复</h4>
<p>在 lease expires 下面新添后台恢复一行。到期能让旧权限结束，却不会自己把日志里的元数据写到正式地址；恢复者仍要做完这一步。</p>
</div>
</div>
</div>
</section>

讲师解释 daemon 只是常见后台维护进程的叫法，例如清理、恢复服务。

**问：日志已经写好时，即使能恢复一致的元数据，也仍不能保证用户数据写完，对吗？**

对。日志保证的是文件系统内部结构一致，不是应用文件内容的事务性；内部结构若坏掉，可能影响许多人的数据，因此这层保证尤其重要。

接着考虑第三种情况：在写日志过程中崩溃。

<span class="lecture-point" id="t3720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）">62:00</a>–64:00 可以恢复完整操作的前缀，不能应用半条操作

同学联想到前面讨论的校验和。讲师沿用这个解释：日志可能只写入一段完整前缀，最后一条不完整记录不能执行。

例如工作站依次创建 f、g、h，前两条操作记录完整进入 Petal，第三条没有完成。恢复会重做完整前缀，最后的创建可能丢失。

这是接受最近操作丢失，不是接受每个操作都只做半截。若在第一条日志写出前崩溃，甚至整个缓存中的这批更新都可能丢失；默认异步写回语义本来就允许这点。

<section class="lecture-slide rag-ppt" id="s3824" aria-labelledby="s3824-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3824-original" title="课堂板书 63:44 · 大弧线从第三种故障绕到 prefix"><img src="assets/screen/mit-6824-12-t3824.webp" width="1703" height="945" alt="课堂板书 63:44：三种崩溃时点并列，最下一项引到日志前缀。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3824" title="从 63:44 打开原片（新标签页，原站可能有声音）" aria-label="从 63:44 打开原片（新标签页，原站可能有声音）"><time>63:44</time></a></div></header>
<div>
<h4 id="s3824-title">大弧线从第三种故障绕到 prefix</h4>
<p>最下方写的是向 Petal 传日志途中崩溃，箭头绕到最上面的 prefix in the log。可接受的是若干完整操作的前缀，不是每一条操作执行一半。</p>
</div>
</div>
</div>
</section>

> **校注：** 完整记录边界与真实格式仍受前述论文细节限制；课堂给出了恢复前缀的概念解释，没有提供可直接照抄的记录解析算法。

## 重放一条旧删除，会抹去后来创建的文件吗？

<span class="lecture-point" id="t3840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）">64:00</a>–66:00 分组题：恢复旧删除会不会抹掉新创建

现在看多日志造成的难题。WS1 在目录 d 删除 f，写入自己的日志；随后 WS2 又在 d 创建 f，写入 WS2 的另一份日志。

之后 WS1 故障，WS3 运行恢复 daemon，只读取 WS1 的日志。如果它无条件重做 delete，就会抹掉 WS2 后来创建的文件。WS3 并没有把 WS2 的日志也收集来排一个全局顺序。

<section class="lecture-slide rag-ppt" id="s3926" aria-labelledby="s3926-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3926-original" title="课堂板书 65:26 · 先删，后建，最后才恢复删除者"><img src="assets/screen/mit-6824-12-t3926.webp" width="1703" height="945" alt="课堂板书 65:26：Many logs 图在三台工作站间排列 delete、create、故障与恢复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3926" title="从 65:26 打开原片（新标签页，原站可能有声音）" aria-label="从 65:26 打开原片（新标签页，原站可能有声音）"><time>65:26</time></a></div></header>
<div>
<h4 id="s3926-title">先删，后建，最后才恢复删除者</h4>
<p>从上往下读三根时间线。WS1 在左边 delete(d/f)，WS2 在中间 create(d/f)，左下叉号之后才轮到 WS3 的恢复进程。把两个同名 f 当成同一代对象就会出错。</p>
</div>
</div>
</div>
</section>

问题是：系统如何避免这个错误？讲师请同学进入 breakout room，讨论这个场景或论文中的其他问题，并请助教安排分组。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–72:22 分组切换与无法恢复的讨论区间

66 分钟附近有助教确认建立分组、约五分钟后关闭的对话；这组话语最后结束在 66:19.839。

之后只有零散识别：68:07.590 附近的音乐标签、70:56.840 的孤立词、71:38.840 的短词，以及 72:12.680 的音乐标签。72:21.840 开始出现“大家都回来了吗”的返场话语。

**这些字幕不能重建分组内的讨论。** 不补造学生争论，也不把字幕间隙断言为静音。最长一个字幕区间并集空隙为 68:10.769–70:56.840，共 166.071 秒。原片中仍可见三条工作站时间线，后面又补了一句恢复问题；这不是小组发言的记录。

<section class="lecture-slide rag-ppt" id="s4306" aria-labelledby="s4306-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4306-original" title="课堂板书 71:46 · 分组期间写到图上的问题"><img src="assets/screen/mit-6824-12-t4306.webp" width="1703" height="945" alt="课堂板书 71:46：同一份三列时间线下新增是否重放日志的问题。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4306" title="从 71:46 打开原片（新标签页，原站可能有声音）" aria-label="从 71:46 打开原片（新标签页，原站可能有声音）"><time>71:46</time></a></div></header>
<div>
<h4 id="s4306-title">分组期间写到图上的问题</h4>
<p>下方比前一帧多出 Will recovery replay log? 这句问话。它是在屏幕上能辨认的补笔；这时还没列出判据，也不能据此补出任何一组同学的回答。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4342" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4342" title="从 72:22 打开原片（新标签页，原站可能有声音）">72:22</a>–74:00 返场：用块版本辨别旧操作是否早已完成

讲师重新描述三台工作站的场景：WS1 删除，WS2 后创建，WS1 故障，WS3 恢复 WS1。如果重复删除，结果会错。

同学回答使用版本号，并说明锁交接意味着 WS1 的更新此前已经完成；版本号也保存在 Petal，恢复者不应重做比磁盘状态更早的修改。

讲师认可，重新画出两份日志和共享文件系统状态，准备以具体版本号说明。

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–77:00 版本 10 的删除不能覆盖版本 11 的创建

假设 WS1 删除对应目录块的更新版本为 10，WS2 后来的创建版本为 11。每次新修改以读入的当前版本加一，锁保证同一对象的冲突修改有顺序。

<section class="lecture-slide rag-ppt" id="s4500" aria-labelledby="s4500-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4500-original" title="课堂板书 75:00 · 把 10 与 11 放在两本不同的日志里"><img src="assets/screen/mit-6824-12-t4500.webp" width="1703" height="945" alt="课堂板书 75:00：两份工作站日志中的更新分别带 10 和 11，下方另画共享文件系统。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）" aria-label="从 75:00 打开原片（新标签页，原站可能有声音）"><time>75:00</time></a></div></header>
<div>
<h4 id="s4500-title">把 10 与 11 放在两本不同的日志里</h4>
<p>上行 WS1 的格子有 10，中间另一份日志的格子为 11。底下 FS 那一行才是两位先后改过的正式结构。先想恢复者读得到哪两行。</p>
</div>
</div>
</div>
</section>

如果创建已经写到 Petal，正式元数据块的版本也是 11。恢复 WS1 时，日志里的 10 不大于磁盘里的 11，便跳过它。只有日志更新版本**严格大于**块的现有版本，才需要重放。

<section class="lecture-slide rag-ppt" id="s4592" aria-labelledby="s4592-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4592-original" title="课堂板书 76:32 · 右侧是严格大于，不是大于等于"><img src="assets/screen/mit-6824-12-t4592.webp" width="1703" height="945" alt="课堂板书 76:32：纸面公式用大于号判断是否重放，底下 FS 版本为 11。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4592" title="从 76:32 打开原片（新标签页，原站可能有声音）" aria-label="从 76:32 打开原片（新标签页，原站可能有声音）"><time>76:32</time></a></div></header>
<div>
<h4 id="s4592-title">右侧是严格大于，不是大于等于</h4>
<p>最下方正式位置的版本已是 11。看右侧 log V# &gt; inode V# ⇒ replay：把 WS1 记录中的 10 代入，条件不成立。板书用了 inode 作简写，论文实际逐个元数据块比较。</p>
</div>
</div>
</div>
</section>

**问：WS2 的日志里没有版本 10，可以吗？**

可以。WS2 不需要复制 WS1 整段历史；它取得锁后读到当前状态，下一次修改生成 11。恢复者只需比较有关块的版本，不必合并全部日志。

**问：d 表示什么？** 是目录，f 是该目录中的文件；删除或创建都要改变目录的信息。

<span class="lecture-point" id="t4620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）">77:00</a>–79:00 问答与主讲收束：版本不是整台机器的全局计数

**问：版本号是否绑定到具体被修改的 inode？**

是按受修改数据来理解，不是一份日志只有一个全局版本。讲师承认刚才图画得略简化：日志记录含更新数组，每一项都有块号、版本和新字节。目录修改和文件 inode 修改可以各有版本。

> **粒度校注：** 论文的精确单位是每个 512 字节元数据块；跨多个块的目录具有多个版本号，不能把“一个文件一个锁”误读成“一个文件只有一个恢复版本”。

主讲收束：本系统值得学习的重点不是今天是否流行，而是缓存一致性、分布式锁和分布式恢复如何相互配合。后面的事务论文会重新用到这些思想。

## 追问：日志原子性与迟到的写

<span class="lecture-point" id="t4740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）">79:00</a>–81:00 课后问答：一条记录内多项更新如何完整写入

讲师简述性能结论：旧硬件的绝对数字较难直接比较，但增加工作站能增加系统处理的负载，符合作者的目标。课堂这里没有逐图讲实验，详见课程资料 §8。

<section class="lecture-slide rag-ppt" id="s4787" aria-labelledby="s4787-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4787-original" title="课堂板书 79:47 · 三项旁边的括号写着 interact"><img src="assets/screen/mit-6824-12-t4787.webp" width="1703" height="945" alt="课堂板书 79:47：Discussion 用括号连接缓存一致性、分布式锁及分布式恢复。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4787" title="从 79:47 打开原片（新标签页，原站可能有声音）" aria-label="从 79:47 打开原片（新标签页，原站可能有声音）"><time>79:47</time></a></div></header>
<div>
<h4 id="s4787-title">三项旁边的括号写着 interact</h4>
<p>把开场三个关键词连在一起看：锁规定什么时候让出数据，缓存协议规定交出前的写回，恢复规则接管来不及完成的交接。最后一行把价值限定在预期工作负载。</p>
</div>
</div>
</div>
</section>

**问：缓存一致性的做法是不是避免同一文件同时缓存在两处？**

现场得到简短确认。这在本讲独占锁简化模型下成立。

> **补注：** 论文共享读锁允许多台机器同时持有干净只读缓存；真正禁止的是冲突权限与不受约束的脏副本，不是所有多份缓存。

**问：每条日志记录包含多个更新，记录本身怎样原子？**

讲师再次说未确定具体实现，讨论记录能否装进 512 字节扇区，或者较长记录用校验和检查完整性。学生确认理解后致谢。这里保留课堂的不确定性，不把猜测升级成已验证格式。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00 课后问答：为什么允许日志只留下前缀

**问：能再解释一次“日志写到一半，只留下前缀也可以”吗？**

工作站只要持续持锁，就可以连续执行许多文件操作。例如依次创建 f、创建 g、删除 f，每个操作有自己的日志记录，内存日志因此可以积累很长。

<section class="lecture-slide rag-ppt" id="s4954" aria-labelledby="s4954-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4954-original" title="课堂板书 82:34 · 回到更新数组，区别两种“半条”"><img src="assets/screen/mit-6824-12-t4954.webp" width="1703" height="945" alt="课堂板书 82:34：课后再看日志图，箭头标出每个更新项里的 version #。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=4954" title="从 82:34 打开原片（新标签页，原站可能有声音）" aria-label="从 82:34 打开原片（新标签页，原站可能有声音）"><time>82:34</time></a></div></header>
<div>
<h4 id="s4954-title">回到更新数组，区别两种“半条”</h4>
<p>沿横向看是一串记录，往下看才是某一条里面的 block #、version #、new bytes。左下箭头点到版本号，右边还保留着一次创建含两项的例子。记录与记录之间的截断和记录内部的截断不是一回事。</p>
</div>
</div>
</div>
</section>

收到 revoke 后开始写日志，若中途崩溃，Petal 可能只收到前几条完整记录。恢复这些完整操作，后面尚未写出的操作丢失。关键在于一个可恢复记录描述一个完整的文件系统操作，而不是把同一个操作的一半当作独立事务。

**追问：所以系统明确接受最近几次操作丢失？**

是。更早讨论过，在任何日志写出前崩溃时整批更新都可能丢失；这个情况并没有比已有默认承诺更强。需要更强持久性时必须使用相应同步接口。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–86:00 课后问答：当时的安全课程安排

一位同学转而询问下学期 6.858，以及新开本科安全课程的安排。讲师说当时计划秋季不开 6.858，希望春季开；新课仍用实验性课程编号，目标是本科安全入门，涉及原有安全课程团队。

同学追问新课程会否改变 6.857、6.858 的内容。讲师说明自己没有直接参与具体课程设计，课程结构还在讨论，不能回答细节；旧的两门课并不是要因此消失。

> **历史与识别边界：** 此处只保留 2021 课堂实际出现的课程安排问答，不当作现行选课信息。新课编号在自动字幕中不稳定，不据此确定正式编号。

<span class="lecture-point" id="t5160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=jPrUxfIcWWs&amp;t=5160" title="从 86:00 打开原片（新标签页，原站可能有声音）">86:00</a>–87:58 课后问答：旧写超过租约边界到达，真的会破坏一致性

**问：论文第 7 节之前谈到租约过期、服务器其实未崩溃的情况，是否没有真正解决办法？**

讲师指出存在解决方向；问题在于 Petal 和 Frangipani 独立设计，分层有好处，但这里需要下层存储配合。可以给写请求带到期时间，让 Petal 判断一个抵达的写是否已经太旧。

**追问：不这样做，就只能依赖预留时间余量吗？** 是。

**再问：如果延迟真的超过余量，会发生什么？**

另一个工作站可能已经取得同一文件的锁并开始更新；此时旧写才到 Petal，可能覆盖新数据，破坏一致性。这不是日志版本比较会自动修复的问题，而是普通写接收端没有排除过期请求。

同学致谢，讲师结束。最后一条字幕始于 87:49.199、结束于 87:59.920；元数据片长 87:58，字幕尾部超时 1.920 秒，原件不裁剪，也不为多出的时间补造内容。

## 引用与校订边界

- MIT 6.824 Spring 2021 L12，视频 ID `jPrUxfIcWWs`；已独立核对标题、5278 秒时长、频道、2021-04-06 上传日期与 CC Attribution 标签，具体许可版本未明。
- 2198 条英文原语言 ASR 全部按顺序阅读，使用无损分钟分组文本辅助整理；专名 Frangipani、Petal、Paxos、inode、write-ahead logging 按书面材料校订。中文为逐段译述，合并口头重复，保留例子、追问与不确定回答；板书与字幕互证，未听音轨。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-frangipani.txt) 337 行、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/frangipani-faq.txt) 309 行均已读。讲义 Last-Modified 是 2021-04-06 20:48 GMT，不能证明它是上课开始时完全相同的版本。
- 论文补读与正文校注见[课程资料](#/c/mit-6.824-2021/lec/lec12?v=materials)，学习推导见[课程笔记](#/c/mit-6.824-2021/lec/lec12?v=notes)。全部时间边界、哈希与阅读记录见 `sources/p6-lec12/manifest-fragment.json` 和 `review.txt`。
- 图片与原片：[MIT 6.824: Distributed Systems · Spring 2021 · Lecture 12](https://www.youtube.com/watch?v=jPrUxfIcWWs)，Frans Kaashoek。课堂图取自该频道原片，裁去工具栏、侧栏及无关边框，遮去会议角标和姓名；原画面已经遮挡的笔迹不补画。图下时间可回到所取整秒，不是换页时刻。图题与读图说明为编者所加，不代替讲者原话。
- 录像页独立标注 Creative Commons Attribution（可重用），未标出具体版本；不从课程文字许可推定录像或所引材料的许可。
