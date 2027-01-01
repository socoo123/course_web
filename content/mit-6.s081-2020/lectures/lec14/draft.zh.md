---
source: MIT 6.S081 Fall 2020 第 14 讲英文自动字幕、原片板书与演示、课表所链 11 页板书及讲义；固定 2020 源码辅助校核
video: 6.S081 Fall 2020 Lecture 14 File Systems · 85:38 · Frans Kaashoek
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 29 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 14 讲 · 文件系统课堂译述

在 xv6 里创建 `x`，为什么块 33 会连着出现两次？Frans Kaashoek 先从文件名和打开的 fd 画到磁盘布局，再用一次重定向把目录、inode、位图和内容块串起来。看演示时，先记住这讲打印的是修改登记；下一讲才会把打印移到真正发出块写请求的地方。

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

## 重启后，名字怎样找回文件

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　从日常文件系统与 xv6 的差异出发

开场先确认屏幕共享和声音。Frans 说明，接下来三讲围绕文件系统：两讲以 xv6 为背景，另一讲看 Linux。这也是课程集中阅读 xv6 的最后一个大主题。文件系统与 shell 一样，是用户最直接接触的操作系统部分；大家天天使用它，这次要深入看接口下面究竟发生了什么。

他没有立即列数据结构，而是请同学比较：日常电脑里的文件系统，与实验中的 xv6 有什么相同和不同？第一位同学回答，xv6 能支持的文件很小，文件名也短；自己使用的 Btrfs 还有文件系统级写时复制，而 xv6 没有这样的机制。讲者继续追问相似之处，同学指出，名字、inode、目录这些基本组织方式仍然类似。

随后又请另一位同学回答。对方先确认问题：是把 xv6 与笔记本或平时电脑上的文件系统作比较吗？讲者确认，重点既可以是差异，也可以是共同点。下一窗口接着讨论层次化路径。

> 编者注：字幕把 Btrfs 识别成近似“butterfast”，这里根据同学谈到的文件系统写时复制语境校订。开头原始字幕从 0.240 秒开始，无法据此确认此前是否还有发言。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　命名、共享、持久性与崩溃后的完整性

第二位同学提出共同点：路径具有层次结构。Frans 以此引出文件系统的第一项价值——提供便于人使用的名字，尤其是路径名。目录或文件夹让人按层次组织文件；用户和进程也能用这些容易记住的名字共享同一份数据。

<section class="lecture-slide rag-ppt" id="s0255" aria-labelledby="s0255-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0255-original" title="课堂板书 04:15 · 路径也让两个进程找到同一份文件"><img src="assets/screen.local/s081-14-s0255.webp" width="1436" height="416" alt="课堂板书 04:15：板上先有 names / pathnames，下一行才写 share files。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=255" title="从 04:15 打开原片（新标签页，原站可能有声音）" aria-label="从 04:15 打开原片（新标签页，原站可能有声音）"><time>04:15</time></a></div></header>
<div>
<h4 id="s0255-title">路径也让两个进程找到同一份文件</h4>
<p>板上先有 <code>names / pathnames</code>，下一行才写 <code>share files</code>。进程各有自己的 fd 表，约好同一个路径却能找到同一个对象；不必把某个进程手里的数字当成全局名字。</p>
</div>
</div>
</div>
</section>

另一个关键性质是持久性，也称 durability。关掉电脑，过几天再开机，文件仍在那里，可以继续工作。这与前面讨论的许多资源不同：重启之后，原来的进程、运行状态等不复存在，需要重新创建。文件系统则把用户希望保留的数据跨重启保存下来。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="课表板书 p.1 · 重启之后，还能用什么找到它？"><img src="assets/slides.local/s081-14-p01.webp" width="2000" height="1125" alt="课表板书 p.1：把三行连起来读：人用路径组织名字，不同用户或进程凭名字共享，关机后文件仍在。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">重启之后，还能用什么找到它？</h4>
<p>把三行连起来读：人用路径组织名字，不同用户或进程凭名字共享，关机后文件仍在。需要持久保存的不仅是正文，还有从名字找到正文的关系。</p>
</div>
</div>
</div>
</section>

为什么值得研究其内部实现？首先，这个抽象本身就很有用。其次，持久性并不是把字节放到设备上就完成了：如果文件操作进行到一半时机器崩溃，重启后文件系统仍应完整，关键不变量仍应成立，已有文件应当能够访问。

因此要区分“介质断电仍有数据”与“数据结构经过中途崩溃仍然一致”。后者是 crash safety，接下来的课程会专门研究。这里先提出问题，下一段继续说明它为何是文件系统设计的核心挑战。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　把文件系统看作磁盘数据结构

若机器在一次文件操作中间崩溃，重启后整个文件系统消失，或者磁盘结构混乱、文件丢失，那就是灾难。Frans 说明，周三将重点讨论这种崩溃安全问题，今天先研究数据如何组织。

文件、目录和它们之间的关系都必须在磁盘上有表示方式。机器关闭、重新启动之后，系统不能靠上一次运行时的内存恢复这些关系，而要根据盘上的结构重建它们。所以可以把文件系统理解成一组**磁盘上的数据结构**。xv6 为教学选择了非常简单的结构，真实文件系统可能采用复杂得多的组织形式，但问题性质相同。

<section class="lecture-slide rag-ppt" id="s0408" aria-labelledby="s0408-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0408-original" title="课堂板书 06:48 · 今天先找磁盘布局，周三再试着切断电源"><img src="assets/screen.local/s081-14-s0408.webp" width="1228" height="814" alt="课堂板书 06:48：Wed. 的箭头单指 Crash safety。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=408" title="从 06:48 打开原片（新标签页，原站可能有声音）" aria-label="从 06:48 打开原片（新标签页，原站可能有声音）"><time>06:48</time></a></div></header>
<div>
<h4 id="s0408-title">今天先找磁盘布局，周三再试着切断电源</h4>
<p><code>Wed.</code> 的箭头单指 <code>Crash safety</code>。下一行另起 <code>Disk layout</code>：只有先知道一个操作会改动哪些地方，才能追问断电时漏掉其中一处会怎样。</p>
</div>
</div>
</div>
</section>

性能是另一个重点。存储设备比处理器慢得多，课堂用 SSD 的一次块写可能耗费毫秒量级来建立直觉：在这段时间里，CPU 已能完成很多工作。于是文件系统会用 buffer cache，也叫 block cache，尽量减少真正访问磁盘的次数。

同时还要允许并发。路径查找可能逐级读目录、寻找名字、取得下一目录，涉及多次磁盘操作。一个进程在查找时等待 I/O，不应使所有其他路径查找都停住。因此，前面学过的并发问题会在文件系统中再次出现。

课程实验也与此相连：即将进行的 fs 实验专门扩展文件系统；后面还有把虚拟内存与文件系统结合的实验；当前 locking 实验也包含提升块缓存并行性的任务。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="课表板书 p.2 · 设备慢，带来两种不同的工作"><img src="assets/slides.local/s081-14-p02.webp" width="2000" height="1125" alt="课表板书 p.2：沿右下的两条线读：buffer cache 让已读过的块有机会免去下一次 I/O；concurrency 让一个进程等盘时，别的进程还能做事。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">设备慢，带来两种不同的工作</h4>
<p>沿右下的两条线读：<code>buffer cache</code> 让已读过的块有机会免去下一次 I/O；<code>concurrency</code> 让一个进程等盘时，别的进程还能做事。少读一次与允许别人先走可以同时做到。</p>
</div>
</div>
</div>
</section>

## 从五次文件调用推导 inode

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　从 open 和 write 推导隐含状态

接着从用户接口反推实现需求。前半学期已经研究了 `fork`、`exec`、管道等接口的实现，现在轮到文件系统调用。Frans 在板书写一个简单情景：打开并创建目录 `x` 下的 `y`，获得文件描述符 `fd`，再向它写入三个字节 `abc`。

课堂省略具体 open 标志，因为此时关注的是接口形状，可以写成下面的示意：

```c
fd = open("x/y", /* 此处省略创建和写入标志 */);
write(fd, "abc", 3);
```

首先，用户提供的是人能阅读、自己选择的路径，而不是磁盘地址或某个固定数值编号。内部实现必须把这些名字翻译成真正的存储对象。

其次，`write` 参数里没有写入偏移。调用者只提供 fd、数据地址与字节数，下一次 write 却会接着上次的位置写。这说明内核一定在某处维护当前位置，不能每次都从文件开头覆盖。

<section class="lecture-slide rag-ppt" id="s0710" aria-labelledby="s0710-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0710-original" title="课堂板书 11:50 · write 的三个参数里，少了什么？"><img src="assets/screen.local/s081-14-s0710.webp" width="1646" height="615" alt="课堂板书 11:50：黄色笔迹在 open 的路径之后，那里略去的是打开方式。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=710" title="从 11:50 打开原片（新标签页，原站可能有声音）" aria-label="从 11:50 打开原片（新标签页，原站可能有声音）"><time>11:50</time></a></div></header>
<div>
<h4 id="s0710-title">write 的三个参数里，少了什么？</h4>
<p>黄色笔迹在 <code>open</code> 的路径之后，那里略去的是打开方式。下方 <code>write</code> 给出 fd、<code>abc</code> 和长度 3；右边的 <code>offset is implicit</code> 提醒我们，写入的起点不在这些参数里。</p>
</div>
</div>
</div>
</section>

Frans 继续引出另一个此前没有细讲的接口：同一个文件可以有多个名字，这由 `link` 创建。下一段用它说明“文件对象”与“路径名”必须分离。

> 编者注：课堂口述“下次写第 4 个字节”，对应零起始偏移 3；不要误写为偏移 4。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　删掉名字，为什么 fd 还能写？

在已有 `x/y` 后调用 `link("x/y", "x/z")`，相当于让同一文件再有一个名字 `x/z`。这不是复制文件内容。文件系统必须能记录多个名字指向同一对象。

接下来调用 `unlink("x/y")`，删除最初打开时使用的名字。尽管目录里的名字已经变化，先前得到的 fd 仍然有效，可以继续执行 `write(fd, "def", 3)`。不管修改名字空间的是同一进程还是另一进程，已经打开的文件都不能只因为那个名字消失就突然换成别的对象。

<section class="lecture-slide rag-ppt" id="s0842" aria-labelledby="s0842-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0842-original" title="课堂板书 14:02 · 删掉 x/y 之后，最后一行仍用原来的 fd"><img src="assets/screen.local/s081-14-s0842.webp" width="1680" height="942" alt="课堂板书 14:02：顺着左边 fd 的箭头，再看下方的 link、unlink。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=842" title="从 14:02 打开原片（新标签页，原站可能有声音）" aria-label="从 14:02 打开原片（新标签页，原站可能有声音）"><time>14:02</time></a></div></header>
<div>
<h4 id="s0842-title">删掉 x/y 之后，最后一行仍用原来的 fd</h4>
<p>顺着左边 <code>fd</code> 的箭头，再看下方的 <code>link</code>、<code>unlink</code>。中间两步改的是目录项；最后的 <code>def</code> 接在 <code>abc</code> 之后，代码没有用 <code>x/z</code> 重新打开文件。</p>
</div>
</div>
</div>
</section>

由此得到实现上的结论：fd 所引用的对象必须独立于路径名；操作系统内部还需要一个“不带名字的文件”表示。名字只是找到它的途径之一，而不是对象本身。多个名字也不能有一个“主名字”、另一个“附属名字”，否则删除主名字时就很难保持这个接口语义。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开五步 API 示例的板书全页</summary><figure class="diagram" id="p03-original" title="课表板书 p.3 · 把路径、打开对象和当前位置分成三列"><img src="assets/slides.local/s081-14-p03.webp" width="2000" height="1125" alt="课表板书 p.3：右边三条批注分别解释路径、人能读懂的名字和隐含偏移，左边另有对 fd 所指对象的提示。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">把路径、打开对象和当前位置分成三列</h4>
<p>右边三条批注分别解释路径、人能读懂的名字和隐含偏移，左边另有对 <code>fd</code> 所指对象的提示。若每一步都成功，能读到 <code>abcdef</code> 的剩余路径是 <code>x/z</code>；讲义示例末注写成 <code>y/z</code>，与上面的 <code>link</code> 参数不符。</p>
</div>
</div>
</div>
</section>

Frans 顺便提醒，这只是常见 Unix 文件系统的 API，并不是持久存储的唯一组织方式。例如数据库同样持久保存数据，却提供不同的查询和更新接口。数据库可以建立在文件系统之上，也可能绕过部分文件系统功能、直接操作磁盘。接下来仍专注操作系统通常提供的文件接口。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　硬链接、inode 与两种存活条件

聊天区问：`link` 是否增加底层文件描述符的引用数，`unlink` 是否减少？讲者先回应这是增加、减少引用的思路，随后有同学进一步澄清：**操作对象应该是 inode，而不是文件描述符，对吗？** Frans 确认，`link/unlink` 作用于 inode 及其名字关系。

另一个问题是软链接与硬链接的区别。Frans 表示本讲不展开软链接；初始 xv6 提供硬链接，即多个目录项直接指向同一 inode，而下一个 fs 实验会要求补上符号链接。

然后正式引入 inode：它保存与名字无关的文件信息。文件系统内部用 inode number，即一个整数编号，标识 inode，而不是一直拿路径字符串来引用文件。

<section class="lecture-slide rag-ppt" id="s1038" aria-labelledby="s1038-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1038-original" title="课堂板书 17:18 · inode 编号是内部标识，不是名字的数量"><img src="assets/screen.local/s081-14-s1038.webp" width="1580" height="593" alt="课堂板书 17:18：右上角说文件信息独立于名字，左下把 inode # 和 link count 分两行写。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1038" title="从 17:18 打开原片（新标签页，原站可能有声音）" aria-label="从 17:18 打开原片（新标签页，原站可能有声音）"><time>17:18</time></a></div></header>
<div>
<h4 id="s1038-title">inode 编号是内部标识，不是名字的数量</h4>
<p>右上角说文件信息独立于名字，左下把 <code>inode #</code> 和 <code>link count</code> 分两行写。多给同一文件取一个名字会改变后者，并不会因此分配第二个 inode。</p>
</div>
</div>
</div>
</section>

从刚才的 API 可推导出 inode 至少要追踪两类“还活着”的理由。一类是 link count，统计还有多少名字指向它；另一类是课堂称为 open fd count 的打开引用。只要还有名字，不能删除文件；就算名字已经全部移除，只要进程仍打开着它，也不能回收内容。两类引用都消失，才可以真正释放存储。

最后，`read/write` 没有显式偏移参数，也再次要求打开文件这一层保存偏移。

> 编者注：源码里 `inode.ref` 不仅包含打开文件，还包含当前工作目录和路径查找期间的临时引用；`struct file.ref` 又是另一层计数。课堂的“open fd count”是概念简化，不能把三个字段混为一谈。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="课表板书 p.4 · 什么条件下才可以收回存储？"><img src="assets/slides.local/s081-14-p04.webp" width="2000" height="1125" alt="课表板书 p.4：大括号把 link count 与 open fd count 并列。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">什么条件下才可以收回存储？</h4>
<p>大括号把 <code>link count</code> 与 <code>open fd count</code> 并列。把最后一个名字删掉只让前一项归零；若已有打开者，还要等它放手。下方的 offset 是打开文件一侧要记的状态，不能当成所有名字共有的读写游标。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　从磁盘到名字的实现层次

inode 是文件系统的核心结构，文件描述符则把它接到进程。尽管不同文件系统的 API 很相似，其内部实现可以差别很大；为了理解复杂实现，按层次组织很有帮助。

底层是磁盘等存储设备，它真正提供跨断电保存数据的能力。上面是块缓存：把读过的磁盘数据留在内存里，避免一次次重新访问设备。再上面通常有日志层，许多文件系统利用日志实现崩溃安全；具体机制留待周三。

<section class="lecture-slide rag-ppt" id="s1158" aria-labelledby="s1158-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1158-original" title="课堂板书 19:18 · 先画上下两层：盘上的块和内存中的块"><img src="assets/screen.local/s081-14-s1158.webp" width="904" height="413" alt="课堂板书 19:18：下方 DISK 与上方 buf cache 隔着一条线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1158" title="从 19:18 打开原片（新标签页，原站可能有声音）" aria-label="从 19:18 打开原片（新标签页，原站可能有声音）"><time>19:18</time></a></div></header>
<div>
<h4 id="s1158-title">先画上下两层：盘上的块和内存中的块</h4>
<p>下方 <code>DISK</code> 与上方 <code>buf cache</code> 隔着一条线。缓存能替下一次读节约时间，却不能独自承担持久性：重启以后能重新读入缓存的，只有已经留在盘上的内容。</p>
</div>
</div>
</div>
</section>

日志之上，xv6 有 inode cache。Frans 强调，这层的主要作用是同步，而不只是少读磁盘。一个 inode 通常小于一个磁盘块，因此一个块能装多个 inode；内核仍需管理各个 inode 自己的状态与并发访问。再往上是 inode 的文件内容实现，完成字节读取与写入；最上层是路径名和 fd 操作。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="课表板书 p.5 · 从 names / fds 往下跟一次写入"><img src="assets/slides.local/s081-14-p05.webp" width="2000" height="1125" alt="课表板书 p.5：上方的名字和 fd 操作找到 inode，read/write 按字节处理文件。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">从 names / fds 往下跟一次写入</h4>
<p>上方的名字和 fd 操作找到 inode，<code>read/write</code> 按字节处理文件。向下经过标有同步职责的 <code>icache</code>，再经日志和块缓存接到磁盘。<code>icache</code> 按 inode 协调，<code>buf cache</code> 按整块协调；一个块可能装着多个 inode。</p>
</div>
</div>
</div>
</section>

这里的层次是理解工具，不是说每个真实文件系统都严格遵循同一分层，也不是说 xv6 从不跨层调用。但大多数实现都能辨认出设备、块缓存、日志、inode 和名字解析这些职责。接下来从最底部的存储设备讲起，逐步走到磁盘布局与缓存实现。

## 把存储设备划成可寻址的块

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　存储设备、sector 与 block

存储设备有许多种，区别包括容量、速度与持久性。常见的两类是 SSD 与磁性硬盘。课堂给出的数量级是：SSD 访问约为 100 微秒到毫秒，机械盘的一次随机块访问则常在 10 毫秒左右。这里是建立延迟直觉，并非针对所有设备的精确基准。

<section class="lecture-slide rag-ppt" id="s1339" aria-labelledby="s1339-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1339-original" title="课堂板书 22:19 · 同样一次随机访问，等多久？"><img src="assets/screen.local/s081-14-s1339.webp" width="1490" height="397" alt="课堂板书 22:19：两只设备框边分别写着 SSD 的约 100 微秒至 1 毫秒和 HDD 的约 10 毫秒。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1339" title="从 22:19 打开原片（新标签页，原站可能有声音）" aria-label="从 22:19 打开原片（新标签页，原站可能有声音）"><time>22:19</time></a></div></header>
<div>
<h4 id="s1339-title">同样一次随机访问，等多久？</h4>
<p>两只设备框边分别写着 SSD 的约 100 微秒至 1 毫秒和 HDD 的约 10 毫秒。它们是课堂用来比较等待成本的量级，不能拿来直接推算顺序读一整份文件的时间。</p>
</div>
</div>
</div>
</section>

术语上要区分 sector 与 block。Sector 历史上指设备能读写的基本单位，典型大小是 512 字节。Block 则常由操作系统或文件系统定义，可能由一个或多个 sector 组成；xv6 的 `BSIZE` 是 1024 字节，即两个这样的扇区。有时文档又把设备 sector 称为 block，所以看代码时必须明确单位。

板书把 CPU、内存和存储画在总线上。文件系统代码在 CPU 上执行，把运行时结构放在内存里，再通过设备接口读写磁盘。抽象地说，设备接受“读某个块”或“把这些数据写到某个块”的请求。

这个描述省略了不少硬件细节。SSD 与 HDD 内部工作方式很不同，但设备控制器隐藏了大部分差异，使上层能围绕块号与数据组织操作，而不需要在每一次文件读写中操纵机械磁头或闪存单元。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　异步设备完成与块数组抽象

Frans 接着说明，设备通常通过标准总线或控制接口与处理器通信。驱动给出块号、数据位置与命令，设备执行对应工作。不同介质的性能性质不一样，但面向文件系统的基本编程模型可以相近。

<section class="lecture-slide rag-ppt" id="s1455" aria-labelledby="s1455-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1455-original" title="课堂板书 24:15 · 总线两端的读写，单位不一定相同"><img src="assets/screen.local/s081-14-s1455.webp" width="1599" height="934" alt="课堂板书 24:15：CPU 与内存画在横线上方，SSD 与 HDD 在下方。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1455" title="从 24:15 打开原片（新标签页，原站可能有声音）" aria-label="从 24:15 打开原片（新标签页，原站可能有声音）"><time>24:15</time></a></div></header>
<div>
<h4 id="s1455-title">总线两端的读写，单位不一定相同</h4>
<p>CPU 与内存画在横线上方，SSD 与 HDD 在下方。右侧 <code>sector</code> 旁是 512，<code>blocks</code> 旁是 1024；在这个例子中，一次文件系统块请求覆盖两个扇区，而不是两个文件。</p>
</div>
</div>
</div>
</section>

**学生问：** 读写接口是否同时提供同步和异步选择？讲者用之前的控制台驱动作类比：CPU 或驱动发出“开始读”“开始写”的命令，设备之后完成，再产生中断通知完成。驱动可能比控制台驱动复杂得多，但仍能看见上半部发请求、下半部处理中断，以及读写控制寄存器这样的结构。

因此，硬件命令的完成与调用者是否等待，不应该混为同一件事。课堂此处说明的是设备/驱动可以通过中断报告完成，并未给出一个新的用户态异步 I/O API。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开设备、延迟和读写单位的整页示意</summary><figure class="diagram" id="p06-original" title="课表板书 p.6 · 发请求、等完成，是两个时刻"><img src="assets/slides.local/s081-14-p06.webp" width="2000" height="1125" alt="课表板书 p.6：沿 read、write 的箭头看主机与设备之间的往返。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">发请求、等完成，是两个时刻</h4>
<p>沿 <code>read</code>、<code>write</code> 的箭头看主机与设备之间的往返。图中的 PCIe 是课堂硬件示意；收到设备完成中断后，驱动仍需让原来等这次请求的调用者继续，不能从这张图推出用户调用立即返回。</p>
</div>
</div>
</div>
</section>

从文件系统视角，可以把磁盘看成一个很大的块数组：0、1、2……直到设备末尾。文件系统的任务是把数据结构放在这个数组中，确保重启后仍能根据盘上内容解释出文件和目录。接下来具体画出 xv6 如何划分这个数组。

<section class="lecture-slide rag-ppt" id="s1607" aria-labelledby="s1607-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1607-original" title="课堂板书 26:47 · 没有文件名的磁盘长什么样？"><img src="assets/screen.local/s081-14-s1607.webp" width="1641" height="350" alt="课堂板书 26:47：横条最左边只标了 0、1，右侧一直延伸。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1607" title="从 26:47 打开原片（新标签页，原站可能有声音）" aria-label="从 26:47 打开原片（新标签页，原站可能有声音）"><time>26:47</time></a></div></header>
<div>
<h4 id="s1607-title">没有文件名的磁盘长什么样？</h4>
<p>横条最左边只标了 0、1，右侧一直延伸。接下来每条竖线都在这个统一的磁盘块坐标里划分用途，还没有出现任何文件内部的第几个块。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　超级块、日志区、inode 区与位图

xv6 的布局很简单，却仍具有传统 Unix 文件系统的典型形态。块 0 通常留作引导用途；块 1 是 superblock，描述整个文件系统，例如一共有多少块，以及各区域的位置与大小。

<section class="lecture-slide rag-ppt" id="s1695" aria-labelledby="s1695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1695-original" title="课堂板书 28:15 · 1 后面的一段为什么到 32 才结束？"><img src="assets/screen.local/s081-14-s1695.webp" width="1642" height="464" alt="课堂板书 28:15：左端的 S 是块 1 的超级块，下一段 log 从 2 起。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1695" title="从 28:15 打开原片（新标签页，原站可能有声音）" aria-label="从 28:15 打开原片（新标签页，原站可能有声音）"><time>28:15</time></a></div></header>
<div>
<h4 id="s1695-title">1 后面的一段为什么到 32 才结束？</h4>
<p>左端的 <code>S</code> 是块 1 的超级块，下一段 <code>log</code> 从 2 起。右界 32 是下一段的起点，所以日志长度是 32 减 2，不能连块 32 也算进去。</p>
</div>
</div>
</div>
</section>

课堂这个小镜像中，块 0 留空，日志从块 2 开始，占 30 块，也就是块 2–31。inode 区从块 32 开始，到块 44；每个 inode 64 字节，一个 1024 字节块能装多个 inode。块 45 是分配位图，后面从块 46 开始是内容块，保存普通文件或目录的内容。

位图说明哪些块空闲、哪些已经使用。超级块、inode、位图等不是用户文件的正文，而是让文件系统知道怎样解释和管理正文的元信息，通常统称 metadata。目录内容虽然位于数据块区，其语义仍是名字关系的元数据。

<section class="lecture-slide rag-ppt" id="s1783" aria-labelledby="s1783-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1783-original" title="课堂板书 29:43 · 45 记录占用情况，46 才开始放内容"><img src="assets/screen.local/s081-14-s1783.webp" width="1638" height="712" alt="课堂板书 29:43：从 inodes 的 32 向右数，到 45 前共有 13 块；45 是位图本身，46 右侧才是数据区。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1783" title="从 29:43 打开原片（新标签页，原站可能有声音）" aria-label="从 29:43 打开原片（新标签页，原站可能有声音）"><time>29:43</time></a></div></header>
<div>
<h4 id="s1783-title">45 记录占用情况，46 才开始放内容</h4>
<p>从 <code>inodes</code> 的 32 向右数，到 45 前共有 13 块；45 是位图本身，46 右侧才是数据区。根目录的内容虽然放在这里，作用却是描述名字到 inode 的对应关系。</p>
</div>
</div>
</div>
</section>

**学生问：** 引导块里装的是让操作系统启动的代码吗？讲者先从一般情形回答：通常是一小块启动代码，先让机器运行起来，再进一步载入操作系统。学生随即追问，那 xv6 内核是不是也放在虚拟磁盘里？这个问题在下一段具体区分真实引导过程和本课程使用的 QEMU 方式。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　QEMU 启动捷径与 inode 编号换算

Frans 解释，课程使用 QEMU 时走了捷径：命令行 `-kernel` 直接指定要加载的内核文件，QEMU 把它载入相应物理地址，因此不必让 `fs.img` 里的引导块再去读内核。学生复述理解：启动模拟器时已经把程序路径交给它，它不需要先从虚拟文件系统读内核；讲者确认。

随后回到 inode 定位。假设一个 inode 是 64 字节，inode 区从块 32 开始，想读 inode 10，应读哪个磁盘块？有同学提出从 inode 区起点加上 inode 编号，讲者追问：能直接加 10 吗，单位是不是一致？

关键是先把 inode 编号换成字节距离，再换成块数。每块能放 $1024/64=16$ 个 inode，所以包含 inode $i$ 的块号为

$$32+\left\lfloor\frac{64i}{1024}\right\rfloor=32+\left\lfloor\frac{i}{16}\right\rfloor.$$

inode 10 仍在块 32；inode 17 则在块 33。块内位置也由编号决定，因此只要知道 inode 编号与 inode 区起点，就能找到它在磁盘上的字节。

<section class="lecture-slide rag-ppt" id="s1965" aria-labelledby="s1965-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1965-original" title="课堂板书 32:45 · 把 inode 的个数换成块数再相加"><img src="assets/screen.local/s081-14-s1965.webp" width="1573" height="375" alt="课堂板书 32:45：板书下方把 inode # × 64 放在分子，分母是 1024。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1965" title="从 32:45 打开原片（新标签页，原站可能有声音）" aria-label="从 32:45 打开原片（新标签页，原站可能有声音）"><time>32:45</time></a></div></header>
<div>
<h4 id="s1965-title">把 inode 的个数换成块数再相加</h4>
<p>板书下方把 <code>inode # × 64</code> 放在分子，分母是 1024。取整数商才可以与 32 相加；余数给块内字节偏移。代入 10，得到块 32、偏移 640。</p>
</div>
</div>
</div>
</section>

> 编者注：字幕中的物理加载地址被截成“08000”，不据此补写课堂原话；固定源码的启动布局另见公共资料和第 3 讲。上述 inode 算式按板书、`IBLOCK` 与 64 字节 `dinode` 校订；这里的 32 只针对课堂镜像，通用实现从超级块读取 `inodestart`。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开布局与 inode 换算全图</summary><figure class="diagram" id="p07-original" title="课表板书 p.7 · 一张图分清三种编号"><img src="assets/slides.local/s081-14-p07.webp" width="2000" height="1125" alt="课表板书 p.7：上方 32、33 是磁盘块号，下方 10 是 inode 编号，64 是每个磁盘 inode 的字节数。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">一张图分清三种编号</h4>
<p>上方 32、33 是磁盘块号，下方 10 是 inode 编号，64 是每个磁盘 inode 的字节数。换成 inode 17，先跨过一整块，再前进一个槽，落在块 33 的偏移 64；并不是磁盘块 17。</p>
</div>
</div>
</div>
</section>

## 沿块号读正文，沿目录项找名字

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　磁盘 inode 里保存哪些地址？

现在看 inode 的内部。Frans 画出一个 64 字节的磁盘结构：有 `type`，表示普通文件、目录等；有 `nlink`，记录多个名字；有以字节为单位的文件长度 `size`。后面跟着一组块号。

xv6 的前 12 个块号是直接地址，对应文件的前 12 个逻辑数据块。如果文件只有两个字节，只需分配一个内容块，在第一个直接地址槽里记录它的磁盘块号；不会因为 inode 有 12 个槽，就把 12 个数据块全分配出来。

<section class="lecture-slide rag-ppt" id="s2056" aria-labelledby="s2056-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2056-original" title="课堂板书 34:16 · 先看放得进 inode 的那部分地址"><img src="assets/screen.local/s081-14-s2056.webp" width="796" height="939" alt="课堂板书 34:16：type、nlink、size 在上，下面开始列 bn0、bn1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2056" title="从 34:16 打开原片（新标签页，原站可能有声音）" aria-label="从 34:16 打开原片（新标签页，原站可能有声音）"><time>34:16</time></a></div></header>
<div>
<h4 id="s2056-title">先看放得进 inode 的那部分地址</h4>
<p><code>type</code>、<code>nlink</code>、<code>size</code> 在上，下面开始列 <code>bn0</code>、<code>bn1</code>。左边的 12 是预留的直接地址槽数，不是每次新建文件就要分配的内容块数。</p>
</div>
</div>
</div>
</section>

另外还有一个间接块地址。这个槽不直接指向文件正文，而是指向一个专门存块号的磁盘块。块大小是 1024 字节，块号占 4 字节，所以这个间接块能放 256 个数据块号。

因此逻辑数据块 0–11 的地址直接在 inode 中；逻辑块 12 起要先查间接块，再取得真正的数据块地址。这里多了一层访问，但 inode 本身仍能保持固定且较小的尺寸。

<section class="lecture-slide rag-ppt" id="s2143" aria-labelledby="s2143-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2143-original" title="课堂板书 35:43 · 第 13 个数据块的地址搬到哪里？"><img src="assets/screen.local/s081-14-s2143.webp" width="1313" height="750" alt="课堂板书 35:43：从左栏最下面的间接地址顺着弧线走，右侧另一个方框的首项是 bn12。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2143" title="从 35:43 打开原片（新标签页，原站可能有声音）" aria-label="从 35:43 打开原片（新标签页，原站可能有声音）"><time>35:43</time></a></div></header>
<div>
<h4 id="s2143-title">第 13 个数据块的地址搬到哪里？</h4>
<p>从左栏最下面的间接地址顺着弧线走，右侧另一个方框的首项是 <code>bn12</code>。这个框本身占一个块，却只存放地址；表中第 0 项才指向文件的逻辑块 12。</p>
</div>
</div>
</div>
</section>

讲者随即让同学计算最大文件大小。一位同学回答，是 268 乘以 1024 字节。计算来自 12 个直接数据块加上间接块所描述的 256 个数据块；间接块自身存放地址，不是文件正文的一部分。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　268 KiB 的上限与双重间接

Frans 接着把算式写完整：$(12+256)\times1024$，即 268 KiB。能装下一段视频或一首歌吗？同学打趣说很短的歌也许可以；这个上限显然太小，真实文件系统通常需要大得多的文件。

<section class="lecture-slide rag-ppt" id="s2205" aria-labelledby="s2205-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2205-original" title="课堂板书 36:45 · 容量只数能放正文的块"><img src="assets/screen.local/s081-14-s2205.webp" width="1687" height="948" alt="课堂板书 36:45：右上角的算式是 (256 + 12) × 1024 bytes。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2205" title="从 36:45 打开原片（新标签页，原站可能有声音）" aria-label="从 36:45 打开原片（新标签页，原站可能有声音）"><time>36:45</time></a></div></header>
<div>
<h4 id="s2205-title">容量只数能放正文的块</h4>
<p>右上角的算式是 <code>(256 + 12) × 1024 bytes</code>。左下的间接入口和右边的 256 个地址合起来提供 256 个内容块，不能因为还有一块地址表就再给文件长度加 1024。</p>
</div>
</div>
</div>
</section>

怎样修改表示来扩大上限？同学提出扩展间接部分。讲者说明，可以再引入一个 double-indirect，即二级间接地址：它指向的块保存 256 个一级间接块的地址，而每个一级间接块再保存 256 个数据块地址。结构类似之前见过的多级页表，增加一层便能扩展很多。

这首先是磁盘数据结构的选择。可以用这种简单树，也可以采用 B 树或其他更复杂的组织。xv6 继承早期 Unix 的简单设计，fs 实验会让大家加入双重间接寻址，支持更大的文件。

**学生问：** 256 是因为这些地址正好占一个完整块吗？讲者先说明总数据容量是“256 加 12”，不是把保存地址的间接块算成内容；学生进一步澄清想问“为什么恰好 256”。答复是：每个块号 4 字节，$1024/4=256$。

讲者再提出一个相关限制：如果块号只有 4 字节，总共又能表示多大的磁盘？这个问题接到下一窗口。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　间接层级不会自动无限延伸

对 4 字节块号的问题，同学答出 $2^{32}$。Frans 指出，真实存储的规模可能要求更大的编号。这里的 $2^{32}$ 是可编码的块号数量，而不是“只能有 4 GiB 字节”；要得到寻址字节量，还得乘以块大小。

另一位同学仍对最大文件大小有疑问：间接块所指向的块能不能继续指向更多块？Frans 澄清，默认 xv6 不是任意层级的树。规定就是 12 个直接块号，外加一个容纳 256 个数据地址的间接块，没有更多层。要继续间接，必须修改磁盘格式与解释这些地址的代码，不能把普通数据恰好看成数字就当成下一层指针。

实验会拿出原有直接地址槽中的一个，将其改为双重间接入口；这个入口指向一组间接块地址，间接块再指向文件内容，从而扩大上限。

<section class="lecture-slide rag-ppt" id="s2445" aria-labelledby="s2445-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2445-original" title="课堂板书 40:45 · 沿下方新增的分支，多走一层地址表"><img src="assets/screen.local/s081-14-s2445.webp" width="1691" height="953" alt="课堂板书 40:45：原先的弧线通向单重间接块，下方新画的两只小框才是双重间接的构想。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2445" title="从 40:45 打开原片（新标签页，原站可能有声音）" aria-label="从 40:45 打开原片（新标签页，原站可能有声音）"><time>40:45</time></a></div></header>
<div>
<h4 id="s2445-title">沿下方新增的分支，多走一层地址表</h4>
<p>原先的弧线通向单重间接块，下方新画的两只小框才是双重间接的构想。图中把新入口画到外面便于说明；实验要保住磁盘 inode 的大小，实际需让出一个直接地址槽。</p>
</div>
</div>
</div>
</section>

接下来换一个具体读取问题：希望读取文件中偏移 8000 的字节，应当读取哪个磁盘块？同学尝试说先减掉 12 个直接块覆盖的字节数，再在间接块里找。讲者把问题拉回第一步：先除以块大小 1024，看看逻辑块号落在直接范围还是间接范围；8000 尚未超过 12 个直接块覆盖的区域。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　从字节偏移找到数据块，再引出目录项

计算 $8000/1024$ 的整数商为 7，所以目标位于逻辑块 7。应从 inode 的直接地址数组取 `addrs[7]`，其中的值才是要读取的**磁盘块号**。不能把商 7 当成“读取磁盘块 7”，因为文件逻辑位置与全盘块编号是两种坐标。

读出该块后，再计算余数 $8000\bmod1024=832$，从块内偏移 832 取得目标字节。完整过程就是：字节偏移换成逻辑块号，按逻辑块号查 inode 地址结构，读实际磁盘块，再用余数找块内字节。到此，已经有足够的信息支持普通文件 read/write 的定位部分。

<section class="lecture-slide rag-ppt" id="s2595" aria-labelledby="s2595-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2595-original" title="课堂板书 43:15 · 同一个 8000，做一次除法和一次取余"><img src="assets/screen.local/s081-14-s2595.webp" width="430" height="445" alt="课堂板书 43:15：右边上下两式都以 1024 为单位。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2595" title="从 43:15 打开原片（新标签页，原站可能有声音）" aria-label="从 43:15 打开原片（新标签页，原站可能有声音）"><time>43:15</time></a></div></header>
<div>
<h4 id="s2595-title">同一个 8000，做一次除法和一次取余</h4>
<p>右边上下两式都以 1024 为单位。商 7 选中 <code>addrs[7]</code>，即从零数的第八个直接槽；余数 832 才是到目标磁盘块里面继续走的字节数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开含双重间接草图的板书终稿</summary><figure class="diagram" id="p08-original" title="课表板书 p.8 · 把原始格式、扩容设想和寻址例题分开读"><img src="assets/slides.local/s081-14-p08.webp" width="2000" height="1125" alt="课表板书 p.8：先读左边 12 个直接地址和中间的单级表，右上角 268 是这套原始格式的块数上限。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">把原始格式、扩容设想和寻址例题分开读</h4>
<p>先读左边 12 个直接地址和中间的单级表，右上角 268 是这套原始格式的块数上限。下缘的双重间接分支是后加的扩容设想，不能算进上方公式；右边的 8000 例题甚至不需要经过一级间接。</p>
</div>
</div>
</div>
</section>

接着讲目录。文件系统不只保存匿名字节，还提供用户友好的层次名字。Unix 的巧妙做法是：**目录也像一个文件，只是其内容具有文件系统认识的结构。** 因此可复用 inode 和数据块表示它。

xv6 的目录格式极简单：内容由固定大小的目录项组成。每项前 2 字节是 inode 编号，后 14 字节是文件名，总计 16 字节。靠这两个字段，就能把人可读名字与不带名字的 inode 连接起来，也就能实现路径查找。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　逐级解析 /y/x

<section class="lecture-slide rag-ppt" id="s2710" aria-labelledby="s2710-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2710-original" title="课堂板书 45:10 · 一条目录项只有两栏"><img src="assets/screen.local/s081-14-s2710.webp" width="1206" height="735" alt="课堂板书 45:10：左栏的 2 和右栏的 14 都按字节计。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2710" title="从 45:10 打开原片（新标签页，原站可能有声音）" aria-label="从 45:10 打开原片（新标签页，原站可能有声音）"><time>45:10</time></a></div></header>
<div>
<h4 id="s2710-title">一条目录项只有两栏</h4>
<p>左栏的 2 和右栏的 14 都按字节计。比较名字时读右侧，匹配后取左侧编号去找 inode。若该编号是 0，这一格可以复用，而不是去找一个叫 0 的文件。</p>
</div>
</div>
</div>
</section>

Frans 用 `/y/x` 说明路径查找。开头的 `/` 表示从根目录开始；根 inode 的编号是事先约定的，xv6 中为 1。根据先前的布局，它位于 inode 区第一个块，也就是课堂镜像的块 32。64 字节 inode 的布局使 inode 1 位于该块内的字节偏移 64。

读到根 inode 后，还要读它的内容块。inode 的直接、间接地址结构告诉文件系统这些块在哪里；查找代码扫描目录项，寻找名字 `y`。如果第一个内容块没有目标，就继续检查后面的块，直到找到或确认不存在。

<section class="lecture-slide rag-ppt" id="s2810" aria-labelledby="s2810-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2810-original" title="课堂板书 46:50 · 遇到开头的斜杠，先读哪个目录？"><img src="assets/screen.local/s081-14-s2810.webp" width="653" height="498" alt="课堂板书 46:50：右上方 /y/x 的箭头落在根 inode 1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2810" title="从 46:50 打开原片（新标签页，原站可能有声音）" aria-label="从 46:50 打开原片（新标签页，原站可能有声音）"><time>46:50</time></a></div></header>
<div>
<h4 id="s2810-title">遇到开头的斜杠，先读哪个目录？</h4>
<p>右上方 <code>/y/x</code> 的箭头落在根 inode 1。先扫描的是根目录的数据块，找的是第一段名字 <code>y</code>；不是直接在根目录里搜末尾的 <code>x</code>。</p>
</div>
</div>
</div>
</section>

假设找到的 `y` 对应 inode 251。下一步读取 inode 251，再扫描该目录内容中的 `x`。找到后，返回 `x` 对应的 inode，这就是整个路径解析的结果。

课堂中讲者一度把第一层名字口述成 `x`，随后自行纠正：先找 `y`，再在 `y` 中找 `x`。这里按纠正后的顺序整理。重要的不是示例 inode 251 这个数值，而是每一层都重复“目录 inode → 目录内容 → 名字对应的下一级 inode”。

<section class="lecture-slide rag-ppt" id="s2875" aria-labelledby="s2875-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2875-original" title="课堂板书 47:55 · 沿改正后的箭头，先找 y 再找 x"><img src="assets/screen.local/s081-14-s2875.webp" width="1693" height="940" alt="课堂板书 47:55：图上写入 251 的位置是目录项的 inum 一栏。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2875" title="从 47:55 打开原片（新标签页，原站可能有声音）" aria-label="从 47:55 打开原片（新标签页，原站可能有声音）"><time>47:55</time></a></div></header>
<div>
<h4 id="s2875-title">沿改正后的箭头，先找 y 再找 x</h4>
<p>图上写入 251 的位置是目录项的 <code>inum</code> 一栏。右下的下一步是读取这个目录 inode、扫描它的内容来找 <code>x</code>。251 是为讲解随手选的编号，并不是稍后终端里实测出的值。</p>
</div>
</div>
</div>
</section>

## 跟踪一次重定向的十一条更新

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　目录类型检查与创建干净镜像

**学生问：** 目录在磁盘上也像文件，系统在哪个标志位知道它是目录还是普通文件？Frans 回答，区别就在 inode 的 `type` 字段。路径解析如果还要往下查，而当前 inode 却是普通文件，文件系统会报错，不能把普通文件内容随意当目录项解析。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开目录格式和路径解析的板书全页</summary><figure class="diagram" id="p09-original" title="课表板书 p.9 · 目录项里为什么没有类型字段？"><img src="assets/slides.local/s081-14-p09.webp" width="2000" height="1125" alt="课表板书 p.9：左侧表格只记录名字和编号，不能证明命中的对象还是目录。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">目录项里为什么没有类型字段？</h4>
<p>左侧表格只记录名字和编号，不能证明命中的对象还是目录。沿右边的路径继续往下之前，要读出下一级 inode 并检查 <code>type</code>。在 2020 参考快照的 <code>mkfs</code> 中，<code>NINODES</code> 为 200，所以图中 251 只作推演。</p>
</div>
</div>
</div>
</section>

接着评价查找性能。xv6 要扫描目录内容才能找名字，效率并不高；真实文件系统常用更复杂的数据结构加速大目录查找。可以把熟悉的数据结构变成磁盘数据结构来改善性能，但 xv6 为了便于解释选择了简单线性结构。

之后切到实际 xv6，准备通过运行命令观察修改了哪些块。讲者已经做过 `make clean`，解释说需要新的文件系统时要确保旧镜像被清掉，然后 `make qemu` 会构建干净镜像。这也是许多同学实验时会遇到的现象：旧 `fs.img` 保留着之前的内容。

<section class="lecture-slide rag-ppt" id="s3018" aria-labelledby="s3018-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3018-original" title="终端演示 50:18 · 先在宿主机上准备新的 fs.img"><img src="assets/screen.local/s081-14-s3018.webp" width="586" height="118" alt="终端演示 50:18：ls 列出的有 Makefile、mkfs、user，没有旧的 fs.img。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3018" title="从 50:18 打开原片（新标签页，原站可能有声音）" aria-label="从 50:18 打开原片（新标签页，原站可能有声音）"><time>50:18</time></a></div></header>
<div>
<h4 id="s3018-title">先在宿主机上准备新的 fs.img</h4>
<p><code>ls</code> 列出的有 <code>Makefile</code>、<code>mkfs</code>、<code>user</code>，没有旧的 <code>fs.img</code>。光标停在 <code>make qemu</code> 后面；这是构建前的宿主机目录，不是 xv6 启动后的根目录。</p>
</div>
</div>
</div>
</section>

屏幕上出现 `mkfs` 命令，它创建新的磁盘镜像，并把命令行列出的用户程序等文件装进去。也就是说，“新建镜像”不是一个完全没有数据的空盘；它已经含有启动后要运行的用户工具。下一段用构建输出核对前面的磁盘布局。

<section class="lecture-slide rag-ppt" id="s3050" aria-labelledby="s3050-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3050-original" title="终端演示 50:50 · 镜像刚建好，为什么已经有文件？"><img src="assets/screen.local/s081-14-s3050.webp" width="954" height="167" alt="终端演示 50:50：反白的 mkfs/mkfs fs.img 后面列了 README 和一串用户程序。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3050" title="从 50:50 打开原片（新标签页，原站可能有声音）" aria-label="从 50:50 打开原片（新标签页，原站可能有声音）"><time>50:50</time></a></div></header>
<div>
<h4 id="s3050-title">镜像刚建好，为什么已经有文件？</h4>
<p>反白的 <code>mkfs/mkfs fs.img</code> 后面列了 <code>README</code> 和一串用户程序。下面另有 <code>-kernel kernel/kernel</code>，说明内核由 QEMU 单独装载；不能把镜像中已有的文件都算作内核引导代码。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　echo hi 的三组写入轨迹

`mkfs` 的输出显示：总共 1000 个块，其中 46 个是布局中的元数据块，包括引导块、超级块、30 个日志块、13 个 inode 块和 1 个位图块；其余 954 个是数据块。这个镜像很小，后续大文件实验需要更大的文件系统。

<section class="lecture-slide rag-ppt" id="s3136" aria-labelledby="s3136-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3136-original" title="终端演示 52:16 · 先读容量，再找命令的起跑线"><img src="assets/screen.local/s081-14-s3136.webp" width="954" height="319" alt="终端演示 52:16：nmeta 46 与 blocks 954 加起来才是 total 1000。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3136" title="从 52:16 打开原片（新标签页，原站可能有声音）" aria-label="从 52:16 打开原片（新标签页，原站可能有声音）"><time>52:16</time></a></div></header>
<div>
<h4 id="s3136-title">先读容量，再找命令的起跑线</h4>
<p><code>nmeta 46</code> 与 <code>blocks 954</code> 加起来才是 <code>total 1000</code>。下面的 33、33、46、32 都出现在 <code>init: starting sh</code> 前面；分析重定向时，应从 shell 提示符之后重新数。</p>
</div>
</div>
</div>
</section>

Frans 对 xv6 加了打印，每当记录某个块的写入就显示块号，借此追踪文件操作。他执行 `echo "hi" > x`，然后把结果复制到编辑器中，划成三组：创建文件、写入参数（课堂简称 `hi`）、写入结尾换行。

<section class="lecture-slide rag-ppt" id="s3152" aria-labelledby="s3152-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3152-original" title="终端演示 52:32 · 只抄提示符之后的十一行"><img src="assets/screen.local/s081-14-s3152.webp" width="261" height="276" alt="终端演示 52:32：实际命令是 echo &quot;hi&quot; &gt; x，带双引号。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3152" title="从 52:32 打开原片（新标签页，原站可能有声音）" aria-label="从 52:32 打开原片（新标签页，原站可能有声音）"><time>52:32</time></a></div></header>
<div>
<h4 id="s3152-title">只抄提示符之后的十一行</h4>
<p>实际命令是 <code>echo &quot;hi&quot; &gt; x</code>，带双引号。紧随其后的 <code>write:</code> 列表会重复出现 33 和 595；打印发生在 <code>log_write</code>，同一个块在一次事务里可以被多次登记。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3180" aria-labelledby="s3180-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3180-original" title="课堂分组 53:00 · 把前五条从输出中分出来"><img src="assets/screen.local/s081-14-s3180.webp" width="399" height="409" alt="课堂分组 53:00：讲者把终端输出抄到编辑器，先写上 create the file。" /></figure>
<div><span>课堂分组</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）" aria-label="从 53:00 打开原片（新标签页，原站可能有声音）"><time>53:00</time></a></div></header>
<div>
<h4 id="s3180-title">把前五条从输出中分出来</h4>
<p>讲者把终端输出抄到编辑器，先写上 <code>create the file</code>。第一组是 33、33、46、32、33；下方暂时只分出 45、595、595、33 和 595、33 两组，还没有解释它们分别改了什么。</p>
</div>
</div>
</div>
</section>

为什么是两个数据写调用？讲者打开 `echo` 的源码，说明它向 fd 1 写各个参数，最后另写一个换行。因此，不要把一个 shell 命令等同于一次文件系统操作：重定向先创建/打开目标，echo 写参数，随后再写换行，每一步又可能引起多个内部块更新。

<section class="lecture-slide rag-ppt" id="s3216" aria-labelledby="s3216-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3216-original" title="源码走读 53:36 · 循环变量 i 遍历的是参数，不是字符"><img src="assets/screen.local/s081-14-s3216.webp" width="587" height="352" alt="源码走读 53:36：看循环内第一条 write：地址是 argv[i]，长度取整个参数的 strlen。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3216" title="从 53:36 打开原片（新标签页，原站可能有声音）" aria-label="从 53:36 打开原片（新标签页，原站可能有声音）"><time>53:36</time></a></div></header>
<div>
<h4 id="s3216-title">循环变量 i 遍历的是参数，不是字符</h4>
<p>看循环内第一条 <code>write</code>：地址是 <code>argv[i]</code>，长度取整个参数的 <code>strlen</code>。最后一个参数走 <code>else</code>，另写一个换行符。即使下面的块号 595 连续出现两次，也不能据此拆成两次字符写。</p>
</div>
</div>
</div>
</section>

接下来不急着进入所有源码，而是将这串块号与前面的布局图对照，让同学根据“这个块装什么”推断“为什么需要修改它”。

> 编者注：约 64:24 讲者进一步说明打印加在 `log_write`。这些是逻辑块更新记录，不等同于已逐个写到持久介质的实际 I/O 顺序；日志写回机制留到下一讲。课表文字提纲用 `bwrite` 标注这份短表，还在 595 的一处旁注中写了 524。这里按屏幕上的块号和讲者说明的打印位置区分。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　为什么创建一个文件先写两次块 33？

Frans 把写入列表和磁盘布局并排，问创建文件时第一条写块 33 可能是什么。同学回答是写 inode。讲者进一步确认，块 33 属于 inode 区，容纳一组 inode；新文件分到的 inode 恰好在其中。

<section class="lecture-slide rag-ppt" id="s3260" aria-labelledby="s3260-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3260-original" title="板书与运行记录 54:20 · 用 32 和 45 两个边界圈出块 33"><img src="assets/screen.local/s081-14-s3260.webp" width="1152" height="423" alt="板书与运行记录 54:20：左图标出 inode 区从 32 开始，在位图 45 之前结束。" /></figure>
<div><span>板书与运行记录</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3260" title="从 54:20 打开原片（新标签页，原站可能有声音）" aria-label="从 54:20 打开原片（新标签页，原站可能有声音）"><time>54:20</time></a></div></header>
<div>
<h4 id="s3260-title">用 32 和 45 两个边界圈出块 33</h4>
<p>左图标出 inode 区从 32 开始，在位图 45 之前结束。右边创建组中同一个 33 出现三次，单凭它在这一区间，只能判断被改的是装 inode 的块；还不知道具体改了哪个字段。</p>
</div>
</div>
</div>
</section>

第一次写很可能用于占用空闲 inode。xv6 用 `type` 表示是否分配：0 是空闲，普通文件、目录等是其他值。创建者找到空 inode，把类型从空闲改为文件，并记录更新，使它不再被其他创建者当作空闲。

第二次又写 33，学生判断是在填 inode 的其余信息。讲者确认，例如把链接数设置为 1：新文件即将通过目录里的一个名字被引用。这两次写在同一个磁盘块上，但逻辑职责不同，一次是分配标记，一次是初始化元数据。

然后问块 46。有人先想到位图，又根据布局纠正：位图是 45，46 是第一个数据块。它是谁的数据？同学提出是根目录的内容。讲者确认，应当是根目录 inode 1 的第一个内容块；下一步需要说明，创建 `x` 为什么会改它。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　目录内容、目录 inode 与新数据块

创建文件不只分配 inode，还必须让名字出现在目录里。因此写块 46，是在根目录的内容中增加一个 `x` 目录项，把这个名字连接到刚才分配的 inode。

为什么下一条是块 32？它包含根目录 inode。学生指出目录长度发生变化，讲者解释：加入一个 16 字节目录项，使目录的 size 增加，因而要更新根目录 inode。创建阶段还有最后一次对新文件 inode 块（33）的更新，讲者暂时把原因悬置，没有在这里展开。

<section class="lecture-slide rag-ppt" id="s3450" aria-labelledby="s3450-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3450-original" title="课堂批注 57:30 · 根目录 inode 1 的第一块，为什么是 46？"><img src="assets/screen.local/s081-14-s3450.webp" width="672" height="197" alt="课堂批注 57:30：讲者在 46 后补了 first block of the root directory (inode 1)。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3450" title="从 57:30 打开原片（新标签页，原站可能有声音）" aria-label="从 57:30 打开原片（新标签页，原站可能有声音）"><time>57:30</time></a></div></header>
<div>
<h4 id="s3450-title">根目录 inode 1 的第一块，为什么是 46？</h4>
<p>讲者在 46 后补了 <code>first block of the root directory (inode 1)</code>。这一行改目录项，下一行的 32 才更新装有根 inode 的块。46 与 1 分属磁盘块号和 inode 编号，不能互换。</p>
</div>
</div>
</div>
</section>

> **编者校正：** 写了一个 16 字节目录项，不一定把目录延长 16 字节。参考快照的 `mkfs` 把根目录长度补到块边界，`dirlink` 优先找 `inum == 0` 的空项。即便复用空项、长度没变，`writei` 对非零长度写仍调用 `iupdate`。所以 32 可以确认根 inode 被更新，不能单靠这一行断定 `size` 增大；这次课堂打印没有列出前后长度。

然后进入写 `hi` 的第二阶段。首先写块 45，学生认出这是位图。新文件原本没有内容块，块分配器扫描位图寻找 0 位，再把它设为 1，标记对应块已被占用。

分配到的是哪块？从紧接着出现的 595 推断，新内容块就是 595，于是文件 inode 的第一个直接地址槽会记录 595。这里再次把“数据块从 46 开始”与“当前第一个可用块”区分开：前面许多块可能已经装着初始用户程序。

讲者随后开始让同学猜两次 595 写入的内容；这一处课堂口述需要与后面的源码校核区分，见下一段。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　595 的两次更新与需要单独标明的校正

面对第二阶段两次块 595 的写入，课堂讨论先把第一条解释为写字符 `h`，第二条解释为写字符 `i`，讲者顺着回答说 echo 逐字符写。随后对块 33 的更新，大家判断是 inode 长度变为 2，需要写回文件元数据。

<section class="lecture-slide rag-ppt" id="s3635" aria-labelledby="s3635-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3635-original" title="板书与运行记录 60:35 · 把 45、595、595、33 对回三种结构"><img src="assets/screen.local/s081-14-s3635.webp" width="1446" height="421" alt="板书与运行记录 60:35：左侧分区给出 45 属于位图，595 落在内容区，33 在 inode 区。" /></figure>
<div><span>板书与运行记录</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3635" title="从 60:35 打开原片（新标签页，原站可能有声音）" aria-label="从 60:35 打开原片（新标签页，原站可能有声音）"><time>60:35</time></a></div></header>
<div>
<h4 id="s3635-title">把 45、595、595、33 对回三种结构</h4>
<p>左侧分区给出 45 属于位图，595 落在内容区，33 在 inode 区。右边写参数的一组里有两个 595，而换行组只剩一个；图中没有打印函数名，不能从两行相同的数字读出两个不同字符。</p>
</div>
</div>
</div>
</section>

> **编者校正：** 上面保留的是课堂当时的解释。53:36 的课堂 `echo` 源码已经能看出：一次 `write` 传入整个参数，另一次写换行。第 15 讲又明确澄清这一点。按 2020 参考快照与官方提纲，首次分配内容块时，`balloc` 调 `bzero` 清零并登记 595，随后 `writei` 把整个参数复制进去，再登记 595。这是两次 `log_write`，不是按字符写。录像没有在这两处分别打印调用栈。

> **再核对字节数：** 本讲命令行里的 `"hi"` 带一对双引号。参考快照的 `user/sh.c` 不剥引号；按该版本运行，参数本身是 4 字节，加换行共 5 字节。下一讲实敲的是不带引号的 `echo hi > x`，才是 2 加 1。这里没展示录课树的 shell 解析代码或读回结果，不能由块号判定本次正好写了两个字节。

> **回到创建组：** 创建末尾额外的 inode 更新，提纲和源码对应 `O_TRUNC → itrunc → iupdate`，即新文件虽已为空，截断路径仍会更新它。

**学生问：** 595 看起来很靠后，是前面已经存了内核引导代码等东西吗？Frans 回到 `mkfs` 命令，指出它已经放入很多文件，所占数据块自然使新的空闲块位于更后面。不能由此推断内核一定存放在该文件系统里，前面已经解释 QEMU 直接加载内核。

<section class="lecture-slide rag-ppt" id="s3675" aria-labelledby="s3675-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3675-original" title="终端演示 61:15 · 595 并非凭空猜出的空闲位置"><img src="assets/screen.local/s081-14-s3675.webp" width="975" height="123" alt="终端演示 61:15：反白的是制镜像时放进去的文件。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3675" title="从 61:15 打开原片（新标签页，原站可能有声音）" aria-label="从 61:15 打开原片（新标签页，原站可能有声音）"><time>61:15</time></a></div></header>
<div>
<h4 id="s3675-title">595 并非凭空猜出的空闲位置</h4>
<p>反白的是制镜像时放进去的文件。看下方 <code>first 595 blocks have been allocated</code>：块号从 0 开始，已占用的是 0 到 594。这个边界与第一次给新文件分配到 595 正好相接。</p>
</div>
</div>
</div>
</section>

另一位同学问：595 与 inode 的对应关系，是最后写 33 时记下来的吗？讲者确认，不只更新长度，还要把第一个直接地址设成 595，然后一起更新磁盘 inode。他一度提到两个地址槽，又自行修正为这里只改第一个槽。讲完轨迹，接下来开始进入创建调用的源码。

<section class="lecture-slide rag-ppt" id="s3741" aria-labelledby="s3741-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3741-original" title="课堂批注 62:21 · 块号要写进谁的地址槽？"><img src="assets/screen.local/s081-14-s3741.webp" width="486" height="221" alt="课堂批注 62:21：新添的括注 size update, bn0 紧跟在第二组末尾的 33 后。" /></figure>
<div><span>课堂批注</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3741" title="从 62:21 打开原片（新标签页，原站可能有声音）" aria-label="从 62:21 打开原片（新标签页，原站可能有声音）"><time>62:21</time></a></div></header>
<div>
<h4 id="s3741-title">块号要写进谁的地址槽？</h4>
<p>新添的括注 <code>size update, bn0</code> 紧跟在第二组末尾的 33 后。位图只知道 595 用过了，真正记录“这是 x 的第一个内容块”的是这个 inode；下一组换行仍能沿同一地址找到 595。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3775" aria-labelledby="s3775-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3775-original" title="源码走读 62:55 · 从重定向进入 create 分支"><img src="assets/screen.local/s081-14-s3775.webp" width="753" height="490" alt="源码走读 62:55：光标落在 create(path, T_FILE, 0, 0) 上。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3775" title="从 62:55 打开原片（新标签页，原站可能有声音）" aria-label="从 62:55 打开原片（新标签页，原站可能有声音）"><time>62:55</time></a></div></header>
<div>
<h4 id="s3775-title">从重定向进入 create 分支</h4>
<p>光标落在 <code>create(path, T_FILE, 0, 0)</code> 上。先看它上面的 <code>O_CREATE</code> 判断，再看 <code>else</code> 的 <code>namei</code>；能否创建、怎样找已有对象，由打开方式决定。</p>
</div>
</div>
</div>
</section>

## 两个创建者如何争用同一块

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　从 create 到 ialloc，再追到块缓存

Frans 先在 `sysfile.c` 中定位 `sys_open`。创建新文件时，它调用 `create`。`create` 先解析父目录，锁住目录，再查找名字是否已存在，然后进入真正分配新 inode 的 `ialloc`。路径解析的细节暂时搁下，重点追踪刚才第一条 inode 块更新。

<section class="lecture-slide rag-ppt" id="s3795" aria-labelledby="s3795-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3795-original" title="源码走读 63:15 · 先查父目录，再去申请 inode"><img src="assets/screen.local/s081-14-s3795.webp" width="764" height="621" alt="源码走读 63:15：顺读 nameiparent、ilock(dp)、dirlookup。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3795" title="从 63:15 打开原片（新标签页，原站可能有声音）" aria-label="从 63:15 打开原片（新标签页，原站可能有声音）"><time>63:15</time></a></div></header>
<div>
<h4 id="s3795-title">先查父目录，再去申请 inode</h4>
<p>顺读 <code>nameiparent</code>、<code>ilock(dp)</code>、<code>dirlookup</code>。已有名字会先走上半段分支；只有没有命中才走到 <code>ialloc</code>。下面 <code>ip-&gt;nlink = 1</code> 和 <code>iupdate(ip)</code> 则解释为什么刚分配完又碰同一块。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3812" aria-labelledby="s3812-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3812-original" title="源码走读 63:32 · 只差一个参数：要目标还是要父目录？"><img src="assets/screen.local/s081-14-s3812.webp" width="609" height="828" alt="源码走读 63:32：屏幕短暂切到路径查找。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3812" title="从 63:32 打开原片（新标签页，原站可能有声音）" aria-label="从 63:32 打开原片（新标签页，原站可能有声音）"><time>63:32</time></a></div></header>
<div>
<h4 id="s3812-title">只差一个参数：要目标还是要父目录？</h4>
<p>屏幕短暂切到路径查找。底部的 <code>namei</code> 和 <code>nameiparent</code> 分别把 0 和 1 传给 <code>namex</code>，上方 <code>Stop one level early</code> 对应后者。这是切屏可见的代码，并非讲者在这里又完整讲了一遍并发查找。</p>
</div>
</div>
</div>
</section>

`ialloc` 在 `fs.c`。与很多 xv6 代码一样，它简单但不追求高效：从 inode 编号 1 开始，一直检查到该文件系统允许的最大 inode 数。对每个 inode，先读其所在块，再看 `type` 是否为 0。找到空闲项就清好结构、设置新类型，使它被标为已分配，并调用 `log_write` 记录修改。

讲者在这里明确说，刚才的打印语句就放在 `log_write`。因此这次 `ialloc` 的更新对应轨迹中的第一条块 33。

<section class="lecture-slide rag-ppt" id="s3885" aria-labelledby="s3885-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3885-original" title="源码走读 64:45 · 同一个循环同时算块号和块内槽"><img src="assets/screen.local/s081-14-s3885.webp" width="701" height="553" alt="源码走读 64:45：IBLOCK(inum, sb) 交给 bread，inum % IPB 再在块内找到 dinode。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3885" title="从 64:45 打开原片（新标签页，原站可能有声音）" aria-label="从 64:45 打开原片（新标签页，原站可能有声音）"><time>64:45</time></a></div></header>
<div>
<h4 id="s3885-title">同一个循环同时算块号和块内槽</h4>
<p><code>IBLOCK(inum, sb)</code> 交给 <code>bread</code>，<code>inum % IPB</code> 再在块内找到 <code>dinode</code>。只在 <code>type == 0</code> 时清结构、填新类型并调用 <code>log_write(bp)</code>；这一路对应创建组的第一条 33。</p>
</div>
</div>
</div>
</section>

接着提出并发问题：多核机器上两个进程同时创建不同文件，都走到 `ialloc`，会不会看到同一个空闲 inode 并同时抢走它？源码表面上没有为扫描过程另加一个“大分配锁”，正确性故事在哪里？

答案要追进 `bread`。它首先调用 `bget` 在块缓存中取得一个槽；而 `bget` 里的锁与引用计数，正是保证同一磁盘块被协调访问的关键。讲者提醒，这也是当前 locking 实验正在改造的代码。

<section class="lecture-slide rag-ppt" id="s3945" aria-labelledby="s3945-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3945-original" title="源码走读 65:45 · bread 不等于发出一次物理读"><img src="assets/screen.local/s081-14-s3945.webp" width="758" height="312" alt="源码走读 65:45：先调用 bget，再检查 b-&gt;valid。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3945" title="从 65:45 打开原片（新标签页，原站可能有声音）" aria-label="从 65:45 打开原片（新标签页，原站可能有声音）"><time>65:45</time></a></div></header>
<div>
<h4 id="s3945-title">bread 不等于发出一次物理读</h4>
<p>先调用 <code>bget</code>，再检查 <code>b-&gt;valid</code>。只有内容还没装入时，才进入 <code>virtio_disk_rw(b, 0)</code>；同一个 inode 块即使在循环里被反复请求，也不必每次重读磁盘。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　缓存锁与缓冲区锁各自保护什么

讲者让同学解释 `bget` 开头的几行。学生指出：先锁住链表，再检查缓存里有没有需要的块。以块 33 为例，如果它已经在缓存里，增加 `refcnt`，然后释放 `bcache.lock`。

这时只是取得了对缓冲区的引用，尚未取得独占读写权限。随后还要调用 `acquiresleep(&b->lock)`，拿到该缓冲区自己的睡眠锁，才把它返回给上层使用。

<section class="lecture-slide rag-ppt" id="s4005" aria-labelledby="s4005-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4005-original" title="源码走读 66:45 · 拿引用在前，等内容锁在后"><img src="assets/screen.local/s081-14-s4005.webp" width="695" height="434" alt="源码走读 66:45：循环同时比较 dev 和 blockno。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4005" title="从 66:45 打开原片（新标签页，原站可能有声音）" aria-label="从 66:45 打开原片（新标签页，原站可能有声音）"><time>66:45</time></a></div></header>
<div>
<h4 id="s4005-title">拿引用在前，等内容锁在后</h4>
<p>循环同时比较 <code>dev</code> 和 <code>blockno</code>。命中后按 <code>refcnt++</code>、释放 <code>bcache.lock</code>、<code>acquiresleep</code> 的顺序前进。这样既能保住这份缓冲区，又不必让整个缓存陪一个忙块一起等待。</p>
</div>
</div>
</div>
</section>

考虑两个进程几乎同时请求块 33。第一个先取得缓存锁、找到条目、增加引用，再释放缓存锁。第二个此时可以取得缓存锁，找到同一个条目，也增加引用。两者可以持有同一个 `buf *`，但随后竞争的是同一把缓冲区睡眠锁。

只有其中一个先成功。它继续返回到 `ialloc`，扫描这个 inode 块、挑选空闲 inode 并修改；另一个停在睡眠锁处，直到前者完成。这样，两个分配者不会同时在同一份块内容上无保护地执行“检查空闲—标为已用”。

这也解释了锁的层次：短时间持有的缓存锁管理“缓存里有什么”；每个块的锁管理“这一份内容当前由谁读写”。持有后者进行慢操作，不需要把整个块缓存都锁死。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　释放缓存锁到取得内容锁之间会出什么事？

**学生问：** 从释放 `bcache.lock` 到拿到缓冲区锁，中间存在空隙；如果 `refcnt` 非零，缓冲区的哪些重要信息还能改变？

Frans 区分两件事。改缓存的管理结构，需要缓存锁；改块 33 的内容，需要块 33 的睡眠锁。由于当前线程已经增加引用，这个缓冲区不能被缓存回收或改派给另一块。别的进程仍可以查到它并增加自己的引用，也可以先取得内容锁修改数据；但它不会在等待者不知情时从“块 33 的缓冲区”变成“块 80 的缓冲区”。

所以 `refcnt` 保证的是对象身份和存活，不是把内容冻住。真正让调用者看到可安全读写的内容，是随后成功获得睡眠锁。

<section class="lecture-slide rag-ppt" id="s4245" aria-labelledby="s4245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4245-original" title="源码走读 70:45 · 要换掉块的身份，先检查哪个字段？"><img src="assets/screen.local/s081-14-s4245.webp" width="754" height="348" alt="源码走读 70:45：看未命中路径：只有 refcnt == 0 才能重写 dev、blockno 并清除 valid。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4245" title="从 70:45 打开原片（新标签页，原站可能有声音）" aria-label="从 70:45 打开原片（新标签页，原站可能有声音）"><time>70:45</time></a></div></header>
<div>
<h4 id="s4245-title">要换掉块的身份，先检查哪个字段？</h4>
<p>看未命中路径：只有 <code>refcnt == 0</code> 才能重写 <code>dev</code>、<code>blockno</code> 并清除 <code>valid</code>。等待内容锁的线程已经持有引用，所以它等到的仍是原来那一块，内容却可能已经被先到者改过。</p>
</div>
</div>
</div>
</section>

讲者又提出更严重的问题：如果块 33 在缓存中出现两份，放在两个不同槽里，会怎样？哪怕每份各有自己的锁，也无法互相协调。假设两个进程分别修改这个块中的不同 inode：一个改 inode 18，另一个改 inode 19；各自拿到旧块副本并整块写回，后写者会用旧数据覆盖前写者对另一个 inode 的修改。

因此最重要的不变量是：**同一设备上的同一磁盘块，在块缓存中只能有一份有效身份对应的缓冲区。** locking 实验可以改变查找和锁的组织，但不能破坏这一点。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　其他引用者如何看见修改，睡眠锁又是什么

**学生追问：** 一个块有多个引用时，其中一个进程把内容写回磁盘，其他进程会看到什么？Frans 从 `brelse` 说明：前一个进程结束对缓冲区内容的使用，释放睡眠锁；等待者随后取得同一把锁，就能访问同一个缓存对象里的新内容。

以上面的分配为例，第一个进程将 inode 18 标为文件，第二个取得块锁之后会看到这个改变，于是不会再次分配 inode 18，而是继续找下一空闲项，例如 inode 19。这正符合期望：先完成的创建，其修改必须能被后来的使用者观察到。

<section class="lecture-slide rag-ppt" id="s4378" aria-labelledby="s4378-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4378-original" title="源码走读 72:58 · 交给下一位的是同一份缓存内容"><img src="assets/screen.local/s081-14-s4378.webp" width="595" height="272" alt="源码走读 72:58：releasesleep 先让等待者有机会进来，然后才在缓存锁下减引用。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4378" title="从 72:58 打开原片（新标签页，原站可能有声音）" aria-label="从 72:58 打开原片（新标签页，原站可能有声音）"><time>72:58</time></a></div></header>
<div>
<h4 id="s4378-title">交给下一位的是同一份缓存内容</h4>
<p><code>releasesleep</code> 先让等待者有机会进来，然后才在缓存锁下减引用。这里没有一行要求先去磁盘读回；后来的分配者能在共享的缓存块里看见前一个人写下的 <code>type</code>。</p>
</div>
</div>
</div>
</section>

随后转向睡眠锁本身。Frans 打开相关源码和头文件，寻找 `locked` 字段及内部自旋锁。使用睡眠锁并不意味着完全不用自旋同步，而是用一把很短期的自旋锁来保护睡眠锁自身的状态。

如果睡眠锁已经被占用，申请者就调用 `sleep`，把自己调度出去，而不是一直占着 CPU 自旋。讲者在屏幕间切换时有一次找错字段，随后回到加锁函数中区分睡眠锁的状态与内部自旋锁，再继续解释为何文件系统缓冲区需要这种锁。

<section class="lecture-slide rag-ppt" id="s4485" aria-labelledby="s4485-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4485-original" title="源码走读 74:45 · 讲者此时打开的是 spinlock 头文件"><img src="assets/screen.local/s081-14-s4485.webp" width="591" height="194" alt="源码走读 74:45：首行下面明确写着 struct spinlock；这里的 locked 是自旋锁自己的占用标志，cpu 记录持有它的处理器。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4485" title="从 74:45 打开原片（新标签页，原站可能有声音）" aria-label="从 74:45 打开原片（新标签页，原站可能有声音）"><time>74:45</time></a></div></header>
<div>
<h4 id="s4485-title">讲者此时打开的是 spinlock 头文件</h4>
<p>首行下面明确写着 <code>struct spinlock</code>；这里的 <code>locked</code> 是自旋锁自己的占用标志，<code>cpu</code> 记录持有它的处理器。这一屏还没有给出睡眠锁等待条件，得回到 <code>acquiresleep</code> 再读。</p>
</div>
</div>
</div>
</section>

## 缓冲区何时可以交给别人

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　为什么不能用自旋锁跨越磁盘 I/O

讲者问：既然睡眠锁内部也用自旋锁，为什么不干脆让每个缓冲区只有一把普通自旋锁？同学先回答，磁盘操作耗时很长，等待期间一直自旋不划算。

<section class="lecture-slide rag-ppt" id="s4515" aria-labelledby="s4515-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4515-original" title="源码走读 75:15 · 真正睡去时递交的是内部那把锁"><img src="assets/screen.local/s081-14-s4515.webp" width="476" height="481" alt="源码走读 75:15：while(lk-&gt;locked) 检查睡眠锁的占用状态；sleep(lk, &amp;lk-&gt;lk) 的第二个参数才是保护该状态的自旋锁。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4515" title="从 75:15 打开原片（新标签页，原站可能有声音）" aria-label="从 75:15 打开原片（新标签页，原站可能有声音）"><time>75:15</time></a></div></header>
<div>
<h4 id="s4515-title">真正睡去时递交的是内部那把锁</h4>
<p><code>while(lk-&gt;locked)</code> 检查睡眠锁的占用状态；<code>sleep(lk, &amp;lk-&gt;lk)</code> 的第二个参数才是保护该状态的自旋锁。下方释放路径先清占用标志，再用同一等待通道唤醒竞争者。</p>
</div>
</div>
</div>
</section>

Frans 补充更关键的限制：xv6 获取自旋锁会关闭本 CPU 的中断。若持有缓冲区自旋锁时开始磁盘操作，之后又等完成中断，单核情形就收不到所需中断；多核可能由别的核接收，但这并不能使这种锁协议变得正确。此外，普通自旋锁不能随意跨越 `sleep` 或调度。

睡眠锁适合这类长期持有场景：持有者可以跨 I/O 等待，等待锁的线程则释放 CPU；内核不必为整个慢操作一直关闭中断，也不必让竞争者忙等。

随后回到 `brelse` 的尾部。它先释放缓冲区睡眠锁，再取得 `bcache.lock`，减少引用计数。如果计数变成 0，代码会调整双向链表。学生指出，它把该缓冲区插到 `head` 后面；讲者进一步问，这个位置在替换策略里代表什么？答复是“最近使用过”。

<section class="lecture-slide rag-ppt" id="s4665" aria-labelledby="s4665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4665-original" title="源码走读 77:45 · 引用数降到零，才改变链表位置"><img src="assets/screen.local/s081-14-s4665.webp" width="582" height="540" alt="源码走读 77:45：在 b-&gt;refcnt-- 下方找 if。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4665" title="从 77:45 打开原片（新标签页，原站可能有声音）" aria-label="从 77:45 打开原片（新标签页，原站可能有声音）"><time>77:45</time></a></div></header>
<div>
<h4 id="s4665-title">引用数降到零，才改变链表位置</h4>
<p>在 <code>b-&gt;refcnt--</code> 下方找 <code>if</code>。前两句把节点从旧位置摘掉，后四句把它接到 <code>bcache.head</code> 后面；还有引用时不执行这组指针改写。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　最近最少使用与四个缓存要点

刚被使用并完全释放的缓冲区移动到表头，成为最近使用项。以后查找缓存未命中、需要复用缓冲区时，则从表尾的最近最少使用项开始找，选择没有引用的项。

<section class="lecture-slide rag-ppt" id="s4710" aria-labelledby="s4710-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4710-original" title="源码走读 78:30 · 从相反方向找牺牲块"><img src="assets/screen.local/s081-14-s4710.webp" width="705" height="436" alt="源码走读 78:30：命中查找从 head.next 向前走，未命中后的替换循环却从 head.prev 反向走。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4710" title="从 78:30 打开原片（新标签页，原站可能有声音）" aria-label="从 78:30 打开原片（新标签页，原站可能有声音）"><time>78:30</time></a></div></header>
<div>
<h4 id="s4710-title">从相反方向找牺牲块</h4>
<p>命中查找从 <code>head.next</code> 向前走，未命中后的替换循环却从 <code>head.prev</code> 反向走。后一个循环还得跳过所有有引用的节点，所以不是无条件丢掉表尾第一项。</p>
</div>
</div>
</div>
</section>

为什么这通常合理？学生答“时间局部性”。讲者说明，刚用过的块往往不久还会用，过早淘汰它容易马上再从磁盘读回来；相反，很久没用的块通常更值得作为淘汰候选。这是一个经验性策略，不是每种访问模式下都最优的定理。

讲者回到板书，总结块缓存的四个要点：一块在内存中的唯一副本；可跨 I/O 的睡眠锁；LRU 替换；两级锁——缓存整体管理锁与每个缓冲区的内容锁。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="课表板书 p.10 · 四行里，哪一条不能靠更好的替换算法代替？"><img src="assets/slides.local/s081-14-p10.webp" width="2000" height="1125" alt="课表板书 p.10：第一行的唯一副本让每块内容只有一个同步对象；睡眠锁让等待者可以让出 CPU；LRU 只负责在可回收的候选者中选择。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">四行里，哪一条不能靠更好的替换算法代替？</h4>
<p>第一行的唯一副本让每块内容只有一个同步对象；睡眠锁让等待者可以让出 CPU；LRU 只负责在可回收的候选者中选择。最后一行是两层锁，不是说可以任选一把锁来保护所有字段。</p>
</div>
</div>
</div>
</section>

由于时间将尽，本讲在这里停止继续深入源码，转为总结：今天主要把文件系统看成磁盘数据结构，研究了 xv6 的简单布局，并用实际块更新轨迹连接接口与数据结构。接下来会讨论更重要的另一半：多个块更新到一半崩溃时怎么办。

> 编者注：字幕在“最久没用”的后续复用概率上有一句反向识别。这里按上下文与实际 LRU 选择方向整理为“近期较不可能再次使用”，避免与其余讲解自相矛盾。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　总结之后的 brelse 顺序问答

Frans 总结，块缓存对性能很重要：磁盘访问通常要数百微秒到毫秒，近期读过的块不应每次都重新从盘上取。周三会介绍 xv6 的日志方案，它简单但慢；随后看 Linux ext3 更快的日志设计。讲者邀请有问题的同学留下，其他同学可以结束本次课程。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="课表板书 p.11 · 从一块追到多块，留下了什么问题？"><img src="assets/slides.local/s081-14-p11.webp" width="2000" height="1125" alt="课表板书 p.11：总结页先写盘上数据结构，再写块缓存，末行把问题留给周三。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表板书 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">从一块追到多块，留下了什么问题？</h4>
<p>总结页先写盘上数据结构，再写块缓存，末行把问题留给周三。现在已经知道创建 <code>x</code> 会改动 33、46、32；缓存能协调并发，却不能保证三块同时留在断电后的磁盘上。</p>
</div>
</div>
</div>
</section>

**学生问：**`brelse` 先释放块的睡眠锁，再修改引用计数，为什么这个顺序安全？讲者反问：如果另一个进程已经在等待这把睡眠锁，关于引用数可以知道什么？学生起初答为 0，随后在提示下修正。

关键在于，等待者在进入 `acquiresleep` 之前就已经增加引用。释放睡眠锁的这个调用者，此时也还没有减掉自己的引用。因此，有其他等待者时，引用数不可能因为本次减 1 就变成 0。`brelse` 只是撤销当前调用者的一个引用；若仍有其他人关心这个缓冲区，就不会执行“计数为 0，移到可回收候选位置”的那段逻辑。

<section class="lecture-slide rag-ppt" id="s5004" aria-labelledby="s5004-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5004-original" title="源码走读 83:24 · 如果已有人等待，灰色分支会执行吗？"><img src="assets/screen.local/s081-14-s5004.webp" width="593" height="534" alt="源码走读 83:24：反白区域从 if(b-&gt;refcnt == 0) 开始。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=5004" title="从 83:24 打开原片（新标签页，原站可能有声音）" aria-label="从 83:24 打开原片（新标签页，原站可能有声音）"><time>83:24</time></a></div></header>
<div>
<h4 id="s5004-title">如果已有人等待，灰色分支会执行吗？</h4>
<p>反白区域从 <code>if(b-&gt;refcnt == 0)</code> 开始。若等待者的引用还在，当前线程减掉自己的那一个仍不能把计数减到 0。选区是讲者用来讨论的代码，不是调试器显示这条路径已执行。</p>
</div>
</div>
</div>
</section>

**学生又问：** 目录项中只用两字节保存 inode 编号，怎么够用？Frans 回答，它对现代文件系统确实太小，只是早期小系统的简化。课堂口述在位数和数量换算上有停顿与修正，接着转向磁盘字段与内存字段是否同宽的问题。

> 编者注：两字节是 16 位；`ushort` 可表示 0–65535，保留 0 后最多有 65535 个非零编号，不是字幕中的“三万二千”。这只是字段编码上限，实际 inode 数还受超级块和镜像配置限制。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–85:38　磁盘目录项与内存 inode 的编号宽度

学生进一步澄清，自己关心的是：在 xv6 这套结构里，这个 16 位编号还会在哪些地方出现？它是不是要求内存、寄存器里也都用两字节？

Frans 打开结构定义查看。磁盘目录项中的 `inum` 是 `unsigned short`，占两字节，也就是 16 位。这个字段是把目录里的名字连接到 inode 编号的盘上编码。

<section class="lecture-slide rag-ppt" id="s5103" aria-labelledby="s5103-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5103-original" title="源码走读 85:03 · 目录项里的编号和名字各占多少？"><img src="assets/screen.local/s081-14-s5103.webp" width="747" height="175" alt="源码走读 85:03：DIRSIZ 在这里定义为 14，struct dirent 先放 ushort inum，再放 char name[DIRSIZ]。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=5103" title="从 85:03 打开原片（新标签页，原站可能有声音）" aria-label="从 85:03 打开原片（新标签页，原站可能有声音）"><time>85:03</time></a></div></header>
<div>
<h4 id="s5103-title">目录项里的编号和名字各占多少？</h4>
<p><code>DIRSIZ</code> 在这里定义为 14，<code>struct dirent</code> 先放 <code>ushort inum</code>，再放 <code>char name[DIRSIZ]</code>。这和刚才画的 2 加 14 正好对应；<code>inum</code> 不是文件数据的块号。</p>
</div>
</div>
</div>
</section>

再看内存 inode 表示，它的 inode 编号字段是整数，在当前 C 编译环境中占四字节。所以盘上目录项与内存 inode 不必采用相同字段宽度；装载和使用时可以用更宽的内存整数表示较窄的磁盘编号。

<section class="lecture-slide rag-ppt" id="s5124" aria-labelledby="s5124-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5124-original" title="源码走读 85:24 · 同一个编号到了内存，类型换成 uint"><img src="assets/screen.local/s081-14-s5124.webp" width="697" height="354" alt="源码走读 85:24：光标在 uint inum 旁边，上一行是设备号 dev。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/ADzLv1nRtR8?t=5124" title="从 85:24 打开原片（新标签页，原站可能有声音）" aria-label="从 85:24 打开原片（新标签页，原站可能有声音）"><time>85:24</time></a></div></header>
<div>
<h4 id="s5124-title">同一个编号到了内存，类型换成 uint</h4>
<p>光标在 <code>uint inum</code> 旁边，上一行是设备号 <code>dev</code>。再往下才是运行时引用和睡眠锁；标有 <code>copy of disk inode</code> 的字段从 <code>type</code> 开始，并不包含 <code>inum</code>。</p>
</div>
</div>
</div>
</section>

学生表示理解并道谢，课堂在这段答疑后结束。

> 编者注：固定快照对应 `struct dirent.inum` 为 `ushort`，`struct inode.inum` 为 `uint`。磁盘 `struct dinode` 自身并不另存一个 inode 编号，编号由它在 inode 区中的位置决定。原始字幕最后一句开始于 85:37.600，标注结束到 85:39.920，超过元数据时长 85:38；本窗口按视频时长封顶，不把字幕外延当成额外视频。

## 来源、校核与覆盖说明

- 本页是根据 2076 条英文自动字幕完整阅读后，按原片顺序写成的自主中文译述。保留实质讲解、计算、演示、课堂提问及收尾答疑，整理了口头重复；不是授权逐字译本，也未逐句听音。
- 视频：Frans Kaashoek 主讲，David Morejon 频道，*6.S081 Fall 2020 Lecture 14: File Systems*，2020-10-26 发布，85:38，ID `ADzLv1nRtR8`。
- 字幕起点 0.240 秒；最后原始结束时间超视频 1.920 秒。内部字幕时间间隔不自动判定为静音，逐窗证据和原始 cue 范围见 `sources/coverage.json`。
- 核对材料：[官方文字提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.txt)、[11 页板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf)。板书原页横向书写，展示时统一转正。两者 HTTP Last-Modified 为 2025 年，不能保证今天取得的文字提纲与录课时逐字相同。官网材料按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名，不能将官网许可推及外链视频。
- 固定参考源码为 `e23d53f27f6e187732a92a2b4705639d1c260f05` 的 `kernel/bio.c`、`fs.c`、`sysfile.c`、`file.c`、相关定义以及 `mkfs/mkfs.c`、`user/sh.c`、`user/echo.c`。源码仅帮助检查术语、数值和机制，不冒充录课树或 fs 实验分支。
- 官方文字提纲还列出 `rm x` 删除轨迹、完整 `namex` 并发查找及双重拷贝等讨论；本视频未实际展开这些段落，因此没有伪造对应课堂时间。相关机制分别见[课程资料](#/c/mit-6.s081-2020/lec/lec14?v=materials) §8.9、§8.12–8.14 与[课程笔记](#/c/mit-6.s081-2020/lec/lec14?v=notes)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 14 讲实录](https://youtu.be/ADzLv1nRtR8)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
