---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 20: Blockstack；DnyBPxo3B6I 英文原语言自动字幕
video: Lecture 20: Blockstack · 89:43 · MIT 6.824: Distributed Systems · 上传日期 2021-05-18
license: 本视频独立元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明；本文为自主中文逐段整理译述。
status: 全部 2363 条字幕依序文本阅读，含开放讨论和课后问答；对照原片选取 43 个课堂画面，未核音。课堂明确不安排分组。字幕区间并集有 160 处间隙，共 413.118 秒，最长 22.240 秒，不等于静音检测；末条至 89:44.880，超过整数片长 1880 ms，原件保留。
---

# Blockstack：清单在云里，谁能决定怎样用它？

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
</style>

上周我们在乎的是存储能否说谎、账本怎样取得一个顺序。今天把问题抬高一层：两人合用同一个待办清单，想换应用、不想搬数据，还得认得对方的文件。全班顺着这一个例子，从浏览器走到命名系统，再从名字走回清单。

> **读图方式**　正文依课堂发言顺序译述；图旁的解读是编者标注，点击时间可回原片。小节起点按字幕话题划分，不是板书落笔时间。

## 谁控制应用，谁保存使用者的数据？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 最后一篇论文：从去中心化存储走向应用

讲师向不同时区的同学问好。这是学期最后一周：今天讨论 Blockstack，周四由项目组报告工作，所以本次是最后一次论文讨论。

这里所谓去中心化应用，是让用户保有对数据的控制，而不是把数据交给网站统一控制。最近三讲沿着这个方向逐步向上：先用签名日志理解不可信存储，再用 Bitcoin 理解不可信、可能拜占庭的参与者如何达成共识，今天看怎样构建完整应用。

这不是刚出现的想法。九十年代末、二十一世纪初已有 P2P 应用的探索；课堂提到 Napster、Keybase、Solid 等作为历史背景。Blockstack 既是应用架构的一次尝试，也是区块链在货币之外的用途。指定论文最着力解决的，是去中心化命名。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–05:00 这次讨论没有预设唯一正确答案

命名系统并不陌生，DNS、各种身份与认证系统都要把名字和对象联系起来。Blockstack 的特殊之处在于，它希望不依赖某个中心管理者。

<section class="lecture-slide rag-ppt" id="s0217" aria-labelledby="s0217-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0217-original" title="课堂板书 03:37 · 先圈定这一讲的用途"><img src="assets/screen/mit-6824-20-t0217.webp" width="1648" height="924" alt="课堂板书 03:37：Blockstack 2016 下列出去中心化应用、Bitcoin 的非货币用途与命名。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=217" title="从 03:37 打开原片（新标签页，原站可能有声音）" aria-label="从 03:37 打开原片（新标签页，原站可能有声音）"><time>03:37</time></a></div></header>
<div>
<h4 id="s0217-title">先圈定这一讲的用途</h4>
<p>标题里的 2016 是论文年份。顺着下面三行读：P2P、Keybase、Solid 把视野拉到应用；Bitcoin 在这里不负责付一笔清单费用，最后一行才点出它要帮助解决的 naming。</p>
</div>
</div>
</div>
</section>

但今天不同于此前“提出一个技术难题，再给出解决算法”的课堂。去中心化应用是否就是合适方向、Blockstack 是否就是合适实现，都还值得讨论。讲师在 2021 年的判断是，它已有用户群，但尚不足以成为压倒性的成功证明。

因此，这是一篇引发思考的论文。讲师邀请同学随时提问、争论，不需要把所有观点收敛到一个标准答案。这里的产品评价属于当时课堂，不是对今天部署情况的调查。

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）">05:00</a>–08:00 传统网站把应用和数据放在同一个控制边界内

先回顾常见网站：浏览器联系网站的应用代码，应用读写数据库，再把结果呈现给用户。网站内部即使跨越多个数据中心，控制结构仍可以是中心化的。

<section class="lecture-slide rag-ppt" id="s0362" aria-labelledby="s0362-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0362-original" title="课堂板书 06:02 · 两条箭头到同一个网站"><img src="assets/screen/mit-6824-20-t0362.webp" width="1648" height="924" alt="课堂板书 06:02：两个用户指向网站，应用与用户数据都画在网站框内。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=362" title="从 06:02 打开原片（新标签页，原站可能有声音）" aria-label="从 06:02 打开原片（新标签页，原站可能有声音）"><time>06:02</time></a></div></header>
<div>
<h4 id="s0362-title">两条箭头到同一个网站</h4>
<p>U₁ 和 U₂ 都把请求送到右边的 site。框里同时有 app 和画成圆柱的用户数据；即使框里有许多机器，控制权仍可属于同一个网站。</p>
</div>
</div>
</div>
</section>

数据可能是帖子、推文、照片、Piazza 讨论，甚至医疗记录。应用能把不同用户的数据组合起来，例如聚合时间线、排序帖子、计算赞与踩。这些功能依赖应用对多份数据的集中访问。

关键分界在用户与“应用加数据库”之间，用户通常接触的是 HTML 或 UI。即使部分 JavaScript 在浏览器中执行，网站仍决定这段应用如何工作、哪些数据能被访问；不能仅凭代码运行在客户端，就说数据控制权已经去中心化。

<section class="lecture-slide rag-ppt" id="s0466" aria-labelledby="s0466-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0466-original" title="课堂板书 07:46 · 这条红线隔开的是什么"><img src="assets/screen/mit-6824-20-t0466.webp" width="1648" height="924" alt="课堂板书 07:46：用户与网站之间添了红色 UI 与 HTML 边界，右上列举不同数据例子。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=466" title="从 07:46 打开原片（新标签页，原站可能有声音）" aria-label="从 07:46 打开原片（新标签页，原站可能有声音）"><time>07:46</time></a></div></header>
<div>
<h4 id="s0466-title">这条红线隔开的是什么</h4>
<p>虚线停在 app 的左边，底下注明 UI / html。用户发请求、看页面，接触不到右边圆柱里的原始数据接口。右侧列的照片、医疗记录都能放进同一张图。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–11:00 成功架构的代价：界面、访问规则和窥探

应用与数据紧密结合，使传统网站容易实现复杂功能，也非常成功。但用户往往不能自由替换应用：网站提供什么界面，就只能按它的方式使用数据。

讲师用本地编辑器作对照。同一个文本文件，可以用 Vim，也可以用 Emacs；用户可以争论哪一个好，并真正作选择。很多网站却不提供相同自由。讲师先举 Gmail，随即承认它不是最好的例子，因为可以经 IMAP 取邮件，换一个邮件客户端；Twitter 这样的封闭使用方式更接近这里要讨论的问题。

网站还能更改访问规则，决定谁能看到数据。它可能为广告分析用户内容，也可能有员工因私人原因窥探数据。用户把数据交出后，很难再控制这些行为。这些痛点推动了另一种架构的探索。

<span class="lecture-point" id="t0660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=660" title="从 11:00 打开原片（新标签页，原站可能有声音）">11:00</a>–14:00 把分界移到应用与通用存储之间

新图景仍使用云服务，但云端主要充当存储提供者，而不是掌握所有应用逻辑。用户选择把自己的数据存在哪里，例如 S3 或类似云盘的服务，并可先加密再存储。

<section class="lecture-slide rag-ppt" id="s0714" aria-labelledby="s0714-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0714-original" title="课堂板书 11:54 · 先把数据按所有者分开"><img src="assets/screen/mit-6824-20-t0714.webp" width="1648" height="924" alt="课堂板书 11:54：云状轮廓右侧分列用户一和用户二的数据存储。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=714" title="从 11:54 打开原片（新标签页，原站可能有声音）" aria-label="从 11:54 打开原片（新标签页，原站可能有声音）"><time>11:54</time></a></div></header>
<div>
<h4 id="s0714-title">先把数据按所有者分开</h4>
<p>看右端上下两个容器：上方标有 S3 和 U₁ data，下方写 U₂ data。这一步只把文件放置画出来，左侧应用还没接上。</p>
</div>
</div>
</div>
</section>

用户一和用户二可以选择不同应用，例如不同照片浏览器。若双方共享照片，各自的应用从相应存储服务取回被授权的数据，再在用户端组合和显示。

<section class="lecture-slide rag-ppt" id="s0768" aria-labelledby="s0768-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0768-original" title="课堂板书 12:48 · 一个应用可以读两处"><img src="assets/screen/mit-6824-20-t0768.webp" width="1648" height="924" alt="课堂板书 12:48：用户一的应用连到两个存储端，用户二旁有自己的应用。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=768" title="从 12:48 打开原片（新标签页，原站可能有声音）" aria-label="从 12:48 打开原片（新标签页，原站可能有声音）"><time>12:48</time></a></div></header>
<div>
<h4 id="s0768-title">一个应用可以读两处</h4>
<p>现在左侧两个用户上方各有一个 app。上面那个 app 发出两条长箭头，分别到两份数据；下方的 encrypt 提醒我们，共享还得说明读权限。</p>
</div>
</div>
</div>
</section>

此时关键接口变成通用的存储 API。它不能只为某个网站服务，而要支持照片、待办事项、时间线等多种应用；还要允许用户间、应用间在权限允许的范围内共享数据。控制权变化来自“用户能选择应用和存储”，不是某台物理机器搬到了哪里。

<section class="lecture-slide rag-ppt" id="s0829" aria-labelledby="s0829-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0829-original" title="课堂板书 13:49 · 红线换了位置"><img src="assets/screen/mit-6824-20-t0829.webp" width="1648" height="924" alt="课堂板书 13:49：红色虚线位于应用和通用存储之间，标注 storage API。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=829" title="从 13:49 打开原片（新标签页，原站可能有声音）" aria-label="从 13:49 打开原片（新标签页，原站可能有声音）"><time>13:49</time></a></div></header>
<div>
<h4 id="s0829-title">红线换了位置</h4>
<p>对照 07:46。app 已经移到了用户这一边，线下的字也从 UI / html 变成 storage API。同一批数据要能配不同应用，接口便不能只描述一个网页。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）">14:00</a>–16:00 两人共享待办清单的基本构想

设用户一与用户二共享待办事项。用户一得知用户二的清单名称，下载对应文件，用用户二的公钥检查签名，再把它与自己的待办事项合并显示。

这里没有一个专属于待办应用的中心数据库替所有人完成查询。每名用户控制自己的文件，应用读取和组合被共享的内容；存储服务与具体应用分离。

<section class="lecture-slide rag-ppt" id="s0916" aria-labelledby="s0916-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0916-original" title="课堂板书 15:16 · 把两条线读成一张清单"><img src="assets/screen/mit-6824-20-t0916.webp" width="1648" height="924" alt="课堂板书 15:16：绿色共享待办标记出现在 U₁ 身旁，应用同时指向两处存储。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=916" title="从 15:16 打开原片（新标签页，原站可能有声音）" aria-label="从 15:16 打开原片（新标签页，原站可能有声音）"><time>15:16</time></a></div></header>
<div>
<h4 id="s0916-title">把两条线读成一张清单</h4>
<p>左边新添绿色的 shared todo list。要显示在 U₁ 的屏幕上，数据却来自右边的两个位置。合并的地方在用户应用里，不在专用待办服务器里。</p>
</div>
</div>
</div>
</section>

这样，数据不再只能经某个网站使用。用户可以换程序，决定哪些应用和哪些人有权访问。这解决了一类控制权问题，但还没有解决所有实现难题，下面转向代价。

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–20:00 通用存储、秘密计算和密钥管理的困难

商业上首先要问，收入从哪里来，谁付钱让开发者把应用做好，用户为什么愿意采用。讲师不打算深入商业模式，主要讨论技术挑战。

第一，通用文件或 KV 接口通常没有 SQL 那么强。数据分布在不同用户、不同提供者那里，不再能轻易对一个集中数据库运行任意查询。约 17 分钟发生屏幕共享调整；字幕在 17:19.839–17:41.120 间没有覆盖，随后继续讲存储接口与 SQL 的差别。

<section class="lecture-slide rag-ppt" id="s1126" aria-labelledby="s1126-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1126-original" title="课堂板书 18:46 · 文件接口没有顺手带来 SQL"><img src="assets/screen/mit-6824-20-t1126.webp" width="1648" height="924" alt="课堂板书 18:46：挑战分收入模式与技术两类，技术栏出现文件系统不等于 SQL 和出价问题。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1126" title="从 18:46 打开原片（新标签页，原站可能有声音）" aria-label="从 18:46 打开原片（新标签页，原站可能有声音）"><time>18:46</time></a></div></header>
<div>
<h4 id="s1126-title">文件接口没有顺手带来 SQL</h4>
<p>technical 下面先写 FS ≠ SQL，又写了 Bids?。前者问跨文件查询，后者问比较出价时哪些值不该交给当前用户。两件事都不是换个界面就能解决。</p>
</div>
</div>
</div>
</section>

第二，某些功能需要处理用户不该直接看到的秘密。例如拍卖服务要比较出价，又不能把所有出价立即暴露给每个参与者。第三，密码学增加了密钥管理负担：私钥丢失可能意味着无法读回数据，私钥被盗则可能让别人取得访问权。

剩下一个贯穿全系统的问题是命名。本讲重点就在这里，但前面这些困难对各种去中心化应用架构都存在。

<section class="lecture-slide rag-ppt" id="s1192" aria-labelledby="s1192-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1192-original" title="课堂板书 19:52 · 最后才落到命名"><img src="assets/screen/mit-6824-20-t1192.webp" width="1648" height="924" alt="课堂板书 19:52：技术清单补全密钥与命名两行。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1192" title="从 19:52 打开原片（新标签页，原站可能有声音）" aria-label="从 19:52 打开原片（新标签页，原站可能有声音）"><time>19:52</time></a></div></header>
<div>
<h4 id="s1192-title">最后才落到命名</h4>
<p>在 Bids? 下又加了 Crypto keys 和 naming。即便文件放得下、取得到，还要知道取谁的文件、该用谁的公钥验它。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–23:00 问答：拍卖为什么难，应用一定要在本机吗

**问：出价场景究竟难在哪里？** 假设我的应用既拿到我的出价，也拿到另一用户的出价，以便决定谁领先，但又不能让我看到对方的秘密。若应用在我控制的机器上，我可以修改它，让它显示自己已知的一切。需要另一个可信角色或专门协议来解决，不能仅靠隐藏 UI。

**问：图里的两个应用不同是什么意思？** 就像一人用 Vim，另一人用 Emacs，双方选择不同程序操作自己掌握的数据，而不是所有人必须使用网站指定的唯一应用。

<section class="lecture-slide rag-ppt" id="s1306" aria-labelledby="s1306-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1306-original" title="课堂板书 21:46 · 这里的两个 app 为什么不一样"><img src="assets/screen/mit-6824-20-t1306.webp" width="1648" height="924" alt="课堂板书 21:46：同一存储接口左边的两个应用分别标有 Vim 和 Emacs。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1306" title="从 21:46 打开原片（新标签页，原站可能有声音）" aria-label="从 21:46 打开原片（新标签页，原站可能有声音）"><time>21:46</time></a></div></header>
<div>
<h4 id="s1306-title">这里的两个 app 为什么不一样</h4>
<p>回看上一张存储图，两个 app 圆圈旁添了 Vim 和 Emacs。它们是用同一文件换编辑器的比喻，不是说待办服务要由这两种程序实现。</p>
</div>
</div>
</div>
</section>

**问：去中心化应用必须运行在客户端吗，能不能放在网上？** 讲师说位置不是根本限制。应用原则上可以运行在别处，关键是用户能决定用哪个应用访问哪些数据，应用也不被绑定到唯一存储提供者。这里区分执行位置与控制权。

## 如何给用户一个可读、唯一的名字？

<span class="lecture-point" id="t1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–26:00 名字连接用户、数据位置和公钥

共享清单之前，需要能指明“我想与谁共享”。读取时，需要知道这个用户的数据在哪里；取回文件后，又需要知道应该用哪个公钥验证它确实来自那名用户。

所以名字至少承担三种连接：名字到用户、名字到数据位置、名字到公钥。后者通常归入 PKI，即公钥基础设施。没有可信的公钥发现过程，拿到一个签名也不知道应该相信哪个验证密钥。

<section class="lecture-slide rag-ppt" id="s1459" aria-labelledby="s1459-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1459-original" title="课堂板书 24:19 · 把一个 name 分三次问"><img src="assets/screen/mit-6824-20-t1459.webp" width="1648" height="924" alt="课堂板书 24:19：同一个 name 分别映射到用户、数据位置与公钥。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1459" title="从 24:19 打开原片（新标签页，原站可能有声音）" aria-label="从 24:19 打开原片（新标签页，原站可能有声音）"><time>24:19</time></a></div></header>
<div>
<h4 id="s1459-title">把一个 name 分三次问</h4>
<p>从上到下是 user、location of data、public key。找到地址不等于知道应信哪一把钥匙；有钥匙也没有替你认出现实中的人。</p>
</div>
</div>
</div>
</section>

讲师列举 DNSSEC、Web 证书和 Kerberos 作为命名认证背景，随后强调 Blockstack 的目标是去中心化的名称—密钥体系。

<section class="lecture-slide rag-ppt" id="s1546" aria-labelledby="s1546-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1546-original" title="课堂板书 25:46 · 哪一条关系属于 PKI"><img src="assets/screen/mit-6824-20-t1546.webp" width="1648" height="924" alt="课堂板书 25:46：板书把公钥基础设施连回名字到公钥的映射，并标出分散管理的目标。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1546" title="从 25:46 打开原片（新标签页，原站可能有声音）" aria-label="从 25:46 打开原片（新标签页，原站可能有声音）"><time>25:46</time></a></div></header>
<div>
<h4 id="s1546-title">哪一条关系属于 PKI</h4>
<p>新添的弯箭头从 Public key infrastructure 回指 name → public key。右边另写 decentralized，限定的是建立和维护这层绑定的方式。</p>
</div>
</div>
</div>
</section>

> **术语校注：** 字幕与课堂把 Kerberos 宽泛归入 PKI；通常 Kerberos 是以可信 KDC 和对称密钥为核心的认证体系，不能据此说所有 Kerberos 部署都是公钥证书基础设施。本段保留的是课堂对身份基础设施的类比。

<span class="lecture-point" id="t1560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）">26:00</a>–30:00 三个愿望：全局唯一、可读、去中心化

讲师提出三个性质：名字在不同人那里指向同一对象；人能阅读和记忆；分配不依赖中心控制者。课堂借用 Zooko's triangle，讨论为何两项容易，三项一起较难。

<section class="lecture-slide rag-ppt" id="s1608" aria-labelledby="s1608-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1608-original" title="课堂板书 26:48 · 把三条愿望分开投票"><img src="assets/screen/mit-6824-20-t1608.webp" width="1648" height="924" alt="课堂板书 26:48：Naming 下独立列出 unique names、human readable 与 decentralized。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1608" title="从 26:48 打开原片（新标签页，原站可能有声音）" aria-label="从 26:48 打开原片（新标签页，原站可能有声音）"><time>26:48</time></a></div></header>
<div>
<h4 id="s1608-title">把三条愿望分开投票</h4>
<p>先遮住下一幅的例子。第一项要求名字在不同地方解释一致，第二项希望人能读，第三项才要求分配不依赖集中管理。能给每一对都找个例子吗？</p>
</div>
</div>
</div>
</section>

邮件地址可以全局区分，又容易读，但仍依赖域名和管理机构。随机公钥可由用户独立生成，以极高概率不冲突，却不便人记忆；讲师把随机性与当时实验中的 Clerk ID 类比。

<section class="lecture-slide rag-ppt" id="s1656" aria-labelledby="s1656-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1656-original" title="课堂板书 27:36 · 先配第一项和第二项"><img src="assets/screen/mit-6824-20-t1656.webp" width="1648" height="924" alt="课堂板书 27:36：邮件地址对应全局唯一与人类可读两项。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1656" title="从 27:36 打开原片（新标签页，原站可能有声音）" aria-label="从 27:36 打开原片（新标签页，原站可能有声音）"><time>27:36</time></a></div></header>
<div>
<h4 id="s1656-title">先配第一项和第二项</h4>
<p>右侧绿色花括号只括住前两行，示例是 email addresses。域名和邮箱管理方提供了上下文，所以第三行仍在括号外。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1702" aria-labelledby="s1702-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1702-original" title="课堂板书 28:22 · 跳过中间那条"><img src="assets/screen/mit-6824-20-t1702.webp" width="1648" height="924" alt="课堂板书 28:22：左侧折线将唯一与去中心化两条连到公钥。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1702" title="从 28:22 打开原片（新标签页，原站可能有声音）" aria-label="从 28:22 打开原片（新标签页，原站可能有声音）"><time>28:22</time></a></div></header>
<div>
<h4 id="s1702-title">跳过中间那条</h4>
<p>左侧的绿线绕过 human readable，把第一项和第三项连到 public keys。可以分散生成、很少重名，代价是人不容易记住。</p>
</div>
</div>
</div>
</section>

反过来，手机联系人表既可读又由自己管理，但不同人保存的 “John” 可能是不同对象。学生先举 P2P 文件名，讲师用联系人表给出更简单的例子。

<section class="lecture-slide rag-ppt" id="s1794" aria-labelledby="s1794-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1794-original" title="课堂板书 29:54 · 最后一对是通讯录"><img src="assets/screen/mit-6824-20-t1794.webp" width="1648" height="924" alt="课堂板书 29:54：三组绿色连线分别对应邮件地址、公钥和联系人表。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1794" title="从 29:54 打开原片（新标签页，原站可能有声音）" aria-label="从 29:54 打开原片（新标签页，原站可能有声音）"><time>29:54</time></a></div></header>
<div>
<h4 id="s1794-title">最后一对是通讯录</h4>
<p>右边斜线将可读和分散管理配给 contact list。想想把自己的“老同学”发给别人：他能读出这几个字，却不一定能定位到同一个人。</p>
</div>
</div>
</div>
</section>

这里的“唯一”主要是全局解释一致，不是保证名字对应的真实人物没有冒名者。论文 §2 对三角性质采用“可读、强所有权、去中心化”的措辞，课堂的全局命名版本与之相关，但不是逐字相同的定义。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00 利用有序日志决定名称登记先后

基本办法沿用了 Namecoin 的方向：把名称登记作为特殊操作写进区块链。Blockstack 使用 Bitcoin 链，在合法交易的附加数据里放名称记录。板书写作 `6.824`，用课程号作名字示例，并提到记录还会指向 zone file 的哈希。

<section class="lecture-slide rag-ppt" id="s1936" aria-labelledby="s1936-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1936-original" title="课堂板书 32:16 · 交易框里放的是名字记录"><img src="assets/screen/mit-6824-20-t1936.webp" width="1648" height="924" alt="课堂板书 32:16：底层区块连成链，中间交易引出课程号和名称记录。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1936" title="从 32:16 打开原片（新标签页，原站可能有声音）" aria-label="从 32:16 打开原片（新标签页，原站可能有声音）"><time>32:16</time></a></div></header>
<div>
<h4 id="s1936-title">交易框里放的是名字记录</h4>
<p>中间区块有一小格 txn，引出 name record 和课号 6.824。此处的加号提示记录还有绑定内容，后面才展开成指向 zone file 的摘要。</p>
</div>
</div>
</div>
</section>

如果两个人都申请同一个名字，日志中先满足规则的有效登记胜出，后面的冲突申请被忽略。这里先用“第一个 wins”建立直觉，稍后再补 preorder 与 register 两步。

<section class="lecture-slide rag-ppt" id="s1971" aria-labelledby="s1971-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1971-original" title="课堂板书 32:51 · 两个同名申请，只有一个生效"><img src="assets/screen/mit-6824-20-t1971.webp" width="1648" height="924" alt="课堂板书 32:51：同名记录在两个块中出现，后一个被红叉划去。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1971" title="从 32:51 打开原片（新标签页，原站可能有声音）" aria-label="从 32:51 打开原片（新标签页，原站可能有声音）"><time>32:51</time></a></div></header>
<div>
<h4 id="s1971-title">两个同名申请，只有一个生效</h4>
<p>红箭头保留中间那条记录，右侧后来出现的同名记录被红线划掉。first name record wins 是课堂简写，正式登记还需完成两步并通过有效性检查。</p>
</div>
</div>
</div>
</section>

Bitcoin 给出操作顺序；节点从头扫描、挑出相关记录、执行有效操作，便可重建名称数据库。真正决定名称语义的是上层状态机，不是 Bitcoin 矿工理解了这个名字。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–35:00 与复制状态机相似，但共识假设不同

有同学指出，这和实验里把操作放入日志、依序执行并构造 KV 状态很像。讲师同意：基本模式确实相同。

区别是日志由 Bitcoin/Nakamoto 共识提供，而不是 Raft。对同一条链、同一套解释规则，节点应得到相同的名称数据库。它不是把开放参与者直接放进 Raft，也不能把两种协议的信任与最终性保证视为相同。

回看三个性质：全局顺序让节点能一致选择获胜登记者；名字本身可由人选择为可读字符串；底层不由一个中心登记机关控制。Namecoin 是这个方向的先行者。

> **版本校注：** 这里提到的 2021 Lab 3 是当年复制 KV 主题，不是固定 2026 实验的同号接口。

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）">35:00</a>–38:00 可读名字并不自动解释真实身份

即使 `6.824` 是全局唯一的可读字符串，你仍不知道它代表课程、零件编号还是别的东西。即使名字看起来像某人的姓名，也不能证明登记者就是你想找的那个人。

<section class="lecture-slide rag-ppt" id="s2147" aria-labelledby="s2147-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2147-original" title="课堂板书 35:47 · 三行绿色字都指向了机制吗"><img src="assets/screen/mit-6824-20-t2147.webp" width="1648" height="924" alt="课堂板书 35:47：有序登记图补上可读、唯一和去中心化三条绿色标注。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2147" title="从 35:47 打开原片（新标签页，原站可能有声音）" aria-label="从 35:47 打开原片（新标签页，原站可能有声音）"><time>35:47</time></a></div></header>
<div>
<h4 id="s2147-title">三行绿色字都指向了机制吗</h4>
<p>human readable 对应可读的课号，unique 接在先后规则下面，decentralized 指向底层组织方式。课号下划线再清楚，也没有证明谁代表这门课。</p>
</div>
</div>
</div>
</section>

另一问题是发现：怎样知道某位熟人的 Blockstack 名称？如何把现实中的人和链上的名字可靠关联？系统给了一个可用起点，却没有一次解决所有身份问题。

**问：Namecoin 做的就是往交易里加记录吗？** 讲师说明，Namecoin 使用自己的链，另有名称价格和操作规则；它不只是 Bitcoin 上一个任意字段。Blockstack 借鉴其命名方式，但采用不同的底层组织。

## 名字、地址和文件内容各放在哪里？

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–42:00 为什么不能把整个待办清单放进区块链

Bitcoin 交易可承载的数据有限，写入也慢。若要等若干后续区块降低分叉风险，课堂用四、五、六个块、每块约十分钟说明可能接近一小时。这个量级不是固定最终性上限。

如果每次勾选待办事项都必须这样等待，交互体验显然不好。吞吐同样有限：底层每秒只处理少量交易，无法让所有文件更新都走链。需要把高频、大体积读写移出去。

<section class="lecture-slide rag-ppt" id="s2438" aria-labelledby="s2438-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2438-original" title="课堂板书 40:38 · 三种限制不要合成一个“慢”"><img src="assets/screen/mit-6824-20-t2438.webp" width="1648" height="924" alt="课堂板书 40:38：交易大小、写入延迟与每秒少量交易分三行列出。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2438" title="从 40:38 打开原片（新标签页，原站可能有声音）" aria-label="从 40:38 打开原片（新标签页，原站可能有声音）"><time>40:38</time></a></div></header>
<div>
<h4 id="s2438-title">三种限制不要合成一个“慢”</h4>
<p>板书把 data size、slow writes、low bandwidth 分成三行。单条装不下、一次等太久、每秒进不去足够多笔，限制的分别是不同维度。</p>
</div>
</div>
</div>
</section>

还有不断增长的账本。新节点若从头读取所有 Bitcoin 交易，会花很长时间，其中绝大多数又与 Blockstack 无关。论文给出加速方案，讲师此时不深入，先集中讲怎样减少链上工作。

<section class="lecture-slide rag-ppt" id="s2508" aria-labelledby="s2508-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2508-original" title="课堂板书 41:48 · 新节点还得面对整本账"><img src="assets/screen/mit-6824-20-t2508.webp" width="1648" height="924" alt="课堂板书 41:48：挑战清单最下方增加方括号中的账本。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2508" title="从 41:48 打开原片（新标签页，原站可能有声音）" aria-label="从 41:48 打开原片（新标签页，原站可能有声音）"><time>41:48</time></a></div></header>
<div>
<h4 id="s2508-title">新节点还得面对整本账</h4>
<p>最下面方括号里的 Ledger 是新增的一项。即便自己的记录很少，从头筛选时也要经过大量无关的底层交易。它解释了为什么论文还专门讨论启动。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–46:00 分层图：从 Bitcoin 交易到名称数据库

讲师调出论文架构图，从底层逐层解释。Bitcoin 链混有许多普通交易，只有一部分携带 Blockstack 操作。Blockstack 节点找到这些记录，解释操作，并建立名字到 zone file 哈希的数据库。

<section class="lecture-slide rag-ppt" id="s2572" aria-labelledby="s2572-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2572-original" title="论文图与课堂标注 42:52 · 先从底部往上读四层"><img src="assets/screen/mit-6824-20-t2572.webp" width="1648" height="924" alt="论文图与课堂标注 42:52：论文架构图原貌，底部区块、虚拟链处理器和名称库、路由记录与云存储依次排列。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2572" title="从 42:52 打开原片（新标签页，原站可能有声音）" aria-label="从 42:52 打开原片（新标签页，原站可能有声音）"><time>42:52</time></a></div></header>
<div>
<h4 id="s2572-title">先从底部往上读四层</h4>
<p>这是课堂真正调出的论文图 4。最下面一长条是底层区块，上面窄一行是挑出的操作，右边是名称表，再向上才到路由和云端文件。不要把上面的云读成链内数据。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2629" aria-labelledby="s2629-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2629-original" title="论文图与课堂标注 43:49 · 一条底层历史，只有几笔相关"><img src="assets/screen/mit-6824-20-t2629.webp" width="1648" height="924" alt="论文图与课堂标注 43:49：蓝色区块条下新增两个箭头，指向与上层操作相连的交易。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2629" title="从 43:49 打开原片（新标签页，原站可能有声音）" aria-label="从 43:49 打开原片（新标签页，原站可能有声音）"><time>43:49</time></a></div></header>
<div>
<h4 id="s2629-title">一条底层历史，只有几笔相关</h4>
<p>左下手写 bitcoin 和两处向上的箭头把注意力引到蓝色长条。对照上面彩色的 OP 小格：并非每一笔 Bitcoin 交易都会进入名称表。</p>
</div>
</div>
</div>
</section>

附加数据放在交易的 `OP_RETURN` 机制中。课堂把记录简写成“名字 x 加 zone file 哈希”；实际还需要操作类型与所有权等状态机信息。Bitcoin 处理合法交易，上层则判断这个名称操作是否有效。

<section class="lecture-slide rag-ppt" id="s2672" aria-labelledby="s2672-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2672-original" title="论文图与课堂标注 44:32 · 沿着蓝圈把 x 放回交易"><img src="assets/screen/mit-6824-20-t2672.webp" width="1648" height="924" alt="论文图与课堂标注 44:32：圈起第一处黄色 x 操作，底部手写 x 和 zone file 摘要。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2672" title="从 44:32 打开原片（新标签页，原站可能有声音）" aria-label="从 44:32 打开原片（新标签页，原站可能有声音）"><time>44:32</time></a></div></header>
<div>
<h4 id="s2672-title">沿着蓝圈把 x 放回交易</h4>
<p>讲师在底部圈出黄色 x / OP，下面写 x 加上 hash(zone-file)。这个加号是并列的记录信息，不是把字符串和摘要当作数字相加。</p>
</div>
</div>
</div>
</section>

同一用户可以多次更新 zone file 的绑定，所以数据库也保留相关历史。但每次改绑定都要上链、等待确认并付出费用，因此应尽量少改。virtualchain 这一层负责从公共交易流构造自己的命名状态，而不是另起一套矿工共识。

<section class="lecture-slide rag-ppt" id="s2749" aria-labelledby="s2749-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2749-original" title="论文图与课堂标注 45:49 · 从操作到当前表项"><img src="assets/screen/mit-6824-20-t2749.webp" width="1648" height="924" alt="论文图与课堂标注 45:49：右侧新增两支蓝箭头，名称表内 x 与下方 x 操作都被圈起。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2749" title="从 45:49 打开原片（新标签页，原站可能有声音）" aria-label="从 45:49 打开原片（新标签页，原站可能有声音）"><time>45:49</time></a></div></header>
<div>
<h4 id="s2749-title">从操作到当前表项</h4>
<p>右边两支向左的箭头指不同对象：下方是一排操作，上方是处理后的数据库。蓝圈再次标出 x，但这次旁边已有它当前对应的 zonefile hash。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2760" title="从 46:00 打开原片（新标签页，原站可能有声音）">46:00</a>–48:00 哈希验证 zone file，公钥验证应用数据

拿到 `H(zone file)` 后，应用可以从某处获取声称对应的文件，重新计算哈希。只要与可信名称状态中的哈希一致，就能验证内容没有被替换；文件从哪里来与它是否可信，是两件事。

zone file 继续指向应用数据。例如待办应用有一个约定条目 `todo`，其中含 URI 及验证数据所需的公钥信息。另一用户取回待办文件后，检查签名，再决定是否接受。

<section class="lecture-slide rag-ppt" id="s2849" aria-labelledby="s2849-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2849-original" title="论文图与课堂标注 47:29 · 在路由记录里找 todo"><img src="assets/screen/mit-6824-20-t2849.webp" width="1648" height="924" alt="论文图与课堂标注 47:29：左侧在路由层旁写出待办条目、地址和公钥。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2849" title="从 47:29 打开原片（新标签页，原站可能有声音）" aria-label="从 47:29 打开原片（新标签页，原站可能有声音）"><time>47:29</time></a></div></header>
<div>
<h4 id="s2849-title">在路由记录里找 todo</h4>
<p>左侧手写 todo、URI 和 pub key。读者要用 URI 去取文件，用公钥检查文件；在这之前，路由记录还须与下方 x 表项中的摘要匹配。</p>
</div>
</div>
</div>
</section>

一个 zone file 可以有不同应用使用的条目。板书用 `todo` 和 `tweets` 区分应用条目；这些是概念例子，不是已经核验过源码的具体字段格式。字幕在 mutable/immutable 的首次介绍处把两者都识别成 immutable，板书后来圈出的 (4a)、(4b)、后续问答与论文 §4.3.4 一起消除了这个歧义。

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–50:00 问答：哈希还在，数据丢了怎么办

**问：把数据移出链后，如果文件被删除，岂不是只剩哈希，数据仍会丢？** 学生先确认自己担心的是 zone file。字幕在 48:48.880–49:00.960 有 12.080 秒间隙，恢复时已是讲师说文件约四 KB、可以广泛复制；缺失部分不补成课堂原话。

<section class="lecture-slide rag-ppt" id="s2902" aria-labelledby="s2902-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2902-original" title="论文图与课堂标注 48:22 · 小路由记录和大文件都需要副本"><img src="assets/screen/mit-6824-20-t2902.webp" width="1648" height="924" alt="论文图与课堂标注 48:22：图左侧在待办上方新增 tweets，黄色路由项与云端文件上下分开。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2902" title="从 48:22 打开原片（新标签页，原站可能有声音）" aria-label="从 48:22 打开原片（新标签页，原站可能有声音）"><time>48:22</time></a></div></header>
<div>
<h4 id="s2902-title">小路由记录和大文件都需要副本</h4>
<p>左上又出现 tweets。它和 todo 说明一份路由记录可以描述多个应用入口。看清黄色 zonefile for x 和云里的 x 数据是不同对象，才知道同学担心丢失的是哪一个。</p>
</div>
</div>
</div>
</section>

对于较大的待办数据，讲师举在 S3 与 Google Drive 等不同提供者存多份副本的办法。Blockstack 的存储抽象使这些提供者看起来相似，应用不必分别处理每一家接口。

<section class="lecture-slide rag-ppt" id="s2989" aria-labelledby="s2989-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2989-original" title="论文图与课堂标注 49:49 · 后端名字写在云上方"><img src="assets/screen/mit-6824-20-t2989.webp" width="1648" height="924" alt="论文图与课堂标注 49:49：架构图的云存储区域上方加写 S3 和 Google Drive。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=2989" title="从 49:49 打开原片（新标签页，原站可能有声音）" aria-label="从 49:49 打开原片（新标签页，原站可能有声音）"><time>49:49</time></a></div></header>
<div>
<h4 id="s2989-title">后端名字写在云上方</h4>
<p>图顶端加了 S3、Google Drive。它们是同一接口背后可选的存储服务，不是哈希自动派生出来的副本，也没有标出写几份才算完成。</p>
</div>
</div>
</div>
</section>

这解决的是复制安排，不是哈希带来自动恢复能力。文件真实性可以验证，数据可用性仍需要实际保存副本。接着讲师介绍另一种模式：除了 URI 等信息，zone file 还可包含数据文件的哈希。

<span class="lecture-point" id="t3000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）">50:00</a>–52:00 两种模式把“更新需要上链”放在不同位置

不可变模式把数据哈希写进 zone file，绑定到特定内容版本。若改文件内容，就必须改 zone file 的哈希，再更新链上绑定。这让读者能把文件与链上承诺的版本对齐，但写很慢。

<section class="lecture-slide rag-ppt" id="s3026" aria-labelledby="s3026-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3026-original" title="论文图与课堂标注 50:26 · 右上多出的那一项决定写入代价"><img src="assets/screen/mit-6824-20-t3026.webp" width="1648" height="924" alt="论文图与课堂标注 50:26：右上方写入文件摘要，左侧的可变条目只列地址和公钥等信息。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3026" title="从 50:26 打开原片（新标签页，原站可能有声音）" aria-label="从 50:26 打开原片（新标签页，原站可能有声音）"><time>50:26</time></a></div></header>
<div>
<h4 id="s3026-title">右上多出的那一项决定写入代价</h4>
<p>比较左右两列手写字。右边除了 name、URI、公钥，还有文件摘要。承诺到具体内容后，换内容就得换路由记录，进而改变下面的名称绑定。</p>
</div>
</div>
</div>
</section>

可变模式只保留稳定的定位与验证信息。用户更新待办文件并重新签名，不必改变 zone file，因此不必每次发送 Bitcoin 交易。名字登记与高频数据写被分离，绕过了很多时延、带宽和记录大小限制。

不过可变模式的签名只说明数据曾由相应密钥持有者签发，不能直接证明这是最新版本。论文提到版本控制；讲师稍后明确承认这方面细节不足。

<span class="lecture-point" id="t3120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3120" title="从 52:00 打开原片（新标签页，原站可能有声音）">52:00</a>–55:00 问答：只知道哈希如何找文件，改数据是否仍需等待

**问：只有 zone file 哈希，到哪里取文件？** routing layer 接受这个哈希并返回候选文件。可以不信任提供者所声称的内容，因为能够自行验哈希；但它仍需找到一份可用副本。

<section class="lecture-slide rag-ppt" id="s3169" aria-labelledby="s3169-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3169-original" title="论文图与课堂标注 52:49 · 知道摘要，究竟向谁要字节"><img src="assets/screen/mit-6824-20-t3169.webp" width="1648" height="924" alt="论文图与课堂标注 52:49：第三层 Routing 标签被绿圈标出。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3169" title="从 52:49 打开原片（新标签页，原站可能有声音）" aria-label="从 52:49 打开原片（新标签页，原站可能有声音）"><time>52:49</time></a></div></header>
<div>
<h4 id="s3169-title">知道摘要，究竟向谁要字节</h4>
<p>右侧新增绿圈圈的是 Layer 3: Routing。摘要可用来查找和验收候选文件，却不会自己把文件送回来。</p>
</div>
</div>
</div>
</section>

**问：修改文件改变哈希，不还是得等 Bitcoin 确认吗？** 讲师把两个对象分开：改 zone file 确实要上链；但可变模式下改待办文件，并不改变 zone file 里的 URI 或公钥，所以可以不上链。

**追问：zone file 不是还存着数据哈希吗？** 那是不可变模式。写频繁的文件采用可变模式，不把每一个内容版本的哈希固定到 zone file。

<section class="lecture-slide rag-ppt" id="s3287" aria-labelledby="s3287-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3287-original" title="论文图与课堂标注 54:47 · 对照 4a 和 4b 解决字幕重名"><img src="assets/screen/mit-6824-20-t3287.webp" width="1648" height="924" alt="论文图与课堂标注 54:47：绿圈分别标出图中左侧的可变与右上角的不可变写路径。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3287" title="从 54:47 打开原片（新标签页，原站可能有声音）" aria-label="从 54:47 打开原片（新标签页，原站可能有声音）"><time>54:47</time></a></div></header>
<div>
<h4 id="s3287-title">对照 4a 和 4b 解决字幕重名</h4>
<p>两处绿圈分别落在 mutable storage 和 immutable storage。左边写新内容而复用原 URL，右边把内容摘要放入 zone file；两条写路径不能混读。</p>
</div>
</div>
</div>
</section>

**追问：可变模式怎么知道数据正确？** 可以验证签名，知道数据来自 x；不一定知道是 x 的最新数据。这是认证与新鲜度的区别。

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）">55:00</a>–58:00 问答：版本号的局限与公钥的出处

论文建议给可变数据加版本号，以发现某些回退。讲师认为描述较模糊，仍不足以保证读到最新版本。他没有给出一个完整的新鲜度协议。

**问：可变文件实际在哪里修改、读取？** 写者修改并签名后放回对应 URI；读者先取 zone file，再按 URI 访问存储。字幕把签名说成“用公钥”，技术上应是私钥签名、公钥验证，本文据此校订。

<section class="lecture-slide rag-ppt" id="s3348" aria-labelledby="s3348-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3348-original" title="论文图与课堂标注 55:48 · 把 todo 这个例子落到云里的文件"><img src="assets/screen/mit-6824-20-t3348.webp" width="1648" height="924" alt="论文图与课堂标注 55:48：云中黄色 x 旁新添绿色待办标注与弯箭头。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3348" title="从 55:48 打开原片（新标签页，原站可能有声音）" aria-label="从 55:48 打开原片（新标签页，原站可能有声音）"><time>55:48</time></a></div></header>
<div>
<h4 id="s3348-title">把 todo 这个例子落到云里的文件</h4>
<p>左上新增弯曲的绿色箭头，把黄色 x 数据与手写 todo 联系起来。修改这个文件和改掉它的入口不是同一个操作，这正是问答里容易混淆的地方。</p>
</div>
</div>
</div>
</section>

**问：每个名字只有一个 URI 吗？** 讲师说没有查看实现源码，不能确定完整格式。

**问：连公钥也在取回的文件里面，怎样知道该相信哪一把？** 顺序很重要。读者先从名称状态取出所信任的摘要，核对取回的 zone file，再使用里面的验证信息。公钥不是因为和数据一起出现，才取得了可信的地位。

<section class="lecture-slide rag-ppt" id="s3467" aria-labelledby="s3467-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3467-original" title="论文图与课堂标注 57:47 · 核验公钥要沿图再往下找"><img src="assets/screen/mit-6824-20-t3467.webp" width="1648" height="924" alt="论文图与课堂标注 57:47：绿色箭头由右侧指向最下方手写的路由文件摘要。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3467" title="从 57:47 打开原片（新标签页，原站可能有声音）" aria-label="从 57:47 打开原片（新标签页，原站可能有声音）"><time>57:47</time></a></div></header>
<div>
<h4 id="s3467-title">核验公钥要沿图再往下找</h4>
<p>新添的长绿箭头落到右下角的 hash(zone-file)。左边的公钥为什么能作为依据？因为读者先检查承载它的 zone file 与这个绑定相符。</p>
</div>
</div>
</div>
</section>

> **表述校注：** 讲师用“只有登记者能产生这个 zone file”解释绑定，严格含义是只有授权者能有效更新该名字认可的哈希；公开文件本身当然可被任何人复制和提供。验证前提也包括取得正确的命名链状态。

## 从注册名字走到共同维护一份清单

<span class="lecture-point" id="t3480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3480" title="从 58:00 打开原片（新标签页，原站可能有声音）">58:00</a>–60:00 名称注册为何要先承诺、再公开

名称创建需要 Bitcoin 交易，用户必须有相应资金支付交易费用。流程包含两次操作：preorder 先放名称的承诺，register 再公开名称与相关绑定。

<section class="lecture-slide rag-ppt" id="s3589" aria-labelledby="s3589-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3589-original" title="课堂板书 59:49 · 预订和登记各占一行"><img src="assets/screen/mit-6824-20-t3589.webp" width="1648" height="924" alt="课堂板书 59:49：名称创建页先写资金要求，再把预订与登记分两行画出。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3589" title="从 59:49 打开原片（新标签页，原站可能有声音）" aria-label="从 59:49 打开原片（新标签页，原站可能有声音）"><time>59:49</time></a></div></header>
<div>
<h4 id="s3589-title">预订和登记各占一行</h4>
<p>看标题下的 2 transaction。先作预订，再公开名字和路由文件的摘要。两行之间的弯线表示两步针对同一个名字；板书省略了完整格式与有效性条件。</p>
</div>
</div>
</div>
</section>

讲师用一条很短的式子示意预订，接着问：为什么不直接登记明文名称？同学指出，广播并不等于已经排好序。还没确认时，名字就已经公开，后来的申请也可能先被排到。课堂把这类顺序问题称作 front-running。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–62:00 问答：先预订再登记，还缺哪些细节

课堂拿 `google.com` 当一个好记的字符串举例。即使取得对应的 Blockstack 名称，也不表示得到真实 DNS 域名。预订先固定申请，等它足够稳定，再公开名字；课堂举六个或十个块作为等待示意，不是这里核实过的协议常量。约 60:15.839–60:28.799 有字幕间隙。

**追问：刚才那个简写足以表达预订需要的隐藏性吗？** 讲师同意问题所在，认为真实格式还应有其他参数，提到 nonce 是一种可能。他没有核实字段，不能把课堂推测抄成协议规范。这种两阶段登记的思路来自 Namecoin。

<section class="lecture-slide rag-ppt" id="s3666" aria-labelledby="s3666-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3666-original" title="课堂板书 61:06 · 上一步要解决的顺序问题"><img src="assets/screen/mit-6824-20-t3666.webp" width="1648" height="924" alt="课堂板书 61:06：在两步名称登记旁添了指向 front runner 的箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3666" title="从 61:06 打开原片（新标签页，原站可能有声音）" aria-label="从 61:06 打开原片（新标签页，原站可能有声音）"><time>61:06</time></a></div></header>
<div>
<h4 id="s3666-title">上一步要解决的顺序问题</h4>
<p>右侧补写了 front runner。课堂用它解释申请公开与最终排进日志之间存在间隔；不要把黑板上的预订简写当成完整协议。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）">62:00</a>–65:00 把名称、路由和签名串成共享应用

重新画两名用户的待办应用。首先，U1 和 U2 必须通过某种可靠方式得知彼此的名字；系统不能跳过“这个名字确实属于我想合作的人”这一环。

<section class="lecture-slide rag-ppt" id="s3798" aria-labelledby="s3798-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3798-original" title="课堂板书 63:18 · 回到两个待办应用"><img src="assets/screen/mit-6824-20-t3798.webp" width="1648" height="924" alt="课堂板书 63:18：U₁ 和 U₂ 各运行一个待办应用，两个方框分开。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3798" title="从 63:18 打开原片（新标签页，原站可能有声音）" aria-label="从 63:18 打开原片（新标签页，原站可能有声音）"><time>63:18</time></a></div></header>
<div>
<h4 id="s3798-title">回到两个待办应用</h4>
<p>这回先画两个独立方框，各有自己的用户。屏幕上还没有连接它们的共享数据库。下一笔得从对方的名字开始。</p>
</div>
</div>
</div>
</section>

U1 查 U2 的名称，获得 zone file，从中找到待办条目的 URI 与公钥，然后经统一存储接口取回文件，检查签名，必要时检查版本信息，最后与自己的清单合并显示。U2 反向执行同一流程。

<section class="lecture-slide rag-ppt" id="s3887" aria-labelledby="s3887-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3887-original" title="课堂板书 64:47 · 从 U₂ 的名字一路读到文件"><img src="assets/screen/mit-6824-20-t3887.webp" width="1648" height="924" alt="课堂板书 64:47：用户一的待办应用查用户二名称，经过路由记录、验证信息和地址到达文件。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3887" title="从 64:47 打开原片（新标签页，原站可能有声音）" aria-label="从 64:47 打开原片（新标签页，原站可能有声音）"><time>64:47</time></a></div></header>
<div>
<h4 id="s3887-title">从 U₂ 的名字一路读到文件</h4>
<p>顺着上方箭头，U₂ 的名字引到 zone file，再找 todo list。右边的 pub key 和 URI 分别用于核验与取回；向下弯的箭头才落在 file 上。</p>
</div>
</div>
</div>
</section>

讲师提到每应用一对密钥的设计：不希望所有应用共享一个极其敏感的主私钥，避免单个应用泄露就影响一切。这里是课堂对应用架构的说明，2016 论文没有完整给出后来 Browser/Gaia 的密钥接口。

<span class="lecture-point" id="t3900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3900" title="从 65:00 打开原片（新标签页，原站可能有声音）">65:00</a>–67:00 更新靠各自写文件，再由其他人重新读取

用户更新自己的清单文件后，另一用户的应用可以周期性重新取回它，查看变化。这样能构造协作应用，但相较中心数据库多出了名称查找、存储定位、签名验证等步骤。

<section class="lecture-slide rag-ppt" id="s3917" aria-labelledby="s3917-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3917-original" title="课堂板书 65:17 · 下方的箭头把读者换了个方向"><img src="assets/screen/mit-6824-20-t3917.webp" width="1648" height="924" alt="课堂板书 65:17：下方 U₂ 应用新增通往 U₁ 名字的反向查找起点。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3917" title="从 65:17 打开原片（新标签页，原站可能有声音）" aria-label="从 65:17 打开原片（新标签页，原站可能有声音）"><time>65:17</time></a></div></header>
<div>
<h4 id="s3917-title">下方的箭头把读者换了个方向</h4>
<p>第二个应用右边加上 U₁ 的名字。讲师没有重画整条链，读者可以自己补齐反方向的查找、取回和核验。两个方向都存在，不表示观察发生在同一时刻。</p>
</div>
</div>
</div>
</section>

在中心化版本中，应用只需对集中存放的两份清单作 SQL 查询，再合并显示；去中心化版本的程序员必须处理更多机制。怎样让这种应用同样容易编写，是一个重要障碍。

<section class="lecture-slide rag-ppt" id="s3982" aria-labelledby="s3982-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3982-original" title="课堂板书 66:22 · 再把清单塞回网站数据库"><img src="assets/screen/mit-6824-20-t3982.webp" width="1648" height="924" alt="课堂板书 66:22：原中央网站图中新增两份清单，均指向网站内的数据库。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=3982" title="从 66:22 打开原片（新标签页，原站可能有声音）" aria-label="从 66:22 打开原片（新标签页，原站可能有声音）"><time>66:22</time></a></div></header>
<div>
<h4 id="s3982-title">再把清单塞回网站数据库</h4>
<p>翻回开场那张图，右下多了两行绿色的 U₁、U₂ 待办清单，箭头指向同一圆柱。这个对照解释了集中查询为什么对程序员更省事。</p>
</div>
</div>
</div>
</section>

讲师明确说，这次不分 breakout rooms，而留时间作全班讨论。接下来的发言都是这场全班讨论的一部分。

## 开放讨论：接口、信任和扩展能力

<span class="lecture-point" id="t4020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4020" title="从 67:00 打开原片（新标签页，原站可能有声音）">67:00</a>–69:00 开放讨论：能否提供全球关系数据库接口

**问：为什么不能直接提供关系数据库，而只提供文件接口？** 难点在于数据分散在世界各地不同提供者，用户各自控制权限，不能像单个数据库那样随意执行全局 SELECT，也不能把所有人的数据先下载到本机。

学生提到 linked-data 一类方案。讲师认为，这可以成为研究方向：若能让用户仍控制数据和位置，又提供可扩展的关系查询，会很有价值。但本论文的 Blockstack 没有直接提供这件事。

接着有人问，它与同样去中心化的 web-of-trust PKI 相比有什么好处，讨论转向命名与密钥发现。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–71:00 开放讨论：信任网、群组和全局名称

讲师提到自己熟悉的 Keybase，尤其认为其群组、群组密钥及成员管理设计值得注意。这与先前 SUNDR 里讨论群组的困难有关。

<section class="lecture-slide rag-ppt" id="s4219" aria-labelledby="s4219-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4219-original" title="课堂板书 70:19 · 把讨论对象记成两个词"><img src="assets/screen/mit-6824-20-t4219.webp" width="1276" height="664" alt="课堂板书 70:19：信任网与公钥基础设施标题下方，箭头指向 Keybase。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4219" title="从 70:19 打开原片（新标签页，原站可能有声音）" aria-label="从 70:19 打开原片（新标签页，原站可能有声音）"><time>70:19</time></a></div></header>
<div>
<h4 id="s4219-title">把讨论对象记成两个词</h4>
<p>这页只写了 Web-of-trust PKIs 和 Keybase。口述是在比较发现公钥、解释名字的办法，板书并没有画 Keybase 的完整协议。</p>
</div>
</div>
</div>
</section>

对于 Blockstack 的差异，他强调全局名称：本地信任网中的 “John” 可以只是我联系表里的别名，不一定与你的 “John” 指同一对象。Blockstack 则希望相同字符串在全系统得到一致解释。

讲师还提到 Keybase 把名称 Merkle 树的哈希发布到区块链，便于检查服务行为。

> **讨论边界：** 课堂把 web of trust、本地联系人别名和 Keybase 混在一起举例，并称 Keybase 没有全局唯一名称。这里保留论证意图，但这不足以成为 Keybase 产品的准确命名规格；本文未读取其实现或协议，不把这段评价扩写成已核实事实。

<span class="lecture-point" id="t4260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）">71:00</a>–73:30 开放讨论：怎样只让指定的人解密

**问：一直说用户能控制谁读数据，这在系统里怎样实现？** 一种办法是为每位获准用户分别加密，例如只给 U1、U2，就分别用他们的公钥保护数据。

**追问：每增加一个人，都得重新加密整个文件吗？** 可以更精细：用一个数据密钥加密大文件，再把这把密钥放进小的 lockbox，分别给获准用户加密小盒子。这样大数据只加密一遍，随用户数增长的是较小的密钥封装。也可以进一步引入群组密钥。

<section class="lecture-slide rag-ppt" id="s4398" aria-labelledby="s4398-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4398-original" title="课堂板书 73:18 · 从找到公钥转向谁有权读"><img src="assets/screen/mit-6824-20-t4398.webp" width="1276" height="664" alt="课堂板书 73:18：信任网和 Keybase 下新增访问控制列表字样。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4398" title="从 73:18 打开原片（新标签页，原站可能有声音）" aria-label="从 73:18 打开原片（新标签页，原站可能有声音）"><time>73:18</time></a></div></header>
<div>
<h4 id="s4398-title">从找到公钥转向谁有权读</h4>
<p>下一行换成带下划线的 Access control lists。它记录的是同学追问的主题；前面讨论的 lockbox 是口头设计例子，这一页没有给出实现结构。</p>
</div>
</div>
</div>
</section>

**问：这些内容放在 zone file 里吗？** 讲师说可能是 zone file 里放相关公钥或间接引用，但自己不确定 Blockstack 文件系统实际如何实现访问控制，甚至没有在此确认它提供了哪些机制。这是一般密码学设计示例，不是已核实的历史 API。

<span class="lecture-point" id="t4410" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4410" title="从 73:30 打开原片（新标签页，原站可能有声音）">73:30</a>–76:00 开放讨论：能否在性能与规模上竞争

**问：这样的系统能否与中心化架构竞争，怎样才有同样的性能和规模？** 讲师明确说不知道。中心化服务扩到数百万用户也不容易，这门课已经看过许多为此解决瓶颈的论文。

若共享范围很小，例如一份清单只与十人共享，问题可能没有那么严重。可以把数据自然按用户分开，计算又由不同用户的机器承担，不一定所有工作都需要经过一个大数据中心缓存层。

但 2021 年课堂能看到的大规模成功部署仍更多来自中心化设计，也受其采用更广的影响。讲师把去中心化方案称作有吸引力的方向，没有给出“必定更快”或“必定扩不了”的结论。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–78:00 开放讨论：可变数据的冗余究竟由谁负责

学生重新提出担心：名称或 zone file 可以小而稳定，真正大量的可变数据如何保证冗余？

讲师认为，安排复制是数据拥有者的责任，可以由存储抽象帮助把文件放到多个提供者，例如 Google Drive 和 S3；S3 本身也可能已有内部复制。是否多存几家、购买多少空间，需要实际安排。

zone file 小，容易广泛复制；应用数据则不能仅靠名称链代为保存。课堂最后一句“不必信任存储提供者”应限于可验证的真实性，不能推成不需要它维持可用性或返回最新数据。77:31.840–77:54.080 有本视频最长字幕间隙 22.240 秒，随后进入费用讨论。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–80:00 开放讨论：命名费用与更换底层链

**问：使用名字还得付钱，是否浪费，有没有更便宜的办法？** 讲师说，公共链中的货币与矿工激励关系紧密。也不能忘记普通 DNS 域名同样收费，不能仅凭“需要付款”就断言哪一种更昂贵；他没有完整核算经济性。

<section class="lecture-slide rag-ppt" id="s4695" aria-labelledby="s4695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4695-original" title="论文图与课堂标注 78:15 · 重新看被大家共用的最底层"><img src="assets/screen/mit-6824-20-t4695.webp" width="1648" height="924" alt="论文图与课堂标注 78:15：全部架构与读写注记同屏，底层仍标 Bitcoin，上方画有外部后端。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4695" title="从 78:15 打开原片（新标签页，原站可能有声音）" aria-label="从 78:15 打开原片（新标签页，原站可能有声音）"><time>78:15</time></a></div></header>
<div>
<h4 id="s4695-title">重新看被大家共用的最底层</h4>
<p>此时右上没有视频小窗，四层图和两侧注记能一起读。底部蓝条仍是 Bitcoin；交易成本和可用容量由这一层约束，应用把普通写移到上方，不能把底层费用变没。</p>
</div>
</div>
</div>
</section>

课堂也提到 Bitcoin 用电成本，并提出是否可用采用其他共识方式的链。字幕把术语识别成 “stake of work”，上下文应是在与工作量证明对照的权益类方案，但没有音轨核验，不补出具体协议。

**问：能直接替换最底层吗？** 讲师认为论文的分层设计正是朝这个方向：它已经从 Namecoin 转到 Bitcoin，原则上可迁往别的链。替换不代表安全假设不变，也不表示已完成任何现代 Stacks 协议升级。

<span class="lecture-point" id="t4800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4800" title="从 80:00 打开原片（新标签页，原站可能有声音）">80:00</a>–82:00 图上 name history 的含义与正式结束

**问：名称数据库里画的 name history 是什么？** 学生指向架构图中同一名称旁的多个方格。讲师推测它们对应 zone file 不同更新版本，可能保留旧版本；他表示不是百分之百确定，没有把图扩写成完整数据库 schema。

<section class="lecture-slide rag-ppt" id="s4848" aria-labelledby="s4848-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4848-original" title="论文图与课堂标注 80:48 · 最后的绿圈指向 name history"><img src="assets/screen/mit-6824-20-t4848.webp" width="1648" height="924" alt="论文图与课堂标注 80:48：第一行历史格与底部不同时期的黄色 x 操作被绿圈关联。" /></figure>
<div><span>论文图与课堂标注</span><a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4848" title="从 80:48 打开原片（新标签页，原站可能有声音）" aria-label="从 80:48 打开原片（新标签页，原站可能有声音）"><time>80:48</time></a></div></header>
<div>
<h4 id="s4848-title">最后的绿圈指向 name history</h4>
<p>比较 45:49：名称表第一行右侧连续的小黄格被绿圈标出，下面不止一次出现 x 的操作也被圈了。它支持“同一名字有过多次更新”的读法，不足以推出数据库怎样保留旧文件。</p>
</div>
</div>
</div>
</section>

80:49.440–80:59.600 间没有字幕覆盖。随后讲师结束正式讨论，让要离开的同学先走，并预告周四八个项目组展示。那些项目是当年选做项目的安排，不是本路线 2026 实验的变更。

本讲希望大家思考用户掌握数据的架构，同时理解 Blockstack 如何利用区块链实现全局、可读名称。仍有问题的同学可以留下继续问。

## 课后追问：公开历史必须保留多久？

<span class="lecture-point" id="t4920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=4920" title="从 82:00 打开原片（新标签页，原站可能有声音）">82:00</a>–84:30 课后问答：项目展示与为何借用 Bitcoin

**问：项目报告应该演示还是准备幻灯片？** 讲师建议少量幻灯片解释做了什么、为什么有趣，再加一个短演示；时间有限，不需要为展示额外准备很多小时，重点是分享已有工作。

**问：为什么把命名交易和普通 Bitcoin 交易放在同一链，而不另建专用链？** Blockstack 最初基于 Namecoin，但观察到其矿工少、某些矿池能掌握超过一半算力，底层容易受攻击。所以希望依赖更广泛使用、较难被对手接管的链。

> **安全校注：** 课堂把多数算力描述为“能对账本做任何事情”，这是过宽的口语概括。多数算力可威胁近期顺序、造成审查或重组；并不因此获得用户私钥，不能任意伪造其签名。论文的具体历史证据见课程资料 §2。

<span class="lecture-point" id="t5070" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=5070" title="从 84:30 打开原片（新标签页，原站可能有声音）">84:30</a>–86:30 课后问答：URI 抽象与三角问题是否值得解决

**问：URI 指向 Blockstack 存储抽象，而不是一定直接写成 S3 地址吗？** 讲师认为可以更一般，由文件系统抽象解释，再通过具体后端去 S3、Google Drive 等处取回文件。应用作者不必自己关心各家的接口差异。

**问：客户端把不可读标识符显示成人类可读别名，不就够了吗？为什么一定要追求三角中的三个性质？** 讲师回到联系人表例子：本地显示名确实有用，但不自动产生全局相同解释。

如果学生真正想问的是“全局可读名字究竟有没有必要”，那是完全合理的质疑。即使大家对 `6.824` 的链上绑定达成一致，仍要另行知道它在现实中意味着什么。

<span class="lecture-point" id="t5190" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=DnyBPxo3B6I&amp;t=5190" title="从 86:30 打开原片（新标签页，原站可能有声音）">86:30</a>–89:43 课后问答：百年账本、checkpoint 与验证信任

**问：一百年后账本长到很多 TB，怎么办？** 讲师不愿精确预测那么远，但提出可以对由日志构造的状态做 checkpoint，把 checkpoint 哈希放进日志，广泛复制 checkpoint，再从那里继续执行；直觉上类似实验里的快照。

**追问：制作 checkpoint 的一方必须可信么？** 讲师说客户端必须接受相应状态与规则，这可能要求协议变更甚至分叉。他讨论的是一种可能方向，不是证明任何节点可无条件跳过历史验证。2016 论文已有带可信 consensus hash 的 SNV，具体前提另见课程资料 §5。

他也回忆 Bitcoin 论文的历史压缩思路，提到不必一直保存所有交易细节、可保留区块头。这里需区分裁剪、轻客户端验证和完整验证：**仅有区块头不能替代对所有交易有效性或当前名称状态的验证**，也不能把课堂“每个币只记最后交易”的口述当成完整 UTXO 实现规格。

学生将问题归结为新节点启动时的验证开销，讲师认可这个方向，随后互相致谢结束。末条字幕从 89:39.440 延续至 89:44.880，超出元数据片长 1.880 秒；标题按 89:43 收束，归档保留原始时间。

## 引用与来源

- Frans Kaashoek，MIT 6.824 Spring 2021 第 20 讲。原片：[Lecture 20: Blockstack](https://www.youtube.com/watch?v=DnyBPxo3B6I)，MIT 6.824: Distributed Systems 频道，2021-05-18，89:43。视频元数据标明 Creative Commons Attribution，未提供具体版本；画面及所引论文图表归相应权利人。截取教学区域，裁去或遮去头像、姓名与无关界面；部分右上角文字在录制时已被遮挡，没有补画。课堂调入的架构图为 Ali、Nelson、Shea、Freedman 的 Blockstack 论文（USENIX ATC 2016）图 4。标注的是原片取样秒数，不是切换页面的精确时刻。
- 正文按 `en-orig` 的 2,363 条自动字幕整理，未核音。Blockstack、zone file、Raft、mutable/immutable、PKI 等按画面、指定论文与上下文校订。49 分钟附近回答开头的字幕缺口仍在；URI 的确切格式、Keybase 类比、登记参数和访问控制实现等未决处不作实现结论。

- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-blockstack.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/blockstack-faq.txt)，课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。视频许可独立查询，论文不继承课程许可。
- 全篇 2016 指定论文与版本差异见[课程资料](#/c/mit-6.824-2021/lec/lec20?v=materials)；信任边界、不变量、反例与自测见[课程笔记](#/c/mit-6.824-2021/lec/lec20?v=notes)。
