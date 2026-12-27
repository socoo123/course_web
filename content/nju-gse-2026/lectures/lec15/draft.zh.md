---
source: 蒋炎岩 · 南京大学《生成式软件工程》2026 秋 · 第 15 讲《开源软件与生态》· 官网课件、讲义和 15-Raw 课堂录像
video: 开源软件生态 [15-Raw/26生成式软件工程/NJU] · 1:35:43
license: 官网课件和讲义按 CC BY-NC 4.0 重排。课堂录像、演示中的软件及第三方图文的权利归各自权利人。
status: 00:00–1:35:43，按原片顺序译述，非逐字稿。官网 28 页均有对应画面；第 17、20、21、23 页和有关讲义、讲解有节选。50:01 前后有课间剪接。
---

# 开源软件与生态 · 课堂整理

## 一台电脑借不出两份，软件却可以

### 00:00–02:02　连上网，为什么连浏览器本身都能拿来研究？

蒋老师把今天的主角叫作一类很特别的软件。学计算机的人可能天天跟它打交道，学新技术时用的现成东西，大多就来自这里。讲台电脑上先露出来的是一份很短的源稿。

<figure class="demo" id="d01" data-time="00:02" title="讲台电脑上先出现的是源稿">
<img src="assets/screen/d01.webp" width="364" height="336" alt="编辑器里有本讲题名、开场图片的文件名、几个短句和一个关于开源文化的问题。" />
<samp>开源（自由）的文化是怎么来的？</samp>
</figure>

开场先岔出去看一张图。最近关于 AI 能做到什么的消息太多，新消息反而不好让人吃惊了。他拿数学家们会不会突然要重写教科书开玩笑：要是连平时当作基础的东西都动摇了，岂不是整个数学世界都要跟着晃？

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">Review &amp; Comments</h4><time class="recording">00:20</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>以下各页保留官网标出的紫色 AI 扩写。它是课件的一部分，不等于老师照着讲过。原片中的操作、板书和讲解另排在页外。</p>
<figure class="art" id="p01-art" title="开场的玩笑：如果这些难题的状态变了"><img alt="一张分档梗图把不同数学问题与“重写教科书”等想象中的后果排在一起，若干格子打了红叉。它不是研究成果清单。" height="1200" src="assets/slides/p01.webp" width="1030"/></figure>
</div>
</section>

**别把玩笑读成了新闻。** 图把一些难题按“要是真变了，会怎样”排成几档。老师提到连续统假设、集合论和皮亚诺算术，是顺着图夸张地设问，不是在课堂上证明它们之间的推论，更没宣布哪个基础体系出了矛盾。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">人类至此进入了新时代 😂</h4><time class="recording">00:57</time></header>
<div class="slide-copy">
<h5>最好的时代来了</h5>
<h5>全民斩杀的时代也来了</h5>
<h5>今天的“理所应当”</h5>
<ul>
<li>连接到互联网 = 什么都能直接拿<ul>
<li>操作系统、浏览器、Three.js……</li>
<li>还有哪个学科能享受这样的待遇？<ul>
<li><span class="aigc">学机械的同学下载车床图纸，还得找台车床才能车出零件。学图形学的同学下载 Three.js，就能在浏览器里让模型转起来。</span></li>
</ul>
</li>
</ul>
</li>
<li><strong>开源（自由）的文化是怎么来的？</strong></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从图纸到实物，软件少了哪一步？</summary>
<p>学机械的同学下载一份车床图纸，还得找一台车床才能车出零件。学图形学的同学下载 Three.js，在浏览器里就能让模型转起来。连操作系统、编译器和浏览器本身，也可以拿一份回去改。我们今天觉得“连上互联网，什么都能直接拿”理所当然。但软件容易复制，只是计算机的性质。愿意把几十年积累的成果交给陌生人，还能跟陌生人一起把它越做越好，这是怎么发生的？</p>
</details>
</section>

一面是好得不得了的时代，一面是过去觉得牢不可破的东西可能说变就变。趁这个时候，不妨想想自己平日享有的便利。

你打算做个课余项目，或者干脆只是想学一门技术。想读操作系统内核？有。浏览器自己是怎样实现的？也有。想编译出一个新程序、发给别人？整套工具链都能拿到。哪怕要做三维图形，也有人准备好了 Three.js。换到必须在实验室消耗材料的学科，光知道方法可不够，谁能供应耗材会直接影响谁能做实验。为什么写软件的人可以这样起步？

### 02:02–03:38　家里第一台电脑买回来了，软件从哪儿来？

老师把时间拨到 1999 年前后。他说年份未必记得很准。家里攒了很久，才下决心买了台电脑。说起那块俗称“586”的奔腾处理器，他特地停在 MMX 这几个字母上。今天点开浏览器，声音、图像、视频都有，当年“多媒体”还值得单独拿出来讲；一条指令对好几份数据做同一种运算，能让一批计算快起来。

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">共享与开源</h4><time class="recording">02:10</time></header>
<div class="slide-copy">
<h5>1999 年前后，我在 Pentium MMX 上用什么？</h5>
<ul>
<li>用 Windows 98，在 3DS Max 里建模，在 Adobe Premiere 里拖时间轴</li>
<li>当时中国大陆城镇单位就业人员的月平均工资约为 <a href="https://www.stats.gov.cn/sj/ndsj/2012/html/E0412C.HTM">¥693</a></li>
<li><span class="aigc">买了电脑，这一套软件从哪儿来？</span></li>
</ul>
<figure class="art" id="p03-art" title="在早期的 3D Studio MAX 里摆人物"><img alt="灰色网格上是分色的人体模型，右边是控制面板，下方排着时间轴和播放控件。" height="296" src="assets/slides/p03.webp" width="474"/></figure>
</div>
</section>

他特意找了张早期 3DS Max 的图。当时在 Windows 98 里建模，打开 Premiere 还能拖时间轴。现在同学可能用开源的 Blender，也能用学校提供的正版 Adobe 软件。可当时一个月的工资才多少？**693，单位是人民币。** 买电脑已经下了很大的决心，再按商业软件的价格配齐这一套，哪还买得起？

03:23 左右照片已经在屏幕上闪了一下，他又退回来。即使当时开源世界已有不少成果，他们这批刚接触家用电脑的人里，知道这条路的也很少。

### 03:38–05:46　一张六七百兆的盘，能装多少种尝试？

老师让 AI 找过当年的新闻。再翻到这张照片，柜台上的盒子一下子勾起了他的记忆。

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">电脑城里的一张光盘</h4><time class="recording">03:45</time></header>
<div class="slide-copy">
<h5>2001 年 11 月 6 日，重庆</h5>
<ul>
<li><span class="aigc">离简体中文版 Windows XP 正式上市还有三天，电脑城的摊主已经开价了，“诚心要8块钱给你，装不起可以拿来换”。<a href="https://tech.sina.com.cn/it/e/2001-11-07/90828.shtml">人民网现场报道，好兵摄</a></span></li>
</ul>
<figure class="art" id="p04-art" title="2001 年重庆电脑城的柜台"><img alt="顾客在柜台前俯身挑选光盘。原图署名好兵，课件标作人民网现场报道。" height="222" src="assets/slides/p04.webp" width="300"/></figure>
</div>
</section>

摊主开价八块，装不上还能来换。他接着说，说不定过一天就只要六块、五块了。后面这两个数是他的举例，不是报道里的后续报价。

买软件的动作是这样的：在一盒盒盘里一张张地翻，翻到想要的就抽出来。有些合集还有自己响亮的系列名，他记得一个叫“藏经阁”。六七百兆的光盘塞进去几十种、甚至上百种软件。04:46 左右，他又翻回刚才的建模界面。假如有一张“三维建模软件全集”，十几套拿回来都试一遍，最后只留下最顺手的那套。

他把性质说得很清楚：这是**未经授权的复制**。今天即使是学校提供的软件，他也时常要重新登录。他猜，也许学校买的是有限的并发使用名额，长时间不用就让出位置，能少付些钱。现场没有查过学校的合同，这只是他对现象的猜想。

### 05:46–08:28　容易复制的，究竟是文件、界面，还是整个产品？

05:46 后画面转到两种“借法”。老师快进又退了几页，最后停在这里。把家里那台电脑借给同学，你就暂时失去了它；软件拷过去，原来那一份还留在手里。

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">软件的“自由”特性</h4><time class="recording">06:05</time></header>
<div class="slide-copy">
<h5>把电脑借给同学，把软件拷给同学</h5>
<ul>
<li>买硬件要花钱，天经地义。<span class="aigc">我把 Pentium 借出去，今晚就没电脑用了。</span></li>
<li>软件天生容易复制。<span class="aigc">给同学拷一份 Premiere，今晚我们俩都能剪片。</span></li>
</ul>
<h5>到了 Agentic AI 时代</h5>
<ul>
<li>给 Agent 看一张产品截图，它就能照着复刻“看得见”的界面，精细到像素。</li>
<li><span class="aigc">拿 Premiere 的时间轴试试。照着截图画出一条时间轴，再把一段视频拖上去。后一步还需要实现什么？</span></li>
</ul>
</div>
</section>

**课堂节选：** 老师回忆了早期个人电脑的权限环境、正版光盘随附的注册信息，以及主要在本机完成的授权检查。这里省去规避检查的例子。要解释当年的传播速度，只须抓住这个差别：把一份数字制品再做一份，并不像再造一台奔腾电脑那样，要重新投入整套材料和制造成本。容易复制是技术属性，获准复制是另一回事。

到了今天，厂商验证授权的能力强了，另一件事也同时变容易了。给 Agent 一张截图，或者让它用一用产品，描述刚才看到了什么、能做什么，再让它做一个看起来极像的界面。老师提到 OpenClaw 走红后很快就出现了同类产品。他把重新实现和直接拷走软件作了对比。**校注：** 不能由“是 Agent 写的”直接推出某个具体产品的代码、图片和标识都可以照搬。

紫字问的是一个还没做的实验：画一条看起来一样的时间轴，把视频拖上去会怎样？课堂上没有重做剪辑器。要区分表面相似和行为相同，讲义在稍后的“底座”一段还会回到这个例子。

### 08:28–10:25　写出 BASIC 的人，为什么要给爱好者写公开信？

这种矛盾比刚才的电脑城还早。老师把信单独放大，先看日期，再往下滚到写作者抱怨的地方。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">比尔·盖茨写给电脑爱好者的公开信</h4><time class="recording">08:30</time></header>
<div class="slide-copy">
<figure class="art" id="p06-art" title="Bill Gates：An Open Letter to Hobbyists"><img alt="公开信落款日期 1976 年 2 月 3 日；文中回顾 Altair BASIC 的开发投入、购买比例与版税，末尾有 Bill Gates 的签名。" height="1600" src="assets/slides/p06.webp" width="1236"/></figure>
</div>
<details><summary>附录 · 讲义原文｜电脑、光盘和写软件的人</summary>
<p>1999 年前后，我在 Pentium MMX 上用 Windows 98，在 3DS Max 里建模，在 Adobe Premiere 里拖时间轴。当时一个月工资不过几百元，电脑城里几块钱的盗版光盘却能装下昂贵的软件。我把电脑借给同学，今晚就没电脑用了；给同学拷一份剪辑软件，今晚我们俩都能剪片。比尔·盖茨写给电脑爱好者的公开信，问的正是另一面的问题：大家都愿意为硬件付钱，写软件的人靠什么继续做下去？</p>
</details>
</section>

看开头，他担心的是爱好者市场能不能一直有好软件。往下才是一笔账：做出 Altair BASIC 以后，几个人还用了很长时间写文档、改进、加功能。信里说，用过的机时价值超过四万美元，买了 BASIC 的不到 Altair 用户的一成，版税摊到工作时间上每小时还不到两美元。**这些是信中作者自己的数字。**

老师插进来讲了一个开发团队的传奇故事。没拿到真机，怎么调试？先在大机器上做个模拟器，在模拟器里调好 BASIC，再带着纸带去真机上启动。用同学熟悉的说法，就像先写出 NEMU，再在自己做的模拟器上开发软件。他是按听来的故事讲的；这段分工和行程不是信里写的内容。

再看信的下半截：买硬件付钱，大家觉得自然。拿到软件却顺手就分给旁边的人，做软件的人靠什么继续投入？后来微软确实靠商业软件建起了庞大的生意。可是回到老师小时候的经历，又是另一幅景象。10:16 到 10:24，他在信、光盘和下面的年表间来回翻，换了一个问法。

### 10:25–12:32　如果让每个人都能改、都能发，会有人把它做下去吗？

能不能不从“怎么把每份软件卖出去”开始想？从内核到应用，索性大家一起做一整套，谁都能拿来使用、修改，还能把改好的版本给别人。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">开源生态的“倒金字塔”</h4><time class="recording">10:30</time></header>
<div class="slide-copy">
<h5>GNU’s Not Unix!</h5>
<ul>
<li><span class="aigc">1983 年，Stallman 宣布要写一套兼容 Unix 的自由操作系统，人人都可以使用、修改，再把改好的版本分享出去。</span></li>
<li>1991 年，Linus 写 Linux 内核，Just for fun。<span class="aigc">翻开他的<a href="https://mirror.math.princeton.edu/pub/oldlinux/Linus/Linux.html">下载目录</a>，内核源码旁已经放着 GNU 的 Bash 和 GCC。</span></li>
<li>1993 年，<a href="https://www.debian.org/doc/manuals/project-history/detailed.en.html">Debian</a>（Debra + Ian）<span class="aigc">把内核和工具打包成一套可以安装的系统。</span></li>
</ul>
<h5>先底座，后应用</h5>
<ul>
<li>1995 年，Apache <a href="https://httpd.apache.org/ABOUT_APACHE">诞生</a>。<span class="aigc">几位站长把各自给 NCSA Web 服务器打的补丁合到了一起。</span></li>
<li>1998 年，<a href="https://www.mozilla.org/en-US/about/history">Mozilla</a> <span class="aigc">从网景公开浏览器源码起步</span>，同年 <a href="https://opensource.org/about/history-of-the-open-source-initiative">OSI</a> 成立。</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一个内核怎样长出应用？</summary>
<p>拿到一张光盘，能运行程序，遇到不顺手的地方却未必有源码可改，也未必有权把改好的版本给同学。GNU 项目给出了另一条路：从头做一套兼容 Unix 的自由操作系统，让使用、研究、修改和再分发成为用户享有的自由。这里还有个工程上的便宜可占。一群人做编译器和命令行工具，另一群人就能站在他们肩上写内核。1991 年 Linus 出于兴趣写 Linux，GNU 的 GCC 和 Bash 已经在那里了。到 1993 年，Debian 又把内核、工具和软件包组织成一套可以安装的系统。连 Debian 的名字都是两个人名 Debra 和 Ian 拼起来的。GNU 项目回顾 · <a href="https://www.debian.org/doc/manuals/project-history/detailed.en.html">Debian 项目史</a></p>
<p>再往上，几个站长把各自给 Web 服务器打的补丁凑起来，1995 年有了 Apache。1998 年，网景公开浏览器源码，Mozilla 项目起步，同年开放源代码促进会（OSI）成立。这是一个“倒金字塔”：底下少数几件大家都能用的工具，托起上面越来越多的应用。到了 Agent 时代，给模型看一眼 Premiere 的截图，它甚至能仿出一模一样的时间轴。把自己的视频拖上去试试呢？解码、定位到某一帧、播放时保持音画同步，靠的还是截图底下那一层层软件。<a href="https://httpd.apache.org/ABOUT_APACHE">Apache 项目史</a> · <a href="https://www.mozilla.org/en-US/about/history">Mozilla 项目史</a></p>
</details>
</section>

老师借小时候听到的共产主义理想打了个比方。他先补了一个常被忽略的条件：人得有生活保障，才能把一些精力留给爱好。他想象一批不必为下一顿饭发愁的人，把维护共同使用的软件当成爱好。反过来，如果所有时间都得用来换取生活资料，光说大家应该无偿贡献就不现实。

那参与的门槛呢？技术很好的，可以送补丁。不会改代码的，在使用时发现一个问题，把出错的情形告诉作者，或者讲清楚这个产品哪里不好用，也是贡献。这么一来，使用者越多，就越有机会让它变好。

他沿着年表指到 Richard Stallman。1983 年，提出做一套兼容 Unix 的自由系统。在讲 Linux 以前，老师想带大家读一读 GNU 项目是怎样起步的。

## 从读一篇原文，到画出倒金字塔

### 12:32–15:10　网页一直没回来，屏幕上这段中文算翻译吗？

老师把《The GNU Project》的网址送进 Pi，请它翻成中文。画面先显示工具正在取网页，又过了好一会儿还是没有正文。他切到浏览器，另一个网站倒是能打开，又切回去等。13:23 左右，工具计时已经走到 39 秒，他在下面开始打第二条要求。

<figure class="demo" id="d02" data-time="13:30" title="等了 43.8 秒，任务被中止">
<img src="assets/screen/d02.webp" width="726" height="185" alt="取 GNU 文章的命令下方显示 Command aborted、Took 43.8s。下一条请求已改成凭印象解释。" />
<samp>Command aborted · Took <strong>43.8s</strong><br />Operation aborted<br />GNU’s Not Unix!<br />你<strong>凭印象解释一下</strong>吧，网络断了。</samp>
</figure>

注意两处不同的数字。命令旁边的 60 秒是设置的时限；实际显示的是 43.8 秒，状态是**中止**。不能把这一幕写成等满一分钟后自动超时，也不能据此断定教室的网络全断了。第二句话换了任务：这回先凭印象讲讲。

等它答的时候，老师顺手解释 GNU 的笑点。把名称里开头的 GNU 再展开一遍，得到的仍以 GNU 开头，后面又多了一段 “is not Unix”。这样左边可以一直展开。GCC 今天也不只是 C 编译器，名字里的两个 C 是 Compiler Collection。

<figure class="demo" id="d03" data-time="13:58" title="这次不是逐段翻译">
<img src="assets/screen/d03.webp" width="728" height="104" alt="Pi 的答复开头附有细节可能出入的提示，接着从 MIT AI 实验室讲起。" />
<samp>凭印象梳理如下（<strong>细节可能有出入</strong>）。<br />1. 起点：MIT AI 实验室的“软件共享社群”</samp>
</figure>

这次屏幕有了中文，而且模型自己就写了细节可能不准。回答先讲 MIT 人工智能实验室的软件共享习惯，还举了打印机的例子。老师接过来讲的是**为什么当事人觉得共享很自然**。想想学术圈做研究，有了一个好想法，写篇论文给同行看，别人才能接着做。如果每个人都只想着靠保密赢过周围的人，大家能合起来做的事反而少了。

他用“造墙”形容另一种职业生涯：临到退休回头一看，一辈子都在阻止别人使用和改进自己的成果。这是他在转述屏幕上呈现的立场，不是从刚才没下载成功的文章里逐句念出来的。

### 15:10–18:21　怎样让下一位拿到副本的人也有自由？

同一个 free，可能说不收钱，也可能说有自由。老师强调的是后者。把软件放出来让大家拿一次，还没解决一个问题：中间某个人改了它，又把别人都挡在外面，后来的人怎么办？

他故意把 copyright 和 copyleft 放到两头，还说，在简历上拿一个软件著作权登记当作实力证明，在他这里反而会减分。理由是，从第一次用 Bash、GCC 开始，自己已经从别人开放的工具中得了那么多好处。如果对这段历史一无所知，只忙着强调在上面加的那一小点归自己，他会怀疑你怎样看待共同劳动。**这是老师个人的判断，不是说著作权和开源不能共存。**

他形容这种约定有“传下去”的力量：我给你改的自由，如果你再发给别人，别人也应得到相应的自由。到了云服务时代问题变复杂了。公司在自己的机器上运行改过的系统，客户接触的是服务；另一家公司把整个系统的副本交付给客户。这两种情形是不是一样？他把它作为商业使用中的边界问题提了出来。

**术语校注：** copyleft 是借著作权安排后续分发条件的一类做法，GPL 是具体许可证。以 GPL v2 为例，私下改来运行不等于必须向全世界发布；向别人分发受其约束的修改版、交付可执行文件时，才要按适用条款分别处理授权、声明和对应源码。不能只听到“用了”两个字就作结论。

再往下滚，屏幕上列出 Emacs、GCC、GDB、Make、Bison、Bash。先有了编辑、编译、调试、构建和命令行这些工具，开发者平时就用得上。GNU 也想做自己的内核，Hurd 采用 Mach 微内核和一组服务，工程上却迟迟没有达到他们期待的状态。于是历史给另一位开发者留了位置。

### 18:21–20:52　1991 年那份 Linux 介绍，最想让谁拿去用？

老师点开课件里 Linus 那一行。链接文字写“下载目录”，这次投屏实际打开的是一篇早期介绍。他把网页放大，停在第一段，拖出一段蓝色选区。

<figure class="demo" id="d04" data-time="19:08" title="早期 Linux 说明里被选中的半句">
<img src="assets/screen/d04.webp" width="728" height="212" alt="1991 年 10 月 10 日的 Introduction to LINUX。蓝色选区从适用机器一直标到提供完整源码。" />
<samp>kernel for <strong>386-AT computers</strong>, coming with <strong>full source code</strong></samp>
</figure>

这是一颗给 386-AT 机器用的类 Unix 内核，**附带完整源码**。接着一行把人也说出来了：希望爱折腾的人和计算机专业学生能用它、学它、享受这个过程。只想把电脑用起来，市面上已经有系统；还想知道它们为什么这样工作，买到手的东西却未必允许你看。老师笑说，Linus 在这里又用上了他那套很有“色彩”的措辞。

文章接着点了几个名字。Minix 用来教学，BSD-386 虽有源码，价格和使用条件是另一回事；GNU 的 Hurd 将来会是自由的，但当时还没准备好。老师特意又选了一句。

<figure class="demo" id="d05" data-time="20:05" title="作者对另一款内核的预判">
<img src="assets/screen/d05.webp" width="726" height="44" alt="与尚未就绪的 GNU Hurd 对比时，页面上“太大而难以理解和学习”这几个词被选中。" />
<samp>and <strong>will be too big</strong> to understand and learn.</samp>
</figure>

**“会大到难以理解和学习”这一点，蒋老师不完全同意。** 他觉得这也可能是作者为了突出自己系统的优点作出的判断。再往下是 Linux 自己的使用条件，不能把“完全免费”读成“没有任何条件”。

他也替 Andrew Tanenbaum 解释了另一种取舍：Minix 要跟操作系统课和《Operating Systems: Design and Implementation》配套，书后还附着代码，老师自然希望掌握教材对应系统的变化。让一个系统适合讲课，和让所有人拿去发展成自己要用的系统，目标就不一样。

### 20:52–23:16　已经可以逐个下载，为什么还需要 Debian？

有内核了，还是没法直接坐下来干活。GCC 在一个地方，Bash 在另一个地方，Emacs 又有自己的发布方式。理论上，你可以顺着每个项目的邮件列表和网站把压缩包找齐。现在把这个动作乘上所有想装系统的人呢？

老师一边请 Pi 翻译 Debian 项目史，一边解释发行版（distribution，常说的 distro）解决的事。把包汇集起来，贡献者有地方交，用户有地方取，还要设法把这些东西装成一套能用的系统。今天习惯了用 apt、pip、npm，再回头看，类似需求出现得比想象中早。

<figure class="demo" id="d06" data-time="22:38" title="一开始连包的依赖都管不了">
<img src="assets/screen/d06.webp" width="726" height="140" alt="Pi 展示的项目史中译，列出 Ian Murdock、1993 年 8 月和 1994 年 1 月发布的 0.91 版。" />
<samp>Debian 0.91 于 1994 年 1 月发布。它有一个原始粗糙的软件包系统〔节略〕（它当然<strong>没有依赖关系</strong>之类的东西）。</samp>
</figure>

这回确实翻到了按版本列出的历史。1993 年 Ian Murdock 发起项目，名称把 Debra 和 Ian 连在一起。再看 1994 年 1 月的 0.91，已经有了很原始的包系统，却连包与包之间的依赖都还管不了。后来再看 Debian，以及在它基础上发展的 Ubuntu，很难想到起点这么小。他还提了同时代的 Slackware。为什么有的发行版能活到今天？稍后讲规则时再回来看。

### 23:16–26:14　倒金字塔最尖的那一端，换过哪些东西？

老师开始在黑板右边画一个倒三角，从下面往上分层。今天容易把底下那一小块直接写成 Linux，但在早年，那里还有 Minix、GNU 想做的 Hurd 等不同路线。早期开发 Linux 时也用到了 Minix。把这一层看成一个要有人填上的位置，比把今天的胜出者当成唯一可能更能说明问题。

底下有了内核和日常工具，上面可以长出什么？他从 1993 年的 Debian 走到 1995 年的 Apache。又打开 Pi，这一次除了翻译，还补了一句，顺便再短一点，提炼一下。

屏幕里出现 Rob McCool 和伊利诺伊大学的 NCSA。老师用一来一回解释早期的 Web：客户端按约定送过去一段请求，服务器读出来，回一段内容，浏览器就可以显示网页。不必先想今天那一大堆长连接、交互和框架。

很多站点都需要这个服务。各个站长手上都有自己给 httpd 做的修补，原来的开发又慢下来了，何不把补丁凑起来，维护一套大家都能用的服务器？这条线长出了 Apache HTTP Server，后来又有了基金会。**看屏校注：** 译文里的 1.3 跟在 NCSA httpd 后面，是服务器软件的版本；不能把它记成 HTTP 协议的版本。画面把 Apache 软件基金会的成立放在 1999 年。

### 26:14–28:31　一个服务器的名字，怎么出现在一大串 Java 工具前面？

他又问了一句，基金会下面有哪些知名项目？这次让他觉得有点惊喜的不是回答有多长，是模型直接去读了项目目录。26:37 左右，工具返回里可以看到项目和委员会两份数据请求，随后才有分类表。

<figure class="demo" id="d07" data-time="26:57" title="基金会的目录里有多少个项目？">
<img src="assets/screen/d07.webp" width="726" height="188" alt="模型回答列出 1492 条，但紧接着提醒，许多条目是子模块；下方是 HTTP Server 和 Tomcat。" />
<samp>ASF 的发布目录目前收录 <strong>1492 条</strong>〔节略〕<br />目录里很多“项目”其实是<strong>子模块</strong>。</samp>
</figure>

数字读到这里得停一下。**目录里有多少条，不等于有多少个独立、活跃的项目。** 屏幕上这份回答自己也提醒，有的条目已经退役，有的是同一组组件。老师挑出来讲的是哪些东西曾经一起构成后端开发者的工作台。

一头是直接处理 Web 请求的 HTTP Server，一头是运行 Java Web 应用的 Tomcat。再滚一屏，是 Commons、Maven、Ant，分别能找到公共库、依赖和构建工具。他选中 Log4j。日志这件事几乎谁都得做，一旦这样一层公共部件出严重问题，受累的就是一大片应用。再下面还列了 Hadoop、Spark、Flink、Storm 等做分布式和数据处理时会碰到的名字。

<figure class="demo" id="d08" data-time="28:25" title="名字里有个双关">
<img src="assets/screen/d08.webp" width="726" height="33" alt="会话中高亮的是 A Patchy server，前后文字区分了双关和名称来历。" />
<samp><strong>A Patchy server</strong>（由一堆补丁拼起来的服务器）〔节略〕属于后起的双关，不是词源。</samp>
</figure>

“A Patchy server”，一堆补丁拼起来的服务器，确实好记。老师说自己从前也听过这个说法，但眼下查到的回答把它与 Apache 这个名字的来历分开了。他没有把这句双关当作已经证实的词源。

### 28:31–30:41　浏览器和服务器，怎么又各自长成一座平台？

1998 年，浏览器这边也有了一个重要节点。提到 Mozilla，老师问现在还有多少人用 Firefox；稍后他自己补了句，那时候还不叫 Firefox。他把近年的变化跟投入联系起来：Chrome 背后有大量资源，微软的 Edge 也采用了 Chromium 这一套基础，公司做的改动又有机会回到共同使用的开源项目。这里要分开浏览器产品和开源基础工程。

他在黑板的另一个方向添了“前端”。Apache、Tomcat 上面可以写各种后端应用；浏览器给出 JavaScript 引擎和页面的文档对象模型（DOM），上面又能长出一整套前端工具。**对上面那层开发者来说，下面那层就有点像操作系统。**

<figure class="demo" id="d09" data-time="30:24" title="板书：在倒金字塔上再画两个方向">
<img src="assets/screen/d09.webp" width="184" height="119" alt="倒三角尖端旁有 Linux 等字样，中层写着 Apache，再向左右标出后端和前端。老师的手指向下层。" />
<samp>后端 · <strong>Apache</strong>　／　<strong>Mozilla</strong> · 前端<br />底下是系统工具和内核。</samp>
</figure>

30 分钟左右，他在年表和盖茨的信之间又来回翻了几下，接着指向这张图：今天给 Agent 做应用，哪一块东西有资格占据这样的基础位置？LangChain、LangGraph 已经能帮人搭 Agent，但按他的判断，还没有哪一块像当年的 Linux、Apache、浏览器那样，托起一整个新生态。他把这个尚未定型的位置看成机会。

## 从记事本和浏览器开始

### 30:41–34:37　还不会写补丁的学生，也能成为贡献者吗？

老师退回编辑器找下一组源稿。里面有一句要模型解释《黑客与画家》和 YC 的由来。回到幻灯片，他先把问题交给同学：进了大学，要学一个系统怎么工作，最好的办法之一就是在真的系统上做真的程序。手边用的东西都是自由的，很容易就想在它们上面再做一点新东西。

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">新时代的浪潮</h4><time class="recording">30:50</time></header>
<div class="slide-copy">
<h5>对于黑客、学生、研究者来说，自由就是命中注定的</h5>
<ul>
<li><span class="aigc">Paul Graham 学过计算机，也学过画。2004 年的《黑客与画家》谈到两种手艺的共同点：画家可以边画边决定构图，程序员也可以先写出能跑的“草图”，试过才知道想做什么。同名文章</span></li>
<li><span class="aigc">2005 年，Graham 等人创办 Y Combinator，给年轻人一笔种子资金，让他们用一个暑假试着开公司。YC 的由来</span><ul>
<li><span class="aigc">Y 组合子能让匿名函数实现递归。Graham 说，用它起名，也是给他想招来的黑客留个暗号。Graham 访谈</span></li>
</ul>
</li>
</ul>
<h5>2007 年，GitHub 有了第一次提交</h5>
<ul>
<li><span class="aigc">2008 年网站正式上线。你可以 fork 别人的项目，在自己的副本里试个想法，再请原作者看你改了哪几行。<a href="https://github.blog/news-insights/the-library/github-turns-one/">首次提交</a> · <a href="https://github.blog/news-insights/we-launched/">上线公告</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜从原型到陌生人之间的协作</summary>
<p>对黑客、学生和研究者来说，能拿别人的作品改一改，意味着可以先动手再决定要做什么。Paul Graham 在《黑客与画家》里把写程序比作画画：画家可以在草图上改构图，程序员也可以把原型跑起来，再弄清自己想做的东西。2005 年，Graham 等人创办 Y Combinator，给年轻人种子资金，让他们用一个暑假试着开公司。名字也像给黑客留的暗号：Y 组合子能让匿名函数实现递归。GitHub 在 2007 年有了第一次提交，次年上线。哪怕和作者素不相识，你也能复制一份项目（fork），在自己的版本上试个想法，再发起合并请求（pull request，简称 PR），请作者看看究竟改了哪几行。黑客与画家 · YC 的由来</p>
</details>
</section>

他在屏幕上选中“一个暑假”这一段。Paul Graham 等人创办 Y Combinator，给年轻人的钱未必很多，却可以让他们专心拿一个暑假试一回。能拿到 YC 的投资，在那个圈子里已经颇受瞩目。名字也是个暗号：学过 λ 演算的人，看到能让匿名函数获得递归能力的 Y 组合子，会会心一笑。许多人知道这家孵化器，倒未必知道这个来历。

再把几个年份靠近些看。2005 年前后有了 Git，2007 年 GitHub 有了第一次提交，2008 年网站正式上线。老师说，自己亲历过这几年的变化，一个好项目一旦被看见，成长得会快得出人意料。早先在邮件列表，后来在 GitHub，隔着大半个地球也能知道别人刚做出了什么。

哪怕只是个大二、大三的学生，还不怎么会写程序，下载下来用了，遇到问题就提一个 issue。过几天，一个素不相识的开发者回信谢谢你。老师很怀念那种感觉：自己真的帮上了忙。

那要是今天手头还剩一点模型额度，干脆让工具替自己去一大批热门项目里找地方改，批量交出一堆没人请你做的修改呢？他明确说，这样做很不礼貌。**提出改动的成本很低，读完、判断和拒绝这些改动的人却还要花时间。** 这笔账，后面还会再算。

### 34:37–38:13　只在地图上拖一下，网页发生了什么变化？

几次来回翻页之后，屏幕定在一幅现在看起来很旧的地图。老师提醒大家，把眼睛放回 2005 年，当时这可是很先进的东西。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">浏览器成为了新的“操作系统”</h4><time class="recording">34:44</time></header>
<div class="slide-copy">
<h5>2005 年的 Google Maps 已经可以用鼠标拖地图了</h5>
<ul>
<li><span class="aigc">按住鼠标往右拖，地图跟着手走，新露出的区域陆续补上。看截图右下角，谷歌当时还得教用户这个动作。<a href="https://blog.google/products-and-platforms/products/maps/look-back-15-years-mapping-world/">早期界面</a> · <a href="https://blog.google/products-and-platforms/products/maps/never-ending-quest-for-perfect-map/">设计回顾</a></span></li>
<li><span class="aigc">浏览器把鼠标事件交给程序，让它发网络请求、更新画面。同学用什么操作系统？把地图链接发给他就行。</span></li>
</ul>
<figure class="art" id="p09-art" title="Google Maps 测试版的操作提示"><img alt="左边是一幅美国地图和缩放控件，右侧列出搜索示例，右下方还提醒用户可以用鼠标拖动地图。" height="480" src="assets/slides/p09.webp" width="733"/></figure>
</div>
</section>

按他当时的使用经验，网页上最熟悉的交互是填表单、点提交，等整个页面换掉。再点一个按钮，再等一次。地图却给了另一种体验：原来的上下文留在屏幕上，不用每动一下就从头等整个页面回来。老师指着地图控件和右侧搜索区，说这里的搜索也可能不必刷新整页。**画面是早期界面的截图，课堂没有现场发送这次搜索。**

再讲前端，老师先给刚才那幅热情欢迎新人的图景泼了点冷水。到内核或 GCC 那样的社区去试试呢？有人可能会反问，既然发现了，为什么不自己修？他有学生本来很兴奋地带着发现去交流，得到的回应却让人沮丧。不同社区对新人的口气、对一个贡献要做到什么程度的预期，差得很远。这是他接触这些社区的体会。

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">前端生态为什么对新手这么友好？</h4><time class="recording">35:35</time></header>
<div class="slide-copy">
<h5>2006 年的 jQuery 把跨浏览器的麻烦收进了库里</h5>
<ul>
<li><span class="aigc">想把已完成的待办藏起来？写 <code>$(".done").hide()</code>。熟悉 CSS 选择器的人，已经会写这行程序的一半了。<a href="https://blog.jquery.com/2016/01/14/ten-years-of-jquery-and-beyond/">jQuery 十周年回顾</a></span></li>
</ul>
<h5>2011 年的 Bootstrap 把 Twitter 的界面做法写进了样式表</h5>
<ul>
<li><span class="aigc">打开初版文档就能拆它的布局：一行分成 16 格，左栏占 6 格，右栏占 10 格。把这段 HTML 和样式表带走，自己的课程主页也能用。<a href="https://getbootstrap.com/1.0.0/#grid">Bootstrap 1.0 的原版示例</a></span></li>
<li><span class="aigc">Kernel、GCC 社区的代码评审有时很严厉。前端给新手留了一条很短的路：复制一个例子，改两个数，刷新就看见自己的作品。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一条链接怎样分发应用？</summary>
<p>软件运行的地方也变了。想象第一次用鼠标拖动 Google Maps：地图跟手走，新露出的区域陆续补上，整页不用重载。浏览器替程序接收鼠标事件、发网络请求、更新画面，把链接发给同学就完成了分发。写应用的人越来越可以把浏览器当作操作系统。这个生态对初学者尤其友好。在 jQuery 里，学过 CSS 选择器的人已经会写半行程序：执行 <code>$(".done").hide()</code> 就能把已完成项藏起来。用 Bootstrap 做课程主页，照着例子改改左右栏占的格数，刷新就看得到结果。</p>
</details>
</section>

前端的特别之处，先在于**可以自己试，不必先请谁放行**。不用先学编译器和 Makefile，甚至不用装一个有语法高亮的专业编辑器。老师转身在黑板上画了个记事本窗口，往里放一段脚本，又在旁边画了一个窗口。电脑上本来就有浏览器。

先有了很硬核的系统基础，再有后端，后来才轮到这么多人参与前端。他甚至猜想，要是没有这么多人留下那么多前端代码，今天的 AI 浪潮也许不会来得这么快。这是他的推测。

### 38:13–41:19　一个美元符号，怎么把选元素、按按钮和取数据串起来？

2006 年前后，这条入门的路又短了一截。先记住黑板中间这两个框。

<figure class="demo" id="d10" data-time="38:16" title="板书：一个编辑器，一个浏览器">
<img src="assets/screen/d10.webp" width="149" height="88" alt="右边画的是写有 notepad 和 script 的窗口，左边是显示结果的窗口，两边用线相连。" />
<samp><strong>notepad</strong>　&lt;script&gt; … &lt;/script&gt;</samp>
</figure>

老师问刚学编程的时候有没有试过写图形界面，是不是用过 Qt？他自己还写过 Windows 的 MFC。想放一个按钮，要知道一堆调用约定；几十行、上百行看不懂的准备代码写完，才轮得到想做的事。对初学者来说，最容易失去耐心的地方就在开头。

他形容 jQuery 好像只剩一个入口，甚至只占一个字符：`$`。先在括号里放一个选择条件。要找指定 ID 的元素？要一批带同一个 class 的元素？都先选出来。拿到这批对象，接下来才问你打算做什么。改里面的 HTML，用 `.html()`；暂时别让它出现，用 `.hide()`；想在它被点击的时候做点事，就把一个函数交给 `.click()`，等事件来了再回调。老师还记得当时写函数要老老实实写出 `function`。

<figure class="demo" id="d11" data-time="41:08" title="板书：先选中，再操作，最后接后端">
<img src="assets/screen/d11.webp" width="345" height="135" alt="美元符号后面留着选择条件的位置，右侧列出几种操作；底部从 ajax 引出一条长线通往后端。" />
<samp><strong>$(　)</strong>　.html()　.hide()　.click( … )<br /><strong>$.ajax( … )</strong>　→　后端</samp>
</figure>

再看最底下一条长线。老师从 `$.ajax` 一直指回倒三角里的后端。当前页面不走，照样可以请后端给一份数据：Facebook 上有哪几个好友？教务系统里这门课都有谁选？拿到以后再改页面里的相应部分。**选择、动作、回调，加上一条取得数据的路**，已经能做出相当多有趣的东西。“一个 API”说的是入门时的抓手，并非说这个库真的只有一个方法。

### 41:19–43:03　连布局都可以借来，为什么还会碰到没人管的库？

有了交互，网页长什么样？老师点开 2011 年的 Bootstrap 文档，大家看到的不是今天的页面风格，而是当年那一代网站很熟悉的样子。

<figure class="demo" id="d12" data-time="41:39" title="重新打开早期的 Twitter Bootstrap">
<img src="assets/screen/d12.webp" width="726" height="265" alt="顶部深色导航条、蓝色渐变横幅和并排三栏，右栏有 Bootstrap on GitHub 按钮。" />
<samp>Twitter Bootstrap<br />HOTLINK THE CSS　／　USE IT WITH LESS　／　FORK ON GITHUB</samp>
</figure>

他指着最上面的导航、一点点渐变的按钮和蓝色标题栏，往下快速滚。分栏不是在每个页面上重新试像素宽度。先把一行切成相同的格子，再组合。

<figure class="demo" id="d13" data-time="41:51" title="滚到栅格示例，数一数总宽">
<img src="assets/screen/d13.webp" width="563" height="254" alt="最上一排有十六个 1；往下有四个 4、两个 8、一组 5 和 11，底部是一整条 16。" />
<samp>4 + 4 + 4 + 4　／　8 + 8　／　<strong>5 + 11</strong>　／　16</samp>
</figure>

这里一行是 **16 格**。课件写的是 6 加 10，滚动中还能看到 8 加 8、5 加 11。再往下，是按钮、导航条、配色等现成例子。那个年代很讲究的网页效果，一个新人也能拿来，改完马上看到。再加上 GitHub 上的发布和协作，前端很快热闹起来。

不过他随手编了一个相反的故事。某人觉得 JavaScript 没有合心意的 Markdown 库，一时兴起写了一个。可能有几十万、上百万个项目开始用它——他说到这里又把数字收回来，也许没那么夸张，就算几万个吧。后来作者累了，不想干了。仓库还在，包名也还占着；愿意接着干的人可能得换一个名字重新开始。

这里没有点名哪一个包，也没有统计依赖数。**让很多人开始用很容易，没把“原作者不做了怎么办”一起解决。**

### 43:03–45:21　一个复选框要改三处，哪些事情该交给框架？

用选择器想改哪儿就改哪儿，开始时非常方便。等应用长大，老师说，这样写出来的代码质量就很难控制。能不能换成一套约束，让人按规定描述应用、说明事件要传到哪里？

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">勾掉一项待办，页面上有几处要变？</h4><time class="recording">43:10</time></header>
<div class="slide-copy">
<h5>删除线、剩余条数、“只看已完成”的列表，都取决于同一份数据</h5>
<ul>
<li><span class="aigc">2012 年的 AngularJS 1.0 把复选框和 <code>todo.done</code> 双向绑定。用户勾一下，模板里引用这个值的地方都会更新。<a href="https://developers.googleblog.com/en/better-web-templating-with-angularjs-10/">发布公告</a></span></li>
<li><span class="aigc">2013 年的 React 把一行待办写成组件：给它当前的 <code>todo</code>，它就描述这行该长什么样。数据变了，由 React 更新 DOM。<a href="https://legacy.reactjs.org/blog/2013/06/05/why-react.html">React 的设计</a></span></li>
<li><span class="aigc">2014 年发布的 Vue 让模板跟着响应式数据更新，也能把整行封装成组件。打开同一张清单，试试三家的勾选效果。<a href="https://blog.evanyou.me/2015/10/25/vuejs-re-introduction/">尤雨溪自述</a> · <a href="https://todomvc.com/">TodoMVC 演示</a></span></li>
</ul>
<figure class="art" id="p11-art" title="TodoMVC：勾选、剩余条数与筛选"><img alt="两行任务中一行已勾选并划去，底部显示 1 item left，旁边能切换 All、Active 和 Completed。" height="246" src="assets/slides/p11.webp" width="558"/></figure>
</div>
<details><summary>附录 · 讲义原文｜只看未完成时，这一行该去哪儿？</summary>
<p>可是一张待办清单，勾掉一项，就至少有三处要变：这一行要加删除线，剩余条数要减一，“只看未完成”的清单里还得把它移走。靠程序员记得挨个改，迟早会漏。AngularJS 让复选框和数据里的 <code>todo.done</code> 双向绑定；React 让组件根据当前数据描述一行该长什么样，由框架更新页面；Vue 让模板随响应式数据更新，还能把这一行封装成组件。十来年前许多前端工具的演进，可以从这个小问题看懂：哪些活儿应该留给应用作者，哪些可以由所有人共用的框架接手？<a href="https://todomvc.com/">TodoMVC 的不同实现</a></p>
</details>
</section>

他沿着年份提到 AngularJS、React、Vue，以及在这条路上会碰到的 MVC、MVVM。以 AngularJS 为例，框架让你使用近似一门小语言的方式定义应用，不再把所有决定都散在“点一下就改某处”的代码里。他请大家课后自己看看这段演进，没有现场把三种框架分别跑一遍。

**读图：** 看图中的两条任务。一条划过去，左下角写着还剩一条。现在再勾掉另一条，留在“全部”里要看到删除线，切到“已完成”要多一项，切到“未完成”却要少一项。课件和折叠讲义选择了相反的筛选条件，说的是同一次状态变化。

43:49 以后，下一页短暂闪过，他又退回来。日常使用的操作系统是自由的，做工具用的工具也是自由的。轮到自己写出一个新工具，很自然会问，为什么不也给别人用？后来商业公司参与得越来越多，有些许可证不要求把修改版按原来的条件再发出去，这种共享的习惯却保留下来了。从底层系统、硬件设计工具到手机应用用的前端框架，很多都能找到开放的实现。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">Agent 时代的应用范式</h4><time class="recording">45:05</time></header>
<div class="slide-copy">
<h5>在编辑器里说一句“帮我修好这条失败的测试”</h5>
<ul>
<li><span class="aigc">编辑器通过 ACP（Agent Client Protocol）把请求交给编程 Agent，再把改动展示给你。Zed 就这样接入了 Gemini CLI。<a href="https://zed.dev/blog/bring-your-own-agent-to-zed">Zed 的实现</a></span></li>
<li><span class="aigc">CI 日志在另一台机器上。如果 CI 服务通过 MCP 暴露了查询工具，Agent 就能发现并调用它，读到报错。<a href="https://modelcontextprotocol.io/docs/getting-started/intro">MCP 协议</a></span></li>
<li><span class="aigc">LangChain 可以把模型和工具接成一个循环。要在“修改、跑测试、等人审阅”之间保存进度、暂停再继续，可以用 LangGraph。<a href="https://docs.langchain.com/oss/python/langchain/overview">LangChain</a> · <a href="https://docs.langchain.com/oss/python/langgraph/overview">LangGraph</a></span></li>
</ul>
<h5>Agentic AI 时代的 React/Vue 似乎还没有到来？</h5>
<ul>
<li><span class="aigc">假如“请人审阅”也能像复选框一样复用：你第二天才点同意，它得记住你看的是哪一版补丁。这个状态该由谁保存？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜第二天点同意，批的是哪一版？</summary>
<p>现在对编辑器说“帮我修好这条失败的测试”，我们也在摸索这样的分工。ACP（Agent Client Protocol）约定编辑器怎样把任务交给编程 Agent 并展示改动。MCP（Model Context Protocol）让 Agent 发现和调用外部工具，例如读另一台机器上的持续集成日志。LangChain 可以把模型和工具接成循环，LangGraph 可以保存任务进度，让程序停下来等人审阅。假如你第二天才点“同意”，中间补丁又变了一版，你同意的是哪一版？谁来记住这件事？Agent 时代会不会也长出像 React、Vue 那样让大家习以为常的抽象，这还是个开放问题。</p>
</details>
</section>

45 分钟左右他再次翻到这页，重提刚才那个判断：在 Agent 的世界里，足以改变一代人开发方式的东西也许还没有出现。**上面从修测试到次日批准补丁的过程是课件紫字提出的例子。** 他没有在这十几秒里操作一遍编辑器、CI 和审批系统。

<figure class="demo" id="d14" data-time="45:19" title="退回源稿，Agent 那一页原来写了什么？">
<img src="assets/screen/d14.webp" width="362" height="199" alt="原稿里列出 MCP、LangChain/LangGraph、ACP，随后问 Agentic AI 时代的 React/Vue 是否尚未到来。" />
<samp>MCP, LangChain/LangGraph, ACP<br />Agentic AI 时代的 React/Vue <strong>似乎还没有到来</strong>？</samp>
</figure>

退回源稿，能看到两个层次：上面给了模型一串前端技术名，要它梳理发展脉络；下面只写了几个 Agent 相关名字，接着是一个问号。

## 一份包要交到下一个人手里

### 45:21–47:42　把程序发出去，和进入一个发行版差在哪里？

自己的课程笔记、自己做的作业，老师说就这门课而言放到 GitHub 上没有问题。但去别人的项目里合作，不是只要愿意贡献就可以随意行事。看过早期的邮件、补丁是怎么一来一回的，就能看到一些进门要懂的规矩。

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">行有行规</h4><time class="recording">45:28</time></header>
<div class="slide-copy">
<h5>比起 npm 的“包容”，老社区更慢，也更有秩序</h5>
<ul>
<li><span class="aigc">把工具凑成一套能用的 Linux，要有人逐个下载、编译、安装、试着一起运行。发行版替每个用户做了这份工。</span> <a href="https://sources.debian.org/src/debian-history/14.1/docs/debian-manifesto">《Debian 宣言》</a></li>
<li><span class="aigc">谁有权决定一个包怎么改？平时由负责它的开发者拍板。遇到谈不拢的技术分歧，可以请技术委员会裁决。</span> <a href="https://www.debian.org/devel/constitution">Debian 宪法</a></li>
</ul>
<figure class="art" id="p13-art" title="Debian 软件包的几条去路"><img alt="开发者上传可工作的包至 unstable，在满足条件后迁移至 testing，随发行进入 stable。另一条箭头单独通往 experimental。" height="720" src="assets/slides/p13.webp" width="663"/></figure>
</div>
<details><summary>附录 · 讲义原文｜谁来保证这些版本装在一起也能用？</summary>
<p>假设你接手了一个 Debian 包。你改好一处 bug，本机也跑通了，能不能立刻交给所有用户？一个发行版替用户承担的是“这些版本装在一起也能用”。更新通常先进入 unstable，满足迁移条件后进入 testing，随发行版成为 stable 的一部分。平时由维护者决定包怎么改，遇到难以解决的技术分歧，还有技术委员会。慢一点，换来的是每个用户不用亲自把整套系统集成一遍。<a href="https://www.debian.org/devel/constitution">Debian 宪法</a></p>
</details>
</section>

前端社区的包容有代价。老牌项目的开发者会嫌有些新人不讲架构、不熟悉语言，连工程规范也不守。可恰恰是这份包容让那么多人走了进来。另一头，Debian 的流程慢一些，能活这么久也有原因。

他沿着图的左边往下走。开发者上传的包先到 unstable，有自动化的检查和迁移条件。假如一装上整套系统就出大问题，就不该接着往下走。到了 testing，还有人愿意先用、把问题反馈回来，维护者再改；最后才随一版系统走到 stable。右边的 experimental 是一条可选支路，并非每个包的第一站。把整套软件交到很多人手上，不能只问改包的人自己能不能跑。

### 47:42–50:01　手机里为什么要有一长串开源软件声明？

拿到一个库，目录里常会看到 `LICENSE.md`。既然代码都给了，为什么还要看它？老师把前面讲的 GPL 和项目中常见的 MIT 放在一起看。谈到自己课上的 MIT 时，他说的是代码，不能据此推断讲义、图片、录像也都按 MIT 提供。

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">今天的开源软件约定</h4><time class="recording">47:51</time></header>
<div class="slide-copy">
<h5>拿一个库来用，下游要知道什么？</h5>
<ul>
<li><span class="aigc">能随产品一起分发吗？需要保留哪些声明？</span> <code>LICENSE.md</code>，例如 <a href="https://opensource.org/license/mit">MIT 许可证原文</a></li>
<li><span class="aigc">旧调用还能用吗？作者用主版本号的变化标明不兼容的公共 API 改动。</span> <a href="https://semver.org/lang/zh-CN/">Semantic Versioning</a></li>
<li><span class="aigc">这次升级需要我改什么？按版本整理用户会遇到的变化。</span> <a href="https://keepachangelog.com/zh-CN/1.1.0/">Keep a Changelog</a></li>
</ul>
<h5>轮到自己贡献，得懂项目的规矩</h5>
<ul>
<li><span class="aigc">提交标题里的 <code>fix:</code>、<code>feat:</code> 让维护者和工具都能读出作者的意图。</span> <a href="https://www.conventionalcommits.org/en/v1.0.0/">Conventional Commits</a></li>
<li>各个项目还有自己的规范，从 bug tracking 到 sign-off。这些约定逐渐形成了各自的<strong>生态系统</strong>。</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜下游问什么，贡献者又要写什么？</summary>
<p>对于单个库，下游也有一串朴素的问题。能随我的产品一起分发吗，要保留什么声明？看许可证。升级会弄坏我的调用吗？采用语义化版本的项目，用主版本号的变化提醒用户公共接口有不兼容改动。具体要改哪几行？看面向使用者的变更日志。轮到你贡献代码，项目可能要求提交标题用 <code>fix:</code> 或 <code>feat:</code> 说明意图，还有自己的问题跟踪和签署提交（sign-off）约定。读懂这些，才算知道怎样把改动交到下一位手里。<a href="https://opensource.org/license/mit">MIT 许可证</a> · <a href="https://semver.org/lang/zh-CN/">语义化版本</a> · <a href="https://keepachangelog.com/zh-CN/1.1.0/">Keep a Changelog</a> · <a href="https://www.conventionalcommits.org/en/v1.0.0/">Conventional Commits</a></p>
</details>
</section>

他点开 MIT 原文，放大。第一段连着一串动词，往下读，紧跟着一个条件。

<figure class="demo" id="d15" data-time="48:45" title="MIT 原文：长串权利后面跟着条件">
<img src="assets/screen/d15.webp" width="559" height="151" alt="英文先列出使用、复制、修改、合并等权利，下一段要求副本或实质性部分带上两份声明。" />
<samp>The above <strong>copyright notice</strong> and this <strong>permission notice</strong> shall be included in all copies or substantial portions of the Software.</samp>
</figure>

随后切到 Pi，把文字交给模型译成中文。这里的 free 既牵涉钱，也牵涉你能做哪些事。使用、修改、合并、分发，连出售副本都在前面那一串里。老师把下一行的前半句选了出来。

<figure class="demo" id="d16" data-time="49:18" title="把同一条条件交给 Pi 翻译">
<img src="assets/screen/d16.webp" width="679" height="149" alt="会话中的高亮选区是“上述版权声明和本许可声明”。下面另有按原样提供、无担保的说明。" />
<samp><strong>上述版权声明和本许可声明</strong>应包含在本软件的所有副本或实质性部分中。</samp>
</figure>

不是只要说声“感谢开源社区”就行。条款说的是在副本或者实质性部分里保留相应的两份声明；再往下还写着按原样提供、不担保。老师请大家去手机里找找“开源软件清单”，还举了鸿蒙设备作例子。为什么产品都已经交到了消费者手里，还要留下那么多名字和文字？这里就能看到一种原因。

他顺着这个例子比较了两种责任：如果分发的是修改过的、受 GPL 约束的软件，只有一个名字清单并不能替代相应的源码义务。这是比较条款的例子，并没有检查某一款手机的实际交付物，不能据此判断某个厂商违规。

### 50:01–52:16　找语义化版本，怎么先看见了 1.1.0？

**这里有一次剪接。** 原片 50:00 接近结束时，教室钟还在 11:00；下一秒已变成 11:10。中间的课间没有出现在原片里。回到课堂，老师要找的是软件发布版本的约定。

几个会话叠在一起。他念到“1.1.0”，又马上停下来：不对，不是这个。

<figure class="demo" id="d17" data-time="50:18" title="先翻出来的是更新日志规范">
<img src="assets/screen/d17.webp" width="566" height="108" alt="最上面写着如何维护更新日志，括号中是 Keep a Changelog 1.1.0，不是语义化版本规范。" />
<samp>如何维护更新日志（<strong>Keep a Changelog 1.1.0</strong> 精简版）<br />更新日志不该是 git log 的堆砌物。</samp>
</figure>

这份叫 Keep a Changelog。它自己也有版本号，讲的却是**怎样写更新日志**。换到另一份，标题才是语义化版本 2.0.0。老师在三行规则中间拖了一条选区。

<figure class="demo" id="d18" data-time="50:59" title="换到语义化版本，再看被选中的一行">
<img src="assets/screen/d18.webp" width="565" height="208" alt="模型整理的 SemVer 2.0.0 表中，高亮的是向下兼容的新功能，右侧是增加次版本、修订号归零。" />
<samp>语义化版本 <strong>2.0.0</strong>（精简版）<br />向下兼容的新功能（含标记弃用） → <strong>次版本号 Y+1</strong>，并让修订号归零</samp>
</figure>

先说清公开给下游使用的接口是什么，再看改动。保留旧用法，只修一个错误，改最右边一位。旧用法还能用，又增加了能力，改中间一位。要让旧调用不再兼容，就得用大版本提醒下游。他拿 Python 2 到 3、再拿 3.14 和 3.15 帮大家体会大变化、小变化和逐步弃用的差别，也说现实中未必都能做到向下兼容。不是在证明 Python 采用了这套规范。

**校注：** 已标记弃用但仍然能用，和接口已经被删掉，是两件事。图里将“标记弃用”列在中间一行。还要留意 `0.y.z` 的初期开发阶段，并不能照稳定接口的预期去推。

这才又回到刚才找错的那份文档。老师拿更新 Pi 举例，下一次打开可能出现长长一串变化。平时有人认真读吗？他笑说，搞不好现在主要是 Agent 在读。可屏幕上的第一条偏偏这样写：

<figure class="demo" id="d19" data-time="52:00" title="回到更新日志，第一条写给谁？">
<img src="assets/screen/d19.webp" width="566" height="260" alt="模型列出日志的七条原则、六类改动和顶部保留 Unreleased 区块的做法。" />
<samp>日志是写给<strong>人</strong>看的，不是给机器。<br />Added / Changed / Deprecated / Removed / Fixed / Security</samp>
</figure>

每个版本一项，同类改动放到一起，最新的在前面，重要的变化能顺着链接看。顶部还可以留一块 Unreleased。用户关心这一版和上一版之间发生了什么，直接倒出全部提交记录，未必好读。

### 52:16–54:38　能读懂代码，为什么还要学怎么写提交标题？

把自己放到评审人那边。你在一个用英文交流的国际项目里交了个 PR，标题只写了中文的“修复某某问题”，让后面的人怎样分辨要不要看？老师笑着模仿了两种可能的回复：有人说话相当不客气，有人先道谢，再说给我们带来了一点困难，能否改一改。口气虽然不同，都在提醒你顾及接手的人。

接着他翻到 Conventional Commits。开头写 `feat` 或 `fix`，括号里可以补一个影响范围，再用一句话说清改了什么。下面还有哪些选填的东西？翻到例子就看得很清楚。

<figure class="demo" id="d20" data-time="53:45" title="同一屏既有拼写修正，也有并发错误">
<img src="assets/screen/d20.webp" width="569" height="167" alt="Conventional Commits 示例区分 docs 和 fix，后一个例子还写了请求编号、审阅人和关联问题。" />
<samp>docs: correct spelling of CHANGELOG<br /><strong>fix: prevent racing of requests</strong><br />〔节略〕Reviewed-by: Z<br />Refs: #123</samp>
</figure>

同样是一个提交，一条只改日志里的拼写，另一条处理请求返回的先后问题。后者还能追到谁审过、对应哪一条原有问题。这些不是随手加几个英文单词装点门面，而是给后来查这段历史的人留路。

项目自己的流程还会问：问题报到 issue 还是另一个缺陷跟踪系统？要谁审？有怎样的签署流程？Linux 至今有沿袭邮件列表的做法；有些小项目，维护者觉得合适，点一下就能合进来。**校注：** 在 Linux 的流程中，`Signed-off-by` 是对贡献来路和提交权利的声明，也能反映补丁的传递路线；它不等于 `Reviewed-by`，不能把有签署当作已经过了技术评审。

### 54:38–56:16　让 Pi 装一个没装过的包，它会怎样证明装好了？

装 Python 包的时候，终端里常闪过 wheel，文件后缀是 `.whl`。有谁停下来想过它是什么？老师把“轮子”跟别重复造轮子的说法连在一起，提议下次别急着让 Agent 把输出藏起来，反过来叫它开更详细的日志，边做边解释。

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">Python 的包怎样从 PyPI 装到本机？</h4><time class="recording">54:45</time></header>
<div class="slide-copy">
<h5>装同一版本的库，为什么同学装好了，我的电脑还在找 C 编译器？</h5>
<ul>
<li><span class="aigc">带原生扩展的 wheel 要匹配解释器、二进制接口和平台。如果只找到源码包，pip 就得在本机构建 wheel。<a href="https://packaging.python.org/en/latest/flow/#the-built-distributions-wheels">Python 打包指南</a></span></li>
</ul>
<figure class="art" id="p15-art" title="有合适的 wheel 和只有源码时，两条路怎样会合"><img alt="作者按 pyproject.toml 构建并上传 sdist 和 wheel。安装时可以下载匹配的 wheel，或者由源码包构建 wheel，再装入当前环境。" height="400" src="assets/slides/p15.webp" width="1260"/></figure>
</div>
</section>

切到终端，老师一边说一边打字。最终送出去的要求在这一行：

<figure class="demo" id="d21" data-time="55:43" title="给 Pi 的安装要求没有点名 pandas">
<img src="assets/screen/d21.webp" width="612" height="51" alt="输入栏要求找一个本机没有的知名包，开详细日志，解释解析和安装。" />
<samp>能不能用 pip 装一个我现在没有的，比较知名的包，然后 <strong>verbose log</strong>，把解析、安装的全过程解释给我</samp>
</figure>

Pi 先查本机的解释器、pip 和装过的东西。屏幕上是 Python 3.13.5、pip 25.1.1。它选的是 pandas。老师一看，怎么挑了这么大一个包！再等一等，连 NumPy 也一道来了。工具用的是临时目录中 `piptour` 这套虚拟环境，没有把这次安装直接落到系统 Python 里。

<figure class="demo" id="d22" data-time="56:03" title="pip 命令已经退出，安装日志在文件里">
<img src="assets/screen/d22.webp" width="728" height="122" alt="终端在临时目录中运行 piptour 环境的 pip。显示退出码 0，日志共 31 行，工具用时 10.2 秒。" />
<samp>./piptour/bin/pip install -v <strong>pandas</strong>〔节略〕<br /><strong>exit=0</strong><br />31 /tmp/pip_pandas.log<br />Took 10.2s</samp>
</figure>

第一份回执只表明安装命令返回了 0，详细日志被存进文件。随后还有一次针对较小的包 `six` 的更详细记录。不要把这两个包的日志混成一次安装。

<figure class="demo" id="d23" data-time="56:07" title="打开 NumPy 的 WHEEL 元数据">
<img src="assets/screen/d23.webp" width="361" height="95" alt="结果写有 Root-Is-Purelib: false，下面是两个 cp313、x86_64 的 manylinux 标签。" />
<samp>Root-Is-Purelib: <strong>false</strong><br />Tag: cp313-cp313-manylinux_2_27_x86_64<br />Tag: cp313-cp313-manylinux_2_28_x86_64</samp>
</figure>

翻到 NumPy 的安装元数据，这里写的不是“适合所有 Python”。标签里既有 `cp313`，也有平台和机器架构。再看工具紧跟着做了什么。

<figure class="demo" id="d24" data-time="56:13" title="真正跑一遍：一列求和，另一列先平方">
<img src="assets/screen/d24.webp" width="678" height="193" alt="命令导入 pandas 和 numpy，为 1、2、3 这列数据增加平方列。终端实际返回 x 为 6、y 为 14。" />
<samp>pd.DataFrame({'x':[1,2,3]}).assign(y=lambda d: d.x**2).sum().to_dict()<br /><strong>{'x': 6, 'y': 14}</strong></samp>
</figure>

**这次多了一份可以自己复算的结果。** 输入列是 1、2、3，新列是 1、4、9。前一列加起来是 6，后一列是 14。工具不只说了安装成功，还在这个环境里导入了包，实际做了一次表格运算。它没有在另一台机器上测试，也没有演示一次从源码编译失败。

### 56:16–57:32　pip 怎样从许多候选里挑出这几份文件？

现在屏幕从命令结果换成了模型的分步讲解。它先拿 `six` 的详细日志说事。到索引找候选，能看到同一个项目的不同版本、源码归档和 wheel。看到一条链接，跟最后决定装这份文件，中间还有筛选。

老师跟着读到 PEP 503、Simple 页面和文件名里的标签。模型用“静态 HTML 页面”帮助理解索引，又展示了有些候选要求另一个 Python 版本。解释器版本、二进制接口、平台得匹配，还可以按要求核验文件。**校注：** 这是从安装器看到的索引接口讲起。今天 Simple 接口既有 HTML 表示也有 JSON 表示，不能从一页链接推断 PyPI 后台没有数据库。

<figure class="demo" id="d25" data-time="57:00" title="从括号里的路径找出是谁要的依赖">
<img src="assets/screen/d25.webp" width="577" height="143" alt="模型整理的安装日志把 numpy、python-dateutil 的要求追到 pandas，又把 tzdata 的要求追到 python-dateutil。" />
<samp>Collecting numpy&gt;=2.0.2 (from pandas)<br />Collecting python-dateutil&gt;=2.9.0 (from pandas)<br />Collecting tzdata (from <strong>python-dateutil&gt;=2.9.0-&gt;pandas</strong>)</samp>
</figure>

换回 pandas，重点看括号里的 `from`。用户并没有逐个指定后面这些名字，却有包会把另外的包带进来。约束相遇还可能要换一个候选重试。这一段里，带依赖的是 pandas 的例子，前面拿来细看索引的则是 `six`。

老师最想提醒新手的是反过来的问题：**漏写了一项依赖，自己怎么会不知道？** 用了很久的电脑上，可能几个月前为别的项目装过。又没有隔离环境，新项目直接就能用，只有拿到别人机器上才暴露。知道项目该在哪里声明依赖，知道还要换个干净环境试一下，也是把软件给别人用时应有的认真。

他很快往下滚过元数据、缓存、写入环境的文件和安装记录，把最后这一步很形象地叫作把文件放到该去的地方。更多小节就留给同学自己看了。

### 57:32–58:20　换成 JavaScript，包落在什么地方？

翻回课件，老师只作了一个很短的比较。Python 的包要落在选定的环境里；JavaScript 项目的普通本地安装，通常在项目里就能看到一个 `node_modules` 目录。两边都得说清项目依赖什么，安装物放在哪儿却有各自的习惯。

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">JavaScript 项目为什么能同时装两个版本的包？</h4><time class="recording">57:45</time></header>
<div class="slide-copy">
<h5>应用要 codec 1.x，插件先用上了 2.x</h5>
<ul>
<li><span class="aigc">普通依赖可以各装一份。插件从自己的目录找到 2.x，应用继续用 1.x。<code>package-lock.json</code> 记下这棵树的实际版本和位置。<a href="https://docs.npmjs.com/cli/v11/configuring-npm/folders/#cycles-conflicts-and-folder-parsimony">npm 目录规则</a> · <a href="https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json/">锁文件</a></span></li>
</ul>
<figure class="art" id="p16-art" title="应用和插件在不同目录中取 codec"><img alt="应用直接使用自己的 node_modules 里的 codec 1.x；插件从它自己的 node_modules 里取 codec 2.x。" height="400" src="assets/slides/p16.webp" width="1260"/></figure>
</div>
<details><summary>附录 · 讲义原文｜Python、JavaScript 和课堂没展开的 Rust 类型边界</summary>
<p>换一种语言，“装个包”也换了一套默契。Python 作者可以把源码包和预构建的 wheel 发布到 PyPI。明明装的是同一版本，同学的 pip 找到了匹配平台的 wheel，你的机器却缺少适合的二进制包，只好从源码构建，于是开始找 C 编译器。在 JavaScript 项目里，应用依赖 codec 1.x，插件依赖 2.x，npm 可以把两个版本装在不同目录，让它们各取所需，并把实际依赖树记进锁文件。到了 Rust，作者把名为 crate 的包发布到 crates.io，应用在 Cargo.toml 声明依赖，Cargo.lock 记录解析出的版本。Cargo 可以把两个不兼容版本都编进程序，但如果插件把 2.x 定义的类型传给只认识 1.x 类型的函数，名字拼得一样，编译器也会拒绝。包管理器解决了“拿哪份代码”，接口能否接起来仍然是工程问题。</p>
</details>
</section>

他提醒大家别把 `node_modules` 整个交给 Git，随即说锁文件不展开讲了。58:09 后，下一页几次滑入又退回。图里 **codec 的两个版本**是这页给的例子，不是他又跑了一次安装。讲义还补了 Rust：即使两份代码都拿到了，要在接口上传递的东西也未必能互认。

## 一条被合入的改动，值多少？

### 58:20–1:00:12　开源贡献什么时候不再是好指标？

整套机制运转起来，外人就多了一种认识程序员的办法。项目公开，别人能看见你发现了什么、怎样跟人合作、交付了什么。一度，开源贡献几乎成了判断个人实力的“金标准”。老师翻到 Goodhart's Law。

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">Goodhart's Law</h4><time class="recording">58:40</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件节选：</strong>只取异常现象、贡献与复核，省去技术分析细节和外链。</p>
<blockquote>
<p>When a measure becomes a target, it ceases to be a good measure.</p>
</blockquote>
<h5>开源贡献一直是个人实力的“金标准”</h5>
<ul>
<li><span class="aigc">这句广为流传的表述出自一篇讨论英国大学考核的文章。<a href="https://www.cambridge.org/core/journals/european-review/article/improving-ratings-audit-in-the-british-university-system/FC2EE640C0C44E3DB87C29FB666E9AAB">Marilyn Strathern，1997</a></span></li>
<li><span class="aigc">一旦“有 PR 被合入”本身值得奖励，</span>也就有了各式各样的 reward hacker。审论文时也经常遇到硬交 patch 的作者。</li>
<li><span class="aigc">一个 eBPF 补丁始于一行怪日志，里面的两个 <code>/</code> 居然不相等。〔节略〕修好后又去检查其他函数有没有同类问题。</span> </li>
</ul>
</div>
<details><summary>附录 · 讲义节选｜什么样的协作能讲出一个过程？</summary>
<p>为什么开源贡献曾是衡量个人实力的“金标准”？因为一次真正的协作留下了外人也能看的证据。一个 eBPF 贡献者从一条怪日志追起：两个看起来都是 <code>/</code> 的值，怎么会不相等？〔节略〕修完还回头检查其他函数有没有同类问题。如果在面试里问他“你是怎么发现的”，光是讲清这段经历，就比报一个 PR 数有意思。</p>
</details>
</section>

当一个度量本身成了追求的目标，它就不再是一个好度量。老师先举两个大家熟悉的数：项目有多少颗星，简历上有多少条被合并的 PR。只要这两个数能带来足够的好处，就会有人专门把数做上去。他把这种现象叫作 reward hacking：得到了原来想奖励给好贡献的分数，却未必交出好贡献。

他还讲了自己审软件工程论文时遇到的变化。一个办法说能找到有价值的错误，怎么知道它真的有用？以前，维护者看了报告，愿意把问题修掉，是一份很有说服力的外部证据。他自己给曾经受益的项目报告问题、交过改动，后来在发布说明里看到问题真的解决，心里很高兴。

可一旦论文的目标变成“得有点东西交到开源社区去”，就可能把先后关系倒过来。不是使用中遇到了问题，要去解决；而是为了证明自己有用，得去找个地方交东西。

### 1:00:12–1:03:17　主线有一份修补，下游就该接收吗？

老师把审稿时看到的一类工作，换成树莓派的例子来讲。假如设备厂商在 Linux 内核上做了一批定制，慢慢地，它的分支和主线走远了。主线上不断有人修错误、做安全改进，其中一部分，设备上也需要。把新修补带回已经分开的老分支，叫作 backport。

这是个真问题。两个分支的行为已经不完全一样，主线的修改不见得直接就能用。可也正因为不同，第一件事应该问：**那个问题在目标分支上存在吗？**

他举了个故意很夸张的反例。主线上有一个为超级计算场景做的修改，树莓派这边根本没有相应的使用情形。你把它搬过来，发一个请求，然后在论文里说“我们已经提交，问题还开着，作者尚未回复”。这能证明造福了树莓派用户吗？他在审稿时会去看与代码有关的材料，也会把这种质疑告诉作者。这里是类比，不是给某篇具名论文下结论。

**课堂节选：一个由实际使用引出的相反例子。** 1:02:12 左右，他点进学生写的分析，滚动了一小段又退回来。他们在真实系统里用 eBPF 做监测时，碰到程序行为不符合预期。课件举的是两个看起来一样的 `/` 得到异常比较结果；老师口头用了“错误优化”来概括。这里不展开内核问题的技术细节。

按老师的叙述，他们先是使用者，然后带着真问题去调查，借助 Agent 修改，和开发者沟通，自己也认真审阅，愿意为改动负责。老师说修正已经并入主线。**投屏打开的是分析文章，不是主线的合并记录。** 这次使用究竟发生在哪个产品上？到后面机房监控的画面出现时，他才把两段话接起来。

### 1:03:17–1:04:24　改过一个拼写错误，可以怎样介绍自己？

开源社区有个很好的传统：只要你做了贡献，哪怕很小，也会承认是你的。可从“做过贡献”到“负责这个项目”，中间隔着多远？

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">简历上的 Maintainer</h4><time class="recording">1:03:20</time></header>
<div class="slide-copy">
<p class="class-note">右栏是评论者的看法。这里关心如何核实维护工作，不据截图认定个人经历。</p>
<h5>如果是你来面试，会追问什么？</h5>
<ul>
<li><span class="aigc">“挑一个你维护过的版本。发布前大家争论过哪项改动？你当时怎么决定？”</span></li>
</ul>
<figure class="art" id="p18-art" title="一份履历与对它的公开评论"><img alt="画面左右并排：一边是含 Committer、Maintainer 等描述的履历片段，另一边是他人对履历和项目经历的评论。评论不等同于独立核查结果。" height="1060" src="assets/slides/p18.webp" width="1080"/></figure>
</div>
</section>

1:03:30 左右，老师把图放大。左边是一段履历，右边是另一位作者对履历写法的评论。他用这里的头衔引出问题，没有带全班核完某个人的提交史。

他接着把例子压到最小：假如只改过 README 的一个拼写错误，这一条改动确实是你的。现在工具找错别字尤其快。可把这一条事实包装成自己是项目的核心贡献者，显然不对。量大、位置偏僻、别人一时不容易核实，都不会改变实际承担过的责任。

### 1:04:24–1:06:22　辅导者说成功了，维护者看到了什么？

老师把下一张长图也放大，先读到有人问“老师接下来怎么处理呢”，再往下滚，看到下午 PR 已经合入的致谢。这是**截图里的对话**，不是教室里学生在提问。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">当“合入一个 PR”成了辅导项目</h4><time class="recording">1:04:25</time></header>
<div class="slide-copy">
<h5>从 vLLM 维护者这一侧看</h5>
<ul>
<li><span class="aigc">截图里的维护者说，这个 PR 要解决的问题并不存在。为了弄清这一点，社区已经花了多少人的时间？</span></li>
</ul>
<figure class="art" id="p19-art" title="维护者的文章里，申请人和评审人的两种视角"><img alt="原图上方为游凯超文章标题，中间是关于 PR 合入的聊天与发帖截图，下方质疑问题本身是否存在并指出社区付出的成本。" height="1509" src="assets/slides/p19.webp" width="921"/></figure>
</div>
<details><summary>附录 · 讲义原文｜维护者付出的时间，记在谁的账上？</summary>
<p>可一旦把“合入过 PR”写成目标，人就会学会优化这个数字。这就是古德哈特定律说的现象。审论文时会碰到为证明成果有用而硬交补丁的作者，甚至有把“合入一个 PR”做成辅导项目的。在课上的 vLLM 例子里，维护者花时间看完，发现对方要解决的问题压根不存在。提交者在简历上多写一行，审查成本却由整个社区承担。遇到简历上的 Maintainer（维护者），不妨问一个具体问题：“挑一个你发布过的版本，当时大家对哪项改动有分歧，你怎么决定的？”</p>
</details>
</section>

把图往下看到发文者的说明，评价整个反了过来。游凯超说，此次提交试图解决的事情并不存在，还让许多维护者不得不花时间处理。提交者得到可写在简历上的一行，维护者接下来却要想，是否连贡献者的来历也得先核一遍。这是图中发文者的陈述，课堂没有逐项裁定争议。

要是改坏了每天都有人跑的主路径，很容易有人立刻反馈。换成很少有人碰的边角，交一份没什么意义的修补，可能一时谁也不留意。老师由此转到自己招人的办法：不从头衔往下猜，直接挑一件事聊细节。

**如果恰好问到了面试官也不知道的地方呢？** 那就向候选人请教。知道基本原理的人，即使没有做过这件具体的事，也可以追问到自己听明白；遇到自己清楚的细节，又能核实对方说得对不对。反过来，如果面试官自己只能问很宽泛的问题，听到的回答都很漂亮，就很难区分谁真正承担过工作。招聘者也得有足够的技术判断力。

1:06:13 后，古德哈特定律、简历和辅导几页来回切换。接下来谈的已不只是浪费时间了。

### 1:06:22–1:08:44　当维护者能签发版本，下游把什么交给了他？

**课堂节选：以下只整理 XZ 事件的经过、影响和防御教训。** 老师把它和上一件事接在一起，是因为两件事都消耗一种公共资源：别人愿意相信新来的人。后果却不能相提并论。

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">另一种真正的“hack”</h4><time class="recording">1:06:29</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件节选：</strong>保留公开时间线与检查边界。省去技术过程、部分测试记录和外链；姓名指公开使用的署名。</p>
<h5>从一份编辑器配置，到签发 XZ 的人</h5>
<ul>
<li><span class="aigc">2021 年 10 月，Jia Tan 向 XZ 提交了一份补丁，让编辑器自动遵守项目的缩进习惯。</span></li>
<li><span class="aigc">2022 年 6 月，有人催 Lasse Collin 交接维护工作。他回信说，Jia 已经在邮件列表之外帮了许多忙，实际上已是共同维护者。</span></li>
<li><span class="aigc">2024 年，Jia 制作并签发了 XZ Utils 5.6.0 和 5.6.1 的源码发布包。部分发行版用它们构建出的 liblzma 压缩库带上了后门。</span></li>
</ul>
<h5>“无法编译”的到底是哪段代码？</h5>
<ul>
<li><span class="aigc">OSS-Fuzz 在 2023 年为解决工具链兼容问题调整了测试配置。〔节略〕</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜仓库里的代码和发出去的包是一件东西吗？</summary>
<p>维护权还意味着用户把安全托付给你。Jia Tan 起初给 XZ 压缩工具提交的小补丁，只是让编辑器遵循项目的缩进习惯。随着长期参与，他逐渐分担维护工作。2024 年，由他签发的两个源码发布包 5.6.0 和 5.6.1 混入了后门。代码仓库里的版本经过自动化测试，并不能保证用户拿到的发布包与它一致。影响还沿依赖关系传递：在部分 Linux 系统上，连 SSH 服务都会间接加载受影响的压缩库。</p>
</details>
</section>

他点开过早期的补丁邮件。只看那一次贡献，事情普通得很：让编辑器按项目的缩进习惯处理文件。随后是长期参与、分担维护工作，最后到了可以签发版本的位置。Jia Tan 是公开活动使用的名字，老师也说不知道背后究竟是谁。他随后想象了几种可能的经过，课堂并未证实，不能把猜想写成已经查清的事实。

关键是权力已经变了。审阅一个小改动时，下游还可以问这一行对不对；把一个版本交给大家安装时，许多用户和发行版是在相信维护者交出来的整份东西。2024 年，两个受影响的源码发布包把风险带到了用它们构建出的部分系统。

**这里课上说法与官网课件有区别。** 老师口头把测试中的编译问题和蓄意行为连在一起。官网课件区分了不同年份、不同对象的记录，其中 2023 年的一项标明与工具链兼容有关，不能仅凭那项记录认定动机。没有通过一项检查、没有执行到一项检查、检查的并非用户手里的那件东西，三者也不能混为一谈。相关技术过程与外链从略。

### 1:08:44–1:10:36　一次本来就会失败的登录，为什么值得追下去？

系统没有突然大面积瘫痪。线索反而是一个几乎每天都可能被人忽略的小变化：同一台机器上，连一次被拒绝的登录都比以前慢了。

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">一次 SSH 登录为什么慢了半秒？</h4><time class="recording">1:08:54</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件节选：</strong>保留异常、影响、依赖图和回退，省去事件外链。</p>
<h5>2024 年 3 月 29 日，Andres Freund 公布调查结果</h5>
<ul>
<li><span class="aigc">在 Debian sid 上，连本机一次被拒绝的 SSH 登录都多花了约半秒。Freund 顺着异常的 CPU 开销和 Valgrind 报错，追到了 SSH 服务间接加载的压缩库。在受影响的系统上，攻击者可能借此获得未授权的远程访问。</span></li>
<li><span class="aigc">污染包已进入 Debian testing 和 unstable。Debian 在它们进入 stable 前，把代码回退到了 5.4.5。</span></li>
</ul>
<figure class="art" id="p21-art" title="同一环境的耗时变化和间接依赖"><img alt="Debian sid 上示例耗时从 0.299 秒变成 0.807 秒；右侧画出远程登录服务经系统服务组件间接依赖压缩库。" height="400" src="assets/slides/p21.webp" width="1240"/></figure>
</div>
<details><summary>附录 · 讲义节选｜为什么慢一点的流程在这里有用？</summary>
<p>事情露馅的线索很小。Andres Freund 在本机测试时注意到，连一次被拒绝的 SSH 登录都平白慢了约半秒。他顺着异常的 CPU 开销和内存检查工具的报错查下去，才追到压缩库。受污染版本已经进了 Debian 的测试和开发分支，好在还没进稳定版。前面看起来让软件发得慢的那道关，在这里实实在在给用户留出了时间。〔节略：事件外链〕</p>
</details>
</section>

看左边这两根条。0.807 秒减去 0.299 秒，多了 **0.508 秒**。这是那次环境里的对照，不是诊断所有机器的一条阈值。看右边，登录服务为什么会受到压缩库的影响？中间还隔着系统服务的依赖。一个程序自己没写“要用压缩”，并不说明运行时跟它没有关系。

老师先感叹，社区里要有人熟悉自己用的系统，愿意把它维护好。1:09:30 左右，他短暂退回上一页，又回到这张图，解释为什么这半秒有用。调查者不接受一笔莫名其妙的性能开销，去做性能剖析，才把一件表面上不相干的事追了出来。慢本身不是定案的证据，**愿意查明为什么慢**才带来了后面的发现。

受影响的包已经到了 Debian testing 和 unstable，但在进入 stable 前回退了。再回想刚才那条显得很慢的发行路径，这次就给人留出了处理的时间。他没有断言 Agent 一定会把安全形势变好，或一定变坏。离开这组幻灯片、回到文字稿时，他仍然强调“行有行规”：尽可以学习、请教，但得尊重那些愿意承担日常维护的人。

## 有了共同的基础，谁把它变成产品？

### 1:10:36–1:13:59　源码大家都有，企业还愿意付钱买什么？

除了以此为爱好的个人、做研究之余参加项目的学生，社区里还有些靠它做大生意的公司。为什么云厂商和硬件厂商也愿意往 Linux 投入？

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">From Prototype to Product</h4><time class="recording">1:10:50</time></header>
<div class="slide-copy">
<h5>社区里不仅有爱好者，还有大玩家</h5>
<ul>
<li>云和硬件厂商为什么贡献 Linux？<ul>
<li><span class="aigc">企业向 Red Hat 买<a href="https://www.redhat.com/en/about/subscription-model-faq">订阅</a>，让生产系统长期有安全补丁，出了故障有人帮忙排查。</span></li>
<li><span class="aigc">硬件厂商给自家服务器适配 openEuler，客户采购新机器时就能沿用熟悉的系统。</span></li>
</ul>
</li>
<li>开源上可以做上游平台<ul>
<li><span class="aigc">手机厂商基于 AOSP 做系统。用户在 Google Play 买应用时，Google 从交易中收取服务费。</span></li>
<li><span class="aigc">开发者用 DeepSeek Harness 做 Agent。接入 DeepSeek API 后，模型推理按输入和输出的 <a href="https://api-docs.deepseek.com/quick_start/pricing/">token 数</a>计费。</span></li>
</ul>
</li>
<li>云原生干脆卖服务<ul>
<li><span class="aigc">企业把 Kubernetes 控制面交给 AWS 运维。<a href="https://aws.amazon.com/eks/pricing/">Amazon EKS</a> 按集群运行小时收费，工作节点和存储另计。</span></li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜客户愿意为什么付钱？</summary>
<p>社区里还有企业。源码人人可得，为什么企业愿意给 Linux 投人？Red Hat 的客户愿意为长期更新、安全补丁和故障支持买订阅。硬件厂商给 openEuler 适配自家服务器，客户采购机器时就少一个顾虑。还有人做上游平台：手机厂商可以在 Android 开源项目 AOSP 上做系统，应用商店则可以靠交易服务获得收入。DeepSeek Harness 也可以拿来做 Agent，实际调用商业模型 API 时，推理本身是付费服务。Kubernetes 的源码同样可以自己拿去运行，云厂商卖的则是“这套集群的控制面有人替你运维”。这些生意能成立，因为客户真正需要的还有一台好用的机器、一次可靠的推理、一个半夜出了故障有人管的系统。</p>
</details>
</section>

老师先讲切蛋糕。切十份就是十份，不能靠再切几刀变出更多的蛋糕。计算资源却有一条可以利用的性质：十个客户未必会同时把各自买下的峰值用满。靠虚拟化和调度，云厂商有机会把本来按峰值只能卖给十家的能力卖给二十家。数字是他的示意；要是大家同时用满，机器并不会因此多出一倍算力。系统效率提高一点，大规模经营的厂商就能受益，也就有动力改进共同使用的系统。

换一个客户。机房有几万台机器，你有一个很懂内核的工程师团队。客户不一定想再雇一支同等规模的队伍，他关心性能、安全更新、出了问题有没有人负责。即便软件公开，仍然可以花钱把这份工作委托出去。老师拿 Red Hat 和 openEuler 周边的生态来说明，课件又把订阅支持和硬件适配分开举了例子。

再看 Android。下面是 Linux，上面还有硬件抽象、系统和应用。手机厂商可以在公共基础上做自己的产品。老师提到平台方一面想控制碎片化，一面又能从更多用户、应用商店、交易和流量中获益。**分层描述的是技术结构；具体组件能否闭源仍取决于授权，不能由一张分层图决定。**

最后他一口气列了两种说法：按功能提供服务，按 token 提供服务。一家公司可以参与开源的基础设施，同时卖模型推理。幻灯片里托管 Kubernetes 控制面的例子，也是把长期操作和维护这份工作拿出来收费。

### 1:13:59–1:15:59　“泡面盖子”亮起来，能看到什么？

老师把一台很久没怎么用的 Kindle 带到了教室。不是只放张照片讲讲，左边的教室机位里，能看到他在讲台后低头操作手里的设备。

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">泡面盖子复活了</h4><time class="recording">1:14:05</time></header>
<div class="slide-copy">
<p class="class-note"><strong>课件节选：</strong>保留产品任务、用时和设备照片，省去操作指令和文档外链。</p>
<h5>然后我得到了 Lab126 Zelda 的逆向产品设计文档</h5>
<ul>
<li>〔节略〕然后从产品设计的角度生成文档，十几分钟跑完</li>
</ul>
<figure class="art" id="p23-art" title="电子墨水屏上的终端和软键盘"><img alt="Kindle 上方显示 fastfetch 的 Alpine Linux、Bash 等信息，下面是一整块屏上键盘。这是课件照片。" height="1080" src="assets/slides/p23.webp" width="1179"/></figure>
</div>
<details><summary>附录 · 讲义节选｜从实现反推的文档怎样核对？</summary>
<p>回到身边。那台吃灰吃到被叫作“泡面盖子”的 Kindle，电子墨水屏上如今跑起了终端和软键盘。课堂上给 Agent 的任务也很有意思：〔节略〕从产品设计者的角度整理一份文档。十几分钟后，就得到了一份对 Lab126 Zelda 的逆向设计说明。它是从实现反推出来的理解，还要拿设备的实际行为核对。过去得先找到愿意啃一台旧设备的人，如今一个人的好奇心也足以让这项工作开个头。</p>
</details>
</section>

他等了一会儿，报告已经唤醒，进了终端。电子墨水屏的显示一度不理想，他说自己做了几件小工具，现在用 `refresh` 让屏幕整个重刷一次。接着他说显示正常了，这是 Alpine 环境里的 Bash，又提到 `fastfetch`。过了一会儿，他把设备举了起来。

<figure class="demo" id="d26" data-time="1:15:04" title="举起来的是实机，不是投影遥控器">
<img src="assets/screen/d26.webp" width="158" height="133" alt="老师举起手中的电子书阅读器给教室看；这个机位能看见屏幕亮面，看不清终端里的字。" />
</figure>

这里有两种画面，不能互相替代。**实机字太小，读不出来。** 上面那张课件原图却可以放大，能看到 Alpine Linux、Bash、终端信息和下半屏的软键盘。老师说手里看到的就和照片一样；投影并没有实时逐字同步他刚才的输入。

换个角度看，在这台机器原先的产品里还有 Kindle Store。下面用 Linux，上面的阅读应用和商店却可以是厂商经营的业务。老师又做了一个尝试：能否从手头已有的实现出发，让 Agent 整理出一份产品设计，回答“如果要设计一个阅读器，该考虑哪些事”？他说这一轮用了十几分钟。**此处节选，只讨论产品设计与核验，不展开设备处理过程。**

### 1:15:59–1:17:11　读一份二十九页的报告，先看目录还是先看文件清单？

他打开一份 PDF，页码区显示共 29 页。开头没急着罗列系统里有什么，而是写人们怎样拿起阅读器。

<figure class="demo" id="d27" data-time="1:16:04" title="从通电到落笔：文档从使用情境写起">
<img src="assets/screen/d27.webp" width="479" height="232" alt="模型生成的报告从通勤、没有网络和随手批注讲起，并写明分析所用的系统版本。" />
<samp>从通电到落笔：一台 Kindle 阅读器的完整产品设计<br />这份产品设计报告以 <strong>Kindle 5.16.2.1.1</strong> 系统为蓝本〔节略〕</samp>
</figure>

老师说明，自己这台设备已经换了系统，眼前是对原来那个系统做的分析。**版本号按报告首页抄录，不是现在这台机器现场查询出来的版本。** 阅读刻意从使用情境入手，往下才牵出供电、唤醒、屏幕和应用如何配合。

这份报告用来作开头的是在昏暗的列车里掀开保护套、没网络的新机开箱、在页边划线三件事。老师向下滚过整机架构、点亮屏幕、转动设备时的方向变化，停到第一次开机的引导。

<figure class="demo" id="d28" data-time="1:16:45" title="开箱时，不能默认每个人都能看见下一步">
<img src="assets/screen/d28.webp" width="473" height="113" alt="第三章列出途中开箱、没有网络、视障读者和家庭共用等情境。" />
<samp>第三章　接住第一次开机的人：开箱引导与无视觉起步<br />〔节略〕开箱引导（OOBE）的使命不是急着把用户塞进账号体系〔节略〕</samp>
</figure>

比如默认每个开机的人都能看见“下一步”，视障读者怎么办？默认每个人开箱就能上网，又会把谁拦在外面？这是报告举出的产品情形。老师继续快速往后翻，展示正文条目后还有编号和一长串对应材料。能从一个描述回查依据，比只有一段顺畅的总结更有用。但这仍是模型从实现反推的报告，不是原厂设计书，也不是已经按上面每条在设备上验过的记录。

### 1:17:11–1:19:16　只说“给我一个彩屏阅读器”，会缺掉什么？

回到幻灯片，老师说，开源积累到今天，给做产品的人准备了一块很特别的土壤。假设现在轮到你设计自己的阅读器。

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">产品的未来</h4><time class="recording">1:17:30</time></header>
<div class="slide-copy">
<h5>“Anyone can build anything”</h5>
<ul>
<li>而且，“产品级”绝对不是幻想。</li>
<li>Intent → Spec → Impl，每一步都还有落差。<ul>
<li>“知道 TA 会产出什么”的能力 😂</li>
<li>对齐 intent 的<strong>速度</strong>，成了个人能力的体现。</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样用一次试打发现误解？</summary>
<p>产品级并非幻想，但意图（intent）、写下来的规格（spec）和最终实现（impl）之间的落差依然在。给打砖块游戏加一句“碰边反弹”，你能预料 Agent 会做出哪种手感吗？能设计一次试打，最快发现它理解错了哪一点吗？当生成一个新版本越来越便宜，对齐意图的速度就成了个人能力的一部分。</p>
</details>
</section>

第一种说法极短：给我做个电子书阅读器，要彩屏的。模型当然会往下做，可从意图到规格，再从规格到实现，没说清的地方会由谁决定？老师判断，这么做很容易一路偏下去，最后得到的是模型想到的东西。

另一种起点就是刚才的报告。手边已经有别人做过的产品，几十页材料还能继续细化成一条条可检查的体验。老师设想，把这些条目分别交给子任务，问自己做的东西有没有达到同样甚至更好的体验。**这是他提出的验收设想；课堂没有让一批 Agent 实际跑完比较。**

前人的工作让“一个人也能做到产品级”有了可能。但前提是自己还把握得住它。别人和你拿到同样的工具，谁先发现成品和心里要的东西差在哪儿，谁更快把下一轮带回正确方向？他把对齐意图的速度看成个人能力的一部分。

### 1:19:16–1:20:33　网页里随便选辆车，真能开起来吗？

老师切到下一页。先别忙着看中间的大图，他点的是上面第一条链接。投影先分成几个窄窗，新页面一度空白，接着出现加载界面。约 1:19:31 到 1:19:41，主要是在等程序载入，几乎没有讲解。进入车库，屏幕上有游客状态、选车栏和 Drive 按钮。

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">创造，从未如此简单</h4><time class="recording">1:19:19</time></header>
<div class="slide-copy">
<ul>
<li>Teleoperator v.s. Need for Speed: Most Wanted（2005），原作开发成本估计为 <strong>1,000 万美元</strong>。</li>
</ul>
<figure class="art" id="p25-art" title="PAVUS 远程总览中的座位监控"><img alt="机房画面按座位编号平铺，右上显示 10 / 10 个机房正在转发，第 1 / 21 页，每页 40 台。" height="1016" src="assets/slides/p25.webp" width="1600"/></figure>
</div>
</section>

他选了车，画面转到街上。车后是跟随视角，左下角一张小地图，上面有人发来新行程。建筑外观还在变化，车已经开动。

<figure class="demo" id="d29" data-time="1:19:48" title="Teleoperator 已从车库进入街道">
<img src="assets/screen/d29.webp" width="728" height="407" alt="第三人称视角里白车驶上街道。上方出现新行程，左下角是地图，右下角速度表显示 034。" />
<samp>NEW RIDE　／　<strong>Bush Street → Baker Street</strong><br />Western Addition　／　034 MPH</samp>
</figure>

老师说能看出 AI 的痕迹，又惊讶它连导航都有。路面上有指示箭头，右边还依次出现接送、倒回和地图的教学提示。能看到这些提示，不等于已经验证自动驾驶，或把一整单乘客送到了终点。

他开始试碰撞，观察车撞上去以后有什么反应，还注意到路边有人物。换了几次方向，车贴到了建筑旁边。

<figure class="demo" id="d30" data-time="1:20:23" title="车碰到街角后停下了">
<img src="assets/screen/d30.webp" width="728" height="407" alt="白车贴住街角建筑，右下角速度降到 000，上一帧的行程提示仍在；画面不是任务完成页。" />
<samp>Bush Street　／　Baker Street<br /><strong>000 MPH</strong></samp>
</figure>

车速掉到零，随后又能倒出去，镜头也能绕到侧面。他说切视角时有点卡。**这是短时间的上手体验**；他从画风、反应判断有生成痕迹，没有在现场检查这个网站的制作记录。

### 1:20:33–1:22:13　明明课前载入过，第二个网页为什么还在等？

回到分屏，他点开和 Teleoperator 并列的第二个例子。先是黑底、进度提示。老师有点意外：为了上课顺利，他课前特意载入过一次，现在怎么还在下载？

<figure class="demo" id="d31" data-time="1:20:52" title="第二个网页已经有标题，资源还在下载">
<img src="assets/screen/d31.webp" width="728" height="400" alt="画面中出现 Need for Speed: Most Wanted 标题，右上角的游戏文件下载进度还没有走完。" />
<samp>NEED FOR SPEED MOST WANTED<br />右上角：<strong>正在下载游戏文件</strong></samp>
</figure>

随后有开场镜头、菜单和“读取中”，再往下才是赛道。老师一时在 2005、2006 两个年份之间犹豫，课件标的是 2005，启动画面下方也印着 2005。他说自己猜这个网页版本也和 AI 有关，课堂没有核实实现方式。

约 1:21:21，画面出现“出发”。车辆向前冲，能加速、过弯，也会撞到路旁。老师拿两个例子作感受上的比较：刚才的街景里有人物，这段赛道里他没看到。他很快就退了出来。

<figure class="demo" id="d32" data-time="1:21:38" title="赛道上跑了十几秒，远没到终点">
<img src="assets/screen/d32.webp" width="728" height="409" alt="弯道、计时、速度和名次同屏。右上角显示排名第二，完成度百分之十。" />
<samp><strong>2 / 2</strong>　／　完成 <strong>10%</strong></samp>
</figure>

右上显示完成了 10%，所以这里能说的是浏览器里**确实进到可操作的比赛**，不是整款游戏全程通过了验收。老师反复念的“一千万美元”是请 GPT 估算的原作开发成本，并非查过的制作方账目。

他先拿今天只要动嘴、再花点模型额度开玩笑，紧跟着就收了一下：恐怕也做不了那么好。比如怎样安排游戏架构，才能不让物体互相穿过去？这又回到了一个人对自己想做的东西究竟了解多少。

### 1:22:13–1:23:17　刚才说的内核问题，是在哪个产品里遇到的？

现在回看第 25 页的主图。不是赛车，是 **PAVUS**。老师把它打趣地叫作“网吧管理系统”：坐在一台机器前，能看其他许多台机器的情况。之前说学生做 eBPF 监测时遇到的内核问题，就出现在这个系统的某个版本里。

他说上周刚有一场面向高中生的比赛。系统有两层，外面一层是真机，可以像网吧那样通过网络无盘启动；各台机器的画面传回管理端，看起来就是这里的一格一格。课件原图上能读到“10 / 10 个机房正在转发”，右边还可以翻页，每页 40 台。**这是产品截图，并非课上正在接入选手的机器。**

过去他会把这种远程管理系统想成大公司、云厂商才做得了的事。实际是几位同学先商量架构，再一点点做出来。话讲到这里，课件短暂切回“产品的未来”，又滑到一个小得多的项目。

### 1:23:17–1:25:52　给孩子的生日礼物，为什么能用一天做出来？

“任何人”可以具体到谁？老师家里的小朋友快过生日了。他花了一天做了一件礼物，叫 Wish Coding Lab。孩子想做一个东西时，主要的交互就是开口说。

<section class="lecture-slide" id="p26" aria-labelledby="p26-title" tabindex="-1">
<header><span>PPT 26</span><h4 id="p26-title">Literally Anyone</h4><time class="recording">1:23:23</time></header>
<div class="slide-copy">
<figure class="art" id="p26-art" title="Wish Coding Lab 里的《弹弹小球》"><img alt="左边是语音输入区和游戏规则反馈，右边是挡板、球和三排彩砖，其中两排已经出现缺口。" height="883" src="assets/slides/p26.webp" width="1435"/></figure>
</div>
</section>

左边有几次“制作作品”的记录。看最近那条要求：球撞到挡板要弹回去，碰到砖块要把砖块打掉，没接住就少一个球。下面的回答还谈到打到挡板中间和边缘时飞出去的方向。右边的画面里，球、挡板、几排砖和打掉后的缺口都已经有了。**这页从头到尾是一张图。** 老师说不再演示程序，没有让大家现场观察说完一句话以后它怎样改代码，也没有逐一试过三种碰撞。

他把黑板拉上去，空出下面的一块，解释为什么一天够用。孩子手里有台 Windows 电脑，他把界面做成 Electron 应用，打包成可执行文件。背后接了两类现成服务，一边是 DeepSeek，一边是学校的网盘。模型调用和存取项目各自要有相应的访问凭据。

点创建项目，网盘那边就有一个目录，里面可以放 `.ts` 等项目文件。窗口里留着输入愿望的位置。想要一个弹球游戏，可以直接用语音讲；有了第一版，再用刚才那些更具体的话告诉它哪里要变。

<figure class="demo" id="d33" data-time="1:25:06" title="板书：一个小窗口接到两种现成服务">
<img src="assets/screen/d33.webp" width="239" height="93" alt="右边写有 exe，框内标出 prompt，下面是服务和 token 提示。左边连向学校的网盘，旁边画出一组项目文件。" />
<samp><strong>prompt</strong>　／　exe　／　token<br />box.nju.edu.cn　／　.ts</samp>
</figure>

他的意思是，存文件、建目录、桌面窗口、模型运行环境都不必从头发明。这个应用建在 DeepSeek Harness 上，所以还留着相应图标。他说有时间打磨一下，也许可以开源。**说的是将来的打算，并非现场宣布已经发布。** 后面他拿童年里异想天开的游戏愿望打趣；此处节选，不复述涉及校园破坏的情节。重点回到这件礼物的门槛：会说出想法，就有机会开始试。

### 1:25:52–1:26:51　说不出想要哪种支架，能不能也开始设计？

从 literally anyone 翻到 literally anything。老师先提 MIT 在 2002 年开的那门课，把设计接到激光切割、3D 打印这些实物制造手段上。再看今天他们正在尝试的 Vibe Fab。

<section class="lecture-slide" id="p27" aria-labelledby="p27-title" tabindex="-1">
<header><span>PPT 27</span><h4 id="p27-title">Literally Anything</h4><time class="recording">1:25:55</time></header>
<div class="slide-copy">
<h5>Vibe Fab</h5>
<ul>
<li><span class="aigc">2002 年，MIT 的学生已经在用激光切割机和 3D 打印机做作业。</span> <a href="https://ocw.mit.edu/courses/mas-863-how-to-make-almost-anything-fall-2002/">How to Make (Almost) Anything</a></li>
</ul>
<figure class="art" id="p27-art" title="Vibe Fab：一种用途，十六种造型"><img alt="四行四列的蓝色支架模型，有斜板、镂空、框架、支臂等不同形态，尚不是实物测试。" height="1280" src="assets/slides/p27.webp" width="1280"/></figure>
</div>
<details><summary>附录 · 讲义原文｜从弹球、赛车、机房到只做一个的支架</summary>
<p>“Anyone can build anything”可以拆成两半看。先看 anyone。Wish Coding Lab 里的打砖块游戏，已经有球、挡板和一排排砖。试玩的人还可以直接说，希望球碰到挡板时弹起来，碰到砖块时让砖块消掉。这里最有价值的规格来自玩过一局之后的那句反馈。再看 anything。从 Teleoperator 到让人想起 2005 年《极品飞车：最高通缉》的游戏体验，从 PAVUS 机房里一屏排开的考位监控，到 Vibe Fab 里形态各异的支架，想做的东西已经跨出了“生成一个网页”的范围。MIT 的《How to Make (Almost) Anything》早就把数字设计接到了制造设备上；当设计也能按人的意图迭代，就值得重新算一算“只做一个”划不划算。Teleoperator · <a href="https://ocw.mit.edu/courses/mas-863-how-to-make-almost-anything-fall-2002/">How to Make (Almost) Anything</a></p>
</details>
</section>

假设你能说清手机有多大，或者只知道手机型号，可以先查尺寸。想做支架，却连要哪一种形状都拿不准，这不是结束：让模型先给出多种方案，挑一个比较喜欢的，再接着调。图里十六个轮廓差别很大，正适合拿来问“你喜欢哪一个、为什么”。

老师认为模型已有一部分这样的能力，他们在做的是把这些能力组织成真正可用的工具。**屏幕上是候选造型，不是十六件已经打印并通过承重测试的实物。**

## 只做一件，也值得吗？

### 1:26:51–1:28:06　为什么他把最后一页叫作苦涩的教训？

课件在支架、机房画面和最后一页间快速翻动。退回源稿再放大以后，屏幕定在这张表上。老师想起 ChatGPT 大约才四岁，还停下来想了想，按时区究竟算今天还是昨天过生日。

<section class="lecture-slide" id="p28" aria-labelledby="p28-title" tabindex="-1">
<header><span>PPT 28</span><h4 id="p28-title">The Bitter Lesson</h4><time class="recording">1:27:08</time></header>
<div class="slide-copy">
<h5>任何被飞轮“摸到一点边”的东西，最后都能被创飞 😂</h5>
<table>
<thead>
<tr>
<th>过去怎么做</th>
<th>Agent 时代</th>
<th>问题变了</th>
</tr>
</thead>
<tbody>
<tr>
<td>用户先提需求</td>
<td>需求从使用中自动提取</td>
<td>谁掌握这些线索？用户信谁？</td>
</tr>
<tr>
<td>开模、建产线、备货</td>
<td>量好尺寸，按需出设计</td>
<td>用什么造？怎么过认证？</td>
</tr>
<tr>
<td>人学工具</td>
<td>工具学人</td>
<td>数据归谁？隐私和偏好谁说了算？</td>
</tr>
<tr>
<td>靠用户多来摊成本</td>
<td>给一个人做也划算</td>
<td>什么值得做？</td>
</tr>
<tr>
<td>看品牌和工艺判质量</td>
<td>每件成品都要验</td>
<td>怎么验？出了问题谁负责？</td>
</tr>
<tr>
<td>软件先发布，再打补丁</td>
<td>需求变了，马上重做</td>
<td>常用功能还能靠得住吗？</td>
</tr>
</tbody>
</table>
</div>
<details><summary>附录 · 讲义原文｜把需求、制造和责任一起想下去</summary>
<p>不妨把这种变化再往前推一步。假如工具能从日常使用中提取需求，就得问谁掌握这些线索、用户信谁、偏好数据由谁支配。假如量好尺寸就能给一个人做支架，省下了开模备货的成本，材料、承重、认证和逐件验收就成了真正的难题。假如每次需求变化都能马上重做，谁保证昨天用顺手的功能今天还能靠得住，成品出了问题又由谁负责？所谓被技术飞轮“摸到一点边”，在这里有个很具体的意思：一旦改一版、试一次的成本降下来，过去因为用户太少而不值得做的东西，也进入了工程师可以认真选择的范围。此时最值得花时间回答的问题，恰好是自己究竟想做什么。</p>
</details>
</section>

刚能聊天的时候，许多人最大的乐趣就是看它出错。看，它又写了一段没法编译的代码；看，它又开始重复，得手工停下来。可是那些失败里已经露出一点能力：会写一部分代码，会找到一些错误，也能做一点数学。

老师用数据飞轮打比方。只要某件事有一小部分已经能被做出来，后面的使用、反馈和改进就可能把它推得很远。把早期最笨拙的样子当成能力上限，之后很容易吃惊。这是他用来判断下一波变化的经验，不是对表中每一项都给出了实验证明。

### 1:28:06–1:30:00　老师举起的小板，哪些地方是定制的？

有些同学本来就喜欢画 PCB、送去打样、装上元件。老师从讲台拿起一个带小屏幕的 NFC 小装置示意，特地说明：**这一件是买来的。** 不是他刚让 Agent 做出来的。这里取课堂对产品构成的讨论，不涉及设备使用操作。

<figure class="demo" id="d34" data-time="1:28:51" title="举起成品，看一块小板怎样变成商品">
<img src="assets/screen/d34.webp" width="156" height="144" alt="老师把一块带小屏幕的板子举给大家看。能辨认实物轮廓，元器件和用料由老师口头说明。" />
</figure>

他让大家注意，板子上有自己的标识，有单片机、小显示屏，已经有了界面和使用体验。可是外面呢？是很朴素的亚克力板、现成的螺丝和按钮。他猜外壳可能还用了别的设备常见的标准件。图像里看不清元器件型号，也不能确认外壳实际来自哪里。

这个样子就可以作为爱好者产品卖。换成在品牌旗舰店里买到的东西，可能有专门做的塑料壳，圆角打磨得很顺，外加一个漂亮的纸盒子。里面解决的事却未必差很远。实物制造还有许多环节要处理，软件这边，两三个人的小团队已经可以做出相当好的东西。

### 1:30:00–1:32:37　过去要等用户提需求，以后可能从哪里看出来？

1:30 左右，他又迅速翻过打砖块、机房监控和支架，回到表里第一行。过去做一个项目，常先去客户那里问要什么，回来反复讨论、迭代、论证。小型开源软件也有类似的起点：有人觉得编辑器不够好用，或者 Markdown 库还差一点，我们自己做一个吧。

换成用了很久的 Agent，手里已经有一串串做事的轨迹。老师把轨迹叫作另一种简历。再把想象推远一点，假如每天所做的事都能留下一份记录，那些反复费劲又从未正式提过的需求，有没有可能自己浮现？这是设想。表格的第三列马上追问，**谁能看到这些记录，使用者凭什么信他？**

发现自己少一样东西，以前先去网店找。有就买，没有呢？为一个人开模、建产线、备货，很难合算。于是厂商要预先猜一群人都会用的东西。老师又讲到 Kindle，拿 Lab126 的名字把数字 1 和 26 与 A、Z 连起来，还提到这款设备的代号 Zelda。公司得先相信有足够多人想要它，才值得连硬件和整套系统一起做。

1:32:09 左右，支架又回到屏幕上。要是能按你的尺寸、你的用法只做一件，原来的账就要重算了。老师觉得今天做一次 3D 打印、买些零件的花费，放在日常生活里已不算特别高。这里说的是他的成本感受，不是报价。

### 1:32:37–1:34:54　开场那本没读完的建模书，后来怎样了？

从前想造东西，得先学会一整套工具。老师把话绕回第一台电脑上的 3DS Max。他小时候还真去买过一本书，前面勉强能看懂，到后面看不懂就放弃了。软件到手了，最后还是只体验了一下。现在他希望工具能反过来理解人想做什么，帮着操纵那些本来需要人先学会的东西。

批量生产为什么便宜？还是看手里那件小装置。比如一次买一万个按钮，几种产品上都能用，成本就能降下来。像 Amazon 这样的厂商，如果相信卖得足够多，连更讲究的零件和模具也敢投入。反过来，一旦给一个人做也划算，而且成品也够好，会有多少过去不值得做的东西突然值得做？

他说，今天讲这么长一段开源史，是想解释现在为什么有条件谈这件事。源头也许能追到 Stallman，也许更早，到一群爱好者想造个人电脑、传来传去使用 BASIC 的时候。共同使用的系统和工具先长起来，其上有后端、有前端。到了前端，很多原本进不来的人也能做开发；今天又有人把这一层门槛往下推。

### 1:34:54–1:35:43　如果简历上写玩过 3D 打印，还会被追问什么？

1:34:50 左右，他拉回黑板，又很快往前翻。1:34:53，画面停回第 24 页“产品的未来”。最后一直留在屏幕上的，是“对齐 intent 的速度”那几行，不是刚才那张表。

那么，做出东西的人越来越多，是不是简历反倒更难写了？老师给了一个他会怎么问候选人的例子。玩过 3D 打印没有？玩过的话，能不能谈谈切片，切片算法要解决什么问题？这次他没有在黑板上讲算法，问题是用来区分接触过一个名词和真正进去做过事情的。

有了基本概念，就能接着追问，让很强的工具教会自己许多东西。他把这种放大作用形容成十倍、百倍；要是始终没动手，就还在原来的起点。这是他希望这一段历史带给大家的启发。原片到这里结束。

## 来源与校订说明

- 蒋炎岩，南京大学《生成式软件工程》2026 秋，第 15 讲《开源软件与生态》：[课程主页](https://jyywiki.cn/GSE/2026/) · [官网幻灯片](https://jyywiki.cn/GSE/2026/slides15.html) · [官网讲义](https://jyywiki.cn/GSE/2026/lect15.md)。官网课件、讲义按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 重排、加图说和校注，供非商业学习。原课件中的第三方照片、公开信、文章、软件画面等权利仍归各权利人。
- [课堂录像《开源软件生态》15-Raw](https://www.bilibili.com/video/BV1RA1YzEE9f/) 的标题比课表少一个“与”。按原音轨用 Whisper large-v3-turbo 两组错位窗口定位，以 SenseVoice 抽核，结合投影、板书和实物动作重新叙述。部分停顿在等工具或操作，50:01 前后有剪接。未辨出可独立归属学生的完整提问；保留老师的设问、举例及屏幕里的问答，不替台下补话。开场消息和个别产品名、高中生赛事简称听辨不稳，未作确引。
- 页码沿用官网完整顺序，不是每组投屏右下角的局部序号。时间选对应内容可见处，未必是第一次翻到；“现场”摘自原片，裁去无关区域，小字择要另排并加重。录影片段和第三方画面不随网站文字取得相同授权。紫字沿用课件的模型扩写标记，讲义分放在相应页内。
- 软件授权检查、内核问题、供应链事件、设备分析和游戏玩笑均按文中标记节选。第 17、20、21、23 页与相关讲义不转引敏感技术链接或过程。课件中无法核实可用性的部分站外链接及交互演示入口保留名称，不作为新的演示入口。事件中的猜测、图中当事人的评价和模型的估价都不是独立核实的结论。
- 编者校注对照：[GNU GPL v2 前言及第 0–3 条](https://opensource.org/license/gpl-2-0) · [语义化版本 2.0.0 第 1–8 条](https://semver.org/lang/zh-CN/) · [Linux 内核提交指南中的签署与审阅](https://docs.kernel.org/process/submitting-patches.html#sign-your-work-the-developer-s-certificate-of-origin) · [PyPA：Simple repository API](https://packaging.python.org/en/latest/specifications/simple-repository-api/)。
