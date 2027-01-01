---
source: MIT 6.S081 2020 LEC17 英文自动字幕；官方课堂提纲与示例代码用于术语核对
video: 6.S081 Lecture 17: Virtual Memory for Applications · 83:15
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 28 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第17讲 · 面向应用的虚拟内存

一次普通的数组读取，能不能在缺页时才算出一页平方根？Frans Kaashoek 先在终端演示这张大表，再用同一套机制阻止应用读到垃圾收集器还没修好的指针。带时间的画面来自 2020 年课堂；折叠手稿是课表保存的完整板书，可能含稍后才添上的批注。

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

## 让应用也能接住缺页

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　把内核的虚拟内存技巧交给应用

录像从实验交流中开始，开头的问题已经说到一半。教师询问当前实验与 locking lab 相比如何；有同学昨天才开始，目前完成约一半，也有同学已经做完，认为过程还算顺利，没有特别意外的困难。讨论没有提供足够信息确定开头所指实验的具体名称。

Frans 随后进入主题：**用户程序能否像内核一样，主动利用虚拟内存机制？** 以前的 lazy allocation、copy-on-write 实验说明，页表不只是把虚拟地址翻译成物理地址。内核可以故意让某次访问产生异常，再在异常发生时完成真正需要的工作。

1991 年 Appel 与 Li 的论文把问题反过来问：应用程序也有这种需求，为什么只有内核能做？这里说“应用使用 VM”，并不是说普通程序运行在虚拟地址空间中——那早已成立。真正想交给应用的是处理缺页事件、调整内存访问权限等机制，使应用能够按照自己的语义修复访问，再让程序继续。

<section class="lecture-slide rag-ppt" id="s0135" aria-labelledby="s0135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0135-original" title="课堂板书 02:15 · 应用能不能主动制造一次缺页？"><img src="assets/screen.local/s081-17-s0135.webp" width="1567" height="352" alt="课堂板书 02:15：第一行说内核已经在巧用 VM，第二行把主语换成了用户程序。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=135" title="从 02:15 打开原片（新标签页，原站可能有声音）" aria-label="从 02:15 打开原片（新标签页，原站可能有声音）"><time>02:15</time></a></div></header>
<div>
<h4 id="s0135-title">应用能不能主动制造一次缺页？</h4>
<p>第一行说内核已经在巧用 VM，第二行把主语换成了用户程序。例如写时复制会把原本可写的页暂设为只读，等有人真要写时再处理。应用若也能安排这种事，就需要一种接到通知的办法。</p>
</div>
</div>
</div>
</section>

论文不是只提出一个孤立接口，而是考察若干很不同的应用，再抽取它们共同需要的能力。教师请大家说说阅读中最感兴趣的应用，课堂在此留出思考和回答时间。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　从不同应用归纳出 Trap

一位同学先回答了“让用户改变某一页的访问位”。教师澄清，这确实是一种机制，但问题想问的是：哪些应用需要它？垃圾收集器是一个例子，尤其是并发垃圾收集器。

另一位同学喜欢数据压缩的应用；还有同学提到多台机器之间的共享虚拟内存：虽然没有完全弄懂实现，但能理解利用保护位约束各机器如何访问共享数据、维护一致性的总体思路。教师补充，共享虚拟内存后来发展成了一个研究领域，人们围绕它设计了许多优化。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 1 页完整手稿</summary><figure class="diagram" id="p01-original" title="课表板书 p.1 · 先列使用者，再问它们需要什么"><img src="assets/slides.local/s081-17-p01.webp" width="1800" height="1013" alt="课表板书 p.1：手稿把垃圾收集、数据压缩和 SVM 列在同一级。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">课表板书 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">先列使用者，再问它们需要什么</h4>
<p>手稿把垃圾收集、数据压缩和 SVM 列在同一级。这里的 SVM 是共享虚拟内存；把共享页设成不可写，与阻止应用读到尚未整理的对象，都能用到页权限。</p>
</div>
</div>
</div>
</section>

这些工作从表面看差别很大：一个管理对象生命周期，一个压缩数据，一个跨机器协调访问；但底层都依赖一小组 VM 操作。因此第一个设计问题是：**OS 应当提供哪些原语，应用才有可能实现这些算法？**

首先是论文称为 **Trap** 的原语。硬件的缺页异常先进入内核，但内核能够把这个事件转交给用户态处理函数。用户函数采取相应措施，返回内核后，再恢复原来的指令。没有这条通知路径，即使应用能设置保护位，也不能对随后的访问作出有意义的响应。

<section class="lecture-slide rag-ppt" id="s0348" aria-labelledby="s0348-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0348-original" title="课堂板书 05:48 · 从清单中抽出的第一个动作是 Trap"><img src="assets/screen.local/s081-17-s0348.webp" width="835" height="432" alt="课堂板书 05:48：新的一页先写了问题，再单独写下 Trap。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=348" title="从 05:48 打开原片（新标签页，原站可能有声音）" aria-label="从 05:48 打开原片（新标签页，原站可能有声音）"><time>05:48</time></a></div></header>
<div>
<h4 id="s0348-title">从清单中抽出的第一个动作是 Trap</h4>
<p>新的一页先写了问题，再单独写下 <code>Trap</code>。想想应用压缩掉一页以后，下次普通读取怎样才会运行解压程序？单凭能关掉读权限还不够。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　Prot1、ProtN 与批量修改的代价

接下来是 **Prot1**：降低一页的可访问程度。教师问“可访问程度”是什么意思，同学用读写权限来回答。具体可以是从可读写降为只读，也可以从只读降为完全不可访问。这样，一类原来成功的访问就会变成可捕获的事件。

**ProtN** 对一批页做同样的事。从最终权限来看，它似乎等于连续调用 N 次 Prot1；为什么还要单列一个接口？同学指出，批量处理可以摊薄固定开销。

<section class="lecture-slide rag-ppt" id="s0450" aria-labelledby="s0450-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0450-original" title="课堂板书 07:30 · 沿箭头读权限，不要把 R 当作拒绝读取"><img src="assets/screen.local/s081-17-s0450.webp" width="1628" height="760" alt="课堂板书 07:30：从读写到只读，先失去的是写；再向右到不可访问，才连读也不允许。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=450" title="从 07:30 打开原片（新标签页，原站可能有声音）" aria-label="从 07:30 打开原片（新标签页，原站可能有声音）"><time>07:30</time></a></div></header>
<div>
<h4 id="s0450-title">沿箭头读权限，不要把 R 当作拒绝读取</h4>
<p>从读写到只读，先失去的是写；再向右到不可访问，才连读也不允许。下方另起一行 <code>ProtN</code>，变的是一次处理的页数。</p>
</div>
</div>
</div>
</section>

教师用页表修改和 TLB 刷新来解释：单页操作不仅修改 PTE，还要让旧翻译失效，否则处理器可能继续使用旧权限。若每页独立调用，就可能反复付出刷新成本；批量操作则有机会先修改 N 个页表项，再统一处理失效。课堂模型可以写成：

$$
\begin{aligned}
T_{\text{逐页}} &\approx N(C_{\rm pte}+C_{\rm flush}),\\
T_{\text{批量}} &\approx NC_{\rm pte}+C_{\rm flush}.
\end{aligned}
$$

两种方式都得改 $N$ 个 PTE。若能把失效操作合并成一次，就省下了约 $(N-1)C_{\rm flush}$；只有一页时，这部分收益为零。这是解释接口粒度的课堂模型，不是现代系统调用的精确计时式。

<section class="lecture-slide rag-ppt" id="s0533" aria-labelledby="s0533-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0533-original" title="课堂板书 08:53 · 改 N 项与刷 N 次是两件事"><img src="assets/screen.local/s081-17-s0533.webp" width="1103" height="275" alt="课堂板书 08:53：save TLB flushes 写在 ProtN 后。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=533" title="从 08:53 打开原片（新标签页，原站可能有声音）" aria-label="从 08:53 打开原片（新标签页，原站可能有声音）"><time>08:53</time></a></div></header>
<div>
<h4 id="s0533-title">改 N 项与刷 N 次是两件事</h4>
<p><code>save TLB flushes</code> 写在 <code>ProtN</code> 后。批量修改并没有省掉 N 个页表项的更新，而是可以把相关的旧翻译集中失效。</p>
</div>
</div>
</div>
</section>

相反，**Unprot** 提高可访问程度，例如把只读页恢复为可读写。应用在处理完某一页对应的工作后，用它让原先被阻止的访问能够继续。随后教师开始引出 Dirty 和 Map2。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　Dirty、Map2，以及现实 Unix 的 mmap

**Dirty** 用来了解页面是否被修改，论文定义的是自上次调用以来变脏的页面集合。**Map2** 则把同一份物理内存映射到同一个地址空间的两个不同虚拟位置，并允许两个位置具有不同权限。后面 GC 的例子会解释为什么同一进程需要这样的两种视图。

教师问 xv6 是否支持这些能力。有同学认为基础 xv6 没有，但实验实现的 alarm handler 很接近 Trap。这个类比正确：两者都需要内核把控制流转到用户处理函数。不过未扩展的 xv6 接口很精简，内核虽能操作页表，却没有把这些能力作为系统调用完整暴露给用户。

<section class="lecture-slide rag-ppt" id="s0615" aria-labelledby="s0615-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0615-original" title="课堂板书 10:15 · 把 Trap 联想到已经写过的 alarm"><img src="assets/screen.local/s081-17-s0615.webp" width="1624" height="939" alt="课堂板书 10:15：上方黑箭头从 Trap 指向 alarm handler，下方补齐了 Dirty 和 Map2。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=615" title="从 10:15 打开原片（新标签页，原站可能有声音）" aria-label="从 10:15 打开原片（新标签页，原站可能有声音）"><time>10:15</time></a></div></header>
<div>
<h4 id="s0615-title">把 Trap 联想到已经写过的 alarm</h4>
<p>上方黑箭头从 <code>Trap</code> 指向 <code>alarm handler</code>，下方补齐了 <code>Dirty</code> 和 <code>Map2</code>。alarm 实验教过如何保存、改派、恢复用户执行流，但定时器本身不会给你缺页地址。</p>
</div>
</div>
</div>
</section>

论文的主张可以理解为：一个好的 OS 应提供这些机制。到课堂所处的 2020 年，现代 Unix，尤其 Linux，已经提供了大部分相应能力，只是接口名称和组合方式不完全等于论文的六个名字。

教师首先介绍 `mmap`：它把一个对象放进调用进程的地址空间。以映射文件为例，第一个参数可以指定期望地址，也可以传 `NULL` 让内核选择位置；接着指定映射长度。接口参数很多，本讲只解释与后续例子有关的部分。

<section class="lecture-slide rag-ppt" id="s0705" aria-labelledby="s0705-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0705-original" title="课堂板书 11:45 · 第一个参数留给内核选址"><img src="assets/screen.local/s081-17-s0705.webp" width="1122" height="533" alt="课堂板书 11:45：map a file 下的调用才写到 mmap(null,。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=705" title="从 11:45 打开原片（新标签页，原站可能有声音）" aria-label="从 11:45 打开原片（新标签页，原站可能有声音）"><time>11:45</time></a></div></header>
<div>
<h4 id="s0705-title">第一个参数留给内核选址</h4>
<p><code>map a file</code> 下的调用才写到 <code>mmap(null,</code>。这里空的是期望地址，不是文件；成功后的返回值才告诉程序这段映射放在了哪里。</p>
</div>
</div>
</div>
</section>

## 把 Unix 调用接到页表和 VMA 上

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　文件映射、匿名映射与访问权限

文件映射还需要保护位、映射标志、文件描述符和文件偏移。课堂写出可读写与 `MAP_PRIVATE` 的示例，但明确略过这个标志的细节。fd 确定文件对象，offset 确定从文件的哪里开始，length 确定映射多大的一段。

<section class="lecture-slide rag-ppt" id="s0777" aria-labelledby="s0777-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0777-original" title="课堂板书 12:57 · 一个调用中同时出现两套位置"><img src="assets/screen.local/s081-17-s0777.webp" width="1655" height="545" alt="课堂板书 12:57：从左往右读：addr 是映射结果，len 是长度，fd 和 offset 则在文件中定位。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=777" title="从 12:57 打开原片（新标签页，原站可能有声音）" aria-label="从 12:57 打开原片（新标签页，原站可能有声音）"><time>12:57</time></a></div></header>
<div>
<h4 id="s0777-title">一个调用中同时出现两套位置</h4>
<p>从左往右读：<code>addr</code> 是映射结果，<code>len</code> 是长度，<code>fd</code> 和 <code>offset</code> 则在文件中定位。中间的读写权限决定程序能做什么，<code>MAP_PRIVATE</code> 另管写入是否共享。</p>
</div>
</div>
</div>
</section>

映射之后，程序可以用普通指针读取或修改这段内存里的数据结构，不必为每次访问显式调用 `read` 或 `write`。教师从文件映射的一般用途谈到之后把内容写回磁盘，并说明接下来的 mmap 实验会把 xv6 的文件系统与虚拟内存连接起来。

> 编者注：这里要区分一般的文件映射与板书中的 `MAP_PRIVATE`。私有映射中的修改不会自动写回原文件；需要写回的映射语义不能从“可读写”三个字推出。课堂本身没有展开这一分支。

`mmap` 也能映射匿名内存，即不由普通文件提供初始内容的内存。程序可以借此请求一段地址空间和相应内存服务，作用上可作为 `sbrk` 之外的分配途径。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 3 页完整手稿</summary><figure class="diagram" id="p03-original" title="课表板书 p.3 · 文件区间和匿名区间的共同点"><img src="assets/slides.local/s081-17-p03.webp" width="1800" height="1013" alt="课表板书 p.3：整页把 map anonymous 写在文件映射下方。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">课表板书 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">文件区间和匿名区间的共同点</h4>
<p>整页把 <code>map anonymous</code> 写在文件映射下方。两种情形都返回虚拟地址，但匿名映射不靠 <code>fd</code> 指向的文件来提供初值；讲义的匿名例子另带 <code>MAP_ANONYMOUS</code>。</p>
</div>
</div>
</div>
</section>

建立映射之后，还需要 `mprotect` 调整其权限。它可以作用于原映射的全部或者一部分。例如把一段设为只读，load 仍能执行，store 则触发异常。此处讨论的是权限改变，不是把整个对象重新复制一遍。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　用信号接住本会导致崩溃的访问

把权限设置为 `PROT_NONE`，意味着对相应范围的访问都不允许。与 `mmap` 配对的 `munmap` 则移除映射；教师建议有兴趣的同学查看这些调用的 man page，以了解具体参数和约束。

<section class="lecture-slide rag-ppt" id="s0929" aria-labelledby="s0929-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0929-original" title="课堂板书 15:29 · 改成只读，还是连读也禁止？"><img src="assets/screen.local/s081-17-s0929.webp" width="1588" height="537" alt="课堂板书 15:29：第三个参数位置先写 R，右箭头指向仍然允许的 load；下方的 NONE 是另一个选择。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=929" title="从 15:29 打开原片（新标签页，原站可能有声音）" aria-label="从 15:29 打开原片（新标签页，原站可能有声音）"><time>15:29</time></a></div></header>
<div>
<h4 id="s0929-title">改成只读，还是连读也禁止？</h4>
<p>第三个参数位置先写 <code>R</code>，右箭头指向仍然允许的 load；下方的 <code>NONE</code> 是另一个选择。它保留这个地址范围，却不准应用经由这个映射读写。</p>
</div>
</div>
</div>
</section>

另一个必需的接口是 `sigaction`，它让程序为特定信号安装一个处理函数。普通程序发生段错误时常常直接退出；但如果程序安装了 `SIGSEGV` 处理函数，内核可以把相应事件交给它，而不是直接按默认行为终止程序。

<section class="lecture-slide rag-ppt" id="s1017" aria-labelledby="s1017-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1017-original" title="课堂板书 16:57 · 撤掉映射和安装处理函数分两步"><img src="assets/screen.local/s081-17-s1017.webp" width="1496" height="455" alt="课堂板书 16:57：上面一行的 unmap 是动作，Unix 调用名是 munmap。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1017" title="从 16:57 打开原片（新标签页，原站可能有声音）" aria-label="从 16:57 打开原片（新标签页，原站可能有声音）"><time>16:57</time></a></div></header>
<div>
<h4 id="s1017-title">撤掉映射和安装处理函数分两步</h4>
<p>上面一行的 <code>unmap</code> 是动作，Unix 调用名是 <code>munmap</code>。最下面才是 <code>sigaction</code>，要登记处理函数和对应信号；并不是调用 <code>munmap</code> 就会自动运行这个函数。</p>
</div>
</div>
</div>
</section>

用户处理函数可能调用 `mprotect` 改变权限，或者通过映射操作补出原来缺少的内容。处理完毕后恢复执行，原先失败的指令就有机会成功。这与内核处理 lazy allocation 或 COW 的整体节奏相似，只是应用决策放到了用户态。

教师再次联系 alarm 实验：实验里，应用注册一个函数，时间达到条件时内核调用它；`sigaction` 是更一般化的信号机制，事件不限于时钟。这个类比帮助理解 upcall，但并不意味着硬件缺页会绕过内核直接跳进用户代码。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 4 页完整手稿</summary><figure class="diagram" id="p04-original" title="课表板书 p.4 · 把保护、撤映射、登记信号连成一次访问"><img src="assets/slides.local/s081-17-p04.webp" width="1800" height="1013" alt="课表板书 p.4：左侧弧线把 sigaction 与实验里的 sigalarm 连起来。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">课表板书 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">把保护、撤映射、登记信号连成一次访问</h4>
<p>左侧弧线把 <code>sigaction</code> 与实验里的 <code>sigalarm</code> 连起来。前两行描述访问条件，最后一行安排出错后谁来处理；触发条件与回调函数要分开想。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　接口的粒度与六个原语的落地

**学生问：** `mprotect` 接收地址和长度，看起来能给单独的地址设置不同权限；xv6 却只能按整页设置，这是不是两者的区别？

**教师解释：** 不是。这里仍然是页粒度保护；系统另有接口可查询页大小。API 写成地址范围，并不表示硬件突然能对每一个字节独立赋权。

接着把 Unix 接口与论文原语对应起来：Trap 依靠信号处理机制，Prot1、ProtN、Unprot 都可以用 `mprotect` 表达。它既能修改一页，也能修改多页，因此有机会获得前面说的批量失效收益。

<section class="lecture-slide rag-ppt" id="s1185" aria-labelledby="s1185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1185-original" title="课堂板书 19:45 · 蓝括号并不覆盖所有六个名字"><img src="assets/screen.local/s081-17-s1185.webp" width="1670" height="944" alt="课堂板书 19:45：左侧括号将单页、批量和放宽权限归到 mprotect，上端 Trap 另连到 sigaction。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1185" title="从 19:45 打开原片（新标签页，原站可能有声音）" aria-label="从 19:45 打开原片（新标签页，原站可能有声音）"><time>19:45</time></a></div></header>
<div>
<h4 id="s1185-title">蓝括号并不覆盖所有六个名字</h4>
<p>左侧括号将单页、批量和放宽权限归到 <code>mprotect</code>，上端 <code>Trap</code> 另连到 <code>sigaction</code>。<code>Dirty</code> 还在括号外；只知道今天一页可写，并不能判断昨天以来它有没有被写过。</p>
</div>
</div>
</div>
</section>

Dirty 没有在这里列出的调用中得到直接对应，但可以用技巧间接实现。Map2 也不是一个同名系统调用，需要组合多次映射；具体组合留到 GC 示例再讲。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 2 页完整手稿</summary><figure class="diagram" id="p02-original" title="课表板书 p.2 · 回看最初的清单，核对后来补上的蓝字"><img src="assets/slides.local/s081-17-p02.webp" width="1800" height="1013" alt="课表板书 p.2：右下角在 Map2 旁写的是多次 mmap，不是两个物理副本。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">课表板书 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">回看最初的清单，核对后来补上的蓝字</h4>
<p>右下角在 <code>Map2</code> 旁写的是多次 <code>mmap</code>，不是两个物理副本。两个问号提醒我们，Unix 没有按这份清单逐项提供同名调用。</p>
</div>
</div>
</div>
</section>

教师强调，这不意味着所有内核扩展都由这篇论文直接推动，而是说应用需求最终促使 OS 提供了相近能力。接下来的讲授转向两个问题：内核如何承接这些接口，以及应用如何真正把它们用起来。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　页表之外为什么还要有 VMA

一个地址空间不只是一张硬件页表。现代 Unix 通常还有一层与特定硬件格式无关的内核数据结构，称为 **Virtual Memory Area，VMA**。

一个 VMA 描述一段连续的虚拟地址范围。范围内具有相同的权限，并由同一种后备对象支撑。例如映射文件的一段区域，VMA 可以记录起止地址、权限、对应文件以及文件偏移。于是内核不只知道某个虚拟页“现在有没有 PTE”，还知道这段地址按程序的请求“应当代表什么”。

<section class="lecture-slide rag-ppt" id="s1410" aria-labelledby="s1410-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1410-original" title="课堂板书 23:30 · AS 里加号两侧各管一件事"><img src="assets/screen.local/s081-17-s1410.webp" width="1651" height="868" alt="课堂板书 23:30：左边的页表记录翻译与权限，右边的 VMA 为一段地址保存共同属性。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1410" title="从 23:30 打开原片（新标签页，原站可能有声音）" aria-label="从 23:30 打开原片（新标签页，原站可能有声音）"><time>23:30</time></a></div></header>
<div>
<h4 id="s1410-title">AS 里加号两侧各管一件事</h4>
<p>左边的页表记录翻译与权限，右边的 VMA 为一段地址保存共同属性。下方三行依次限定地址连续、权限相同、后备对象相同；页还没装入时，这些约定仍有用。</p>
</div>
</div>
</div>
</section>

教师把它与即将进行的 mmap 实验联系起来：实验会实现一个简单 VMA 版本，保存映射文件所需的信息，并在后续缺页处理中使用。假如只保存页表，就很难区分“尚未按需读入的合法文件页”和“本来就不应该访问的地址”。

本段课堂口头把文件描述符作为容易理解的记录方式。这里的核心是保留对文件对象及偏移的关联；它不是对实际内核对象生命周期、fd 关闭行为的完整规定。

教师询问是否有问题，随后切换到用户级异常的控制流。VMA 将在那个流程中帮助 VM 子系统作出决定。

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　一次用户级缺页处理怎样穿过内核

教师沿用 alarm 实验的思路，逐步梳理缺页路径。设一个 PTE 无效，或者页面只读而程序执行写入；处理器无法完成所需访问，先进入内核的异常入口。

内核入口保存被打断程序的状态，例如 trapframe 中的寄存器信息。随后 VM 子系统根据出错地址、页表以及 VMA 等记录，决定应当采取什么动作。以前实验里，可能是分配一页或进行 COW；有文件映射时，也可能要提供文件内容。

<section class="lecture-slide rag-ppt" id="s1575" aria-labelledby="s1575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1575-original" title="课堂板书 26:15 · CPU 进内核，内核还得问 VM 子系统"><img src="assets/screen.local/s081-17-s1575.webp" width="1523" height="679" alt="课堂板书 26:15：前两步是陷入和保存现场。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1575" title="从 26:15 打开原片（新标签页，原站可能有声音）" aria-label="从 26:15 打开原片（新标签页，原站可能有声音）"><time>26:15</time></a></div></header>
<div>
<h4 id="s1575-title">CPU 进内核，内核还得问 VM 子系统</h4>
<p>前两步是陷入和保存现场。最下方的问题旁边加了 <code>VMAs</code>，表示需要结合出错地址查范围，再判断是合法但未调入、违反保护，还是根本没有这段映射。</p>
</div>
</div>
</div>
</section>

如果这次访问需要向应用递交信号，而且应用注册了相应 handler，内核就安排一次进入用户态的 upcall。handler 在用户空间执行，可以再通过系统调用请求改变映射或保护位。

执行结束后，handler 经返回路径进入内核，内核恢复先前保存的应用状态，再回到被打断的程序。这里实际上有两层处理者：硬件异常由内核先接住，应用自己的处理函数是内核安排的后续用户态执行。

这个流程的目标不是“跳过发生异常的那条指令”。在映射被正确修复的情况下，要让原来的访存操作完成，应用才能像什么都没发生一样继续。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　重试条件与隔离性问答

恢复后能否继续，取决于 handler 是否真的修复了问题。如果地址仍然不能翻译，或者权限仍然不足，程序会再次陷入内核。只注册一个函数并返回，并不会自动让访问变合法。

<section class="lecture-slide rag-ppt" id="s1665" aria-labelledby="s1665-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1665-original" title="课堂板书 27:45 · 恢复被打断的进程，不是直接跳下一条"><img src="assets/screen.local/s081-17-s1665.webp" width="1509" height="952" alt="课堂板书 27:45：从 upcall 往下，用户处理函数可能借 mprotect 修好权限，再把控制交还内核。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1665" title="从 27:45 打开原片（新标签页，原站可能有声音）" aria-label="从 27:45 打开原片（新标签页，原站可能有声音）"><time>27:45</time></a></div></header>
<div>
<h4 id="s1665-title">恢复被打断的进程，不是直接跳下一条</h4>
<p>从 <code>upcall</code> 往下，用户处理函数可能借 <code>mprotect</code> 修好权限，再把控制交还内核。末行恢复的是被打断的执行状态；尚未完成的访问仍要重试。</p>
</div>
</div>
</div>
</section>

**学生问：** 让用户在 page fault 时运行自己的 handler，会不会引入额外的安全问题？

教师没有把“处理异常”与“获得内核权限”混为一谈，而是请大家考虑：这样是否破坏了用户与内核、不同进程之间的隔离？alarm 实验是否有相同问题？中间有一段请大家在方便时打开摄像头的课堂交流。

另一位同学回答，handler 仍然只能访问自己的进程地址空间，因此看不到其他进程的内存。教师确认：upcall 发生在安装 handler 的那个进程中，使用的是该应用的页表和用户权限。它不能借此随意切到其他进程页表，也不能直接取得其他进程内存。

<section class="lecture-slide rag-ppt" id="s1785" aria-labelledby="s1785-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1785-original" title="课堂板书 29:45 · 箭头特意指向 user space"><img src="assets/screen.local/s081-17-s1785.webp" width="1315" height="301" alt="课堂板书 29:45：回答权限问题时，左侧多出一支箭头，落在 upcall into user space。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1785" title="从 29:45 打开原片（新标签页，原站可能有声音）" aria-label="从 29:45 打开原片（新标签页，原站可能有声音）"><time>29:45</time></a></div></header>
<div>
<h4 id="s1785-title">箭头特意指向 user space</h4>
<p>回答权限问题时，左侧多出一支箭头，落在 <code>upcall into user space</code>。内核安排这次调用，并不把自身的访问权限一起送给 handler。</p>
</div>
</div>
</div>
</section>

如果 handler 不返回或把自己的状态弄坏，受影响的是它所属的程序，内核仍能管理和终止它。该回答说明的是这种机制在正常隔离实现下的权限边界，并不是声称任何信号实现都不可能存在 bug。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 6 页完整手稿</summary><figure class="diagram" id="p06-original" title="课表板书 p.6 · 区分两次进入内核的理由"><img src="assets/slides.local/s081-17-p06.webp" width="1800" height="1013" alt="课表板书 p.6：顶端的 PTE 无效或只读对应一次可能失败的访存，例如向只读页写入；下端 handler 返回内核是为了恢复现场。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">课表板书 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">区分两次进入内核的理由</h4>
<p>顶端的 PTE 无效或只读对应一次可能失败的访存，例如向只读页写入；下端 handler 返回内核是为了恢复现场。中间若调用 <code>mprotect</code>，还会有系统调用的往返。</p>
</div>
</div>
</div>
</section>

## 用一张驻留页支撑一张大表

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　把昂贵函数变成巨大查找表

结束隔离性问答后，教师先选一个论文里没有的简单例子，再进入大家提问较多的垃圾收集器。

设有函数 $f(i)$，计算一次很昂贵，但相同输入可能被反复使用。如果预先把 $f(0),f(1),\ldots,f(n)$ 都放进数组，那么需要 $f(i)$ 时就直接访问 `table[i]`，把计算变成一次查表。这就是记忆化表的基本动机。

<section class="lecture-slide rag-ppt" id="s1935" aria-labelledby="s1935-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1935-original" title="课堂板书 32:15 · 下标就是函数输入"><img src="assets/screen.local/s081-17-s1935.webp" width="1597" height="890" alt="课堂板书 32:15：从数组底端 0 和 f(0) 一路往上读到 n 与 f(n)。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1935" title="从 32:15 打开原片（新标签页，原站可能有声音）" aria-label="从 32:15 打开原片（新标签页，原站可能有声音）"><time>32:15</time></a></div></header>
<div>
<h4 id="s1935-title">下标就是函数输入</h4>
<p>从数组底端 <code>0</code> 和 <code>f(0)</code> 一路往上读到 <code>n</code> 与 <code>f(n)</code>。右侧把求值改写成 <code>tbl[i]</code>；使用者要的是那个位置的值，不关心它什么时候算出来。</p>
</div>
</div>
</div>
</section>

麻烦在于，表可能非常大，甚至比物理内存还大。我们喜欢普通数组访问的接口，但不想为了保留这个接口，预先计算并常驻所有条目。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 7 页完整手稿</summary><figure class="diagram" id="p07-original" title="课表板书 p.7 · 一幅逻辑布局不等于一张驻留清单"><img src="assets/slides.local/s081-17-p07.webp" width="1800" height="1013" alt="课表板书 p.7：这张表按下标排满，表示每个输入都有答案。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">课表板书 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">一幅逻辑布局不等于一张驻留清单</h4>
<p>这张表按下标排满，表示每个输入都有答案。图上没有给每个格子分配物理页；一个格子是一项，真正缺页时还可以一口气填好许多相邻项。</p>
</div>
</div>
</div>
</section>

于是问题变成：能否让应用看起来拥有一个巨大的数组，而实际上只保存其中很少的一部分？程序仍写 `table[i]`，不知道何时真正发生计算；缺页机制可以把“第一次需要某页内容”变成一次运行应用逻辑的机会。

这一段建立的是一般模型，后续实现用平方根函数代替昂贵函数。教师没有声称平方根一定值得以这种方式优化；这个示例的目的在于展示 VM 接口提供的表达能力。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　用缺页把数组内容按页算出来

方案从选择一大段虚拟地址开始，但不为整个范围分配物理内容。某个 `table[i]` 的访问若落在尚未提供内容的页，就会触发缺页。

handler 根据出错地址确定哪一页缺失，分配并映射这页，然后计算该页覆盖的所有数组项。假设这一页覆盖下标 $i$ 附近的一组条目，就把相应的 $f(j)$ 逐一填入。恢复程序后，原来的数组读取便能取得正确值。

<section class="lecture-slide rag-ppt" id="s2085" aria-labelledby="s2085-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2085-original" title="课堂板书 34:45 · 在两次 tbl[i] 之间插入一次按页求值"><img src="assets/screen.local/s081-17-s2085.webp" width="1624" height="819" alt="课堂板书 34:45：左边先分配大范围；从下方 tbl[i] 走到缺页，再看箭头下的 allocate page。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2085" title="从 34:45 打开原片（新标签页，原站可能有声音）" aria-label="从 34:45 打开原片（新标签页，原站可能有声音）"><time>34:45</time></a></div></header>
<div>
<h4 id="s2085-title">在两次 tbl[i] 之间插入一次按页求值</h4>
<p>左边先分配大范围；从下方 <code>tbl[i]</code> 走到缺页，再看箭头下的 <code>allocate page</code>。要补的是包含 i 的整页，最终读取的位置仍由原来的 i 确定。</p>
</div>
</div>
</div>
</section>

这样，再次访问同一条目不必重新计算；访问同页的相邻条目也可以直接命中。因此页粒度让一次处理为后续许多访问准备内容，收益取决于局部性。

不过，若每次缺页都只增加页面，最终仍会耗尽物理内存。所以 handler 还可以在占用过多时丢弃一些旧页，并确保以后再访问这些页时重新触发异常。对于可重新计算的纯函数表，不必把丢弃的数据写到磁盘。

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 8 页完整手稿</summary><figure class="diagram" id="p08-original" title="课表板书 p.8 · 把能再生的页丢掉，和把它保护起来有何区别？"><img src="assets/slides.local/s081-17-p08.webp" width="1800" height="1013" alt="课表板书 p.8：底行同时提到释放旧页与 Prot1/ProtN。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">课表板书 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">把能再生的页丢掉，和把它保护起来有何区别？</h4>
<p>底行同时提到释放旧页与 <code>Prot1/ProtN</code>。设为不可访问能让下次访问报错，却未必归还物理内存；接下来的程序用 <code>munmap</code> 真正撤销旧映射。</p>
</div>
</div>
</div>
</section>

**学生追问地址选择：** 是否一定要请求 OS 映射到某个指定地址？教师回答，大表的起点可以由 OS 选择，只要把地址告诉程序即可。随后处理某个已确定的数组地址时，则必须把所需页面安置到与该数组索引一致的位置。

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　平方根表的初始化与信号处理代码

教师切到 Emacs，确认字体可读后，从 `main` 讲起。程序先设置平方根表使用的地址区域，再运行测试函数。测试交替访问随机位置和它的下一项，并直接计算相应平方根作比较，检查读到的表项是否正确。

<section class="lecture-slide rag-ppt" id="s2205" aria-labelledby="s2205-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2205-original" title="sqrts.c 走读 36:45 · 表里每个 double 是怎样算出的"><img src="assets/screen.local/s081-17-s2205.webp" width="837" height="264" alt="sqrts.c 走读 36:45：calculate_sqrts 循环 nr 次，写入 sqrt(start + i)。" /></figure>
<div><span>sqrts.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2205" title="从 36:45 打开原片（新标签页，原站可能有声音）" aria-label="从 36:45 打开原片（新标签页，原站可能有声音）"><time>36:45</time></a></div></header>
<div>
<h4 id="s2205-title">表里每个 double 是怎样算出的</h4>
<p><code>calculate_sqrts</code> 循环 <code>nr</code> 次，写入 <code>sqrt(start + i)</code>。同一个函数可用来生成一整页，也可以只算一个对照值。此时先分清结果写入的局部槽位 i 和全表下标 <code>start + i</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2220" aria-labelledby="s2220-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2220-original" title="sqrts.c 走读 37:00 · 从 main 的三个动作读演示"><img src="assets/screen.local/s081-17-s2220.webp" width="591" height="221" alt="sqrts.c 走读 37:00：先由 sysconf 查询本机页大小，再调用 setup_sqrt_region，最后运行 test_sqrt_region。" /></figure>
<div><span>sqrts.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2220" title="从 37:00 打开原片（新标签页，原站可能有声音）" aria-label="从 37:00 打开原片（新标签页，原站可能有声音）"><time>37:00</time></a></div></header>
<div>
<h4 id="s2220-title">从 main 的三个动作读演示</h4>
<p>先由 <code>sysconf</code> 查询本机页大小，再调用 <code>setup_sqrt_region</code>，最后运行 <code>test_sqrt_region</code>。程序没有在 <code>main</code> 里用循环预先填满查找表。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2235" aria-labelledby="s2235-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2235-original" title="sqrts.c 走读 37:15 · 测试把随机跳转与相邻访问配成一对"><img src="assets/screen.local/s081-17-s2235.webp" width="864" height="535" alt="sqrts.c 走读 37:15：循环上界是 500000。" /></figure>
<div><span>sqrts.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2235" title="从 37:15 打开原片（新标签页，原站可能有声音）" aria-label="从 37:15 打开原片（新标签页，原站可能有声音）"><time>37:15</time></a></div></header>
<div>
<h4 id="s2235-title">测试把随机跳转与相邻访问配成一对</h4>
<p>循环上界是 500000。偶数轮随机选 <code>pos</code>，奇数轮加一，再把单独算出的 <code>correct_sqrt</code> 与 <code>sqrts[pos]</code> 比较。相邻项往往同页，跨越页末时却不是，因此不能把循环次数当作缺页次数。</p>
</div>
</div>
</div>
</section>

初始化阶段没有预先填满表；所以测试真正开始访问时，会陆续出现缺页。代码用 `sigaction` 为 `SIGSEGV` 安装 `handle_sigsegv`，让内核在相应事件发生时调用它。

<section class="lecture-slide rag-ppt" id="s2265" aria-labelledby="s2265-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2265-original" title="sqrts.c 走读 37:45 · 先找一段地址，再把临时映射撤掉"><img src="assets/screen.local/s081-17-s2265.webp" width="877" height="672" alt="sqrts.c 走读 37:45：上方 mmap(NULL, …, PROT_NONE, …) 的结果留在 sqrts；下一段随即 munmap 同一范围。" /></figure>
<div><span>sqrts.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2265" title="从 37:45 打开原片（新标签页，原站可能有声音）" aria-label="从 37:45 打开原片（新标签页，原站可能有声音）"><time>37:45</time></a></div></header>
<div>
<h4 id="s2265-title">先找一段地址，再把临时映射撤掉</h4>
<p>上方 <code>mmap(NULL, …, PROT_NONE, …)</code> 的结果留在 <code>sqrts</code>；下一段随即 <code>munmap</code> 同一范围。下部把 <code>handle_sigsegv</code> 填入 <code>sa_sigaction</code>，用 <code>SA_SIGINFO</code> 请求额外的故障信息。撤映射后记住一个数值，并不意味着这段地址还为它保留着。</p>
</div>
</div>
</div>
</section>

handler 从信号信息中取出 fault address，把它向下对齐到页起点，再把一页可读写的匿名内存映射到这个位置。随后计算这一页对应的平方根条目。算法依赖“地址决定数组下标”这一关系，而不是随机找一页填入值。

<section class="lecture-slide rag-ppt" id="s2295" aria-labelledby="s2295-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2295-original" title="sqrts.c 走读 38:15 · 从 si_addr 算到映射基址"><img src="assets/screen.local/s081-17-s2295.webp" width="828" height="281" alt="sqrts.c 走读 38:15：si-&gt;si_addr 可能落在页中间。" /></figure>
<div><span>sqrts.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2295" title="从 38:15 打开原片（新标签页，原站可能有声音）" aria-label="从 38:15 打开原片（新标签页，原站可能有声音）"><time>38:15</time></a></div></header>
<div>
<h4 id="s2295-title">从 si_addr 算到映射基址</h4>
<p><code>si-&gt;si_addr</code> 可能落在页中间。<code>align_down</code> 找到整页起点，随后以 <code>MAP_FIXED</code> 把匿名读写页安放到这个地址；若另找一页，重试原数组读取仍然会失败。</p>
</div>
</div>
</div>
</section>

本地官方 `sqrts.c` 快照中的对应计算是：起始下标用 `page_base - sqrts` 得到，一页的条目数用 `page_size / sizeof(double)` 得到；定址映射使用 `MAP_FIXED`。这些名称用于帮助阅读代码，不把整个文件快照当作录像工作树。

演示采取一个刻意极端的缓存策略：算完新页后，把上一次保留的旧页 `munmap` 掉。因此每次处理结束，整个巨大表只留下当前一页；它不是普通 lazy allocation 那种只增不减的方案。

<section class="lecture-slide rag-ppt" id="s2325" aria-labelledby="s2325-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2325-original" title="sqrts.c 走读 38:45 · 计算整页之后才轮到旧页"><img src="assets/screen.local/s081-17-s2325.webp" width="841" height="228" alt="sqrts.c 走读 38:45：看 calculate_sqrts 的后两个实参：指针差得到起始下标，页字节数除以单项大小得到条目数。" /></figure>
<div><span>sqrts.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2325" title="从 38:45 打开原片（新标签页，原站可能有声音）" aria-label="从 38:45 打开原片（新标签页，原站可能有声音）"><time>38:45</time></a></div></header>
<div>
<h4 id="s2325-title">计算整页之后才轮到旧页</h4>
<p>看 <code>calculate_sqrts</code> 的后两个实参：指针差得到起始下标，页字节数除以单项大小得到条目数。只有此前保留过页面才执行 <code>munmap</code>，最后更新 <code>last_page_base</code>。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　运行结果，以及“一页”究竟是什么意思

教师运行示例，测试在表中跳跃访问，许多次访问需要经过缺页处理，但结果与直接计算一致。39:35，终端已经打印出这次验证的结果：

<section class="lecture-slide rag-ppt" id="s2365" aria-labelledby="s2365-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2365-original" title="终端演示 39:25 · 先出现页大小和验证提示"><img src="assets/screen.local/s081-17-s2365.webp" width="486" height="97" alt="终端演示 39:25：命令是复数形式 ./sqrts。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2365" title="从 39:25 打开原片（新标签页，原站可能有声音）" aria-label="从 39:25 打开原片（新标签页，原站可能有声音）"><time>39:25</time></a></div></header>
<div>
<h4 id="s2365-title">先出现页大小和验证提示</h4>
<p>命令是复数形式 <code>./sqrts</code>。此时只打印了 <code>4096</code> 和正在核对表内容的提示；按此机一个 <code>double</code> 占 8 字节算，一张表页容纳 512 项。</p>
</div>
</div>
</div>
</section>

```text
./sqrts
page_size is 4096
Validating square root table contents...
All tests passed!
```

<section class="lecture-slide rag-ppt" id="s2375" aria-labelledby="s2375-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2375-original" title="终端演示 39:35 · 测试通过，提示符回来了"><img src="assets/screen.local/s081-17-s2375.webp" width="486" height="127" alt="终端演示 39:35：All tests passed! 出现在验证提示与下一行 shell 提示符之间。" /></figure>
<div><span>终端演示</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2375" title="从 39:35 打开原片（新标签页，原站可能有声音）" aria-label="从 39:35 打开原片（新标签页，原站可能有声音）"><time>39:35</time></a></div></header>
<div>
<h4 id="s2375-title">测试通过，提示符回来了</h4>
<p><code>All tests passed!</code> 出现在验证提示与下一行 shell 提示符之间。这是课堂机器的运行结果，证明这一轮读取与现算值相符；终端没有打印缺页计数或峰值内存。</p>
</div>
</div>
</div>
</section>

**学生问：** 这听起来像 lazy allocation，为什么最后只有一页？

教师按时间顺序解释。启动时没有为表保留已填好的物理页。第一次访问触发异常，创建并填好一页；随后同页访问直接使用它。若访问另一个尚未映射的页，就创建第二页并算出内容，然后释放先前那一页。区别就在最后这一步淘汰。

<section class="lecture-slide rag-ppt" id="s2445" aria-labelledby="s2445-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2445-original" title="sqrts.c 走读 40:45 · 回到 handler，核算跨页时的驻留数"><img src="assets/screen.local/s081-17-s2445.webp" width="849" height="495" alt="sqrts.c 走读 40:45：第一次调用时静态变量 last_page_base 为空。" /></figure>
<div><span>sqrts.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2445" title="从 40:45 打开原片（新标签页，原站可能有声音）" aria-label="从 40:45 打开原片（新标签页，原站可能有声音）"><time>40:45</time></a></div></header>
<div>
<h4 id="s2445-title">回到 handler，核算跨页时的驻留数</h4>
<p>第一次调用时静态变量 <code>last_page_base</code> 为空。下一次跨页时先建新页，填入平方根，再撤旧页；若仍读已映射的同一页，就根本不会进入这个函数。</p>
</div>
</div>
</div>
</section>

实际应用通常会保留一组工作集页面，而不是每次把上一页都丢掉。这个例子是为了把能力展示到极端：巨大虚拟数组与很少的驻留内存并不矛盾。

> 编者注：教师口头说“任何时刻只有一页”，但按刚讲的操作顺序，handler 内先映射新页、后释放旧页，可能短暂同时存在两页。准确地说，是每次 handler 完成后的表缓存为一页；也不包括代码、栈、页表等其他内存。

## 复制对象之后，还要修正指针

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　从自动释放内存到复制式 GC

确认一页表问题之后，教师转向垃圾收集。使用 C 时，程序员通常必须显式管理分配与释放；有 GC 的语言则把判断对象是否仍在使用、回收无用内存的工作交给运行时。课堂举出 Java、Python、Go 等例子。

GC 有很大的设计空间和研究文献，本讲不是要挑出“最佳 GC”，而是说明其中某一类算法怎样利用用户级 VM 原语。

这里研究的是复制式垃圾收集器。把堆分成两个区域，称为 **from-space** 和 **to-space**。为了建立直觉，教师先假设应用在 from-space 中分配对象；有些对象仍可从根指针到达，有些虽然占着空间，却已经失去所有有效引用。

<section class="lecture-slide rag-ppt" id="s2697" aria-labelledby="s2697-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2697-original" title="课堂板书 44:57 · 先把堆一分为二"><img src="assets/screen.local/s081-17-s2697.webp" width="1319" height="890" alt="课堂板书 44:57：标题下的关键词是 copying。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2697" title="从 44:57 打开原片（新标签页，原站可能有声音）" aria-label="从 44:57 打开原片（新标签页，原站可能有声音）"><time>44:57</time></a></div></header>
<div>
<h4 id="s2697-title">先把堆一分为二</h4>
<p>标题下的关键词是 <code>copying</code>。矩形中间的横线表示两个半区，接下来要从一边搬到另一边；这条线不是区分对象活着还是已死的标记。</p>
</div>
</div>
</div>
</section>

所谓根，可能来自寄存器、栈上的局部变量或其他运行时认识的顶层位置。后面的图只画一个根，是为了把图简化，而不是说真实程序只有一个根。

当原区域不够再分配对象时，收集器将从根出发，把仍然活着的对象复制到另一区域。无法从根到达的对象不必搬过去，从而在一次区域回收中消失。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　逐个追踪对象，留下 forwarding pointer

教师画出几个相互指向的对象，以及一些已经没有人引用的对象。收集器从根开始，把根指向的对象复制到 to-space。此时复制的是对象本身的字节，其中的指针最初仍指向旧位置；“已经复制”不等于“已经扫描”。

<section class="lecture-slide rag-ppt" id="s2775" aria-labelledby="s2775-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2775-original" title="课堂板书 46:15 · 搬迁之前，从 root 能走到哪里？"><img src="assets/screen.local/s081-17-s2775.webp" width="768" height="612" alt="课堂板书 46:15：根先指到下半区的一个对象。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2775" title="从 46:15 打开原片（新标签页，原站可能有声音）" aria-label="从 46:15 打开原片（新标签页，原站可能有声音）"><time>46:15</time></a></div></header>
<div>
<h4 id="s2775-title">搬迁之前，从 root 能走到哪里？</h4>
<p>根先指到下半区的一个对象。顺着黑箭头找出可达对象，再留意右下角没有从根通来的小框；上半区这时还是空的。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2805" aria-labelledby="s2805-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2805-original" title="课堂板书 46:45 · 先复制对象，别急着擦掉旧空间"><img src="assets/screen.local/s081-17-s2805.webp" width="782" height="607" alt="课堂板书 46:45：上半区出现副本，红线却还跨过分界，落在下半区。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2805" title="从 46:45 打开原片（新标签页，原站可能有声音）" aria-label="从 46:45 打开原片（新标签页，原站可能有声音）"><time>46:45</time></a></div></header>
<div>
<h4 id="s2805-title">先复制对象，别急着擦掉旧空间</h4>
<p>上半区出现副本，红线却还跨过分界，落在下半区。复制字节会连旧的指针值一起复制，接下来必须逐字段检查。</p>
</div>
</div>
</div>
</section>

接着检查新对象里的指针。运行时知道对象布局和哪些字段是指针，所以能够沿它们发现更多存活对象。每发现一个尚未搬迁的目标，就在 to-space 为其创建副本，并把当前指针改成新地址。

还有一个必须保存的信息：旧对象已经搬到哪里。教师在 from-space 的旧位置留下 **forwarding pointer**，记录它的新位置。以后若别的对象也指向这个旧对象，就可以找到同一个副本，不必再复制一次。

<section class="lecture-slide rag-ppt" id="s2865" aria-labelledby="s2865-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2865-original" title="课堂板书 47:45 · 同一个目标不应多出两个身份"><img src="assets/screen.local/s081-17-s2865.webp" width="782" height="608" alt="课堂板书 47:45：新区域右侧多出红色方框。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2865" title="从 47:45 打开原片（新标签页，原站可能有声音）" aria-label="从 47:45 打开原片（新标签页，原站可能有声音）"><time>47:45</time></a></div></header>
<div>
<h4 id="s2865-title">同一个目标不应多出两个身份</h4>
<p>新区域右侧多出红色方框。把指向旧位置的线与指向副本的线分开追，才能理解为什么后来遇到同一个旧对象时必须复用先前的搬迁结果。</p>
</div>
</div>
</div>
</section>

把对象搬到新空间、并在旧位置留下转发信息的过程称为 forwarding。这个过程既处理重复引用，也为处理环状结构提供依据：沿环走回来时，会发现目标早已搬迁，而不是无限制造副本。

本段图中的复制和修正是逐步完成的。应当分别跟踪“外部指向这个对象的指针是否改好”和“这个对象内部的指针是否检查过”，不能把两者合并成一个动作。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　回收整个旧区域，再把停顿拆小

教师继续处理剩余指针：若目标尚未搬迁就复制，若目标已有 forwarding pointer 就直接改指针。等整个可达对象图都复制并修正完毕，活对象完全位于 to-space，原 from-space 整块都可以作为空闲空间重新使用。

这里的关键不是遍历每个旧对象并分别判断“要不要 free”，而是只从根追踪活对象，把它们留在新区域。旧区域里的不可达垃圾自然不被复制。

<section class="lecture-slide rag-ppt" id="s2960" aria-labelledby="s2960-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2960-original" title="课堂板书 49:20 · 何时可以整块放弃 from？"><img src="assets/screen.local/s081-17-s2960.webp" width="1586" height="610" alt="课堂板书 49:20：旧区旁出现蓝色的 discarded，上面还有 forwarding。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=2960" title="从 49:20 打开原片（新标签页，原站可能有声音）" aria-label="从 49:20 打开原片（新标签页，原站可能有声音）"><time>49:20</time></a></div></header>
<div>
<h4 id="s2960-title">何时可以整块放弃 from？</h4>
<p>旧区旁出现蓝色的 <code>discarded</code>，上面还有 <code>forwarding</code>。对仍能走到的对象先找好去处，才能把下半区连同没有搬走的垃圾一起收回。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 9 页完整手稿</summary><figure class="diagram" id="p09-original" title="课表板书 p.9 · 在最终手稿上重走两种方向的指针"><img src="assets/slides.local/s081-17-p09.webp" width="1800" height="1013" alt="课表板书 p.9：从根出发追的是程序的引用；由旧位置指向新副本的是收集器留下的转发信息。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">课表板书 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">在最终手稿上重走两种方向的指针</h4>
<p>从根出发追的是程序的引用；由旧位置指向新副本的是收集器留下的转发信息。前者要修成指向新对象，后者只需维持到本轮不再有人查询旧位置。</p>
</div>
</div>
</div>
</section>

随后介绍 Baker 算法的增量思路。它历史上被称为 real-time，课堂在这里主要用“增量收集”来解释这个词：不必一次暂停应用，直到整个活对象图都搬完。

一个起点是只先复制根指向的对象，让应用尽早继续。新区域中可能已有一些对象，但它们的内部指针尚未全部修正。之后在每次分配新对象时，顺便扫描或转发少量对象，把总工作拆成多个小步骤。

这带来了新的正确性问题：应用已经恢复运行，而堆中可能还有指向旧空间的指针。下一段将解释如何在使用这些指针时维持约束，以及这种做法的成本。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　增量 GC 的软件读屏障

每次 `new` 都贡献一小部分扫描或复制工作，可以把长暂停分散到应用运行过程里。但应用也可能在扫描之前，沿某个对象的字段取到一个仍指向 from-space 的地址。

<section class="lecture-slide rag-ppt" id="s3075" aria-labelledby="s3075-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3075-original" title="课堂板书 51:15 · 根已经移过来，字段还没有全部修好"><img src="assets/screen.local/s081-17-s3075.webp" width="591" height="662" alt="课堂板书 51:15：上方根箭头指进 to，红箭头仍向下伸入 from。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3075" title="从 51:15 打开原片（新标签页，原站可能有声音）" aria-label="从 51:15 打开原片（新标签页，原站可能有声音）"><time>51:15</time></a></div></header>
<div>
<h4 id="s3075-title">根已经移过来，字段还没有全部修好</h4>
<p>上方根箭头指进 <code>to</code>，红箭头仍向下伸入 <code>from</code>。Baker 把收集拆开做，应用恢复执行时可能面对的正是这个中间状态。</p>
</div>
</div>
</div>
</section>

因此原始方案需要在相关指针使用处做检查：若目标在 from-space，就先执行 forwarding；若已经搬过，则用新地址替换；若本来就在 to-space，则继续。课堂把这种额外检查描述为需要编译器在指针访问周围插入代码。

<section class="lecture-slide rag-ppt" id="s3165" aria-labelledby="s3165-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3165-original" title="课堂板书 52:45 · 两种操作分担增量收集的工作"><img src="assets/screen.local/s081-17-s3165.webp" width="1033" height="699" alt="课堂板书 52:45：右侧上半写 new：每次分配推进少量工作。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3165" title="从 52:45 打开原片（新标签页，原站可能有声音）" aria-label="从 52:45 打开原片（新标签页，原站可能有声音）"><time>52:45</time></a></div></header>
<div>
<h4 id="s3165-title">两种操作分担增量收集的工作</h4>
<p>右侧上半写 <code>new</code>：每次分配推进少量工作。下半是解引用前检查：若马上就要用一个仍在旧区的对象，不能等下一次分配才处理。</p>
</div>
</div>
</div>
</section>

它要维持的真正约束是：应用实际使用的指针应当指向已经搬到 to-space 的对象，最终扫描完成时也不能留下指向即将回收空间的有效引用。

> 编者注：字幕在约 52:48 把不变量口头简化成“to-space 中所有指针都指向 to-space”。增量过程中未扫描对象内仍可有旧指针；论文 p.97 明确区分已扫描区与未扫描区。后文 VM 方案正是利用这一区别。

教师提出第一个成本：原本一次 load/store 足够的地方，现在还要做判断、分支，必要时再调用 forwarding 逻辑。即使绝大多数访问不需要搬迁，也可能一直承担检查开销。第二个问题是如何让收集器真正与应用并行，下一段继续讨论。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 10 页完整手稿</summary><figure class="diagram" id="p10-original" title="课表板书 p.10 · 增量执行不代表读指针免费"><img src="assets/slides.local/s081-17-p10.webp" width="1800" height="1013" alt="课表板书 p.10：蓝字把 real-time 与 incremental 联系起来；分散工作有助于缩短单次停顿。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">课表板书 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">增量执行不代表读指针免费</h4>
<p>蓝字把 real-time 与 incremental 联系起来；分散工作有助于缩短单次停顿。再看右下角，即便这次不用复制，也得先判断指针是否落在旧区。</p>
</div>
</div>
</div>
</section>

## 让未扫描的页面暂时不可读

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　重复复制的竞态与页保护屏障

假设还有空闲 CPU，想让 collector 在后台追踪对象图，同时应用继续运行。软件检查方案中，应用可能因发现一个旧指针而开始复制对象，而 collector 恰好也在复制同一个对象。若没有正确协调，可能产生两个副本，之后不同引用指向不同位置，破坏对象身份和程序语义。

论文提出用 VM 同时改变检查方式和协调方式。把 to-space 按处理状态看成已扫描与未扫描两部分；刚翻转区域、复制根对象时，这些新副本还没有扫描完，内部仍可能指回 from-space。

<section class="lecture-slide rag-ppt" id="s3380" aria-labelledby="s3380-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3380-original" title="课堂板书 56:20 · 把第二条边界画进新空间"><img src="assets/screen.local/s081-17-s3380.webp" width="1148" height="878" alt="课堂板书 56:20：实线分开 to 与 from。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3380" title="从 56:20 打开原片（新标签页，原站可能有声音）" aria-label="从 56:20 打开原片（新标签页，原站可能有声音）"><time>56:20</time></a></div></header>
<div>
<h4 id="s3380-title">把第二条边界画进新空间</h4>
<p>实线分开 <code>to</code> 与 <code>from</code>。上半区另有虚线和 <code>scanned</code>、<code>unscanned</code> 标签，要按扫描进度决定应用能碰哪些对象，而不是把整个新空间一概开放。</p>
</div>
</div>
</div>
</section>

对应用可见的 **未扫描 to-space 页面** 设置不可访问。应用一旦想读这些对象，就会发生缺页，先交给 handler 处理。因此应用不会直接读到那些尚未修正的内部指针。

这里要注意保护位置：不是等程序已经把旧指针取进寄存器，才设法在旧对象处追赶它，而是在它读取未处理的新对象时就拦住。

教师开始画出页面和扫描边界。页面背后可以已经有物理内容，只是应用访问权限为 `PROT_NONE`；课堂有时把它口头称为“unmapped”，此处应理解为应用不能访问的保护状态。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　先扫描一页，再开放这一页

应用第一次使用根指向的新对象时，会碰到不可访问页。handler 的工作是：扫描该页已经存在的对象，检查它们的指针；需要搬迁的目标复制到 to-space 的未扫描区域；再把本页各指针修正为目标的新位置。

<section class="lecture-slide rag-ppt" id="s3435" aria-labelledby="s3435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3435-original" title="课堂板书 57:15 · 阻止旧指针被读出来，而不是事后检查它"><img src="assets/screen.local/s081-17-s3435.webp" width="1102" height="890" alt="课堂板书 57:15：map NONE 写在新区域的 unscanned 旁。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3435" title="从 57:15 打开原片（新标签页，原站可能有声音）" aria-label="从 57:15 打开原片（新标签页，原站可能有声音）"><time>57:15</time></a></div></header>
<div>
<h4 id="s3435-title">阻止旧指针被读出来，而不是事后检查它</h4>
<p><code>map NONE</code> 写在新区域的 <code>unscanned</code> 旁。对象已经在那里，但应用第一次读字段就会受阻，因而不会先把旧地址装进寄存器。</p>
</div>
</div>
</div>
</section>

做完这些工作，才解除本页保护。现在应用可以安全读取这一页，因为它从这里取出的指针不会再直接指向待回收的旧对象。目标新对象本身可能还在未扫描页上；等应用真的访问那个目标时，再触发下一次处理即可。

<section class="lecture-slide rag-ppt" id="s3520" aria-labelledby="s3520-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3520-original" title="课堂板书 58:40 · 先扫描和转发，最后解除保护"><img src="assets/screen.local/s081-17-s3520.webp" width="1583" height="883" alt="课堂板书 58:40：右栏按顺序写 scan one page、forward 和 unprotect。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3520" title="从 58:40 打开原片（新标签页，原站可能有声音）" aria-label="从 58:40 打开原片（新标签页，原站可能有声音）"><time>58:40</time></a></div></header>
<div>
<h4 id="s3520-title">先扫描和转发，最后解除保护</h4>
<p>右栏按顺序写 <code>scan one page</code>、<code>forward</code> 和 <code>unprotect</code>。左边虚线间可能还有待处理的目标页，解除保护的是已经修过内部引用的本页，并不是整个堆。</p>
</div>
</div>
</div>
</section>

算法仍然可以增量推进，也仍可在分配时顺便做一些工作。变化在于，应用不再为每次指针访问执行显式软件检查；MMU 的访问权限检查承担了触发机制。

<section class="lecture-slide rag-ppt" id="s3585" aria-labelledby="s3585-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3585-original" title="课堂板书 59:45 · 省下的是每次访问都做的软件判断"><img src="assets/screen.local/s081-17-s3585.webp" width="833" height="246" alt="课堂板书 59:45：右下方 No pointer check 后的括注把工作交给 VM 硬件。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3585" title="从 59:45 打开原片（新标签页，原站可能有声音）" aria-label="从 59:45 打开原片（新标签页，原站可能有声音）"><time>59:45</time></a></div></header>
<div>
<h4 id="s3585-title">省下的是每次访问都做的软件判断</h4>
<p>右下方 <code>No pointer check</code> 后的括注把工作交给 VM 硬件。硬件检查的是页权限，不会识别 C 指针，更不会自动复制对象；检查失败后的语义仍由 handler 实现。</p>
</div>
</div>
</div>
</section>

**学生提出一个重要疑问：** handler 说扫描“一页对象”，怎么知道根所引用、需要转发的所有对象也都在这一页里？这不是必须满足的布局条件，下一段解释两种对象集合的区别。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　扫描范围、复制目标和两块空间的轮换

教师回答时从初始状态重新组织描述：to-space 开始为空，运行时可以逐渐复制若干对象，使它们占据一页。handler 遍历的是**位于这张出错页上的对象**，对每一个对象检查它的指针字段。

这些字段的目标不必在同一页，甚至此时还在 from-space。扫描某个字段时，需要把目标搬到 to-space 的未扫描部分，并修正该字段。新目标可以落在其他页面；那些页面暂时继续受保护。以后应用访问它们，再逐页推进。

所以“一页扫描”是当前待处理对象集合的边界，不是限制整个可达对象图必须放进一页。新发现的目标可能扩大未扫描区，扫描过程随后继续追赶它。

**另一位学生问：** 收集结束后，是否交换 to 和 from？教师确认，两块区域的角色是轮换的。当前可达对象搬完以后，旧区域成为空闲区；应用继续使用新的活动区域，下一轮收集再交换角色。名字表达的是当前收集方向，不是永远固定的物理身份。

教师接着回到并发收益：collector 可以逐页处理应用尚不可访问的页面，应用则继续操作已经准备好的页面。页权限把它们的访问边界划开，减轻每次普通访问都要参与同步的负担。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 11 页完整手稿</summary><figure class="diagram" id="p11-original" title="课表板书 p.11 · 两条进度线之间还欠多少扫描工作？"><img src="assets/slides.local/s081-17-p11.webp" width="1800" height="1013" alt="课表板书 p.11：把未扫描区想成一列待办对象。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">课表板书 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">两条进度线之间还欠多少扫描工作？</h4>
<p>把未扫描区想成一列待办对象。扫描一页会消去一部分，但新发现的目标又可能加进来。左下角补上的并发，指后台收集也能推进这项工作，不表示应用可以读半成品。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　Map2：同一份内存的两种权限视图

只要未扫描页仍对应用不可访问，collector 就能整理它，而不会让应用读到一半修正的对象。应用若抢先需要它，就先进入缺页处理路径；collector 完成扫描后不再继续修改那一页的对象指针结构。

不过，教师指出一个看似矛盾的问题：页面都被设成不可访问了，collector 自己怎么读写它？若 collector 与应用共享同一个地址空间，不能只因为线程名字叫 collector 就自动绕过页权限。

<section class="lecture-slide rag-ppt" id="s3885" aria-labelledby="s3885-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3885-original" title="课堂板书 64:45 · 只画应用视图时，谁还能整理这页？"><img src="assets/screen.local/s081-17-s3885.webp" width="1554" height="914" alt="课堂板书 64:45：下方应用视图的未扫描页已经写上 NONE，上方预留第二个范围。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3885" title="从 64:45 打开原片（新标签页，原站可能有声音）" aria-label="从 64:45 打开原片（新标签页，原站可能有声音）"><time>64:45</time></a></div></header>
<div>
<h4 id="s3885-title">只画应用视图时，谁还能整理这页？</h4>
<p>下方应用视图的未扫描页已经写上 <code>NONE</code>，上方预留第二个范围。若收集器也按下方的地址解引用，权限检查会同样拦住它。</p>
</div>
</div>
</div>
</section>

这就是 Map2 的用途。把承载 from/to 空间的同一份物理内存，在当前进程中再映射一次。应用使用第一组虚拟地址，其中未扫描 to-space 是 `PROT_NONE`；collector 使用另一组虚拟地址，对应同一物理内容，但仍具有读写权限。

这样 collector 可以通过自己的别名扫描和改写对象，而应用通过自己的别名仍会被拦住。扫描完成后，改变应用别名的权限即可发布结果，无需复制一份独立的堆给它。

<section class="lecture-slide rag-ppt" id="s3945" aria-labelledby="s3945-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3945-original" title="课堂板书 65:45 · 两条路径，落在同一份物理存储"><img src="assets/screen.local/s081-17-s3945.webp" width="1617" height="931" alt="课堂板书 65:45：沿左侧开出的两组线分别看上、下两个窗口。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3945" title="从 65:45 打开原片（新标签页，原站可能有声音）" aria-label="从 65:45 打开原片（新标签页，原站可能有声音）"><time>65:45</time></a></div></header>
<div>
<h4 id="s3945-title">两条路径，落在同一份物理存储</h4>
<p>沿左侧开出的两组线分别看上、下两个窗口。相同偏移处，上方 collector 能读写，下方 app 看到的是 <code>NONE</code>；两条路径不同，写的仍是同一份对象。</p>
</div>
</div>
</div>
</section>

本段结尾学生追问：是不是分别给 collector 和应用一份不同的页表？这个问题将在下一段得到明确回答。

## 走读 Baker：从读屏障到双重映射

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　一张页表，两个地址范围；玩具 GC 的应用部分

**教师回答：** 不是两张页表。它们在同一个进程中，共用页表；同一物理内存出现在两个不同虚拟地址范围，两组 PTE 的权限可以不同。一边暂时不可访问，另一边可读写。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 12 页完整手稿</summary><figure class="diagram" id="p12-original" title="课表板书 p.12 · 两组 PTE，不是两张进程页表"><img src="assets/slides.local/s081-17-p12.webp" width="1800" height="1013" alt="课表板书 p.12：图中上下两个矩形都包含 to 和 from。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">课表板书 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">两组 PTE，不是两张进程页表</h4>
<p>图中上下两个矩形都包含 <code>to</code> 和 <code>from</code>。半区表示搬迁的方向，双重映射表示权限不同的访问路径，这两个“二”不是一回事。</p>
</div>
</div>
</div>
</section>

随后教师打开一个玩具实现，把抽象机制变成具体程序。他明确说，这段代码主要用于课堂说明，没有认真充分测试，可能有 bug；不能把它当作经过验证的生产级 GC。

应用看到两个主要接口：`new` 分配对象，`readptr` 在不使用 VM 时执行旧空间检查与转发；使用 VM 时则不再执行这套软件检查，直接返回已有指针。

<section class="lecture-slide rag-ppt" id="s4035" aria-labelledby="s4035-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4035-original" title="baker.c 走读 67:15 · 先读应用与收集器的接口"><img src="assets/screen.local/s081-17-s4035.webp" width="828" height="590" alt="baker.c 走读 67:15：struct elem 只有值和后继指针。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4035" title="从 67:15 打开原片（新标签页，原站可能有声音）" aria-label="从 67:15 打开原片（新标签页，原站可能有声音）"><time>67:15</time></a></div></header>
<div>
<h4 id="s4035-title">先读应用与收集器的接口</h4>
<p><code>struct elem</code> 只有值和后继指针。<code>new</code> 交回一个节点，<code>readptr</code> 收的是二级指针，因此有机会把修正后的引用写回原位置。底部的两个全局根分别是 <code>root_head</code> 与 <code>root_last</code>。</p>
</div>
</div>
</div>
</section>

示例只管理一种对象：循环链表节点。应用保留两个根，分别指向链表头和最后一个节点。应用线程重复一千次建立链表并检查它；开始创建新链表后，先前链表逐渐变成垃圾，让 collector 确实有东西可回收。

<section class="lecture-slide rag-ppt" id="s4095" aria-labelledby="s4095-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4095-original" title="baker.c 走读 68:15 · 应用每轮都要建表和验表"><img src="assets/screen.local/s081-17-s4095.webp" width="864" height="552" alt="baker.c 走读 68:15：app_thread 里的 1000 是外层循环次数，不是链长。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4095" title="从 68:15 打开原片（新标签页，原站可能有声音）" aria-label="从 68:15 打开原片（新标签页，原站可能有声音）"><time>68:15</time></a></div></header>
<div>
<h4 id="s4095-title">应用每轮都要建表和验表</h4>
<p><code>app_thread</code> 里的 1000 是外层循环次数，不是链长。再往下，<code>struct obj</code> 把用户的 <code>elem</code> 和收集器用的 <code>newaddr</code> 放在一起，填充字段用来让一页容纳整数个对象。</p>
</div>
</div>
</div>
</section>

构造链表时，不断分配新节点，把它插到头部，再让末尾节点指回新的头，从而保持环。代码中大量 `readptr` 包装使写法显得繁琐；教师解释，这是手工模拟垃圾收集语言编译器可能生成的检查代码，并非 C 编译器自动知道这种 GC 规则。

<section class="lecture-slide rag-ppt" id="s4125" aria-labelledby="s4125-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4125-original" title="baker.c 走读 68:45 · 头插一个节点时，尾指针也要改"><img src="assets/screen.local/s081-17-s4125.webp" width="657" height="407" alt="baker.c 走读 68:45：最初一个节点的 next 指回自身。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4125" title="从 68:45 打开原片（新标签页，原站可能有声音）" aria-label="从 68:45 打开原片（新标签页，原站可能有声音）"><time>68:45</time></a></div></header>
<div>
<h4 id="s4125-title">头插一个节点时，尾指针也要改</h4>
<p>最初一个节点的 <code>next</code> 指回自身。循环中新节点先连旧头，再更新 <code>root_head</code> 和末节点的 <code>next</code>，最后调用 <code>check_clist(i+1)</code>；每一步周围都能看见 <code>readptr</code>。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　不用 VM 时，new、flip 和 forward 做什么

教师先看不使用虚拟内存技巧的版本，暂时略过为并发版本准备的互斥锁，聚焦两个接口的职责。

若当前未在收集且空间足够，`new` 只需推进空闲区指针，返回新对象位置。这种连续分配不需要为每个对象搜索复杂的空闲链表。若剩余空间不足，则调用 `flip` 开始下一轮收集。

<section class="lecture-slide rag-ppt" id="s4185" aria-labelledby="s4185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4185-original" title="baker.c 走读 69:45 · 先追扫描进度，再看还有没有放新对象的空间"><img src="assets/screen.local/s081-17-s4185.webp" width="693" height="442" alt="baker.c 走读 69:45：new 先检查 collecting 与两个游标，必要时推进扫描。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4185" title="从 69:45 打开原片（新标签页，原站可能有声音）" aria-label="从 69:45 打开原片（新标签页，原站可能有声音）"><time>69:45</time></a></div></header>
<div>
<h4 id="s4185-title">先追扫描进度，再看还有没有放新对象的空间</h4>
<p><code>new</code> 先检查 <code>collecting</code> 与两个游标，必要时推进扫描。后面的容量判断决定是否 <code>flip()</code>，而真正取回新槽位的是 <code>alloc()</code>。</p>
</div>
</div>
</div>
</section>

`flip` 交换两块区域的角色，重置本轮分配和扫描状态，然后处理应用的两个根，使它们指向 to-space 中的对象。

<section class="lecture-slide rag-ppt" id="s4215" aria-labelledby="s4215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4215-original" title="baker.c 走读 70:15 · 翻转不是把两块内存对拷"><img src="assets/screen.local/s081-17-s4215.webp" width="814" height="609" alt="baker.c 走读 70:15：tmp 暂存旧的 to，随后交换基址、重设 to_free_start 和 scanned。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4215" title="从 70:15 打开原片（新标签页，原站可能有声音）" aria-label="从 70:15 打开原片（新标签页，原站可能有声音）"><time>70:15</time></a></div></header>
<div>
<h4 id="s4215-title">翻转不是把两块内存对拷</h4>
<p><code>tmp</code> 暂存旧的 <code>to</code>，随后交换基址、重设 <code>to_free_start</code> 和 <code>scanned</code>。先略过 <code>#ifdef VM</code>，下方只对两个根调用 <code>forward</code>，没有一次搬完整条链表。</p>
</div>
</div>
</div>
</section>

`forward` 检查目标是否在 from-space。若不在，原指针可以保留；若在且尚未复制，就创建副本并记住新位置；若之前已复制，则沿转发信息取得原来的那一个副本。它并不为每一个指向同一对象的引用都创建新对象。

<section class="lecture-slide rag-ppt" id="s4245" aria-labelledby="s4245-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4245-original" title="baker.c 走读 70:45 · 第一次复制，第二次沿 newaddr 走"><img src="assets/screen.local/s081-17-s4245.webp" width="822" height="742" alt="baker.c 走读 70:45：下半的 in_from 检查旧区范围；o-&gt;newaddr 为空才走 copy。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4245" title="从 70:45 打开原片（新标签页，原站可能有声音）" aria-label="从 70:45 打开原片（新标签页，原站可能有声音）"><time>70:45</time></a></div></header>
<div>
<h4 id="s4245-title">第一次复制，第二次沿 newaddr 走</h4>
<p>下半的 <code>in_from</code> 检查旧区范围；<code>o-&gt;newaddr</code> 为空才走 <code>copy</code>。对照上半，复制函数写入旧对象的转发字段并清空新对象自己的字段。这里演示控制流，并非已经证明所有别名转换都正确。</p>
</div>
</div>
</div>
</section>

最后看 `readptr`：在未定义 `VM` 的分支中，它调用 `forward`，把返回的新指针写回调用者提供的位置，再返回结果。昂贵之处不仅是偶尔的复制，也包括频繁执行“是不是旧空间对象”的判断。教师以此为基线，转向 VM 分支如何省掉这个显式检查。

<section class="lecture-slide rag-ppt" id="s4305" aria-labelledby="s4305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4305-original" title="baker.c 走读 71:45 · 把修好的指针写回调用者"><img src="assets/screen.local/s081-17-s4305.webp" width="770" height="284" alt="baker.c 走读 71:45：条件编译块里先对 *p 做 forward，再写回 *p。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4305" title="从 71:45 打开原片（新标签页，原站可能有声音）" aria-label="从 71:45 打开原片（新标签页，原站可能有声音）"><time>71:45</time></a></div></header>
<div>
<h4 id="s4305-title">把修好的指针写回调用者</h4>
<p>条件编译块里先对 <code>*p</code> 做 <code>forward</code>，再写回 <code>*p</code>。定义了 <code>VM</code> 时这两行不参与编译，只剩块外的 <code>return *p</code>；光读这个函数还看不到保护动作。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　用共享对象组合 Map2，落实页级屏障

初始化时使用 `shm_open` 创建共享内存对象，再用 `ftruncate` 把它设置为 from-space 与 to-space 的总大小。教师把它比作具有文件式接口的内存对象，用来说明后续映射来源。

<section class="lecture-slide rag-ppt" id="s4335" aria-labelledby="s4335-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4335-original" title="baker.c 走读 72:15 · 一个对象要装得下两个半区"><img src="assets/screen.local/s081-17-s4335.webp" width="831" height="463" alt="baker.c 走读 72:15：上方 shm_open 得到描述符 shm。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4335" title="从 72:15 打开原片（新标签页，原站可能有声音）" aria-label="从 72:15 打开原片（新标签页，原站可能有声音）"><time>72:15</time></a></div></header>
<div>
<h4 id="s4335-title">一个对象要装得下两个半区</h4>
<p>上方 <code>shm_open</code> 得到描述符 <code>shm</code>。接着 <code>shm_unlink</code> 移去名字，并不让已打开的描述符失效；下面仍能用 <code>ftruncate(shm, TOFROM)</code> 设置大小。</p>
</div>
</div>
</div>
</section>

然后对同一个对象执行两次 `mmap`：一次供 mutator，也就是应用线程使用；一次供 collector 使用。这组共享对象创建、定长和双重映射的操作，组合出了论文所说的 Map2。

<section class="lecture-slide rag-ppt" id="s4375" aria-labelledby="s4375-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4375-original" title="baker.c 走读 72:55 · 比较两行 mmap 中没有变化的参数"><img src="assets/screen.local/s081-17-s4375.webp" width="870" height="405" alt="baker.c 走读 72:55：两个返回值分别赋给 mutator 和 collector，但长度都是 TOFROM，均以 MAP_SHARED 映射同一个 shm 的偏移 0。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4375" title="从 72:55 打开原片（新标签页，原站可能有声音）" aria-label="从 72:55 打开原片（新标签页，原站可能有声音）"><time>72:55</time></a></div></header>
<div>
<h4 id="s4375-title">比较两行 mmap 中没有变化的参数</h4>
<p>两个返回值分别赋给 <code>mutator</code> 和 <code>collector</code>，但长度都是 <code>TOFROM</code>，均以 <code>MAP_SHARED</code> 映射同一个 <code>shm</code> 的偏移 0。下面的 <code>from</code> 和 <code>to</code> 则由应用基址加半区偏移确定。</p>
</div>
</div>
</div>
</section>

VM 分支的 `readptr` 直接返回指针；真正访存时，如果对象位于应用不可访问的未扫描区，就由硬件触发异常。handler 找到出错页，再通过 collector 的地址范围运行扫描函数。若扫描仍沿应用不可访问的那组地址执行，它自己也会遇到同样问题。

<section class="lecture-slide rag-ppt" id="s4425" aria-labelledby="s4425-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4425-original" title="baker.c 走读 73:45 · 故障地址先向下对齐，再交给扫描函数"><img src="assets/screen.local/s081-17-s4425.webp" width="774" height="334" alt="baker.c 走读 73:45：handle_sigsegv 从信号信息取得地址，用 PGSIZE 找页首，再在锁内调用 scan(page_base)。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4425" title="从 73:45 打开原片（新标签页，原站可能有声音）" aria-label="从 73:45 打开原片（新标签页，原站可能有声音）"><time>73:45</time></a></div></header>
<div>
<h4 id="s4425-title">故障地址先向下对齐，再交给扫描函数</h4>
<p><code>handle_sigsegv</code> 从信号信息取得地址，用 <code>PGSIZE</code> 找页首，再在锁内调用 <code>scan(page_base)</code>。这里传的是应用发生故障的位置，换到收集器地址视图的工作在 <code>scan</code> 内部。</p>
</div>
</div>
</div>
</section>

完成本页扫描后，handler 把应用对应页面开放。教师回到 `flip`，指出它在根被搬入新空间前后所建立的状态：先把新的 to-space 对应用设为不可访问，再转发 `root_head` 和 `root_last`。应用稍后使用这些根时，便会进入按需扫描路径。

<section class="lecture-slide rag-ppt" id="s4470" aria-labelledby="s4470-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4470-original" title="baker.c 走读 74:30 · flip 关门，readptr 不再逐个拦截"><img src="assets/screen.local/s081-17-s4470.webp" width="799" height="598" alt="baker.c 走读 74:30：mprotect(to, SPACESZ, PROT_NONE) 在两个根的 forward 之前。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4470" title="从 74:30 打开原片（新标签页，原站可能有声音）" aria-label="从 74:30 打开原片（新标签页，原站可能有声音）"><time>74:30</time></a></div></header>
<div>
<h4 id="s4470-title">flip 关门，readptr 不再逐个拦截</h4>
<p><code>mprotect(to, SPACESZ, PROT_NONE)</code> 在两个根的 <code>forward</code> 之前。下半段的 <code>#ifndef VM</code> 与上半段的 <code>#ifdef VM</code> 正好相反：采用页保护时不再执行软件转发分支。</p>
</div>
</div>
</div>
</section>

## 先扫描再开放，以及何时值得用 VM

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　发布次序与是否值得使用 VM

教师特别强调 handler 的顺序：**先扫描，再增加页面的可访问程度。** 如果先开放页面、再慢慢修正内部指针，其他应用线程就可能在中间阶段读到未处理的引用。那样即使最后的页面内容正确，执行过程也已经违反了不变量。

这个例子还需要在实际执行扫描的线程之间协调；页保护不是让所有锁凭空消失。它提供的是应用普通访问与页面准备工作之间的边界，使应用无需在每一次访问上显式参与那套检查。

<section class="lecture-slide rag-ppt" id="s4545" aria-labelledby="s4545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4545-original" title="baker.c 走读 75:45 · 后台线程与 handler 都会调用 scan"><img src="assets/screen.local/s081-17-s4545.webp" width="897" height="891" alt="baker.c 走读 75:45：上面是 collector_thread 沿 scanned 前进，下面是信号处理函数按出错页推进。" /></figure>
<div><span>baker.c 走读</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4545" title="从 75:45 打开原片（新标签页，原站可能有声音）" aria-label="从 75:45 打开原片（新标签页，原站可能有声音）"><time>75:45</time></a></div></header>
<div>
<h4 id="s4545-title">后台线程与 handler 都会调用 scan</h4>
<p>上面是 <code>collector_thread</code> 沿 <code>scanned</code> 前进，下面是信号处理函数按出错页推进。下方 <code>mprotect</code> 出现在扫描、解锁之后，恢复的是一页的读写权；后台的那段循环没有这条调用。</p>
</div>
</div>
</div>
</section>

> 编者注：这是用来解释次序的课堂例子。单看 `handle_sigsegv`，里面用了 `printf` 和互斥锁，它们不具备 POSIX 异步信号安全保证。不能照抄为通用的多线程信号处理模板。

最后的问题是：这些技巧一定值得吗？并不一定。很多 GC 依靠编译器插桩，也会通过编译优化和其他运行时技术减少开销。大多数论文中的效果，原则上也可以用额外的软件指令来实现。

<section class="lecture-slide rag-ppt" id="s4672" aria-labelledby="s4672-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4672-original" title="课堂板书 77:52 · 插入额外指令，意味着谁得重新编译？"><img src="assets/screen.local/s081-17-s4672.webp" width="1615" height="925" alt="课堂板书 77:52：板书把 extra instruction 引到 compiler，下方写了 checkpointing。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4672" title="从 77:52 打开原片（新标签页，原站可能有声音）" aria-label="从 77:52 打开原片（新标签页，原站可能有声音）"><time>77:52</time></a></div></header>
<div>
<h4 id="s4672-title">插入额外指令，意味着谁得重新编译？</h4>
<p>板书把 <code>extra instruction</code> 引到 <code>compiler</code>，下方写了 checkpointing。能改某个语言的编译器，不代表能让任何要做检查点的现成程序都改用这套工具。</p>
</div>
</div>
</div>
</section>

如果任务本来就在编译器或语言运行时内部，添加检查可能是自然的选择；但若希望给一般程序做 checkpoint，或提供共享虚拟内存，又不想要求所有应用换编译器、改代码，软件插桩会更难部署。

这正是用户级 VM 原语仍然有价值的地方：它们为那些不便控制每一次 load/store 的应用提供了另一条路径。课堂结论是已有足够多应用认为这些机制有用，现代 OS 才会支持它们，而不是宣布 VM 方案在所有工作负载中都更快。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 13 页完整手稿</summary><figure class="diagram" id="p13-original" title="课表板书 p.13 · 用检查点和共享虚拟内存再做一次取舍"><img src="assets/slides.local/s081-17-p13.webp" width="1800" height="1013" alt="课表板书 p.13：左下角多了 SVM，右侧提到 Unix 已经提供支持。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">课表板书 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">用检查点和共享虚拟内存再做一次取舍</h4>
<p>左下角多了 SVM，右侧提到 Unix 已经提供支持。能否覆盖不改源代码的程序，与触发一次异常要花多久，是两个不同的评判标准。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　1991 年之后的变化与 VMA 连续性

不少同学在阅读提问里问到：从 1991 年到课堂的 2020 年，究竟变了什么？教师首先指出，现代 Unix 已更广泛地支持这些能力，而且 VM 子系统一直在发展，并非成熟后就不再变化。

课堂列举了几类变化：为更大的地址范围增加页表层级；用地址空间标识减少切换时的 TLB 刷新负担；以及因 Meltdown 一类攻击而引入的 KPTI，即内核页表隔离。KPTI 会在后面的课程中进一步讨论。

<section class="lecture-slide rag-ppt" id="s4785" aria-labelledby="s4785-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4785-original" title="课堂板书 79:45 · 三种变化分别作用于哪一层？"><img src="assets/screen.local/s081-17-s4785.webp" width="1177" height="938" alt="课堂板书 79:45：下方依次写五级页表、ASID、KPTI。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4785" title="从 79:45 打开原片（新标签页，原站可能有声音）" aria-label="从 79:45 打开原片（新标签页，原站可能有声音）"><time>79:45</time></a></div></header>
<div>
<h4 id="s4785-title">三种变化分别作用于哪一层？</h4>
<p>下方依次写五级页表、ASID、KPTI。它们分别指向地址覆盖范围、缓存翻译如何区分地址空间、以及用户态应当看见哪些内核映射。</p>
</div>
</div>
</div>
</section>

这些例子说明，接口、实现、硬件能力以及安全需求共同推动 VM 变化。教师结束主体讲授，允许有事的同学离开，并继续回答问题。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 14 页完整手稿</summary><figure class="diagram" id="p14-original" title="课表板书 p.14 · 把年份看成比较的起点"><img src="assets/slides.local/s081-17-p14.webp" width="1800" height="1013" alt="课表板书 p.14：标题问从 1991 年以来发生了什么，正文先写持续演进，再列几个例子。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">课表板书 · 第 14 页</a></div></header>
<div>
<h4 id="p14-title">把年份看成比较的起点</h4>
<p>标题问从 1991 年以来发生了什么，正文先写持续演进，再列几个例子。这里的五级页表是课堂列举的变化，不是说 xv6 的 Sv39 也改成了五级。</p>
</div>
</div>
</div>
</section>

**学生回到前面的 VMA 图：** “连续的地址范围”到底是什么意思？教师举例说，一个 VMA 可以描述 1000 到 2000；另一个从 2100 开始的范围则有自己的 VMA。重点是每个 VMA 内部没有地址区间的空洞。

<section class="lecture-slide rag-ppt" id="s4855" aria-labelledby="s4855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4855-original" title="课堂板书 80:55 · 问题回到 VMA：中间的空洞怎么办？"><img src="assets/screen.local/s081-17-s4855.webp" width="1673" height="852" alt="课堂板书 80:55：左边新添的两行红字从 1000 和 2100 起笔。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4855" title="从 80:55 打开原片（新标签页，原站可能有声音）" aria-label="从 80:55 打开原片（新标签页，原站可能有声音）"><time>80:55</time></a></div></header>
<div>
<h4 id="s4855-title">问题回到 VMA：中间的空洞怎么办？</h4>
<p>左边新添的两行红字从 1000 和 2100 起笔。第一段到 2000，下一段不紧接在它后面，不能用同一个连续 VMA 把中间的空洞也算进去。</p>
</div>
</div>
</div>
</section>

> 编者注：这些数字是解释连续区间的口头示例，不是合法页对齐映射的实参；“连续”说的是虚拟地址范围，不要求背后的物理页连续，也不要求每页已经驻留。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/YNQghIvk0jc?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–83:15　VMA 的简化模型与 GC 何时结束

教师继续解释，在不重叠的简单映射情形中，可以先把一次 `mmap` 理解成建立一个 VMA，这有助于理解实验。学生确认理解后，另一位同学回到 GC：collector 什么时候停止，什么时候重新开始？

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>展开课表板书第 5 页完整手稿</summary><figure class="diagram" id="p05-original" title="课表板书 p.5 · 把课尾红字放回前面的地址空间模型"><img src="assets/slides.local/s081-17-p05.webp" width="1800" height="1013" alt="课表板书 p.5：红色例子是答疑时加的。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">课表板书 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">把课尾红字放回前面的地址空间模型</h4>
<p>红色例子是答疑时加的。图中“连续”修饰的是虚拟区间；权限相同、后备对象相同则是另两项条件。这里用一次映射对应一段来建立直觉，实际内核还可能拆分或合并区域。</p>
</div>
</div>
</div>
</section>

教师回答，并发版本可以在应用运行期间持续做收集工作；当没有未扫描对象时，本轮就结束。学生进一步追问：难道要把 from-space 里的所有对象都看一遍，才能知道搬完了？

解释仍然是从根追踪对象图：扫描会发现新的目标并把它们复制过来；当后续引用都指向已经复制的对象时，就不再增加新的待扫描对象。把已经积累的扫描工作完成，未扫描集合变空，才算结束。

> 编者注：字幕后一句把这个条件简称为“未扫描区不再增长就结束”。严格条件是**没有未扫描对象**；暂时不增长但还存在积压时，仍需把积压扫描完。也不必为每个不可达旧对象单独做一次访问。

学生最后用“旧指针会失效”确认理解，教师简短肯定后道别。这是对对象迁移后旧引用不可继续使用的概念确认，不能据此推断当前玩具代码一定在每次复制后立即 `munmap` 旧对象；官方快照的处理有自己的具体实现。

82:56 之后主要是告别、感谢和收尾停顿。83:12 起的自动字幕末句不清，无法可靠恢复原意，本页不补造其内容。

## 来源、许可与核对范围

- **V17**：Frans Kaashoek 主讲，David Morejon 频道发布，*6.S081 Lecture 17: Virtual Memory for Applications*，上传日期 2020-11-04，视频 ID `YNQghIvk0jc`，时长 4995 秒。来源入口记录在本讲元数据与 `sources/manifest.json`。录像按授权仅用于个人非商业学习；本页为按时间顺序的自主中文译述，不是字幕逐字译本。
- 已完整读取 2203 条英文自动字幕；无人工字幕可用。字幕最早始于 0.080 秒，原始最后结束时间 4996.960 秒，比视频元数据超出 1.960 秒；正文时间封顶 83:15。录像开始时实验讨论已在进行，最后一句 ASR 不清。未做全片听音核对。
- **O17 / B17**：MIT 课程团队的 [课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.txt)与 [14 页板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-uservm.pdf)，全文/全页已读，用于术语与图意核对。官网内容标有 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)；该许可不推及视频和论文。
- **C17S / C17B**：官方 [sqrts.c](https://pdos.csail.mit.edu/6.S081/2020/lec/sqrts.c)（116 行）与 [baker.c](https://pdos.csail.mit.edu/6.S081/2020/lec/baker.c)（403 行）。课表旧链接 `sqrt.c` 返回 404，按课堂文件名使用同年课程目录下的复数形式。两份抓取快照 Last-Modified 均为 2025 年，不能保证与录课工作树一致；没有把源码中的打印语句当成已观察到的运行结果。
- **运行与走读**：`./sqrts` 的输出取自课堂终端，源码快照没有给出 `MAX_SQRTS` 的定义，不据此猜表长。`baker.c` 是讲者标明的玩具实现，只展示源码，不能把源码中的 `printf` 当作运行画面。
- 论文机制、评测和其他应用见[课程资料](#/c/mit-6.s081-2020/lec/lec17?v=materials)；提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec17?v=notes)。

- **画面与定位**：MIT 6.S081 Fall 2020，[第 17 讲实录](https://youtu.be/YNQghIvk0jc)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。课表 PDF 页码按文件物理页计，按内容就近对照，不将存档页当作带时间戳的实拍。
