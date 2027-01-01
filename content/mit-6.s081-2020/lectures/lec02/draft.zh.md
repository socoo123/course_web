---
source: MIT 6.S081 Fall 2020，9 月 9 日课表所列两套课件，按 PDF 物理页整理
license: MIT 6.S081 和 6.828 课程团队，课程网站 CC BY 3.0 US。中文图解与校注为编者整理，原图保留原署名。
status: 无官方录像入口。按 C 17 页、GDB 44 页译读，不推断现场时间、讲授次序或问答。GDB 的 16 个逻辑页分步展开。
---

# C 与 GDB · 课件逐页译读

**这一讲读原课件，不是听写稿。** [2020 年 C 课件](#c-p01)问你：一行赋值究竟改了哪个对象？[课表沿用的 2018 年 GDB 课件](#gdb-p01)接着给出办法：停在一次访问前后，比较寄存器、内存和调用栈。旧课的 x86 与 JOS 例子保留原貌，另标与 2020 年 RISC-V 环境的差异。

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

## C · 2020 年：从一份副本追到原对象

<section class="lecture-slide rag-ppt" id="c-p01" aria-labelledby="c-p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p01-original" title="6.S081 · 2020 C p.1 · 从哪一份程序开始？"><img src="assets/slides.local/s081-02-c-p01.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.1：封面写的是 6.S081、Lecture 2、Fall 2020。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">6.S081 · 2020 C · 第 1 页</a></div></header>
<div>
<h4 id="c-p01-title">从哪一份程序开始？</h4>
<p>封面写的是 6.S081、Lecture 2、Fall 2020。先解决一个看似简单的问题：复制一份变量，随后修改副本，最初的数据会不会变？决定答案的是两次访问最终落在哪个对象上。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p02" aria-labelledby="c-p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p02-original" title="6.S081 · 2020 C p.2 · 两次 += 为什么有不同后果？"><img src="assets/slides.local/s081-02-c-p02.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.2：左边的 two 重新绑定到整数 2，one 仍是 1。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">6.S081 · 2020 C · 第 2 页</a></div></header>
<div>
<h4 id="c-p02-title">两次 += 为什么有不同后果？</h4>
<p>左边的 <code>two</code> 重新绑定到整数 2，<code>one</code> 仍是 1。右边的两个名字原本就指向同一张列表，原地追加后，两次打印都看到六个元素。借 Python 引出别名；这不是在给 C 规定赋值语义。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p03" aria-labelledby="c-p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p03-original" title="6.S081 · 2020 C p.3 · 存放位置不同，失效的时刻也不同"><img src="assets/slides.local/s081-02-c-p03.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.3：从上到下分别是静态存储、栈上的局部对象和堆上的动态分配。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">6.S081 · 2020 C · 第 3 页</a></div></header>
<div>
<h4 id="c-p03-title">存放位置不同，失效的时刻也不同</h4>
<p>从上到下分别是静态存储、栈上的局部对象和堆上的动态分配。先问谁决定寿命，再问谁能通过名字看见它：局部 <code>static</code> 就说明这两个问题不能合成一个。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p04" aria-labelledby="c-p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p04-original" title="6.S081 · 2020 C p.4 · 地址可以再有地址"><img src="assets/slides.local/s081-02-c-p04.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.4：图上把指针直观地说成一个地址数值。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">6.S081 · 2020 C · 第 4 页</a></div></header>
<div>
<h4 id="c-p04-title">地址可以再有地址</h4>
<p>图上把指针直观地说成一个地址数值。装这个地址的变量本身也占地方，所以能有指向指针的指针。这里的 64 位是课堂目标环境，不能据此把指针类型等同于整数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p05" aria-labelledby="c-p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p05-original" title="6.S081 · 2020 C p.5 · 同一个星号，分清声明和访问"><img src="assets/slides.local/s081-02-c-p05.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.5：int *x_addr 声明一个指针，*x_addr = 6 则沿指针改写 x。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">6.S081 · 2020 C · 第 5 页</a></div></header>
<div>
<h4 id="c-p05-title">同一个星号，分清声明和访问</h4>
<p><code>int *x_addr</code> 声明一个指针，<code>*x_addr = 6</code> 则沿指针改写 x。往下比较 <code>int arr1[10]</code> 和 <code>int *arr2[20]</code>：后一排装的是二十个地址，不是二十个整数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p06" aria-labelledby="c-p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p06-original" title="6.S081 · 2020 C p.6 · 离开 makeABC，谁还拥有这三个字符？"><img src="assets/slides.local/s081-02-c-p06.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.6：return y 留下的只是首元素地址。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">6.S081 · 2020 C · 第 6 页</a></div></header>
<div>
<h4 id="c-p06-title">离开 makeABC，谁还拥有这三个字符？</h4>
<p><code>return y</code> 留下的只是首元素地址。<code>y</code> 是这次调用里的局部数组，函数返回不会为它续期；另外，三个字符后没有为字符串结尾的零留空间。修好其中一个问题并不能修好另一个。</p>
</div>
</div>
</div>
</section>

## 地址算术、数组与边界

<section class="lecture-slide rag-ppt" id="c-p07" aria-labelledby="c-p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p07-original" title="6.S081 · 2020 C p.7 · 从 0x100002 到 0x100007"><img src="assets/slides.local/s081-02-c-p07.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.7：沿 char * 走一步到 0x100003，再走四步才是 0x100007。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">6.S081 · 2020 C · 第 7 页</a></div></header>
<div>
<h4 id="c-p07-title">从 0x100002 到 0x100007</h4>
<p>沿 <code>char *</code> 走一步到 <code>0x100003</code>，再走四步才是 <code>0x100007</code>。第二行是接着第一行累加；把两次操作都从起点重算会差一个字节。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p08" aria-labelledby="c-p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p08-original" title="6.S081 · 2020 C p.8 · 换成 int 指针，为什么末尾是 16？"><img src="assets/slides.local/s081-02-c-p08.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.8：图中假定一个 int 占四字节。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">6.S081 · 2020 C · 第 8 页</a></div></header>
<div>
<h4 id="c-p08-title">换成 int 指针，为什么末尾是 16？</h4>
<p>图中假定一个 int 占四字节。先加 4，再加 <code>4 × 4</code>，所以地址从 <code>0x100002</code> 经过 <code>0x100006</code> 到 <code>0x100016</code>。后缀是十六进制；示意起点并不满足常见的四字节对齐。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p09" aria-labelledby="c-p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p09-original" title="6.S081 · 2020 C p.9 · 一段连续空间，装的到底是什么？"><img src="assets/slides.local/s081-02-c-p09.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.9：从 myString 到 myArrayOfStrings 再到 counting，元素依次为字符、字符指针和整数。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">6.S081 · 2020 C · 第 9 页</a></div></header>
<div>
<h4 id="c-p09-title">一段连续空间，装的到底是什么？</h4>
<p>从 <code>myString</code> 到 <code>myArrayOfStrings</code> 再到 <code>counting</code>，元素依次为字符、字符指针和整数。右边给的是常见表达式里转换之后的指针类型，不是数组对象的声明类型。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p10" aria-labelledby="c-p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p10-original" title="6.S081 · 2020 C p.10 · 把下标拆成一次加法和一次取值"><img src="assets/slides.local/s081-02-c-p10.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.10：在 arr[4] 里改第 2 号元素，arr[2] 和 *(arr+2) 命中同一格。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">6.S081 · 2020 C · 第 10 页</a></div></header>
<div>
<h4 id="c-p10-title">把下标拆成一次加法和一次取值</h4>
<p>在 <code>arr[4]</code> 里改第 2 号元素，<code>arr[2]</code> 和 <code>*(arr+2)</code> 命中同一格。<code>2[arr]</code> 也能成立，是因为这里的加法可交换；读代码时仍应优先使用第一种写法。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p11" aria-labelledby="c-p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p11-original" title="6.S081 · 2020 C p.11 · 没有自动边界检查，不等于可以越界"><img src="assets/slides.local/s081-02-c-p11.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.11：图上提醒读者保存长度。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">6.S081 · 2020 C · 第 11 页</a></div></header>
<div>
<h4 id="c-p11-title">没有自动边界检查，不等于可以越界</h4>
<p>图上提醒读者保存长度。指针能参与运算，不能证明结果仍指向数组里的元素；C 既不保证越界时一定停机，也不保证被改的是哪一个邻居。</p>
</div>
</div>
</div>
</section>

## 位标志、转换与内核里的实际用法

<section class="lecture-slide rag-ppt" id="c-p12" aria-labelledby="c-p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p12-original" title="6.S081 · 2020 C p.12 · 把四个运算逐列对齐"><img src="assets/slides.local/s081-02-c-p12.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.12：与运算只留下两边都是 1 的列，或运算保留任一边的 1，异或去掉两边相同的位。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">6.S081 · 2020 C · 第 12 页</a></div></header>
<div>
<h4 id="c-p12-title">把四个运算逐列对齐</h4>
<p>与运算只留下两边都是 1 的列，或运算保留任一边的 1，异或去掉两边相同的位。末行取反只画出五列；真实表达式要看整型提升后的完整位宽。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p13" aria-labelledby="c-p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p13-original" title="6.S081 · 2020 C p.13 · 4 是移动距离，不是结果"><img src="assets/slides.local/s081-02-c-p13.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.13：1 &lt;&lt; 4 把最右边那一位移到第 4 位，得到十进制 16。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">6.S081 · 2020 C · 第 13 页</a></div></header>
<div>
<h4 id="c-p13-title">4 是移动距离，不是结果</h4>
<p><code>1 &lt;&lt; 4</code> 把最右边那一位移到第 4 位，得到十进制 16。下例把 <code>10101</code> 右移三位，剩下二进制 <code>10</code>；低三位被移出了这次结果。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p14" aria-labelledby="c-p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p14-original" title="6.S081 · 2020 C p.14 · 板上把位号和掩码混在了一起"><img src="assets/slides.local/s081-02-c-p14.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.14：前两行定义的 flag1 是位号 1。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">6.S081 · 2020 C · 第 14 页</a></div></header>
<div>
<h4 id="c-p14-title">板上把位号和掩码混在了一起</h4>
<p>前两行定义的 <code>flag1</code> 是位号 1。末行却把它当作 <code>010</code> 使用：直接拿 1 去与 <code>101</code> 做按位与会得到 1，不是图中的 0。要检查中间那一位，应先构造 <code>1U &lt;&lt; flag1</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p15" aria-labelledby="c-p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p15-original" title="6.S081 · 2020 C p.15 · 强制转换只改变这次如何解释值"><img src="assets/slides.local/s081-02-c-p15.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.15：第一行把通用对象指针转换成字符指针；第二行用 uint64 明确目标类型。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=15" title="打开课表 PDF 第 15 页（新标签页）">6.S081 · 2020 C · 第 15 页</a></div></header>
<div>
<h4 id="c-p15-title">强制转换只改变这次如何解释值</h4>
<p>第一行把通用对象指针转换成字符指针；第二行用 <code>uint64</code> 明确目标类型。转换没有复制对象、扩展内存，也不会自动校验一个地址是不是合适的访问起点。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p16" aria-labelledby="c-p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p16-original" title="6.S081 · 2020 C p.16 · kfree 入口检查了哪三道边界？"><img src="assets/slides.local/s081-02-c-p16.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.16：沿 || 读：地址对页大小取余应为 0，不能位于 end 之前，也不能达到 PHYSTOP。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=16" title="打开课表 PDF 第 16 页（新标签页）">6.S081 · 2020 C · 第 16 页</a></div></header>
<div>
<h4 id="c-p16-title">kfree 入口检查了哪三道边界？</h4>
<p>沿 <code>||</code> 读：地址对页大小取余应为 0，不能位于 <code>end</code> 之前，也不能达到 <code>PHYSTOP</code>。这里用了两种转换表达不同检查；三项都过了，仍不表示调用者真的拥有这一页。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="c-p17" aria-labelledby="c-p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="c-p17-original" title="6.S081 · 2020 C p.17 · 声明告诉编译器，定义交给链接器"><img src="assets/slides.local/s081-02-c-p17.webp" width="1800" height="1013" alt="6.S081 · 2020 C p.17：页上把头文件和实现文件分开。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf#page=17" title="打开课表 PDF 第 17 页（新标签页）">6.S081 · 2020 C · 第 17 页</a></div></header>
<div>
<h4 id="c-p17-title">声明告诉编译器，定义交给链接器</h4>
<p>页上把头文件和实现文件分开。多处需要同一接口时包含头文件；包含保护用来挡住重复定义。最后的 <code>extern</code> 不是广播机制，使用这个名字的翻译单元仍需看到声明。</p>
</div>
</div>
</div>
</section>

## GDB · 2018 年旧课件：从调用指令反推栈

以下是另一套课件。每个逻辑页的最终画面直接显示；此前逐行增加内容的原页可展开。物理页号点开对应 PDF，不能把它当成录像时间。

<section class="lecture-slide rag-ppt" id="gdb-p01" aria-labelledby="gdb-p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p01-original" title="6.828 · 2018 GDB p.1 · 先读封面，别先抄命令"><img src="assets/slides.local/s081-02-gdb-p01.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.1：日期是 2018 年 9 月 12 日，课程号 6.828。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=1" title="打开课表 PDF 第 1 页（新标签页）">6.828 · 2018 GDB · 第 1 页</a><span>逻辑页 1 / 16</span></div></header>
<div>
<h4 id="gdb-p01-title">先读封面，别先抄命令</h4>
<p>日期是 2018 年 9 月 12 日，课程号 6.828。2020 课表原样链接此文件。下面使用它学习调试器，不把 JOS 的目标文件、x86 寄存器或作业编号带进 RISC-V。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p02" aria-labelledby="gdb-p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 2 页</summary><figure class="diagram" id="gdb-p02-original" title="6.828 · 2018 GDB p.2 · 旧作业要从一条调用反推栈"><img src="assets/slides.local/s081-02-gdb-p02.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.2：标题 Homework solution 属于旧课。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=2" title="打开课表 PDF 第 2 页（新标签页）">6.828 · 2018 GDB · 第 2 页</a><span>逻辑页 2 / 16</span></div></header>
<div>
<h4 id="gdb-p02-title">旧作业要从一条调用反推栈</h4>
<p>标题 <code>Homework solution</code> 属于旧课。先把问题缩小到一次控制转移：从哪里进入 C，下一条指令的地址会保存到哪里？这不是 2020 util 的题目。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p03" aria-labelledby="gdb-p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 3 页</summary><figure class="diagram" id="gdb-p03-original" title="6.828 · 2018 GDB p.3 · 进入 C 前先有栈顶"><img src="assets/slides.local/s081-02-gdb-p03.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.3：movl $start, %esp 准备 x86 栈指针，call bootmain 再转入 C。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=3" title="打开课表 PDF 第 3 页（新标签页）">6.828 · 2018 GDB · 第 3 页</a><span>逻辑页 2 / 16</span></div></header>
<div>
<h4 id="gdb-p03-title">进入 C 前先有栈顶</h4>
<p><code>movl $start, %esp</code> 准备 x86 栈指针，<code>call bootmain</code> 再转入 C。留意先后：接下来需要解释的第一个栈槽，就是这次 call 留下的。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p04" aria-labelledby="gdb-p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p04-original" title="6.828 · 2018 GDB p.4 · 从 ELF 头读出第二个目的地"><img src="assets/slides.local/s081-02-gdb-p04.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.4：bootmain 把 elf-&gt;entry 转成函数指针，再通过 entry() 前往入口。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=4" title="打开课表 PDF 第 4 页（新标签页）">6.828 · 2018 GDB · 第 4 页</a><span>逻辑页 2 / 16</span></div></header>
<div>
<h4 id="gdb-p04-title">从 ELF 头读出第二个目的地</h4>
<p><code>bootmain</code> 把 <code>elf-&gt;entry</code> 转成函数指针，再通过 <code>entry()</code> 前往入口。这里有两次调用；程序不打算返回，不意味着机器指令就不会留下返回地址。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p05" aria-labelledby="gdb-p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 5 页</summary><figure class="diagram" id="gdb-p05-original" title="6.828 · 2018 GDB p.5 · 先预测栈上有几类东西"><img src="assets/slides.local/s081-02-gdb-p05.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.5：暂时只看标题，分别列出控制流要用的返回地址、调用约定要求保留的寄存器，以及本次调用要用的局部空间。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=5" title="打开课表 PDF 第 5 页（新标签页）">6.828 · 2018 GDB · 第 5 页</a><span>逻辑页 3 / 16</span></div></header>
<div>
<h4 id="gdb-p05-title">先预测栈上有几类东西</h4>
<p>暂时只看标题，分别列出控制流要用的返回地址、调用约定要求保留的寄存器，以及本次调用要用的局部空间。下一页开始逐项验证。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p06" aria-labelledby="gdb-p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 6 页</summary><figure class="diagram" id="gdb-p06-original" title="6.828 · 2018 GDB p.6 · 第一笔来自 call bootmain"><img src="assets/slides.local/s081-02-gdb-p06.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.6：新增加的是 pushes a return address。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=6" title="打开课表 PDF 第 6 页（新标签页）">6.828 · 2018 GDB · 第 6 页</a><span>逻辑页 3 / 16</span></div></header>
<div>
<h4 id="gdb-p06-title">第一笔来自 call bootmain</h4>
<p>新增加的是 <code>pushes a return address</code>。在这个 32 位 x86 例子里，压入的是调用点之后应当继续的位置，不是被调函数的入口。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p07" aria-labelledby="gdb-p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 7 页</summary><figure class="diagram" id="gdb-p07-original" title="6.828 · 2018 GDB p.7 · 第二笔来自函数序言"><img src="assets/slides.local/s081-02-gdb-p07.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.7：prologue 指进入函数后建立栈帧的那段指令。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=7" title="打开课表 PDF 第 7 页（新标签页）">6.828 · 2018 GDB · 第 7 页</a><span>逻辑页 3 / 16</span></div></header>
<div>
<h4 id="gdb-p07-title">第二笔来自函数序言</h4>
<p><code>prologue</code> 指进入函数后建立栈帧的那段指令。先把它和 call 自身的压栈分开，后面就不会把旧帧指针误读为返回地址。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p08" aria-labelledby="gdb-p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 8 页</summary><figure class="diagram" id="gdb-p08-original" title="6.828 · 2018 GDB p.8 · 逐条记账，不靠猜地址"><img src="assets/slides.local/s081-02-gdb-p08.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.8：依次保存旧 ebp、edi、esi、ebx，共四个字；mov 只设帧指针，不再压栈。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=8" title="打开课表 PDF 第 8 页（新标签页）">6.828 · 2018 GDB · 第 8 页</a><span>逻辑页 3 / 16</span></div></header>
<div>
<h4 id="gdb-p08-title">逐条记账，不靠猜地址</h4>
<p>依次保存旧 <code>ebp</code>、<code>edi</code>、<code>esi</code>、<code>ebx</code>，共四个字；<code>mov</code> 只设帧指针，不再压栈。<code>sub $0x1c,%esp</code> 又为局部量留出 28 字节。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p09" aria-labelledby="gdb-p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p09-original" title="6.828 · 2018 GDB p.9 · 调用 entry 又多一项"><img src="assets/slides.local/s081-02-gdb-p09.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.9：最后新增一行说明：对 entry() 的调用再压入一个返回地址。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=9" title="打开课表 PDF 第 9 页（新标签页）">6.828 · 2018 GDB · 第 9 页</a><span>逻辑页 3 / 16</span></div></header>
<div>
<h4 id="gdb-p09-title">调用 entry 又多一项</h4>
<p>最后新增一行说明：对 <code>entry()</code> 的调用再压入一个返回地址。从初始栈顶往低地址数，应当能找到两处不同的返回地址。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p10" aria-labelledby="gdb-p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p10-original" title="6.828 · 2018 GDB p.10 · 0x7c00 为什么被标成红色？"><img src="assets/slides.local/s081-02-gdb-p10.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.10：最高一行注明 not the stack!。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=10" title="打开课表 PDF 第 10 页（新标签页）">6.828 · 2018 GDB · 第 10 页</a><span>逻辑页 4 / 16</span></div></header>
<div>
<h4 id="gdb-p10-title">0x7c00 为什么被标成红色？</h4>
<p>最高一行注明 <code>not the stack!</code>。从这里往下先减 4，再减 16、28、4，共 52 字节，落到 <code>0x7bcc</code>。两处返回地址的值分别是 <code>0x7c4d</code> 和 <code>0x7db7</code>，不要同存放它们的地址混淆。</p>
</div>
</div>
</div>
</section>

## 连接、单步与继续运行

<section class="lecture-slide rag-ppt" id="gdb-p11" aria-labelledby="gdb-p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 11 页</summary><figure class="diagram" id="gdb-p11-original" title="6.828 · 2018 GDB p.11 · 前提是调试器读到了正确的初始化文件"><img src="assets/slides.local/s081-02-gdb-p11.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.11：旧讲义要求从实验目录启动 GDB，借助 .gdbinit 设置目标。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=11" title="打开课表 PDF 第 11 页（新标签页）">6.828 · 2018 GDB · 第 11 页</a><span>逻辑页 5 / 16</span></div></header>
<div>
<h4 id="gdb-p11-title">前提是调试器读到了正确的初始化文件</h4>
<p>旧讲义要求从实验目录启动 GDB，借助 <code>.gdbinit</code> 设置目标。若有自动加载限制，只信任自己检查过的特定文件；不要为图省事把所有目录都加入白名单。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p12" aria-labelledby="gdb-p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p12-original" title="6.828 · 2018 GDB p.12 · 这里已经有两个终端"><img src="assets/slides.local/s081-02-gdb-p12.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.12：一边启动等待调试器的 QEMU，一边启动 GDB。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=12" title="打开课表 PDF 第 12 页（新标签页）">6.828 · 2018 GDB · 第 12 页</a><span>逻辑页 5 / 16</span></div></header>
<div>
<h4 id="gdb-p12-title">这里已经有两个终端</h4>
<p>一边启动等待调试器的 QEMU，一边启动 GDB。图上的方括号表示旧版可选字样，不能照打。2020 的相应目标是 <code>make qemu-gdb</code>，不调试则是 <code>make qemu</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p13" aria-labelledby="gdb-p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 13 页</summary><figure class="diagram" id="gdb-p13-original" title="6.828 · 2018 GDB p.13 · 先向当前 GDB 询问语法"><img src="assets/slides.local/s081-02-gdb-p13.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.13：help 后接具体命令名。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=13" title="打开课表 PDF 第 13 页（新标签页）">6.828 · 2018 GDB · 第 13 页</a><span>逻辑页 6 / 16</span></div></header>
<div>
<h4 id="gdb-p13-title">先向当前 GDB 询问语法</h4>
<p><code>help</code> 后接具体命令名。比如先确认当前版本怎样理解 watch，再决定要跟踪一个表达式，还是固定的存储位置。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p14" aria-labelledby="gdb-p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p14-original" title="6.828 · 2018 GDB p.14 · 只能缩到没有歧义为止"><img src="assets/slides.local/s081-02-gdb-p14.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.14：这一步出现 c = co = cont = continue。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=14" title="打开课表 PDF 第 14 页（新标签页）">6.828 · 2018 GDB · 第 14 页</a><span>逻辑页 6 / 16</span></div></header>
<div>
<h4 id="gdb-p14-title">只能缩到没有歧义为止</h4>
<p>这一步出现 <code>c = co = cont = continue</code>。它说明缩写由命令集合是否能唯一辨认决定，并不是任取首字母都有效。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p15" aria-labelledby="gdb-p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 15 页</summary><figure class="diagram" id="gdb-p15-original" title="6.828 · 2018 GDB p.15 · 别名和前缀是两套机制"><img src="assets/slides.local/s081-02-gdb-p15.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.15：末行把 s 与 si 分别配给 step 和 stepi。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=15" title="打开课表 PDF 第 15 页（新标签页）">6.828 · 2018 GDB · 第 15 页</a><span>逻辑页 7 / 16</span></div></header>
<div>
<h4 id="gdb-p15-title">别名和前缀是两套机制</h4>
<p>末行把 <code>s</code> 与 <code>si</code> 分别配给 <code>step</code> 和 <code>stepi</code>。多出来的 i 不是多走一步，而是改变下一次停下来的单位。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p16" aria-labelledby="gdb-p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 16 页</summary><figure class="diagram" id="gdb-p16-original" title="6.828 · 2018 GDB p.16 · 想进函数，按源代码行走"><img src="assets/slides.local/s081-02-gdb-p16.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.16：step 在有可用调试信息时会尝试进入被调用函数。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=16" title="打开课表 PDF 第 16 页（新标签页）">6.828 · 2018 GDB · 第 16 页</a><span>逻辑页 7 / 16</span></div></header>
<div>
<h4 id="gdb-p16-title">想进函数，按源代码行走</h4>
<p><code>step</code> 在有可用调试信息时会尝试进入被调用函数。它关注源代码行，因此不能承诺只执行一条机器指令。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p17" aria-labelledby="gdb-p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 17 页</summary><figure class="diagram" id="gdb-p17-original" title="6.828 · 2018 GDB p.17 · 越过调用，并不是没执行调用"><img src="assets/slides.local/s081-02-gdb-p17.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.17：第二行新增 next。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=17" title="打开课表 PDF 第 17 页（新标签页）">6.828 · 2018 GDB · 第 17 页</a><span>逻辑页 7 / 16</span></div></header>
<div>
<h4 id="gdb-p17-title">越过调用，并不是没执行调用</h4>
<p>第二行新增 <code>next</code>。它把被调函数当作一步来观察；函数内部对内存做的修改依然会发生，断点或异常也可能让执行提前停下。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p18" aria-labelledby="gdb-p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p18-original" title="6.828 · 2018 GDB p.18 · 把单位换到机器指令"><img src="assets/slides.local/s081-02-gdb-p18.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.18：stepi 跟进一条指令，nexti 尝试越过调用。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=18" title="打开课表 PDF 第 18 页（新标签页）">6.828 · 2018 GDB · 第 18 页</a><span>逻辑页 7 / 16</span></div></header>
<div>
<h4 id="gdb-p18-title">把单位换到机器指令</h4>
<p><code>stepi</code> 跟进一条指令，<code>nexti</code> 尝试越过调用。带数字可以重复多步；空回车也可能重复上一命令。刚在调用边界停下时，先看 PC 再按键。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p19" aria-labelledby="gdb-p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 19 页</summary><figure class="diagram" id="gdb-p19-original" title="6.828 · 2018 GDB p.19 · 让程序跑到下一个停止事件"><img src="assets/slides.local/s081-02-gdb-p19.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.19：continue 不按行停。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=19" title="打开课表 PDF 第 19 页（新标签页）">6.828 · 2018 GDB · 第 19 页</a><span>逻辑页 8 / 16</span></div></header>
<div>
<h4 id="gdb-p19-title">让程序跑到下一个停止事件</h4>
<p><code>continue</code> 不按行停。能提前描述感兴趣的位置时，先下断点再继续，通常比让前面的循环一行行走完更直接。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p20" aria-labelledby="gdb-p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 20 页</summary><figure class="diagram" id="gdb-p20-original" title="6.828 · 2018 GDB p.20 · 从当前帧回到调用者"><img src="assets/slides.local/s081-02-gdb-p20.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.20：finish 的目标是让这一层函数返回。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=20" title="打开课表 PDF 第 20 页（新标签页）">6.828 · 2018 GDB · 第 20 页</a><span>逻辑页 8 / 16</span></div></header>
<div>
<h4 id="gdb-p20-title">从当前帧回到调用者</h4>
<p><code>finish</code> 的目标是让这一层函数返回。它不会直接跳过函数尾部；如果函数一直等待，或成功换成另一个程序，就不能期待普通返回。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p21" aria-labelledby="gdb-p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p21-original" title="6.828 · 2018 GDB p.21 · 奔向指定位置，而不是改 PC"><img src="assets/slides.local/s081-02-gdb-p21.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.21：advance 让程序向指定位置运行。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=21" title="打开课表 PDF 第 21 页（新标签页）">6.828 · 2018 GDB · 第 21 页</a><span>逻辑页 8 / 16</span></div></header>
<div>
<h4 id="gdb-p21-title">奔向指定位置，而不是改 PC</h4>
<p><code>advance</code> 让程序向指定位置运行。执行到目标前仍可能遇到停止事件；当前帧先返回也会停下。它不同于直接篡改下一条指令地址。</p>
</div>
</div>
</div>
</section>

## 让程序停在正确的位置

<section class="lecture-slide rag-ppt" id="gdb-p22" aria-labelledby="gdb-p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 22 页</summary><figure class="diagram" id="gdb-p22-original" title="6.828 · 2018 GDB p.22 · 断点是在问“谁经过这里”"><img src="assets/slides.local/s081-02-gdb-p22.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.22：break 后接位置。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=22" title="打开课表 PDF 第 22 页（新标签页）">6.828 · 2018 GDB · 第 22 页</a><span>逻辑页 9 / 16</span></div></header>
<div>
<h4 id="gdb-p22-title">断点是在问“谁经过这里”</h4>
<p><code>break</code> 后接位置。若想看某条赋值的结果，停在这条语句之前通常还看不到新值，先判断是否需要再单步一次。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p23" aria-labelledby="gdb-p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 23 页</summary><figure class="diagram" id="gdb-p23-original" title="6.828 · 2018 GDB p.23 · 地址、函数、文件行号各有用途"><img src="assets/slides.local/s081-02-gdb-p23.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.23：画面同时给了 *0x7c00、mon_backtrace 和 monitor.c:71。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=23" title="打开课表 PDF 第 23 页（新标签页）">6.828 · 2018 GDB · 第 23 页</a><span>逻辑页 9 / 16</span></div></header>
<div>
<h4 id="gdb-p23-title">地址、函数、文件行号各有用途</h4>
<p>画面同时给了 <code>*0x7c00</code>、<code>mon_backtrace</code> 和 <code>monitor.c:71</code>。第一种把星号后面的表达式当作地址，另两种依赖符号或源码；三个实例都属于旧环境。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p24" aria-labelledby="gdb-p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p24-original" title="6.828 · 2018 GDB p.24 · 先决定是临时停用还是删除"><img src="assets/slides.local/s081-02-gdb-p24.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.24：disable 保留断点记录，enable 可以恢复；delete 则移除。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=24" title="打开课表 PDF 第 24 页（新标签页）">6.828 · 2018 GDB · 第 24 页</a><span>逻辑页 9 / 16</span></div></header>
<div>
<h4 id="gdb-p24-title">先决定是临时停用还是删除</h4>
<p><code>disable</code> 保留断点记录，<code>enable</code> 可以恢复；<code>delete</code> 则移除。需要在两种输入间对照时，暂时停用能保留先前的条件。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p25" aria-labelledby="gdb-p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 25 页</summary><figure class="diagram" id="gdb-p25-original" title="6.828 · 2018 GDB p.25 · 只在可疑的那一轮停下"><img src="assets/slides.local/s081-02-gdb-p25.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.25：在 break 位置后面加 if 和条件。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=25" title="打开课表 PDF 第 25 页（新标签页）">6.828 · 2018 GDB · 第 25 页</a><span>逻辑页 10 / 16</span></div></header>
<div>
<h4 id="gdb-p25-title">只在可疑的那一轮停下</h4>
<p>在 <code>break</code> 位置后面加 <code>if</code> 和条件。若循环里只有一次索引异常，条件应该能区分正常迭代和那次迭代，并能在断点处求值。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p26" aria-labelledby="gdb-p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p26-original" title="6.828 · 2018 GDB p.26 · 条件也能加在已有断点上"><img src="assets/slides.local/s081-02-gdb-p26.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.26：新增的 cond 接断点编号和表达式。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=26" title="打开课表 PDF 第 26 页（新标签页）">6.828 · 2018 GDB · 第 26 页</a><span>逻辑页 10 / 16</span></div></header>
<div>
<h4 id="gdb-p26-title">条件也能加在已有断点上</h4>
<p>新增的 <code>cond</code> 接断点编号和表达式。这里的编号是调试器分给断点的编号，不是源代码行号，更不是进程号。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p27" aria-labelledby="gdb-p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 27 页</summary><figure class="diagram" id="gdb-p27-original" title="6.828 · 2018 GDB p.27 · 不知道是哪一行写坏了它，怎么办？"><img src="assets/slides.local/s081-02-gdb-p27.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.27：这一页把问题从“经过哪个位置”切换为“哪个值发生改变”。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=27" title="打开课表 PDF 第 27 页（新标签页）">6.828 · 2018 GDB · 第 27 页</a><span>逻辑页 11 / 16</span></div></header>
<div>
<h4 id="gdb-p27-title">不知道是哪一行写坏了它，怎么办？</h4>
<p>这一页把问题从“经过哪个位置”切换为“哪个值发生改变”。如果已知道出错的对象，却不知道写入者，数据观察点比猜一个函数名更合适。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p28" aria-labelledby="gdb-p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 28 页</summary><figure class="diagram" id="gdb-p28-original" title="6.828 · 2018 GDB p.28 · watch 关心求值结果的变化"><img src="assets/slides.local/s081-02-gdb-p28.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.28：只写回同一个值，未必会出现可见的值变化。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=28" title="打开课表 PDF 第 28 页（新标签页）">6.828 · 2018 GDB · 第 28 页</a><span>逻辑页 11 / 16</span></div></header>
<div>
<h4 id="gdb-p28-title">watch 关心求值结果的变化</h4>
<p>只写回同一个值，未必会出现可见的值变化。把 <code>watch p</code> 与 <code>watch *p</code> 分开：前者盯着地址值，后者要沿着它访问目标。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p29" aria-labelledby="gdb-p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 29 页</summary><figure class="diagram" id="gdb-p29-original" title="6.828 · 2018 GDB p.29 · 固定位置要从可取址的对象出发"><img src="assets/slides.local/s081-02-gdb-p29.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.29：原图的 &lt;address&gt; 是简写。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=29" title="打开课表 PDF 第 29 页（新标签页）">6.828 · 2018 GDB · 第 29 页</a><span>逻辑页 11 / 16</span></div></header>
<div>
<h4 id="gdb-p29-title">固定位置要从可取址的对象出发</h4>
<p>原图的 <code>&lt;address&gt;</code> 是简写。<code>watch -l</code> 需要从表达式取得一个存储位置及类型宽度；若 p 已指向有效整数，可以写 <code>watch -l *p</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p30" aria-labelledby="gdb-p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 30 页</summary><figure class="diagram" id="gdb-p30-original" title="6.828 · 2018 GDB p.30 · 原页的比较题有一个语法陷阱"><img src="assets/slides.local/s081-02-gdb-p30.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.30：图上把 wa var 与 wa -l &amp;var 并列。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=30" title="打开课表 PDF 第 30 页（新标签页）">6.828 · 2018 GDB · 第 30 页</a><span>逻辑页 11 / 16</span></div></header>
<div>
<h4 id="gdb-p30-title">原页的比较题有一个语法陷阱</h4>
<p>图上把 <code>wa var</code> 与 <code>wa -l &amp;var</code> 并列。后者给出的是一个地址值，并非通常可再次取址的对象。要比较表达式与固定位置，使用 <code>watch var</code> 和 <code>watch -l var</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p31" aria-labelledby="gdb-p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p31-original" title="6.828 · 2018 GDB p.31 · 读取也能成为停止理由"><img src="assets/slides.local/s081-02-gdb-p31.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.31：rwatch 关注对数据的读取，和写后值发生变化是两个问题。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=31" title="打开课表 PDF 第 31 页（新标签页）">6.828 · 2018 GDB · 第 31 页</a><span>逻辑页 11 / 16</span></div></header>
<div>
<h4 id="gdb-p31-title">读取也能成为停止理由</h4>
<p><code>rwatch</code> 关注对数据的读取，和写后值发生变化是两个问题。它需要目标支持；不能从命令出现在帮助里推出远程机器一定装得下这个观察点。</p>
</div>
</div>
</div>
</section>

## 用不同的方式读同一份现场

<section class="lecture-slide rag-ppt" id="gdb-p32" aria-labelledby="gdb-p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 32 页</summary><figure class="diagram" id="gdb-p32-original" title="6.828 · 2018 GDB p.32 · 先不解释类型，只看内存"><img src="assets/slides.local/s081-02-gdb-p32.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.32：x 后面可以选择输出格式。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=32" title="打开课表 PDF 第 32 页（新标签页）">6.828 · 2018 GDB · 第 32 页</a><span>逻辑页 12 / 16</span></div></header>
<div>
<h4 id="gdb-p32-title">先不解释类型，只看内存</h4>
<p><code>x</code> 后面可以选择输出格式。图里 <code>x/x</code> 按十六进制看，<code>x/i</code> 按指令解释；改变显示方式不会改写程序里的字节。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p33" aria-labelledby="gdb-p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 33 页</summary><figure class="diagram" id="gdb-p33-original" title="6.828 · 2018 GDB p.33 · 再让类型信息参与解释"><img src="assets/slides.local/s081-02-gdb-p33.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.33：print 会求一个 C 表达式的值。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=33" title="打开课表 PDF 第 33 页（新标签页）">6.828 · 2018 GDB · 第 33 页</a><span>逻辑页 12 / 16</span></div></header>
<div>
<h4 id="gdb-p33-title">再让类型信息参与解释</h4>
<p><code>print</code> 会求一个 C 表达式的值。如果知道对象的类型，按字段读通常比靠肉眼数偏移方便；如果怀疑类型就是错的，仍要回到原始字节。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p34" aria-labelledby="gdb-p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p34-original" title="6.828 · 2018 GDB p.34 · 同一地址能被提两种问题"><img src="assets/slides.local/s081-02-gdb-p34.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.34：上面把 0x10000 解释为一个 ELF 头，下面从同一位置逐单元查看十六进制内容。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=34" title="打开课表 PDF 第 34 页（新标签页）">6.828 · 2018 GDB · 第 34 页</a><span>逻辑页 12 / 16</span></div></header>
<div>
<h4 id="gdb-p34-title">同一地址能被提两种问题</h4>
<p>上面把 <code>0x10000</code> 解释为一个 ELF 头，下面从同一位置逐单元查看十六进制内容。要得到有意义的字段名，符号表必须能解释这种结构体。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p35" aria-labelledby="gdb-p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 35 页</summary><figure class="diagram" id="gdb-p35-original" title="6.828 · 2018 GDB p.35 · 下一条指令会用到哪些现场值？"><img src="assets/slides.local/s081-02-gdb-p35.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.35：info registers 给出当前寄存器。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=35" title="打开课表 PDF 第 35 页（新标签页）">6.828 · 2018 GDB · 第 35 页</a><span>逻辑页 13 / 16</span></div></header>
<div>
<h4 id="gdb-p35-title">下一条指令会用到哪些现场值？</h4>
<p><code>info registers</code> 给出当前寄存器。查之前先确认当前架构和选中的执行上下文，否则同一个地址可能会被错误地解释。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p36" aria-labelledby="gdb-p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 36 页</summary><figure class="diagram" id="gdb-p36-original" title="6.828 · 2018 GDB p.36 · 别只看一个栈指针"><img src="assets/slides.local/s081-02-gdb-p36.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.36：info frame 提供选中栈帧的上下文。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=36" title="打开课表 PDF 第 36 页（新标签页）">6.828 · 2018 GDB · 第 36 页</a><span>逻辑页 13 / 16</span></div></header>
<div>
<h4 id="gdb-p36-title">别只看一个栈指针</h4>
<p><code>info frame</code> 提供选中栈帧的上下文。把保存的返回位置、当前指令和上一帧分开看，才能判断这次调用从哪里来。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p37" aria-labelledby="gdb-p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 37 页</summary><figure class="diagram" id="gdb-p37-original" title="6.828 · 2018 GDB p.37 · 让源码和停止位置对上"><img src="assets/slides.local/s081-02-gdb-p37.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.37：list 显示指定位置附近的源码。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=37" title="打开课表 PDF 第 37 页（新标签页）">6.828 · 2018 GDB · 第 37 页</a><span>逻辑页 13 / 16</span></div></header>
<div>
<h4 id="gdb-p37-title">让源码和停止位置对上</h4>
<p><code>list</code> 显示指定位置附近的源码。若源码行和机器行为明显冲突，先查符号文件、编译优化以及构建产物是不是同一版。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p38" aria-labelledby="gdb-p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p38-original" title="6.828 · 2018 GDB p.38 · 把一帧扩展到整条调用链"><img src="assets/slides.local/s081-02-gdb-p38.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.38：backtrace 把当前函数与调用者串起来。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=38" title="打开课表 PDF 第 38 页（新标签页）">6.828 · 2018 GDB · 第 38 页</a><span>逻辑页 13 / 16</span></div></header>
<div>
<h4 id="gdb-p38-title">把一帧扩展到整条调用链</h4>
<p><code>backtrace</code> 把当前函数与调用者串起来。图中提到的 Lab 1 属于 2018 课件；2020 年第一个实验是 util，栈回溯则在 traps。</p>
</div>
</div>
</div>
</section>

## 切换视图、修改值与更换符号

<section class="lecture-slide rag-ppt" id="gdb-p39" aria-labelledby="gdb-p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p39-original" title="6.828 · 2018 GDB p.39 · 让两个观察窗口保持在同一次暂停"><img src="assets/slides.local/s081-02-gdb-p39.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.39：layout 切换文本界面视图，把源码、反汇编或寄存器放在一起。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=39" title="打开课表 PDF 第 39 页（新标签页）">6.828 · 2018 GDB · 第 39 页</a><span>逻辑页 14 / 16</span></div></header>
<div>
<h4 id="gdb-p39-title">让两个观察窗口保持在同一次暂停</h4>
<p><code>layout</code> 切换文本界面视图，把源码、反汇编或寄存器放在一起。看同一条指令执行前后发生了什么，比来回翻两次运行的终端历史更可靠。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p40" aria-labelledby="gdb-p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 40 页</summary><figure class="diagram" id="gdb-p40-original" title="6.828 · 2018 GDB p.40 · 暂时改值是在做对照实验"><img src="assets/slides.local/s081-02-gdb-p40.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.40：set 可以在调试过程中直接改变变量。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=40" title="打开课表 PDF 第 40 页（新标签页）">6.828 · 2018 GDB · 第 40 页</a><span>逻辑页 15 / 16</span></div></header>
<div>
<h4 id="gdb-p40-title">暂时改值是在做对照实验</h4>
<p><code>set</code> 可以在调试过程中直接改变变量。改完后故障消失，只能说明此值影响后续行为；还要找出是谁第一次算错了它。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p41" aria-labelledby="gdb-p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p41-original" title="6.828 · 2018 GDB p.41 · 换符号表不会替你切换进程"><img src="assets/slides.local/s081-02-gdb-p41.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.41：画面用 obj/user/… 和 obj/kern/kernel，那是 JOS 的路径。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=41" title="打开课表 PDF 第 41 页（新标签页）">6.828 · 2018 GDB · 第 41 页</a><span>逻辑页 15 / 16</span></div></header>
<div>
<h4 id="gdb-p41-title">换符号表不会替你切换进程</h4>
<p>画面用 <code>obj/user/…</code> 和 <code>obj/kern/kernel</code>，那是 JOS 的路径。对 2020 xv6，先确定当前地址属于哪一份程序，再选择 <code>kernel/kernel</code> 或对应的 <code>user/_程序名</code>。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p42" aria-labelledby="gdb-p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 42 页</summary><figure class="diagram" id="gdb-p42-original" title="6.828 · 2018 GDB p.42 · 把模糊记忆换成一条可查的命令"><img src="assets/slides.local/s081-02-gdb-p42.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.42：总结页先强调手册和 help。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=42" title="打开课表 PDF 第 42 页（新标签页）">6.828 · 2018 GDB · 第 42 页</a><span>逻辑页 16 / 16</span></div></header>
<div>
<h4 id="gdb-p42-title">把模糊记忆换成一条可查的命令</h4>
<p>总结页先强调手册和 <code>help</code>。遇到命令与示例不符时，先让自己正在运行的调试器说明它接受什么参数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p43" aria-labelledby="gdb-p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<details><summary>对照展开前的第 43 页</summary><figure class="diagram" id="gdb-p43-original" title="6.828 · 2018 GDB p.43 · 这份清单并不穷尽调试器"><img src="assets/slides.local/s081-02-gdb-p43.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.43：第二句强调这里只列出很小一部分能力。" /></figure></details>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=43" title="打开课表 PDF 第 43 页（新标签页）">6.828 · 2018 GDB · 第 43 页</a><span>逻辑页 16 / 16</span></div></header>
<div>
<h4 id="gdb-p43-title">这份清单并不穷尽调试器</h4>
<p>第二句强调这里只列出很小一部分能力。回到最初的问题：找不到写入者时应当观察数据，想知道调用路径时才看调用栈。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="gdb-p44" aria-labelledby="gdb-p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="gdb-p44-original" title="6.828 · 2018 GDB p.44 · 最后一页给出的练习方法"><img src="assets/slides.local/s081-02-gdb-p44.webp" width="1800" height="1350" alt="6.828 · 2018 GDB p.44：末行建议花时间实际学会使用 GDB。" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf#page=44" title="打开课表 PDF 第 44 页（新标签页）">6.828 · 2018 GDB · 第 44 页</a><span>逻辑页 16 / 16</span></div></header>
<div>
<h4 id="gdb-p44-title">最后一页给出的练习方法</h4>
<p>末行建议花时间实际学会使用 GDB。可先在纸上写下指针的预期偏移，再分别检查指针值和目标字节；本讲笔记把它拆成了一组有答案的预测题。</p>
</div>
</div>
</div>
</section>

看完 `watch` 与 `x`，再去[逐行检查 pointers.c](#/c/mit-6.s081-2020/lec/lec02?v=materials&section=pointer-walk)。先选一个有定义的数组访问，写下你预测会变的四个字节；读到错位指针时，区分机器可能做的事和 C 语言保证的事。

## 来源、版本与许可

- MIT 6.S081 Fall 2020，[9 月 9 日课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)列 C、GDB 和 `pointers.c`，没有链接第 2 讲的录像。这里按课表链接顺序和各 PDF 的页序译读，没有用别的学期录像补位。
- MIT 6.S081 课程团队，[C, Pointers, gdb](https://pdos.csail.mit.edu/6.S081/2020/lec/l-c-slides.pdf)，Fall 2020，17 页；MIT 6.828 课程团队，[Using the GNU Debugger](https://pdos.csail.mit.edu/6.S081/2020/lec/gdb_slides.pdf)，2018-09-12，44 个物理页。两份原页渲染后配中文说明，课程网站许可 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。历史地址所存文件不保证从未更新。
- 观察点的语义另据 [GNU GDB 手册](https://sourceware.org/gdb/current/onlinedocs/gdb.html/Set-Watchpoints.html)说明；命令适配和 C 语言校正是编者补充，并非对课堂发言的推测。
