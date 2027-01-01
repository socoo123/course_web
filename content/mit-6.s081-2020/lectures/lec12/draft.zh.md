---
source: MIT 6.S081 Fall 2020 LEC 12 所链视频；英文自动字幕、课堂实拍及当年 cow 起始分支对照
video: "6.S081 Fall 2020 Lecture 12: Q&A #2 (COW lab) · 87:26"
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 29 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 12 讲 · 实验问答（二）：边做 COW，边追查错误

同一条 `read` 失败，究竟是拷数据时出了错，还是它根本没走到读文件那一步？这堂答疑跟着 Robert Morris 一次次改掉几行、运行、推翻猜测。先认清终端里是哪一轮实验，再读它旁边的源码。

> **三份代码不要混读。** 2020 年的实验从 `xv6-labs-2020` 的全新 `cow` 分支开始，不接着改 `lazy` 的解答。下文用该分支的 `f7e8bfc` 核对起点；`e23d53f` 是另存的教材参考快照。投屏是讲者不断修改的工作副本，末尾还另取了一份做反例。画面中的中间代码、临时输出和课堂通过记录都不代表起始树自带这些改动。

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

## 先跑原版，找出 fork 为什么失败

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　从复制成本说起：今天现场做 COW 实验

Robert 先确认大家能否听见，然后说明今天的安排：给同学们一个集中询问 xv6 和近期实验的机会。为了让问题有具体落点，他会从头做写时复制 fork（copy-on-write fork，COW）实验，能做到哪一步就做到哪一步。大家可以随时问：自己的实现为什么和他的不同，xv6 为什么这样设计，或者某个 bug 为什么会以眼前这种方式出现。

COW 要避免的是那些最终根本没有被修改的页所带来的复制成本。Robert 在自己的实现中加过少量统计代码，测量运行 `usertests` 时内存复制函数总共复制了多少字节，结果比原实现少了约 90%。他随即限定这个数字：`usertests` 是一个特殊的测试程序，这不是所有程序都会得到的比例。他猜测很大一部分收益来自指令页——这些页在程序执行期间通常不会被改写，没有必要为每次 fork 都复制一份。

收益不只在复制字节数。多个进程共用尚未修改的页，可以降低内存使用峰值；fork 自身也能更早返回。不过，延后工作并不保证总工作量更少：如果程序后来把所有共享页都写了一遍，最终仍要做原来的复制，还额外付出了每次缺页异常的成本。实践中 COW 通常值得采用，但应记住这个代价交换。

实现上有两个特别值得注意的问题。第一，共享物理页不能在某一个进程不用它时就立即释放，必须等最后一个使用者也放弃它，这要求额外的记账。第二，`copyout` 向用户内存写数据时，是软件查找用户页表后再通过内核地址访问物理页，不会按用户映射触发通常的写缺页；因此那里也得实现与 COW 缺页相当的处理。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　小步实现、看失败再决定下一步

开始写代码之前，Robert 先介绍自己的做实验方式。即使年年教这门课，他也不会记住每个实验的全部实现细节，实验本身还会变化。他通常只选下一个小目标，写五到十行左右，马上运行、排错，然后才继续下一步，而不是先把整个解答写完，再一次性测试。

这样做的原因不是完全不做设计，而是实际运行经常会暴露设计时没有想到的事情。如果直到全部写完才发现自己没有真正理解问题，前面的很多工作可能都白做了。眼前的 panic、崩溃或测试失败，常常就是下一步要解决什么的线索。今天他还会重现几处自己上次做实验时真的犯过的错误，让大家一起练习定位。

他从一份新的 COW 实验代码开始，启动系统，运行 `cowtest`，开玩笑说也许足够幸运，什么都不用写就能通过。结果当然是失败。接下来不是马上猜该加什么代码，而是打开失败测试，看看它到底做了什么。Robert 提醒，有些测试只是把很多操作混合起来尝试触发问题，不一定容易看懂；但这次的 `simple` 测试很直接。

这时学生打断：**是不是忘记共享屏幕了？我们什么也看不见。** Robert 道歉并打开共享，确认大家能看到后才继续。因此此前关于启动与初次失败的操作，不能当作观众已经看到的屏幕演示。

<section class="lecture-slide rag-ppt" id="s0359" aria-labelledby="s0359-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0359-original" title="运行现场 05:59 · 共享画面里已经留下了失败记录"><img src="assets/screen.local/s081-12-s0359.webp" width="341" height="122" alt="运行现场 05:59：在 init: starting sh 下面，$ cowtest 只走到 simple: fork() failed。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=359" title="从 05:59 打开原片（新标签页，原站可能有声音）" aria-label="从 05:59 打开原片（新标签页，原站可能有声音）"><time>05:59</time></a></div></header>
<div>
<h4 id="s0359-title">共享画面里已经留下了失败记录</h4>
<p>在 <code>init: starting sh</code> 下面，<code>$ cowtest</code> 只走到 <code>simple: fork() failed</code>。再往下是 <code>QEMU: Terminated</code> 和宿主机提示符。大家刚看到的是这次运行留下的文字，不是此前键入命令的过程。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　simple 为什么失败：先让两个页表指向同一批页

共享屏幕恢复后，Robert 把这件事称作今天的“第一个 bug”，重新指给大家看：`cowtest` 的 `simple` 失败了。右侧测试的注释说明，它先申请超过 xv6 可用物理内存一半的空间，然后调用 fork。原版 fork 会真的复制父进程的所有用户页；既然父进程已经用了超过一半，再为子进程分配同样多的内存就不可能成功。

<section class="lecture-slide rag-ppt" id="s0405" aria-labelledby="s0405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0405-original" title="测试源码 06:45 · 申请的空间到底有多大？"><img src="assets/screen.local/s081-12-s0405.webp" width="403" height="354" alt="测试源码 06:45：先看 phys_size：总量用物理地址上界减去内核起址来估算，sz 取其中约三分之二。" /></figure>
<div><span>测试源码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=405" title="从 06:45 打开原片（新标签页，原站可能有声音）" aria-label="从 06:45 打开原片（新标签页，原站可能有声音）"><time>06:45</time></a></div></header>
<div>
<h4 id="s0405-title">申请的空间到底有多大？</h4>
<p>先看 <code>phys_size</code>：总量用物理地址上界减去内核起址来估算，<code>sz</code> 取其中约三分之二。再看 <code>q += 4096</code> 的循环，父进程逐页写入自己的 PID，之后才 <code>fork</code>。失败的不是前面的 <code>sbrk</code>。</p>
</div>
</div>
</div>
</section>

COW 的第一步就是改变这个行为：为子进程建立自己的页表，但让叶子映射指向父进程已经使用的物理页。不是把父子的页表对象也合成同一个，而是让两份页表先表达相同的虚拟地址到物理页关系。

<section class="lecture-slide rag-ppt" id="s0462" aria-labelledby="s0462-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0462-original" title="源码走读 07:42 · 原来的子进程映射指向 mem"><img src="assets/screen.local/s081-12-s0462.webp" width="445" height="345" alt="源码走读 07:42：从 PTE2PA 往下读，pa 是原页，kalloc 另取一页 mem，memmove 把一整页搬过去。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=462" title="从 07:42 打开原片（新标签页，原站可能有声音）" aria-label="从 07:42 打开原片（新标签页，原站可能有声音）"><time>07:42</time></a></div></header>
<div>
<h4 id="s0462-title">原来的子进程映射指向 mem</h4>
<p>从 <code>PTE2PA</code> 往下读，<code>pa</code> 是原页，<code>kalloc</code> 另取一页 <code>mem</code>，<code>memmove</code> 把一整页搬过去。交给 <code>mappages</code> 的是后者。父进程刚占去大半内存，这个循环就很难走到头。</p>
</div>
</div>
</div>
</section>

他进入 `kernel/vm.c` 的 `uvmcopy`，找到原来为每一页调用 `kalloc`、复制内容、再映射新页的位置。现场先注释掉分配和复制的几行，把 `mappages` 的物理地址参数改成从父页表取出的 `pa`。既然这里已经没有新分配的 `mem`，失败分支中释放这个 `mem` 的代码也一并去掉。此时的修改只是让子进程映射父进程的物理页，尚未完成写保护和释放规则。

<section class="lecture-slide rag-ppt" id="s0514" aria-labelledby="s0514-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0514-original" title="现场改码 08:34 · 映射已经改用 pa，声明还没清理"><img src="assets/screen.local/s081-12-s0514.webp" width="432" height="314" alt="现场改码 08:34：原来的分配和复制三行前面出现了 //。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=514" title="从 08:34 打开原片（新标签页，原站可能有声音）" aria-label="从 08:34 打开原片（新标签页，原站可能有声音）"><time>08:34</time></a></div></header>
<div>
<h4 id="s0514-title">映射已经改用 pa，声明还没清理</h4>
<p>原来的分配和复制三行前面出现了 <code>//</code>。下方 <code>mappages</code> 用的是 <code>(uint64)pa</code>，抬头看声明，<code>pa</code> 本来就是 <code>uint64</code>。原先用来接收新页地址的 <code>mem</code> 还留在上方。</p>
</div>
</div>
</div>
</section>

**学生问：**`pa` 不是已经是 `uint64` 了吗？再强制转换一次会不会有问题？Robert 回答，这类同宽、同类型的转换不会改变地址的位；转换有时只是为了满足编译器的类型检查。他回头查看声明，确认学生说得对，去掉了多余的转换。至于已经不需要的 `mem`，下一轮编译会立刻提醒他。这里讨论的是当前代码中的地址表示，不是在主张所有 C 类型转换都没有运行时效果。

## 谁先触发异常，谁还没来得及 exec

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　PID 3 先报非法指令，预期的写缺页呢？

> **编者读屏：** 重新编译先卡在一个未使用的变量上。Robert 移除了 `mem` 的声明，才又启动内核。

<section class="lecture-slide rag-ppt" id="s0550" aria-labelledby="s0550-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0550-original" title="编译诊断 09:10 · 先停在编译器，不是停在缺页处理器"><img src="assets/screen.local/s081-12-s0550.webp" width="471" height="138" alt="编译诊断 09:10：报错指向 vm.c:314 的 char *mem，理由是变量没有使用。" /></figure>
<div><span>编译诊断</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=550" title="从 09:10 打开原片（新标签页，原站可能有声音）" aria-label="从 09:10 打开原片（新标签页，原站可能有声音）"><time>09:10</time></a></div></header>
<div>
<h4 id="s0550-title">先停在编译器，不是停在缺页处理器</h4>
<p>报错指向 <code>vm.c:314</code> 的 <code>char *mem</code>，理由是变量没有使用。这里启用了 <code>-Werror</code>，所以这一轮根本没有启动新内核；与刚才讨论的地址转换无关。</p>
</div>
</div>
</div>
</section>

Robert 再次运行测试，马上确认“肯定还没完成”。屏幕打印 `usertrap` 异常，`scause` 是 2。他问大家记不记得这个编号，随后说明它表示非法指令。学生猜测，是否装着指令的那部分内存被覆盖了？Robert 认为这是合理方向：用户程序正在执行的指令似乎受到了破坏。

<section class="lecture-slide rag-ppt" id="s0585" aria-labelledby="s0585-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0585-original" title="运行现场 09:45 · 先按 PID 分组，再读异常号"><img src="assets/screen.local/s081-12-s0585.webp" width="424" height="177" alt="运行现场 09:45：紧接 simple: 的第一条是 PID 3 的 scause=2，sepc=0x1004。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=585" title="从 09:45 打开原片（新标签页，原站可能有声音）" aria-label="从 09:45 打开原片（新标签页，原站可能有声音）"><time>09:45</time></a></div></header>
<div>
<h4 id="s0585-title">先按 PID 分组，再读异常号</h4>
<p>紧接 <code>simple:</code> 的第一条是 PID 3 的 <code>scause=2</code>，<code>sepc=0x1004</code>。下面确有一个 <code>f</code>，但它属于 PID 2，<code>stval=0x4000</code>；再下一条 <code>c</code> 属于 PID 1。不能拿第二条替第一条证明 COW 正在生效。</p>
</div>
</div>
</div>
</section>

但先把这个现象和另一个更基础的问题分开：实现 COW 时，他们本来就预期会出现异常，不过预期的是**写入只读页引起的 store page fault**，以便在异常处理里复制页面。为什么 PID 3 首先撞上的不是这种写缺页？有人提到页表标志。Robert 暂时把非法指令的完整原因放到一边，继续追问：RISC-V 在什么条件下才会因为一次 store 产生页错误？

学生指出，对于眼前这个原本有效、可供用户写入的映射，要靠写保护拦下 store，就得先去掉写权限；现在却还能照常写。Robert 承认自己忘记清除写位——这是他上次做实验时也犯过的错误。`flags` 仍直接来自父进程原来的 PTE，父进程的页可写，复制到子进程的映射也就同样可写。

因此当前实现并不是“共享到第一次写才分裂”，而是“父子直接读写同一页”。即使暂时没有崩溃，它也已经破坏了 fork 后彼此修改内存应当独立的语义。下一步必须让写操作真的受到页表权限约束，不能只把物理地址改成共享。

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　写保护必须同时作用于父子

Robert 请学生给出清除写权限的表达式。学生提出把 `flags` 与 `PTE_W` 的按位取反相与，也就是 `flags &= ~PTE_W`。他解释这里需要波浪号 `~`：目标是清除这一位，保留其余权限和状态位，而不是把整个 flags 变成别的值。

<section class="lecture-slide rag-ppt" id="s0760" aria-labelledby="s0760-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0760-original" title="现场改码 12:40 · 改过的是 flags，不是它的来源"><img src="assets/screen.local/s081-12-s0760.webp" width="425" height="233" alt="现场改码 12:40：沿 flags = PTE_FLAGS(*pte) 读到下面的 flags &amp;= ~PTE_W。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=760" title="从 12:40 打开原片（新标签页，原站可能有声音）" aria-label="从 12:40 打开原片（新标签页，原站可能有声音）"><time>12:40</time></a></div></header>
<div>
<h4 id="s0760-title">改过的是 flags，不是它的来源</h4>
<p>沿 <code>flags = PTE_FLAGS(*pte)</code> 读到下面的 <code>flags &amp;= ~PTE_W</code>。局部副本变了，后面的 <code>mappages(new, …)</code> 会用它；父表里的 <code>*pte</code> 还没被回写。</p>
</div>
</div>
</div>
</section>

接着问：只改这个局部 `flags`，清掉的是父进程的写权限，还是子进程的？学生回答，只影响稍后建立的子进程映射。那父进程要不要也清掉？答案是要。若父进程还可以直接修改共享页，子进程就会看到这些修改，仍然不符合两个独立内存副本的语义。COW 必须对称地约束父子两边，不能把父进程当成永远不会写的特殊角色。

父 PTE 的指针已经保存在 `pte` 中，因此也可以对 `*pte` 清除 `PTE_W`。另一个学生提出更简洁的顺序：先修改父 PTE，再用 `PTE_FLAGS(*pte)` 提取标志，这样得到的就是已经清掉写位的版本，不必分别改两次。Robert 采纳了这个建议。

> **编者读屏：** 先是父子各清一次写位；第一轮结果已经显示出来时，同学才建议调换顺序。采纳建议后讲者又试了一遍。

<section class="lecture-slide rag-ppt" id="s0896" aria-labelledby="s0896-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0896-original" title="源码与终端 14:56 · 清掉父页表的写位，再取 flags"><img src="assets/screen.local/s081-12-s0896.webp" width="855" height="168" alt="源码与终端 14:56：右边先改 *pte，下一行才取 flags。" /></figure>
<div><span>源码与终端</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=896" title="从 14:56 打开原片（新标签页，原站可能有声音）" aria-label="从 14:56 打开原片（新标签页，原站可能有声音）"><time>14:56</time></a></div></header>
<div>
<h4 id="s0896-title">清掉父页表的写位，再取 flags</h4>
<p>右边先改 <code>*pte</code>，下一行才取 <code>flags</code>。左边这次还没打印 <code>simple:</code>，PID 3 就先报 <code>f</code>，而 <code>2</code> 变成 PID 2 的异常。比较两轮时既要看异常号，也要看是哪个进程先到这里。</p>
</div>
</div>
</div>
</section>

这回 PID 3 终于先报了预期的写缺页。课堂此时没有把出现 fault 本身当作实现退步：对共享页的写入本来就应该先被拦下来。现在需要做的是确认它确实来自所预想的 store，然后为这个虚拟地址建立可写的私有副本，让进程继续执行。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　用 sepc 查汇编：PID 3 还没来得及 exec

异常编号显示为十六进制 `f`，即 store page fault。Robert 不满足于“编号看上去对了”，还要验证发生异常的指令。他看到 PID 3，想到 PID 1 是 init、PID 2 是打印提示符的 shell，于是先猜 PID 3 已经是 `cowtest`。他打开 `cowtest.asm`，查 `sepc` 所示的地址 `0x9da`。

可是查到的指令是 `auipc`，它并不向内存写入，和 store page fault 对不上。这不是应该忽略的小矛盾，而是在提示：查找所用的程序映像可能错了。Robert 解释，异常实际上发生在 shell fork 出子进程之后、子进程 exec `cowtest` 之前，所以应当查 `sh.asm`。

<section class="lecture-slide rag-ppt" id="s0980" aria-labelledby="s0980-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0980-original" title="反汇编核对 16:20 · 第一份反汇编在 9da 处没有 store"><img src="assets/screen.local/s081-12-s0980.webp" width="482" height="197" alt="反汇编核对 16:20：左列找 9da，右边对应 auipc ra,0x0，下一条 jalr 则通向 putc。" /></figure>
<div><span>反汇编核对</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=980" title="从 16:20 打开原片（新标签页，原站可能有声音）" aria-label="从 16:20 打开原片（新标签页，原站可能有声音）"><time>16:20</time></a></div></header>
<div>
<h4 id="s0980-title">第一份反汇编在 9da 处没有 store</h4>
<p>左列找 <code>9da</code>，右边对应 <code>auipc ra,0x0</code>，下一条 <code>jalr</code> 则通向 <code>putc</code>。这是先查的 <code>cowtest.asm</code>，光有相同的数值地址，并不能让这里的指令解释这次写缺页。</p>
</div>
</div>
</div>
</section>

切换到 shell 的反汇编后，同一个地址 `0x9da` 是 `parsecmd` 开头的 `sd ra,40(sp)`。函数序言要把返回地址等寄存器保存到栈上；而栈页刚刚被 fork 改成共享只读，因此第一次保存就触发写缺页。这和 COW 的设计完全吻合。大多数函数在 fork 返回后很快就会写栈，所以不奇怪会先在这里遇到异常。

<section class="lecture-slide rag-ppt" id="s1030" aria-labelledby="s1030-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1030-original" title="源码与终端 17:10 · 换成 shell，同一个 9da 就能解释了"><img src="assets/screen.local/s081-12-s1030.webp" width="1018" height="223" alt="源码与终端 17:10：左边只取 PID 3 这组：sepc=0x9da 是指令地址，stval=0x3f98 是要写的地址。" /></figure>
<div><span>源码与终端</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1030" title="从 17:10 打开原片（新标签页，原站可能有声音）" aria-label="从 17:10 打开原片（新标签页，原站可能有声音）"><time>17:10</time></a></div></header>
<div>
<h4 id="s1030-title">换成 shell，同一个 9da 就能解释了</h4>
<p>左边只取 PID 3 这组：<code>sepc=0x9da</code> 是指令地址，<code>stval=0x3f98</code> 是要写的地址。右边 <code>sh.asm</code> 的 <code>parsecmd</code> 先让 <code>sp</code> 减 48，接着在 <code>9da</code> 用 <code>sd ra,40(sp)</code> 保存返回地址。两处地址各有用处，不能对调。</p>
</div>
</div>
</div>
</section>

**学生追问：** 你是怎么判断应该查 shell 的？Robert 回答，起点就是 `cowtest.asm` 的那条指令不可能产生所观察到的 store fault，于是必须重新考虑进程当时实际在运行什么。

## 从写缺页追到用户地址的边界

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　这是预期缺页，不是 shell 的数据错了

学生继续确认 PID 的含义：PID 3 到底是不是 shell？Robert 把过程拆开：PID 2 是原来的 shell；它 fork 出 PID 3 后，PID 3 起初仍运行 shell 的一份副本。只有成功调用 exec 后，PID 3 才开始执行 `cowtest`。现在它在写自己的栈时就已经缺页，根本没走到 exec。

另一个追问是：这是否表示 PID 2 的数据有问题，导致 PID 3 继承了错误内容？Robert 澄清，眼前 PID 3 的这次写缺页不是那种 bug。刚才的代码有意把父子页都写保护了，因此任意一方从用户态执行 store 都可能触发缺页。这里是在检查机制是否按预期起作用，而不是已经发现 shell 的数据错误。学生确认：这就是我们想得到的那种 fault。

接下来进入 `kernel/trap.c` 的 `usertrap`，在不同异常类型的分支中加入对写缺页的处理。课堂口头一度把函数名说混，随后更正为 `usertrap`。这里只关心写入；读取共享页时，原数据已经在那里，不需要复制。

<section class="lecture-slide rag-ppt" id="s1218" aria-labelledby="s1218-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1218-original" title="源码走读 20:18 · 哪些情况会落到 unexpected scause？"><img src="assets/screen.local/s081-12-s1218.webp" width="523" height="303" alt="源码走读 20:18：从 syscall() 往下看，设备中断由 devintr() 辨认；再往下就是刚才看到的两行异常输出和 p-&gt;killed = 1。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1218" title="从 20:18 打开原片（新标签页，原站可能有声音）" aria-label="从 20:18 打开原片（新标签页，原站可能有声音）"><time>20:18</time></a></div></header>
<div>
<h4 id="s1218-title">哪些情况会落到 unexpected scause？</h4>
<p>从 <code>syscall()</code> 往下看，设备中断由 <code>devintr()</code> 辨认；再往下就是刚才看到的两行异常输出和 <code>p-&gt;killed = 1</code>。如果不增加分支，正常触发的 COW 写缺页也会落到这里。</p>
</div>
</div>
</div>
</section>

Robert 预先说明，复制与修改映射的代码会从两个地方使用，所以不把它全塞在 `usertrap` 的分支里，而是封装成一个叫 `cowfault` 的函数。一个入口是当前的写缺页，另一个就是稍后要修的 `copyout`。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　cowfault 的接口，以及为什么缺页失败会杀进程

`cowfault` 需要两个信息：要修改的页表，以及发生异常的虚拟地址。`usertrap` 可把当前进程页表和 `stval` 提供的地址传进去。函数约定成功返回 0，失败返回 -1；失败原因可能是地址非法，也可能是 `kalloc` 已经没有内存。当前这条缺页处理路径里，无论哪种失败，都把进程标记为需要终止。

<section class="lecture-slide rag-ppt" id="s1288" aria-labelledby="s1288-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1288-original" title="现场改码 21:28 · 先把写缺页单列在设备分支前"><img src="assets/screen.local/s081-12-s1288.webp" width="505" height="237" alt="现场改码 21:28：0xf 分支传入 p-&gt;pagetable 和 r_stval()。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1288" title="从 21:28 打开原片（新标签页，原站可能有声音）" aria-label="从 21:28 打开原片（新标签页，原站可能有声音）"><time>21:28</time></a></div></header>
<div>
<h4 id="s1288-title">先把写缺页单列在设备分支前</h4>
<p><code>0xf</code> 分支传入 <code>p-&gt;pagetable</code> 和 <code>r_stval()</code>。再往下才轮到 <code>devintr()</code>。这正是学生随后问到的排列次序；<code>cowfault</code> 这个名字来自讲者的工作副本。</p>
</div>
</div>
</div>
</section>

成功意味着函数已经把那个虚拟地址改成可以继续写入的私有映射。这样从 trap 返回后，用户代码就能完成原来那次写操作。处理重点在修好映射，而不是把写操作简单跳过去。

**学生问：** 把这段判断放在 `devintr` 分支前后，有特别原因吗？Robert 没有仅凭印象回答，而是检查 `devintr` 的实现：关键在于它会不会把缺页误认成设备中断。既然它检查 `scause`，遇到 `0xf` 会返回 0，那么把缺页处理放在不会被前面分支吞掉的位置即可；实际代码需要确认这一点。

<section class="lecture-slide rag-ppt" id="s1338" aria-labelledby="s1338-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1338-original" title="源码走读 22:18 · devintr 判断的是中断，不是所有 trap"><img src="assets/screen.local/s081-12-s1338.webp" width="509" height="228" alt="源码走读 22:18：注释里列出三种返回值。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1338" title="从 22:18 打开原片（新标签页，原站可能有声音）" aria-label="从 22:18 打开原片（新标签页，原站可能有声音）"><time>22:18</time></a></div></header>
<div>
<h4 id="s1338-title">devintr 判断的是中断，不是所有 trap</h4>
<p>注释里列出三种返回值。下面先读 <code>scause</code>，外部中断还要求最高位被置位；同步异常 <code>0xf</code> 不满足这个条件。要决定分支能否交换，得查它会不会误接手本该继续分派的异常。</p>
</div>
</div>
</div>
</section>

随后他指出 COW 的一个接口代价。普通内存分配若通过系统调用进行，内核可以返回 -1，让程序决定如何处理失败；但这次分配是由一条普通 store 隐式触发的，没有现成的系统调用返回位置可以报告“内存不够”。更复杂的系统可以建立类似 alarm 实验的用户回调机制，通知程序缺页无法修复，不过今天不实现这些机制，直接终止进程更简单。

<section class="lecture-slide rag-ppt" id="s1390" aria-labelledby="s1390-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1390-original" title="现场改码 23:10 · 顺序换过了，失败仍交给退出路径"><img src="assets/screen.local/s081-12-s1390.webp" width="525" height="351" alt="现场改码 23:10：此时 devintr() 已经在 0xf 判断上方。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1390" title="从 23:10 打开原片（新标签页，原站可能有声音）" aria-label="从 23:10 打开原片（新标签页，原站可能有声音）"><time>23:10</time></a></div></header>
<div>
<h4 id="s1390-title">顺序换过了，失败仍交给退出路径</h4>
<p>此时 <code>devintr()</code> 已经在 <code>0xf</code> 判断上方。<code>cowfault</code> 报错的分支只设置 <code>killed</code>，下方再统一检查并 <code>exit(-1)</code>。只有系统调用那一支才把保存的 PC 加 4；写缺页修好后得重试原指令。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　用户给出的地址不能直接信任

开始写 `cowfault` 时，Robert 先问：如果用户故意写一个离谱的地址怎么办？它可能超出进程地址空间，也可能指向 trapframe、trampoline 或栈的 guard page。不能因为一次写操作产生了 fault，就把它自动变成一块允许用户写入的内存。

学生首先提到最大虚拟地址。Robert 说这确实相关，但只有上界并不够：进程自己的地址范围通常更小，而且 guard page 这类内部区域也不能放行。他先采用 `walk(pagetable, va, 0)` 查找 PTE；这里不分配缺失的页表层级。如果查不到表项，就返回失败。

不过“找到了 PTE”也不等于“用户可以写这个页”。在当前简化布局下，trampoline、trapframe 和用户栈保护页都没有 `PTE_U`。所以他再检查 `PTE_U` 与 `PTE_V`，任意一个没有设置都拒绝此次处理。这使得一大类非法地址能作为进程错误处理，而不是被转成可写映射。

<section class="lecture-slide rag-ppt" id="s1610" aria-labelledby="s1610-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1610-original" title="现场改码 26:50 · 能找到表项，和用户能用这页，是两件事"><img src="assets/screen.local/s081-12-s1610.webp" width="417" height="158" alt="现场改码 26:50：第一层判断看 walk 有没有返回指针，第二层才读 PTE_U 与 PTE_V。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1610" title="从 26:50 打开原片（新标签页，原站可能有声音）" aria-label="从 26:50 打开原片（新标签页，原站可能有声音）"><time>26:50</time></a></div></header>
<div>
<h4 id="s1610-title">能找到表项，和用户能用这页，是两件事</h4>
<p>第一层判断看 <code>walk</code> 有没有返回指针，第二层才读 <code>PTE_U</code> 与 <code>PTE_V</code>。把视线移回函数第一行：眼下的 <code>va</code> 还没经过任何范围检查就传进去了。</p>
</div>
</div>
</div>
</section>

此时他认为这些检查已经覆盖了要处理的非法地址，准备继续讨论从哪一页复制数据。但这还不是最终结论：接下来的学生问题会指出两条不同边界，一条关乎“有效用户页是不是一定能变成 COW 页”，另一条关乎 `walk` 本身可能在检查之前就 panic。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　两个学生问题：页的语义与 MAXVA

**学生问：** 只靠 `PTE_U` 判断是不是适合 COW 的页，长远看可靠吗？如果以后增加一种本来就只允许读的区域，难道每加一个功能都要回来改这里？Robert 同意。加入 lazy allocation、换出到磁盘的页或文件映射后，就必须区分不同缺页的含义。成熟系统通常还维护描述虚拟地址空间及页面状态的软件数据结构，而不只看硬件页表；处理缺页时要结合那里的信息。今天的代码只针对当前实验的简化环境。

**另一个学生指出：** 如果 `va` 大于允许上界，`walk` 会不会直接 panic？Robert 打开 `walk`，确认这确实是问题，并承认此前的判断不完整。非法用户访问当然不该成功，但也不该借一次写操作把整个内核弄崩溃。

<section class="lecture-slide rag-ppt" id="s1786" aria-labelledby="s1786-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1786-original" title="源码走读 29:46 · 学生指出的是 walk 入口这两行"><img src="assets/screen.local/s081-12-s1786.webp" width="525" height="263" alt="源码走读 29:46：蓝色选区里的判断含等号，恰好等于 MAXVA 也会 panic。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1786" title="从 29:46 打开原片（新标签页，原站可能有声音）" aria-label="从 29:46 打开原片（新标签页，原站可能有声音）"><time>29:46</time></a></div></header>
<div>
<h4 id="s1786-title">学生指出的是 walk 入口这两行</h4>
<p>蓝色选区里的判断含等号，恰好等于 <code>MAXVA</code> 也会 <code>panic</code>。下面遍历各级页表的循环还没开始，上层自然也等不到一个空指针供它检查。</p>
</div>
</div>
</div>
</section>

同学建议参照 `walkaddr`：在调用 `walk` 之前就先做上界检查，越界直接返回失败。于是 `cowfault` 加入 `va >= MAXVA` 的前置判断。这里重要的不只是“要检查地址”，而是检查必须发生在具有更强输入前提的底层函数之前。

<section class="lecture-slide rag-ppt" id="s1799" aria-labelledby="s1799-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1799-original" title="现场改码 29:59 · 同一个越界输入，现在有机会返回错误"><img src="assets/screen.local/s081-12-s1799.webp" width="421" height="187" alt="现场改码 29:59：对照上一张，cowfault 先比较 va 和 MAXVA，不合要求就返回负值。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1799" title="从 29:59 打开原片（新标签页，原站可能有声音）" aria-label="从 29:59 打开原片（新标签页，原站可能有声音）"><time>29:59</time></a></div></header>
<div>
<h4 id="s1799-title">同一个越界输入，现在有机会返回错误</h4>
<p>对照上一张，<code>cowfault</code> 先比较 <code>va</code> 和 <code>MAXVA</code>，不合要求就返回负值。只有过了这道检查才进入 <code>walk</code>；后面的空指针检查没有被它取代。</p>
</div>
</div>
</div>
</section>

Robert 还说，自己原先的解答没有这一处检查却未被相应测试发现，令他有点不满。后面 `usertests` 的确会在另一个入口——修改后的 `copyout`——撞上同类问题。两个入口必须各自满足 `walk` 的约束，不能以为前面修过一次就覆盖了所有路径。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　分配副本，再替换发生异常的那个 PTE

Robert 请大家指出如何得到待复制的物理页。学生回答用 `PTE2PA`，因为查到的 PTE 里已经记录了原物理页号。新副本则由 `kalloc` 分配。他加上失败检查和一条输出：如果分配不到页，就打印 `cow kalloc failed` 并返回失败。这条消息稍后会帮助识别内存泄漏。

接着把原页 `pa1` 的整页内容复制到新页 `pa2`。这里不是只复制发生 store 的那个字节；为了保持 fork 的内存语义，未修改的其余字节也要保持原值。然后要让当前进程的同一虚拟页改指向 `pa2`，并允许写入。

学生给出两条路线：先解除原映射、再用已有函数建立新映射，或者直接更新 PTE。Robert 选择直接构造 PTE。课堂这一阶段在屏幕上使用 `PA2PTE(pa2)` 配合 `V/U/R/W/X` 标志，属于当时简化地址空间的写法。

<section class="lecture-slide rag-ppt" id="s1940" aria-labelledby="s1940-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1940-original" title="现场改码 32:20 · 分裂的是映射，复制的是整页"><img src="assets/screen.local/s081-12-s1940.webp" width="482" height="191" alt="现场改码 32:20：上方的 pa1 来自原表项，pa2 来自新分配；memmove 的目的地在前，长度是 4096。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1940" title="从 32:20 打开原片（新标签页，原站可能有声音）" aria-label="从 32:20 打开原片（新标签页，原站可能有声音）"><time>32:20</time></a></div></header>
<div>
<h4 id="s1940-title">分裂的是映射，复制的是整页</h4>
<p>上方的 <code>pa1</code> 来自原表项，<code>pa2</code> 来自新分配；<code>memmove</code> 的目的地在前，长度是 4096。下方临时把新页连同一组固定权限写回表项。这里还没有处理旧页的去留，更不能由此推断任意只读页都该加上写和执行权限。</p>
</div>
</div>
</div>
</section>

**学生问：** 自己几次实验都需要重映射，所以写了一个允许 remap 的映射函数，这是不是危险或不好的设计？Robert 认为可以。xv6 的辅助函数针对原来的使用方式设计，某些 panic 是用来抓“不符合原假设的调用”；当系统功能真的改变时，也可以合理地调整这些接口。前提是理解新旧语义，而不是见到 panic 就不加分析地删掉。

## 旧页还归谁：从非法指令追到共享页的持有者

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　别急着释放旧页；跨文件调用还要补声明

Robert 延续对 remap 的回答：原来的 xv6 很少需要这种替换映射操作，所以现有接口不支持它，不代表扩展后的系统也永远不许做。随后他问，当前进程已经拿到私有副本，那另一个仍映射原页的进程要不要马上修改？

学生提出什么也不做：如果另一个进程一直只读，就无需改变；如果它以后也写，就走自己的 COW 缺页路径。Robert 认可这种方法。主动找到所有其他映射并正确更新会复杂得多，保留它们原来的只读映射就能安全工作。

另一位学生提醒：那原来的物理页是不是应当释放？Robert 把要释放的对象区分清楚：新页 `pa2` 正在使用，当然不能释放；旧页 `pa1` 此时也可能仍被别的进程映射。如果直接调用旧版 `kfree(pa1)`，其他进程仍在读写或执行的内存就会被重新利用，结果很可能是崩溃。按小步实现的顺序，此刻先不做这次释放，等建立正确的共享记账后再回来。

<section class="lecture-slide rag-ppt" id="s2087" aria-labelledby="s2087-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2087-original" title="现场改码 34:47 · 光标停在那句暂时不能执行的释放上"><img src="assets/screen.local/s081-12-s2087.webp" width="463" height="142" alt="现场改码 34:47：kfree(pa1 是讲者顺着提问试写到一半的一行。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2087" title="从 34:47 打开原片（新标签页，原站可能有声音）" aria-label="从 34:47 打开原片（新标签页，原站可能有声音）"><time>34:47</time></a></div></header>
<div>
<h4 id="s2087-title">光标停在那句暂时不能执行的释放上</h4>
<p><code>kfree(pa1</code> 是讲者顺着提问试写到一半的一行。此时 <code>kfree</code> 还是原来的含义，释放旧页会伤到别的映射。讲者没把这一行留在本轮运行中；记住这个位置，稍后会再谈。</p>
</div>
</div>
</div>
</section>

他补上成功返回，并尝试编译。新的代码从 `trap.c` 调用了原来主要在 `vm.c` 内部使用的 `walk`，于是还需要在公共声明处暴露函数原型。这是修改调用边界带来的编译层面问题，不是 COW 机制本身的另一个缺页原因。处理完这一类问题，运行时又回到了最早看到的 `scause=2`。

<section class="lecture-slide rag-ppt" id="s2145" aria-labelledby="s2145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2145-original" title="编译诊断 35:45 · 新调用越过了文件边界"><img src="assets/screen.local/s081-12-s2145.webp" width="471" height="160" alt="编译诊断 35:45：诊断点落在 trap.c 里的 walk。" /></figure>
<div><span>编译诊断</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2145" title="从 35:45 打开原片（新标签页，原站可能有声音）" aria-label="从 35:45 打开原片（新标签页，原站可能有声音）"><time>35:45</time></a></div></header>
<div>
<h4 id="s2145-title">新调用越过了文件边界</h4>
<p>诊断点落在 <code>trap.c</code> 里的 <code>walk</code>。编译器先报没有函数声明，随后又报整数到指针的转换。先解决第一条，别把连带的类型诊断当成一次运行时地址损坏。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　非法指令背后：一个进程释放了另一个还在用的页

现在写缺页处理已经能复制页面，Robert 回到最开始留下的问题：为什么仍出现非法指令？他让大家按执行顺序推演，而不是只盯着报错那条指令。

<section class="lecture-slide rag-ppt" id="s2177" aria-labelledby="s2177-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2177-original" title="运行现场 36:17 · 重新出现的是 0x1004，不是 0x9da"><img src="assets/screen.local/s081-12-s2177.webp" width="445" height="130" alt="运行现场 36:17：simple: 再次出现，下面只有 PID 3 的 scause=2、sepc=0x1004 和 stval=0。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2177" title="从 36:17 打开原片（新标签页，原站可能有声音）" aria-label="从 36:17 打开原片（新标签页，原站可能有声音）"><time>36:17</time></a></div></header>
<div>
<h4 id="s2177-title">重新出现的是 0x1004，不是 0x9da</h4>
<p><code>simple:</code> 再次出现，下面只有 PID 3 的 <code>scause=2</code>、<code>sepc=0x1004</code> 和 <code>stval=0</code>。现在能越过写栈那一关，不代表共享页能一直活到最后一个使用者退出。</p>
</div>
</div>
</div>
</section>

输入 `cowtest` 后，shell fork；子进程最初继续执行 shell 的代码，可能写栈并由新的处理函数获得私有页；接着子进程 exec `cowtest`。exec 要放弃旧的用户映像。可此时那些没有被写过的旧页，还和父 shell 共享。若释放路径仍按“这个物理页只属于一个进程”的旧假设工作，就会释放父 shell 仍在使用的页，连指令页也不例外。

学生确认：也就是子进程在撤销自己的映射时，实际上把父 shell 仍在用的共享页也释放了。Robert 认可。随后这些物理页可能被重新分配、填入其他内容，父进程脚下的指令和数据突然改变，出现非法指令就不难理解。这里必须修的是物理页的生命周期，而不是为非法指令异常添加一个“继续运行”的分支。

> **编者校对：** 课堂口述把 exec 描述为先释放旧页、再装入新程序，用来解释共享页遭误释放的后果；2020 年 `cow` 起始树和教材参考快照中的 `exec.c` 都先构造新映像，切换 `p->pagetable` 后才调用 `proc_freepagetable` 释放旧页表。根本问题仍是旧共享页被过早释放，但不能把口述顺序当成 `exec.c` 的精确执行顺序。

**学生问：** 这一次打印的 `sepc` 应该去哪个汇编文件找？Robert 没有声称已经定位：上次能确认是 shell，这一次他并没有把精确位置追到底，可能涉及 shell 或 `cowtest`，需要进一步检查。

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　代码已经被踩坏时，静态反汇编也可能失去依据

Robert 进一步解释为什么这次光查 `.asm` 未必有帮助。若问题确实是指令所在的物理页被释放、重用，CPU 正在取到的字节就可能不再是可执行文件中原来的机器指令。静态反汇编只能说明原文件在那个地址原本有什么，不能证明当前内存仍然如此。要深入确认，可以用 GDB 查看那个虚拟地址实际指向的内存和指令。

**学生追问：** 被覆盖后的字节有没有可能恰好仍构成合法指令，于是不会产生非法指令异常，而是先执行一些随机指令再出别的错？Robert 明确回答可以。一旦底层内存被这种方式破坏，表现可能很不同；也可能先踩坏的是栈或数据，最后出错位置离起因很远。如果他没有事先做过这个实验，也不能预言一定会看到眼前的异常。

所以修复目标应当回到一个清楚的条件：只在确实没人再用某个物理页时才回收它。Robert 邀请学生提出判据。有人建议为每页维护一个变量，记录引用数，分配和释放时增减。

这个建议把问题从“当前是谁在退出”变成“还剩多少使用者”。fork 可以反复发生，不能只用“父/子两份”这种固定数量来判断。后面要明确每个计数对应哪一个物理页，以及哪些操作增加或消除一个引用。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　为物理页计数：fork 增，解除映射减

Robert 把引用计数的目标说得更精确：当没有任何应计入的页表引用再指向这个物理页时，才允许释放。如果一个程序 fork，子进程又 fork，可能出现三四个进程共同映射同一页。fork 会使计数增加；进程退出或 exec 放弃旧映像时会减少；COW 写缺页把一个映射移到新页时，也要从旧页的计数中扣掉一次。

因此需要逐个思考代码路径：哪里真正添加了一个引用，哪里只是暂时取得地址，哪里真正撤销了一个引用。只想到增加而没想到所有减少的位置，虽然避免了早释放，却会泄漏内存。

课堂选择在分配器里放一个 `refcount` 数组，每个物理页对应一个整数。xv6 使用预设的物理内存上界，故可以直接按 `PHYSTOP / 4096` 为数组确定范围，再以物理地址除以页大小作下标。Robert 提到，更一般的系统需要发现机器到底有多少 RAM，再动态安排这些记录。

<section class="lecture-slide rag-ppt" id="s2657" aria-labelledby="s2657-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2657-original" title="现场改码 44:17 · 计数的下标要和物理页对应"><img src="assets/screen.local/s081-12-s2657.webp" width="437" height="275" alt="现场改码 44:17：refcount 的长度暂写成 PHYSTOP / 4096；下面的 freerange 则从 end 才开始把内存交给分配器。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2657" title="从 44:17 打开原片（新标签页，原站可能有声音）" aria-label="从 44:17 打开原片（新标签页，原站可能有声音）"><time>44:17</time></a></div></header>
<div>
<h4 id="s2657-title">计数的下标要和物理页对应</h4>
<p><code>refcount</code> 的长度暂写成 <code>PHYSTOP / 4096</code>；下面的 <code>freerange</code> 则从 <code>end</code> 才开始把内存交给分配器。数组覆盖的地址跨度和真正能分配的 RAM 大小并不相等。</p>
</div>
</div>
</div>
</section>

**学生问：** 为什么写 4096，而不是页大小宏？Robert 开玩笑说，4096 他记得，宏的名字一时忘了，也愿意改成宏。若 xv6 要移植到各种页大小的机器，这种写法必须更谨慎；这里的实现本来就包含不少针对具体平台的假设。

> **编者校对：**`PHYSTOP` 是物理地址的上界，不等于 RAM 字节数。按 `pa / PGSIZE` 直接索引时，数组也包含低地址范围对应的空洞；这是简单但不紧凑的索引法。`cow` 起始树的 `kernel/memlayout.h` 里，`KERNBASE` 是 `0x80000000`，`PHYSTOP` 则在它的基础上再加 128 MiB。不能把这段口述推成“机器可用内存就是 PHYSTOP 字节”。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　页大小由谁决定？内核全局数组放在哪里？

有关页大小的问题继续了一会儿。页表翻译由硬件完成，硬件当然必须知道地址中哪些位是页内偏移，哪些位用来索引页表。RISC-V 的地址翻译模式规定了这些布局；当前 xv6 使用 4096 字节的基础页。这个数不是随便在 C 程序里换个宏就能任意改变的。

另一个学生转向 C 与装载过程：像 `refcount` 这样的全局变量到底存在哪里？它属于某个进程吗？Robert 先指出这是内核中的全局变量，然后从编译链接角度解释：编译器和链接器知道各全局对象的大小，为它们安排地址；内核被装入内存以后，执行代码就按这些地址访问它们。

<section class="lecture-slide rag-ppt" id="s2730" aria-labelledby="s2730-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2730-original" title="源码走读 45:30 · 页大小换成了宏，数组仍在函数外"><img src="assets/screen.local/s081-12-s2730.webp" width="420" height="236" alt="源码走读 45:30：看 kmem 的右花括号，refcount 紧跟其后，声明里现在用的是 PGSIZE。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2730" title="从 45:30 打开原片（新标签页，原站可能有声音）" aria-label="从 45:30 打开原片（新标签页，原站可能有声音）"><time>45:30</time></a></div></header>
<div>
<h4 id="s2730-title">页大小换成了宏，数组仍在函数外</h4>
<p>看 <code>kmem</code> 的右花括号，<code>refcount</code> 紧跟其后，声明里现在用的是 <code>PGSIZE</code>。再往下才是 <code>kinit</code>。这是这份内核映像的全局数据，并没有在每个进程中各放一份。</p>
</div>
</div>
</div>
</section>

他用“若干全局变量占若干字节、装载在某个地址附近”做口头示例，重点是变量名最终变成内存中的位置，而不是一个在运行时另外寻找的神秘对象。他没有在这里展开完整的 ELF 装载细节。

**学生尝试类比：** 这是否像磁盘上程序只有一份指令，所以全局变量也只有一份？Robert 没有直接接受这个类比，而是重新回到链接器如何为一个声明出来的变量选定地址。这里尤其要分清：正在讨论的是这一个内核映像里的数组，不是在宣布同一用户程序的所有进程天然共享全局变量。

## 分配器的新约定，启动时就要成立

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　kalloc 建立第一个引用，并用断言抓记账错误

Robert 用一个更具体的例子继续回答：声明一个全局变量 `x` 后，编译器和链接器决定它的地址；源程序里写 `refcount[0] = 1`，最终就是向对应地址存储数值 1。用户程序编译链接后访问全局变量，在这一层意义上也是相似过程。他也承认自己的现场解释未必已经完全解开学生的疑惑。

回到引用计数，刚从 `kalloc` 取得的物理页应该有一个引用，因为分配器已经把这页交给调用方，调用方拥有它。于是先根据返回地址除以页大小算页号，再把对应计数设成 1。

在赋值之前，Robert 特意加入一个一致性检查：既然这页刚从空闲链表取出来，它原来的引用计数应该是 0。如果不是，就 panic，而不要默默覆盖为 1。这样能尽早暴露“仍有人使用的页却被放进空闲链表”或计数维护不一致的问题。

<section class="lecture-slide rag-ppt" id="s3055" aria-labelledby="s3055-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3055-original" title="现场改码 50:55 · 空闲页重新交出去前，先查旧账"><img src="assets/screen.local/s081-12-s3055.webp" width="447" height="206" alt="现场改码 50:55：从 kmem.freelist 摘下来的页不应还有使用者。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3055" title="从 50:55 打开原片（新标签页，原站可能有声音）" aria-label="从 50:55 打开原片（新标签页，原站可能有声音）"><time>50:55</time></a></div></header>
<div>
<h4 id="s3055-title">空闲页重新交出去前，先查旧账</h4>
<p>从 <code>kmem.freelist</code> 摘下来的页不应还有使用者。因此给它记第一个引用之前先检查原值，异常就报 <code>kalloc ref</code>。这与链表本来就空、分配器找不到空闲页不同。</p>
</div>
</div>
</div>
</section>

他说自己知道引用计数很容易写错，所以会主动把这些预期变成检查。这里的断言不是为了捕捉用户正常的资源不足，而是用来指出内核自己的记账约定已经被破坏。下一步要配套修改释放端，否则只在分配时设 1 还不能解决共享页的回收。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　改变 kfree 的语义，而且必须先检查再填垃圾

Robert 列出减少引用的场景：退出、exec 放弃旧映像、COW 缺页改用副本。原版 xv6 假定一个页只有一个所有者，所以不少这些地方本来就在调用 `kfree`。一个简便办法是改变 `kfree` 的语义：它现在先减少一次引用，只有减到 0 时才真的把页放回空闲链表。这样原有调用点大多会自动获得新的共享回收行为。

不过修改的位置很重要。旧 `kfree` 会先用垃圾值填满待释放页，便于发现悬空引用。如果共享页的计数还大于 0，就绝不能先做这一步再决定不释放；那已经把其他进程使用的内容破坏了。因此引用计数判断必须放在填充垃圾之前。

<section class="lecture-slide rag-ppt" id="s3140" aria-labelledby="s3140-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3140-original" title="源码走读 52:20 · 空闲链表还没上锁，旧内容就已经被覆盖"><img src="assets/screen.local/s081-12-s3140.webp" width="524" height="297" alt="源码走读 52:20：旧 kfree 先 memset(pa, 1, PGSIZE)，然后才取得链表锁。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3140" title="从 52:20 打开原片（新标签页，原站可能有声音）" aria-label="从 52:20 打开原片（新标签页，原站可能有声音）"><time>52:20</time></a></div></header>
<div>
<h4 id="s3140-title">空闲链表还没上锁，旧内容就已经被覆盖</h4>
<p>旧 <code>kfree</code> 先 <code>memset(pa, 1, PGSIZE)</code>，然后才取得链表锁。对共享页来说，哪怕最后不把页挂回空闲链表，执行过这次填充也已经晚了。</p>
</div>
</div>
</div>
</section>

这还涉及锁。原来的空闲链表临界区位于填充之后，不能直接把新增计数逻辑塞到那个位置。多个核上的进程可能同时释放同一个共享页，所以减少计数和读取结果必须受锁保护。

课堂实现先计算页号，确认当前计数不是 0，再减一，并把剩余数保存在临时变量中。释放锁后，如果剩余引用非零，就立即返回；只有剩余数为 0 才继续真正回收。Robert 在这里也加入断言，因为“对计数已经为 0 的页再减少一次”是内核内部错误，不能悄悄忽略。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　锁保护的是共享计数，新增引用发生在 uvmcopy

**学生问：** 为什么连这段计算页号的代码也要拿 `kmem` 锁？Robert 指出，需要保护的核心不是除以页大小这个纯计算，而是随后对共享引用计数的检查和更新。两个进程若在不同 CPU 上同时退出，而它们的页表都指向同一页，就会同时进入这段代码。没有同步，可能丢失一次减少，或者错误地判断何时能释放。

<section class="lecture-slide rag-ppt" id="s3285" aria-labelledby="s3285-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3285-original" title="现场改码 54:45 · 看蓝色减法两侧，谁还在锁内？"><img src="assets/screen.local/s081-12-s3285.webp" width="460" height="209" alt="现场改码 54:45：检查旧值、减一、把剩余数保存到 tmp 都在同一个临界区。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3285" title="从 54:45 打开原片（新标签页，原站可能有声音）" aria-label="从 54:45 打开原片（新标签页，原站可能有声音）"><time>54:45</time></a></div></header>
<div>
<h4 id="s3285-title">看蓝色减法两侧，谁还在锁内？</h4>
<p>检查旧值、减一、把剩余数保存到 <code>tmp</code> 都在同一个临界区。解锁后判断用的是刚才保存的数；还有引用就返回，下面的垃圾填充根本不会发生。</p>
</div>
</div>
</div>
</section>

**学生又问：** 能否新建一把专门保护引用计数的锁？可以。Robert 强调的是所有操作这些计数的代码必须遵守同一套锁约定，而不是锁非得叫 `kmem.lock` 才行。课堂沿用已有锁，是一种实现选择。

减少端补上之后，还要有增加端。他写一个供其他代码调用的 `incref`，同样先检查物理地址和计数是否合理：地址不能让数组越界，也不能对一个计数已经是 0 的空闲页凭空增加引用。检查的目的仍是尽早暴露自己的实现错误。

<section class="lecture-slide rag-ppt" id="s3371" aria-labelledby="s3371-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3371-original" title="现场改码 56:11 · 增加引用也得防止把空闲页当成活页"><img src="assets/screen.local/s081-12-s3371.webp" width="436" height="139" alt="现场改码 56:11：这是 incref 尚在输入时的画面。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3371" title="从 56:11 打开原片（新标签页，原站可能有声音）" aria-label="从 56:11 打开原片（新标签页，原站可能有声音）"><time>56:11</time></a></div></header>
<div>
<h4 id="s3371-title">增加引用也得防止把空闲页当成活页</h4>
<p>这是 <code>incref</code> 尚在输入时的画面。先看 <code>PHYSTOP</code>，再看对应计数是否至少为 1。前者限制索引范围，后者在问这页到底有没有可供共享的原使用者。</p>
</div>
</div>
</div>
</section>

该从哪里调用它？学生指出 `uvmcopy`。在当前设计里，正是这里把一个已经存在的物理页又映射到子进程页表，使共享引用数增加一次。Robert 把增加操作放入这一建立新映射的路径；后续还需要让跨文件调用有正确声明，并用实际运行找出初始化等遗漏。

<section class="lecture-slide rag-ppt" id="s3419" aria-labelledby="s3419-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3419-original" title="现场改码 56:59 · 新增引用写在了映射调用之前"><img src="assets/screen.local/s081-12-s3419.webp" width="447" height="274" alt="现场改码 56:59：上方注释掉的仍是原来的分配与复制。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3419" title="从 56:59 打开原片（新标签页，原站可能有声音）" aria-label="从 56:59 打开原片（新标签页，原站可能有声音）"><time>56:59</time></a></div></header>
<div>
<h4 id="s3419-title">新增引用写在了映射调用之前</h4>
<p>上方注释掉的仍是原来的分配与复制。现在 <code>incref(pa)</code> 后面才尝试建立映射，失败会跳到 <code>err</code>。读这份课堂草稿时，还要问：这一轮刚多记的引用，失败路径也会撤回吗？</p>
</div>
</div>
</div>
</section>

> **编者提醒：** 课堂把新增引用写在映射尝试之前。对照 `cow` 起始树，出错时 `uvmunmap` 只撤销此前已经映射的页，不含循环当前这一页。若这一回的映射没能建成，前面多记的一次引用也需要有归宿。课堂没有专门演示这条失败路径。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　还没启动完就 panic：freerange 没经历过 kalloc

加入声明后重新编译运行，内核很快就报 `panic: kfree ref`。故障发生在极早的启动阶段，本身就是线索。Robert 打开调试器准备看调用栈，学生已经指出可能原因：初始化空闲链表时，这些页还没有先经过 `kalloc`，因此计数根本不是 1。

<section class="lecture-slide rag-ppt" id="s3472" aria-labelledby="s3472-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3472-original" title="运行现场 57:52 · 连启动 shell 的字样都没出现"><img src="assets/screen.local/s081-12-s3472.webp" width="471" height="110" alt="运行现场 57:52：xv6 kernel is booting 之后立刻是 panic: kfree ref。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3472" title="从 57:52 打开原片（新标签页，原站可能有声音）" aria-label="从 57:52 打开原片（新标签页，原站可能有声音）"><time>57:52</time></a></div></header>
<div>
<h4 id="s3472-title">连启动 shell 的字样都没出现</h4>
<p><code>xv6 kernel is booting</code> 之后立刻是 <code>panic: kfree ref</code>。这次连 <code>cowtest</code> 都还没机会输入；与其从某个用户进程退出时查起，不如先问启动阶段谁会调用释放函数。</p>
</div>
</div>
</div>
</section>

现场用 GDB 在 `panic` 设置断点、继续执行，再用 `where` 看回溯，确实看到 `kfree` 是由 `freerange` 调用，而上面是 `kinit` 和 `main`。这验证了学生的猜测，不必先从某个用户进程的退出路径找问题。

<section class="lecture-slide rag-ppt" id="s3515" aria-labelledby="s3515-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3515-original" title="GDB 回溯 58:35 · where 把问题带回初始化"><img src="assets/screen.local/s081-12-s3515.webp" width="471" height="201" alt="GDB 回溯 58:35：先看 b panic、c 和命中的断点，再从 #0 往上追调用者：panic ← kfree ← freerange ← kinit ← main。" /></figure>
<div><span>GDB 回溯</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3515" title="从 58:35 打开原片（新标签页，原站可能有声音）" aria-label="从 58:35 打开原片（新标签页，原站可能有声音）"><time>58:35</time></a></div></header>
<div>
<h4 id="s3515-title">where 把问题带回初始化</h4>
<p>先看 <code>b panic</code>、<code>c</code> 和命中的断点，再从 <code>#0</code> 往上追调用者：<code>panic ← kfree ← freerange ← kinit ← main</code>。<code>kalloc.c:41</code> 这次指的是建空闲链表的循环，不是释放子进程的地址空间。</p>
</div>
</div>
</div>
</section>

原版初始化会把一段物理内存逐页交给 `kfree`，借此建起空闲链表；这些页此前当然没有被分配器分配过。现在 `kfree` 要求已有一个可减少的引用，而全局数组初值是 0。Robert 因此在 `freerange` 的初始化流程中补上与新语义相配的计数设置，再让 `kfree` 把它减到 0 并入链表。

<section class="lecture-slide rag-ppt" id="s3556" aria-labelledby="s3556-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3556-original" title="现场改码 59:16 · 启动时第一次归还的页从没被领走过"><img src="assets/screen.local/s081-12-s3556.webp" width="445" height="160" alt="现场改码 59:16：freerange 的循环里，kfree(p) 上方多了一次计数初始化。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3556" title="从 59:16 打开原片（新标签页，原站可能有声音）" aria-label="从 59:16 打开原片（新标签页，原站可能有声音）"><time>59:16</time></a></div></header>
<div>
<h4 id="s3556-title">启动时第一次归还的页从没被领走过</h4>
<p><code>freerange</code> 的循环里，<code>kfree(p)</code> 上方多了一次计数初始化。这里是在让开机时的特殊调用符合新的接口约定，并不是说其他归还路径也要把原计数强行改成 1。</p>
</div>
</div>
</div>
</section>

修改后系统终于能启动。再跑 `cowtest`，`simple` 通过，`three` 也先通过一轮，但后续一轮出现之前特意加入的 `cow kalloc failed`。这说明问题从“过早释放”变成了“内存耗尽”，还需要找哪条路径没有归还引用。

<section class="lecture-slide rag-ppt" id="s3587" aria-labelledby="s3587-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3587-original" title="运行现场 59:47 · 相同的 three，第二轮才撑不住"><img src="assets/screen.local/s081-12-s3587.webp" width="381" height="157" alt="运行现场 59:47：两个 simple: ok，接着一个 three: ok，再往下却是 three: cow kalloc failed。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3587" title="从 59:47 打开原片（新标签页，原站可能有声音）" aria-label="从 59:47 打开原片（新标签页，原站可能有声音）"><time>59:47</time></a></div></header>
<div>
<h4 id="s3587-title">相同的 three，第二轮才撑不住</h4>
<p>两个 <code>simple: ok</code>，接着一个 <code>three: ok</code>，再往下却是 <code>three: cow kalloc failed</code>。这是分配副本时预留的诊断文字。第一次能跑完、再来一次却耗尽，值得先查有哪些旧引用没有退掉。</p>
</div>
</div>
</div>
</section>

## 从三个失效的 fd 追到 pipe 的写回

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　遗漏旧页减引用，然后轮到 file 测试失败

Robert 问为什么会没有内存。学生回到先前暂时跳过的步骤：COW 缺页已经把当前映射从 `pa1` 改到 `pa2`，却没有减少旧页 `pa1` 的引用计数。新页在不断分配，旧页的账却一直保留，最终自然耗尽。

现在可以在分裂过程中对 `pa1` 调用新的 `kfree`。画面里的次序是先复制页内容，接着对旧页减引用，然后才写回新 PTE。这和半小时前的同一句调用意义不同：当时它会无条件回收物理页，现在它表示“放弃一个引用，若归零再回收”。例如父子原来共有两个引用，子进程复制后调用一次，旧页从 2 减到 1，父进程仍可安全使用，不会被真正释放。不能误把这里写成释放正在使用的新页 `pa2`。

<section class="lecture-slide rag-ppt" id="s3669" aria-labelledby="s3669-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3669-original" title="现场改码 61:09 · 半小时前的那句 kfree 回来了"><img src="assets/screen.local/s081-12-s3669.webp" width="463" height="144" alt="现场改码 61:09：这次 kfree(pa1) 在复制之后、写回 *pte 之前。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3669" title="从 61:09 打开原片（新标签页，原站可能有声音）" aria-label="从 61:09 打开原片（新标签页，原站可能有声音）"><time>61:09</time></a></div></header>
<div>
<h4 id="s3669-title">半小时前的那句 kfree 回来了</h4>
<p>这次 <code>kfree(pa1)</code> 在复制之后、写回 <code>*pte</code> 之前。看清参数是旧页 <code>pa1</code>，不是新页 <code>pa2</code>。它的含义已经变了：少一个使用者不一定就要交还整页。</p>
</div>
</div>
</div>
</section>

> **编者读屏：** 编译器还拦下了一次参数类型不匹配。讲者将传给 `kfree` 的地址显式转换成指针后才继续运行。

<section class="lecture-slide rag-ppt" id="s3690" aria-labelledby="s3690-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3690-original" title="编译诊断 61:30 · 地址的位数对了，参数类型却不对"><img src="assets/screen.local/s081-12-s3690.webp" width="472" height="185" alt="编译诊断 61:30：这次错误指向 trap.c:55。" /></figure>
<div><span>编译诊断</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3690" title="从 61:30 打开原片（新标签页，原站可能有声音）" aria-label="从 61:30 打开原片（新标签页，原站可能有声音）"><time>61:30</time></a></div></header>
<div>
<h4 id="s3690-title">地址的位数对了，参数类型却不对</h4>
<p>这次错误指向 <code>trap.c:55</code>。<code>pa1</code> 是 <code>uint64</code>，而声明中的 <code>kfree</code> 接收 <code>void *</code>。回想最初那次可以去掉的同类型转换：这里才是需要区分整数地址与指针表达式的场合。</p>
</div>
</div>
</div>
</section>

再跑测试，`three` 的多轮操作不再把内存耗尽。不过 `file` 测试出现了新的失败。Robert 打开测试，看到注释就明确说它在检查 `copyout` 能否模拟 COW fault，这提示剩余问题很可能在内核写用户内存的路径。

<section class="lecture-slide rag-ppt" id="s3705" aria-labelledby="s3705-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3705-original" title="运行现场 61:45 · 三轮都过了，乱码从 file 才开始"><img src="assets/screen.local/s081-12-s3705.webp" width="436" height="147" alt="运行现场 61:45：数一遍 three: ok，这次确实有三行。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3705" title="从 61:45 打开原片（新标签页，原站可能有声音）" aria-label="从 61:45 打开原片（新标签页，原站可能有声音）"><time>61:45</time></a></div></header>
<div>
<h4 id="s3705-title">三轮都过了，乱码从 file 才开始</h4>
<p>数一遍 <code>three: ok</code>，这次确实有三行。<code>file:</code> 后许多字母挤在一起，是并发输出留下的痕迹。要辨认错误，下一步可以到测试源码里找它可能打印的几句话。</p>
</div>
</div>
</div>
</section>

屏幕上的错误文字有交错，因为测试循环创建了四个子进程，它们会同时打印。先不要把一串混在一起的字符误认成完全不认识的报错；要回到打印位置，确认失败条件。眼前知道的只是 `read` 返回的字节数不等于 `sizeof(i)`，还不知道到底返回了什么，于是下一步先捕获并打印这个返回值。

<section class="lecture-slide rag-ppt" id="s3764" aria-labelledby="s3764-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3764-original" title="测试源码 62:44 · 先分清读得不够，还是读到的数不对"><img src="assets/screen.local/s081-12-s3764.webp" width="525" height="335" alt="测试源码 62:44：蓝色高亮的 read failed 受上面那次长度比较控制。" /></figure>
<div><span>测试源码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3764" title="从 62:44 打开原片（新标签页，原站可能有声音）" aria-label="从 62:44 打开原片（新标签页，原站可能有声音）"><time>62:44</time></a></div></header>
<div>
<h4 id="s3764-title">先分清读得不够，还是读到的数不对</h4>
<p>蓝色高亮的 <code>read failed</code> 受上面那次长度比较控制。下面另一处才会检验 <code>j != i</code>，报的是 <code>read the wrong value</code>。前一种情况还没到检查数据内容那一步。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　不要停在猜测：read 返回 -1，却不是 fileread 返回的

Robert 在测试中保存 `read` 的返回值，并把它附在错误输出后。学生注意到有三个子进程失败、另一个似乎还在运行，问为什么不都失败。Robert 没有马上把它归因于调度，而是说先查清至少一个为什么失败，再看是否足以解释剩下那个；此时他还不知道原因。

<section class="lecture-slide rag-ppt" id="s3810" aria-labelledby="s3810-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3810-original" title="测试插桩 63:30 · 把第一次测量放在用户程序里"><img src="assets/screen.local/s081-12-s3810.webp" width="428" height="171" alt="测试插桩 63:30：这次 read 的返回值先保存在 cc，随后错误消息才多出一个 %d。" /></figure>
<div><span>测试插桩</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3810" title="从 63:30 打开原片（新标签页，原站可能有声音）" aria-label="从 63:30 打开原片（新标签页，原站可能有声音）"><time>63:30</time></a></div></header>
<div>
<h4 id="s3810-title">把第一次测量放在用户程序里</h4>
<p>这次 <code>read</code> 的返回值先保存在 <code>cc</code>，随后错误消息才多出一个 <code>%d</code>。这里临时改的是 <code>cowtest.c</code>，原实验自带的测试并不会替你打印这个数。</p>
</div>
</div>
</div>
</section>

新增输出显示 `read` 返回 -1。直觉上的假设是：`read` 要把数据写入用户缓冲区，这会调用 `copyout`；也许失败就来自它对 COW 页的处理。于是 Robert 进入 `sys_read`，看到它获取参数后调用 `fileread`，便在 `fileread` 返回后打印结果，希望看到传上来的 -1。

<section class="lecture-slide rag-ppt" id="s3833" aria-labelledby="s3833-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3833-original" title="运行现场 63:53 · 负号和数字也被几个进程拆开了"><img src="assets/screen.local/s081-12-s3833.webp" width="456" height="148" alt="运行现场 63:53：错误行尾能看到挤在一起的负号和几个 1。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3833" title="从 63:53 打开原片（新标签页，原站可能有声音）" aria-label="从 63:53 打开原片（新标签页，原站可能有声音）"><time>63:53</time></a></div></header>
<div>
<h4 id="s3833-title">负号和数字也被几个进程拆开了</h4>
<p>错误行尾能看到挤在一起的负号和几个 1。结合刚插入的十进制输出，课堂读到的是多次 <code>-1</code>，并不是一次返回了一个很大的负数。这还不能说明内核在哪一层决定报错。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3908" aria-labelledby="s3908-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3908-original" title="内核插桩 65:08 · 把第二个 cc 放到 fileread 之后"><img src="assets/screen.local/s081-12-s3908.webp" width="520" height="188" alt="内核插桩 65:08：sys_read 的上半段有三个参数检查，任一失败就提前返回。" /></figure>
<div><span>内核插桩</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3908" title="从 65:08 打开原片（新标签页，原站可能有声音）" aria-label="从 65:08 打开原片（新标签页，原站可能有声音）"><time>65:08</time></a></div></header>
<div>
<h4 id="s3908-title">把第二个 cc 放到 fileread 之后</h4>
<p><code>sys_read</code> 的上半段有三个参数检查，任一失败就提前返回。新打印放在 <code>fileread</code> 之后，意味着只有真正走过它才会看到带 <code>cc</code> 前缀的记录。它和用户测试里的同名局部变量是两处观测点。</p>
</div>
</div>
</div>
</section>

实际输出却否定了这个猜想的具体版本：失败发生之前没有相应的 `fileread` 返回值打印，而看到的 `cc` 还出现了 4——这是正常读取一个整数的长度，不是失败。也就是说，一些调用根本没有走到 `fileread`，就在前面的检查中返回了 -1。

<section class="lecture-slide rag-ppt" id="s3945" aria-labelledby="s3945-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3945-original" title="运行现场 65:45 · 猜的是 cc −1，等来的却是 cc 4"><img src="assets/screen.local/s081-12-s3945.webp" width="471" height="185" alt="运行现场 65:45：file: 的失败文字后面能看到一条 cc 4，这是成功读到一个整数的长度。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3945" title="从 65:45 打开原片（新标签页，原站可能有声音）" aria-label="从 65:45 打开原片（新标签页，原站可能有声音）"><time>65:45</time></a></div></header>
<div>
<h4 id="s3945-title">猜的是 cc −1，等来的却是 cc 4</h4>
<p><code>file:</code> 的失败文字后面能看到一条 <code>cc 4</code>，这是成功读到一个整数的长度。失败的一批没有对应的 <code>cc -1</code>。不能把这条成功记录和旁边某个失败子进程硬配成一次调用。</p>
</div>
</div>
</div>
</section>

所以虽然总体问题可能仍与 `copyout` 有关，**这一次失败的直接位置不是“read 复制数据失败”**。接下来必须检查 `argfd`、`argint`、`argaddr` 等前置步骤，找出究竟哪个条件拒绝了调用。这个转折正好说明为什么打印应当用来证实或推翻假设，而不是只打印一句“我猜 copyout 坏了”。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　所有失败者拿到 fd 9：管道返回值污染了共享页

Robert 说，自己第一次追查时也没预料到直接失败会发生在参数检查。学生猜是不是文件描述符损坏了。他先在 `argfd` 的两个失败出口加输出，重新运行后看到了 `fd 9`。

<section class="lecture-slide rag-ppt" id="s4015" aria-labelledby="s4015-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4015-original" title="内核插桩 66:55 · 让 argfd 的两个出口说不同的话"><img src="assets/screen.local/s081-12-s4015.webp" width="505" height="229" alt="内核插桩 66:55：第一个失败分支只打一个 a；第二个则打印实际的 fd。" /></figure>
<div><span>内核插桩</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4015" title="从 66:55 打开原片（新标签页，原站可能有声音）" aria-label="从 66:55 打开原片（新标签页，原站可能有声音）"><time>66:55</time></a></div></header>
<div>
<h4 id="s4015-title">让 argfd 的两个出口说不同的话</h4>
<p>第一个失败分支只打一个 <code>a</code>；第二个则打印实际的 <code>fd</code>。后一条判断又包含三个条件：负数、超出表长、对应槽位为空。现在可以用一条消息排掉一批猜测。</p>
</div>
</div>
</div>
</section>

9 并非负数，也小于每进程打开文件表的长度（`cow` 起始树的 `NOFILE` 是 16）。于是触发失败的是对应表项为空：**这个进程并没有文件描述符 9**，却把 9 传给了 `read`。问题不在内核把一个合法 fd 的读取做坏了，而在用户代码持有的 fd 数值已经不属于自己的打开文件。

`fds` 数组由 `pipe` 填入。如果 pipe 成功，为什么数组里的值会错？Robert 提醒，真正值得怀疑的是：每轮创建的管道描述符应当不同，9 更像最后一轮才出现的值，却被多个早先的子进程都读到了。学生也注意到“它们全拿到了 9”。

<section class="lecture-slide rag-ppt" id="s4090" aria-labelledby="s4090-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4090-original" title="源码与终端 68:10 · 三个 9，来自哪一轮 pipe？"><img src="assets/screen.local/s081-12-s4090.webp" width="838" height="179" alt="源码与终端 68:10：左边 file: 后接连三次 fd 9。" /></figure>
<div><span>源码与终端</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4090" title="从 68:10 打开原片（新标签页，原站可能有声音）" aria-label="从 68:10 打开原片（新标签页，原站可能有声音）"><time>68:10</time></a></div></header>
<div>
<h4 id="s4090-title">三个 9，来自哪一轮 pipe？</h4>
<p>左边 <code>file:</code> 后接连三次 <code>fd 9</code>。右边从上往下看，父进程每轮先 <code>pipe(fds)</code> 再 <code>fork</code>，子进程稍等才读 <code>fds[0]</code>。因此要追的是描述符数字怎么写进数组，不能只盯住接收数据的 <code>buf</code>。</p>
</div>
</div>
</div>
</section>

这暗示几个进程正在不该共享修改的情况下看见同一块内存的变化。课堂还没有靠这个现象完全证明每一次调度顺序，但已经把问题缩小到 `pipe` 如何向用户空间写回数组。`copyout` 仍是核心，只是发生得比 `read` 更早。

> **编者推演：** 假设父进程最初只占了 0、1、2，按起始树里 `fdalloc` 从低位找空槽的规则，循环又不在轮次之间关管道，那么四轮读端依次可以是 3、5、7、9。最晚出生的子进程可以继承 9，较早的三个却不行。这解释了为什么可能只有三次失败；终端并没有记录每个子进程的完整调度过程。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　copyout 绕过的是用户映射的写权限检查

Robert 解释新的假设：pipe 把新分配的两个 fd 数字写回调用者的 `fds` 数组；如果承载这个数组的物理页仍被父子共享，而内核直接写了它，早先 fork 出去的进程也会看到后续 pipe 写入的新数字。这样就出现了某个子进程拿到另一个时刻、另一个进程上下文中的 fd 值的情况。

他打开 `sysfile.c`，确认 `sys_pipe` 的确使用两次 `copyout` 分别写回数组两个元素。再看 `copyout`：先软件遍历页表，从用户虚拟地址得到物理地址，再把数据复制到那个物理页。它没有检查用户 PTE 的 `PTE_W`，所以不知道目的地已经被 COW 改成只读共享页。

<section class="lecture-slide rag-ppt" id="s4215" aria-labelledby="s4215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4215-original" title="源码走读 70:15 · 返回两个 fd，要往用户空间写两次"><img src="assets/screen.local/s081-12-s4215.webp" width="530" height="326" alt="源码走读 70:15：前面的 fdalloc 先在本进程的打开文件表里安排槽位。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4215" title="从 70:15 打开原片（新标签页，原站可能有声音）" aria-label="从 70:15 打开原片（新标签页，原站可能有声音）"><time>70:15</time></a></div></header>
<div>
<h4 id="s4215-title">返回两个 fd，要往用户空间写两次</h4>
<p>前面的 <code>fdalloc</code> 先在本进程的打开文件表里安排槽位。再看下面两行 <code>copyout</code>：第一次送到 <code>fdarray</code>，第二次偏移一个整数的长度。内核里的表项和写回给用户的编号是两回事。</p>
</div>
</div>
</div>
</section>

用户态 store 会让 MMU 按用户页表检查写权限，触发可供 COW 使用的异常。但眼前 `copyout` 没有通过那条用户映射去写，而是在内核地址空间里访问查出来的物理页，因此这次写入不会替它自动产生相同的用户写缺页。结果是所有仍引用原页的进程都能看到本该只属于一个进程的修改。

<section class="lecture-slide rag-ppt" id="s4275" aria-labelledby="s4275-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4275-original" title="源码走读 71:15 · 真正改变共享页的是高亮的 memmove"><img src="assets/screen.local/s081-12-s4275.webp" width="525" height="327" alt="源码走读 71:15：上面几行用 walkaddr 取到 pa0，再加上页内偏移。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4275" title="从 71:15 打开原片（新标签页，原站可能有声音）" aria-label="从 71:15 打开原片（新标签页，原站可能有声音）"><time>71:15</time></a></div></header>
<div>
<h4 id="s4275-title">真正改变共享页的是高亮的 memmove</h4>
<p>上面几行用 <code>walkaddr</code> 取到 <code>pa0</code>，再加上页内偏移。高亮处按这个地址写，沿途看不到一次 <code>PTE_W</code> 判断。即使用户态的写会被拦下，这条内核路径仍可能改掉共享页。</p>
</div>
</div>
</div>
</section>

因此要在 `copyout` 中主动完成相当于 COW fault 的处理。原来调用 `walkaddr` 只拿到物理地址，现在需要知道权限位，就应取得 PTE 本身；Robert 开始把查找改成 `walk`。这里也意味着调用者要重新承担原来 `walkaddr` 替它做的一些检查。

> **编者校对：**“不使用 MMU”在课堂中的含义是不用 MMU 按用户页表完成这次用户地址翻译与权限判定；内核自己的访存仍受当前内核地址翻译机制支配，不是 CPU 关闭了分页。

## 修补 copyout，再让两套测试分别说话

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　怎样识别 COW 页？引用数为 1 也可能仍写保护

修改后的 `copyout` 先检查常见错误：没有 PTE、映射无效，或没有用户权限，都返回失败。与普通用户 store 导致的缺页不同，这里处于系统调用的调用链中，可以把错误逐层返回，例如让读取操作返回 -1，不一定直接杀掉进程。

然后 Robert 问怎样判断该不该复制。学生提出看引用计数：共享者多，计数就大。Robert 认可这是重要线索，但反问计数为 1 是否就必定不是 COW 页？不一定：fork 后子进程因写缺页取得副本，旧页计数会降到 1，但父进程的原 PTE 仍然是写保护的，之前并没有顺手把父 PTE 改回来。

可以进一步利用计数为 1 的情况避免无谓复制，不过课堂选择更省事的实现。在他使用的 xv6 版本里，排除非用户页后，用户映射被写保护的情形就是眼前加入的 COW，所以直接检查 `PTE_W` 是否清除，然后调用之前在 `trap.c` 中写好的 `cowfault`。

<section class="lecture-slide rag-ppt" id="s4470" aria-labelledby="s4470-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4470-original" title="现场改码 74:30 · 为什么不能只问有没有第二个使用者？"><img src="assets/screen.local/s081-12-s4470.webp" width="474" height="207" alt="现场改码 74:30：新增的分支眼下只有条件，还没填入处理动作。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4470" title="从 74:30 打开原片（新标签页，原站可能有声音）" aria-label="从 74:30 打开原片（新标签页，原站可能有声音）"><time>74:30</time></a></div></header>
<div>
<h4 id="s4470-title">为什么不能只问有没有第二个使用者？</h4>
<p>新增的分支眼下只有条件，还没填入处理动作。它读的是映射的 <code>PTE_W</code>，不是物理页的计数。另一个进程写入并取得副本后，旧页的使用者可能只剩一个，但留下来的映射并不会自动变回可写。</p>
</div>
</div>
</div>
</section>

> **版本边界：** 这里的“用户可见但不可写就视为 COW”是录课简化环境的假设，不是普适判据。只读文本、文件映射或其他只读区域都可能要求保持只读。2020 年 `cow` 起始树与教材参考快照的 `uvmalloc` 都给这里新分配的用户页设置 R/W/X/U，能解释课堂为何采用此捷径；起始树中的 `copyout` 本身仍只调用 `walkaddr`，没有讲者后来加入的 `cowfault`。2020 实验原页另有用 PTE 的 RSW 位记录 COW 状态的提示。

课堂在讨论引用数阈值时有口头反复；这里保留其可确定的结论——计数为 1 仍可能有只读 COW 映射——不把含混的阈值说法整理成可直接照抄的算法。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　复制后重新读取 PA；cowtest 之后还有 usertests

调用 `cowfault` 成功之后，还有一步容易遗漏：它可能已经把 PTE 的物理地址从旧页改成新页。如果 `copyout` 继续使用调用前缓存下来的物理地址，刚做的分裂就白费了，写入仍会落到共享旧页。所以 Robert 在处理完成后，重新从当前 PTE 提取 PA，再进行实际复制。

<section class="lecture-slide rag-ppt" id="s4566" aria-labelledby="s4566-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4566-original" title="现场改码 76:06 · 分裂以后，目的地址也得跟着换"><img src="assets/screen.local/s081-12-s4566.webp" width="461" height="236" alt="现场改码 76:06：光标停在重新取 pa0 的地方。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4566" title="从 76:06 打开原片（新标签页，原站可能有声音）" aria-label="从 76:06 打开原片（新标签页，原站可能有声音）"><time>76:06</time></a></div></header>
<div>
<h4 id="s4566-title">分裂以后，目的地址也得跟着换</h4>
<p>光标停在重新取 <code>pa0</code> 的地方。上方的 <code>cowfault</code> 可能刚改过 <code>*pte</code>，所以下面 <code>memmove</code> 的目的页必须以此刻表项里的页号为准。此时还漏了一个与地址上界有关的检查。</p>
</div>
</div>
</div>
</section>

他询问大家对修改有没有问题，然后补上跨文件使用 `cowfault` 的函数声明。编译器先前正是因为没有看到声明而拒绝构建；这一点可从现场错误与 `defs.h` 对照确认。

<section class="lecture-slide rag-ppt" id="s4590" aria-labelledby="s4590-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4590-original" title="源码与终端 76:30 · 这次轮到 vm.c 找不到声明"><img src="assets/screen.local/s081-12-s4590.webp" width="851" height="258" alt="源码与终端 76:30：左边的 implicit declaration 点名 cowfault，右边正在 defs.h 的 trap.c 栏补入原型。" /></figure>
<div><span>源码与终端</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4590" title="从 76:30 打开原片（新标签页，原站可能有声音）" aria-label="从 76:30 打开原片（新标签页，原站可能有声音）"><time>76:30</time></a></div></header>
<div>
<h4 id="s4590-title">这次轮到 vm.c 找不到声明</h4>
<p>左边的 <code>implicit declaration</code> 点名 <code>cowfault</code>，右边正在 <code>defs.h</code> 的 <code>trap.c</code> 栏补入原型。左上角残留的 <code>fd 9</code> 是此前的运行记录；这一轮尚未编译成功。</p>
</div>
</div>
</div>
</section>

随后屏幕显示 `cowtest` 专项测试通过。Robert 问是否已经做完。同学提醒还有 `usertests`。

<section class="lecture-slide rag-ppt" id="s4608" aria-labelledby="s4608-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4608-original" title="运行现场 76:48 · 四次读都拿到 4，专项测试报通过"><img src="assets/screen.local/s081-12-s4608.webp" width="365" height="198" alt="运行现场 76:48：file: 这次伴随四行 cc 4，跟着 ok 和 ALL COW TESTS PASSED。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4608" title="从 76:48 打开原片（新标签页，原站可能有声音）" aria-label="从 76:48 打开原片（新标签页，原站可能有声音）"><time>76:48</time></a></div></header>
<div>
<h4 id="s4608-title">四次读都拿到 4，专项测试报通过</h4>
<p><code>file:</code> 这次伴随四行 <code>cc 4</code>，跟着 <code>ok</code> 和 <code>ALL COW TESTS PASSED</code>。这些 <code>cc</code> 是临时诊断，不是实验要求的标准输出。此刻看到的是 <code>cowtest</code> 的结论。</p>
</div>
</div>
</div>
</section>

他删除排查 `read` 和文件描述符时加的打印，运行更广的测试；等待时也提醒，有的测试会故意申请大量内存，不能见到分配失败消息就不分场合地认定实现错了。

不久 `usertests` 又撞到了熟悉的 `walk` panic。前面在 `cowfault` 处理过最大地址问题，但新改写的 `copyout` 又直接调用了 `walk`，把同一种调用前提遗漏带到了第二个入口。课堂接下来转去看具体测试。

<section class="lecture-slide rag-ppt" id="s4667" aria-labelledby="s4667-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4667-original" title="运行现场 77:47 · 上一项报过分配失败，真正停下的是下一处 panic"><img src="assets/screen.local/s081-12-s4667.webp" width="385" height="169" alt="运行现场 77:47：顺着 usertests 读：execout 中打印了 cow kalloc failed，随后仍是 OK；copyin 也是 OK。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4667" title="从 77:47 打开原片（新标签页，原站可能有声音）" aria-label="从 77:47 打开原片（新标签页，原站可能有声音）"><time>77:47</time></a></div></header>
<div>
<h4 id="s4667-title">上一项报过分配失败，真正停下的是下一处 panic</h4>
<p>顺着 <code>usertests</code> 读：<code>execout</code> 中打印了 <code>cow kalloc failed</code>，随后仍是 <code>OK</code>；<code>copyin</code> 也是 <code>OK</code>。真正打断这轮运行的是 <code>test copyout: panic: walk</code>。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　非法指针测试，与“还没实现”还是“实现错了”的疑问

`usertests` 的 `copyout` 测试注释明确说明，会向系统调用传入离谱的指针。此时 `copyout` 把那个地址原样交给 `walk`，而 `walk` 对超出 `MAXVA` 的参数执行 panic。用户给出非法地址时，内核完全可以返回错误；但不该让一个坏用户参数直接中止内核。

<section class="lecture-slide rag-ppt" id="s4697" aria-labelledby="s4697-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4697-original" title="测试源码 78:17 · 离谱的指针是测试特意传的"><img src="assets/screen.local/s081-12-s4697.webp" width="523" height="294" alt="测试源码 78:17：注释下面的数组列出两个地址，其中一个是全 1。" /></figure>
<div><span>测试源码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4697" title="从 78:17 打开原片（新标签页，原站可能有声音）" aria-label="从 78:17 打开原片（新标签页，原站可能有声音）"><time>78:17</time></a></div></header>
<div>
<h4 id="s4697-title">离谱的指针是测试特意传的</h4>
<p>注释下面的数组列出两个地址，其中一个是全 1。测试把它们逐一当成 <code>read</code> 的目的地址。这里看的 <code>copyout</code> 是用户态测试的名字，不是内核中那个同名的复制函数。</p>
</div>
</div>
</div>
</section>

Robert 在调用 `walk` 前补上最大虚拟地址检查，再次运行测试，并表示目前没有意识到别的错误。这时他说的是“希望能过”。终端还在继续往下跑。

<section class="lecture-slide rag-ppt" id="s4730" aria-labelledby="s4730-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4730-original" title="现场改码 78:50 · 第二个直接调用 walk 的入口也要守住上界"><img src="assets/screen.local/s081-12-s4730.webp" width="500" height="208" alt="现场改码 78:50：这次改的是 copyout 的逐页循环。" /></figure>
<div><span>现场改码</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4730" title="从 78:50 打开原片（新标签页，原站可能有声音）" aria-label="从 78:50 打开原片（新标签页，原站可能有声音）"><time>78:50</time></a></div></header>
<div>
<h4 id="s4730-title">第二个直接调用 walk 的入口也要守住上界</h4>
<p>这次改的是 <code>copyout</code> 的逐页循环。先把目的地址向下对齐成 <code>va0</code>，再检查上界，之后才有 <code>walk</code>。若做反了，后面再完整的 PTE 检查也来不及执行。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4758" aria-labelledby="s4758-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4758-original" title="运行现场 79:18 · 这次越过了 copyout"><img src="assets/screen.local/s081-12-s4758.webp" width="376" height="159" alt="运行现场 79:18：同样从 execout 开始，这一次 test copyout: OK 后还能接着看到几项 copyinstr。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4758" title="从 79:18 打开原片（新标签页，原站可能有声音）" aria-label="从 79:18 打开原片（新标签页，原站可能有声音）"><time>79:18</time></a></div></header>
<div>
<h4 id="s4758-title">这次越过了 copyout</h4>
<p>同样从 <code>execout</code> 开始，这一次 <code>test copyout: OK</code> 后还能接着看到几项 <code>copyinstr</code>。刚才导致整机停下的测试已经过去，但这几行还不是整套测试的结论。</p>
</div>
</div>
</div>
</section>

等待过程中，学生问了一个更宽的问题：采用小步开发时，中间版本总会出现很多奇怪错误。若自己从零开始，怎么分辨“刚写的代码错了”和“只是剩下部分还没实现”？Robert 坦言没有一个能普遍解决这个问题的答案，尤其页表相关 bug 会破坏很多平时默认成立的条件，每个问题都可能需要不同办法。

> **编者读屏：** 在这段问答中，终端给出了结果：`usertests` 打印 `ALL TESTS PASSED`。这是在 `copyout` 补过上界检查之后，和 76:48 那次 `cowtest` 通过分属两轮。没有看到讲者在同一个最终版本上重跑两套测试或展示 `make grade` 成绩。

<section class="lecture-slide rag-ppt" id="s4815" aria-labelledby="s4815-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4815-original" title="运行现场 80:15 · 终端明确写出了整套测试的结论"><img src="assets/screen.local/s081-12-s4815.webp" width="471" height="298" alt="运行现场 80:15：上方 stacktest 中仍出现一次 usertrap，随后测试报告 OK。" /></figure>
<div><span>运行现场</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4815" title="从 80:15 打开原片（新标签页，原站可能有声音）" aria-label="从 80:15 打开原片（新标签页，原站可能有声音）"><time>80:15</time></a></div></header>
<div>
<h4 id="s4815-title">终端明确写出了整套测试的结论</h4>
<p>上方 <code>stacktest</code> 中仍出现一次 <code>usertrap</code>，随后测试报告 <code>OK</code>。下方一路到 <code>bigdir: OK</code>，接着明确写着 <code>ALL TESTS PASSED</code> 并回到 <code>$</code>。这是这次课堂运行的屏幕证据，不是一次本地评分记录。</p>
</div>
</div>
</div>
</section>

他列举自己常用的手段：先读代码，列出有哪些可能的解释；再插入打印或断言收集事实，排除或支持这些猜测。打印并不是为了让输出越多越好，而是为了问清具体的问题，比如“有没有真正走到 fileread”“传进来的 fd 到底是多少”。有时还可以回到不出现该问题的旧版本，逐块加回改动，观察是哪一步使现象出现。

## 下课后的追问：重演 init 的取指缺页

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　正式下课以后：为什么 init 也出现了异常？

Robert 继续说明，没有哪一种排错技巧总能成功。这门课不仅让大家学习操作系统机制，也在训练写代码、调试代码的经验。他为不能给出更简单的万能方法表示抱歉，随后宣布正式课程时间结束，愿意继续回答问题，并约大家周三再见。

一位学生又提起最早的异常输出：写缺页之后有 shell 的非法指令，还有 init 的异常，最后那一个是什么？Robert 起初没有明确解释，觉得 init 此时似乎不应再与其他进程共享页面，所以不能只凭前面讲过的故事就断言原因。

学生回忆 shell 那里出现过 `scause=f`，init 那里好像是 `scause=c`。注意当时既有原 shell，也有仍在执行 shell 代码的子进程。这些口头回忆没有立即被当作精确事实；Robert 决定重现最早的中间版本。他重新准备一份实验代码，想只恢复到“已经共享物理页、还没有完整 COW 处理”的阶段，再观察实际输出。

> **编者读屏：** 这段是在另一个目录重建早期的错误版本，不是继续修补刚才跑过 `usertests` 的版本。接下来得看清讲者在哪个窗口打字。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:26　重现早期错误，沿 init 的 wait/fork 循环寻找解释

<section class="lecture-slide rag-ppt" id="s5050" aria-labelledby="s5050-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5050-original" title="重现实验 84:10 · 为重现早期故障，另取一份 cow"><img src="assets/screen.local/s081-12-s5050.webp" width="471" height="172" alt="重现实验 84:10：终端先克隆 xv6-labs-2020，再进入新目录并切到 cow 分支。" /></figure>
<div><span>重现实验</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=5050" title="从 84:10 打开原片（新标签页，原站可能有声音）" aria-label="从 84:10 打开原片（新标签页，原站可能有声音）"><time>84:10</time></a></div></header>
<div>
<h4 id="s5050-title">为重现早期故障，另取一份 cow</h4>
<p>终端先克隆 <code>xv6-labs-2020</code>，再进入新目录并切到 <code>cow</code> 分支。这里显示的是分支名，没有显示提交哈希。接下来故意只恢复早期几步，不能把随后的崩溃记在刚跑完测试的副本上。</p>
</div>
</div>
</div>
</section>

Robert 重做 `uvmcopy` 的最初修改：去掉新页分配和内容复制，让子进程映射 `pa`。学生提醒，想重现的时点还包含清写位的改动，因此他也恢复父子写保护。

<section class="lecture-slide rag-ppt" id="s5112" aria-labelledby="s5112-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5112-original" title="源码与终端 85:12 · 同屏两份 vm.c，不是同一次改动"><img src="assets/screen.local/s081-12-s5112.webp" width="1012" height="266" alt="源码与终端 85:12：左侧编辑器正在新副本里重做 uvmcopy，flags 和 *pte 分别清写位。" /></figure>
<div><span>源码与终端</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=5112" title="从 85:12 打开原片（新标签页，原站可能有声音）" aria-label="从 85:12 打开原片（新标签页，原站可能有声音）"><time>85:12</time></a></div></header>
<div>
<h4 id="s5112-title">同屏两份 vm.c，不是同一次改动</h4>
<p>左侧编辑器正在新副本里重做 <code>uvmcopy</code>，<code>flags</code> 和 <code>*pte</code> 分别清写位。右侧旧窗口仍能看到 <code>copyout</code> 和 <code>MAXVA</code>。右边的修改并没有因此进入左边这次重现。</p>
</div>
</div>
</div>
</section>

> **编者读屏：** 临时重做时，失败分支里残留的 `kfree(mem)` 先让编译停了一次。讲者又打开 `kernel/vm.c` 处理这处遗漏，重新构建、启动并运行 `cowtest` 后，才再次得到多个进程的异常。

<section class="lecture-slide rag-ppt" id="s5117" aria-labelledby="s5117-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5117-original" title="编译诊断 85:17 · 这次不是 mem 没有使用，而是它没声明"><img src="assets/screen.local/s081-12-s5117.webp" width="471" height="110" alt="编译诊断 85:17：编译器指向 vm.c:330 的 kfree(mem)。" /></figure>
<div><span>编译诊断</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=5117" title="从 85:17 打开原片（新标签页，原站可能有声音）" aria-label="从 85:17 打开原片（新标签页，原站可能有声音）"><time>85:17</time></a></div></header>
<div>
<h4 id="s5117-title">这次不是 mem 没有使用，而是它没声明</h4>
<p>编译器指向 <code>vm.c:330</code> 的 <code>kfree(mem)</code>。回看上一张左下方：分配已经注释掉，旧失败分支仍在用这个名字。与 09:10 的报错恰好相反；这是重演过程中额外遇到的编译问题。</p>
</div>
</div>
</div>
</section>

这回 init 的 `scause` 确认为十六进制 `c`，也就是取指缺页（instruction page fault）；它和 `scause=2` 的非法指令是不同异常。Robert 一边查看 PID，一边承认还没有完整理论，随后打开 `user/init.c`，从 init 的实际控制流寻找线索。

<section class="lecture-slide rag-ppt" id="s5142" aria-labelledby="s5142-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5142-original" title="重现实验 85:42 · 这次重现把三组异常完整排回原序"><img src="assets/screen.local/s081-12-s5142.webp" width="444" height="180" alt="重现实验 85:42：先是 PID 3 的 f，sepc=0x9da；再是 PID 2 的 2，sepc=0x1004；最后 PID 1 的 c，sepc 和 stval 都是 0x1000。" /></figure>
<div><span>重现实验</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=5142" title="从 85:42 打开原片（新标签页，原站可能有声音）" aria-label="从 85:42 打开原片（新标签页，原站可能有声音）"><time>85:42</time></a></div></header>
<div>
<h4 id="s5142-title">这次重现把三组异常完整排回原序</h4>
<p>先是 PID 3 的 <code>f</code>，<code>sepc=0x9da</code>；再是 PID 2 的 <code>2</code>，<code>sepc=0x1004</code>；最后 PID 1 的 <code>c</code>，<code>sepc</code> 和 <code>stval</code> 都是 <code>0x1000</code>。末行才是 <code>panic: init exiting</code>。这与 17:10 的现场相符。</p>
</div>
</div>
</div>
</section>

init 在循环里 fork，子进程 exec shell，父进程等待。等到 shell 退出，它不会就此永远闲着，而是结束当前等待，再回到外层循环创建新的 shell。讨论中出现了一个解释方向：PID 2 因异常退出，init 的 `wait` 返回，init 再次 fork，于是又进入眼前这个尚未完成、会破坏共享页状态的实现。

<section class="lecture-slide rag-ppt" id="s5200" aria-labelledby="s5200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5200-original" title="源码走读 86:40 · wait 返回以后，跳出的是哪层循环？"><img src="assets/screen.local/s081-12-s5200.webp" width="478" height="400" alt="源码走读 86:40：上方外层循环负责 fork，子进程再 exec 运行 sh。" /></figure>
<div><span>源码走读</span><a class="recording-time" href="https://youtu.be/S8ZTJKzhQao?t=5200" title="从 86:40 打开原片（新标签页，原站可能有声音）" aria-label="从 86:40 打开原片（新标签页，原站可能有声音）"><time>86:40</time></a></div></header>
<div>
<h4 id="s5200-title">wait 返回以后，跳出的是哪层循环？</h4>
<p>上方外层循环负责 <code>fork</code>，子进程再 <code>exec</code> 运行 <code>sh</code>。下方内层循环中，只有等到的 <code>wpid</code> 与 shell 的 <code>pid</code> 相等，才执行 <code>break</code> 回到外层。这能解释为什么会再次走到有问题的 fork，尚不能证明取指缺页的完整因果链。</p>
</div>
</div>
</div>
</section>

学生表示这样就能理解为何 init 也会卷进来。Robert 总结，这些错误之所以显得完全失常，是因为实现已经违反了很多平常关于内存、映射和生命周期的直觉。课堂到这里收尾；最后一条字幕只有询问是否还有问题的零碎词，没有新的技术结论。

## 来源、校对与覆盖说明

- 视频：Robert Morris，*6.S081 Fall 2020 Lecture 12: Q&A #2 (COW lab)*，课程官方 2020-10-19 课表所链，David Morejon 频道，视频 ID `S8ZTJKzhQao`，时长 5246 秒（87:26）。原片地址保存在本讲 `sources/video-metadata.json`。
- 文字依据：英文自动字幕 1968 条，无人工字幕轨；全量文本已读。按上下文和源码校正 `scause`、`sepc`、`stval`、`kalloc`、`kfree`、`uvmcopy`、`copyout`、`cowfault` 等 ASR 错词。学生身份未辨认，不额外署名。
- 时间：正文为约三分钟阅读窗口，跨窗问答顺接；开始 0–11.120 秒无字幕，不推测内容。末条原始字幕结束到 87:28，超过视频元数据 2 秒，正文和覆盖范围按 87:26 封顶；这不是已确认的视频尾部缺失。
- 技术校对：MIT `xv6-labs-2020` 的 `cow` 起始树（2020-10-02，`f7e8bfc8393ac6e43ba2dd48e021ba68ce827d8b`），对照 `user/cowtest.c`、`user/usertests.c`、`user/init.c`、`kernel` 中的页表、分配器、异常与系统调用实现及 `grade-lab-cow`。另存的 `xv6-riscv` 快照（2020-08-28，`e23d53f`）只作教材辅助。录像中的工作副本不据此指定提交号。
- 本讲没有指定阅读。实验起始源码对照见[课程资料](#/c/mit-6.s081-2020/lec/lec12?v=materials)，机制提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec12?v=notes)。实验要求集中在 [COW 实验页](#/c/mit-6.s081-2020/lab/cow?v=zh)，以保存的 [2020 官方原页](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html)为准。
- 核对范围：原片为 1280 × 654，图卡以原像素裁切。76:48 与 80:15 的两条通过消息来自课堂终端；未逐句听音，也未在本地运行 xv6 或评分。课堂没证实最后一次取指缺页的逐条指令路径。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 12 讲实录](https://youtu.be/S8ZTJKzhQao)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
