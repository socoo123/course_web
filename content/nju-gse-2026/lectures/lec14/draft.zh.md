---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 14 讲《软件发布与运维》· 官网课件、讲义与 14-Raw 课堂录像
license: 官网课件与讲义依 CC BY-NC 4.0 重新编排；录像、画面中的第三方作品另属相应权利人。
status: 00:00–1:31:00 顺序译述，非逐字稿。官网 25 页与原片对齐，讲义随页折叠。游戏运行时有短句不清；运维演示仅节选故障现象和工程判断。
---

# 软件发布与运维 · 课堂整理

## 把一则数学新闻讲清楚有多难

### 00:00–01:09　软件已经做出来了，为什么先看一篇数学论文？

前面已经走过一遍开发过程：从需求、架构到做出一个最小可行产品，觉得质量还差一点，就用软件分析工具做质量保障。有了 Agent，有些工作可以换一种做法。今天轮到容易被放在最后的两件事：怎样把东西交出去，交出去以后谁管。

<figure class="demo" id="d01" data-time="00:05" title="开场打开的是课程源稿">
<img src="assets/screen/d01.webp" width="358" height="121" alt="编辑器上方是软件发布与运维、Review &amp; Comments，下面有黎曼猜想、Lean 和一条双括号配图要求。" />
<samp>软件发布与运维<br />Review &amp; Comments<br />[[配一个解释黎曼猜想的图]]</samp>
</figure>

不过蒋老师打开的源稿里，排在发布前面的是几条刚传来的数学消息。可供机器检查的证明，恰好接着前一讲的程序验证。投影出来的第一张图，说的甚至还不是源稿开头那件事。

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">Review &amp; Comments</h4><time class="recording">00:42</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>紫色带 AI 标记的文字是课件标出的模型扩写。图片、讲义、老师的判断和实际检查结果要分开读。</p>
<h5>热乎的消息……</h5>
<ul>
<li>TCS 变得更有吸引力了；但做题家变得更没用了</li>
</ul>
<figure class="art" id="p01-art" title="论文首页：题名里的两个 V"><img alt="标题是 VP ≠ VNP OVER EVERY FIELD，下面依次写着 CLAUDE、ANTHROPIC。摘要中特别说明，代数类比不解决 P 与 NP 的问题。" height="718" src="assets/slides/p01.webp" width="1600"/></figure>
</div>
</section>

他说几个小时前看到了 Anthropic 的消息。先别急着把它念成大家最熟悉的那个问题。图上的题名是 **VP ≠ VNP**，两个 V 都不能丢。摘要自己也写着：这是代数里的类似问题，并没有解决 P 和 NP 是否相等。怎么会跟线性代数扯上关系？他问台下，理论计算机科学课讲过 permanent 和 determinant 的区别吗？现在的线性代数，第一章难道还在讲行列式？听他接下去的反应，还是。

### 01:09–03:08　行列式展开式前面那个正负号，去掉会怎样？

他把问题交给 Pi，输入的是最普通的“行列式的定义？”。回答在屏幕上不断往下长，他把视图留在最前面。要看的不是后面还有多少种定义，只要看 Leibniz 展开式。

<figure class="demo" id="d02" data-time="01:19" title="先请 Pi 显示行列式的定义">
<img src="assets/screen/d02.webp" width="691" height="233" alt="输入问行列式的定义，输出列出 Leibniz 展开：对所有排列求和，每一项前有符号。" />
<samp>行列式的定义？<br />1. 组合（Leibniz）定义<br />每一项都是<strong>不同行、不同列</strong>的 n 个元素的乘积。</samp>
</figure>

把每一行都用到一次，每一列也都用到一次。这样选出的一组数乘起来，为什么还要看排列的奇偶性，给这项乘上 $+1$ 或 $-1$？学的时候就觉得奇怪：多了这个符号，有些项就会互相抵消。反过来想，如果偏偏想把它们全数出来呢？

他走到黑板右边，画了两列点。左边从 1 到 $n$，右边同样编号。左边的 $i$ 和右边的 $j$ 有边，就在矩阵的第 $i$ 行、第 $j$ 列写 1，没有就写 0。整张二分图现在装在一个 $n\times n$ 的矩阵 $A$ 里了。

<figure class="demo" id="d03" data-time="02:25" title="一项乘积对应一组配对">
<img src="assets/screen/d03.webp" width="117" height="96" alt="板书在左右两列点之间画线，左侧的点分别连到右侧不同位置。交叉的是线，不是共用端点。" />
</figure>

再看一项 $a_{1,\sigma(1)}a_{2,\sigma(2)}\cdots a_{n,\sigma(n)}$。因为 $\sigma$ 是一个排列，右边的点也不重复。选的边只要有一条不存在，乘积就是 0；如果这些边全在，就是 1，恰好贡献一个完美匹配。**去掉符号再求和，得到的是完美匹配的个数。** 这就是这里的 permanent（积和式）。换回行列式，正的一个和负的一个可能正好抵消；再看结果，就不知道刚才有两个了。

### 03:08–05:14　哪些图能把消掉的项救回来？

回到论文页，老师用“算 permanent 比算 determinant 难”带出这条消息。可有些图偏偏能借用行列式来计数。这段他说到“二分图”时停下来改口，接着拿**平面图**举例，在前一幅图左边又画了一张。

<figure class="demo" id="d04" data-time="04:07" title="黑板上另画的一张图">
<img src="assets/screen/d04.webp" width="84" height="90" alt="另一个图的顶点沿上中下三行分布，边不必像前一图那样都跨越左右两列。" />
</figure>

有一套很巧妙的办法：利用图的结构给边安排方向，把原来会互相抵消的项处理好，借线性代数求出匹配数。使他特别着迷的是这条路从什么地方来的。他讲到物理学家研究 Ising 模型的相变，要算配分函数（partition function），碰到了这样的计数问题。过一会儿他把这里的结果称作 FKT 定理。

**校注：** 这里有两次简写。一般平面图的 FKT 方法用带符号的反对称矩阵，匹配数由 Pfaffian 的绝对值给出，行列式是它的平方；平面二分图可用适当加符号的二部矩阵取行列式的绝对值。不能直接拿任意图的 0/1 邻接矩阵求行列式当匹配数。论文讨论的是算术电路的规模下界，也不是两段程序的实测速度。

一个以 Valiant 命名、很多人读博士都在做的问题，怎么一夜之间就有了这样的消息？老师谈到各家希望抢先发布，谈到他个人用公开模型做数学时更看好 GPT，又拿人机合作和公司竞争开了几句玩笑。这些是他对发布时机和模型表现的猜想，投屏没有展示厂商内部的决定或一场对照评测。

### 05:14–07:00　欧拉怎么把数素数变成研究一个函数？

接下来这件事对老师更有吸引力。Levent Alpöge 在手记里说起从小的愿望。老师笑说自己当了逃兵，后来没去做理论计算机科学。但他还记得第一次看到 FKT、第一次看到 ζ 函数时那种震撼：原来人可以拿看起来完全不同的数学工具来研究素数。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">Leonhard Euler</h4><time class="recording">05:32</time></header>
<div class="slide-copy">
<p class="class-note"><strong>排版：</strong>原页的两行长式分行显示。题内原链嵌入了英译 PDF，此处改连同篇论文的馆藏页。</p>
<h5><a href="https://scholarlycommons.pacific.edu/euler-works/72/">解析数论的开端</a> (1737)</h5>
<p><code class="language-math math-inline">\displaystyle\begin{aligned}\zeta(s)&amp;=\sum_{n=1}^{\infty}\frac{1}{n^s}\\[3pt]&amp;=\prod_{p\,\text{prime}}\left(1+p^{-s}+p^{-2s}+\cdots\right)\\[3pt]&amp;=\prod_{p\,\text{prime}}\frac{1}{1-p^{-s}},\quad s&gt;1.\end{aligned}</code></p>
<p><code class="language-math math-inline">\displaystyle\begin{aligned}\log\zeta(s)&amp;=\sum_{p}p^{-s}+O(1)\\[3pt]&amp;\xrightarrow[s\downarrow1]{} +\infty\quad\Longrightarrow\quad\sum_p\frac1p=+\infty.\end{aligned}</code></p>
<figure class="art" id="p02-art" title="欧拉肖像"><img alt="欧拉侧身戴一顶红帽子；课件原图标作 AI 绘制，并非论文中的画像。" height="720" src="assets/slides/p02.webp" width="720"/></figure>
</div>
<details><summary>附录 · 讲义原文｜素数倒数的和为什么不能有界</summary>
<p>换一个几百年前的例子。欧拉想知道，把所有素数的倒数加起来，1/2 + 1/3 + 1/5 + 1/7 + ⋯，能不能得到一个有限的和？逐个生成素数、报出越来越多位小数，恐怕会给人一种它快要收敛的错觉。欧拉换了一种看法。对每个素数 p 写出几何级数 1 + 1/p + 1/p² + ⋯，其和是 1/(1 − 1/p)。把不超过 N 的素数对应的级数乘起来。由于每个正整数有唯一的素因子分解，展开后至少包含 1、1/2、1/3 一直到 1/N 的每一项。于是有下面的不等式，其中乘积取遍不超过 N 的素数 p。</p>
<blockquote>
<p>1 + 1/2 + ⋯ + 1/N ≤ ∏ₚ (1 − 1/p)⁻¹</p>
</blockquote>
<p>左边的调和级数趋于无穷，右边的乘积也得无限增长。可是对乘积取对数，每个因子只贡献 −log(1 − 1/p) ≤ 2/p。如果素数倒数之和有界，乘积的对数也会有界，矛盾。素数倒数之和确实发散。原来，整数的乘法结构可以用无穷级数来研究，这正是解析数论给人的惊喜。<a href="https://scholarlycommons.pacific.edu/euler-works/72/">欧拉原文及英译</a></p>
</details>
</section>

约 06:00，他点开“解析数论的开端”。他口头称作欧拉原文，屏幕上实际是英译本。先看到标题和两个年份，再往下翻，一页一页几乎都是分数的加减和级数的变换。

<figure class="demo" id="d05" data-time="06:09" title="打开欧拉论文的英译本">
<img src="assets/screen/d05.webp" width="469" height="138" alt="PDF 首页题名为 Several Remarks on Infinite Series，标有 1737、1744 和页码 160–188。" />
<samp><strong>Several Remarks on Infinite Series</strong><br />Comment # 72 … 9 (1737), 1744, p. 160–188</samp>
</figure>

他先找大家熟悉的两个路标：调和级数 $1+1/2+1/3+\cdots$ 发散，平方倒数之和却收敛到 $\pi^2/6$。这些东西看着很初等，妙处在于它们能把两件事接起来。回到幻灯片上方：左边是按整数求和，右边每个素数贡献一个因子。把右边乘开，每个整数由自己的素因子分解出现。

再取对数，乘积就变成按素数求和。老师说，这样能看出素数有无穷多个。课件写到的其实更强：**素数的倒数加起来也发散。** 式子从 $s>1$ 的一侧逼近 1，并不是在收敛公式里直接代入 1。折叠讲义给了另一个看法，只取不超过某个上限的素数，也能比较出矛盾。

### 07:00–08:32　说证明过了检查，究竟检查了哪一步？

从研究一个函数怎样反映素数的分布，老师转到那条让他吃惊的消息。他说，困扰人们一百五十多年的黎曼猜想，就这样有了证明。注意这张图只是画出猜想在说什么，不是拿三个点去证明所有的点。

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">然后……</h4><time class="recording">07:04</time></header>
<div class="slide-copy">
<h5>黎曼猜想的证明通过了多个 Lean kernel 的<a href="https://leanprover-community.github.io/blog/posts/riemann-hypothesis/">独立检验</a> (眩晕瘫坐，原子弹爆炸 💥)</h5>
<figure class="art" id="p03-art" title="临界带与正中间的直线"><img alt="蓝色竖带左右界分别标为实部 0 与 1，中央绿线标为实部 1/2。三个示意点都在绿线上，箭头标为 ζ(s) = 0。" height="720" src="assets/slides/p03.webp" width="1080"/></figure>
</div>
<details><summary>附录 · 讲义原文｜验收证明之前先验收命题</summary>
<p>先回到上一讲的程序验证。2026 年 11 月，Levent Alpöge 公布了与 Claude 合作完成的黎曼猜想证明。这个猜想关心黎曼 ζ 函数在复平面上的非平凡零点，断言它们全都落在实部等于 1/2 的直线上。这些零点的位置关系到我们能把素数计数的误差控制得多紧。听到这种级别的数学新闻，除了找把椅子坐稳，学软件工程的同学恐怕还想知道，究竟是谁验收的？</p>
<p>Lean 是一种可以写下数学命题、也可以检查证明的语言。Lean 和 Mathlib 社区分别核对了两件事。首先，数论专家审视了数学库里的命题，两种独立工具比较了作者所证的定理和这个命题，确认二者一致。其次，多位复核者从源代码导出了相同的证明，Lean 内核和其他独立实现的检查器分别检查了其中的推理。如果检查器接受了一份证明，我们就有理由相信它写下的命题。至于那个命题说的究竟是不是“黎曼猜想”，还得由熟悉数论的人来判断。<a href="https://leanprover-community.github.io/blog/posts/riemann-hypothesis/">Lean 与 Mathlib 社区的联合说明</a></p>
</details>
</section>

**核对消息：** 课件所链的联合声明分开说明了几件事：专家审过 Mathlib 的命题；其他人能从源码导出同样的证明；两种工具确认作者证明的正是库里的命题；再由多个检查器审查导出的证明。这里转述的是声明，并没有在讲台上重做这些检查。能检查推理，不等于已经由人读懂了整条思路。

老师把背后那位数学家 Levent Alpöge 戏称为“Prompt 大师”。7 月的 Jacobian 猜想反例给他的印象很深：找出来很难，有了具体对象，倒可以用 Mathematica 很快检查。他描述了一个有趣的问法：假装是自己随手找到了反例，问 Claude 或 GPT 可能是真的吗？对方会先拿“这么多年都没人解决”表示怀疑。像人一样谨慎，也不能替代验算。这是他讲的情景，现场没有挨个模型重试。

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">Prompt 大师 Levent Alpöge</h4><time class="recording">07:35</time></header>
<div class="slide-copy">
<h5>7 月的 Jacobian 猜想反例</h5>
<ul>
<li><span class="aigc">一个三元多项式映射，Jacobian 行列式处处为同一个非零常数，却把三个不同的点映到了同一点。给你这个输出，你能反推出哪个输入？<a href="https://arxiv.org/abs/2608.00222">反例</a></span></li>
</ul>
<h5>11 月的 Navier–Stokes 反例</h5>
<ul>
<li><span class="aigc">Alpöge 与 Tristan Buckmaster 提出了一个反例。三维流体从光滑的初态出发，即使没有外力，解也会在有限时间内失去光滑性。用于复核的数值证书尚待公开。<a href="https://github.com/tristanbuckmaster/navier-stokes">论文与形式化证明</a></span></li>
</ul>
<h5>牢牢掌握了 “引导 AI 的命门”</h5>
<ul>
<li>人类又回到念魔法咒语的时代了 😂</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜三个结果分别声称解决了什么</summary>
<p>Alpöge 此前也给过三维 Jacobian 猜想的反例。他构造的多项式映射，其 Jacobian 行列式处处等于同一个非零常数，在每个点附近都可逆。可是拿出某个输出，你会发现好几个输入都能得到它，全局的逆也就无从谈起。他和 Tristan Buckmaster 又提出了三维 Navier–Stokes 方程从光滑初态出发、在有限时间失去光滑性的反例。到本讲时，两人公开了论文和形式化代码，复核数值条件所需的证书和计算仍待公开。差不多同时，Anthropic 公布了署名 Claude 的 VP ≠ VNP 论文，其结论针对计算多项式的算术电路。读者如果顺手把标题写成 P ≠ NP，就已经在转述时换了一道题。<a href="https://arxiv.org/abs/2608.00222">Jacobian 反例的数学说明</a> · <a href="https://github.com/tristanbuckmaster/navier-stokes">流体方程论文与复核材料</a> · <a href="https://hexagonmath.org/2611.00954v1">VP ≠ VNP 论文</a></p>
</details>
</section>

他还提到 11 月的 Navier–Stokes 消息也和这位研究者有关。这里要保留课件紫字里的限定：有论文、有形式化代码，和别人已拿到数值证书、复算了所需条件，是两种进度。老师推荐大家去读 Alpöge 的短手记；他特别想知道，一个人怎样才能把模型引到有希望的位置。

### 08:32–10:26　连翻两张没有标题的图，是想说什么？

第一张像一页古书。老师说自己念不出那个词，倒是请大家注意右下角的形状。开头一长串字母，一行比一行短；少掉一个字母，仿佛病痛或灾祸也跟着少一点。他讲的是古代关于咒语的迷信。

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">无题（原页仅配图）</h4><time class="recording">08:41</time></header>
<div class="slide-copy">
<p class="class-note"><strong>原页无题。</strong>先看右下角，再看下一张图。</p>
<figure class="art" id="p05-art" title="右下角逐行缩短的字串"><img alt="一页带彩色首字母和红色旁注的手抄本。右下角的字母串从长到短排成倒三角，末行只剩一个字母。" height="1200" src="assets/slides/p05.webp" width="844"/></figure>
</div>
</section>

下一张换成了一幅动漫风格的画。他问有没有人看过，等了一下，接着说那就不知道这个梗了。没有听清独立的片名回答，两页原图也都没有题名。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">无题（原页仅配图）</h4><time class="recording">08:57</time></header>
<div class="slide-copy">
<p class="class-note"><strong>原页无题。</strong>图中没有人物署名，不能把这幅画当成数学家的现场照片。</p>
<figure class="art" id="p06-art" title="紧接手抄本的第二张无题图"><img alt="蓝黑背景上的绘画：左边是穿白衣、戴花饰的长发人物，右前方是穿西装、戴眼镜的人物。图上没有文字或身份标注。" height="637" src="assets/slides/p06.webp" width="1096"/></figure>
</div>
<details><summary>附录 · 讲义原文｜为什么提示词离不开对问题的理解</summary>
<p>课上把 Alpöge 戏称为“Prompt 大师”。据他回忆，合作中有一步是先在一个简化问题里发现两种方法可以配合，再认出大问题里哪一步有同样的结构，把 Claude 带到那里。模型随后走得比他预想的远得多。这样的提示词很难从一句通用的“请深度思考”里搜出来。写下那句话的人，得先看见两个问题之间的联系。<a href="https://alpo.ge/remark.pdf">Alpöge 的研究手记</a></p>
</details>
</section>

他又很快翻回手抄本、数学家和论文。原来这个比方里，模型就在那儿，跟它来回交涉、不断改口的那个人像个念咒语的人。他觉得 Anthropic 的例子里有很强的数学家引路，而另一路是让模型自己大量尝试，最后交给 Lean 检查。这里是他眼中的两种做法，不是两家公司公开确认的完整流程。约 09:32 他提了一个“七百多”的数，没有说清这段里该数的是什么，不据此比较两方成绩。

**旧咒语和新咒语有个根本差别。** 前者有没有效拿不出证据；今天“许愿”之后，软件真的摆在那儿，可以让人试，写成形式语言的证明也可以交给检查器。于是又有一个问题：当做题、写软件、做科学都能这么快，工具会让人进步，还是让人停在第一个答案上？

## 给机器一个答案，还是给它一把尺子

### 10:26–13:26　如果伽罗瓦有大模型，群论就不会诞生了吗？

这一页约 09:49 已经翻到，老师到这里才把问题提出来。他用鼠标选中“可能群论就不会被发明了……”那一行，很快又倒回第一张论文页。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">如果 Galois 时代有 LLM</h4><time class="recording">10:36</time></header>
<div class="slide-copy">
<h5>可能群论就不会被发明了……</h5>
<ul>
<li><span class="aigc">把一个五次方程交给模型，它很快就能给出五个根的数值近似。你会就此收工，还是接着问「哪些方程的根可以用根式写出来」？</span></li>
<li><span class="aigc">Galois 盯住的是根之间的关系。交换哪些根，仍能保持所有有理系数的代数关系？这些置换组成的群，决定了方程能否用根式求解。</span></li>
</ul>
<h5>吗？</h5>
<ul>
<li>我不这么认为</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜交出五个近似根以后</summary>
<p>如果 Galois 当年有大语言模型，会不会拿到五次方程的五个近似根就收工，群论也就没人发明了？玩笑有趣的地方在于，交出五个数之后，人还可以追问“哪些方程的根可以用根式写出来”。研究根之间哪些置换保持代数关系，才把人带到了群论。工具让一个问题变便宜，也给了人力气去问下一个问题。</p>
</details>
</section>

他拿大家正在猜的另一件事打比方：2026 年能不能见到 P 和 NP 关系的证明？他提到预测市场，也说自己觉得有希望。这里是在预测，并没有把第一页的结果改口说成 P 与 NP 的结论。

回答群论的问题，他先说了一个很悲观的判断。假如一个人反复训练出来的本领，只是在题目已经给定以后迅速交一个答案，靠这件事谋生会越来越难。不是说练习没用。他拿体力打比方：在机械化以前，能搬多少、走多远直接限制生产力；后来大家仍跑步、看足球和篮球，理由却可能变成长寿或观赏比赛。

再后来，人能组织更多的人和机器，能发明计算机、强化学习这样的工具，智力成了另一把尺子。如果这件事也变得便宜，下一种稀缺的东西是什么？他说还不好讲。屏幕从下一页退回来时，他才把自己的回答说足：人当然可以躺平，但也可能借同样的工具，发明出更多像群论这样的东西。课程为什么鼓励大家多试？连亲自试的机会都没有，就很难知道模型会给你什么，又能怎样把结果改好。

### 13:26–16:39　证明了比多项式大，还能追问什么？

老师又退到第 1 页，说起自己写过的一则短回答。即便把今天的消息看成人类智力所能企及的高峰，也已经有下一批问题可问。他让大家盯着摘要里的指数，转身在黑板原来的图下面补字。

<figure class="demo" id="d06" data-time="15:31" title="把复杂度问题写回原来的图下面">
<img src="assets/screen/d06.webp" width="159" height="114" alt="图下增加 PTIME 的字样，右边的估计后有问号。这里是老师比较问题的板书，不是一份证明。" />
<samp><strong>PTIME</strong></samp>
</figure>

一边是学过的、可以用多项式时间计算的行列式。另一边，他用“在极多种可能性里藏着一个答案”解释为什么人们会猜穷举很难避免。再回到纸面，题图里那一项写的却是 $m^{c(\log m)^{1/3}}$。它的指数会随 $m$ 增长，和固定次数的多项式不同；它又不是他黑板上带问号的那种按规模指数增长的猜想。**已经给出的下界有多大，和真实代价到底有多大，仍是两道题。** 这里的穷举说法是直觉，不是所有 NP 问题都必须穷举的定理。

他把新问题出得更不规整：就给你一台具体的计算机、一秒钟，究竟能算哪些东西？传统理论工作者也许不愿碰，因为问题结构不好，缺少方便的工具。现在可以开始想这些过去不太敢想的事了。至于“会许愿以后文科生最值钱”之类的流行说法，他愿意换个表述：带着自己真正知道的东西来跟强模型合作，才可能想出别人没想到的题目。

### 16:39–19:20　要蒸馏自己，为什么先把答案藏起来？

投影回到第 8 页。这一页在前面来回翻过几次。老师给了一个同学们现在就能试的小实验。它和发明群论当然不一样，相像的地方在于：从少数例子里找出一套能用到别处的办法。

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">新工具、新方法、新视角</h4><time class="recording">16:40</time></header>
<div class="slide-copy">
<h5>怎么找到「效用最大的 prompt」？（<a href="https://jyywiki.cn/GSE/2026/lab3.md">Lab3</a>）</h5>
<ul>
<li><span class="aigc">把你纠正过的回答做成考题。模型看不到你的答案，换一个 prompt 再做一次，这次能抓住你在意的要点吗？</span></li>
<li>把找到的 prompt 再内化到模型中（人类的 RSI 之路）</li>
</ul>
<h5>当工具越来越多</h5>
<ul>
<li>AI「近乎无限的注意力」就有优势了<ul>
<li><span class="aigc">你改一次 prompt，Agent 可以把积累下来的每道考题都重做一遍，找出哪些旧判断也跟着变了。</span></li>
</ul>
</li>
<li>因此我坚定地相信，品味、few-shot learning 等都不是本质的技术困难<ul>
<li>人类 (社会性动物) 学会了 “共情他人” 的能力</li>
<li>模型也可以学会 “共情模型”，就有 “品味” 了</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜修改提示词时怎样防止退步</summary>
<p>Lab3“蒸馏你自己”就是个伸手可及的实验。把自己纠正过的回答留下来，遮住参考答案，让 Agent 用改过的提示词重做。一次改动也许治好了今天的毛病，却让它把昨天做对的题做错了。人很难每次都把旧题重判一遍，Agent 却可以。这样找到的“效用最大”是相对于你的任务和评价而言的，有效经验可以留在提示词里，也可以进一步训练进模型。人类靠工具改进做事的方法，再把改进传给下一轮，这就是课程里说的递归式自我改进。随着可用工具越来越多，模型能反复照看许多人顾不过来的细节。我因此相信，品味和少样本学习（few-shot learning，也就是从少数示例中领会用意）都不是模型面前根本性的技术障碍。大家可以拿这个判断和自己的实验结果对照。<a href="https://jyywiki.cn/GSE/2026/lab3.md">Lab3：蒸馏你自己</a></p>
</details>
</section>

点开 [Lab3「蒸馏你自己」](https://jyywiki.cn/GSE/2026/lab3.md)，网页先是一大块“你说得对，但是……”的梗图。老师问大家有没有见过所谓 GPT 在婚礼上致辞的玩笑，随即把页面往下滚，停在三条要求上。

<figure class="demo" id="d07" data-time="17:38" title="Lab3 实验页：哪一轮不能看到答案">
<img src="assets/screen/d07.webp" width="656" height="82" alt="实验页把单独做题、与本人原答案比较和修改提示词后重跑分成三个动作。" />
<samp>要求 Agent 在<strong>隔离的上下文</strong>（即看不到你的输出）的情况下，完成给定的任务。</samp>
</figure>

先做一个评测集。收到了一封邮件，这封邮件是任务，你当时怎么回是答案。作文题和你真正写的文章也行。多积累几对，才能看出哪些地方代表你的偏好。给模型做题时，不能把自己的答案也塞给它，否则根本不知道它有没有学会。

过去可以把输入、输出配成训练数据。可一个人手头有多少封特别能说明问题的邮件？老师把这称为真正的 few-shot 场合。他不指望直接用这么几个样本调一遍权重，就能把模型变成自己。那就倒过来：能不能找一段提示词，除了给模型交代任务，还说清楚**我在什么情况下会怎么想**？

### 19:20–20:57　为什么不停追加禁用词，反而越来越不像自己？

往上翻刚才那张图，满眼都是“不能”“不代表”“并非”。老师要的是正面的指导。每见一句讨厌的话就加一条例外，最后禁用表越来越长，模型照样不知道下一次应该抓住哪个观点。

哪怕第一版提示词完全是自己手写的，也可以开始比较了。取出一个任务，模型看不到参考答案，独立交一份；等到评判时，再把两份放到一起。重点看它有没有抓住原回答最有价值的思路、见解，而不是只看措辞像不像。页面这时又滚回了配图。

<figure class="demo" id="d08" data-time="20:30" title="课上再次翻到实验页的配图">
<img src="assets/screen/d08.webp" width="631" height="339" alt="图中央写着不是而是，旁边有不能、不代表等高频说法，图下还提及生成图片的文字错误。" />
<samp><strong>不是而是</strong> · 不能 · 并非 · 不代表</samp>
</figure>

一个任务做得好，姑且给 95 分，另一个可能只给 75 分。黑板上两行都留下来了。只要前后用同一把尺子，就能修改提示词、重做，再检查哪些分数变了。这两个数字是在讲怎样取得反馈，不是两种模型的成绩单。

<figure class="demo" id="d09" data-time="20:45" title="同一批任务，怎么给新回答判分">
<img src="assets/screen/d09.webp" width="204" height="114" alt="黑板左边框中有 prompt，旁边是 task 和 ans 的配对，右边两行写着 95 和 75。" />
<samp>评测集：task → ans<br /><strong>95、75</strong></samp>
</figure>

他报告了一个不大的收获：用自己在搭的框架让能力较强的模型评论文，有些他会留意的事情，模型也能自己提炼出来。他紧接着补了一句，**不是全靠模型自己想到，仍有一部分是他明确写进提示词的。** 现场没有公布评测集和统一跑分。

### 20:57–23:15　一份手稿为什么像一段能传下去的提示词？

他退回伽罗瓦那一页，讲了一个自己也不确定真假的传说：决斗前夜写下几页手稿。到底是不是两页，他也没把话说死。他要借的是这个画面：一个人的想法被压进很短的文字，另一个很强的人读懂它，接着推理，竟能把另外一些题也做得更好。从这个角度，一份有用的理论就像一段能迁移的好提示词。

这也解释了为什么有了模型，人参与的反馈循环还没有消失。每个人带着自己的领域和偏见看世界，两个人的出发点不同，凑到一起才可能多出东西来。如果把所有资料都集中给同一个很强的模型，同一道题它也可能总朝一个方向想，除非有新的提示把它扳过去。

他提到自己观察到的做法：拿两个或三个强度相近的模型，让 Claude 和 GPT 之类互相审阅，处理很长的任务时，有时能收敛到更好的方案。这是经验判断，不是保证换几个评审就能避免共同出错。

### 23:15–26:00　听一句话就顿悟，之后还得做什么？

机器学习里常有人说，模型拿到一两个样本不能很好地泛化。老师说，如果只把这点材料变成梯度，做一次更新，当然很难指望它举一反三。再想人突然豁然开朗的时候：听到了一个观点，还得拿自己的经历去对照，在脑子里换几个情形试一试。

他在黑板上添了“举一反三”，称这个过程也要计算，而且是遇到新问题时的计算（test-time computation）。所以他想让大家做 Lab3，拿真实任务试。每个人都可以带着自己的偏好给出一种解释，让模型到不同任务上展开尝试，看看这几页“手稿”究竟值多少。

如果短短一条理论能解释许多事，人就愿意把它学下来。这是他这里所说的压缩。新理论又成了下一次发现的工具，这就是他觉得有趣的递归式自我改进。他也说不准怎样训练出专门发明理论的能力。积累的工具越多，人的记忆和注意力越不够，能长时间来回调用不同领域工具的模型，优势反而越明显。

### 26:00–28:53　上课时心里坐着一个听众，跟品味有什么关系？

老师再次表明自己的判断：品味和少样本学习，在他看来都未必有根本性的技术障碍。眼下未必已经有人做出了合适的框架，为什么他还这样想？

口渴了去喝水，动物也会。可人在社会中还会给别人建模。他眼前是不同年级的同学，脑子里仿佛还坐着一个虚拟听众。他一边讲，一边猜刚才那句话台下听了会是什么反应。声音压得很小合适，还是应该说得更有把握、更有说服力？这个判断快到来得及影响下一句话、下一个 token。上课在这个意义上也有点像表演。

假使一种模型能预想另一种模型往下会怎么推、会给什么评价，另一种也能反过来预想它，是不是能出现某种社会性的反馈，甚至是“品味”？他把课件最后一句选出来，口头却把它留成了一个**开放问题**。不能把“我相信能做到”读成“已经验证做到了”。

到这里他又想起开课时的玩笑：说不定学期还没结束，第一堂课讲的就已经失效了。这几个月的确变化很快，他自己也不知道有多少内容得重想，只希望大家从中得到一些启发。投影翻回最初的论文，又回到源稿。

## 写完一个游戏，先问谁能拿到它

### 28:53–31:12　如果把编程工具交给四五年级的小学生呢？

老师往下滚到“软件的发布”。源文件里还是几行很短的例子，有程序名、图片和一个网页地址。后面让模型补一些早期软件发行的故事。

<figure class="demo" id="d10" data-time="28:56" title="从新闻和实验切回发布源稿">
<img src="assets/screen/d10.webp" width="352" height="185" alt="编辑器写着编译命令、把 binary 发到群里和缺库的抱怨，另用双括号请模型补充早期发行案例。" />
<samp><strong>gcc -o cs-go cs-go.c</strong><br />[[总结一下早期的软件发布方式，可以找一些有趣的案例]]</samp>
</figure>

游戏页已经放出来了，他先接着讲“和你对齐”究竟是什么意思。做前端时，每次都要求像照片一样真实，你自己说的 photorealistic 是哪一种效果？读研究生报了一个导师，头几次组会常会得到一些很委婉的批评，连 Git 仓库该怎样管，老师都会一点点告诉你。几次之后才知道这个组做事的标准。你跟模型也需要这样一个过程，有些经验最后就能写进提示词。

他最近在想另一件事，特意说明**还没实现**：如果要让小学四五年级的孩子也能许愿编程，应该交给他一个什么样的 harness，也就是包在模型外面、陪他做事的那套工具？

只告诉模型“对面是个小学生”，它可能突然变得特别啰嗦。孩子不一定愿意读这么多字，他更想跟模型一起把一个困难的东西做出来。另一头，硬把所有概念都讲成苹果、香蕉，接着突然跳到一段抽象内容，也不见得能听懂。给多少反馈，哪些地方帮他挡住坑，这才是设计问题。他邀请感兴趣的同学课后聊。后面讲到怎样分享网页，马上就有了一个具体例子。

### 31:12–33:01　把可执行文件丢进群里，跟点开网页是一回事吗？

假设需求对齐了，连游戏也做出来了。怎么发？老师用鼠标选中编译命令和后半句话。把 C 文件编成一个 binary，再想办法拷给另一个人，这是最直接的想法。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">软件的发布</h4><time class="recording">31:24</time></header>
<div class="slide-copy">
<h5>游戏做完了，可以发布了！</h5>
<ul>
<li><code>gcc -o cs-go cs-go.c</code>，把 <a href="https://itbanana.com/demos/fable-52/fps.html">binary</a> 往邮件列表（QQ 群）里一丢<ul>
<li>群友问「哎呀，怎么缺少 <code>libSDL2-2.0.so.0</code>？」😁</li>
</ul>
</li>
</ul>
<figure class="art" id="p09-art" title="课件里的游戏俯视图"><img alt="画面中有沙色围墙、栈桥和木箱。上方两队比分均为 0，计时器为 4:59。下面现场打开的网页另有标题。" height="875" src="assets/slides/p09.webp" width="1400"/></figure>
</div>
<details><summary>附录 · 讲义原文｜是谁提供游戏依赖的动态库</summary>
<p>如果一个游戏通过了所有测试，作者能在自己的电脑上顺利打完一局，离“发布成功”还有多远？把可执行文件发到群里，第一位同学双击就能告诉你答案。再过几天，这位同学玩出了好成绩，舍不得删存档，你还得想办法给他升级。从这一刻起，你既要让程序在别人的环境里运行，还得想办法在有人使用它的时候修改它。</p>
<p>回到我们的游戏。在开发机上用 GCC 编译、链接，得到可执行文件 <code>cs-go</code>，往 QQ 群里一丢。第一位群友就发来一条报错，说缺少 <code>libSDL2-2.0.so.0</code>。游戏用了 SDL 这个多媒体库，你的机器上恰好装着它，群友收到的却只有可执行文件。操作系统的加载器找不到游戏需要的动态库，还没运行到你写的第一行游戏逻辑就停了。发游戏的人得做个决定，这个库该由谁提供？<a href="https://itbanana.com/demos/fable-52/fps.html">课堂游戏的浏览器演示</a></p>
</details>
</section>

实际操作走的是另一条路。画面一度前翻到发行史，又退回来。约 31:45，鼠标在 `binary` 上，浏览器角落出现网页地址。点击后黑屏加载，进度条上方出现 **SALTLINE**。老师把它称作 Fable 5.2 的作品，认为它是需求和模型对得比较好的一个例子。

<figure class="demo" id="d11" data-time="32:01" title="点开课件链接，网页出现 SALTLINE">
<img src="assets/screen/d11.webp" width="379" height="157" alt="黑底启动页写着 SALTLINE，下方有 DEPLOY、SETTINGS、CONTROLS。" />
<samp><strong>SALTLINE</strong><br />DEPLOY · SETTINGS · CONTROLS</samp>
</figure>

约 32:04，从菜单切进游戏，镜头沿码头在集装箱之间移动。32:21 左右出现暂停菜单，随后退回源稿和幻灯片。

<figure class="demo" id="d12" data-time="32:14" title="进入集装箱码头场景">
<img src="assets/screen/d12.webp" width="712" height="328" alt="投屏中已经出现第一人称视角和码头上的集装箱；这和课件俯视图不是同一个视图。" />
</figure>

**画面和声音的边界：** 32:02–32:18 附近能辨出老师还在讲这些东西是怎样生成的，几句短评和末尾的词听不稳，不补成具体技术清单。画面足以确认网页能进场景，没有演示在另一台电脑上安装刚才那份 C 程序，更没打完一局。稍后老师还会回来评价流畅度。

让群友拿到一个本地可执行文件，问题不一样。他提醒大家想想计算机系统基础课：`make` 通过了，接着 `make run`，迎面却是一个错误。幻灯片假设的是用户缺 `libSDL2-2.0.so.0`。你的机器上有，不等于把那个文件发出去时它也跟着走了。**这是课件举的报错，不是刚才网页弹出的错误。**

### 33:01–35:20　一本书和一套软盘，分别替用户做了什么？

更早的时候怎么把游戏送到玩家手里？把源代码和运行示例一起印出来。买书的人自己把代码敲进电脑，就能得到这个游戏。老师说自己二十多年前学 BASIC 也这么干过。照着一小段例子敲，完整程序当然没有全背下来，却会留下印象。他拿刚刚讲过的神经网络“反向传播”开自己的玩笑。

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">以前的游戏是怎么到玩家手里的？</h4><time class="recording">33:12</time></header>
<div class="slide-copy">
<h5>一本书就能发行游戏</h5>
<ul>
<li><span class="aigc">《101 BASIC Computer Games》把源码和运行示例一起印在纸上。读者逐行敲进电脑，输入 <code>RUN</code>，对着书看自己敲对了没有。史密森尼馆藏</span></li>
</ul>
<h5>一张软盘还可以替作者招揽下一位玩家</h5>
<ul>
<li><span class="aigc">《DOOM》把第一章做成共享版。你拷给室友，室友还能拷给隔壁宿舍。</span></li>
<li><span class="aigc">想玩后面的章节？打开游戏目录里的 <code>ORDER.FRM</code>，照着填单，寄钱订购。id Software 的 README</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样让下一位读者也得到游戏</summary>
<p>早年的发行物有时就是一本书。《101 BASIC Computer Games》把程序印在纸上，读者把代码逐行敲进自己的机器，再对照书上的运行示例。后来《DOOM》把第一章做成共享版，一份游戏可以从你的宿舍拷到隔壁宿舍，想买完整版的人在游戏目录里就能找到订购单 <code>ORDER.FRM</code>。有趣的是，发行者除了交付程序，还安排了玩家如何发现游戏、如何得到下一部分。《101 BASIC Computer Games》馆藏 · id Software 随游戏分发的说明</p>
</details>
</section>

课件下半还有共享版和订购单的故事，老师没有逐项讲，接着就翻到一张非常大的软盘照片。看标签上那句很小的说明：在 A 盘提示符后输入 `SETUP`，按回车。现在流行写在下载页里的“下一步怎么做”，那时候直接印在盘上。

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">Windows 3.0a 装在 15 张软盘里</h4><time class="recording">34:10</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>标题说的是 3.0a 的一套发行介质，配图标签实际印的是 Version 3.0、Disk 1。</p>
<h5>每张 360K，同一套盘要照顾三代 PC</h5>
<ul>
<li>8086/8088 跑 Real Mode，286 可跑 Standard Mode，386 可跑 Enhanced Mode。<a href="https://learn.microsoft.com/en-us/archive/msdn-magazine/2000/july/under-the-hood-happy-10th-anniversary-windows">回顾</a></li>
<li><span class="aigc">用户只管在 DOS 里敲 <code>WIN</code>。判断这台机器能跑哪种模式，是 <code>WIN.COM</code> 的活。</span></li>
</ul>
<figure class="art" id="p11-art" title="Windows 安装软盘的标签"><img alt="黑色软盘上写有 Disk 1、For DOS Systems、Low-density (360K)、Version 3.0；提示在 DOS 下运行 SETUP。" height="1024" src="assets/slides/p11.webp" width="1004"/></figure>
</div>
<details><summary>附录 · 讲义原文｜同一套软盘怎样照顾三代机器</summary>
<p>Windows 3.0a 有一套发行介质足足用了 15 张 360 KB 软盘。即使用户都从 DOS 启动，手里也可能是三代机器。8086/8088 可以跑实模式，286 可以用标准模式，386 可以用增强模式。用户只需敲一个 <code>WIN</code>，判断机器具备哪些条件、该启动哪种模式，是 <code>WIN.COM</code> 接过去的工作。今天说“支持 PC”，也得先看看群里坐着哪些玩家。Windows 有 x86-64 和 ARM64，Mac 有 Intel 和 Apple 芯片，同样用 x86-64 Linux 的两个人还可能装着不同的动态库。老核显能不能按承诺的最低画质打完一局，也是产品要兑现的承诺。<a href="https://learn.microsoft.com/en-us/archive/msdn-magazine/2000/july/under-the-hood-happy-10th-anniversary-windows">Windows 3.0 的启动模式</a></p>
</details>
</section>

他指着 `Disk 1`、`For DOS Systems` 和 `360K` 读。介质容量是一件事，另一件事是插这张盘的计算机已经分成了好几代：16 位的 8086、8088，有保护模式的 286，再到 386。同一套东西得考虑三种硬件环境。课件里连着一篇 2000 年的回顾文章，讲当时系统内部怎样组织。他感叹一个程序能照顾到 8086 和 286，顺口把这种愿望类比到今天的 ARM 和 x86；这不是说随便编一个文件，两种处理器都能直接执行。

### 35:20–38:55　支持今天的 PC，要在多少种机器上试？

投屏又快速退回游戏页。如果交付物就是刚才那类独立 HTML 文件，按他的说法，大约 1.4 兆，发那一个就可以了。这里的大小是老师口述，现场没有打开文件属性核对。换成原生应用，一个“支持 PC”立刻带来一串决定。

先问 Windows。可以不支持 XP 和 Windows 7，只做新的系统；那还要不要把 x86-64 和 ARM 两种版本都发出去？再问 Mac。现在买得到的是 Apple 芯片的机器，老的 Intel Mac 要不要管？更早还有 PowerPC。他一边回忆一边问第一代是不是 2018 年，没有在课上查定。就 Mac 的 M1 而言，苹果发布公告的日期是 **2020 年 11 月**。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">今天说「支持 PC」，到底支持谁？</h4><time class="recording">36:40</time></header>
<div class="slide-copy">
<h5>QQ 群里坐着什么样的玩家？</h5>
<ul>
<li><span class="aigc">室友用 Windows，先问是 x86-64 还是 ARM64。隔壁用 Mac，还得问是 Intel 还是 Apple 芯片。</span></li>
<li><span class="aigc">终于来了个跟你一样用 x86-64 Linux 的同学。他的发行版里有你链接的那个版本的 SDL 吗？</span></li>
<li><span class="aigc">两个人都进了游戏，一个用新独显，一个用老核显。你承诺的最低画质，在哪块 GPU 上跑过？</span></li>
</ul>
</div>
</section>

到了 Linux，除了 x86-64、ARM64，他又抛出龙芯这个选项。作为一家在国内供货的软件公司，你敢不敢把它排除在外？架构选定还没完，同一个架构，发行版里能不能找到你链接的那个版本的 SDL？他预告下一讲谈开源生态时会再说 Snap、Flatpak。把运行环境更多地跟着应用带走，包可能变大，换来的是不那么容易被宿主机的差异绊住。他用“有点像虚拟机”帮助理解隔离，并没有说每个包都要另起一台虚拟机。

再看硬件。刚才那个游戏在这台 Linux 机器上就很卡，他自己也看到了，画面分辨率看上去还不高。他觉得装了显示驱动，又怀疑硬件加速有没有打开，**并没查出原因**。能进画面和能流畅玩是两项验收。

最后，为什么一句“给我做个游戏”，模型常常就选网页、选 Three.js？老师的解释是，写一个浏览器里很快能看见的东西，就能尽快得到正反馈。要连刚才那些版本都考虑，花的 token 会多得多。如果你压根没说要发布给谁，模型就替你作了选择。除非已经跟你磨合过，知道你说“做个应用”时有哪些跨平台要求。

### 38:55–41:46　一个提交怎样变成一百九十六项下载？

他举了自己备课的例子。以前讲 Codex 的发布，要自己把流程仔细翻一遍；这次干脆让 Codex 去读自己的发布记录。课上他仍想带大家点进去看看。约 39:33，屏幕缩成几列，GitHub 的 Releases 标签一直在加载。他先切回课件，报出那次预发布的数字，中途说了一个没说完的数，随即明确成 **196**。

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">Codex 的一次发布有 196 个文件</h4><time class="recording">40:11</time></header>
<div class="slide-copy">
<p class="class-note"><strong>计数口径：</strong>这是固定预发布的文件清单，不是 196 种平台，也不是教室里实际下载的文件数。</p>
<h5>从一个版本 tag 到 GitHub 和 npm</h5>
<ul>
<li>推送 <code>rust-v0.173.0-alpha.4</code>，触发 GitHub Actions。<a href="https://github.com/openai/codex/actions/runs/44837183549">工作流</a></li>
<li>面向 Linux、macOS、Windows，分别为 x86-64 和 ARM64 构建</li>
<li>签名、打包、验证，再发布到 GitHub 和 npm</li>
</ul>
<h5>群友只想装一个，剩下的文件是干什么的？</h5>
<ul>
<li>本体、签名、安装脚本……光这次预发布就有 196 个 assets。<a href="https://github.com/openai/codex/releases">Codex 发布记录</a></li>
<li><span class="aigc">单看 Linux x86-64 的 <code>codex-app-server</code>，就有 <code>.tar.gz</code>、<code>.zst</code> 两种压缩包，还有供验证签名的 <code>.sigstore</code> 文件。<a href="https://github.com/openai/codex/releases/expanded_assets/rust-v0.173.0-alpha.4">这个版本的下载清单</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一个版本怎样变成许多文件</summary>
<p>Codex 的一次预发布打了版本标签 <code>rust-v0.173.0-alpha.4</code>，GitHub Actions 由此启动一组任务，为 Linux、macOS 和 Windows 等目标系统及处理器架构构建程序，再打包、签名、验证，最后分发到 GitHub 和 npm。这就是持续集成与持续交付（CI/CD）在发布环节做的事。那一次的 GitHub 发布页列出 <strong>196 个文件</strong>。单是 Linux x86-64 的一个组件就有不同压缩格式，还有供验证签名的文件。玩家只想装上一个合适的版本，正因为如此，发行者才要把这许多选择事先安排妥当。<a href="https://github.com/openai/codex/releases/tag/rust-v0.173.0-alpha.4">这次发布的文件</a> · <a href="https://github.com/openai/codex/actions/runs/44837183549">对应的工作流记录</a></p>
</details>
</section>

这条路和在自己电脑上跑一遍 GCC、Make 或 Just 不同。要发布哪个版本，先有一个具体的提交，再用版本标签标出它。老师把 tag 比作指针，这里重点在于能回到那次提交。推送这里的 `rust-v0.173.0-alpha.4`，触发配置好的 GitHub Actions；一组任务按目标构建，再组织各自的包和验证材料。他猜测发布方内部还会另做质量保障，甚至用 Agent 审计代码，投屏并没有给出内部流程的证据。

等他再去看刚才的标签，右边已经不是一张发布清单。

<figure class="demo" id="d13" data-time="40:38" title="发布记录页中断，另一个标签还在加载">
<img src="assets/screen/d13.webp" width="179" height="219" alt="浏览器地址栏是 GitHub 的 Codex releases，页面显示网络发生变化和重新加载按钮。" />
<samp>Your connection was interrupted<br />A network change was detected.<br /><strong>ERR_NETWORK_CHANGED</strong></samp>
</figure>

他决定这一段就不现场展示了，回到课件拿一个组件说明：单看 Linux x86-64 的 `codex-app-server`，同一个东西就有两种压缩格式，还有签名验证材料。为什么要费这个劲？命令行下载中途断了，退出时的消息没看见，目录里倒是留下一个一百兆的文件。光看到它这么大，能知道下齐了吗？老师从这个问题讲到核对摘要，还提到传输中的篡改风险。

**校注：** 从可信出处取得预期摘要，可以检查文件内容是否相符。若文件和声称的摘要都来自同一处不可信渠道，比较两者不能证明是谁发布的。签名验证还要核对所信任的发布身份，不能把下载页上的几类文件都叫作校验和。

约 41:44，换到地址含 `actions` 的那个标签，仍然是同一个网络错误。

<figure class="demo" id="d14" data-time="41:44" title="切到 Actions 标签，仍未显示工作流">
<img src="assets/screen/d14.webp" width="179" height="219" alt="切换到地址栏含 actions 的标签，浏览器仍在报网络变化。" />
<samp>github.com/openai/codex/<strong>actions</strong>/…<br />Your connection was interrupted</samp>
</figure>

**课后对照，不是当场成功：** 固定版本的公开清单确有 196 个下载条目，最后两项是源码归档；其中 `codex-app-server-x86_64-unknown-linux-musl` 配有 `.tar.gz`、`.zst` 和 `.sigstore`。这能核对文件数和名称，不能把刚才的网络错误改写成老师打开并逐项检查了工作流。

### 41:46–43:20　为什么不干脆把所有产物都放进 Git？

让 Agent 做一条发布流水线已经不稀奇。老师更担心的是，开发者自己没想到还该去看一次 Release。你在 GitHub 上逛，看到想用的程序，不想本地编译，下一步会到哪里找？

他讲的是一种分工。把人或机器创造出来、值得跟踪改动的源文件交给版本库；能从它们生成的各种大文件，不要每改一次就塞进历史里，免得浪费存储、时间和网络带宽。面向使用者的文件可以按版本放进 Release。这里是工程习惯，不是说 Git 禁止存二进制文件。

有的项目既放源码包，也替 Debian、Ubuntu 用户准备好 `.deb`，他这样的用户拿来就能装。有的项目只有 Windows 的 `.exe`，想在 Linux 上自己构建还得去找对应分支。平时下载软件时就遇到的这些区别，轮到自己做发布时，都成了要替别人作的决定。

### 43:20–45:00　怎么让模型知道眼前这个码头还不够像真的？

老板看到刚才的游戏很高兴。老师倒过来想，作者会怎样把“像照片”传给模型？他反复强调这是自己的猜测，不是看到了作者当时用的提示词。

假如由他提要求，会挑几个场景，要模型在那些位置截图。比如刚才的港口集装箱，找一张真实港口的照片，把观察角度对上，再把渲染结果和照片交给视觉模型比较。颜色是不是一片黄？雨天的光影呢？箱体上反射出来的光，跟照片差在哪里？

这样验收不通过，下一轮才有东西可改。相反，只说做个类似的游戏，交回一幅课件里那样的景象，也说得过去。他觉得足够强的模型可以把这种长任务往下推，还举了愿意花几千美元的假设；没有展示实际账单，也没有在课堂上执行一次照片对照实验。

### 45:00–47:37　从浏览器变成手机应用，为什么又要讨论架构？

网页演示成功了，老板接着问，Android 能不能有一份？iOS、鸿蒙呢？老师在几页之间来回翻。选了网页，似乎可以暗自庆幸；但如果当初选的是游戏引擎，例如 Unity，是不是一开始就该看它能不能同时跑在 PC 和手机上？

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">老板又来需求了</h4><time class="recording">45:08</time></header>
<div class="slide-copy">
<h5>「这个很好啊，手机上也要能玩」</h5>
<ul>
<li>同步上架 Android、iOS、鸿蒙</li>
<li>iOS 的国区和美区也要分开</li>
</ul>
<h5>一切又回到了架构</h5>
<ul>
<li><span class="aigc">把「按空格开火」换成「点屏幕开火」，命中判定要改几行？</span></li>
<li>最开始的那个 prompt 让 AI 一路狂奔，到这时候，屎山就扶不起来了</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜把空格换成触屏，需要改动哪里</summary>
<p>这时老板又有了主意。“挺好，Android、iOS、鸿蒙也一起上吧，iOS 国区和美区分开。”哪些事该交给发布流水线，哪些得回去改设计？可以先算一笔小账。把“按空格开火”改成“点屏幕开火”，命中判定需要改几处？如果键盘和触屏都只向游戏规则提交同一个动作，加一种输入设备很便宜。要是键盘事件里顺手写了命中、计分和存档，任凭 Agent 多擅长写打包脚本，它也得钻回去拆这些依赖。发布时才提出来的需求，考的可能是写第一条 prompt 时做的架构决定。</p>
</details>
</section>

同一个 iOS 还要分地区。他拿自己想装豆包、又不愿意来回切账号的经历举例。开发者觉得是一款游戏，放到不同平台、不同商店，就得分别管理构建和发布要求。

再往里看，交互逻辑已经变了。PC 上有键盘、鼠标，手机上也许要模拟手柄，左边控制方向，右边摆 ABXY。课件紫字问的是把空格换成点屏幕后，命中判定也得跟着改几行。如果每个动作从一开始就和具体按键写死在一起，需求一变，改来改去，架构就可能改垮了。光让 AI 从第一条提示词一路写下去，到了发布时再补，不见得补得回来。

所以又回到意图、规格和实现之间的缺口。**最终想把它部署给谁，最好在谈意图时就提出来。**

## 从本机的一次成功，到同学的一次失败

### 47:37–49:34　同学点开你发来的 localhost，浏览器去了哪里？

如果游戏是单机的，设法把它交到玩家手上，事情就完成了一大半。现在要多人联机，或者做一个大家一起用的交互网站，除了把应用送出去，还得让一个服务持续运行，别人得找得到它。

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">除了发布应用，还要部署服务</h4><time class="recording">48:25</time></header>
<div class="slide-copy">
<h5>把 localhost 的链接发给群友</h5>
<ul>
<li><span class="aigc">他点开链接，浏览器连的是他自己的电脑。你的排行榜跑在哪儿，他该连哪个地址？</span></li>
<li>云服务部署可以用 LAMP（Linux、Apache、MySQL、PHP）</li>
<li>客户端和云端也能分工。<span class="aigc">客户端跑游戏，云端用容器或 Serverless 接收成绩。</span><ul>
<li>念魔法咒语需要<a href="https://alpo.ge/remark.pdf">真正的理解</a></li>
</ul>
</li>
</ul>
<figure class="art" id="p15-art" title="邀请所有人来访问自己的电脑"><img alt="帖子声称几分钟写出了可用的网页应用，邀请大家来试，给的地址却是 http://localhost:3000/。" height="384" src="assets/slides/p15.webp" width="1182"/></figure>
</div>
<details><summary>附录 · 讲义原文｜群友如何读到同一张榜</summary>
<p>游戏能装了，我们打算加一个排行榜。你本地测试成功，把地址发到群里，请大家点开看看你的成绩。室友点的是 <code>localhost</code>，浏览器忠实地去他自己的电脑上找排行榜。应用可以复制给每位玩家各跑一份，大家想看同一张榜，就得约定到哪里交成绩、由谁保存、从哪里读。等你合上笔记本，别人最好还能查到它。</p>
<p>比如用传统的 LAMP 部署，在 Linux 机器上由 Apache 接收请求，PHP 处理成绩，MySQL 保存记录。也可以让客户端继续负责画面和操作，把接收成绩的程序装进容器部署，或者交给 Serverless 平台按请求运行。平台能接手启动进程和分配资源，成绩存在哪里、哪个玩家有权改哪条记录，仍得由设计者回答。听到 Agent 说“部署好了”，你可以切到手机移动网络，试着加入室友的房间、打完一局，再看看两个人读到的榜单是否相同。</p>
</details>
</section>

老师指着帖子里的 `localhost:3000`，模仿一个刚刚做出网页、兴冲冲要给全世界看的开发者。大家为什么笑？因为大家知道这个名字指的是**发起访问的那台机器**。你点它，找你自己的服务；同学点，找的是同学自己的电脑。你们有这份背景知识，刚才说的四五年级小朋友可不一定有。要替孩子设计那套编程工具，就得拦住这种明明没分享出去、却让他以为完成了分享的结果。

过去要便宜地开一个网站，常见回答是 LAMP。买一台机器、租虚拟主机或云主机，在 Linux 上配 Apache、MySQL 和 PHP。他边说边调整各自负责哪一头，最后把 Apache 说成接请求的网关，MySQL 管持久化。这里把 PHP 简称作“管前端”，不要理解成浏览器直接执行 PHP；常见做法是 PHP 在服务器端处理逻辑，生成交给浏览器的页面。

### 49:34–51:42　现场部署一个状态页，看到两个 200 可以收工了吗？

今天能不能直接许愿？老师切出幻灯片，打开 Pi。他没有只说“给我一个网页”，而是把刚才的笑话反过来当约束，反复念了一遍**让校内的同学能访问**，还要求用 HTTP 能取到时间和系统状态。

<figure class="demo" id="d15" data-time="50:04" title="交给 Pi 的验收对象是校内同学">
<img src="assets/screen/d15.webp" width="353" height="56" alt="输入区明确要求校内同学能通过 HTTP 读出当前时间和系统状态。" />
<samp>帮我部署一个nginx，让我<strong>校内的同学</strong>能访问我。http能得到当前的时间和系统状态。</samp>
</figure>

**现场节选：** 下面保留任务、检查结果和失败提示。地址、访问者明细、管理命令、配置改动与信任设置的操作步骤从略。

窗口里先出现环境和权限检查。老师把它留在一边继续跑。中途有一块红色输出：找不到 `ufw`，这一组命令的退出码是 1。后面的包管理器仍在工作，陆续出现下载软件包、读取软件包列表的字样。

<figure class="demo" id="d16" data-time="50:14" title="环境检查里先出现了一次非零退出">
<img src="assets/screen/d16.webp" width="324" height="75" alt="红底输出提示找不到 ufw，下方明确写了退出码 1。" />
<samp>ufw: <strong>command not found</strong><br />Command exited with code 1</samp>
</figure>

所以这里既不能说“没有任何报错”，也不能说“整个部署失败了”。他先切回幻灯片，让大家把两条交付路径想清楚：应用由用户下载到自己手里，网络服务则留在某台机器上供别人访问。现在可以把安装交给模型，配置问题却不会因此消失。

约 50:49 他切回终端。再过几秒，右边绿色的工具输出表明配置检查通过，两次请求都得到了 200。

<figure class="demo" id="d17" data-time="50:58" title="配置检查通过，两项请求返回成功">
<img src="assets/screen/d17.webp" width="354" height="60" alt="终端绿色输出显示配置测试成功，IPv4 和 IPv6 请求都得到 HTTP 200。" />
<samp>configuration file … test is successful<br />IPv4: <strong>HTTP 200</strong><br />IPv6: <strong>HTTP 200</strong></samp>
</figure>

接下来左边先出现了带 `<table>` 的网页内容，里面有“当前时间”和“系统状态”。再开浏览器，黑底绿字的状态页出来了。51:16 左右能看到 19:13:35，后来钟面往前走了。

<figure class="demo" id="d18" data-time="51:39" title="讲台浏览器读到了时间">
<img src="assets/screen/d18.webp" width="337" height="107" alt="黑底状态页显示当前时间 2026 年 11 月 24 日 19:13:56 CST，主机地址等字段已裁去。" />
<samp>当前时间　2026-11-24<br /><strong>19:13:56 CST</strong> (Tuesday)</samp>
</figure>

老师说，**理论上**连着校园无线网的同学也可以试。他看到的是讲台机器能读到系统信息；此时并没有从另一位同学的屏幕上读回结果。这两个 200 能证明什么，先记住，过几分钟他会回来查日志。

### 51:42–53:39　关掉演示窗口，谁还在照看这个服务？

如果不把刚才那个服务停掉，它会在后台一直运行。老师说，从别人能访问的第一秒起，你就要为它负责。对外开放也意味着要面对意料之外的访问和安全风险，不能假定只有想象中的几个用户会来。这里仅保留防护责任的讨论。

他于是很欣赏 GPT Store 最初的设想：做出一个应用，把能力提炼成可以分发的东西。它可能有代码、前端、后端，也会用到模型。如果界面和服务都由平台照管，别人点进去就能用，按用量付费，普通开发者能少操多少心？

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">GPT Store 想把发布变得多简单？</h4><time class="recording">52:18</time></header>
<div class="slide-copy">
<h5>把一套指令和资料交给平台，就能发布一个 GPT</h5>
<ul>
<li>GPT Store 是个非常先进的理念<ul>
<li><span class="aigc">把培养方案交给「选课助手」，同学点开就能问「这门课算几学分？」界面、模型和分发都有人管。<a href="https://openai.com/index/introducing-the-gpt-store/">GPT Store 发布公告</a></span></li>
</ul>
</li>
</ul>
<h5>可惜生得太早</h5>
<ul>
<li><span class="aigc">从「算几学分」到「帮我选上」，只多说几个字。背后却要有教务接口、学生授权，还得拿到选课成功的回执。<a href="https://help.openai.com/en/articles/9442513-configuring-actions-in-gpts">GPT Actions</a></span></li>
<li><span class="aigc">现在轮到 GPT 自己迁移到插件了。指令和资料可以带走，自定义 Action 还得重新接。<a href="https://help.openai.com/en/articles/20001519-custom-gpt-retirement-and-migration-faq">迁移说明</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜能回答学分，能替你选课吗</summary>
<p>GPT Store 当年的构想把发布这件事推得很远。假设我们做一个选课助手，把培养方案和一套指令交给平台，同学在熟悉的界面里就能问“这门课算几学分”。模型、界面和分发入口都有人管。如果把要求改成“帮我选上这门课”，只多说了几个字，背后却需要教务接口、学生授权和一次真正成功的选课回执。我们说这个理念也许生得早了些，是因为从“能回答”走到“能办事”，仍有这么长的一段系统集成要做。<a href="https://openai.com/index/introducing-the-gpt-store/">GPT Store 发布时的构想</a></p>
</details>
</section>

他还猜测 DeepSeek 的工具体系将来也许可以走类似的路。开发者发插件，平台提供模型，使用者消耗 token，各有所得。他觉得 GPTs 当时出现得太早，那时能做出来的东西有限，现在条件可能成熟了。至于什么时候、用什么产品形态回来，他说自己不知道。课件紫字另附的迁移说明，和老师对未来商业模式的判断不是一回事。

不是每个开发者都会拥有一千万、一亿用户。对小应用，他设想再把运行交给能随请求伸缩的 Serverless 平台，把主要成本放在实际使用上。这里是在设想平台能接手什么，没有演示刚才那台机器已经迁到了云上。投屏从 GPT Store 回到上一页，他决定亲自检查一下让他不放心的地方。

### 53:39–55:02　同学确实发来了请求，看到的也是状态页吗？

老师半开玩笑地担心，说不定同学们已经把他的小站挤垮了。53:40 左右，他又进了 Pi，这次要看 Nginx 的访问日志，问除了本机以外有没有别人在访问。等了一阵，表格出来了。

<figure class="demo" id="d19" data-time="54:09" title="模型依据的日志窗口只有约两分钟">
<img src="assets/screen/d19.webp" width="348" height="63" alt="会话摘要显示访问日志一共 49 条，时间从 19:12:53 到 19:14:51。" />
<samp>有，但都来自校园网，没有公网陌生访问。<br />日志概览（… 共 <strong>49 条</strong>，19:12:53–19:14:51）</samp>
</figure>

这是**模型对一段日志的概括**。19:12:53 到 19:14:51，间隔 118 秒，一共 49 条。它说有其他访问，还判断这些都来自校园网。老师把终端分成两边，右边滚出原始访问记录，又把左边的汇总放大，指出成功和失败的请求都能在日志里看见。

这张表最容易读错的是“结果”这一栏。

<figure class="demo" id="d20" data-time="54:35" title="看模型归为其他机器的三行">
<img src="assets/screen/d20.webp" width="297" height="99" alt="隐藏地址列，只看结果：被归作校园网内其他机器的三行都是 403，次数栏为 8、2×4 和 2。" />
<samp>8　 <strong>403</strong>　校园网内其他机器<br />2×4　<strong>403</strong>　校园网内其他机器<br />2　 <strong>403</strong>　校园网内其他机器</samp>
</figure>

模型归入“校园网内其他机器”的三行，次数是 $8+2\times4+2=18$，状态都是 **403**。老师说确实有校内其他机器在访问。这跟“同学拿到了页面”相差一步：请求到达、服务作出了回应，却拒绝交付内容。上面那两项本机 200 并不能替这些同学验收。

再往下，Pi 认为配置里写的是限制内网访问，但允许范围漏掉了一部分校内来源。它给出建议，同时说自己没有擅自改动和重新加载。后面会话里还会提醒这个问题。**没有看到同一批受影响的客户端重新拿到 200。** 也不能仅凭地址分类断言哪些人来过，或把这 49 条当成一次攻击的证据。

老师说自己还是会紧张。即使很相信 Nginx，这么小的服务大概不会出什么大问题，真正对外运行之后，出了问题总得有人处理。这就是他觉得平台代管有吸引力的地方。

### 55:02–56:38　让服务器支持 HTTPS，为什么浏览器仍然不放心？

把服务给更多人用，马上又多了事。老师先问大家听没听过 HTTPS，提醒 HTTP 和 HTTPS 通常使用不同的端口。幻灯片举了图书馆的例子，但他先拿自己刚刚部署的状态页试。

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">上线还有无穷无尽的细节</h4><time class="recording">55:15</time></header>
<div class="slide-copy">
<p class="class-note"><strong>注意区分：</strong>这页问的是图书馆站点。稍后浏览器弹出的隐私警告首先针对课堂刚配的服务。</p>
<h5>网站办了备案，配了 HTTPS，用户就能打开吗？</h5>
<ul>
<li>南大图书馆书目检索的证书明明合法，浏览器怎么会不认？<ul>
<li><span class="aigc">可以怎么查？服务器发齐了中间证书吗？这台设备能沿着证书链找到自己信任的根吗？<a href="https://letsencrypt.org/certificates/">证书信任链</a></span></li>
</ul>
</li>
</ul>
<h5>换到用户那一头试一次</h5>
<ul>
<li><span class="aigc">把手机从校园 Wi-Fi 切到移动网络，邀请链接还能把人送进同一间游戏房吗？</span></li>
<li><span class="aigc">老玩家从上一版直接升级，昨晚的存档今天还能读出来吗？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜有效期以内为什么还会报错</summary>
<p>真实的网站还有域名、备案、HTTPS 证书等琐事。拿课堂上遇到的南大图书馆书目检索网站来说，证书看着在有效期内，浏览器却不认可。要复现这个现象，光看日期不够。服务器发来了哪些中间证书？用户设备能不能沿着这条链走到自己信任的根？这些是可以检查的假设，有了出问题那端的证据，才能判断这一次到底卡在哪里。<a href="https://letsencrypt.org/certificates/">证书信任链的说明</a></p>
</details>
</section>

HTTP 已经能读出内容，换到 HTTPS，右侧终端起初是连不上服务器。他在左边补了一个英文要求。

<figure class="demo" id="d21" data-time="55:40" title="给同一个站点追加一项要求">
<img src="assets/screen/d21.webp" width="355" height="41" alt="输入区只说要让 Nginx 支持 HTTPS，并没有指定哪些客户端必须信任它。" />
<samp>Configure my nginx to support <strong>https</strong></samp>
</figure>

老师一边等一边解释：可以让服务端开始接受连接，可如果证书不能沿着一条链追到客户端信任的根，客户还是不会认。会话里开始出现证书及配置相关的检查。右边重试了几次，起初仍然连不上；约 56:07 以后，错误信息换了。

<figure class="demo" id="d22" data-time="56:19" title="从连接失败变成证书校验失败">
<img src="assets/screen/d22.webp" width="360" height="44" alt="客户端报错 60：证书链中有自签名证书，未能建立受信任的连接。" />
<samp>curl: (60) SSL certificate problem: <strong>self-signed certificate in certificate chain</strong></samp>
</figure>

留意他说“已经正常工作了”时屏幕上是什么。**现在能联系到 443 上的服务，客户端却在证书校验这一步停下了。** 模型用本地签发体系作检查，和普通客户端默认就信任它，不是同一件事。终端没有给出一次默认验证通过的网页响应。

老师说再用浏览器试一次。白屏片刻，接着出现红三角。

<figure class="demo" id="d23" data-time="56:36" title="浏览器对课堂服务给出隐私警告">
<img src="assets/screen/d23.webp" width="382" height="106" alt="红色三角警告下写着 Your connection is not private。此刻还不是图书馆网站。" />
<samp><strong>Your connection is not private</strong></samp>
</figure>

浏览器还给出 `NET::ERR_CERT_AUTHORITY_INVALID`。老师说大家大概在不少网站见过类似的整页警告，可能是过期，也可能是别的配置问题。**就这一次而言**，终端和浏览器给出的线索都是信任问题，不能因为见到红色警告就写成“证书过期”。

### 56:38–57:56　为什么昨天不被信任的图书馆网站，今天又能打开了？

昨天在图书馆查书，老师碰到过一回证书问题。他切换了站点。56:51 左右右侧出现南大图书馆的页面，接着打开证书查看器。他先说的就是：**现在 OPAC 是好的。**

<figure class="demo" id="d24" data-time="56:59" title="换到图书馆后打开的证书面板">
<img src="assets/screen/d24.webp" width="210" height="162" alt="证书查看器显示通配名称 *.nju.edu.cn、组织 Nanjing University、颁发者 DigiCert 和有效期。" />
<samp>Certificate Viewer: <strong>*.nju.edu.cn</strong><br />Nanjing University · DigiCert<br />Validity Period: January 29, 2026 – March 2, 2027</samp>
</figure>

证书面板上能看到南大的通配域名、签发机构和有效期。老师回忆昨天是在一台较老的机器上用 Firefox 查书，猜测当时服务端发出的中间证书不完整，那个客户端没能拼出一条可信路径。他说话用的是“应该”。现场没有把昨天那台机器、当时收到的证书链和今天这一次并排比较，因而不能把这段解释当作已经定位的故障。

这里有两个不同的画面：刚才**课堂状态页**的红色警告，和此刻**图书馆**站点能打开的证书面板。把两张图接成“修好同一张证书”的故事，恰好会抹掉这堂课最有意思的差异。

### 57:56–1:01:22　既然能让 AI 配好，自己到底还要懂多少？

老师有点自嘲：听得懂刚才那些配置的人，可能不用来听；原本听不懂的人，听到这里还是听不懂。尴尬之处在于，现在你能让一个不大懂的东西工作，又发现它没有完全工作；再请模型改几次，它也许又能用了，可你仍说不清为什么。

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">借助 AI 掌握「不属于自己的力量」</h4><time class="recording">58:20</time></header>
<div class="slide-copy">
<h5>把「群友也能玩」变成一次验收</h5>
<ul>
<li>该明确的地方要明确（intent → spec）<span class="aigc">，先说清楚群里那台没装开发工具的 Windows 电脑也得能玩。</span></li>
<li>该发散的地方要发散。<span class="aigc">让 AI 调研随包带上 SDL 和让安装器补依赖的利弊。</span></li>
<li>最终确定验收方案。<span class="aigc">同学从群里下载，按说明安装，和你打完第一局。</span></li>
<li>最后靠的还是对<strong>领域</strong>的理解。<span class="aigc">就像 Levent Alpöge，他先认出了大问题里的哪一步对应那个小模型，Claude 才有路可走。</span></li>
</ul>
<figure class="art" id="p18-art" title="被问到上周进度时想起的力量"><img alt="配文说导师追问进度，自己忽然想起一个不属于自己的力量。两只手之间是一块带有 Ultra、GPT-6 Astra 和努力程度滑杆的面板。" height="1046" src="assets/slides/p18.webp" width="1279"/></figure>
</div>
<details><summary>附录 · 讲义原文｜把群友也能玩写成验收条件</summary>
<p>这就是借助 AI 掌握“不属于自己的力量”的一种办法。先把“群友也能玩”收紧成可检查的规格，例如一台没装开发工具的目标机器，能从发布页下载安装、与室友打完一局，升级后还能读出昨晚的存档。至于 SDL 是随包附带还是由安装器补齐，先让 Agent 调研两种做法给用户添了什么步骤、以后由谁更新库，再据此选择。目标要明确，手段可以发散，最后让室友按真正的使用路径验收。懂一点动态链接、网络和存储，你就知道该把哪台机器、哪一次重启加进验收里。</p>
</details>
</section>

他把这件事称为借助 AI 掌握“不属于自己的力量”。发到哪些平台、面对哪几种终端、服务端怎样配合，先把要兑现的承诺说清楚。至于最后如何验收，刚才的证书是否得在几个版本的机器上都试过？

他自己在别的课堂也翻过车。课程网站没有发全中间证书，浏览器却能打开，连自己机器上的 `curl` 也能工作。他推测本地已经有一些中间证书。等到把用 `wget` 下载示例代码的命令给大家，下载却被拒绝。他说后来补上证书就好了。这是他回忆的**第三件事**，不是今天修复了图书馆或课堂状态页的证明，也不能由此断定某个客户端永远更严格。

不一定要知道 Nginx 内部每一行怎样工作，至少得把“我希望谁、在什么地方、用什么客户端能访问”变成可以真的拿去试的条件。他由此回到开场：为什么今天学计算机科学仍有用？懂这个领域多一点，能想到的目标和检验办法就不一样。

约 1:00:00，他又谈到 Alpöge。先得有人敢投入时间，判断模型可能帮得上忙，把它引入有希望的方向。老师把这种合作同靠大量算力尝试许多题目作对比，认为现阶段对领域有深入理解的人仍有优势。他也指出，读那份手记，会发现到后段 Claude 已经走得很远，作者本人也还要消化其中的数学。能带路不等于已经掌握每个细节。

投影往回翻过这组发布课件。他把刚才这段课概括成一种学法：让 Agent 做，自己去验收，失败了再追究发生了什么；经历几次，才知道下一次该补问什么。好，终于发布完了。事情就此结束了吗？

## 人还在选课，怎么换掉正在跑的版本

### 1:01:22–1:03:55　旧程序完全正确，苏州校区为什么还是个难题？

老师的回答是：没完。刚才那个服务一让别人看见，他就在担心安全问题。换成发出去的软件，还会担心有没有 bug。即便这些问题暂时都没有，**用户的需求会变**。有些意图一开始本来就没讲明白，拿不定主意时只能说，先这样做一个看看。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">运维的噩梦</h4><time class="recording">1:01:50</time></header>
<div class="slide-copy">
<h5>回到教务系统</h5>
<ul>
<li>Intent-spec-impl gap 总可解决。需求可以靠 verification 正确实现，1,000 个 Asset 也可以都正确发布。</li>
<li>可是，南京大学苏州校区落成了！数据库要加一个“校区”字段，正在跑的服务怎么办？</li>
</ul>
<figure class="art" id="p19-art" title="有了新校区以后"><img alt="一幅校园规划沙盘照片，能看见河流、桥、球场和多组建筑；这不是教务系统的界面。" height="959" src="assets/slides/p19.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜旧课表上怎样出现新校区</summary>
<p>假设我们已把意图写成规格，又验证了实现符合规格，流水线甚至能把一千个文件全部正确发布。第二天，南京大学苏州校区落成了。教务员要开一门在苏州上的课，学生出发前得知道去哪个校区。数据库里加个“校区”字段看起来很简单，麻烦的是，昨天的程序还在开课，昨天的数据还要出现在今天的课表上。</p>
</details>
</section>

先把前几讲担心的事全都往好处想。假定规格已经写清，程序也经过验证，运行时不会崩溃；刚才那样的 CI/CD，再给它一千个文件也能全部正确发布。过了一段时间，南京大学苏州校区落成了。假设原来这项业务默认只在仙林开展，现在苏州也要办。数据库里得多一个“校区”字段。

如果软件每次都从干干净净的初态开始，改代码、调整测试和验证，事情还算单纯。可运维接手的时候，世界上已经有一个正在跑的版本，往往还不止一个。老程序手里已经有数据，今天还会接着写。

他拿 macOS 过几年停止支持某个旧版本作比方。只要还承诺支持，每次发布就有一批旧系统和旧硬件需要验证。甚至只是客户端掌握的证书不同，最新机器能用，两年前的机器就可能完全拒绝工作。改一处数据库结构，也得想想已经散布出去、不能同时换掉的那些程序。

### 1:03:55–1:05:00　先暂停营业，能省掉哪一类麻烦？

如果可以自己决定什么时候不接待用户，办法直截了当：发维护通知，让服务先下线，执行迁移，装新版本，试过再开放。这样在改动最集中的那段时间，至少没有前台用户一面使用，一面继续改变数据。

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">系统升级时，先暂停营业？</h4><time class="recording">1:04:20</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>这里说的是业务办理时间，不是网络攻击，也没有给出铁路系统内部的维护安排。</p>
<h5>看看 12306 的购票时间</h5>
<ul>
<li>当然是用<del>胆子肥嘟嘟的</del>拒绝服务来解决了。</li>
</ul>
<figure class="art" id="p20-art" title="12306 互联网购票业务办理时间提示"><img alt="截屏右缘不全。可见小贴士写着每日 5:00 至次日 1:00，周二 5:00 至 24:00；这里讨论的是购票时段，不是整个网站停机。" height="471" src="assets/slides/p20.webp" width="377"/></figure>
</div>
<details><summary>附录 · 讲义原文｜能否约定一个维护窗口</summary>
<p>能约定停机当然省事。12306 的互联网购票业务就公布办理时段，旅客可以据此安排。假如教务处也给一个维护窗口，我们可以暂停写入、更新数据和程序、检查完再开放。一旦约定“选课期间全天可用”，这个解法就得换。让我们按时间顺序跟一次，看看第一门苏州的课<strong>最早什么时候能开</strong>。</p>
</details>
</section>

他举了一个在国外想买票的例子。飞机回国落在上海，还得接着买上海到南京的高铁票。对你来说，现在是再正常不过的时间，掏出手机才发现，因为时差，购票业务不在办理时段。

这张图能说明某项业务有公布的办理时间，不能反过来断言铁路系统每天都在这个空档迁移数据库。老师想问的是，假如希望服务一刻也不停，或者用户最多能忍受几秒，不接受一大段维护时间，刚才最省事的做法还能用吗？

### 1:05:00–1:07:57　今天刚补完的校区，明天怎么又空了？

数据库很大，业务还得全天运行。老师说，这时又回到了架构。迁移框架、版本管理工具能帮忙；数据库与业务、前后端分得比较清楚，有些更新只需很短的切换。不过也可以不一次把所有事情做完。他按上线的顺序走了一遍。

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">服务 24 小时不能停，数据库怎么加字段？</h4><time class="recording">1:05:40</time></header>
<div class="slide-copy">
<h5>第一步，让新旧程序都能开课</h5>
<ul>
<li>先加一个允许为空的“校区”字段。旧版照常开课，历史课程的校区分批补。</li>
<li><span class="aigc">新版读到空值也得能显示课表。昨天刚补完老数据，今天旧程序还会写进来一行空值。</span></li>
</ul>
<h5>什么时候能开第一门苏州的课？</h5>
<ul>
<li>等所有读课表的程序都认识“苏州”，教务员才能开这门课。</li>
<li>等旧写法退场，确认所有课程都填了校区，再加 <code>NOT NULL</code>。听着就恐怖啊！</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜读者、写者和数据怎样依次迁移</summary>
<ol>
<li><strong>先让新旧程序能共用数据库。</strong> 加一个允许为空的校区字段，检查旧程序照常开课，新程序读到空值也照常显示。它可以标记“校区待确认”，不能擅自把所有老课程都派去同一个校区。根据已有的排课记录分批补全历史数据。</li>
<li><strong>先教会大家读，再让教务员写。</strong> 网页课表已经认识“苏州”，手机端、导出名单和后台排课任务呢？等相关读者都能正确处理新校区，才开放苏州开课。否则教务员看着一切正常，恰恰是明天要去上课的学生拿到了错的课表。</li>
<li><strong>最后才收紧约束。</strong> 旧版开课程序还在工作的时候，即使昨晚把空值全补齐，今早也可能又多一条。等所有写入入口都会填校区、旧写法确实退场，再补最后一批、核对数据，给字段加上 <code>NOT NULL</code>。过了这一步，那个省略校区的旧程序也就不能随手切回去了。</li>
</ol>
<p>上线的几小时里，“当前版本”其实有好几个。数据库、新旧应用以及已经写入的数据都有各自的进度。测试如果只试“全旧”和“全新”两个端点，偏偏会漏掉上线现场真正运行过的组合。迁移步骤的次序，就是为了让每一个中间状态也能对学生提供服务。</p>
</details>
</section>

**先改变能存什么，不急着改变业务。** 第一次上线只增加校区列，允许留空。例子里的旧代码不查它，查出来也不用；写入时不提供校区，先留一个空。因而程序逻辑可以照旧，数据库已经能接纳新格式。这里说的是特定旧程序确实容得下新列，不能单凭“可空”两个字就替所有旧代码作保证。

**再补已经存在的课程。** 他设想跑一个后台任务，慢慢把这批旧记录补上，哪怕跑了一天，前台还在工作。口头举例是把它们补成仙林，因为他刚才特设了“原来这项业务只在仙林开展”。讲义写得更保守：如果没有这个前提，得查已有排课记录；不知道的仍是待确认，不能拿仙林当全校默认值。

**让认识校区的代码先工作一段时间。** 验过迁移结果，再把能够处理这列的程序部署上去。此时还没有苏州校区的课，业务跟之前差不多，也许只是界面上多显示了一个“仙林”。再检查、再更新，最后才启用新业务。约 1:07:16 投屏短暂翻到下一页，随即退回。他说同时惦记好几个版本，到底什么时候该上哪一个，真会让运维的人手抖。版本管理和回滚有工具，工具也不会替你回答用户会不会遇到问题。

**课件多写了两道条件。** 要写下第一条“苏州”，先保证读到它的人都能得到正确解释。要加 `NOT NULL`，则得等旧写法退场、核对存量。两件事不能用一个“迁移完成”代替。老师转过身去画图，正好补出了第二道条件为什么麻烦。

### 1:07:57–1:10:52　黑板上为什么要同时画两条时间线？

他换回 Event Sourcing 这一页，先从反面讲。只记当前状态（state）的数据库，原来有一张表；加一列，先是空的，再把内容迁到正确状态。可数据库是并发的。**就在你补数据的时候，又来一个请求，插进去的那条也可能是空的。** 黑板上排的圈代表不同阶段的状态，中途还有别的箭头进来。你想找一个“已经都补好”的时刻，实际却有人在同时改变它。

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">Event Sourcing 给切换多一条路</h4><time class="recording">1:07:58</time></header>
<div class="slide-copy">
<h5>同一串事件，可以算出两张课表</h5>
<ul>
<li><span class="aigc">“开设操作系统课”“上课地点改到苏州”依次记下来。旧版继续提供课表，新版在旁边重放事件，生成按校区展示的课表。</span></li>
<li><span class="aigc">旧事件里缺的校区仍要补。重放一次“地点变更”，也得小心别给全班再发一次通知。</span></li>
</ul>
<h5>什么时候切？</h5>
<ul>
<li>重放要花额外的时间和算力。新版追平了事件流，就可以切换，甚至让两个版本并行。</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜重建课表怎样避免重发通知</summary>
<p>有些系统在架构上多留了一条路，叫作<strong>事件溯源（Event Sourcing）</strong>。开课时记下“开设操作系统课”，调整地点时再追加“上课地点改到苏州”，课表是依次应用这些事件算出来的结果。旧版可以继续提供原来的课表，新版在旁边从头重放同一串事件，生成按校区展示的另一张课表。等新版追平最新事件，比对两边本该一致的选课记录，再把查询切过去。代价是多保存历史、多算一遍，还要处理过去根本没记下的校区。重放“地点变更”是为了重建课表，要是顺手又给全班发了一次通知，同学们会很快帮你发现这个架构问题。</p>
</details>
</section>

换一种留资料的办法。选课、改动，这些动作按发生的次序记下来；你眼前看到的表，是把这段历史依次作用到初始状态上算出来的。老师特意补充，算出来的状态也可以保存在数据库里，不必每次查询都从头算一遍。

上排旧版本继续工作。下面沿着历史往前重放，做出适合新版的一份状态。也可以先把一个已有的旧状态迁过去，再接着处理变化。追赶的过程中就能做比较、检验；直到新版本跟上，才谈由它接手。老师说作为依据的那串历史没有因为换视图而变，甚至可以把切换本身也记成一件事，以后知道从哪里开始由新版提供服务。

<figure class="demo" id="d25" data-time="1:10:38" title="再画一条从历史追到现在的路">
<img src="assets/screen/d25.webp" width="341" height="138" alt="黑板上排是连续变化的状态。下面另画从初始状态开始的事件链和 replay 箭头，右下方标出 new。" />
<samp>上排：state、old<br />下排：<strong>replay</strong>、new</samp>
</figure>

1:10:26 左右画面又退回上一页，黑板还在。他说追平以后可以切换，也可以让两个版本并行。课件上“旧历史没记校区怎么办”“重放会不会重发通知”是额外的提醒；现场没有操作一套真实教务数据库，也没有演示两个程序可以随意各写一套互相冲突的事实。

选择权其实早就用掉了一部分。第一次许愿时没想这些事，模型已经替你定了怎样存数据。到今天才知道少留了什么。他说吃过一次这样的亏也有价值，下一次遇到类似需求，选架构时就会多想一步。

## 切换成功以后，真正的负载才来了

### 1:10:52–1:13:22　一年都好好的，怎么一到选课又崩了？

想象这个系统一整年运转良好。小补丁也许还敢直接上，碰到这种要迁数据的大版本，终于捏着一把汗切完了。过两天开始选课，新版里恰好有个只有这时才显出来的性能问题。同学们选不上课，跑去小红书抱怨。财务系统到年末大家挤在一起结账，也会遇到这种情形。

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">捏了一把汗，终于切换成功了！</h4><time class="recording">1:12:00</time></header>
<div class="slide-copy">
<h5>然后，选课开始了</h5>
<ul>
<li>教务系统又崩了 😂</li>
<li>财务系统到了年末，这也是常态。</li>
</ul>
<h5>软件除了实现，还有海量的配置</h5>
<ul>
<li>你甚至还不知道 Nginx 是什么，Agent 就帮你配好了。</li>
<li><span class="aigc">平时一个人点“提交”很快。全校同一分钟点“提交”，请求会在哪里排队？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜开学和年末的请求在哪里排队</summary>
<p>开学第一天，全校学生在同一分钟点“提交”。平时一个人跑得飞快的程序，现在究竟在哪里排队？财务系统平日能报销，到了年末人人赶着结账，也得回答同一个问题。源代码只描述了服务行为的一部分。Agent 也许已经替你配好了 Nginx 这个接收和转发请求的服务器，但配置里的一个选择，就足以让用户的等待时间差出一个数量级。</p>
</details>
</section>

老师直觉上觉得，以今天的算力和一所学校的体量，应该看看架构哪里出了问题。紧接着他又说，实际事情没这么简单：就算软件已经优化得很好，一种特殊的负载、一个特别高的峰值，仍可能让它扛不住。这里没有某次学校故障的监控数据，不能据此判定某个模块有错。

他让同学们回想早年淘宝办双十一的时候，问那时大家是不是还在上小学。现在活动拖得很长，未必还觉得有那种冲击。按他的回忆，早几年折扣和券一下子把订单都引过来，包裹堆成山，平时两三天、三四天能收到的快递，赶上高峰也可能等到两个星期。做活动的人最盼着许多人同时来，做运维的人却得提前想好，这些人同时来，东西在哪儿排队？

### 1:13:22–1:16:36　把工作进程绑在 CPU 上，为什么可能拖慢最慢的一批请求？

发现 bug 要回滚，数据库出问题要诊断，网络断了要处理，HTTPS 证书会过期要续。还有一大类工作，光看应用源码很容易漏掉：部署出去的软件有大量配置。就拿刚才的 Nginx 来说，哪怕只听说过它的名字，已经让模型搭过一个服务、看过访问日志了。那再问它，如果想把网站做快，有哪些可选的配置？

<figure class="demo" id="d26" data-time="1:14:23" title="只问有哪些选择，不允许执行">
<img src="assets/screen/d26.webp" width="720" height="38" alt="蓝色提问行要求把 Nginx 性能配置分大类和小类，并特意写明不要做。" />
<samp>nginx如果我想要优化网站的性能，有哪些配置可以做？<strong>不要做，就讨论一下</strong>，分大类和小类</samp>
</figure>

这次的约束和刚才相反：**不要做，就讨论。** 要它按大类、小类列出来。他一度翻到下一张性能案例页，又切回模型输出。过去公司愿意养一位资深运维工程师，就是因为相同的机器能多干多少活，直接关系到成本。

<figure class="demo" id="d27" data-time="1:15:18" title="模型列出的第一大类：进程与事件">
<img src="assets/screen/d27.webp" width="717" height="166" alt="A 类下有进程数、每进程并发上限，模型把每个工作进程的连接上限和整个站点的并发量区分开。" />
<samp>A. 进程与事件模型（跟 OS 打交道的那一层）<br />A1 进程数　A2 <strong>每进程</strong>并发上限</samp>
</figure>

屏幕第一组是进程与事件模型。老师顺着回答往下问：工作进程数要不要跟 CPU 核数走？要不要让一个 worker 固定在某个 CPU 上工作？他先顺口说“肯定是好的”，理由是少换核，缓存里的东西更可能还能用。**下一句就把这个判断推翻了一半。**

同一台服务器上如果还混着别的负载，恰好有个核总在跟别人争，这个被钉住的 worker 就可能挨饿。别的 worker 看上去好好的，偏偏分给它的请求等得长。于是第 99 百分位延迟（P99）就可能上升。虚拟机、裸机和容器也不能想当然地套用一张配置表。到底绑不绑，得看部署环境和负载。

他继续往下翻：单个进程能接多少连接，用什么方式接，长连接保留多久，会占多少内存；再往下有静态文件路径、内核参数、TLS 握手与证书开销。他说默认值经常够用，老师傅逐项调，特定情况下也许能把成本降到原来一半甚至四分之一。这里是对经验价值的估计，没有在这台机器上量出这样的降幅。

### 1:16:36–1:18:33　少传一些字节，代价记在谁的账上？

轮到传输与压缩。HTML、JavaScript 这类静态内容，如果可以事先压一次，往后每个用户下载都能省带宽，压缩时甚至可以舍得多花一点计算。动态生成的一段 JSON 也可能很容易压小，但每个请求来都要重新压，服务器就得持续花 CPU。

只看服务器也不够。对方还要解压。如果客户端是个算力很有限的 ESP32 设备，省下来的传输时间未必抵得上它多花的计算时间。他用这个例子说明，选项看似属于 Nginx，正确答案却和应用究竟服务什么设备有关。

<figure class="demo" id="d28" data-time="1:17:57" title="压缩建议还包括哪些东西别再压">
<img src="assets/screen/d28.webp" width="709" height="171" alt="模型把传输与压缩列为 D 类，D2 单列已经压过的数据再次压缩的开销。" />
<samp>D. 传输与压缩<br />D1 压缩　D2 <strong>别压不该压的</strong></samp>
</figure>

他停在压缩这一组，看了不同算法，又指到下面那行。图片、视频、字体如果本来就已经压过，再压一遍可能只是在白花 CPU。还要考虑缓存、后端交互、内存缓冲、限流，甚至访问日志什么时候落盘。屏幕继续滚到底部，出现一张给这个小站排优先级的表。

老师说他这个小网站谈不上有什么性能瓶颈。这里没有压测曲线。他接着举的是有公开报告的例子。

### 1:18:33–1:19:38　文件明明在内存里，为什么下载它还要等磁盘？

假设同时有两批请求。一批到处随机读文件，工作进程可能在等磁盘；另一批人反复下载同一个 4 MB 的热门文件。他选中第一段，让大家把两种请求放在一起看。第二批文件自己不必再去读盘，可轮到它之前，负责处理它的那个 worker 可能已经被前一个请求占住了。

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">一行配置，能让请求等多久？</h4><time class="recording">1:18:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>出处区别：</strong>两组数字都来自原页链接的工程报告，并非课堂机器上的实测结果。</p>
<h5>NGINX 压测：明明命中了内存缓存，为什么还要等磁盘？</h5>
<ul>
<li><span class="aigc">一批请求在随机读盘，卡住了处理请求的 worker。另一批人反复下载同一个 4 MB 热门文件，平均也要等 7.42 秒。</span></li>
<li><span class="aigc">开启 <code>aio threads</code>，把磁盘 I/O 交给线程池。热门文件的平均响应时间降到 226 毫秒。<a href="https://www.f5.com/company/blog/nginx/thread-pools-boost-performance-9x">NGINX 压测</a></span></li>
</ul>
<h5>Amazon 的线上服务：为什么偏偏在发布后超时？</h5>
<ul>
<li><span class="aigc">远程调用的超时设在约 20 毫秒。平时复用连接绰绰有余，新服务器上线后，光是建立安全连接就可能花光这笔时间。</span></li>
<li><span class="aigc">团队先放宽建连时的超时，后来让进程在接流量前建好连接，这批超时就消失了。<a href="https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/">Amazon 工程师复盘</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜混合负载和冷连接各慢在哪里</summary>
<p>Nginx 的工程师做过一个实验。一批客户随机下载文件，工作进程经常得等磁盘，另一批客户反复下载同一个 4 MB 的热门文件。虽然后者已经在内存缓存里，负责接待他们的工作进程却可能正卡在前一笔读盘上。实验中，热门文件平均要等 7.42 秒。打开 <code>aio threads</code>，把可能阻塞的磁盘工作交给线程池，工作进程就能继续照顾其他请求，同一个热门文件的平均响应时间降到了约 226 毫秒。这个数字属于那组混合负载。放回教务系统，要先测出学生在等什么，才知道哪一个开关值得动。<a href="https://www.f5.com/company/blog/nginx/thread-pools-boost-performance-9x">Nginx 团队的压测过程</a></p>
<p>Amazon 的工程师碰到过另一种只在发布后现身的故障。一项远程调用把超时设在约 20 毫秒。平时复用已经建好的安全连接，这点时间绰绰有余。新机器刚接流量时，计时器却连第一次建立安全连接也算了进去，有的请求还没办正事就超时了。团队先放宽建连时的限制，后来在进程启动、接收流量之前就把连接建好。区别只在“什么时候开始接客”，而用户看到的是升级后的头几笔业务究竟成不成功。<a href="https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/">Amazon 工程师的复盘</a></p>
</details>
</section>

数字来自课件链接的 NGINX 混合压测。把可能阻塞的工作交给线程池，热门文件那一路的平均延迟从 7.42 秒降到约 226 毫秒。这里变的是谁在等磁盘，不是磁盘本身快了三十多倍。老师没有在课堂服务上重做这组实验。

约 1:19:09，他又短暂切到 Pi 最后的建议表。模型优先考虑小站后端每次请求要做的事，并给出了一个看似很具体的负载数。

<figure class="demo" id="d29" data-time="1:19:15" title="建议优先级和 4 QPS 的来历">
<img src="assets/screen/d29.webp" width="724" height="278" alt="会话先列短缓存、状态脚本及并发度等建议，最后以 20 台机器、每 5 秒一次估出了每秒 4 个请求。" />
<samp>落到你这个站点的优先级<br />fastcgi_cache 2–5s …<br />20 台机器 × 每 5 秒一次 = <strong>4 QPS</strong></samp>
</figure>

**读屏校注：** 20 台机器各 5 秒一次，摊开确实是每秒 4 次请求。那是模型采用的条件，不是刚才从 49 条日志里量出来的并发数。若 20 台同时刷新，平均值也掩盖了瞬间峰值。这张表是建议，老师没有让它照表执行。

他提醒大家，项目下一次有变化，模型通常不会主动回来重调 Nginx。等你发现慢到受不了，明确要求它分析负载、比较配置，它才会接手这件事。发现问题的人，仍然得知道什么时候该问。

### 1:19:38–1:21:03　计时从哪一刻开始，二十毫秒才够用？

老师回到这一页，选中下面的超时例子。假定测试时调用都在同一数据中心里，20 毫秒绰绰有余。上线以后，前面排了人，碰上一次 I/O 或远程调用，等到轮上真正的工作，预算可能就用完了。对用户来说，这跟服务不可用也没多大区别。

**把口头假设和原报告分开。** 课件链接的 Amazon 复盘定位到一个更具体的原因：旧连接平常一直复用；发布后新进程第一次接请求，建立安全连接也计在这 20 毫秒里。先放宽建连时限，后来把建连提到接流量之前。它没有说每次超时都因为流量大。

反过来，全调成 500、600 毫秒呢？真的断了，调用方也得白等那么长时间。老师让大家想想付款时突然走进电梯，网络恰好断了：要是真断了，希望快点看到失败；只是短暂不通，又希望这笔业务照常完成。超时设多少才把两头照顾到？他没给一个放之四海皆准的数。

## 值班电话响起来之前

### 1:21:03–1:24:04　服务一直开着，算不算可靠？

Google 甚至专门有一类工程师来做这件事。老师提到一个大约 4% 的人员比例，是课堂上的估计，不是他在现场调出来的人事统计。他先把这个名字念了两遍：工作叫 Site Reliability Engineering，招聘的岗位叫 Site Reliability Engineer。

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">Google 为此专设了一种工种</h4><time class="recording">1:21:12</time></header>
<div class="slide-copy">
<h5><a href="https://sre.google/sre-book/introduction/">Site Reliability Engineering</a></h5>
<ul>
<li><strong>Site (Why)</strong>　“Keep the site (google.com) up.”</li>
<li><strong>Reliability (What)</strong>　让软件以高概率完成预期功能。<span class="aigc">对学生来说，点“提交”以后，选上的课得出现在自己的课表里。</span></li>
<li><strong>Engineering (How)</strong>　把经验写进流程和工具。灰度发布先推给谁？看哪些指标？什么时候回滚，什么时候全量发布？</li>
</ul>
<h5>今晚谁 on-call？</h5>
<ul>
<li>最惨的工种之一，轮到你值班，随时得接电话。</li>
<li>好消息是早期的死忠粉很能自适应。等到非请专职 SRE 不可，希望你也赚够了请好 SRE 的钱 😁</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜用学生实际看到的结果决定是否继续放量</summary>
<p>Google 把解决这类问题发展成一个专门的方向，叫<strong>站点可靠性工程（Site Reliability Engineering，SRE）</strong>。Site 点明要让真实站点持续提供服务。Reliability 得从用户的角度去量。比如在多少比例的选课请求里，学生按下“提交”后能在约定时间内拿到正确结果，刷新课表还能看见刚选上的课？Engineering 则要求把保障这个结果的经验写进工具和流程。检查服务器进程是否还活着很容易。确认刚选上的课确实留在了学生的课表里，值得专门去测。<a href="https://sre.google/sre-book/introduction/">Google SRE 手册导言</a></p>
<p>例如做一次灰度发布，先让少量选课请求走新版，同时观察新旧版本的提交成功率、等得最久的那批请求，以及“提示成功、课表里却没有”的次数。指标恶化就暂停放量，切回仍能读写现有数据的版本。指标稳定，再逐步扩大范围。值班的工程师（on-call）半夜可能要被叫醒，告警里如果只有一句“服务器异常”，他还得从头猜。如果能看见哪个版本开始丢选课记录，手里又有演练过的回退办法，就能先让学生恢复选课。早期游戏只有几个死忠粉，他们肯帮作者装 SDL，甚至肯陪他调试到后半夜，团队未必用得着专职 SRE。等到全校学生都靠你的系统抢课，你大概也能说服老板给可靠性工作拨一笔预算了。总不能把半夜排障也排进学生的课表里。</p>
</details>
</section>

他顺着三个词往下讲。Site 的要求说起来很短，别让站点停下来。可 Google 的用户在全世界，不能像前面那个购票例子，每天选几个小时不接待。你从欧洲、美国两个地方打开同一个 Gmail，都得能读邮件；在一个地方做了操作，另一个地方也要体现出来。背后是分布在各地的数据中心，产品需求还在变，新版还在发。

再看 Reliability。不是只问“服务进程还在吗”，而是这个软件能不能以很高的概率完成预期功能。产品团队可以说实现已经交付了，负责上线的人还得让这个版本在真实环境里按预期工作。并不意味着 SRE 代替产品团队写需求，但线上暴露出来的 bug，值班的人可不能说那就不归我管了。

他开玩笑说这是很惨的一种工作。轮到 on-call，晚上睡着了也要接电话。测试环境没有那么多用户，也凑不齐千奇百怪的配置和使用习惯。有的错误偏偏只在一种操作顺序、某位用户的设置下才会触发。等到面对海量用户，即便只影响 1%，抱怨也已经多得不得了。

### 1:24:04–1:27:46　一条语音之后又打了字，是模型识别错了吗？

老师用鼠标划过 Engineering 后面的句子，说自己写在幻灯片里的说法像是丢了，又口头把那几个词补出来：**经验、流程、工具**。经验告诉你，产品团队早晚会写出 bug；流程上就不要第一天把所有新功能推给所有人；工具既要能发布，也得能帮你退回来。

他让大家想象一种灰度发布。两个人用名义上同一个功能，怎么一个突然觉得模型聪明了？也许平台只把新版本推给了其中一批人。一个人的一道题很难判断；假如有一百万人试到新模型，用户下一句话是在肯定它，还是在抱怨，也许还能用另一个模型做初步判断。对于很大的产品，只放给 1% 的人就可能有相当多的反馈。这是在举一种做法，不是靠某次使用感觉证实了厂商暗中换模型。

用户体验的变化更难量。先挑一百人或一千人，知道他们原本常来用这个应用，改了功能以后，用得更多还是更少？使用量掉了，是一个值得追问的坏信号。他又拿语音聊天举例。说完一段话，返回聊天框，又敲了几个字。是不是刚才语音识别错了，在纠正？他马上又提供了另一个解释：也许只是话没说完，回来补一句。

**同一串操作可以有两种动机。** 他建议把两个语音模型放在人群中比较，看后续更正的比例有没有变化。这里要区分“发生了后续输入”和“确实纠正了识别错误”；人数多有助于比较频率，不会自动消除指标含义的歧义。

几个版本可能并行相当长时间。新功能暴露 bug，趁还没波及所有人就回滚，后果可能小得多；没问题再放大。他举的顺序是 5%、10%、50%、100%，最后才把旧版本下线。前面的 1%、一百人、一千人，都是按不同产品规模举的例子，不是要求每次从同一个比例起步。

### 1:27:46–1:31:00　只有室友在用，也得先雇一个专职 SRE 吗？

讲到这里，从需求、总体设计、实现到交付、维护，一个软件的故事才算走完。投影快速回翻，又停回最后一页。老师鼓励大家真的去做一个自己喜欢的东西。室友也许就是第一批用户；用得不错，再给社团、同学，甚至给开源社区。可刚才讲了那么多复杂的事，起步的时候怎么办？

他举了笔记、记账这样的小应用。也有同学来投稿，问能不能在课堂上帮忙宣传，他比较委婉地谢绝了。站在制作者的角度，作品已经很令人满意；换成成熟产品团队看 UI 和交互的眼光，离能交给所有人用，可能还有一段距离。

<figure class="demo" id="d30" data-time="1:29:49" title="片尾停在「死忠粉」三个字上">
<img src="assets/screen/d30.webp" width="601" height="90" alt="老师在最后一页选中死忠粉三字，前一条是值班要随时接电话。这里是在谈早期用户，没给出招聘人数公式。" />
<samp>好消息是早期的<strong>死忠粉</strong>很能自适应。</samp>
</figure>

为什么这样的产品早期还会有人坚持用？他特意选中“死忠粉”三个字。愿意在不好用时仍然留下来，往往因为产品恰好给了他们别处没有的价值。先找准这一点，把它做得更好。早期人少，推了一个不太好的版本，可能很快就有人来告诉你，下一版也能很快修正。前提是别把他们真正喜欢的那个功能改坏了。哪个功能不能严重退步，做需求时就要分得清。

至于哪一天非得请专职 SRE，他希望到那时候大家已经有足够多的用户，也赚够了请人的钱。这里说的是团队规模和反馈方式会变，不是一到某个用户数才需要可靠性。最后一句落在一个很实在的区别上：**可以暂时没有这个岗位。软件做完、部署出去以后，那许多细节还是得有人盯着。**

## 来源与校订说明

- 蒋炎岩，南京大学《生成式软件工程》2026 年秋季学期，第 14 讲《软件发布与运维》：[课程主页](https://jyywiki.cn/GSE/2026/) · [官方课件](https://jyywiki.cn/GSE/2026/slides14.html) · [官方讲义](https://jyywiki.cn/GSE/2026/lect14.md) · [14-Raw 原片](https://www.bilibili.com/video/BV1pu1FzKEgk/)。课程网站文字与课件依 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 重新分段、排版并加校注；不把该许可扩大到录像、课件引用的论文截图、手抄本、插画、游戏、帖子或其他第三方作品。课堂局部静帧只为说明相应的教学操作和结果，权利归相应权利人。
- 课件按官网 25 页连续编号；原片分组计页，也会反复前后翻动。标记时间取能看见该页或操作的一刻，不保证是第一次出现。第 5、6 页只有图，页题注明无题，图名和替代文字为编者所加。第 2 页长式重新断行，内嵌 PDF 改连同篇论文的馆藏。讲义按主题移入折叠附录，保留原来的公式引用块和三步列表；馆藏、游戏说明和图书馆站点中本次无法正常核验的链接仅留原文字样。
- 新闻和研究经过按课上说法、[论文页摘要](https://hexagonmath.org/2611.00954v1)、[Lean FRO 与 Mathlib Initiative 联合说明](https://leanprover-community.github.io/blog/posts/riemann-hypothesis/)及 [Alpöge 的手记](https://alpo.ge/remark.pdf)区分，未独立重跑数学证明。Mac 时间按[苹果 M1 发布公告](https://www.apple.com/newsroom/2020/11/apple-unleashes-m1/)校订。发行文件数按第 13 页的固定版本清单复核；第 24 页数字见该页所链的原报告，均不是本课现场实测。
- 原片用 Whisper large-v3-turbo 两组错位时间窗识别，结合投屏、黑板及 SenseVoice 复识按意整理。约 09:32 的数量对象、32:02–32:18 的几句短评及片尾用户量的口语连读未作确定引述；约 1:00:00 一组识别串入提示词，依另一组和复识校正。未把听不清的台下回应补成对话。部署片段仅节选防护、验收和故障现象，省略网络地址、访问者信息及可能造成风险的操作细节。末秒按播放器显示时长取整。
