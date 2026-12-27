---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 12 讲《软件质量保障 (2)》· 12-Raw 课堂录像、官网幻灯片与讲义
license: 官网课件与讲义依 CC BY-NC 4.0 重排。课堂录像、论文插图和其余第三方作品权利归相应权利人。
status: 00:00–1:35:10，按原片逐段译述，非逐字稿。31 页投屏含快速翻过的页，讲义按题分附。38:46–39:39 穿插试麦与排查，现场日志仅摘相关提示。
---

# 软件质量保障 (2) · 课堂整理

## 测试全绿，有没有可能少跑了一整类？

### 00:00–02:08　内存已经写错，为什么屏幕还一切正常？

讲调试之前，蒋老师习惯先替程序员叫一声屈。以前给同学讲系统基础实验时也一样。代码里敲错一个字符也好，算法想错了也好，人犯下的错还留在源程序里；等到用户说东西不能用了，中间已经隔了好几层。

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">Review &amp; Comments</h4><time class="recording">00:10</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读法：</strong>紫色文字是原课件标出的模型扩写；现场讲解与编者校注另列。下文页号按整讲连续编号。</p>
<h5>软件的质量 (Spec–Impl Gap)：老大难问题</h5>
<ul>
<li>Fault: 程序里的 bug</li>
<li>Error: 程序运行到违反 spec 的状态</li>
<li>Failure: 用户能观察到的异常 (crash, hang, 错误输出……)<ul>
<li>程序有 bug 不代表触发 Error</li>
<li>触发 Error 不代表能看到 Failure</li>
</ul>
</li>
</ul>
<h5>表面上是测试的故事</h5>
<ul>
<li>最终还是架构 (问题) 决定了系统怎么测试</li>
<li>以及需要你的聪明才智</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么有缺陷却看不到异常</summary>
<p>上一讲讨论了规格与实现之间的距离，也就是 spec-impl gap。程序里存在缺陷（fault），不代表这次运行一定进入错误状态（error）；进入错误状态，也不代表用户马上就能看到异常（failure）。测试设法触发隐藏的缺陷，断言帮助我们尽早观察到错误。但要把这些事情做好，最终仍然需要架构，以及设计实验的聪明才智。</p>
</details>
</section>

沿着一次执行往前走。得先有个合适的输入，让写错的那段程序把一个数弄坏，或者覆盖了本不该覆盖的内存。可那一格内存也许再没影响后面的计算。程序内部已经不符合规格，屏幕上却还是一个看着很对的结果。**没有观察到失败，不等于这次执行中连错误状态都没出现。**

有时连“没反应”也是需要判断的。本来估计 0.01 秒能做完，等了一分钟还不返回，你觉得它挂住了；崩溃、给出错误答案就更直观。测试要设法走到出错的地方，照着规格写的断言则让人有机会在错误还没有传到输出之前拦住它。

上一讲看似教大家做测试，最后绕回的却是设计：有没有办法单独抵达、观察、重放那个状态？他觉得真正好的系统设计还不是模型已经完全掌握的事。这也是为什么眼下还需要上这门课。

### 02:08–05:40　要测游戏里的碰撞，先截一张图吗？

他拿上次在教室里许愿做的 CS:GO 举例。游戏已经能玩，想给它补测试，先从哪儿下手？假设大家至少已经把碰撞、射击、人物等逻辑所在的引擎，与画面分开了。投影上先摆着 GPT 给出的工程目录；要判断它够不够用，得先看看游戏里究竟有哪些东西能测。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">“合理”的测试分层</h4><time class="recording">02:16</time></header>
<div class="slide-copy">
<h5>为项目添加多个层级的测试</h5>
<ul>
<li>GPT 当然知道给出“合理”的答案</li>
</ul>
<pre><code class="language-text">project/
├── src/
├── tests/
│   ├── unit/
│   ├── module/
│   └── system/
└── justfile
</code></pre>
<h5>目录分好以后呢？</h5>
<ul>
<li><span class="aigc">新增一类需要 VM 的测试，目录、CI、文档、执行脚本要改几处？</span></li>
<li><span class="aigc">架构问题：测试的分类与运行方式，究竟由谁定义？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜新加一类测试要改几处</summary>
<p>例如，让 Agent 为项目添加多个层级的测试，它很容易给出一份“合理”的目录：在 <code>tests/</code> 下建立 <code>unit/</code>、<code>module/</code> 和 <code>system/</code>，再用一个 <code>justfile</code> 提供执行入口。这当然可以作为起点。但新增一种需要虚拟机的测试时，目录、文档、CI 配置和执行脚本要改几处？如果四处各写一遍测试策略，迟早会出现文档说要跑、CI 却没跑的情况。</p>
</details>
</section>

玩家说自己看到了 Dust2 地图，有人在开枪。引擎保存的却是许多量。比如一发子弹此刻的坐标、速度，还有种类。讲到这里，03:12 左右投屏短暂切到录制界面。有人反映有爆音，老师对着话筒试了几声，觉得眼下看着还好，接着画图。后面这个问题还会回来。

横着走一步，是经过一帧或一个 tick。即使画面一时画不过来，世界还得跟上实际时间，另一头联网的玩家不会停下来等你的显卡。子弹要前进，撞到东西要按规则处理；还可能收到玩家一号按下向左键的输入。如果规则是确定的，给定相同的原状态和这一拍的输入，就应走到同一个新状态。

这样一来，底层函数可以有单元测试，一段输入序列也可以拿来做 replay。**这一路还没有图像，根本用不着截图。** 真要显示时，再把内部状态，包括手臂怎样摆之类的信息，变换成渲染要用的状态，最后画到屏幕上。

<figure class="demo" id="d01" data-time="05:39" title="同一个游戏状态，向右更新，向下显示">
<img src="assets/screen/d01.webp" width="224" height="130" alt="黑板中央的游戏状态向右接下一状态，箭头旁标 frame 和 tick；向下经另一个函数落到显示平面。" />
<samp>板书读法：<strong>state</strong> → 下一刻的状态；从 state 另往下，经 <strong>f</strong> 得到显示。</samp>
</figure>

回放和 OB 观战为什么办得到？同一时间轴上的游戏事实要一致，但看法可以不同。第一人称看自己眼前这一小块，观战者能俯瞰全场。几幅图不一样，恰恰可能是正确的。拿像素相同去要求它们，检查的位置就选错了。

### 05:40–07:37　三个测试目录，够这个项目用多久？

他让大家回想上一回 DeepSeek 的工作轨迹。到了一定阶段，模型反复截图，小修一下，再截图、再小修，钱和 token 就这样花掉了。想停下这种循环，可以问 GPT：能不能给我一个测试框架，把单元、模块和整个系统的测试分开？

回头看投影上的目录。源代码在一边，测试分三层，外面一个 `justfile`。他问有多少同学用过 `just`，把它比作一个只取了部分用途的 Makefile：给常用命令一个入口，写 `just test system` 或 `just test unit` 就能说清想跑什么。**这是他对入口的举例，不是现场跑出了两份通过报告。**

如果目标是花两天让模型做个游戏，在 B 站发一条效果惊人的视频，让它照这个目录做下去可能就很好。换成一个已经十万行、以后可能长到一百万行的项目，他就不愿这样组织了。07:00 左右投影先切到一张表，07:34 又退回目录。他强调，原方案本身没有什么错误；问题在于往后谁还得维护它。

### 07:37–09:58　文档和执行脚本，哪一个说了算？

项目本来就要维护文档。老师在黑板左边写下 `docs/testing.md`，在下面画了一张表。测试依旧散在各自的目录，背后依旧要有人执行命令，变化在于：**怎样跑的决定只写在一个地方。**

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">把测试策略写进文档</h4><time class="recording">07:39</time></header>
<div class="slide-copy">
<h5>我们会做得稍稍有些不一样</h5>
<ul>
<li>docs/testing.md 里有一张<strong>表</strong></li>
</ul>
<table>
<thead>
<tr>
<th>Scope</th>
<th>Level</th>
<th>Runner</th>
<th>Args</th>
<th>Metadata</th>
</tr>
</thead>
<tbody>
<tr>
<td>crates/*</td>
<td>unit</td>
<td>cargo-test</td>
<td>--workspace</td>
<td>fast</td>
</tr>
<tr>
<td>packages/*</td>
<td>unit</td>
<td>bun-test</td>
<td></td>
<td>fast</td>
</tr>
<tr>
<td>tests/modules/*</td>
<td>module</td>
<td>script</td>
<td></td>
<td>isolated</td>
</tr>
<tr>
<td>tests/system/*</td>
<td>system</td>
<td>qemu-test</td>
<td></td>
<td>requires-vm</td>
</tr>
</tbody>
</table>
<h5>Registry ↔ Repository</h5>
<ul>
<li>双向同步 (无需维护额外配置)</li>
<li><span class="aigc">表声明“怎么跑”，仓库提供“有什么”；两边相互核对。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜测试计划怎样从一张表生成</summary>
<p>我们可以稍稍换一种做法：在 <code>docs/testing.md</code> 中维护一张表，让它成为测试策略的唯一事实来源（Single Source of Truth）。</p>
<table><thead><tr><th>Scope</th><th>Level</th><th>Runner</th><th>Args</th><th>Metadata</th></tr></thead><tbody><tr><td>crates/*</td><td>unit</td><td>cargo-test</td><td>--workspace</td><td>fast</td></tr><tr><td>packages/*</td><td>unit</td><td>bun-test</td><td></td><td>fast</td></tr><tr><td>tests/modules/*</td><td>module</td><td>script</td><td></td><td>isolated</td></tr><tr><td>tests/system/*</td><td>system</td><td>qemu-test</td><td></td><td>requires-vm</td></tr></tbody></table>
<p>Scope 表示规则覆盖哪些目录，Level 表示测试层级，Runner 和 Args 描述如何执行，Metadata 则记录“运行很快”“需要隔离”“依赖虚拟机”等属性。人可以阅读这份文档，Agent 可以维护它，执行器可以直接解析它生成执行计划，CI 可以检查它与仓库是否一致。机器可读和人类可读，并不一定要分成两份文件。</p>
</details>
</section>

他以 Rust 项目为例。选中哪些 crate？做哪一级测试？由什么执行器跑，带什么参数？若还想区别快速测试、需要隔离的测试，就再加标签。表不够用，还可以扩充这套小语言。投影里的 `cargo-test` 等是说明表怎样读的例子，他特意说，自己的项目实际并不是照这个样子跑的。

多加一个测试，开发者就多填一条规则。后来的人打开文档，能知道系统究竟要做哪些测试、各自怎样做。09:22 左右他翻回目录页：规模大了，哪怕先写的是命令，迟早还要另找地方解释它。解释和 `justfile` 互相依赖，模型一回只听进去一半，改完一边忘掉另一边，就开始失真。09:39 左右他又把表翻回来。让同一份表既能读又能执行，省下的是两份策略之间的同步，不是省掉执行器。

### 09:58–12:33　为什么为了一次提交，要先多做一些工作？

表还可以往下编译。老师说，背后有个统一框架，不只处理这一种文档。表里登记每条测试，另写规则选出何时要跑哪些：例如提交之前，某个标签下的单元测试要先全部跑完；合并请求要进主线，CI 得跑完一轮完整的系统测试。

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">Single Source of Truth</h4><time class="recording">10:01</time></header>
<div class="slide-copy">
<h5>人和机器共用同一份描述</h5>
<ul>
<li>人可以阅读，Agent 可以维护，CI 可以验证，执行器可以直接消费</li>
<li><span class="aigc">从表导出执行计划，CI 与本地复用同一入口。</span></li>
<li><span class="aigc">历史上的相似思路：Knuth 与 Levy 的 <a href="https://www-cs-faculty.stanford.edu/~knuth/cweb.html">CWEB</a>，从同一份源文件导出程序与文档。</span></li>
</ul>
<h5>让 CI 能发现“没写在表里的东西”</h5>
<ul>
<li><span class="aigc">独立扫描仓库，再核对：新测试被规则覆盖了吗？旧规则失效了吗？</span></li>
<li><span class="aigc">只遍历表里的 Scope，会把整片未登记的测试一起漏掉。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜漏登测试为什么也能全绿</summary>
<p>这里的关键是 Registry ↔ Repository 的双向核对。表声明“应该怎样跑”，仓库提供“实际有什么”。不仅要检查表里的路径是否还存在，还要独立扫描仓库，检查新加入的测试是否被登记。假如执行器只遍历表中出现的路径，那整片没登记的测试就会悄悄消失，CI 仍然一片绿色。</p>
<p>Agent 的局限在这里很具体：它擅长补全一种常见组织形式，却未必主动重新设计信息的归属和反馈方式。弥补这个缺口，不能只说“请更聪明一些”，而要把约束变成它能看到、能检查的对象。例如要求新增测试必须登记，运行仓库与注册表的一致性检查，让遗漏产生明确失败。人的架构判断由此变成 Agent 可以持续维护的机制。</p>
</details>
</section>

平常添一个提交钩子可能就多出一份 YAML，再配一次 CI 又多一个 `.github` 目录。他不喜欢项目规则从一开始就和某家平台绑在一起，更愿意先用项目自己的词汇把标签和要求写在一起。往下生成别的系统要吃的规则都可以。他觉得这和 Bazel 一类构建系统的思路有相通之处，并不是说现场已经把表接到了 Bazel 上。

11:33 以后页面几次在复习、目录和表格之间切换。嘴上都说要有单元、模块、系统测试，真正做起来却有好多种安排。要见过足够多的系统、吃过维护的亏，才会对差别有感觉。投影片紫字还多追了一步：**如果执行器只认表，谁会发现没进表的测试？** 这是课件和附录对设计的补充。

他把这种难处叫作反馈来得太慢。训练时希望模型尽快把眼前任务做完；工程师却可能先花不少时间和 token 建基础设施，或者接进别人已有的设施。今天慢下来，过很久才看得出一个大项目好不好维护。先后两笔账，给出的激励并不一样。

## 能不能不等程序跑错，先证明它？

### 12:33–15:18　调试能找到缺陷，能证明一个也没有吗？

切换课件时，编辑器短暂露出原稿。上面那张表真的是竖线隔开的 Markdown；下面还留着一条给模型的问题。

<figure class="demo" id="d02" data-time="12:34" title="换节时露出的测试策略原稿">
<img src="assets/screen/d02.webp" width="363" height="176" alt="编辑器里是 Markdown 表，下面写了 Registry 与 Repository 双向同步、单一事实来源，以及一行双括号批注。" />
<samp>docs/testing.md　Scope | Level | Runner | Args | Metadata<br />[[评价一下Agent的局限，以及Agent如何补上这种能力？]]</samp>
</figure>

老师接过上一讲引过的 Dijkstra 那句话：测试可以显示错误存在，却不能一般性地显示错误不存在。找到一个修一个，质量当然会提高。可要是把要求提高到“证明它是对的”呢？

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">形式化方法</h4><time class="recording">12:45</time></header>
<div class="slide-copy">
<blockquote>
<p>Instead of debugging a program, one should prove that it meets its specifications, and this proof should be checked by a computer program. For this to be possible, formal systems are required in which it is easy to write proofs. There is a good prospect of doing this, because we can require the computer to do much more work in checking each step than a human is willing to do. Therefore, the steps can be bigger than with present formal systems. </p>
</blockquote>
<ul>
<li><span class="aigc">1962，McCarthy：用数学规格描述计算；证明还应能由计算机检查。<a href="https://www-formal.stanford.edu/jmc/towards/node6.html">原文</a></span></li>
<li><span class="aigc">1949，Turing：在 <em>Checking a Large Routine</em> 中论证阶乘程序的正确性与终止性。<a href="https://turingarchive.kings.cam.ac.uk/checking-large-routine">原始档案</a></span></li>
<li><span class="aigc">1947，Goldstine / von Neumann：用流程图组织程序，把控制流明确画出来。原始报告</span><ul>
<li>Dijkstra 那个著名的 “Testing shows the presence, not the absence of bugs.” 已经是 1970 年了</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么要用机器检查证明</summary>
<p>测试可以揭示 bug 的存在，通常却不能证明 bug 不存在。跑过一万个输入，仍然可能漏掉第一万零一个。那么，能不能像证明数学定理一样，证明程序符合规格？</p>
<p>这个愿望几乎与计算机本身一样古老。1949 年，Turing 已经讨论过如何检查一个程序；McCarthy 在 1960 年代提出，不仅应该证明程序满足规格，证明本身也应该交给计算机检查。Floyd 在 1967 年的工作中把断言放到控制流上，Hoare 在 1969 年进一步给出程序推理的公理化框架。它们共同指向一个大胆的想法：程序执行有明确规则，因而程序性质也可以成为演绎推理的对象。参见 <a href="https://turingarchive.kings.cam.ac.uk/checking-large-routine">Turing 的原始档案</a>、<a href="https://www-formal.stanford.edu/jmc/towards/node6.html">McCarthy 的论述</a>和 <a href="https://sites.cs.ucsb.edu/~kemm/courses/cs266/acmhoare69.pdf">Hoare 的论文</a>。</p>
</details>
</section>

从大二调 NEMU，到做内核、数据库的重写引擎，同学可能已经默认：复杂系统必定有 bug。人也好，Agent 也好，先堆十万行能跑起来的代码，大致有个样子，再用测试让它更对一点。早期做计算的人倒没有都接受这个前提。

13:47 左右，他选中整段英文，又退回去只划一句。先问这是谁的话，再认出 John McCarthy。主张有两层：别只调程序，应该证明它满足自己的规格；这份证明还该由计算机检查。要让这件事成真，就得有一套方便写证明的形式系统。机器肯替我们检查比人愿意检查的更多的细节，人写下的一步才可以跨得大一点。

“在哪门课学过怎么证明？”课堂上接下去的答案是离散数学。他拿五个学分的课开玩笑：每个字都听懂了，面对一个看起来简单得不得了的题，却无从下手。好不容易过了这关，终于又可以去赶一个能跑的游戏，谁愿意回头天天写证明？

### 15:18–16:51　自然数能从规则长出来，程序呢？

从 McCarthy 往前翻到 Turing、von Neumann 那一代，老师想问的是：能否把程序看成一个像自然数那样严格的数学对象？他在黑板上从零开始。零是自然数；已经有了一个自然数，它的后继还是自然数。于是有了零加一，再加一，还能一路造下去。

<figure class="demo" id="d03" data-time="16:28" title="同一个自然数，两种记号">
<img src="assets/screen/d03.webp" width="144" height="117" alt="黑板上从零往右连续加一，下面分两行给这些对象起名字。" />
<samp>板书读法：0、0 + 1、(0 + 1) + 1。最后一个对象，十进制记作 <strong>2</strong>，二进制记作 <strong>10</strong>。</samp>
</figure>

先有对象，再给它起名字。从零往后两次，十进制写成 2，二进制写成 10，换了记法没换掉那个数。继续定义运算、递归函数，大家就可以像在初中证明 $x^2+2x+1=(x+1)^2$ 那样，依据规则推导。这里用的是 Peano 算术的直观入口，并不是黑板上的两句话就列全了公理。

### 16:51–18:43　Hoare 为什么在程序设计论文里提几何？

从逻辑和数学走过来的研究者，很早就在试这条路。他点出 Tony Hoare，想让大家看看原论文的标题有多大。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">形式化方法 (cont'd)</h4><time class="recording">16:56</time></header>
<div class="slide-copy">
<blockquote>
<p>Computer programming is an exact science in that all the properties of a program and all the consequences of executing it in any given environment can, in principle, be found out from the text of the program itself by means of purely deductive reasoning.</p>
</blockquote>
<ul>
<li>An Axiomatic Basis for Computer Programming (1969, C. A. R. Hoare)</li>
<li>
<p>更早的 Assigning meanings to programs (1967, Robert W. Floyd)</p>
</li>
<li>
<p><span class="aigc">1967，Floyd：在控制流上放断言，用局部推理保证整体正确。论文</span></p>
</li>
<li><span class="aigc">1969，Hoare：给赋值、顺序执行、循环建立可组合的推理规则。<a href="https://sites.cs.ucsb.edu/~kemm/courses/cs266/acmhoare69.pdf">论文</a></span></li>
</ul>
</div>
</section>

17:15 左右他退出投影，在终端的文件列表里缩小范围，打开本地阅读稿。标题是要给计算机程序设计打下公理化基础。他沿着摘要读到，采用的技术最初用在几何研究里。

<figure class="demo" id="d04" data-time="17:51" title="Hoare 把程序推理比作几何">
<img src="assets/screen/d04.webp" width="727" height="55" alt="本地阅读器显示论文标题，摘要首句中的几何研究方法被选中。" />
<samp>An Axiomatic Basis for Computer Programming<br />… techniques which were first applied in the study of <strong>geometry</strong> …</samp>
</figure>

平面几何是怎么做的？几条公理，若干允许的推理规则，接下来每一步都能交代依据。往下翻，他说也没有想象中那么多陌生的东西。屏幕扫过证明的段落，在几张表之间上下找，停到第一张表。

<figure class="demo" id="d05" data-time="18:12" title="从 Table I 认出熟悉的规则">
<img src="assets/screen/d05.webp" width="620" height="323" alt="论文中的算术公理表。上半是加法与乘法的交换、结合和分配，末尾有加零、乘零与乘一。" />
<samp>A1　x + y = y + x<br />A7　x + 0 = x　　A8　x × 0 = 0　　A9　x × 1 = x</samp>
</figure>

加法和乘法的交换律、结合律、分配律，许多同学都认得。这篇不长的文章却开出了一条很长的研究路线。老师接着半开玩笑地问，它是不是也把人往难走的方向带了一点？他后面要介绍的另一条路，对程序员来说可能更顺手。

### 18:43–20:46　循环退出的那一刻，白捡了什么条件？

论文关掉，投影在引文和三元组之间切了几下。老师把一段程序看作状态转移。输入不同，可以有不同输出；若执行还要读外面的输入，同一状态也可以因这次读到的值不同而往不同处走。要谈证明，不能只挑其中一次行为来讲。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">Hoare 三元组</h4><time class="recording">18:45</time></header>
<div class="slide-copy">
<h5>给一段程序写下可以推导的 Formal Specification</h5>
<ul>
<li><span class="aigc">从满足 <code class="language-math math-inline">P</code> 的状态出发，若程序终止，则结果满足 <code class="language-math math-inline">Q</code>。<a href="https://sites.cs.ucsb.edu/~kemm/courses/cs266/acmhoare69.pdf">Hoare，1969</a></span></li>
</ul>
<figure class="art" id="p07-art" title="三元组中的终止条件"><img alt="前置条件 x 等于 n，执行 x 自增一，正常终止时 x 等于 n 加一。这里用的是数学整数。" height="720" src="assets/slides/p07.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜如果终止这四个字在限制什么</summary>
<p>Hoare 三元组把问题写成：</p>
<p><code class="language-math math-inline">\{P\}\ C\ \{Q\}</code></p>
<p>其中，<code class="language-math math-inline">P</code> 是前置条件，<code class="language-math math-inline">C</code> 是程序，<code class="language-math math-inline">Q</code> 是后置条件。它表达的是：从满足 <code class="language-math math-inline">P</code> 的状态开始执行 <code class="language-math math-inline">C</code>，如果执行终止，那么结束状态满足 <code class="language-math math-inline">Q</code>。例如，在数学整数上，从 <code class="language-math math-inline">x = 4</code> 出发执行 <code>x := x + 1</code>，就可以推出 <code class="language-math math-inline">x = 5</code>。如果讨论的是真实机器整数，还必须把溢出等规则纳入语义。</p>
<p>“如果终止”不能偷偷省略。部分正确性说明程序结束时结果正确；总正确性还需要证明它确实会结束。一个永远不返回的排序程序，不能因为从未返回错误结果，就算实现了我们想要的排序功能。</p>
</details>
</section>

在程序前面约定起点必须满足什么，再问执行完能推出什么。注意他补上的限制：**程序得终止，才有这里说的结束状态。** 顺序执行可以把前一段的结论接到后一段的前提上。若说执行后的结果就是执行出来的结果，他自己也笑这是句废话。困难在于 `while`：眼下并不知道它会转几圈。

<figure class="demo" id="d06" data-time="20:40" title="循环外面能直接写哪一句">
<img src="assets/screen/d06.webp" width="136" height="78" alt="黑板上写出 while 条件、循环体及退出后的否定断言，括号圈着循环本身。" />
<samp>按板书整理：while (cond) { P; }<br />顺着条件为假这条边离开：<strong>assert(!cond)</strong></samp>
</figure>

沿着循环条件变假这条路走出来，马上能写下 `!cond`。但只知道不再循环，哪够知道算得对不对？还得找到一句关于状态的话，进去时对，每执行一轮到下一次检查条件时又对。把它和退出时的条件合在一起，才有可能推出真正想要的结论。板书里用字母代指循环体，别把它误读成上一页的前置条件。

### 20:46–23:59　树转了一次，哪根指针最容易忘记改？

这套推理要细讲可以讲上半天，他只要求先抓住不变式。比如在数学整数上，已经知道 $x>0$，做一次自增，仍能推出 $x>0$。掌握一段的前后关系，就能往前往后接。要是把它用在一份真的数据结构程序上呢？

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">你需要一个好的 Invariant</h4><time class="recording">21:00</time></header>
<div class="slide-copy">
<h5>程序的数学性质，可以成为证明的目标</h5>
<ul>
<li>数组不会越界 (指针不会飘飞)</li>
<li>数据结构不会损坏</li>
<li>……</li>
</ul>
<h5>用一个命题，概括任意多轮执行</h5>
<ul>
<li><span class="aigc">初始化：<code class="language-math math-inline">P \Rightarrow I</code>。</span></li>
<li><span class="aigc">保持：<code class="language-math math-inline">\{I \land B\}\ C\ \{I\}</code>；每次循环体执行后，<code class="language-math math-inline">I</code> 仍成立。</span></li>
<li><span class="aigc">退出：<code class="language-math math-inline">I \land \neg B \Rightarrow Q</code>；条件 <code class="language-math math-inline">B</code> 不再成立时，不变式足以推出目标。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜任意多轮循环怎样用有限步说明</summary>
<p>数组不会越界、指针不会指向非法位置、数据结构始终满足约束，都可以写成数学性质。难点在于找到合适的规格和证明，而不是在代码旁边加一句“已验证”。这也不意味着存在一个万能算法，可以自动判断任意程序的任意性质。</p>
<p>循环可能执行任意多次，我们如何用有限篇幅证明它？常见办法是寻找不变式（invariant）：一个在循环开始前成立、每次执行循环体后仍然成立的命题。</p>
<p>设循环条件为 <code class="language-math math-inline">B</code>，循环体为 <code class="language-math math-inline">C</code>，不变式为 <code class="language-math math-inline">I</code>。证明分成三步：初始条件能推出 <code class="language-math math-inline">I</code>；在 <code class="language-math math-inline">I</code> 与 <code class="language-math math-inline">B</code> 成立时执行 <code class="language-math math-inline">C</code>，仍然得到 <code class="language-math math-inline">I</code>；退出循环时，<code class="language-math math-inline">I</code> 与 <code class="language-math math-inline">\neg B</code> 一起推出目标。我们没有逐次枚举所有循环，而是找到了一条能贯穿任意多轮执行的规律。</p>
</details>
</section>

他提醒大家，今天的题目是软件质量保障。黑板上画出一棵搜索树，根上写 5，左边更小，右边是 9，再往下有 7 和 10。现在每个节点还要存一个 `parent`。做平衡调整时需要旋转，一头接上了，反向的指针却还留在原处。谁第一次不用照书就能保证自己不会把树扯坏？

有经验的人往往会加很多断言。先省掉空指针的判断，假设现在讨论的父节点确实存在。拿任意一个这样的节点 `p`，沿 `parent` 上去，再从左边或右边走回来，至少有一个方向必须能回到 `p`。一旋转把父指针指向了下面，就可能当场被抓住。还可以另查左孩子的值比自己小。**这是两种检查：边有没有接对，值有没有排对。** 只比较直连的两个值，也还没有检查整棵子树的有序性。

### 23:59–25:37　没写断言的语句也在提要求吗？

哪怕只写一句 `return p / q;`，对除法也已经有个隐含要求：分母不能是零。要说程序不该崩溃，访问指针时也得有依据。老师在刚才那棵树旁边把除法的要求补了上去。

<figure class="demo" id="d07" data-time="24:45" title="三处断言：除法、回指和键值">
<img src="assets/screen/d07.webp" width="364" height="131" alt="左边给除法补非零条件；中间是根为 5 的搜索树；右边检查父节点是否仍有一条边指回来，以及节点和左孩子的大小关系。" />
<samp>板书整理，省去空指针的前提检查：<br />assert(q != 0);　return p / q;<br />p→parent→left == p <strong>||</strong> p→parent→right == p<br />p→val &gt; p→left→val</samp>
</figure>

普通断言到了这里，检查的是这一次执行的当前状态。那能不能说一些关于“从开始到现在”的事？理论上可以让状态里另带一个列表，记下走过的语句，再对这份历史提要求。需要怎样的历史取决于性质，不是非要在实际程序里永远保存整个列表。

如果把这些表达得出来的数学性质都证下来，程序就可以连着证明一同交出去。老师说这是个很美的愿景。只是在编程语言和软件迅速发展的那些年，要求每份程序都配一份证明，多少有些生不逢时。

### 25:37–28:38　只剩名字和一个数，怎么知道谁过了半？

投影换成了几行投票程序。老师让大家想象手里只有一张写着名字的纸和一个计数器，选票一张张送过来。他起先顺口说找票最多的人，随后把条件收紧到**有一个人得票严格超过一半**。这两道题不一样。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">说起来容易，证明起来可难了……</h4><time class="recording">25:42</time></header>
<div class="slide-copy">
<h5>找出票数严格超过一半的选项</h5>
<ul>
<li><span class="aigc">选票逐张到来，只保存候选人 <code>candidate</code> 和计数 <code>cnt</code>。</span></li>
<li><span class="aigc">相同票累加，不同票抵消；<code>cnt</code> 是抵消后的余量，并非实际票数。</span></li>
</ul>
<pre><code class="language-python">candidate, cnt = None, 0
for vote in votes:
    if cnt == 0:
        candidate = vote
    if vote == candidate: cnt += 1
    else: cnt -= 1
</code></pre>
<p><span class="aigc">Boyer–Moore，1980 年提出：算法源于为容错系统形式化“多数”的需求。<a href="https://www.cs.utexas.edu/~boyer/mjrty.pdf">作者原文</a></span></p>
<ul>
<li>如果是数据结构、指针、算法、……</li>
<li>形式化方法更多用来 “证明算法” 而不是 “证明软件” (因为 PhD 无法 scale 嘛)</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜抵消后的余量怎样保住多数</summary>
<p>看一个班级投票的例子：如果有一个选项得到严格超过一半的票，怎样只用一个候选人和一个计数器找到它？Boyer–Moore 多数投票算法的核心非常短：</p>
<pre><code class="language-python">candidate, cnt = None, 0
for vote in votes:
    if cnt == 0:
        candidate = vote
    if vote == candidate:
        cnt += 1
    else:
        cnt -= 1
</code></pre>
<p>看起来有些神奇：遇到相同选项就加一，不同就减一，计数归零后换候选人。为什么最后留下的一定是多数？<code>cnt</code> 显然不是候选人的真实得票数。</p>
<p>真正的不变式是：<strong>已经读过的所有票，都可以分成若干对选项不同的票，以及 <code>cnt</code> 张全部投给 <code>candidate</code> 的剩余票。</strong> 初始没有票，这个命题成立。新票与候选人相同，就加入剩余票；新票不同，就与一张剩余票配成一对；没有剩余票时，新票自己成为新的候选人。每一步都保持这个分解。</p>
<p>再看多数的性质。如果某个选项的票数严格超过其他选项票数之和，删掉一对不同的票，无法消除它的优势：这对票至多包含一张多数票。如果包含一张，多数票和其他票各少一张；如果不包含，多数的优势反而扩大。于是，把那些不同选项的票对全部抵消后，严格多数仍然必须留下。根据不变式，剩余票全属于 <code>candidate</code>，所以它就是要找的答案。</p>
<p>这里的前提“存在严格多数”很重要。如果没有这个保证，第一遍只能产生候选人，还要第二遍统计它是否真的超过一半。例如 <code>A, B, C</code> 最后留下 <code>C</code>，但它并不是多数。证明不仅告诉我们代码为什么正确，还准确指出了它在什么条件下正确。算法及其机械证明的背景可参见 <a href="https://www.cs.utexas.edu/~boyer/mjrty.pdf">Boyer 与 Moore 的原文</a>。</p>
<p>这个例子的巧妙之处，是把不断变化的计数器解释成“抵消后的余量”。代码只有几行，找到这个解释却需要理解。把同样的工作扩展到复杂指针、内存分配器和整个操作系统，证明成本就很快超过了普通项目能承受的范围。</p>
</details>
</section>

同名加一，异名减一。26:11 左右他说到“负一或者零”时立刻改口：**到零。归零后的下一张票，才让你换名字。** 看程序的两个 `if`：先换成手上新来的名字，接着这张票就和新名字相同，所以计数变成一。不是把刚才那张抵消掉的票再用一遍。

如果确有严格多数，最后留下的名字就是答案。现在请你证明。到了循环中间，能读出的只有“手上是谁、还剩几”。前面来过多少人、顺序怎样、谁跟谁抵掉了，全丢了。老师把程序叫作一种有损压缩。要用一句循环不变式，把所有可能走到这个状态的历史都概括进去，这才是难处。这里他把问题留给大家；**逐对抵消的论证在这一页的讲义里**，不是他在黑板上又完成了一遍证明。

27:13 左右他快速退到不变式和三元组，又翻回来。连平衡树、红黑树的正确性都可以催生新的逻辑，论证比另一套体系稍微方便一点，就可能是研究成果。可刚被离散数学折磨过的程序员，会为手上的树再学一套逻辑吗？他说早期研究把路带偏，指的主要是这种人力成本，不是否定理论的漂亮。那时很难再复制一批博士；今天复制模型权重就可能多一份高水平的推理能力。这是他对成本变化的判断。

## 换程序员熟悉的办法：把每一步都走一遍

### 28:38–31:08　解释器也能用来做证明吗？

投票页和状态机页刚来回切了一次。老师说，另一路研究把数理逻辑和很暴力的办法结合起来，反倒容易被程序员接受，做这条路的人也拿到了图灵奖。既然什么都可以看成状态机，为什么不能靠算力把程序的行为算完？

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">Everything Is a State Machine</h4><time class="recording">29:05</time></header>
<div class="slide-copy">
<h5>逻辑对程序员来说还是太困难了</h5>
<ul>
<li>不如 Everything is a state machine.<ul>
<li>这其实是 Computer Science 里的 first principle</li>
<li>编程语言的 operational semantics 就是建立在 state transition 上的</li>
</ul>
</li>
</ul>
<h5>穷举为什么也能成为证明？</h5>
<ul>
<li><span class="aigc">对有限状态模型，从初态开始加入所有后继，直到不再发现新状态。</span></li>
<li><span class="aigc">得到的集合 <code class="language-math math-inline">R</code> 包含初态，且对转移封闭；若其中没有坏状态，就证明了模型的安全性。</span></li>
<li><span class="aigc">“所有可达状态都属于 <code class="language-math math-inline">R</code>”，本身就是一个归纳不变式。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一次执行为什么可以画成图</summary>
<p>如果手工寻找逻辑证明太难，还可以换个角度：程序就是状态机。状态包含变量、内存、各线程执行到哪里；执行一步，就是从一个状态转移到另一个状态。编程语言的操作语义（operational semantics）正是在描述这样的转移规则。</p>
<p>对一个有限状态模型，可以从初始状态出发，不断加入所有可能的后继，直到不再出现新状态。如果所有可达状态都满足安全性质，就完成了这个模型上的证明。这就是模型检查（model checking）最直观的出发点：用穷举证明。</p>
</details>
</section>

他在黑板上写一个初始状态。执行 `x = 1`，下一步就知道 `x` 是 1。写个解释器照做不难。麻烦出在下一行：`y = int(input())`。外面可以送来 0、1、负一……哪怕只允许负十到十，也一下冒出一批可能的后继。**给定这次输入，计算仍可以是确定的；验证的人却要对所有允许的输入交代。**

假如先不计代价，把整张图构造出来，在需要检查的每个状态上放断言。比如要求读进来的 `y` 为正，沿 0 那条边走一次就知道不行。这比重温整套几何式公理推导，心里的负担小多了。

<figure class="demo" id="d08" data-time="31:04" title="一条读入语句让状态分叉">
<img src="assets/screen/d08.webp" width="185" height="127" alt="写完 x 等于 1 后，输入 y 的动作产生多个后继；旁边写着要求 y 大于零的断言。" />
<samp>板书读法：x = 1 → y = int(input()) → 分出多种 y；逐个查 <strong>assert(y &gt; 0)</strong>。</samp>
</figure>

若真能穷尽状态空间，没有哪个可达状态触犯检查，得出的也是证明。这里的“尽”是关键。可以在有环的图上把所有可达状态查全，并不需要真的把一条环绕无穷多圈。

### 31:08–32:11　每一次读写都原子，为什么还要枚举调度？

他选中一段熟悉的代码。每个线程都在做同一件事：给共享的和加一。问同学们，最后能得到多奇怪的数？

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">Prove by Brute Force</h4><time class="recording">31:12</time></header>
<div class="slide-copy">
<h5>两个线程，各自加一</h5>
<ul>
<li><span class="aigc">设 <code>sum</code> 是初始化为 0 的 <code>atomic_int</code>，两个线程运行 <code>T_sum</code>，<code>N = 1</code>。</span></li>
<li><span class="aigc">采用顺序一致的原子读写；希望两个线程结束后 <code>sum == 2</code>。</span></li>
</ul>
<pre><code class="language-c">void T_sum() {
    for (int i = 0; i &lt; N; i++) {
        int t = atomic_load(&amp;sum);
        t++;
        atomic_store(&amp;sum, t);
    }
}
</code></pre>
</div>
<details><summary>附录 · 讲义原文｜两个线程分别加一，最后为什么只剩一</summary>
<p>上一讲的并发计数器，可以拿来做一个很小的模型。假设 <code>sum</code> 是初值为 0 的原子整数，两个线程各运行一次下面的循环，即 <code>N = 1</code>，原子读写采用顺序一致语义：</p>
<pre><code class="language-c">void T_sum() {
    for (int i = 0; i &lt; N; i++) {
        int t = atomic_load(&amp;sum);
        t++;
        atomic_store(&amp;sum, t);
    }
}
</code></pre>
<p>我们的要求是：两个线程结束后，<code>sum == 2</code>。但存在这样的执行：线程 A 读到 0，线程 B 也读到 0；A 在自己的局部变量中算出 1，B 也算出 1；两者先后把 1 写回。最终结果是 1。</p>
<p>模型检查器可以系统地探索这些交错，并给出通向错误状态的轨迹。修复方案可以是把加一变成一个原子的读改写操作，也可以用锁保护整个过程；随后应针对修复后的转移规则重新检查性质。这里的小模型并没有顺带证明任意线程数、任意循环次数下的全部性质，它准确回答的是我们交给它的模型问题。</p>
</details>
</section>

**屏幕和口头在谈两种规模。** 屏幕固定两个线程、每个一次，希望结果是 2。读、在本地加、写回，却不是一整步。两人都先读到 0，随后就可能各自写回 1。附录列出了这个反例。

老师口头想起的是他在别的课举过的例子：许多线程，每个都加许多次，竟然也可能由一种很别扭的调度把末值压到 2。他没有在这里列出那套调度。别把“最后可能是 2”听成屏幕上的小程序“总该是 2”，也不要把口头的“不管多少”推广到只有一个线程这样的边界。

起初一段顺序执行，还好办。一到并发处，每个状态下面都可能选 T1 执行一步，也可能选 T2；接下去又能选。黑板上几下就画出一片岔路，这就是状态空间爆炸。

### 32:11–32:54　状态太多以后，还能怎样搜？

从概念上说，程序员知道怎样写一个能执行一步的解释器；若把每一种允许的下一步都接起来，穷举的原理就有了。问题是下一张图有多大。随后几十年的研究都在想办法。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">状态爆炸：改变表示方法</h4><time class="recording">32:15</time></header>
<div class="slide-copy">
<h5>1981–1982：把验证变成算法</h5>
<ul>
<li><span class="aigc">Clarke–Emerson、Queille–Sifakis：给出有限状态模型和时序性质，由算法检查是否满足。创始人的回顾</span></li>
<li><span class="aigc">组件数量线性增长，组合状态数却可能指数增长。</span></li>
</ul>
<h5>1990：Symbolic Model Checking</h5>
<ul>
<li><span class="aigc">用布尔公式表示一整组状态，用二叉决策图（BDD）对状态集合与转移关系做运算。<a href="https://www.cis.upenn.edu/~lee/04cis700/papers/BCM%2B90.pdf">Burch 等，1990</a></span></li>
<li><span class="aigc">论文标题就是 <em><code class="language-math math-inline">10^{20}</code> States and Beyond</em>：状态数量巨大，表示它所需的数据却可能很小。</span></li>
<li><span class="aigc">这种压缩依赖问题结构；状态爆炸没有因此消失。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜穷举封闭与符号表示</summary>
<p>为什么完整穷举能算证明，而多跑几次测试通常不算？区别在于是否已经覆盖全部允许行为。设探索得到的状态集合为 <code class="language-math math-inline">R</code>：它包含初态，而且对转移封闭，也就是其中任意状态的任意后继仍在 <code class="language-math math-inline">R</code> 中。于是“所有可达状态都在 <code class="language-math math-inline">R</code> 中”本身就是一个归纳不变式。只要 <code class="language-math math-inline">R</code> 中没有坏状态，坏状态就不可达。</p>
<p>麻烦是状态爆炸：多个组件各有一些状态，组合起来的状态数可能成指数增长。因此，模型检查的发展很大程度上是在改变“如何表示和搜索这些状态”。符号模型检查用布尔公式、二叉决策图等结构表示一整组状态，不必逐个存储；有界模型检查把“是否存在至多若干步就出错的执行”编码成 SAT，即布尔可满足性问题。后者找到解就得到反例，但在某个步数界限内无解，还不能自动推广到任意长度。经典论文 <a href="https://www.cis.upenn.edu/~lee/04cis700/papers/BCM%2B90.pdf">Symbolic Model Checking: 10²⁰ States and Beyond</a> 的标题，就体现了改变表示方法的力量。</p>
</details>
</section>

<figure class="demo" id="d09" data-time="32:25" title="换成并发，分叉来自调度">
<img src="assets/screen/d09.webp" width="221" height="132" alt="板书右侧是从一个执行点不断向下展开的调度树，越往下选择越多。" />
<samp>分支读法：下一步可以给 <strong>T1</strong>，也可以给 <strong>T2</strong>；下一层还得再选。</samp>
</figure>

他一面指着不断长枝的树，一面说，里面有不少听起来只像做软件工程研究的人才知道的办法，值得给大家讲讲。屏幕已经列出用布尔公式表示一群状态的做法，老师没有按年代逐项讲解。

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">从找反例到找不变式</h4><time class="recording">32:45</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速回翻：</strong>此页多次短暂出现，未逐项讲解。</p>
<h5>1999：把有限步执行交给 SAT</h5>
<ul>
<li><span class="aigc">Bounded Model Checking：把“是否存在 <code class="language-math math-inline">k</code> 步以内的错误执行”编码为布尔可满足性问题。<a href="https://cca.informatik.uni-freiburg.de/papers/BiereCimattiClarkeZhu-TACAS99.pdf">Biere 等，1999</a></span></li>
<li><span class="aigc">找到解，就得到反例；在这个界内无解，还不能推出任意长度都安全。</span></li>
</ul>
<h5>让反例指导下一步推理</h5>
<ul>
<li><span class="aigc">CEGAR（2000）：先检查粗抽象；若反例在具体模型中不可能发生，就补回导致误报的细节。<a href="https://www.cs.cmu.edu/~emc/papers/Conference%20Papers/Counterexample-guided%20Abstraction%20Refinement.pdf">原论文</a></span></li>
<li><span class="aigc">IC3（2011）：逐步生成归纳引理，得到足以证明安全的不变式，或者一条反例。<a href="https://theory.stanford.edu/~arbrad/papers/IC3.pdf">Bradley</a></span></li>
<li><span class="aigc">前面要求程序员想出的 invariant，也成为了算法搜索的对象。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样让反例帮助搜索证明</summary>
<p>另一个方向是让搜索帮助发现证明。粗略模型可能包含真实系统中不可能出现的反例，这时可以补回必要细节，再继续检查；也可以逐步生成归纳引理，排除一批不可能到达的坏状态。<a href="https://theory.stanford.edu/~arbrad/papers/IC3.pdf">IC3 的论文</a>展示了后一种思路。前面要求程序员费劲想出的 invariant，也可以成为算法搜索的产物。</p>
</details>
</section>

**这页确实出现过。** 32:42–32:49 间，两页来回滑动，32:45 能看到完整一页。把搜索限制在若干步内、拿反例修正过粗的抽象、请算法帮忙找不变式，是页上的三种思路；没有在这几秒内演算 SAT、CEGAR 或 IC3。接着他切回编辑器，下面三个小标题恰好说明往后看的是三个不同层次。

<figure class="demo" id="d10" data-time="32:53" title="从投屏原稿区分三条路线">
<img src="assets/screen/d10.webp" width="364" height="295" alt="源稿依次写 Model-based、Path-based、Proof-based。双括号要求补模型检查进展、TLA+ 案例图和路径图。" />
<samp>Model-based: <strong>TLA+</strong><br />Path-based: <strong>KLEE</strong><br />Proof-based: <strong>CompCert 和 seL4</strong></samp>
</figure>

## 一张图查完了，售货机就不会出错了吗？

### 32:54–36:28　先把一台机器缩到能画在黑板上

老师拉动黑板，发现刚才画的图还在。先把 Hoare 三元组搁一边。想暴力验证，一个程序却大到根本查不完，可不可以只拿出它最要紧的逻辑？

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">但人类从未放弃过 “证明”</h4><time class="recording">33:00</time></header>
<div class="slide-copy">
<p class="class-note"><strong>同名页一 · 看模型。</strong>投影举两阶段提交，黑板另画售货机。</p>
<h5>Model-Based: TLA+</h5>
<ul>
<li>The existence of refinement mapping：简化模型的正确性一定可以通向真实系统，<span class="aigc">桥梁是 refinement：把实现的每一步映射为模型的一步（或停顿），再把性质带回实现。</span></li>
</ul>
<figure class="art" id="p14-art" title="两阶段提交：从具体状态看抽象一致性"><img alt="左栏是六位参与者向协调者发 Prepared；中栏只观察是否有人提交而另有人中止；右栏注明该有限模型的 TLC 检查涉及 50,816 个可达状态。" height="720" src="assets/slides/p14.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜怎样把模型的保证传给实现</summary>
<p>人类从未放弃过把证明带进真实软件，只是选择了不同的切入点。</p>
<p>TLA+ 从模型出发。以事务提交为例，我们关心的核心问题可以是：参与者是否可能出现一个已经提交、另一个已经中止的矛盾结果？建模时先描述参与者状态、消息和允许的转移，再检查一致性性质。模型暂时不需要包含网络库怎样分配缓冲区、日志怎样格式化等实现细节，因而有机会把精力集中在协议本身。</p>
<p>但简化模型正确，为什么能说明真实系统正确？中间需要一座桥，叫 refinement（精化）：说明具体系统的行为如何对应到抽象模型的行为。一个具体步骤可能对应模型中的一步，也可能只是抽象状态不变的“停顿”；整体上必须保持要证明的关系。比如具体时钟每分钟变化一次，只观察小时数时，大多数步骤就表现为停顿。这类关系才让抽象层的性质能够约束具体层。参见 Lamport 的 <a href="https://lamport.azurewebsites.net/pubs/refinement.pdf">Refinement in State-Based Formalisms</a>；更深入的理论背景是 Abadi 与 Lamport 的 The Existence of Refinement Mappings。证明模型并不会自动补上实现与模型之间的这座桥。</p>
</details>
</section>

这是连续三张同名幻灯片里的第一张。投影是 TLA+ 的两阶段提交案例；图右边的 6 个参与者、50,816 个可达状态，是**课件引用的有限模型结果**，没有在教室里启动 TLC。老师走向黑板，讲的却是一台自动售货机。

现在的机器有图、有扫码，甚至可以刷脸。换回早一些的机器，正面有塞纸币的口，也有投硬币的口，还得留一个地方退币。他问同学们，多久没使过纸币了？光辨认一枚硬币，也许就有称重、核对重量对不对等一串逻辑。整个控制程序几千、上万行，早年的机器怎么穷举得动？

把纸币鉴别、称重的代码先拿走，只留下“已经收了多少”。开头是 0，收一元到 1，收五元到 5；在 5 的时候又收一元，就到 6。饮料只有几种价钱，还可以专门画出退币的状态，按键选择之后再回零。他一边画一边说，这只是很粗的画法，状态机还有许多建法。有限种售价本身并不限制一个人能投多少次钱，真建有限模型时还得限定或抽象余额。

要是能缩到几十、几百个状态，就可以在这张图上找路。把卡住、不能接受的情况圈出来，从初始点出发，广度优先也好，深度优先也好，看能不能走到坏点。能到，就交出那条路；把后继找全仍然到不了，才有相应的安全保证。他说，实际技术复杂得多，先这样理解。

### 36:28–38:46　证明了正确的模型，第一行却直接返回呢？

现在很高兴，拿到一个正确的模型，可以照着写售货机了。老师突然问：刚才做了什么取舍？**机器替你查的是模型，不是刚写的那份代码。** 如果第一行就是 `return`，打印出来的模型检查结果会因此变红吗？

把原来的问题分成两步。第一步，抽象规则本身能不能走到坏状态？第二步，实际程序有没有实现这些转移？即便核心控制逻辑能对上，辨认硬币时算重量的除法出了岔子，也可能让机器直接崩掉。前面的图没有替你检查那条除法。

<figure class="demo" id="d11" data-time="38:10" title="售货机模型与代码之间隔着一条线">
<img src="assets/screen/d11.webp" width="341" height="107" alt="左边是售货机草图，中间画余额状态和转移，右侧在竖线另一边写代码。图下标出正确性。" />
<samp>板书读法：余额 <strong>0 → 5 → 6</strong>；右侧还有一份“代码”。把左边的图走完，没有走过右边的程序。</samp>
</figure>

他讲起自己买东西的一次遭遇。钱付了，东西没掉下来，机器自动退款。他又买了一次，结果这次掉出来两个。站在买东西的人一边，他还赚了。可回头看模型，它大概只知道一次没掉、一次掉了；之前那件货还卡在里面、下次会一起落下，有没有在模型里占一个位置？

老师提到 Lamport 参与的精化映射论文，说这里不把论文点开。刚要说明这种对应关系，话筒的问题打断了他。

### 38:46–39:39　看到活动音频通道，能宣布麦克风修好了吗？

他转述有人说麦克风出了问题，停下来试音。38:48 左右切出录制界面，短暂回到课件，又打开 Pi。接下来有多段停顿，夹着试麦，并没有另一段完整授课。以下只节选排查问题、状态和日志提示，省去机器环境与管理命令。

<figure class="demo" id="d12" data-time="39:04" title="中断授课后输入的第一个问题">
<img src="assets/screen/d12.webp" width="232" height="72" alt="Pi 会话里的问题只有 usb problem，下一行是仍在处理的状态。" />
<samp><strong>usb problem?</strong><br />Thinking…</samp>
</figure>

问题只有两个英文单词。Pi 先在当前课程项目里看目录、翻文件、找与设备有关的字样。有的搜索没有输出；它随后才查看设备与系统记录。屏幕上同时出现了很容易混淆的几种信号。

<figure class="demo" id="d13" data-time="39:18" title="一次命令退出与整轮会话中止">
<img src="assets/screen/d13.webp" width="492" height="177" alt="设备日志下有 exit 等于零，接着界面用红字显示操作中止，下一条输入要求检查日志。" />
<samp>exit=0<br /><strong>Operation aborted</strong><br />dmesg check</samp>
</figure>

这里的 `exit=0` 是一段查询给出的退出状态。红字却说这轮操作中止了。新的输入把注意力指向系统日志。老师又试了几声，说自己应该还有内录，最后大概可以改用另外录下来的音频。这个说法有保留，不能据此判断成片究竟用的哪条轨。

<figure class="demo" id="d14" data-time="39:21" title="日志对音量范围发出警告">
<img src="assets/screen/d14.webp" width="725" height="28" alt="WirePlumber 的一项日志称 Mic 对应分贝范围的最大值为负，因而禁用这段范围。" />
<samp>The decibel volume range for element <strong>'Mic'</strong> … has negative maximum. Disabling the decibel range.</samp>
</figure>

<figure class="demo" id="d15" data-time="39:35" title="有活动连接，不等于没有爆音">
<img src="assets/screen/d15.webp" width="363" height="66" alt="OBS 的左右输入分别连到 DJI Mic 的两个监视通道，右侧均标 active。" />
<samp>OBS<br />input_FL　&lt; DJI Mic:monitor_FL　<strong>[active]</strong><br />input_FR　&lt; DJI Mic:monitor_FR　<strong>[active]</strong></samp>
</figure>

一边有关于分贝范围的警告，一边又能看到 OBS 左右两路处于活动状态。这两个观察并不冲突。**有连接不等于音质正常，警告也没有被证实就是爆音原因。** 画面切回了原页，没看到一次有明确结论的修复和复测。

### 39:39–42:44　如果没钱做完整证明，能拿模型做什么？

他从刚才被截断的论文名重新说起。可以先有一个很小的模型，再写一个细些的，再细些，一层层说明下层和上层怎样对应，最后尝试走到代码。一个具体步骤在抽象层也许只有“没变”这么多内容。右边有状态值变动，映回左边却还在同一个圆里，并不奇怪。

**读图校注：** 这里谈的是精化的研究路线。第 14 页的“一定可以通向真实系统”不能当作自动保证。Abadi 与 Lamport 的结果有条件，映射有时还要靠辅助变量才写得出来；首先得说明具体行为确实符合抽象规格。更不能拿“什么都没做”冒充满足了需要取得进展的要求。

没有资源走到最后一层怎么办？老师换了一个程序员当天就能尝试的办法：每次发生模型里关心的迁移，实际代码就打条日志。把**同一份测试输入**分别送给模型和程序。刚说到“打印出来的测试用例”，他自己改口，是日志，里面要能看到从哪个状态到了哪个状态。对照的是这些转移，不是两边都把输入照抄了一遍。

如果吻合，至少不像第一行就退掉的实现；仍然没有百分之百的保证。模型那边可以穷举，具体代码还得另外管除法、内存损坏之类的错误，例如在选语言时就减少某类错误的机会。

他说到 TLA+ 和分布式共识协议，又把这个办法倒过来。既然有一个已经查得很仔细的模型，就可以从里面挑怪异的测试序列，把它们送到实现。模型知道这条路应该停在哪里，再把代码的实际状态投影回去，看是否落在允许的地方。最初在很小的状态机上发展出来的想法，到了真实的大系统里仍有用。42:15 左右投影一度换页，又退回两阶段提交图。

## 路多得走不完，把一群输入留在一个式子里

### 42:44–45:52　输入一个整数，非得马上分出无数条边吗？

同一行标题又出现了，图已经换掉。这次走的是路径。老师回到刚才 `y` 从外界读入的图：如果先不把搜索树摊开，能否用数学式子表示现在知道的一切？

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">但人类从未放弃过 “证明”</h4><time class="recording">42:46</time></header>
<div class="slide-copy">
<p class="class-note"><strong>同名页二 · 看路径。</strong>图上判断整数的符号，老师用另一段带有加法和分支的程序来推。</p>
<h5>Path-Based: KLEE</h5>
<ul>
<li>把每一个路径编码成一个 path constraint，用 Automatic Prover 证明约束<ul>
<li><span class="aigc">查 <code class="language-math math-inline">PC \land \neg P</code>：SAT 给反例；UNSAT 证明该路径上的输入都满足 <code class="language-math math-inline">P</code>。(<a href="https://www.usenix.org/legacy/events/osdi08/tech/full_papers/cadar/cadar_html/index.html">OSDI'08</a>)</span></li>
</ul>
</li>
</ul>
<figure class="art" id="p15-art" title="从四十多亿个整数到三条符号路径"><img alt="对 32 位有符号整数，先判零，再判负。零、负数和正数三类输入分别返回 0、负一、正一。" height="720" src="assets/slides/p15.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜同一路径能代表多少输入</summary>
<p>KLEE 从程序路径出发。普通执行给输入一个具体值，符号执行则把输入保留为符号；遇到分支时，把分支条件加入路径约束。例如一个函数按 <code>x == 0</code>、<code>x &lt; 0</code>、其余情况分别返回 0、-1、1，所有输入就按执行路径分成零、负数和正数三类。不必分别运行每一个整数，一条符号路径就可以代表一整类输入。<a href="https://klee-se.org/tutorials/testing-function/">KLEE 的入门教程</a>用的正是这样的例子。</p>
<p>假设当前路径约束为 <code class="language-math math-inline">PC</code>，我们希望该路径满足性质 <code class="language-math math-inline">P</code>，就可以询问求解器：<code class="language-math math-inline">PC \land \neg P</code> 是否有解？有解，说明存在一个沿这条路径执行却违反性质的输入；无解，说明在所采用的语义和约束下，这条路径上的输入不会违反 <code class="language-math math-inline">P</code>。把输入按路径分组，并不意味着所有相似路径都能自动合并；循环、路径数量和外部环境仍然会限制搜索。</p>
</details>
</section>

投影里的 `get_sign` 先挑出零，再区分负和正。黑板上他沿用的是另一段程序。`x` 已经是 1，读进来的 `y` 就先留成一个任意整数。再执行 `z = x + y`，现在已知的是 $x=1$、$z=x+y$，三个变量都取整数。用不着为每一个可能的 `y` 复制后面的程序。

假设下一句是 `if (z > 5)`。这回要分叉了。两边都带着前面的等式，但一边再添 $z>5$，另一边再添 $z\leq 5$；接下来执行的位置也不同。他拿第 8 行、第 12 行打比方，分别标出跳转和没跳转的情况。

<figure class="demo" id="d16" data-time="45:33" title="把输入树改写成两组方程">
<img src="assets/screen/d16.webp" width="257" height="120" alt="从上到下再向左读：x 固定为 1，读入 y，计算 z；到 if 才按条件真假分成上下两个圆。" />
<samp>板书整理：x = 1，y 为整数，z = x + y。<br />走上支再加 <strong>z &gt; 5</strong>；走下支再加 <strong>z ≤ 5</strong>。</samp>
</figure>

在黑板上，说执行到了哪一行的 PC，指的是程序计数器。投影紫字中拿来与性质的否定相与的 $PC$，却是 **path constraint，路径约束**。一边不断添方程和条件，一边延后真正去搜具体输入的时刻。

### 45:52–47:33　为什么要求解的偏偏是断言的反面？

把某一条路上的条件合起来问有没有解。有解，就找到一组可以沿着它走的输入，也就得到一个测试用例。老师接着问，程序里已经写了 `assert(y != 0)`，怎么办？

可以把检查想成一条岔路。`y` 是 0 就走向 `abort`，否则才继续。原本宽泛的“会不会违反断言”，变成“有没有可能从开头一直走到这条失败边”。能把那条路的方程解出来，就拿到了反例。**这是另加的断言示意；他没有规定它一定写在刚才大于 5 的分支里。**

要让这个办法直接面对代码，代价也很具体。要先选一种可执行的指令表示。他举了 LLVM IR 和 Wasm。里面每条指令如何修改状态，都得有相应的表示，连跳转都不能漏掉。相对于只做一个小模型，工作量大得多；好处是可以在真实程序的路径上提问。

<figure class="demo" id="d17" data-time="47:21" title="把断言失败画成一个可达性问题">
<img src="assets/screen/d17.webp" width="104" height="57" alt="黑板上在程序片段之后写出 y 等于 0 时通向 abort 的分支。" />
<samp>按讲解整理：assert(y != 0) 的失败边是 <strong>if (y == 0) abort();</strong></samp>
</figure>

这是老师边讲边写的失败条件。这里没有 KLEE 终端、求解器返回值，也没有在机器上重放哪一个具体输入。屏幕上的三分类是另一幅课件示意图。

### 47:33–51:14　如果编译器把返回一翻译成返回二呢？

同名的第三页先亮出来。他又往回翻，47:54 左右重现两阶段提交图，48:02 前后两幅图交替，48:17 再到 KLEE，48:41 稳定回到下面这一页。顺着这个回看动作，他把三种办法排在一起：逐层对应模型、为执行路径列方程，还有更肯花力气的办法，直接从逻辑上证明真实软件。解方程的路线能实用起来，也得等求解器真的好用。

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">但人类从未放弃过 “证明”</h4><time class="recording">47:38</time></header>
<div class="slide-copy">
<p class="class-note"><strong>同名页三 · 看已验证的实现。</strong>先和前两页对照，再回到两项工程的工作量。</p>
<h5>Proof-Based: CompCert 和 seL4</h5>
<ul>
<li>疯狂的事情还是有人做的 (他们被历史记住了)<ul>
<li><span class="aigc">CompCert：证明编译保留程序语义；2009 年的形式化与证明约 <strong>3 人年、4.2 万行 Coq</strong>，其中 76% 是证明。<a href="https://gallium.inria.fr/~xleroy/publi/compcert-CACM.pdf">论文</a></span></li>
<li><span class="aigc">seL4：证明内核 C 实现符合抽象规范；2009 年从设计到验证合计约 <strong>25 人年、20 万行证明脚本</strong>。<a href="https://trustworthy.systems/projects/OLD/l4.verified/numbers">项目统计</a></span></li>
</ul>
</li>
</ul>
<h5>为什么是编译器和内核？</h5>
<ul>
<li><span class="aigc">它们是许多软件共同依赖的基础：证明成本昂贵，却能在每次编译、每次系统调用中反复受益。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么为编译器和内核投入人年</summary>
<p>还有人直接选择了证明真实基础软件。CompCert 证明编译过程保持程序语义，让源码上的性质能够传递到编译后的程序。2009 年论文报告的形式化与证明约为 3 人年、4.2 万行 Coq，其中 76% 是证明。seL4 则证明内核 C 实现符合抽象规范；首次完成时，整个设计、文档、实现与验证约投入 25 人年，证明脚本约 20 万行。这些数字描述的是当时的项目范围，不是今天所有版本的统一统计。参见 <a href="https://gallium.inria.fr/~xleroy/publi/compcert-CACM.pdf">CompCert 论文</a>和 <a href="https://trustworthy.systems/projects/OLD/l4.verified/numbers">seL4 项目统计</a>。</p>
<p>为什么值得为编译器和内核付出这样的代价？因为它们是许多软件共同依赖的基础。一个编译错误可能破坏上层费尽力气证明的性质，一个内核错误可能影响整个系统。证明成本虽然昂贵，却有机会在每次编译、每次系统调用中反复受益。疯狂的事情还是有人做，而且会被历史记住。</p>
</details>
</section>

先看编译器。给一个合法程序，编译器自己崩了，没产出程序，这种错很容易看出来。更麻烦的是它顺利编完了。老师在黑板右边写一个返回 1 的小函数。你确信这行源程序是对的，知道最后放进返回值寄存器的是几吗？万一是 2 呢？大多数时候我们其实选择了相信编译器。

<figure class="demo" id="d18" data-time="50:14" title="源程序返回一，机器真会返回一吗">
<img src="assets/screen/d18.webp" width="107" height="121" alt="一个返回常数的函数写在黑板上，下面以箭头示意编译；这里没有实际反汇编输出。" />
<samp>板书读法：int f() { <strong>return 1;</strong> } → 目标指令。</samp>
</figure>

如果把编译器看成一个翻译函数，输入一种文本，输出另一种文本，要证明的是对它接受的程序，翻译保持约定的语义，不是两份文本长得一样。他指着 CompCert 一行的人年、行数，又说早期版本并没有一直证到机器的每一层。讲年份时他在 2009 和更早的年份之间有些犹豫，然后又选中 seL4 的数字，感叹有人愿意为一个内核做这么多工作。

**数字校注：** 按这一页所引的 2009 年材料，CompCert 的约 4.2 万行是形式化与证明合计，约 76% 是证明；当时已验证的翻译从 Clight 抽象语法到 PowerPC 汇编抽象语法，不含外面的全部工具。seL4 的约 25 人年还包括设计、文档与实现。首轮验证覆盖约 7,500 行 C，未覆盖引导和汇编部分。老师用“内核不会崩”强调目标，不能把它扩大成任何整机在任何环境都不会崩。

想想上月球的代码。源程序费尽心力保证了可靠，若编译器把一处算错了，月球车恰好走到那儿才停摆怎么办？这就是他觉得这些先驱工作即使昂贵也值得被记住的地方：它们让人看到，在测试之外，的确可以给基础软件的某些性质拿出证明。

## 证明助手怎样把一句话变成一笔笔待办

### 51:14–53:44　结果猜中了，草稿上的步骤也一定对吗？

投屏先回到编辑器。刚才还在以人年谈证明的代价，老师话锋一转，说 OpenAI 扔出了他所谓“722 篇”的数学重磅成果，拿数学工作者的处境开了个夸张的玩笑。这个数字是课堂说法，原片没有列出这批项目。他又提到黎曼猜想相关的一部分工作，**这里没有宣布黎曼猜想已经解决**。他关心的是，这些工作与刚才的编译器、内核证明，背后有什么共同的反馈机制？

<figure class="demo" id="d19" data-time="51:18" title="原稿说的是一张假想的工作台">
<img src="assets/screen/d19.webp" width="364" height="223" alt="编辑器的双括号要求画一张证明助手概念图，指定已知、待证两栏和两种改写操作。" />
<samp>[[画一个<strong>假想的、直观的</strong> proof assistant 的概念图。说明：… 屏幕上有两栏：已知什么、还要证明什么 …]]</samp>
</figure>

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">OpenAI “数学核弹” 的背后</h4><time class="recording">51:50</time></header>
<div class="slide-copy">
<h5>Proof Assistant：铁面无私的反馈机制</h5>
<ul>
<li>数学是严格的；但中学数学其实不够严格 😁<ul>
<li>我们还可以经常 trick 改卷人</li>
</ul>
</li>
<li>如果草稿纸还能骗人，不如把每一小步推导用了什么都写出来<ul>
<li>只写允许的规则，让<strong>计算机</strong>推导</li>
</ul>
</li>
</ul>
<h5>构造证明，与检查证明</h5>
<ul>
<li><span class="aigc">Tactic / AI 负责构造证明；最终的证明对象由 kernel 独立检查。<a href="https://lean-lang.org/doc/reference/latest/Tactic-Proofs/">Lean 文档</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜谁来检查每一步推理</summary>
<p>要理解 AI 为什么可能改变证明的成本，先看 proof assistant，也就是证明助手。</p>
<p>课堂上写数学证明，经常省略“显然”的中间步骤。改卷人可能理解了我们的意思，也可能被一段看起来很像证明的话糊弄过去。证明助手把工作台变得十分严格：一边列出“已知什么”，另一边列出“还要证明什么”，我们只能通过允许的规则改变证明状态。</p>
</details>
</section>

他先拆大家对数学严谨性的信任。中学的选择题可以猜，练直觉也不是坏事。考试赶时间，有时先用个奇怪的办法猜出结果，再补一段好像很像样的过程，碰上改得快的老师可能就过去了。甚至自己也没想骗人，草稿上接连错了两次，最后碰巧负负得正。

不妨仍然给你一张草稿纸，但规定每一步都得在某套公理系统里交代得清。更进一步，**你只说要用哪条规则，具体变换让机器来做**。要用乘法分配律，式子里却没有相应的乘法，机器就会拒绝；有好几个乘号而没说清要动哪一个，下一步也可能接不上。

所以叫助手。怎么走仍需要人或别的程序想办法，机器替你做许多琐碎的推导和检查。老师认为，有这么一个不讲情面的对错信号，才有可能拿它去训练大模型做长串的数学推理。这里讲的是反馈原理，不是展示某家模型的训练记录。

### 53:44–54:36　把已知放左边，待证放右边

他转身在黑板上画两个框。左边列已经有的事实，右边写希望从这些条件推出什么。先放一个谁都能检查的例子。

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">Proof Assistant 的工作台</h4><time class="recording">53:57</time></header>
<div class="slide-copy">
<figure class="art" id="p18-art" title="已知、待证与两条合法命令"><img alt="已知 h 给出 P(A)，t 能从 P(A) 推到 Q(A)。要证 Q(A)，先用 t 换成子目标 P(A)，再交 h。图中命令为示意。" height="720" src="assets/slides/p18.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜怎样把目标变成另一个目标</summary>
<p>比如用一个已知等式改写目标，或者应用一个定理，把“证明结论”变成“分别证明这个定理需要的前提”。当目标恰好已经是一个已知事实，就可以引用它，关闭这个目标。不是敲一句“显然成立”，计算机就会通融。</p>
</details>
</section>

<figure class="demo" id="d20" data-time="54:24" title="已知与待证第一次重合">
<img src="assets/screen/d20.webp" width="169" height="112" alt="黑板上左、右两栏都写着 1 等于 1，箭头从已知指到待证。" />
<samp>已知：1 = 1　→　待证：<strong>1 = 1</strong></samp>
</figure>

左边知道 $1=1$，右边也要 $1=1$，现成的依据就能交出去。老师反复用“逐字符相同”来说明对上的一瞬间。**这是黑板上的简化直觉**；实际证明助手做的是按系统规则检查证明对象和目标的类型是否相配，还可以按定义化简，并不是对两份源码做字符串比较。

上面那张图则多走了一步：目标是 $Q(A)$，有个定理接受 $P(A)$ 就能给出它。用过这个定理，欠下的就变成 $P(A)$；左边正有 `h` 可以还清这笔账。这个绿色对勾来自原稿要求画的概念图，和黑板的两个框一样，不是现场运行的输出。

### 54:36–57:04　有一位同学满分，为什么选了人还没证完？

把已知换成成绩记录，或者别处已经有的定理和公理。现在想证：班上至少有一个人考了满分。老师要示范的是，即便每次改写都按合法的规则，选错路照样会卡住。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">存在一个，与任意一个</h4><time class="recording">54:45</time></header>
<div class="slide-copy">
<h5>存在一个满分的同学</h5>
<ul>
<li><span class="aigc">以下使用概念伪命令与依赖类型伪代码。</span></li>
<li><code class="language-math math-inline">\exists x.\, P(x)</code><ul>
<li><code>choose A</code> (选一个同学)，目标变成“证明 <code class="language-math math-inline">P(A)</code>”</li>
</ul>
</li>
</ul>
<h5>所有同学都及格了</h5>
<ul>
<li><code class="language-math math-inline">\forall x.\, P(x)</code><ul>
<li><code>intro x</code> (任取一名同学)，目标变成“证明 <code class="language-math math-inline">P(x)</code>”</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜存在、任意、假设和归纳各交什么证据</summary>
<p>下面用概念伪命令说明几种基本操作；它们不是要求照抄运行的 Lean 语法。</p>
<ul>
<li>要证明“存在一个满分的同学” <code class="language-math math-inline">\exists x.\, P(x)</code>，先 <code>choose A</code>，选出一个具体同学，再证明 <code class="language-math math-inline">P(A)</code>。只报名字不够，还得拿出他满分的证据。</li>
<li>要证明“所有同学都及格了” <code class="language-math math-inline">\forall x.\, P(x)</code>，先 <code>intro x</code>，任取一名同学，再证明 <code class="language-math math-inline">P(x)</code>。这里的“任取”意味着不能偷偷假定他是班里的学霸。</li>
<li>要证明“保研的同学都及格了”中的蕴含 <code class="language-math math-inline">P(x) \Rightarrow Q(x)</code>，先 <code>intro h</code>，把 <code class="language-math math-inline">P(x)</code> 加入已知，再在这个假设下证明 <code class="language-math math-inline">Q(x)</code>。</li>
<li>要证明 <code class="language-math math-inline">\forall n \in \mathbb{N}.\, P(n)</code>，用 <code>induction n</code> 拆成基础情形 <code class="language-math math-inline">P(0)</code>，以及从 <code class="language-math math-inline">P(n)</code> 推出 <code class="language-math math-inline">P(n+1)</code> 的归纳步骤。</li>
</ul>
</details>
</section>

这里先把 $P(x)$ 读成“$x$ 考了 100 分”。他给出几位同学的成绩，其中 A 是 90，B 是 100。面对“存在一个”，可以先挑一个具体的人，试着把原来的目标换成“这个人得了 100”。先试 A。

<figure class="demo" id="d21" data-time="56:32" title="选 A 合法，却把证明带进了死路">
<img src="assets/screen/d21.webp" width="175" height="110" alt="左栏给 A 记 90、B 记 100；右栏现在要 A 的 100 分证据。" />
<samp>已知：<strong>A 90</strong>，B 100　→　待证：<strong>A 100</strong></samp>
</figure>

这一步哪里错了？**改写本身没错。** 真有 A 满分的证据，就足够推出班里有人满分。可拿着手边那张成绩表，找来找去只能交出 A 的 90 分，没法交出 A 的 100 分。合法的策略把一个真命题变成了一个无法完成的子任务。这个分支走不通，也不能反过来说全班没人满分。

56:49 左右老师拿板擦去掉右边的旧目标，回到原来的存在命题。这次不改成绩，改选 B。

<figure class="demo" id="d22" data-time="56:58" title="擦掉旧目标，换 B 再试">
<img src="assets/screen/d22.webp" width="184" height="113" alt="老师手指向改写后的 B 100。这一次，左边的成绩里恰好有这一项。" />
<samp>已知：A 90，<strong>B 100</strong>　→　待证：<strong>B 100</strong></samp>
</figure>

右边变成 B 得 100，正好能在左边指出对应的记录。于是有了人，也有了这人满足要求的依据。他说到这里证明就 check 了。实际看到的是一次**手工回退和重选**，不是电脑先给 A 弹了报错、又替 B 跑了一遍。

### 57:04–57:59　若要全班都及格，还能专挑 B 吗？

把题目一改，原先管用的办法就不够了。现在 $P(x)$ 换了意思，是“$x$ 及格了”。对任意同学都要成立，就不能点一个自己最有把握的名字。

他用 `intro x` 来描述允许的动作。拿掉最外面那层“对所有”，在当前证明里引入一个没有特权的 `x`，任务变成证明这个 `x` 及格。写起来少了一层，负担没有凭空消失。你必须有对任取的同学都管用的论据，可能还要去找关于这件事的其他定理。这里没有给出全班及格的证明。

### 57:59–1:01:02　一个目标拆成两个，先做完一个算完吗？

如果“任意一个”指的是自然数，手里又多了一种特别有用的改写。老师问大家怎么改，然后在待证那一边划出两格。

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">归纳与假设，也是操作规则</h4><time class="recording">58:07</time></header>
<div class="slide-copy">
<h5>对所有自然数成立</h5>
<ul>
<li><code class="language-math math-inline">\forall n \in \mathbb{N}.\, P(n)</code><ul>
<li><code>induction n</code>，目标变成分别证明 <code class="language-math math-inline">P(0)</code> 和 <code class="language-math math-inline">\forall n \in \mathbb{N}.\, P(n) \Rightarrow P(n + 1)</code></li>
</ul>
</li>
</ul>
<h5>保研的同学都及格了</h5>
<ul>
<li><code class="language-math math-inline">P(x) \Rightarrow Q(x)</code><ul>
<li><code>intro h</code> (把 <code class="language-math math-inline">P(x)</code> 加入已知条件)，目标变成“证明 <code class="language-math math-inline">Q(x)</code>”</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么未完成的目标是一条有用的反馈</summary>
<p>于是，证明变成了一连串有明确输入、明确输出、明确合法性条件的操作。复杂的证明策略可以替我们搜索步骤，AI 也可以尝试生成这些操作，但最终构造出的证明对象仍需要被内核检查。Lean 的 <a href="https://lean-lang.org/doc/reference/latest/Tactic-Proofs/">tactic 文档</a>将 tactic 描述为构造证明的专用程序语言。</p>
<p>这种反馈对 Agent 极其有用。它不再只能反复问另一个模型“你觉得我的证明对吗”，而是可以运行检查，看到哪个目标没有完成、哪个类型不匹配，再修改。创造证明很难，检查一个已经写清楚的证明却可能机械得多。</p>
</details>
</section>

第一格证 $P(0)$。第二格要对任意 $n$，从 $P(n)$ 推出 $P(n+1)$。第二格外面的“任意”还可以照刚才的办法引入。只要把这两笔都结清，就有原来那条对所有自然数的断言。课件下半还给了个别的例子：要证明保研的同学都及格，对任取的这名同学，先把“他保研了”作为假设放进左栏，再从这些已知推出“他及格了”。不是直接往左栏塞一个“他及格了”。

右边有哪些未决问题，左边准许用哪些事实，这就是一个证明状态。他把它画成栈来讲：发出一条归纳指令，原先的一个待证目标换成基例和归纳步。假如基例恰巧已经在左边呢？

<figure class="demo" id="d23" data-time="1:00:12" title="归纳把一项任务换成两项">
<img src="assets/screen/d23.webp" width="176" height="107" alt="右栏分格，上面是 P(0)，下面是从 P(n) 推出 P(n+1) 的归纳步；左栏已有 P(0)。" />
<samp>已知：P(0)　｜　待证：<strong>P(0)</strong>；对任意 n，P(n) ⇒ P(n + 1)</samp>
</figure>

<figure class="demo" id="d24" data-time="1:00:26" title="擦去基础情形，归纳步还在">
<img src="assets/screen/d24.webp" width="176" height="107" alt="上一帧右边顶格的 P(0) 被擦掉；下面一格仍然有字。" />
<samp>现在还欠：<strong>对任意 n，P(n) ⇒ P(n + 1)</strong>。</samp>
</figure>

他真的把上面那格擦掉了。轮到下面一格，不能因为左边早有 $P(0)$ 就连它也划掉了。这个例子演的是目标如何变化，没在这块板上为某个具体的 $P$ 证明完整的归纳步。

回想从零和后继造自然数，有了递归和归纳，就能表示、推理计算机科学里非常丰富的对象。还可以往这套基本规则上加方便人用的写法，甚至把上一段说的 Hoare 逻辑放进来。外面换了一套比较好用的命令，下面仍可以共用同一套逻辑基础。

## 写一个程序，为什么可以算作交出一份证明？

### 1:01:02–1:04:15　怎样说清对每个程序都成立？

老师把接下来这个对应称作自己最喜欢的计算机科学思想之一。他也先打预防针：第一次给大家讲 Curry–Howard 对应，可能有点绕；南大有程序设计语言形式语义相关的课，真上起来，天天面对这些奇怪的函数，也不见得轻松。

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">Curry–Howard Correspondence</h4><time class="recording">1:01:08</time></header>
<div class="slide-copy">
<h5>命题即类型，证明即程序</h5>
<ul>
<li>证明 <code class="language-math math-inline">P \Rightarrow Q</code>，就是构造一个函数<ul>
<li><code class="language-math math-inline">f: P \to Q</code>，输入 <code class="language-math math-inline">P</code> 类型的对象，输出 <code class="language-math math-inline">Q</code> 类型的对象</li>
</ul>
</li>
<li>只要证明“类型转换路径”能成立 (构造出 <code>f</code>)，证明就成立<ul>
<li>上面的 rewriting rules 都变成了类型体操 😂</li>
</ul>
</li>
</ul>
<h5>最简单的证明：<code class="language-math math-inline">P \Rightarrow P</code></h5>
<ul>
<li><code class="language-math math-inline">f: P \to P</code>：<code>(x: P) =&gt; x</code> 就可以完成类型匹配了</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样用恒等函数证明蕴含</summary>
<p>Curry–Howard 对应进一步把这个工作台与编程联系起来：命题对应类型，证明对应这个类型的对象。证明 <code class="language-math math-inline">P \Rightarrow Q</code>，就像构造一个函数 <code class="language-math math-inline">f: P \to Q</code>：给它一个 <code class="language-math math-inline">P</code> 的证明，它就产生一个 <code class="language-math math-inline">Q</code> 的证明。</p>
<p>最简单的例子是 <code class="language-math math-inline">P \Rightarrow P</code>。对应程序就是恒等函数：</p>
<pre><code class="language-text">(x: P) =&gt; x
</code></pre>
<p>输入已经是 <code class="language-math math-inline">P</code> 类型的对象，直接返回它，就完成了要求。这里没有任何魔法，但逻辑中的“由 P 可得 P”确实变成了程序中的类型匹配。</p>
</details>
</section>

“所有保研的同学，所有课都及格。”一个“所有”指人，另一个指课，可以给它们各放一个变量，用条件把讨论范围限定下来，再用蕴含接上结论。换成别的题呢？例如他说到哥德巴赫猜想的一个表述：每个不小于 6 的偶数都能写成两个奇素数的和。写成命题，和证明它，当然还是两件事。

要说程序不会崩，也可以谈每一个步数：走了这么多步，有没有可能处在崩溃状态？哪怕整个图是无限的，给步数一个自然数计数器，就可以像写动态规划那样描述每一步能到哪里。若有分叉，要约束的是所有可达情形，不是只挑一条幸运的执行。

甚至可以对程序本身说“任意”。程序能写成有限字符串，字符串又可以用自然数编码。他问大家还记不记得离散数学里的基数：自然数的有序对也能和自然数一一对应。于是可以表达非常复杂的事情，例如对每个符合条件的源程序，编译器这个函数的输出都该和它有什么关系。写出来再长，也还是由量词、条件和一些基本命题拼起来的。

### 1:04:15–1:07:39　输入一个证明，返回另一个证明

他试着把“给任意程序，假如编译正确，那么……”往下写，觉得表达式越写越复杂，转而只抓最关键的部分：在某个前提成立时，怎样证明后面的结论？把它缩回 $P\Rightarrow Q$。

把命题 $P$ 当成一个类型，把它的证明当成这个类型的对象。对 $Q$ 也这样做。现在要交的东西是一段程序：给它任意一个 $P$ 的证明，它就能给出一个 $Q$ 的证明。老师说，不一定要把这个函数真的拿去跑给谁看，关键是得**构造出这样一个合规的函数**。

手里有一个整数，就有办法构造一对整数；类似地，不同的逻辑构造允许你从已有的对象组成新对象、拆开来取出需要的部分。转换必须是规则允许的，不能靠一次强制类型转换，宣布手上这个东西从此就算另一个类型。先前在证明栈上做的种种动作，到了这里成了他打趣说的“类型体操”。

<figure class="demo" id="d25" data-time="1:06:52" title="从命题的箭头落到类型的箭头">
<img src="assets/screen/d25.webp" width="162" height="114" alt="板书上方为 P 蕴含 Q，下方把两个命题对应的类型用函数 f 连起来。" />
<samp>P ⇒ Q<br />要交的对象：<strong>f : P → Q</strong></samp>
</figure>

回头看第一份黑板证明。假如已知与目标相同，比如两边都是 `x = 1`，也就是想证 $P\Rightarrow P$，得写个什么函数？他改用同学可能熟悉的写法，一边说投影像 TypeScript，一边写 Python 里的 lambda。

<figure class="demo" id="d26" data-time="1:07:36" title="恒等函数没有制造新证据">
<img src="assets/screen/d26.webp" width="189" height="122" alt="老师在函数箭头下方写出 lambda 表达式，参数和返回值都是 x。" />
<samp>按板书改排：<strong>lambda x: x</strong>　输入 P 的证明，输出仍是它。</samp>
</figure>

参数已经是 $P$ 的证据，直接把参数原样交回，输出当然也是 $P$ 的证据。这里借的是恒等函数的形状，并不是说 Python 会替这条数学命题做类型检查。

### 1:07:39–1:10:07　加法交换律怎样变成一段递归？

转到下一张投影片，只有几秒。他说前面工作台上的每一种动作都可以这样写，随即挑了归纳法往下讲。先把短暂出现的两种构造留在这里，和刚才选 B、引进假设的动作对上。

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">证明的构造：填入缺失的程序</h4><time class="recording">1:07:43</time></header>
<div class="slide-copy">
<p class="class-note"><strong>短暂停留：</strong>页面展示两种构造，老师很快转向归纳。</p>
<h5>Choose A：构造存在性证明</h5>
<ul>
<li><code>(p: P(A)) =&gt; [A, p]</code><ul>
<li>填入 <code class="language-math math-inline">P(A)</code> 的证明 <code>p</code>，得到 <code class="language-math math-inline">\exists x.\, P(x)</code> 的证明</li>
</ul>
</li>
</ul>
<h5>Intro H：构造蕴含的证明</h5>
<ul>
<li><code>(body: (h: H) =&gt; Q) =&gt; (h: H) =&gt; body(h)</code><ul>
<li>填入在假设 <code class="language-math math-inline">h: H</code> 下构造 <code class="language-math math-inline">Q</code> 的证明的方法 <code>body</code>，得到 <code class="language-math math-inline">H \Rightarrow Q</code> 的证明</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜选出一个人之后还缺什么</summary>
<p>存在性证明则可以理解为把见证和证据装在一起。选定同学 <code>A</code>，再提供 <code>p: P(A)</code>，就得到 <code>[A, p]</code>：不仅告诉我们谁满足条件，还提供他满足条件的证明。蕴含证明是在假设 <code>h: H</code> 下构造 <code>Q</code>，最后把构造过程封装成一个从 <code>H</code> 到 <code>Q</code> 的函数。</p>
</details>
</section>

存在性那一行，单填名字还留着一个空位；另一行要填的是一整套在假设下构造结论的方法。这是对页上伪代码的读法，课上没有逐行展开。接着屏幕换成一个函数里再定义一个函数。

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">归纳证明，就是递归程序</h4><time class="recording">1:07:55</time></header>
<div class="slide-copy">
<h5>Induction N：两份证明，构造一个函数</h5>
<ul>
<li><code>base</code>：<code class="language-math math-inline">P(0)</code> 的证明</li>
<li><code>step: (k: Nat, ih: P(k)) =&gt; P(k + 1)</code></li>
</ul>
<pre><code class="language-text">(base, step) =&gt; {
    const f = (n: Nat): P(n) =&gt;
        n === 0 ? base : step(n - 1, f(n - 1));
    return f;
}
</code></pre>
<h5>为什么不能随便递归？</h5>
<ul>
<li><span class="aigc">递归必须终止：否则 <code>f(n) = f(n)</code> 也能假装“返回”任何命题的证明。<a href="https://lean-lang.org/doc/reference/latest/The-Type-System/Functions/">Lean 文档</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜归纳怎样构造递归程序</summary>
<p>归纳证明也能写成递归程序。假设 <code>base</code> 是 <code class="language-math math-inline">P(0)</code> 的证明，<code>step</code> 能把 <code class="language-math math-inline">P(k)</code> 的证明变成 <code class="language-math math-inline">P(k+1)</code> 的证明，那么下面的依赖类型伪代码就描述了对任意自然数构造证明的方法：</p>
<pre><code class="language-text">base: P(0)
step: (k: Nat, ih: P(k)) =&gt; P(k + 1)
&#10;f(n: Nat): P(n) =
    if n == 0 then base
    else step(n - 1, f(n - 1))
</code></pre>
<p>这里返回类型依赖输入的 <code>n</code>，所以不能把它当成普通 JavaScript。递归也必须有终止依据：每次都减小自然数，最终到达 0。否则写一个永远调用自己的函数，声称它能返回任意命题的证明，整个对应就失去意义了。</p>
<p>从这个角度看，很多逻辑操作都变成了“类型体操”：找一个合适的构造，让要求的类型确实有对象。AI 擅长生成和修改程序，证明助手又提供严格反馈，两者自然就接到了一起。</p>
</details>
</section>

老师临时拿加法交换律试写。先说 $a+b=b+a$，接着补上“所有的 $a$、所有的 $b$”。决定对 $a$ 做归纳，就得把后面整句“对任意 $b$，有 $a+b=b+a$”当作 $P(a)$。那把 $a$ 换成 0，要交什么？第二步又要交什么？

<figure class="demo" id="d27" data-time="1:09:06" title="加法交换律还剩哪两笔账">
<img src="assets/screen/d27.webp" width="194" height="95" alt="黑板写下对两个数的交换律，下面标出基例和归纳步，没有展开这两个子证明。" />
<samp>板书整理：P(a) 表示对所有 b，a + b = b + a。<br />① 对所有 b，0 + b = b + 0　② 对所有 a，P(a) ⇒ P(a + 1)</samp>
</figure>

他写出对所有 $b$ 的 $0+b=b+0$，又把第二项写成从 $P(a)$ 到 $P(a+1)$。他当场表示先不管这两个能不能证出来，转而解释这两份东西**有了以后怎么用**。第一个叫 `base`；第二个 `step` 收到一个数和这个数那一层的证明，就能制造下一层的证明。

在里面定义 `f`。别人来要任意第 $n$ 层，如果是 0 就交 `base`；否则先递归去要上一层，再交给 `step`。外层最后返回这个 `f`，它恰好能按传入的数交相应的证明。归纳的推理规则就有了一个递归的计算过程。老师很喜欢这点，但也感慨，真从基础开始拆，连看起来毫无悬念的交换律都足够让第一次写证明的人犯难。**黑板上停在证明框架，没有出现这条定理经检查通过的输出。**

### 1:10:07–1:13:00　能不能让孩子先在屏幕上看见一个函数？

1:10:05 起，他在几张图和代码之间回翻。自己当年学证明助手，一晃已经好多年。他觉得离散数学课可以教一点，又想，既然能在大学高年级学，能不能从大一开始，甚至给小学高年级的孩子另一种数学启蒙？

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">Proof Assistant 那么好，为什么不学呢？</h4><time class="recording">1:10:20</time></header>
<div class="slide-copy">
<p class="class-note"><strong>原课件内嵌截图。</strong>右下的对勾不是本段课堂重新运行的结果。</p>
<h5>因为老师不会也学不动了啊 (但小学生也许能学会呢？)</h5>
<figure class="art" id="p24-art" title="把 Lean 函数画在方格纸上"><img alt="Pico Playground 左侧为 f、transpose 和 outside，右侧是谢尔宾斯基三角形的黑白像素及一个绿色对勾。此图嵌在原课件中。" height="1035" src="assets/slides/p24.webp" width="1582"/></figure>
</div>
<details><summary>附录 · 讲义原文｜怎样从画一张图开始学证明</summary>
<p>这么好的东西为什么不早学？老师可以开玩笑说：“因为老师不会，也学不动了啊。”但有了 AI 的帮助，也许小学生都可以尝试这样的交互。真正变化的是学习入口：可以先提出一个小目标，让 AI 演示，自己观察每一步如何改变已知和目标，再逐渐建立理解。</p>
</details>
</section>

他前些时候试着把课上用来搬汉诺塔盘子的 Python Playground 改成 Lean Playground。Lean 可以在 `theorem` 后用 tactic 写证明，看到的 `simp only` 一类东西一开始也许莫名其妙；但换个入口，它又是一门能定义函数的函数式编程语言。孩子会学 Scratch、Python 或 C++，也可以先学写一个能画画的函数。

给横坐标和纵坐标，`f` 只回答真或假。把这个函数变成能执行的代码，接到 JavaScript 那一边，一个格子一个格子问，就画出了右边 100 × 100 的谢尔宾斯基三角形。左边不仅能写产生图案的计算，还能说它应该有什么性质。

**读原图：** `transpose` 要求交换两个坐标后结果相同；`outside` 要求出了画布就返回 `false`，也就是白色。二者说的是整数坐标，画出一万个格子并没有检查完所有整数。老师借这张图说，同一个小朋友写完函数还可以证明它。绿色对勾是**课件里那张浏览器截图的一部分**；课堂没有现场改动 Lean 程序、运行并再次得到这个对勾。

1:12:53 前后又短暂退回递归页，接着回到图，再切入原稿。他以让更多人有机会接触证明助手收住这一段。

## 证明便宜了以后，谁来检查题目？

### 1:13:00–1:15:37　一份放了多年的猜想，难在哪两个任意？

刚才那张图在编辑器里是一个图片文件。光标移到下面，停在一个英文词上：conjecture，猜想。老师说要讲一个和证明助手有关的“鬼故事”。

<figure class="demo" id="d28" data-time="1:13:01" title="编辑器里引用的是一张图片">
<img src="assets/screen/d28.webp" width="362" height="189" alt="源稿在证明助手话题下引用 lean-pg.webp，接着是博士论文与猜想的段落。" />
<samp><strong>![](lean-pg.webp)</strong><br />讲一个鬼故事　… 有个 conjecture</samp>
</figure>

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">讲一个鬼故事</h4><time class="recording">1:13:07</time></header>
<div class="slide-copy">
<h5>我烂尾的博士论文里有个 conjecture</h5>
<ul>
<li>Tibo 发的重置卡用不掉了……好消息：没有晚节不保！</li>
</ul>
<figure class="art" id="p25-art" title="课件配图：借来一种能力"><img alt="图中文字说，上周没做出进展，被导师追问时想起一种不属于自己的力量。手指伸向模型的推理档位选择框。" height="1046" src="assets/slides/p25.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜当年搁下了哪一个猜想</summary>
<p>课堂上还有一个“鬼故事”：老师烂尾的博士论文里留下过一个 conjecture，也就是猜想。重新借助模型推进这个问题之后，讲述它的心情变成了“好消息，没有晚节不保；坏消息，连 proof 也开始变成一种 tax”。</p>
</details>
</section>

他从课件点开自己的读博回忆录。网页先跳出登录框；关掉后放大页面，几次上下滚动，一度翻过了头，又往回找，最后留在《读博那些事儿》讨论观测并发程序执行的部分。

<figure class="demo" id="d29" data-time="1:13:32" title="回忆录里，问题叫有没有免费的午餐">
<img src="assets/screen/d29.webp" width="455" height="111" alt="《读博那些事儿》停在讨论观测并发程序执行代价的小节。" />
<samp><strong>有没有免费的午餐？</strong><br />观测并发程序执行是非常基础且重要的问题。</samp>
</figure>

为什么说博士论文烂尾了？想事后弄清程序当时怎样执行，就要在运行时留一些东西。记得越多，回头恢复经过往往越容易；当时记得太少，后面就可能要付出很大的代价。他说自己看了此前约三十年的办法，有一块地方始终空着：能不能记录本身便宜，恢复也便宜？

<figure class="demo" id="d30" data-time="1:14:17" title="记录和恢复，两种代价能一起低吗">
<img src="assets/screen/d30.webp" width="152" height="61" alt="老师在曲线一侧画了个打叉的方框，追问为什么一直没有看到落在那里的办法。" />
<samp>板书读法：打叉的区域是<strong>他猜测不可兼得</strong>的目标，不是测量数据。</samp>
</figure>

黑板上把那一块打了个叉。他当时猜没有这种便宜可捡，麻烦也从此开始。缺少成功的例子，不等于已经证明不可能。用他课堂上的口头轮廓说，既要谈任意程序，又要谈对它的任意一种合乎规定的修改；如果在这些条件下还能在多项式时间内做到某件事，就会牵出 $P=NP$ 这样的结论。他没在这堂课里给全模型、限定和定理陈述。**这是他回忆的条件命题，不是声称证明了 $P=NP$ 或它的否定。**

1:14:20 左右画面回到源稿，再回到那张梗图。当年他处理不了那两个“任意”，只在一个很受限制的情形下写出了非形式证明。还不会用证明助手，来回看了不知多少遍，总担心证明哪一处错了，或者有一天猜想被人推翻，自己当初立的旗就倒了。他说到今年某一天，手上还有用不完的重置额度，突然又想起一股不属于自己的力量。

### 1:15:37–1:18:27　模型中途放弃，他帮了什么忙？

好消息，据他自己报告，那件害怕多年的事没发生。可过程也不是把问题往里一扔，等它交卷。GPT 中间放弃过一次，说好像证不出来。他承认自己也不知道完整证明，只能顺着多年留在脑子里的印象和直觉推它一把。它继续尝试，给出了一份非形式证明。

接下来他请 Claude 交叉看一遍。得到的是“看起来没什么问题”这一层的判断。再花掉更多 token，按他的说法，又写了约两万行 Lean，才把形式化这一步做过去。**屏幕这时在梗图和下面这一页之间切换。** 没展示那两万行、完整的定理声明或检查日志，不能把第二个模型点头写成机器验收记录。

<section class="lecture-slide" id="p26" aria-labelledby="p26-title" tabindex="-1">
<header><span>PPT 26</span><h4 id="p26-title">Computer Science 的训练</h4><time class="recording">1:16:21</time></header>
<div class="slide-copy">
<h5><strong>提出问题的经验</strong>与<strong>解决问题的信心</strong></h5>
<ul>
<li>仍然来自 Computer Science 的训练</li>
<li>从主定理继续往后推了一些有用的结论之后<ul>
<li>GPT-6: PODC Yes</li>
<li>Claude Opus 5.5: PODC borderline</li>
</ul>
</li>
</ul>
<h5>所以……</h5>
<ul>
<li>继 storytelling tax, engineering tax, formalization tax 之后，proof 也成了 tax 了……</li>
<li><a href="https://www.anthropic.com/research/formal-verification">LLMs are making formal software verification feasible at a much larger scale</a><ul>
<li>“This is just the beginning”</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜哪些劳动可能变便宜</summary>
<p>此前我们已经谈过 storytelling tax、engineering tax、formalization tax：一个想法要变成别人能理解的叙述、可以运行的系统、机器可处理的形式表达，都需要付出大量劳动。如果连证明也越来越能够由机器承担，那么曾经被看作“顶尖数学智慧”的工作，其稀缺性会发生什么变化？这里的“tax”表达的是对劳动成本变化的冲击感，并不是说证明从此没有价值。</p>
<p>在继续从主定理推出一些有用结论后，老师还让模型评价工作的投稿前景：课堂记录中，GPT-6 给出“PODC Yes”，Claude Opus 5.5 给出“PODC borderline”。值得关注的是，<strong>提出问题的经验与解决问题的信心，仍然来自 Computer Science 的训练</strong>。知道什么问题值得问、结果能继续推出什么，比等待模型吐出一段漂亮答案更有力量。</p>
<p>这种变化也有实际研究作为背景。Anthropic 与 Theorem 的合作报告称，使用模型为一百多个开源软件库在 RISC-V 汇编层面证明了安全性质。它提示我们，过去因人力成本过高而难以规模化的工作，正在获得新的实现途径。参见 <a href="https://www.anthropic.com/research/formal-verification">LLMs are making formal software verification feasible at a much larger scale</a>。</p>
</details>
</section>

做完以后还没完。正因为自己知道这个题目，他能从主定理再往下追，推出一些有用的结论。模型甚至说可以投论文了。他介绍 PODC 是分布式计算理论方向的会议，自己并不是专做这个方向的。一个模型说过线，另一个觉得在边缘；他已经不太想投稿了。这是两份**模拟评价**，不是收到了会议的决定。

让他觉得有冲击力的是：自己手里突然多了一种无法靠个人从头做到的能力，居然能用来解决自己真正关心的问题。刚才 seL4 和 CompCert 例子里都要动用极难得的人力，现在这部分能力如果能够复制，会发生什么？

他拿做论文的几种“税”开玩笑。要把创新讲成一个别人听得懂的故事，要实现、做实验，要把想法提炼成数学表达。讲故事、做工程、做形式化，分别要付劳动。现在照他的感觉，连构造证明也渐渐成了能交给工具支付的那一笔。他回头承认，刚才讲 Curry–Howard 时，曾经推过的东西现在也有些推不下去，自己也翻车了。但知道世上有这件工具，仍可能用它把能力范围往外扩。

### 1:18:27–1:20:09　报告里的六十四兆，限制的是什么？

他点开 Anthropic 的一篇文章，放大标题，读到大规模形式化软件验证变得可行。谈到一个不崩溃的保证时，他把它说成固件和 64 兆 RAM，接着念出那句令他印象很深的话：这才刚刚开始。

<figure class="demo" id="d31" data-time="1:18:38" title="现场打开的研究报告">
<img src="assets/screen/d31.webp" width="538" height="171" alt="Anthropic 页面放大后可见研究报告标题，页面上没有现场运行的证明结果。" />
<samp>LLMs are making <strong>formal software verification</strong> feasible at a much larger scale</samp>
</figure>

**对照报告原文：** 标题下这项实验说的是 123 个开源库的 239 个测试入口；引言中“少于 64 MB”修饰的是**输入**。运行环境另有限定，包括固定内存预算、单线程、静态链接的 RISC-V 程序，以及所建模的 Linux 行为。不能把这两个限制合并成“只要机器有 64 MB 内存，固件就绝不会崩”。文章也没有保证库的所有功能都符合意图。这里校正的是报告的范围，现场打开的是文章，不是一次验证器运行。

他也不确定现有 Lean、Coq 一类面向数学证明的工作台，是不是最适合程序员的形式。也许还要为程序设计更好的语言；也许不用，人很难受的东西，模型也能像写汇编那样写。过去，一个程序员能把这些原理学进去就不容易；如果数学劳动便宜下来，大项目就不一定一听要证性质便先退却了。

顺着这个判断，他还替一些靠自动数学证明融资的团队捏了把汗：如果通用模型自己把那道难关压低，原来的立足点会怎样？这是课堂评论，没有展示公司的财务或技术对比。问题随即变成：就算数学这关过去了，剩下的是什么？

### 1:20:09–1:23:30　定理旁边有了勾，为什么还要留个问号？

页面先到新标题，又短暂退回去，随后再翻过来。老师在黑板上另画了一份实现。即使现在真的有一个形式化定理，证明助手也依照公理接受了它，那条定理说的，真的是手头这份程序吗？实现对应的是这份规格吗？规格又忠实反映人的意图吗？

<section class="lecture-slide" id="p27" aria-labelledby="p27-title" tabindex="-1">
<header><span>PPT 27</span><h4 id="p27-title">剩下的问题：模型如何和人类世界对齐？</h4><time class="recording">1:20:20</time></header>
<div class="slide-copy">
<h5>如何防止形式化验证变成 “证了个寂寞”？</h5>
<ul>
<li>形式化也可以<strong>执行</strong></li>
<li>形式化也可以<strong>测试</strong></li>
</ul>
<h5>AI 时代</h5>
<ul>
<li>一定程度上掌握你无法掌控的力量 😁</li>
<li>一定要去<strong>体验</strong>超出你能力边界的事情<ul>
<li>并且把它变成你能力的一部分</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样测试形式化本身</summary>
<p>接下来的问题变得更加尖锐：怎样防止“证了个寂寞”？假如要求账户余额非负，模型却给所有操作都加上“原地不动”，确实可能很容易保持非负，却根本没有实现转账。或者它把需要证明的结论偷偷写进前提，后面的推导再严密，也没有回答原问题。</p>
<p>形式化本身也可以执行、也可以测试。我们可以用熟悉的例子运行规格，检查它允许和拒绝哪些行为；可以给错误实现构造反例，看看规格是否真的排除了它；可以继续核对抽象模型与真实实现的对应关系。证明助手检查的是形式系统内部的推导，人还需要借助这些反馈，确认形式化表达对应了原本的意图。</p>
<p>AI 时代的一个重要能力，是在一定程度上掌握自己无法独立完成的力量。去体验超出能力边界的事情，再把提出问题、审查关键步骤、组织反馈的能力变成自己的一部分。</p>
</details>
</section>

<figure class="demo" id="d32" data-time="1:21:02" title="定理旁边打了勾，指向实现的箭头却打了问号">
<img src="assets/screen/d32.webp" width="132" height="89" alt="上面写着带勾的定理，下面另画实现的方框。通向实现的关系旁边还有个问号。" />
<samp>板书读法：Thm 已证　<strong>？</strong>　Impl　—　Spec　—　意图</samp>
</figure>

他回忆以前见过有人拿出很长的 Lean 证明，声称处理了 P 与 NP 的问题。讲的时候他先在“等于”和“不等于”之间犹豫，随后说记得应该是后者。这里没有给出足以辨认那份工作的资料。他想说的教训是，中间一个定义出了偏差，后面检查得再严也救不回来。

他另作比方：假如声称给原问题找到了一个多项式时间的算法，结果定义把问题缩成了一个容易的特例，把最难的一小撮情形删掉了呢？哪怕覆盖了平时看得见的大多数例子，也不能得出对原问题的结论。别把他用来解释错误的假想情形，和前面那份回忆混成一则已经查实的新闻。

对于自己懂一些的问题，他会怎样提防“证了个寂寞”？**把形式化本身当作待测的对象。** 在它描述的是程序执行时，可以拿自己认识的正确执行喂进去，看模型准不准走；再拿明知不合法的执行去试，看能不能拒绝。还可以模拟出更多行为，回头检查关键定义。由此增加的是对翻译没走样的信心，不是这些样例已经把翻译过程证完了。

他把这种把非形式想法变成形式陈述的事叫 autoformalization。讲这个故事不是要大家先能独自写两万行证明，而是去体验超过眼下能力边界的事，再一点点把其中能提出、能判断、能组织反馈的部分收进自己的能力范围。切到下一节时，编辑器里又出现了一个年份。

<figure class="demo" id="d33" data-time="1:23:29" title="原稿把年份、论文和玩笑放在一起">
<img src="assets/screen/d33.webp" width="358" height="189" alt="编辑器在 Proof-carrying code 下面标 1996 年和三十年，接着引用 pcc.webp，再列三种 SOTA 展开。" />
<samp>Proof-carrying code (OSDI'96, Best Paper)<br />是的，你没看错。<strong>1996 (30 年了)</strong></samp>
</figure>

## 交付一份程序，还能要求它带来什么？

### 1:23:30–1:27:17　能不能让过不了证明的断言也过不了编译？

他说，绕了一大圈，真正想谈的是软件质量的未来。为此却翻出一篇很老的文章。后来在 1997 年，以 Proof-Carrying Code 为题的工作让这个名称广为人知；眼前这张图来自更早的 OSDI 1996 工作。

<section class="lecture-slide" id="p28" aria-labelledby="p28-title" tabindex="-1">
<header><span>PPT 28</span><h4 id="p28-title">软件质量的未来</h4><time class="recording">1:23:39</time></header>
<div class="slide-copy">
<h5>Proof-Carrying Code (<a href="https://www.usenix.org/legacy/publications/library/proceedings/osdi96/opening_remarks/proceedings.html">OSDI'96, Best Paper</a>)</h5>
<ul>
<li>PL 和 OS 领域长久的 “相互鄙视链”，软工人瑟瑟发抖</li>
<li>今天的 SOTA 不过是 State of Trivial Arrogance, Slop Optimized To Ascend, Science of Trivial Advances</li>
</ul>
<figure class="art" id="p28-art" title="携带证明的代码由谁检查"><img alt="虚线上方提供者编译并认证，交付机器码与安全证明；下方接收者以自己的安全策略验证，验证结果控制能否执行。" height="1072" src="assets/slides/p28.webp" width="1144"/></figure>
</div>
<details><summary>附录 · 讲义原文｜接收者为何不必只相信提供者</summary>
<p>如果证明可以更便宜地构造，软件交付的形态也可能变化：交付代码时，同时交付它满足某项策略的证明，接收方检查证明，再决定是否接受代码。这就是 proof-carrying code，携带证明的代码。</p>
<p>这个想法不是生成式 AI 时代才出现的。1996 年，Necula 和 Lee 的《Safe kernel extensions without run-time checking》就讨论了用携带证明的方式接纳安全的内核扩展，并获得 OSDI 最佳论文奖。到本课程的 2026 年，已经过去三十年。参见<a href="https://www.usenix.org/legacy/publications/library/proceedings/osdi96/necula.html">论文摘要</a>与<a href="https://www.usenix.org/legacy/publications/library/proceedings/osdi96/opening_remarks/proceedings.html">大会获奖记录</a>。</p>
<p>它把一种责任分工做得很清楚：代码提供者承担构造证明的工作，接收者根据自己的安全策略检查证明。接收者不必因为“作者值得信任”或“模型看起来很厉害”就接受代码。如果 AI 改变了构造证明的成本，这种很早就存在的架构，便可能在更大范围内成为现实。</p>
<p>理解这些历史，也能让我们对动不动就 claim “SOTA” 保持一点幽默感。老师给它编了几个恶搞展开：State of Trivial Arrogance、Slop Optimized To Ascend、Science of Trivial Advances。值得追问的不是一个名次是否足够漂亮，而是工作到底解决了什么问题，与已有思想是什么关系，改变了哪一部分真实成本。</p>
</details>
</section>

沿图往下看。上面有人给你写了程序，你不见得信那个人。就连大家习惯相信的编译器，老师也提醒它确实会有 bug，只是常见的错许多已经被踩到、被修掉，还有大量回归测试。那能不能让交过来的东西旁边就带一份证据？

看虚线以下的 `Proof Validation`。提供者带来的是机器码和有关它的证明，接收者拿自己的安全策略来检查。要求也不见得包罗万象，也许只关心不破坏内存、不会出现指定的失败。内核若要接收外部代码，就有理由关心这种保证。他提到 eBPF 在“接纳前先检查”这个感觉上有点像，也马上说不完全一样。这里谈的是防御性的验收分工，不展开内核操作。

规格藏在哪里？他又回到刚才的平衡树。沿非空的父指针走上去，左或右得有一条边回到自己。这句断言就是一小块规格。今天跑程序，走到这里才检查；要判断关于过去的事，还可以一面收集轨迹一面查。

那未来能不能倒过来？写下一条断言，大模型得把它变成证明助手能接受的证明，交不出来就别让这版代码通过编译。程序带着规格，编译过程也带着检查。老师说，没有大模型的时候也许会问三十年内有没有希望；现在他觉得可能很快就来。假如连“链表始终是合法链表、树始终是一棵树”都不用人付极高的证明成本，可靠性的教材也要重写。**这是设想，不是今天打开某个编译选项就能得到的能力。**

### 1:27:17–1:29:10　老思想搬到系统里，怎么还拿了最佳论文？

回头看年份，他故意说似乎没什么新东西。前面讲的逻辑和证明构造早就有，为什么这样一篇系统论文能得奖？他拿编程语言和操作系统两个领域互相打趣。做语言的人会嫌系统同行反复做自己早做过的事，做系统的人又问，那么漂亮的东西，到底有谁拿去用了？软件工程的人在旁边瑟瑟发抖。

这不是要判两个领域谁高谁低。把“我有一个正确性论证”变成“接收一份实际代码时，谁给策略、谁出证明、谁花一次代价检查”，换了问题，也改变了一个设计能用在什么地方。

昨天又翻了些老文章，老师说自己还在小红书上拿 SOTA 编了几套拆字玩笑，投影上三种展开都在。大家为了毕业可能真要写一篇号称到达最好水平的论文。笑过之后，他反问，历史上那么多了不起的工作，今天能否站在那些人的肩膀上再实实在在往前走一点？

### 1:29:10–1:31:25　程序能证明，哪一部分困难还留着？

他很看好形式化的发展，随即又划出标题里的“没有银弹”。回到意图、规格、实现。假设实现里所有能明确写出的细碎性质都能证明：不崩，数据结构没坏，甚至在给定机器和负载模型下，性能或缓存未命中率能达到某个要求。那就解决了构建软件最难的问题吗？

<section class="lecture-slide" id="p29" aria-labelledby="p29-title" tabindex="-1">
<header><span>PPT 29</span><h4 id="p29-title">当然……There Is No Silver Bullet</h4><time class="recording">1:29:15</time></header>
<div class="slide-copy">
<blockquote>
<p>形式化的价值，依赖于我们能否用比实现更简洁、独立的方式表达“正确”。</p>
</blockquote>
<h5>可以简洁表达的性质</h5>
<ul>
<li>“程序不会 crash”</li>
<li>“没有内存越界”</li>
</ul>
<h5>决定“正确”是什么</h5>
<ul>
<li><span class="aigc">Brooks 在 <a href="https://worrydream.com/refs/Brooks_1986_-_No_Silver_Bullet.pdf">No Silver Bullet</a> 中指出：构建软件最困难的部分，是准确决定究竟要构建什么。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜哪些性质能比实现更简单</summary>
<p>当然，There is no Silver Bullet。形式化的价值，依赖于我们能否用比实现更简洁、独立的方式表达“正确”。“所有数组访问都在合法范围内”是一条可以反复应用的规则；它不需要把程序的每一个实现细节重新抄写一遍。这样的性质特别适合交给验证系统。</p>
</details>
</section>

举一件好表达的事：对每个程序状态，每次内存访问都不得越出合法范围。无论程序里有多少种写法，这句话不必随代码一起膨胀，也不必拿相同的算法重新写一遍。**能够给一个比实现简洁、又独立的判断，形式化才特别有价值。**

最难的是究竟要造什么。1:30:27 左右他先翻到两个例子，又退回这里说，把非形式描述翻译成形式表达，在数学里也并非总是顺利。他提到自己看到过一份证明，自然语言讲的内容和 Lean 实际表达的部分对不上。他不确定是模型翻译时出了偏差，还是别的原因，也认为最终的定理在它依赖的陈述和公理没问题时仍可能成立。这段没展示原材料，不能据此判另一份具体证明真伪。

### 1:31:25–1:33:17　两种满意，各要看什么？

<section class="lecture-slide" id="p30" aria-labelledby="p30-title" tabindex="-1">
<header><span>PPT 30</span><h4 id="p30-title">Autoformalization 也有困难的案例</h4><time class="recording">1:31:30</time></header>
<div class="slide-copy">
<h5>我要一个领导满意的教务系统</h5>
<ul>
<li>领导到底怎么想的？</li>
</ul>
<h5>我要一个用户满意的折叠屏关闭特效</h5>
<ul>
<li>什么是 “自然”、“舒适”、“符合预期”？</li>
<li><span class="aigc">原型和迭代反馈，也在帮助用户发现自己究竟想要什么——需求本身也要经过反馈才能形成。<a href="https://worrydream.com/refs/Brooks_1986_-_No_Silver_Bullet.pdf">Brooks, No Silver Bullet</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜满意可以直接翻译成指标吗</summary>
<p>但“我要一个领导满意的教务系统”，该怎样形式化？领导到底怎么想的？“我要一个用户满意的折叠屏关闭特效”，什么才叫自然、舒适、符合预期？可以记录帧率和延迟，却不能直接把它们等同于满意。自动形式化（autoformalization）要把自然语言意图转成形式表达，而有些意图尚未清楚到可以直接翻译，甚至要在体验原型后才逐渐形成。</p>
<p>因此，证明能力增强以后，问题会继续向前移动：从实现是否符合规格，移向规格是否符合意图。测试、原型和人的反馈不会因此失去作用，它们也在帮助我们决定究竟该证明什么。</p>
</details>
</section>

第一种，做一个领导满意的教务系统。你猜他最看重什么？也许不是性能，甚至未必最在意有没有过崩溃。他向上汇报时正好要展示一个 dashboard，那么那个界面长什么样可能更要紧。老师举的是一种猜测，不是替所有使用者定好优先级。

第二种，做一个让人满意的折叠屏合拢特效。他描述一种看起来很好的过渡：有毛玻璃的感觉，窗口随合拢慢慢折过去，正面屏再接上一段相应的视觉效果。可这显然只是许多好看方案中的一种。要的是自然、舒服、符合预期，还是每个像素必须照这一个版本变化？

人的感觉落在心理和身体经验上。按老师的看法，模型读过极多语料，在数学强化学习里很强，也未必能体会那些很细小的感受。中间还有一大类事情，不是完全写不成形式描述，而是写出来长得让人很难核对。刚才那栋从 Hoare 逻辑一直盖到 Curry–Howard 的楼，碰到这样的问题，先要问地基摆在了哪儿。

### 1:33:17–1:35:10　如果连人类的推理也像一套规则呢？

老师最后特意把接下来的话叫作“暴论”。他猜，人类尤其是用来审慎推理、做数学的那部分 System II，也许是完全理性的。有人把创造性看成天赋，他却愿意拿自己举例：写出一篇有新意的论文，上这样一门课，甚至发一条很抽象的帖子，这些输出能不能都有来路？

<section class="lecture-slide" id="p31" aria-labelledby="p31-title" tabindex="-1">
<header><span>PPT 31</span><h4 id="p31-title">我有一个暴论</h4><time class="recording">1:33:23</time></header>
<div class="slide-copy">
<h5>人类，尤其是 System II，是 Fully Rational 的</h5>
<ul>
<li>最终都由一个形式推理系统裁决</li>
</ul>
<h5>随机性、错误注入与长程反馈</h5>
<ul>
<li>但 Autoformalization 的过程有随机性，以及推理存在错误注入<ul>
<li>如今 AI 都解决了</li>
<li>剩下就是更长程的反馈，以及所有人类被取代了</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜关于人类推理的猜想</summary>
<p>最后留一个课堂上的“暴论”：人类，尤其是负责缓慢、审慎思考的 System II，也许可以被理解为一个最终由形式推理系统裁决的过程；不稳定之处来自把现实转成形式表达时的随机性，以及推理中的错误注入。如果 AI 能不断解决这些问题，再接上更长程的反馈，人类还剩下什么？老师把这个方向推到极端，开玩笑说，剩下就是“人类的灭亡”了。</p>
<p>这是用来挑战直觉的猜想，并非已经得到证明的认知理论或技术预言。它把本讲的问题留给我们：当构造程序、寻找证明都越来越容易时，谁来决定正确的含义，又用什么反馈确认，我们证明的确实是值得证明的事情？</p>
</details>
</section>

他的设想是，底下也许有个把事物和现实联系起来、给候选打分的网络，接着有个接近确定的推理系统。今天觉得某个东西好，明天却觉得不好，可能是把感受到的现实转成可以推理的表达时引入了随机性。推理时再犯个错，又可能把整条路引向意想不到的方向。回过头看，便像是忽然有了一个新点子。

沿这个猜想往下，他认为模型已经能处理很多形式世界里的事情，也能做一部分自动形式化。下一步若能把人的意图真正和模型对齐，再用好后面的推理能力，它或许真会像一个人那样工作。他用自己的判断收尾：到了那一天，他觉得 AGI 就来了。

**片尾三种说法不要合并。** 画面留在“所有人类被取代了”那一页；折叠的讲义里另有一句更极端的玩笑。录像最后能确认的完整意思是上面关于 AGI 的条件式判断，没有接上一段论证，也没有继续的问答。它不是刚刚经证明助手核验过的结论。

## 来源与校订说明

- 蒋炎岩，南京大学《生成式软件工程》2026 年秋季学期，第 12 讲《软件质量保障 (2)》：[课程首页](https://jyywiki.cn/GSE/2026/) · [原课件](https://jyywiki.cn/GSE/2026/slides12.html) · [配套讲义](https://jyywiki.cn/GSE/2026/lect12.md) · [12-Raw 课堂原片](https://www.bilibili.com/video/BV1LaW36WErp/)。官网讲义和课件依 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 署名、非商业使用。此许可不扩大到录像、论文、网页、梗图和其他第三方材料；相关权利归各自权利人。
- 按课堂顺序重编页号、还原可复制文字与数学公式，保留原课件的紫色模型扩写和七幅内嵌图。投影原本分组计数，页上时间是实见该页的一处位置，不一定是第一次出现。第 13、22 页快速翻过，未展开的内容按课件保留。讲义正文含表、代码、列表和公式，随题附于各页。部分外链在本次公开访问中受限，只保留锚文字。
- 课堂用自己的话逐段整理。Whisper large-v3-turbo 两次错位转录，疑处用 SenseVoice 和双机位静帧复核。板书摘录按可辨笔迹和口头解释重新断行、统一记号，不以拼写代替证明。现场只截取相关区域，麦克风排查省略环境标识和操作命令。未能独立辨认的台下声音不补成对话。原片最后一秒按播放器标称时长收束，不据尾音续写。
- 核对范围：[Lamport，精化和辅助变量](https://lamport.azurewebsites.net/pubs/refinement.pdf) · [KLEE 的符号分支示例](https://klee-se.org/tutorials/testing-function/) · [Leroy，CompCert 的翻译边界](https://gallium.inria.fr/~xleroy/publi/compcert-CACM.pdf) · [seL4 首次完成时的统计](https://trustworthy.systems/projects/OLD/l4.verified/numbers) · [Anthropic 与 Theorem 的报告，尤其是引言和限制](https://www.anthropic.com/research/formal-verification) · [Necula 与 Lee，OSDI 1996 论文摘要](https://www.usenix.org/legacy/publications/library/proceedings/osdi96/necula.html)。课堂提到的模型评价、个人研究结果与未来判断，不作为本站独立复现实验的结论。
