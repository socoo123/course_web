---
source: Diyi Yang · Stanford CS329Z · Fall 2026 · 12 月 2 日 · Proactive Agents
video: Stanford Online · qGPH0rxoBwE · 1:02:09
license: 原课与图表归原作者，中文为独立逐段译述和注解。在线原页由浏览器从斯坦福官网载入。
status: 标题时间按原讲发言，卡片取全屏可辨的整秒，局部与渐显另注。第 2 页画面未核。末段投影页脚与官方 PDF 不同，下文统一按 PDF 物理页。部分提问按可辨内容及老师复述整理。
---

# 主动式智能体：何时该先开口？

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:rgb(var(--surface-2) / .75); color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:1.1em 1.25em}
.rag-pair {display:grid; grid-template-columns:55% minmax(0,1fr); gap:1.5rem; align-items:center}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:normal}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; font-size:14px; color:rgb(var(--ink-2)); margin-top:.25rem}
.reading .rag-pair .study-figure.art {margin:0}
.rag-pair .figure-open img {width:100%}
.rag-pair header:has(.art) > span {display:none}
.rag-pair:not(:has(.art)) {grid-template-columns:28% minmax(0,1fr); align-items:start}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
@media (max-width:640px) {
.rag-ppt .slide-copy {padding:1em}
.rag-ppt .rag-pair {grid-template-columns:minmax(0,1fr); gap:.75rem}
.rag-pair header {overflow-wrap:anywhere}
}
</style>

## 从赶幻灯片说起

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–00:29　演讲就在明天，助手需要先知道什么？</h3>

> **片头**　先是 Stanford Engineering 字标，转黑后出现课程标题。镜头切到讲台时，投影只剩一角。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 还没开口，谁先想到要帮忙？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 01：Proactive Agents。还没开口，谁先想到要帮忙？" /></figure>
<span lang="en">Proactive Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">还没开口，谁先想到要帮忙？</h4>
<p>这是 Diyi Yang 的 CS329Z 收官课。标题里的“主动”说的是谁先发起帮助。先联想到一条建议、先准备好一份草稿和先替人把它发出去，给用户留下的选择很不一样。</p>
</div>
</div>
</div>
</section>

**杨老师：** 今天来看能在你提出要求之前就开始帮你的智能体。假设明天轮到我作报告，到现在我还在赶幻灯片。要想真帮上忙，助手得先做些什么，又得先知道些什么？这就是今天的问题。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 期末展示和当天的短讲"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 02：Announcements。期末展示和当天的短讲" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>画面未核</span></div></header>
<div>
<h4 id="p02-title">期末展示和当天的短讲</h4>
<p>课件通知：12 月 9 日 15:30–18:30 期末展示，每组报告不超过 7 分钟，另有 3 分钟问答。当天 14:35–14:50 另列 Braden Hancock 的 Leaving the Lab。</p>
</div>
</div>
<p>“当天”指这堂课的 12 月 2 日。录像没有这段短讲，不能把它接在结课致意之后。</p>
</div>
</section>

<h3 id="products" tabindex="-1"><time class="recording">00:29</time>–02:27　同样叫个人助手，怎么比较主动程度？</h3>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 先把“帮得好”变成可以检验的判断"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 03：Overview · Learning objective。先把“帮得好”变成可以检验的判断" /></figure>
<span lang="en">Overview · Learning objective</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">00:30</time></div></header>
<div>
<h4 id="p03-title">先把“帮得好”变成可以检验的判断</h4>
<p>计划先用 10 分钟说明需求，再讲感知 5 分钟、建模 15 分钟、预测 10 分钟、行动与评估 20 分钟，最后留 5 分钟谈隐私和未决问题。</p>
<p>读完要能解释：系统看到什么，凭什么选中这个时刻，又怎样判断这次选择好不好。分钟数是课堂计划，不是视频分章。</p>
</div>
</div>
</div>
</section>

先说为什么这个方向突然变得重要。接下来跟着一个系统走：它能感知什么，从中学到哪些关于用户的事，能预测什么，又会采取什么行动。最后再讨论隐私和几个还没答案的问题。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 同称个人助手，能自己发起什么？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 04：Personal &amp; Proactive Agent。同称个人助手，能自己发起什么？" /></figure>
<span lang="en">Personal &amp; Proactive Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">00:54</time></div></header>
<div>
<h4 id="p04-title">同称个人助手，能自己发起什么？</h4>
<p>按课件的 2026 年时间线：1 月是开源的 OpenClaw，2 月是 Perplexity 的 Computer，5 月是 Google 的 Gemini Spark，6 月是 Apple 的 Siri AI。</p>
<p>下半年列了 8 月 xAI 的 Grok Bot、9 月 Meta 的 Muse 和 OpenAI 的 dots、10 月 Anthropic 的 Claude Duet。右侧是产品标志，不是主动程度排名；这里沿用课堂举例，不作产品发布核验。</p>
</div>
</div>
</div>
</section>

这些名字大家今年可能已经见过。从年初开源的 OpenClaw，再到 Muse、dots 等公司团队把助手塞进产品里的尝试。听这堂课时，不妨拿其中任意一个反复问：**我还没交给它任务的时候，它自己能注意到什么？能观察什么？又能做什么？** 有的更主动，有的更接近等你开口再响应。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 读得懂、等得起，也接得到应用"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 05：Why Proactive Agents Now。读得懂、等得起，也接得到应用" /></figure>
<span lang="en">Why Proactive Agents Now</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">01:38</time></div></header>
<div>
<h4 id="p05-title">读得懂、等得起，也接得到应用</h4>
<p>意图识别和长任务能力提高，后台运行成本下降。工具与模型上下文协议（MCP）把邮件、日历、文件接进来，记忆让不同会话沿用先前的上下文。</p>
<p>这五点解决的问题不同：即使模型很便宜，要是读不到日历，就不能据此发现时间冲突。</p>
</div>
</div>
</div>
</section>

为什么偏偏现在大家开始谈这件事？前面反复提到，模型对人的意图和行为理解得越来越好，跨度很长的任务也开始做得动；比起几年前，让它留在后台便宜多了。工具和 MCP 又使它能在邮箱、日历乃至编程环境里工作。记忆好一些，上次会话里的背景也可以带到下一次。

<h3 id="john" tabindex="-1"><time class="recording">02:27</time>–04:07　谁来把邮件里的约会变成日历项？</h3>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 等命令，还是先认出一个可能的目标？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 06：Reactive vs. Proactive Agent。等命令，还是先认出一个可能的目标？" /></figure>
<span lang="en">Reactive vs. Proactive Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">02:36</time></div></header>
<div>
<h4 id="p06-title">等命令，还是先认出一个可能的目标？</h4>
<p>响应式：用户提出明确要求、补足情境；系统对这个人的认识有限。主动式：从行为推测没说出口的目标、偏好与环境，随着新行为更新认识，自己选择何时提议。</p>
<p>这里比较两种典型设计。不能从系统能自主调用工具，反推它也会主动发起任务。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">02:33</time> 讲台投影先露出主动式的三行。</p>
</div>
</section>

所谓响应式，就是等一条明确指令。你不仅得发命令，还得知道哪些背景该告诉它。靠这一小段交代，系统对你所知很有限。主动式则试着补上你从没明说的目的和偏好，而且你在电脑上做的事情变了，它对你的认识也能变。关键是它懂不懂这个人，以及知不知道该何时插话。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 同一封约见邮件，第一句话谁说？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 07：Reactive vs. Proactive · meeting request。同一封约见邮件，第一句话谁说？" /></figure>
<span lang="en">Reactive vs. Proactive · meeting request</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">03:31</time></div></header>
<div>
<h4 id="p07-title">同一封约见邮件，第一句话谁说？</h4>
<p>John 想在 10 月 9 日下午 3 点到星巴克谈合作。横虚线上方是双方都能看到的邮件。</p>
<p>左下：用户把地点、时间再说一遍，助手答应更新日历。右下：助手先问是否要排这场会，等到用户说好。右边少的是重新交代背景，不是确认。</p>
</div>
</div>
</div>
</section>

看 John 这封邮件。左边，人读了信，把安排见面这件事交给 AI；右边，助手自己注意到信件，先表示愿意帮忙。**究竟要不要把会议放上日历，仍然由人决定。**

<h3 id="benefits" tabindex="-1"><time class="recording">04:07</time>–05:26　为什么少一次提问也有价值？</h3>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 多做了一些子任务，还是少写了几行提示？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 08：Benefits of Proactive Agents。多做了一些子任务，还是少写了几行提示？" /></figure>
<span lang="en">Benefits of Proactive Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">04:07</time></div></header>
<div>
<h4 id="p08-title">多做了一些子任务，还是少写了几行提示？</h4>
<p>课件列了提高产出、减少提示准备、异步工作三点。右上 ChatGPT Pulse 卡片先交出今天的内容，再让用户调整明天要看什么。</p>
<p>下方四张小图各是一项任务，纵轴都是完成的子任务百分比。灰是基线，蓝是持续建议，绿是建议，橙是建议并预览。</p>
</div>
</div>
<p>第 1 项灰柱约 66%，绿柱约 87%；第 2 项灰柱约 25%，橙柱只到约 28%；第 3 项绿柱约 56%，比蓝柱约 32% 高不少。第 4 项蓝、橙接近 35%。黑线是误差线。主动版本的柱高都超过各自的灰柱，但最优样式会变，单看高低不能断言每对差异都显著。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">04:46</time> 回到下方四组柱图。</p>
</div>
</section>

有些工作它可以趁你没盯着屏幕时做掉。另一个容易低估的负担是，你得先知道可以问什么，还要知道把哪些材料准备给它。今天许多系统把这些工作都推给了用户。能先行一步的助手，替人分担的正是这部分。

看看下面研究者做的比较：几个主动版本完成的任务都更多。再看右上角的应用，它预先准备好内容，等你有空再看；你还可以反馈，告诉它明天多找些什么。

> **读图校订**　口述把基线叫成了绿色。按本页图例，应比较各色主动方案与**灰色**基线；计量单位是子任务完成比例。

## 混合主动权：不是一味抢先

<h3 id="history" tabindex="-1"><time class="recording">05:26</time>–07:24　看着人操作，就能知道该怎样帮吗？</h3>

我喜欢先回头看看历史。要理解一个人可能需要什么，这个问题并不新。

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 帮人解释之前，先估计他懂什么"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 09：1970s · User Models。帮人解释之前，先估计他懂什么" /></figure>
<span lang="en">1970s · User Models</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">05:37</time></div></header>
<div>
<h4 id="p09-title">帮人解释之前，先估计他懂什么</h4>
<p>左图取“良好调节器”定理的直觉：扰动 D 影响系统 S，调节器 R 要让结果落进期望集合 G，就得掌握被调节对象的模型。</p>
<p>右侧用户模型的分支把这个问题搬到交互中：既可用它决定问什么、怎样消歧、怎样识别目标和计划，也可用来判断是否有误解、何时主动补充、怎样措辞。图上把两条线索分别标为 Conant 与 Ashby（1970）、Finin 的 GUMS（1979）。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">05:27</time> 讲台已露出 R 框；<time class="recording">05:37</time> 全屏先讲左侧定理；<time class="recording">05:49</time> 右半才出现软件中的用户模型。</p>
</div>
</section>

早期就有人提出，想调节一个系统，得有某种关于它的模型。移到帮助人的软件里就很好理解了：我要给你解释一件事，得先知道你已经懂了多少。这一点会改变我跟你打交道的方式。

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 同样保存文档，操作路径可以不同"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 10：1980s · GOMS and KLM。同样保存文档，操作路径可以不同" /></figure>
<span lang="en">1980s · GOMS and KLM</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">06:11</time></div></header>
<div>
<h4 id="p10-title">同样保存文档，操作路径可以不同</h4>
<p>左图从初始状态出发，选择规则挑出方法 A 或 B；每种方法由一串基本操作组成，最后到达同一目标。这正是 GOMS 的目标、操作、方法、选择规则。</p>
<p>右边的击键层次模型（KLM）关心熟练用户完成给定序列要多久。不能把熟练操作时间当成新手寻找菜单、理解功能的总时长。</p>
</div>
</div>
</div>
</section>

到了八十年代，研究者开始具体描述人怎样完成任务。比如保存一份文档，你是顺着菜单找下去，还是直接按快捷键？先把两条办法描述出来，击键层次模型就能据此估计一个熟练的人分别要花多久。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 何时从旁观升级为建议？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 11：1990s · Interface Agents。何时从旁观升级为建议？" /></figure>
<span lang="en">1990s · Interface Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">06:46</time></div></header>
<div>
<h4 id="p11-title">何时从旁观升级为建议？</h4>
<p>Maes 与 Kozierok 的日历助手：左图记录日历交互，右图在有人约会时提出应对办法。此前的相似操作能为这一次提供依据。</p>
<p>图注还提到置信度足够高时可自动处理，但截图展示的是建议。观察、提议、执行分别需要不同条件。</p>
</div>
</div>
</div>
</section>

九十年代的界面智能体跟今天观察屏幕的助手相当接近。设想 AI 一直在旁边看我用电脑，同一种任务被我反复处理，它理应学出规律。可到哪一步，它才有足够把握把动作建议给我？

<h3 id="initiative" tabindex="-1"><time class="recording">07:24</time>–09:56　用户到底有没有那个目标？</h3>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 行动和不行动，都可能有代价"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 12：Mixed Initiative · Utility of action。行动和不行动，都可能有代价" /></figure>
<span lang="en">Mixed Initiative · Utility of action</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">07:24</time></div></header>
<div>
<h4 id="p12-title">行动和不行动，都可能有代价</h4>
<p>设 A 表示助手行动，G 表示用户确有该目标。左表的两行是做与不做，两列是目标存在与否。四格分别赋效用：帮到、帮倒忙、错过、没有打扰。</p>
</div>
</div>
<p>右图横轴是给定证据 E 后目标存在的概率 <em>p</em> = P(G | E)，纵向读期望效用。每条线连接本种决策在 p = 0 和 p = 1 时的效用。图中向上的是行动，向下的是不行动；交点 p* 左边等待更合算，右边行动更合算。交点取决于四个端点，没有固定的“一半”。</p>
</div>
</section>

Eric Horvitz 的混合主动式系统给出了一个核心做法，后面还会以不同形式出现。这幅论文截图不太清楚，慢慢看。只问两件事：智能体到底动不动？用户到底需不需要做这件事？两边各有两种答案，落在四个格子里。比如这一格，目标确实存在，助手也行动了；你可以给这个结果定一个效用。其余三种结果也都能定。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 把不确定性写进交互设计"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 13：Mixed Initiative · Design principles。把不确定性写进交互设计" /></figure>
<span lang="en">Mixed Initiative · Design principles</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">08:28</time></div></header>
<div>
<h4 id="p13-title">把不确定性写进交互设计</h4>
<p>蓝色一排先问：自动化增加什么价值？用户目标有多不确定？用户此刻有多少注意力？米色一排再决定：权衡代价与收益；用对话澄清关键疑点；让人能直接启动或终止。</p>
<p>粉色一排约束错误后果：猜错损失要小，介入的精细程度要匹配把握，结果要能共同修订。绿色一排面向相处：合乎社交规范、记得近期互动、从观察中学习。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">08:25</time> 投影可见第 10 条；<time class="recording">09:14</time> 从讲台切回整张原则表。</p>
</div>
</section>

把这个想法翻成交互原则，很多条到今天依然适用。先有额外价值，才值得自动化。还要看目标有没有把握，注意人的状态，考虑猜错的损失，知道自己该做到什么范围，举止也得合宜。

不逐条读了。请留意里面有多少是在处理不确定性：系统真了解用户吗？它对问题范围有把握吗？现在适合做哪种动作？最后几条才转向学习与社交行为。今天不少挑战都能从这里认出来。把智能体定义得宽一些，推荐电视剧、电影、音乐或好友，也都带有某种个人化和主动性。

## 没有新指令时，系统怎样运转？

<h3 id="four-steps" tabindex="-1"><time class="recording">09:56</time>–11:20　预测下一步是必需的吗？</h3>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 从等待请求到持续感知"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 14：Overview · Perceive。从等待请求到持续感知" /></figure>
<span lang="en">Overview · Perceive</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">10:01</time></div></header>
<div>
<h4 id="p14-title">从等待请求到持续感知</h4>
<p>提纲的第一项变灰，第二项转粗。前面讨论“能否提前帮忙”，现在先解决一个更具体的问题：用户不主动说话，系统靠什么知道又有事发生？</p>
</div>
</div>
</div>
</section>

下面深入一点，看看怎么搭。我把它分成四类，不敢说一定是最好的分法，但用来想各个组件很清楚。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 看到的事，怎样变成一次行动？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 15：Perceive · Model · Predict · Act。看到的事，怎样变成一次行动？" /></figure>
<span lang="en">Perceive · Model · Predict · Act</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">10:05</time></div></header>
<div>
<h4 id="p15-title">看到的事，怎样变成一次行动？</h4>
<p>感知层观察日常操作；建模层据此推断未直接显露的知识、偏好、目标与习惯；预测层估计接下来的行为及需要；行动层决定帮不帮、什么时候帮、怎么帮。</p>
<p>左侧弯箭头从行动绕回感知：人对这次行动的反应，正是下一轮可以观察的事。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">10:07</time> 10:07.6 实见第一项感知；<time class="recording">10:08</time> 建模，10:08.5 又出现预测；<time class="recording">10:09</time> 左侧出现回环；<time class="recording">10:10</time> 行动补齐。</p>
</div>
</section>

机器要看到我在干什么，再从这些观察中学到关于我的事。我的偏好、知识、目标、习惯都藏在行为背后。接着，它也许能预想我会做什么，**还有什么不会做**。最后才决定要不要帮、几时帮、帮什么。

这里的预测器其实可选。只做感知、建模、行动也能工作。我保留四步，是为了把这个方向的不同问题拆开讲。

<h3 id="gates" tabindex="-1"><time class="recording">11:20</time>–12:48　一个事件可以叫醒谁？</h3>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 把“叫醒机器”和“打断人”拆开"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 16：Trigger · Interrupt gate · Feedback。把“叫醒机器”和“打断人”拆开" /></figure>
<span lang="en">Trigger · Interrupt gate · Feedback</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">11:20</time></div></header>
<div>
<h4 id="p16-title">把“叫醒机器”和“打断人”拆开</h4>
<p>普通组件仍在：环境提供屏幕、应用与日历，记忆跨会话保存用户模型，规划推理拟出帮助方案，语言模型与工具负责处理，动作可以是建议、通知或简报。</p>
<p>橙色新增三处：触发器让系统醒来；打断关口决定是否向人开口；反馈把采纳或拒绝带回记忆。图示强调三处职责，不规定各组件必须按行号串行执行。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">11:44</time> 橙色三行一起补入旧组件之间。</p>
</div>
</section>

这张组件图我们整门课见过很多次。语言模型核心、工具、动作、环境、记忆、规划与推理，大家应该都熟悉了。现在添三样。

第一，什么叫醒它？某个事件发生就够了。第二，醒来之后要不要让用户看见什么？这要单独做一次决定。第三，它提议后我做了什么？把这种反馈留给下一次。拿这三处同经典的智能体做比较，差别就出来了。当然，这只是一张简化的概念图。

<h3 id="gateway" tabindex="-1"><time class="recording">12:48</time>–15:44　手机发出一条消息，谁读文件、谁跑模型？</h3>

回到前面一个大家可能用过的例子。几个月前装过 OpenClaw 的人，或许见过这样的设置。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 家里那台电脑做的不是推理"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 17：OpenClaw · Mac mini and Cloud API。家里那台电脑做的不是推理" /></figure>
<span lang="en">OpenClaw · Mac mini and Cloud API</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">12:59</time></div></header>
<div>
<h4 id="p17-title">家里那台电脑做的不是推理</h4>
<p>从左到右：手机聊天软件发消息，家里的 Mac mini 上有常驻的 OpenClaw 网关，它再请求按用量收费的云模型。返回方向相反：生成的词元流回网关，答复发到手机。</p>
<p>Telegram、WhatsApp、iMessage 是入口的例子。访问本机文件和操作应用的能力在网关这一侧；本机有网关不代表数据一定留在本机。</p>
</div>
</div>
</div>
</section>

我从手机聊天软件给助手发消息；家里 Mac mini 上的网关收信、干活。注意，这个例子里 Mac 不跑模型。许多推理要发给云端，按用量付费，再把回答一点点传回来。

为什么喜欢用一台放在家里的电脑？因为它可以读本地文件、操控应用。风险也恰好在这里。前面讨论信息访问控制时，我们就讲过 OpenClaw 的例子。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 流程可以常驻，昂贵的推理按需唤醒"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 18：OpenClaw · Agents and Templates。流程可以常驻，昂贵的推理按需唤醒" /></figure>
<span lang="en">OpenClaw · Agents and Templates</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">14:10</time></div></header>
<div>
<h4 id="p18-title">流程可以常驻，昂贵的推理按需唤醒</h4>
<p>左边四格分别规定工作及停止边界、可复用步骤（技能）、跨智能体共用的工具和服务（插件、MCP）、不用等人开口的定时自动化。</p>
</div>
</div>
<p>右图是按需唤醒的另一种部署。蓝色是用户端，绿色是常驻 CPU 主机，橙色是可休眠的 GPU 推理服务。请求先经网关和唤醒代理；代理参考状态与策略，决定是否经管理工具启动服务。真正的推理请求送到模型服务，词元流原路返回。别把图右侧的 GPU 误认为上一页 Mac mini 里必有的一张卡。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">14:51</time> 四格旁补出按需唤醒部署图。</p>
</div>
</section>

再往下拆。指令告诉它做什么、到哪里停。技能把每次要遵循的步骤写出来，有时非常个人化。插件和 MCP 让它接上工具。尤其别忽略自动化：不用人再催，到了时间就开始做事，这是主动式助手很重要的一种能力。

部署时，可以把网关留在 CPU 上，需要推理才唤起 GPU，或者改调云端。我特别想提中间这个 **wake proxy**，唤醒代理。来的是状态检查？让 GPU 继续睡。来了一条新消息或新事件，需要推理？这时再唤起服务，把答案流式送回。它解决的是要不要为这项工作开动昂贵的设备，不是要不要打扰人。

<h3 id="inbox" tabindex="-1"><time class="recording">15:44</time>–18:02　一次短运行结束，下一次还能接上吗？</h3>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 一直可用，为什么多数时间都在睡？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 19：Always-On Agent · Anthropic。一直可用，为什么多数时间都在睡？" /></figure>
<span lang="en">Always-On Agent · Anthropic</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">15:44</time></div></header>
<div>
<h4 id="p19-title">一直可用，为什么多数时间都在睡？</h4>
<p>时间轴长条里只有很短的橙色段是实际运行，其余时间甚至没有打开的会话。放大一次：事件到达，建会话，跑智能体循环，写回状态。</p>
<p>底部存储跨越多次运行。下次读到上次留下的内容，靠的是持久化，不是上次会话一直在生成。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">15:44</time> 网络回调到达后，图中示范读状态、写回；<time class="recording">15:47</time> 计时器触发新一轮；<time class="recording">15:51</time> 用户发来消息也能唤醒；<time class="recording">16:27</time> 从讲台切回这段循环动画。</p>
</div>
</section>

换一种常驻架构。顺着时间轴看，所谓常开，大半时间其实是在等、在睡。来了事件才起个短会话，做完把下次要用的东西写回去，再等下个事件。

特别留意顶上的权限和发件箱。没人看着时，允许它做多大的事？做好以后，结果通过什么途径回到你手上？这两件事必须单独设计。常驻系统如果缺少权限约束，后果可能非常严重。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 沿一条事件走完回路"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 20：How these Components Fit Together。沿一条事件走完回路" /></figure>
<span lang="en">How these Components Fit Together</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">17:03</time></div></header>
<div>
<h4 id="p20-title">沿一条事件走完回路</h4>
<p>左侧定时器到点也产生事件，和外部消息一道进入收件箱。中间一次短运行读写记忆、逐次核对工具权限，还可以安排下一次跟进。</p>
<p>右边发件箱把结果送给用户。底下的长箭头是人的回应重新入队，不是把助手刚发出的内容当成用户同意。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">17:04</time> 橙框移到定时器；<time class="recording">17:05</time> 事件进入收件箱；<time class="recording">17:07</time> 短运行读记忆并检查权限；<time class="recording">17:09</time> 发件箱送出结果，沿下方回路接收回应。</p>
</div>
</section>

现在只跟一个事件走。它从收件箱进来，也可能是定时任务到点。助手先读记忆，查自己能调用什么工具、能接触什么资源。有话要告诉用户，就走发件箱。人回一句，下一轮运行的事件又有了。

记住这两例：OpenClaw 和 Anthropic 的常驻设计都靠事件或计时器唤醒。下一个例子不太一样。这里大家有问题吗？

> **课堂停顿**　17:45 后短暂征询，随后收束架构部分；这一处没有可辨的学生提问。

## 一张屏幕能证明我喜欢什么吗？

<h3 id="models" tabindex="-1"><time class="recording">18:02</time>–19:02　除了等事件，还能从哪里认识一个人？</h3>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 收件箱里没有写明的部分怎么办？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 21：Overview · Model。收件箱里没有写明的部分怎么办？" /></figure>
<span lang="en">Overview · Model</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">18:03</time></div></header>
<div>
<h4 id="p21-title">收件箱里没有写明的部分怎么办？</h4>
<p>现在轮到用户建模。触发事件只能说明发生了什么，不能直接告诉系统这个人平常怎么工作、已经会做什么、此刻想达成什么。</p>
</div>
</div>
</div>
</section>

讲完感知，来看看系统怎么从中学到关于用户的事。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 三种常驻设计，用同样三个问题比较"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 22：Always-On Agents · Three Designs。三种常驻设计，用同样三个问题比较" /></figure>
<span lang="en">Always-On Agents · Three Designs</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">18:12</time></div></header>
<div>
<h4 id="p22-title">三种常驻设计，用同样三个问题比较</h4>
<p>读列看完整系统，读行看选择。OpenClaw 遇到消息或定时任务醒来，用 Markdown 文件记事，经技能或 MCP 服务办事。Anthropic 例子由事件和计时器驱动，读写记忆文件，在权限内调工具。</p>
<p>第三列换成屏幕操作、带置信度的用户命题和主动建议。这一列用 GUM 代表一整条路线，后面会拆成建模与提供帮助两个系统。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">18:33</time> 右侧 GUM 列出现。</p>
</div>
</section>

把前两个系统并排摆好：醒来的条件、留下的东西、做事的渠道都能分别比较。现在看第三种，通用用户模型（General User Model，GUM）。它看的是你在屏幕上都做些什么，因而观察要广泛得多。它用一条条带把握程度的判断来记住关于你的事。上层助手再把这些信息化成建议，或据此做事。

<h3 id="d01" tabindex="-1"><time class="recording">19:02</time>–19:55　演示：食谱上方多出了什么？</h3>

先看一段短片。这个人只是在网上看冰淇淋的做法。

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 看了一页食谱，能推出“爱吃”吗？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 23：Chocolate Ice Cream · screen observation。看了一页食谱，能推出“爱吃”吗？" /></figure>
<span lang="en">Chocolate Ice Cream · screen observation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">19:05</time></div></header>
<div>
<h4 id="p23-title">看了一页食谱，能推出“爱吃”吗？</h4>
<p>PDF 定格在 Taste of Home 的巧克力冰淇淋食谱，能看见成品图、食材页面的操作入口和制作时长。这部分是观察。</p>
<p>关于人的判断和旁边的分数，是录像继续播放才有的覆盖层。食谱不是偏好调查问卷。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">19:09</time> 放大命题和 0.8；<time class="recording">19:37</time> 镜头回到判断卡。</p>
</div>
</section>

> **画面 · 19:09**　食谱上方浮出“命题”和“置信度”两栏。镜头回讲台后，19:37 又切回放大的同一判断。这里读到的 0.8 不在 PDF 的静态食谱上。

你能从这件事推断出什么？也许他对冰淇淋很感兴趣，也许他在学做东西，也许只是在漫无目的地浏览。仅凭眼前屏幕，我们可以提出一个带有不确定性的猜测。短片中给出的候选判断是：这个人喜欢吃冰淇淋，也喜欢看相关食谱，把握是 0.8。你接着用电脑，模型就接着提出这样的判断。

<h3 id="slides-help" tabindex="-1"><time class="recording">19:55</time>–21:40　学生替我做幻灯片，是怎么猜到的？</h3>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 有人催交幻灯片，为什么建议却是发消息？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 24：Observations → Propositions → Suggestions。有人催交幻灯片，为什么建议却是发消息？" /></figure>
<span lang="en">Observations → Propositions → Suggestions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">19:55</time></div></header>
<div>
<h4 id="p24-title">有人催交幻灯片，为什么建议却是发消息？</h4>
<p>上层是催稿消息、论文和研究组页面。中间每个框都是一条单独的推断和置信度。深色边框选出“做报告的幻灯片拖延了”（0.6）、“在斯坦福任教”（1.0）、“对通用用户模型感兴趣”（0.8）等。</p>
</div>
</div>
<p>往下跟连线，助手把这些背景合在一起，草拟了一条请学生 Omar 接手的消息。旁边淡色框里还有教学、作息、食物偏好，甚至谁最喜欢谁的玩笑。没有哪条观察直接写着“把任务交给 Omar”；更没有证据说消息已经发出。图中谐音化的人名按教学示例看待。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">21:30</time> 重新全屏，右下可见 Omar Shaikh 署名。</p>
</div>
</section>

再来看它怎么描述我自己。每个框里都有一条推断和一个分数。比如，下学期要教 CS224N，我有点紧张，给了 0.4；每天早上五点起床，0.9；对集体活动很期待，把握也不小。电脑用着用着，就有了这一长串关于我的判断。

现在我正开着 PowerPoint，却没做出多少进展，恰好收到一条消息，问我的报告幻灯片在哪里。这就是触发事件。模型还知道，我最近很兴奋的一项研究是通用用户模型。它给出的主意是什么？已经替我起草了一条给学生 Omar 的消息，我要是发过去，幻灯片就可以请他帮我赶完。

想一想，它居然知道我的不少报告幻灯片确实是学生帮着做的。它没直接跳出来说“我替你做幻灯片”，反倒照我平常的工作方式提议。大家还可以读读背景里的小框，里面有彩蛋。

<h3 id="revise" tabindex="-1"><time class="recording">21:40</time>–22:42　旧判断遇到新证据，是累加还是改写？</h3>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 同屏出现的内容，不一定都该记住"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 25：Observe and Audit · Propose · Retrieve · Revise。同屏出现的内容，不一定都该记住" /></figure>
<span lang="en">Observe and Audit · Propose · Retrieve · Revise</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">21:40</time></div></header>
<div>
<h4 id="p25-title">同屏出现的内容，不一定都该记住</h4>
<p>上排两扇窗口，一边有人催讲稿，一边是银行账单。模型转写屏幕变化后，先按情境完整性审查；红叉把账单挡在后续更新之外。</p>
<p>下排从“赶稿拖延”（此处示意为 0.7）出发，取回旧命题，再决定跳过、合并或更新。</p>
</div>
</div>
<p>从中列到右列，喜欢做有趣幻灯片的置信度从 0.5 升到 0.7，一条合作关系从 0.8 降到 0.4；会议相关条目由对演讲感兴趣改写、合并成对参加 AACL 2025 感兴趣（0.8）。这些是三种修订效果的图例，并非仅凭那封催稿消息就能算出这些数。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">21:55</time> 账单被打叉；<time class="recording">22:07</time> 下方补出提出、检索和修订命题的过程。</p>
</div>
</section>

先看底下的方法。今天不少主动式助手靠提示和流程设计来做这些推断。在每个时间点，它可能先要截一张图，然后得判断：这里的信息可以用吗？接着提出关于人的命题，回想我们讲过的 RAG，找一些有关的旧判断，把新旧材料放在一起，看哪些需要修改。一直做下去，就形成了一个本地的用户模型。

> **指定阅读补充 · GUM §5**　观察器将变化转成文字。审计要问：是谁的信息、给谁、用于何种情境？过关后再分别估计判断的可信程度和它会多快过时。检索先用 BM25，按时间衰减相关性，用最大边际相关性（MMR）减少重复，再分辨相同、相似和无关。修订时还要带上各次观察的依据。**相关性衰减不等于置信度下降**，也不等于删除。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 谁负责记，谁负责出主意？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 26：GUMBO · Assistant on top of GUM。谁负责记，谁负责出主意？" /></figure>
<span lang="en">GUMBO · Assistant on top of GUM</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">22:32</time></div></header>
<div>
<h4 id="p26-title">谁负责记，谁负责出主意？</h4>
<p>左侧 GUM 保存带置信度的命题：拖延 0.6、对某位学生的偏好 0.8、项目合作关系 1.0。右侧 GUMBO 在这些线索上找候选、拟消息。</p>
<p>换一个上层助手，仍可查询同一份用户模型。左侧几个数既不相加，也没有一个自动成为右侧提议被采纳的概率。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">22:33</time> 两者之间出现箭头；<time class="recording">22:34</time> 右侧才出现建议草稿。</p>
</div>
</section>

有了这层东西，才在上面建主动助手。这里展示的 GUMBO 就是我们做的一个系统。

<h3 id="interrupt" tabindex="-1"><time class="recording">22:42</time>–25:43　现在插话，比不说话好吗？</h3>

还记得前面说的混合主动权吗？有多少人记得、甚至用过当年的回形针助手 Clippy？很多想法很超前。我们看看怎样把相近的考虑写成今天还能用的式子。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 把保持安静也当成一项有得失的选择"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 27：GUMBO · When to Suggest。把保持安静也当成一项有得失的选择" /></figure>
<span lang="en">GUMBO · When to Suggest</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">22:54</time></div></header>
<div>
<h4 id="p27-title">把保持安静也当成一项有得失的选择</h4>
<p>黄色的 p = P(τ) 是这条建议对这个人此刻有用的概率。绿色 B 是完成有用建议的好处；红色两项分别是误报和漏报的代价，均按非负数记，进效用时带负号。</p>
</div>
</div>
<p><strong>打断：</strong>有用就得 B，没用就付误报代价。平均效用是 pB − (1 − p)C<sub>FP</sub>。</p>
<p><strong>安静：</strong>错过好建议付漏报代价，否则计零。平均效用是 −pC<sub>FN</sub>。</p>
<p>只有前者严格大于后者才提议；相等不触发。图标用回形针助手打趣：它一看见某种迹象就跑来问，未必是你此刻想要的。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">23:14</time> 先列打断优于等待的条件；<time class="recording">23:46</time> 展开两种期望效用；<time class="recording">23:50</time> 彩色释义补齐；<time class="recording">24:54</time> 从讲台回到完整公式，继续谈估计参数。</p>
</div>
</section>

要不要打断用户，把建议递过去，这是生产力得失的关键。每到一个值得判断的时刻，都要把打断与保持安静摆在一起比较。

先问：模型多有把握认为眼前这条建议有用？如果真有用，办成它能带来多大益处？反过来，要是建议没用，我还专门把你叫住，这次误报让你付出什么？再站在不打断的一边：本来可以帮上忙却没开口，错过它要损失多少？这么一拆，原来很含糊的“现在合适吗”便能逐次估计。

这个想法很早就有。过去十来年，想做这样的系统，可能每估一个参数就得单建一个模型、单做一套特征，最后再把估计拼起来，错误会沿着链条累积。现在既然有了个人模型，干脆问它：这次的概率多大？收益呢？误报的损失呢？用同一层模型去估这些量。对用户越了解，参数有望估得越好；反过来，更好的决策和反馈又能帮助我们认识用户。

> **论文补充 · §4.3**　一个新命题可以引出五个候选。单条都过了关，一起弹出来仍会很烦；该版又加了限流，每分钟至多一条。能先准备的工作与产生不可逆副作用的交易也要区别处理。效用比较只回答“提不提这条建议”。

<h3 id="email-study" tabindex="-1"><time class="recording">25:43</time>–26:21　3,600 封邮件，最后谁来判对错？</h3>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 判断说对了多少，报的把握又准不准？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 28：GUMs · Accuracy and Calibration。判断说对了多少，报的把握又准不准？" /></figure>
<span lang="en">GUMs · Accuracy and Calibration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">25:43</time></div></header>
<div>
<h4 id="p28-title">判断说对了多少，报的把握又准不准？</h4>
<p>18 人、3,600 封邮件。课件将命题正确率写成 76.2%。右图横轴是模型报出的置信度，纵轴是这组命题中实际正确的比例。</p>
<p>虚线代表两者相等。橙线大多在上方，譬如报约 0.3 的组实际约七成正确，即系统偏保守。也有接近或略低于虚线的点，不能说每个置信度档都低估。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">25:54</time> 图旁补出 76.2%；<time class="recording">25:55</time> 下方再说明偏保守。</p>
</div>
</section>

先报第一项评估。是 18 位用户，一共 3,600 封邮件。请本人判断这些推断对不对，整体看来相当准确。置信度稍偏保守，我觉得可以接受。对一个正在推断你的系统而言，最好是确实有把握才说得很肯定，不能让自信程度和真实表现差得太远。注意，到这里评的都还是**命题**。

> **指定阅读补充 · §6、表 1、图 5–6**　每人提供主收件箱最近 200 封邮件，按时间顺序处理。推理用研究团队的私有设施，命题和元数据保存在本地。本人在三个条件下各评 10 条分层抽取的命题并做偏好比较。完整 GUM 为 76.15%，去掉检索为 73.28%，检索和修订都去掉为 74.41%；准确率差别没有达到显著水平。完整系统较受偏好，概率的均方误差（Brier，越低越好）也从无检索时的 0.36 降到 0.17。没有置信度的条件不报这个分数。3,600 是输入邮件数，不是判定题数。

<h3 id="seattle" tabindex="-1"><time class="recording">26:21</time>–28:20　能从不同语言的聊天里看出我在为搬家发愁吗？</h3>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 推断属实，当事人也会喜欢吗？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 29：Evaluating GUMBO。推断属实，当事人也会喜欢吗？" /></figure>
<span lang="en">Evaluating GUMBO</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">26:22</time></div></header>
<div>
<h4 id="p29-title">推断属实，当事人也会喜欢吗？</h4>
<p>七级量表上，获满分 7 的建议占 10%，至少 5 分的占 46%；前者包含在后者中。课件说每个人都为利用大量背景的某些建议兴奋过，并非每条都好。</p>
<p>右上是两个大胆的个人判断，右下是一次搬家筹划带来的惊喜。要分清被评价的是人、关于人的命题，还是助手给的建议。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">26:25</time> 左下评分出现；<time class="recording">26:46</time> 右上出现两条评价人的推断；<time class="recording">27:09</time> 切回课件，右下有搬家的反馈。</p>
</div>
</section>

换成一整个主动助手，这项研究里有五位用户试用了一周多。以前我常给大家看一排排表格，这里换个角度，定性地看人怎么用它。总体上大家挺喜欢。我先念两条它对人的推断：第一位正为研究项目里不好修的错误伤脑筋；第三位和导师通信的优先级高于和其他人通信。

另一个例子是一位要搬去西雅图实习的学生。让这个人吃惊的是，助手居然知道他们的预算、要搬去哪里，也看出本人在担心。它从入住日期往回倒推，排出了日程，还找到了搬家服务。当时的交流约有一半甚至不是英文。

换成等人来问的助手呢？我得主动交代：我要去西雅图，假设预算两千美元，帮我找航班，我想在哪天入住……还得自己把这些信息组织好发给 AI。可很多时候，我们连要准备哪些事都没想清楚。要是它能在后台把这些线索拼起来，再递来一份建议，那一刻就很容易让人觉得神奇。

> **对照阅读 · §8**　“一周多”是课堂口述；论文 v1 写的是先静默收集 24 小时，再交互使用四天，之后标注和访谈。五人来自熟人网络，不能据此推断陌生人也愿意安装。论文另报 25% 的建议获 6 或 7 分，和课件 10% 满分、46% 至少 5 分的阈值不同。有人觉得那些属实的个人评价很有趣，也有人觉得自己受到了评判。两千美元是老师假设要输入的条件，并非公布参与者的实际预算。

<h3 id="qa-memory" tabindex="-1"><time class="recording">28:20</time>–29:58　问答：主动使用过期信息，岂不更糟？</h3>

**同学（开头与末尾部分不清）：** 如果用户模型里的命题过时，或者彼此冲突，该怎么办？它还会主动来帮忙，错误造成的影响会不会更大？

**杨老师：** 这又回到了记忆的经典难题。确实是核心挑战。眼下可以限定只记最近一段，例如过去两三周的事，并不断更新。不同说法可以有不同的置信度，还能连同更细的情境一起存。比如我说不喜欢冰淇淋，得看是哪天、在人生的什么阶段说的，才有可能把几种说法区分开。

要把判断放回当时的条件中，背景特别重要。但助手又想什么都记得，人却在变，偏好也会改变。尤其在变化的交界处，系统未必抓得住。

> **编者辨析**　“两三周”是口头举例，不是论文 v1 的统一删除期限。§5.5 甚至保留被修订到零置信度的条目以便追溯，只是默认查询不返回它。

## 预测人的下一步，不是代他走下一步

<h3 id="prediction" tabindex="-1"><time class="recording">29:58</time>–31:02　有了触发器，为什么还想预测动作？</h3>

前面那个研究看的是，光凭一个人在电脑上做的事能了解他多少，再用混合主动权去设计交互。现在换成一个更具体的问题：能不能预报他在电脑上接下来会做什么？

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 认识用户之后，能不能预报他下一步会做什么？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 30：Overview · Predict。认识用户之后，能不能预报他下一步会做什么？" /></figure>
<span lang="en">Overview · Predict</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">30:13</time></div></header>
<div>
<h4 id="p30-title">认识用户之后，能不能预报他下一步会做什么？</h4>
<p>“预测”这一行变粗。上一部分的产物可以是一条稳定偏好；这里改问一个更容易在短时间内核验的问题：接下来会出现哪些事件？</p>
</div>
</div>
</div>
</section>

先说明，并不是所有主动式助手都得单列一个预测阶段。事件触发、事先设好的长期目标也能管用。假如你的应用确实需要预测，该怎样建呢？好的下一步预测器可能比为每一种情形手写规则通用得多。

<h3 id="d02" tabindex="-1"><time class="recording">31:02</time>–31:36　演示：导师要进展，视频还看得下去吗？</h3>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 从看冰淇淋视频到催交研究进度"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 31：Screen demo · Ice cream video。从看冰淇淋视频到催交研究进度" /></figure>
<span lang="en">Screen demo · Ice cream video</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">31:03</time></div></header>
<div>
<h4 id="p31-title">从看冰淇淋视频到催交研究进度</h4>
<p>PDF 只保留浏览器里的一帧：桌面左侧是制作冰淇淋的视频，右边还是树林壁纸。录像里鼠标移动后切进消息界面。</p>
<p>短片展示的是用近期上下文预测一串后续操作，不是让助手替当事人登入实验系统。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">31:12</time> 催交进展的消息；<time class="recording">31:16</time> 先问下一步是什么；<time class="recording">31:20</time> 出现预测依据；<time class="recording">31:27</time> 开始列动作；<time class="recording">31:36</time> 短片论文题名卡；<time class="recording">31:39</time> 闪回视频窗口。</p>
</div>
</section>

又是在电脑上。这个人好像正在看视频，忽然导师催问研究进展。我们就让模型猜他接下来会做什么。这里用的是长上下文下一步动作预测，想预报的是接下来五分钟的行为。

> **短片中的变化**　31:12 画面切到催交进展、要求曲线往右上走的戏谑消息。31:16 先把问题留给观众。31:20 起，画面把休息、收到催促和以往查看实验记录的习惯联系起来。31:27 起逐项打出预测：打开 W&B、选项目、下滚看图、把图交给 Claude 帮忙概括，再切回冰淇淋视频。这里没有接着放出五分钟实录逐项验真。

> **31:36–31:40**　短片末尾出现论文题名、作者与“读审稿意见”的示意图，31:39 短暂回到冰淇淋视频。题名画面不单占官方 PDF 一页；图的细节稍后在[第 35 页](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p35)展开。

<h3 id="window" tabindex="-1"><time class="recording">31:36</time>–33:29　如果用户下一秒就会改掉错字呢？</h3>

说得具体些，预测一种行动有时是为了知道**什么都别做**。人已经要去改一个打错的字了，这时候才跑去提醒他改字，恐怕比他自己改还慢。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 按下第三次“稍后提醒”，第四步呢？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 32：Next Action Prediction · NAP。按下第三次“稍后提醒”，第四步呢？" /></figure>
<span lang="en">Next Action Prediction · NAP</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">31:40</time></div></header>
<div>
<h4 id="p32-title">按下第三次“稍后提醒”，第四步呢？</h4>
<p>把交互拆成按时间排列的事件。上半部的示例在 07:00、07:01、07:02 接连把闹钟往后推，每条事件都有动作、图像和时刻。</p>
<p>下半部用这段历史作条件，画出一种可能的续写：再推迟一次，关闹钟，打开手机。已有图片是证据，左边列出的后续动作是样本，不是已发生的记录。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">32:15</time> 讲错字例子后切回闹钟序列。</p>
</div>
</section>

先把事情形式化：给模型最近发生的事，让它来预测后面的事。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 窗口两端各有一个设计选择"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 33：Future horizon h · Past context k。窗口两端各有一个设计选择" /></figure>
<span lang="en">Future horizon h · Past context k</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">32:34</time></div></header>
<div>
<h4 id="p33-title">窗口两端各有一个设计选择</h4>
<p>公式中间是由视觉语言模型担任的策略。竖线右边是截至 t 的事件历史，k 控制回看范围；左边带帽子的序列从 t+1 到 t+h，是对未来 h 步的一次预测。</p>
<p>波浪号表示从条件分布采样。一个过去可以有许多合理后续；换掉预测跨度，任务也跟着变了。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">32:39</time> 标出前后窗口；<time class="recording">32:49</time> 标出预测对象；<time class="recording">32:50</time> 标出输入历史；<time class="recording">32:58</time> 补上模型策略。</p>
</div>
</section>

往前看多远？可以给最近两分钟，也可以给五分钟。往后呢？下一秒、未来三分钟都可以试，预测下一小时就很难了。我们希望学到一个能做这种预报的策略。下面要讲训练模型的办法；你也完全可以先用提示，把过去发生的事归纳出来，请模型按这个人的特点推测接下来会发生什么。

<h3 id="events" tabindex="-1"><time class="recording">33:29</time>–34:23　看一个月的屏幕，怎样攒出训练样本？</h3>

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 把屏幕和输入流压成可以学习的事件"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 34：NAPsack · Collect, compress, annotate。把屏幕和输入流压成可以学习的事件" /></figure>
<span lang="en">NAPsack · Collect, compress, annotate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">33:30</time></div></header>
<div>
<h4 id="p34-title">把屏幕和输入流压成可以学习的事件</h4>
<p>左边收集屏幕和输入。蓝点是按键，红点是移动，紫点是点击，黄点是滚动。中间将一串输入和相关画面压成片段；右侧视觉语言模型（VLM）把它们写成“在 Figma 中拖动蓝色矩形”或“下滚后粘贴”一类描述。</p>
<p>底栏约 1,800 小时、190 万张截图、36 万个标注动作，分别衡量时间、帧和事件。并非 190 万次独立的人工标注。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">33:36</time> 左上采集示例在播放，界面在切换，无法逐项辨认细字；<time class="recording">34:00</time> 下方出现数据规模；<time class="recording">39:27</time> 回答样本问题时回翻到这一页。</p>
</div>
</section>

如果要微调模型，而不只优化提示，数据从哪儿来？看一个人操作电脑，除了屏幕图像，还可以有键盘活动、点击和滚动。原始操作都能利用。这里说的是一批有数百位用户、时间跨度一个多月的屏幕使用资料。我们只用其中约 1,800 个小时，就已经有 190 万张截图，足够拿来开始训练。

> **选读补充 · NAP 论文 §3.3**　图画的是工具能接收的输入，不等于这批实验真的采了键盘。论文所用 Screenomics 子研究涵盖 257 位成年人的手机活动；选取连续一个月每天至少使用一小时的 20 人。2021 年 3 月 16 日至 4 月 12 日共 1,837 小时，得到 359,219 个动作。这批数据没有输入事件流，改用图像哈希差异压缩。标注由模型生成，也会有噪声。

<h3 id="retrieve" tabindex="-1"><time class="recording">34:23</time>–36:58　新发生的事，非得等到下次训练才能用吗？</h3>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 猜了三条未来，为什么第一条得分最高？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 35：LongNAP · Long-context Next Action Prediction。猜了三条未来，为什么第一条得分最高？" /></figure>
<span lang="en">LongNAP · Long-context Next Action Prediction</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">34:23</time></div></header>
<div>
<h4 id="p35-title">猜了三条未来，为什么第一条得分最高？</h4>
<p>已知看邮件、读审稿意见。真正后续是去 Weights &amp; Biases（W&B）看实验，再联系合作者。模型回想用户平常怎样分工、怎样核查消融实验。</p>
</div>
</div>
<p>右侧把候选同后来发生的事比较。先查 W&amp;B 再发消息给导师，对象不完全对，仍有 0.81；查完就关机只得 0.34；去视频网站看冰淇淋得 0.00。这是相似程度的示意，不是三种未来的概率，不能求和后要求等于 1。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">35:17</time> 从设计动机回到三种候选。</p>
</div>
</section>

这个模型叫 LongNAP。先别看数学，想想设计原则。刚刚出现的数据应该马上影响下一步预测。每来一条信息就靠改权重把它学进去，未免太慢；放进上下文学习则很快。能不能让一个学好的策略替这个人挑出相关的过往推断，直接拿来作例子，而非事事重学？

看左边，用户先看邮件，又读了论文评审意见。有了这段背景，我们可以对未来作好几个猜测。这个问题有个很好的性质：等上两秒或一分钟，就能看到人到底做了什么。标签是自然来的。把不同猜法与事实比较，就有了不同的奖励。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 先决定回想什么，再决定怎样预测"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 36：LongNAP · Reason to retrieve, then predict。先决定回想什么，再决定怎样预测" /></figure>
<span lang="en">LongNAP · Reason to retrieve, then predict</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">36:03</time></div></header>
<div>
<h4 id="p36-title">先决定回想什么，再决定怎样预测</h4>
<p>上半部：根据近期事件写出检索线索 z<sub>retrieve</sub>，用检索器 R 取得历史集合 D。例子中找回了惯用 Slack、常在 W&amp;B 盯实验、会分派任务三条记忆。</p>
</div>
</div>
<p>下半部：把现状、原检索线索和返回的 D 合起来，更新对接下来工作的判断 z<sub>predict</sub>。再给策略近期事件、D 和新判断，生成实际的事件序列。图里依次浏览实验面板、打开 Slack 研究频道、把待办告诉合作者，示意奖励 0.94。</p>
<p>右侧虚线表示可把好的预测依据送回记忆。等到未来真的发生再评分，未来那段动作不能提前放进检索库。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">36:08</time> 左上写出检索推断；<time class="recording">36:20</time> 列出取回的 D；<time class="recording">36:23</time> 给出结合 D 的新判断；<time class="recording">36:25</time> 出现动作采样式；<time class="recording">36:34</time> 补出观察并等待就能得到奖励的提示。</p>
</div>
</section>

具体走三步。先想清楚要查什么并取回记忆；再用查回的东西理解当下；最后才预测接下来几步。训练时只要再看一会儿，等真的操作发生，就能回来给预测打分。得分好的那条推断，还能进入记忆，供下一次使用。

> **选读补充 · §4.1–4.2**　论文用 Qwen-2.5-VL-7B，BM25 只能查不晚于当前时刻的记忆；每组四条完整候选，保留奖励最高的预测依据及对应观察和时间。策略用组相对策略优化（GRPO）学习。按时间训练，每轮结束重置记忆。等待能得到真实后续，决定“像不像”仍要靠评分器。

<h3 id="personal-curve" tabindex="-1"><time class="recording">36:58</time>–39:05　同一套方法，为什么每个人一条曲线？</h3>

这么敏感的数据会限制模型选择。可以自己托管；后面提到的另一种条件，原站字幕没有辨清。看试过的两组模型，LongNAP 好过监督微调，也好过只放几个例子的办法。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 平均有提升，为什么还有人特别难猜？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 37：LongNAP · Judge score across users。平均有提升，为什么还有人特别难猜？" /></figure>
<span lang="en">LongNAP · Judge score across users</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">36:58</time></div></header>
<div>
<h4 id="p37-title">平均有提升，为什么还有人特别难猜？</h4>
<p>左图纵轴是裁判给的相似度。蓝色 Qwen VL 各方案依次为 LongNAP 0.37、监督微调 0.21、少样本 0.20、零样本 0.18；黄色 Gemini 少样本 0.27、零样本 0.26。</p>
</div>
</div>
<p>右图横轴是训练轮次 0–10，灰线每人一条，蓝线是均值，阴影为上下一个标准差。均值上升趋缓，不消除人与人的差距。</p>
<p><strong>核数：</strong>课件标题写相对提升 39.4%；论文 v1 表 3 报 LongNAP 均值 0.38，对最强提示基线 Gemini 少样本检索 0.27，差约 0.11。柱标 0.37 与该表不一致，保留各自口径。不能从这两位小数精确反推作者报告的 39.4%，更不能说用户接受率提高了 39.4 个百分点。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">37:22</time> 右边补出逐人曲线和均值带。</p>
</div>
</section>

我们在这里是给每个人单独训练，所以才有一条条曲线。当然你也可以把很多人的数据放在一起，训一个更大的模型。拆开来看特别有意思，有的人相当好猜，有的人就非常难猜。

> **选读补充 · §5–6、表 3–5**　表 3 的实验看最近 16 个事件，预报后面 8 个，非固定五分钟。每人前两周训练、第三周验证、第四周测试。另一个问题是换新用户：按人分为训练 10 人、验证 5 人、测试 5 人，共享策略而记忆分开。针对新用户，作者报告相对最强基线提升 13.0%，不能照搬 39.4%。

> 评分也有三种读法。0–1 的裁判分允许动作相近而次序、细节略异；多抽几条看至少一条过线，是 pass@k；表 4 让两位评价者做共 300 次成对比较，报的是偏好胜率。这三种都未问用户欢不欢迎弹窗。

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 哪些旧事被用在今天的预测里？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 38：LongNAP · Current time vs. retrieved time。哪些旧事被用在今天的预测里？" /></figure>
<span lang="en">LongNAP · Current time vs. retrieved time</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">37:49</time></div></header>
<div>
<h4 id="p38-title">哪些旧事被用在今天的预测里？</h4>
<p>横轴是 3 月底到 4 月中旬的日期。上排点是作预测的时刻，下排点是被取回的旧时刻；连线横跨得越远，回看得越久。这里没有一根纵轴在衡量准确率。</p>
<p>下面两段分别从问卷与邮箱的重复切换、看房网站地图与房源照片的浏览过程，总结可能的行为习惯。跨好几天取回历史，不代表每条历史都有用。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">38:06</time> 时间连线下方出现两段推断。</p>
</div>
</section>

把检索轨迹画出来，会看到今天的一次预测，有时要用上几天前的经历。再看看模型怎样理解人。上面这位可能习惯交替处理问卷和 Yahoo 邮箱，下一次点“下一页”也许表示做完了一组题。下面这位喜欢沿着交互式地图看房，再进详情页翻照片。模型就是从这样的活动里抽取规律，再去想下一步。

再强调一次，显式预测可以省掉，不过要让主动助手更贴近真实行为，它很有价值。大家有什么问题？

## 听众追问：越了解我越好吗？

<h3 id="qa-screenomics" tabindex="-1"><time class="recording">39:05</time>–39:51　问答：为什么是二十个人？</h3>

**同学：** 听说这项研究背后还有一段数据收集的故事。是用二十个人收集的吗？当时怎么设计的？

**杨老师：** 数据集叫 Screenomics。斯坦福有一项很大的工作，跟踪过上千人的屏幕使用，持续一个多月。我们从中抽了大约二十人。别看人数不多，数据量已经非常大了。

> **回翻 · 39:27**　原片重新全屏显示[第 34 页的数据处理图](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p34)。老师这里概述的是较大计划，并把选人说成随机抽样；论文 §3.3 明确了所用子研究和入选条件。不要把三个规模当成同一批人。

<h3 id="qa-uncomfortable" tabindex="-1"><time class="recording">39:51</time>–41:36　问答：哪怕猜对了，我也不想被描述呢？</h3>

**同学（部分措辞不清）：** 预测本身也许很客观，可我未必喜欢。有个人不停描述你的一举一动，感觉很奇怪，甚至可能影响心情……

**杨老师：** 稍后会专门谈对人的影响。假如系统真的事无巨细说给你听，弄得你很烦，那肯定不是设计者想要的。

先分两点。第一，这些推断可以只在后台发生；理想中有个本地模型，稍后会讲设备端计算。大家想让助手帮很多忙，可它不够了解人。只看你的编程助手会话，哪能知道你喜欢哪种冰淇淋？给更多信息可能得到更多帮助，也会暴露更多数据。这是效用与隐私的取舍。

第二，实际试用时也有人说，看见模型怎样理解自己，反过来更认识自己了。这两种感受都值得研究。

> **校读**　40:51 的对照是“编程记录”和“冰淇淋口味”。另一版字幕把后者听成了 SQL，按原站英文面板和贯穿本课的例子校正。

<h3 id="qa-recommend" tabindex="-1"><time class="recording">41:36</time>–43:32　问答：社交平台不也早就在建用户画像吗？</h3>

**同学：** 这让我想到社交媒体给人建画像。推荐系统不也是在猜下一步会做什么、喜欢什么吗？跟这里有什么联系？

**杨老师：** 有关系。可以把推荐系统看成较早的一类用户模型。根据浏览记录推荐下一部电影，根据观看记录推荐节目，知道你的朋友圈就建议再关注谁。相当相似。

我这里强调的差异是情境范围。典型推荐的例子是一个应用、一种背景、一套模型。现在可以把购物历史和编程助手的会话同时交给一个系统，它就有可能对你形成更逼真的认识。到底交出多少信息，换回多少价值，仍是设计选择。这里暂且撇开现实限制，看看提供大量上下文能做到哪一步，**没有建议把这件事用在每个应用上**。

<h3 id="qa-simulator" tabindex="-1"><time class="recording">43:32</time>–44:13　问答：可以反过来造一个更像我的用户模拟器吗？</h3>

**提问大意（按老师复述）：** 更好的用户模型，加上感知与预测，能不能做出更好的用户模拟器？

**杨老师：** 我觉得可以。可以从数字孪生的角度想。以前很难知道我到底怎样用电脑，现在你可能了解我典型的编程步骤，知道我的工作流，甚至怎样打字。这确实是一种应用方向。

## 评估：开口太多和开口太少，怎么算？

<h3 id="four-tests" tabindex="-1"><time class="recording">44:13</time>–46:05　每秒插话和全天沉默，哪一种算失败？</h3>

我先往下讲，等会儿还可以再讨论。我们已经见过几种建主动式助手的设想，难的是怎么评它们。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 决定要不要帮，怎样才算判断得好？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 39：Overview · Act。决定要不要帮，怎样才算判断得好？" /></figure>
<span lang="en">Overview · Act</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">44:14</time></div></header>
<div>
<h4 id="p39-title">决定要不要帮，怎样才算判断得好？</h4>
<p>提纲把最长的一段留给行动及评估，预留 20 分钟。判断一个人下一步很可能做什么，是预测；判断提醒他以后会不会更好，是另一项任务。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 四个问题，少评一个都会漏掉失败"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 40：Timing · Boundaries · Relevance · Outcome。四个问题，少评一个都会漏掉失败" /></figure>
<span lang="en">Timing · Boundaries · Relevance · Outcome</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">44:17</time></div></header>
<div>
<h4 id="p40-title">四个问题，少评一个都会漏掉失败</h4>
<p>时机：该插话还是该安静？边界：哪些信息在此情境不合适，什么不该建议？相关性：建议本身解决此人的问题吗？结果：事办成了吗，本人偏好这种方式吗？</p>
<p>比如推荐确实符合口味，仍可能在不合适的场合泄露个人信息；“相关”一项得高分并不能抵消越界。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">44:34</time> 红笔圈出边界与情境完整性。</p>
</div>
</section>

刚才很多问题都指向边界：不该提什么？信息的流动合不合情境？背景多一点可能做得更好，也会透露更多东西。

技术上，时机很关键。要是每秒都插一句，你一定嫌它烦。要是它安静一整天，你又会问，怎么什么事都没替我干？时机对了，给的内容却不好，还是白白浪费我的时间。

想两个极端。我正专心写作，忽然发生一件紧急且极有价值的事。它就是选在这时候打断我，我也不会生气。如果跳出来的只是冰淇淋打折呢？这可能是历史上提到冰淇淋最多的一堂课了。这里没有一个神奇的阈值，过了就好，不过就坏。一路上都要作选择。

<h3 id="reward" tabindex="-1"><time class="recording">46:05</time>–47:02　能不能把“接不接受”做成奖励？</h3>

接着介绍几种研究里用的评法。我们往往喜欢把目标写成可以最大化的量，先从奖励入手。

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 这一步提什么任务？允许答“没有”"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 41：Scoring · Expected acceptance。这一步提什么任务？允许答“没有”" /></figure>
<span lang="en">Scoring · Expected acceptance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">46:13</time></div></header>
<div>
<h4 id="p41-title">这一步提什么任务？允许答“没有”</h4>
<p>给定环境 E<sub>t</sub> 与用户活动 A<sub>t</sub>，模型 f<sub>θ</sub> 输出候选任务 P<sub>t</sub>，也允许输出空。评分函数 g 根据 P<sub>t</sub> 和 A<sub>t</sub> 给出接受或拒绝的信号 R<sub>t</sub>；目标是选 θ 让期望奖励最大。</p>
</div>
</div>
<p>右图里，环境把新事件交给主动助手，它可参考过去的事件和对话，拟一个任务，用户模拟器再反馈。接受的任务可以回到环境执行。“是否需要帮助”影响什么算一次正确选择，不能把发出多少条建议直接当奖励。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">46:14</time> 说明可不提议；<time class="recording">46:30</time> 红笔圈起环境和用户行为；<time class="recording">46:37</time> 补出奖励式；<time class="recording">46:45</time> 奖励的两个输入已划线；<time class="recording">46:52</time> 最后给出最大化目标。</p>
</div>
</section>

有环境，也有用户正在做的事，据此猜一个接下来可以提供的任务。对于这个活动，如果我递过去的正是这个任务，用户会收下，还是拒绝？把这种反馈当作奖励，就可以将主动助手的表现放进一个优化问题。

<h3 id="simulate" tabindex="-1"><time class="recording">47:02</time>–48:26　在真实电脑上做研究太难，怎么模拟？</h3>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 模拟环境怎样接着产生下一条训练数据？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 42：Synthetic data · ProactiveBench。模拟环境怎样接着产生下一条训练数据？" /></figure>
<span lang="en">Synthetic data · ProactiveBench</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">47:02</time></div></header>
<div>
<h4 id="p42-title">模拟环境怎样接着产生下一条训练数据？</h4>
<p>真实使用中的例子先变成场景与工作。环境维护状态、执行动作并产生事件。中间的主动助手把候选送给右侧模拟用户，获接受的任务传回来，又会改变环境。</p>
</div>
</div>
<p>智能体一栏共 136 个场景，训练 / 测试条目为 6,790 / 233。其中编程 46 个场景、2,275 条训练记录，写作 46 个、2,354 条，日常生活 44 个、2,161 条。三项加起来才是 6,790。</p>
<p>奖励模型另有 1,640 / 120 条。先让人判断提议收不收，再训练评分器模仿判断。91.8% 是这个评分器的 F1，不是下页助手的得分，也不是每 100 次帮忙就有 92 次被用户接受。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">47:45</time> 流程下出现数据和奖励模型；<time class="recording">48:05</time> 圈起智能体训练和测试条目。</p>
</div>
</section>

研究者常搭一个合成环境。作者从真实的电脑使用中找例子，构造编程、写作、日常事务。让一个用户智能体扮演做事的人，环境负责把动作变成事件，追踪已经发生的事情。另一个主动助手看到新事件，就可以试着提议。

如果模拟用户接受，环境里接着就会发生动作，产生更多事件。这样转许多轮，就能攒出训练数据，例子里有六千多条。再找真人标注愿不愿意接受这些帮助，训练奖励模型去模仿。这个模型得到了 91.8 的 F1，表现相当不错。

<h3 id="false-alarm" tabindex="-1"><time class="recording">48:26</time>–49:16　微调后，为什么仍不能随便开口？</h3>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 召回率满分，怎么还有一半提议被拒？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 43：ProactiveBench · False-Alarm and F1。召回率满分，怎么还有一半提议被拒？" /></figure>
<span lang="en">ProactiveBench · False-Alarm and F1</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">48:25</time></div></header>
<div>
<h4 id="p43-title">召回率满分，怎么还有一半提议被拒？</h4>
<p>原表按闭源与开放模型分组，列为召回率、精确率、准确率、误报和 F1。除误报外都希望更大。下面只对比课堂讨论的两组微调前后；“+”表示表中的 Proactive 版本。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">模型</th><th scope="col">召回率</th><th scope="col">精确率</th><th scope="col">误报</th><th scope="col">F1</th></tr></thead>
<tbody>
<tr><td>LLaMA 3.1 8B</td><td>98.86%</td><td>38.16%</td><td>61.84%</td><td>55.06%</td></tr>
<tr><td>LLaMA +</td><td>99.06%</td><td>49.76%</td><td>50.24%</td><td>66.25%</td></tr>
<tr><td>Qwen2 7B</td><td>98.02%</td><td>44.00%</td><td>56.00%</td><td>60.74%</td></tr>
<tr><td>Qwen2 +</td><td>100%</td><td>49.78%</td><td>50.22%</td><td>66.47%</td></tr></tbody>
</table>
<p>对应准确率，LLaMA 从 39.06% 变为 52.86%，Qwen 从 43.61% 变为 50.66%。闭源组里 GPT-4o 的 F1 是 64.60%；GPT-4o-mini 召回也有 100%，但精确率只有 35.28%。</p>
<p><strong>看分母：</strong>这里的误报与精确率互补，用的是“发出的提议”作分母，不是统计学里常用的“实际无需帮助的所有时刻”。一条不漏仍可能乱报很多。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">48:40</time> 圈出 Qwen 的两项 F1；<time class="recording">48:48</time> 框住误报列，转看代价。</p>
</div>
</section>

真正的问题是，拿这些合成数据训练有没有用？两个开放模型都有改善。先看 F1，像下面这一组，从大约六十到了六十七。然后我想请大家把目光挪到**误报**这一列。

Qwen 从 56% 降到约 50%，听上去很好。可这也意味着，模型提供的帮助大约有一半被拒绝。请记住，这已经是微调**以后**的数。它仍然很高。要在恰当的时候给恰当的帮助，真不容易。

<h3 id="labels" tabindex="-1"><time class="recording">49:16</time>–50:47　把打开 AI 工具的一刻当成标准答案，合理吗？</h3>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 一条建议拆成两道题"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 44：When to assist · How to assist。一条建议拆成两道题" /></figure>
<span lang="en">When to assist · How to assist</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">49:19</time></div></header>
<div>
<h4 id="p44-title">一条建议拆成两道题</h4>
<p>两题都给定用户 U 和截至当前的观察 O<sub>1:t</sub>。第一题问何时帮忙，B<sub>t</sub> 只能是 0 或 1，按准确率、精确率、召回率等评价。</p>
<p>第二题问给什么内容，C<sub>t</sub> 落在候选表达空间中。先看意图有没有对上，再看语义相似度。答对“现在该帮”，不意味着知道“具体帮什么”。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">49:31</time> 红笔在时机的三个分类指标下划线。</p>
</div>
</section>

也可以给时机和内容分别打分。比如每个时刻都问一次：现在适合提供帮助吗？这就成了一个分类问题，可以数准确率、精确率、召回率。再问该怎么帮，考察内容是否符合当时的情形，意图是否相同，语义是否接近。这样拆开才有具体可量的东西。

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 最高的两个分数来自同一行吗？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 45：Results on When / How to Assist。最高的两个分数来自同一行吗？" /></figure>
<span lang="en">Results on When / How to Assist</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">50:01</time></div></header>
<div>
<h4 id="p45-title">最高的两个分数来自同一行吗？</h4>
<p>表中 GPT-4o-mini、Qwen3-Max、DeepSeek-V3.2、Qwen3-VL-Plus 各比较零样本、思维链（CoT）与自一致性三种方法。左边四列评时机，右边两列评内容。</p>
</div>
</div>
<p>GPT-4o-mini 配 CoT 的时机召回率为 99.5%，精确率 55.6%，F1 为 71.3%，但意图准确率 30.5%。DeepSeek-V3.2 配 CoT 也有 71.3% 的时机 F1，意图准确率 35.0%。</p>
<p>意图最高的 Qwen3-Max 配 CoT 为 38.2%，语义相似度 0.305，时机 F1 反而只有 65.4%。Qwen3-VL-Plus 配 CoT 也有 0.305 的相似度，但意图只有 34.4%。不同任务、不同指标，不能把 71.3 减去 38.2 当成同一指标的降幅。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">50:10</time> 先圈左侧时机指标；<time class="recording">50:17</time> 再圈右侧内容指标。</p>
</div>
</section>

又是一大张表。别急着逐个读数，先对比两块：决定什么时候帮，很多数在六七成；决定怎么帮，最好的意图准确率也只有约 38%。

更棘手的是，这套设置把一个人**实际打开 AI 工具**的瞬间当作真值。要是早两分钟、三分钟就来提议，他会欢迎吗？晚一分钟呢？那一次打开工具的记录，并没有告诉我们这条界线该划在哪儿。

## Coco：从没有开口的时刻学习

<h3 id="coco" tabindex="-1"><time class="recording">50:47</time>–52:15　观察可以常开，执行也要常开吗？</h3>

最后拿一个系统把这些东西合在一起，叫 Coco。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 从一次查询到跨应用、跨天的上下文"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 46：Case Study · Coco。从一次查询到跨应用、跨天的上下文" /></figure>
<span lang="en">Case Study · Coco</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">50:53</time></div></header>
<div>
<h4 id="p46-title">从一次查询到跨应用、跨天的上下文</h4>
<p>图按“看得见什么、何时给帮助、范围多大”比较三列。Google AI Overview 示例跟着一次搜索；Microsoft Copilot 示例在某个应用里等用户调用。</p>
<p>Coco 这列连起浏览器、对话、文档和表格，希望跨任务、跨时间观察后选时机。这是图中选取的交互方式，不是对各产品全部能力的断言。</p>
</div>
</div>
</div>
</section>

它跟着人在电脑上跨应用做事，也许看了好几天。到了哪一刻，手边背景才足够支持一次主动帮助？这里有个很有意思的双智能体设计。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 观察者和执行者不是同一份工作"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 47：Observer Agent · Execution Agent。观察者和执行者不是同一份工作" /></figure>
<span lang="en">Observer Agent · Execution Agent</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">51:19</time></div></header>
<div>
<h4 id="p47-title">观察者和执行者不是同一份工作</h4>
<p>左边跨应用、标签和活动的背景进入设备端观察者。黑框列出它要更新的观察、当前意图、为什么是现在、需不需要支持。</p>
<p>右侧执行者按需被触发，并可取回所需背景。底部接受、忽略、修改三类反应回到观察者。触发执行模块与批准某一项外部操作仍是两道关。</p>
</div>
</div>
</div>
</section>

先分成两份工作。观察者常驻在本地电脑上，学习发生了什么，建立用户模型，也学何时触发支持。执行者等有需要再启动，可以放在服务器上。两边的分工很清楚。执行者做了事，人可以继续和它互动；互动产生的反馈又回到设备端，改进观察者。

<h3 id="two-signals" tabindex="-1"><time class="recording">52:15</time>–53:01　用户没点按钮，还有什么信号？</h3>

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 什么时候需要把“没说话”记成一次错？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 48：Observer learning · User reactions。什么时候需要把“没说话”记成一次错？" /></figure>
<span lang="en">Observer learning · User reactions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">52:16</time></div></header>
<div>
<h4 id="p48-title">什么时候需要把“没说话”记成一次错？</h4>
<p>纵轴上方有需要，下方没需要；横轴右侧主动提议，左侧保持沉默。右上是帮对了，右下是多嘴；左上漏掉机会，左下才是正确安静。</p>
<p>点赞、点踩、回应或关掉、改写提示，都是线索。助手沉默后用户自己来求助，可能提示刚才漏报。没有反馈并不能证明没人需要。</p>
</div>
</div>
</div>
</section>

第一类是人怎样回应。喜欢吗？不喜欢？根本没理会？有时人会先改你提的那段话再用。把前后两版一比，改了什么也能帮你了解这个人。

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 从长工作流里找短暂的可帮时机"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 49：Observer learning · Workflow analysis。从长工作流里找短暂的可帮时机" /></figure>
<span lang="en">Observer learning · Workflow analysis</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">52:39</time></div></header>
<div>
<h4 id="p49-title">从长工作流里找短暂的可帮时机</h4>
<p>上面连续色块表示工作阶段，下面细窄的标记表示可能需要支持的窗口；图例区分执行、判断、学习、注意力与优先级、动机与状态等需求。</p>
<p>示例是手动把 12 份供应商 PDF 的总额抄进表，可以提议提取供应商、日期、总额，再抽两行回查。重复操作是线索，不是自动交接的授权。</p>
</div>
</div>
</div>
</section>

另一类是去看整段工作过程。这个时候对方可能进入了很专注的状态，一点也不想被打断。换个时候，他似乎卡了很久，倒可能需要帮助。通过分析工作流，模型就有机会看出这种差别。

<h3 id="d03" tabindex="-1"><time class="recording">53:01</time>–53:43　演示：文档里同样有个空缺，该不该帮写？</h3>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 一周后，时机的代理指标怎样变了？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 50：Coco · Timing appropriateness。一周后，时机的代理指标怎样变了？" /></figure>
<span lang="en">Coco · Timing appropriateness</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">53:01</time></div></header>
<div>
<h4 id="p50-title">一周后，时机的代理指标怎样变了？</h4>
<p>左图静帧只剩文档里有待补处、是否提议的两端。右侧是 10 人一周试用，宏平均 F1 代理值由 0.199 到 0.515。变化为 0.316，后者约为前者的 2.59 倍。</p>
</div>
</div>
<p><strong>项目页补充：</strong>点赞算有用，点踩或关掉算不受欢迎，沉默后用户主动问算一次漏掉的机会。先各自算 F1 再平均。没开口求助的人也可能需要帮助，漏报会被低估。图左动画讲一位作者的例子，不是十个人都学到了同一条规则。</p>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">53:03</time> 第 2 天，起草建议获正反馈；<time class="recording">53:09</time> 同样的空缺，通读时得到负反馈；<time class="recording">53:11</time> 第 5 天分出填空与通读；<time class="recording">53:21</time> 整合已验证内容时，代写又收到负反馈；<time class="recording">53:25</time> 第 7 天，整合材料时安静；<time class="recording">53:29</time> 创作时才提议；<time class="recording">53:33</time> 动画循环回第 2 天。</p>
</div>
</section>

十个人用了一周。按这项研究判断时机好坏的代理指标，F1 从大约 0.2 跳到 0.5，变化很大。请看左边的演示。Coco 看你怎样使用电脑，你也许正在改一个文档。它决定是否出声，之后再从你怎样回应它，调整第二天、第三天以后的互动。

> **按录像里的日期读动画**　不要把老师顺口举的天数当成画面标签。53:01 第 2 天，同是看见文档里的 TODO，一次问要不要先写一稿获得正反馈，另一次用户正在通读，提议反而被否定。53:11 第 5 天分出两条路：正在填空就问，通读时安静。可是“填空”也会猜错：整合已经核实过的材料时，用户未必要它代写。
>
> 53:23 到第 7 天，填空这一路再次分叉。创作新内容可以问要不要一个开头；整合核实过的内容就别插嘴。53:33 短片回到第 2 天。右边的两根统计柱没有跟着动画每天重新计算。

## 开放到哪一步，决定了谁承担风险

<h3 id="trust" tabindex="-1"><time class="recording">53:43</time>–55:14　如果不认识研究者，你还会装这个助手吗？</h3>

我们已经看过，给了更多上下文，智能体能做些什么，又可以怎样评价它的主动性。现在回到大家的问题：哪些东西我们愿意让它看？哪些东西又愿意让它用？

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 刚才那些输入，你到底肯让它看多少？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 51：Overview · Privacy and open questions。刚才那些输入，你到底肯让它看多少？" /></figure>
<span lang="en">Overview · Privacy and open questions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">53:43</time></div></header>
<div>
<h4 id="p51-title">刚才那些输入，你到底肯让它看多少？</h4>
<p>最后一项转粗。前面的实验展示扩大上下文能带来的能力，接下来要把“可以看见”“可以拿来判断”“可以说给谁听”分别讨论。</p>
<p>从这张提纲开始，录像投影可见的页脚号比官网 PDF 物理页号大 2，此处画面标 53。下文的 PPT 链接一律按 PDF 编号。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 没这层信任，我就不会装"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 52：Privacy as Contextual Integrity。没这层信任，我就不会装" /></figure>
<span lang="en">Privacy as Contextual Integrity</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">54:13</time></div></header>
<div>
<h4 id="p52-title">没这层信任，我就不会装</h4>
<p>一位受试者直言：要不是认识并信任研究者，自己根本不会安装这个系统。愿意试用的人已经经过了一轮筛选。</p>
<p>左下是 Helen Nissenbaum 关于情境完整性的文章。右下把审计插在观察与建模之间，红色区域挡住不合适的更新。不是“能读到就都要记，再在回复时删几个词”。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">54:24</time> 下方出现论文和审计示意。</p>
</div>
</section>

前面某项研究里有个用户说，如果不是因为认识我们、信任我们，绝不会装这东西。这就是矛盾所在。你给模型的信息更多，它可能更懂你、更好用；与此同时，更多私人资料暴露了。

可以用一个叫**情境完整性**的框架理解隐私。一些信息只适合特定对象，有些信息在这个场景下根本不该用。信息究竟该怎样流动，得放回具体关系里看。审计可以叫系统不要观察某些东西、不要使用某些线索、不要把某些依据写进输出。

<h3 id="bystanders" tabindex="-1"><time class="recording">55:14</time>–57:04　我的同意能代表同一场会议里的所有人吗？</h3>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 出发点是关心，为什么仍可能失礼？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 53：Privacy · Issues。出发点是关心，为什么仍可能失礼？" /></figure>
<span lang="en">Privacy · Issues</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">55:19</time></div></header>
<div>
<h4 id="p53-title">出发点是关心，为什么仍可能失礼？</h4>
<p>课件用 Muse 的消息举例：节日前夕，助手主动说起对方失去父亲后的处境，还提及当天的悼念活动。语气是在安慰，却涉及不一定愿意被主动提起的私事。</p>
<p>左列依次列出情境、持续观察、旁人资料、敏感推断、未经请求的披露、提示注入。单凭右侧截图不能断定信息怎样取得、是否属实或究竟转发给了谁。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">55:41</time> 从右侧的消息转到左侧六类风险。</p>
</div>
</section>

前几天在 X 上有人分享了这个例子。Muse 想主动给用户一点建议，结果并不合适，引起不少争论。

有些信息父母可以知道，同学却未必该知道。常开观察又会碰到屏幕、消息、日程、位置。再想想旁人的数据：Slack 里和你聊天的是朋友，视频会议里还有其他参与者。就算你同意了，他们需不需要同意？

还有敏感推断。模型知道一些与你的健康或财务相关的事，该不该主动帮？界线在哪里？我们讲过安全风险，可能有恶意影响，也可能没有人要求它披露，它却主动说了。提示注入是一类问题，选错对象、给错收件人也是。我把刚才那个例子放在受众和接收者是否合适这一类来谈。

<h3 id="protect" tabindex="-1"><time class="recording">57:04</time>–58:41　每一种风险，有没有对应的减法？</h3>

跟看待别的 AI 进展一样，我们既想利用它的长处，又得正视局限，才有希望设计出相应的缓解办法。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 把防护放在相应的环节"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 54：Privacy · Mitigations。把防护放在相应的环节" /></figure>
<span lang="en">Privacy · Mitigations</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">57:20</time></div></header>
<div>
<h4 id="p54-title">把防护放在相应的环节</h4>
<p>左列每项风险对照蓝框中的一条办法：核对信息流是否合乎情境；减少采集、尽量端侧处理；遮去第三方资料；敏感主题先让本人选择加入；分享前确认；把不可信内容与控制指令隔离。</p>
<p>红框只强调接下来要深入讲的本地采集。它不解决其他五行；即使全在设备上做推断，写给谁、显示在哪块屏幕上仍然重要。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">57:26</time> 蓝框中出现对应措施；<time class="recording">58:41</time> 突出最小化、端侧采集；<time class="recording">1:00:05</time> 从计算架构回翻至红框。</p>
</div>
</section>

隐私难就难在依情境而定，那就检查情境完整性，改变不合适的信息流。不放心持续观察，就只采非常有限的信息，让采集和处理尽量留在设备上。涉及旁人，可以先移除第三方资料。敏感推断的控制权可以交还用户，让他们选择参加或退出。担心无意披露，分享前就找用户确认。至于提示注入，前面已经谈过隔离和防护。

有这些问题，不等于技术就不能用。更好的问法是：对这一种具体风险，有什么办法？可以把边界画在哪儿？

<h3 id="compute" tabindex="-1"><time class="recording">58:41</time>–1:00:09　“观察在本地”到底是哪部分在本地？</h3>

剩下两分钟，挑刚才的一种办法往下看，就是设备端运行。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 两个首词时间，分别在测什么？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 55：On-device compute · Coco deployment。两个首词时间，分别在测什么？" /></figure>
<span lang="en">On-device compute · Coco deployment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">58:50</time></div></header>
<div>
<h4 id="p55-title">两个首词时间，分别在测什么？</h4>
<p>标题给的是 DGX Spark 上 Qwen3.5-35B-A3B-FP8 的部署结果：首个词元等待时间（TTFT）约 2.8 秒，总延迟约 7.5 秒。项目说明给出的均值分别为 2.831 和 7.518 秒。</p>
</div>
</div>
<p>下方是另一组<strong>工作负载回放</strong>。左图比较相邻候选帧与上次保留帧，像素变化小的可以跳过，相关动作带到下一张保留帧；前台观察优先于后台学习。右图灰色为普通部署，绿色为优化部署。</p><table>
<thead><tr><th scope="col">模型与设备</th><th scope="col">TTFT（秒）↓</th><th scope="col">KV 缓存命中率 ↑</th></tr></thead>
<tbody>
<tr><td>9B · RTX 5090</td><td>0.96 → 0.55</td><td>27.1% → 45.2%</td></tr>
<tr><td>35B · DGX Spark</td><td>1.75 → 0.94</td><td>26.7% → 45.2%</td></tr></tbody>
</table>
<p>命中率越高，可复用的计算越多。柱图里的 0.94 秒与标题的 2.8 秒不是同一测量，不能拿这两个值相除声称提速了多少倍。</p>
</div>
</section>

前面那个 Coco 可以在 DGX Spark 上做这种深度个人化。要特别说明，留在本地的是观察者。需要更强的执行者时，仍然可以调用外部 API 或别的模型。看图，优化后第一个词元来得更快，也能复用更多先前的计算。

> **项目页补充**　回放基准、DGX Spark 的部署均值和十人研究不是一次测量。项目页“一周试用”写的是观察者用 9B 模型和 RTX 5090。不能把 DGX Spark 的延迟当成十位用户各自的实测等待时间。

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 一张本地 GPU 如何兼顾观察与学习？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 56：Execution Manager · Memory Manager。一张本地 GPU 如何兼顾观察与学习？" /></figure>
<span lang="en">Execution Manager · Memory Manager</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">59:22</time></div></header>
<div>
<h4 id="p56-title">一张本地 GPU 如何兼顾观察与学习？</h4>
<p>上方两类请求进入执行管理器，切换推理与训练模式；显存管理器协调保留、释放与移回。下方左边是运行时与优化算子，中间是模型权重、KV 缓存和训练状态，右边是主机内存。</p>
<p>推理时可以把暂时不用的训练状态搬到主机，恢复训练时再搬回来。这里共享 GPU 的是观察者的推理和训练，不是强制外部执行者也挤在同一台电脑上。</p>
</div>
</div>
</div>
</section>

再往系统底层走。在本地观察、外部按需执行的分工下，本地还有推理和训练两项工作，都想用 GPU。执行管理器可以让它们轮换。轮到推理，把训练状态先移到主机内存；继续训练，再把状态取回来。这样就能兼顾设备端运行和经常要响应的观察负载。

> **画面 · 1:00:05**　短暂回翻到[第 54 页红框](#/c/stanford-cs329z-2026/lec/lec19?v=draft&section=p54)，重新强调最小化和本地采集，随后进入总结。

<h3 id="closing-questions" tabindex="-1"><time class="recording">1:00:09</time>–1:01:49　付电费的人、用助手的人、从推荐中获益的人相同吗？</h3>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 再走一遍，从信号到打断"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 57：Summary · Timing is the hard part。再走一遍，从信号到打断" /></figure>
<span lang="en">Summary · Timing is the hard part</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:00:10</time></div></header>
<div>
<h4 id="p57-title">再走一遍，从信号到打断</h4>
<p>事件、计时器或屏幕变化带来观察；GUM 把观察变成可修订的命题；规律性强的行为更有希望被预测。</p>
<p>知道得多，仍要判断何时帮才有用。更丰富的上下文既可能提高帮助质量，也扩大暴露面。录像用绿色勾逐项列出，PDF 改用深红色。</p>
</div>
</div>
</div>
</section>

回头看，主动式助手是一个令人兴奋的新方向，也带着一串麻烦。恰好可以把这门课讲过的许多东西串在一起。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 它替谁作决定？"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 58：Open Questions · Whose agent is it?。它替谁作决定？" /></figure>
<span lang="en">Open Questions · Whose agent is it?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:00:36</time></div></header>
<div>
<h4 id="p58-title">它替谁作决定？</h4>
<p>前两问是何时打断、怎样验证有用。再问该记什么、忘什么、什么从一开始就不该用，以及怎样安全行动。</p>
<p>后三问把范围扩大：常开的成本谁负担？平台若希望提高活跃度或销售额，助手到底为谁服务？出现在聊天、日程和画面上的其他人又该怎么办？</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">1:00:50</time> 加上记忆与安全两问；<time class="recording">1:00:58</time> 再问可负担性；<time class="recording">1:01:21</time> 切回时已列平台动机；<time class="recording">1:01:35</time> 最后加入旁人的处境。</p>
</div>
</section>

我想用几个开放问题收尾。什么时候值得主动打断？怎么知道真的帮上了忙？什么应该保留，什么应该忘掉，哪些资料根本不该使用？又怎么安全地替人行动？

常开真的负担得起吗，谁负担得起？今天没深入讲内存、电池和其他硬件问题。假如每个人将来都有这样的个人助手，我们怎样才能让更多人用得起？

再问一句，**这究竟是谁的助手？** 平台也许有自己的动机，比如让你使用得更久、买得更多。使用和设计助手时，这些都绕不过去。聊天、日程、屏幕里的旁人也处于被观察的位置，我们必须想办法把他们考虑进去。

<h3 id="goodbye" tabindex="-1"><time class="recording">1:01:49</time>–1:02:09　今天这一讲，也是整门课的终点</h3>

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 课程结束，问题留给设计者"><img src="../../sources/rebuild/lec19/originals/cs329z-19-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Diyi Yang · PPT 59：Congrats on finishing CS329Z。课程结束，问题留给设计者" /></figure>
<span lang="en">Congrats on finishing CS329Z</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture19.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:01:51</time></div></header>
<div>
<h4 id="p59-title">课程结束，问题留给设计者</h4>
<p>彩纸背景是整门课的结课致意。原片随后切回讲台，老师向大家道谢；没有在此处给七个开放问题逐一公布标准答案。</p>
</div>
</div>
<p class="text-sm text-ink-2"><strong>看画面：</strong><time class="recording">1:01:52</time> 彩纸上开始出现祝贺文字；<time class="recording">1:01:58</time> 切回讲台致意。</p>
</div>
</section>

到这里，今天的课和 CS329Z 都结束了。祝贺大家完成这门课，也谢谢大家参与。

> **片尾**　1:02:03 起原站面板没有新的发言文本，1:02:04 讲台淡出，1:02:05 起回到 Stanford Engineering 字标。

## 引用与来源

- Diyi Yang，[Stanford CS329Z · Fall 2026](https://cs329z.stanford.edu/)，12 月 2 日 Proactive Agents；[英文课件，按 PDF 物理页定位](https://web.stanford.edu/class/cs329z/slides/lecture19.pdf)。产品月份、历史归属、Lu 等与 Tang 等的图表按课件译述；未将图中产品能力视为实测。第 24 页示意署名 Omar Shaikh。
- 原讲：Stanford Online，Proactive AI Agents: When Should AI Act on Its Own?，平台标题 Lecture 16，本站按课表排第 19 讲。按原站英文面板和实播画面独立译述，抽对常青藤名校课的 BV19oWg67EKK 第 19 P 双语硬字幕。两站名义时长相差一秒，不把转载当成官方时钟。未逐句另作听写。课程公告所列短讲未收录。
- 指定阅读：Omar Shaikh 等，[Creating General User Models from Computer Use](https://arxiv.org/abs/2505.10831v1)，2025，§4.3 式 1–4、§5 图 4 与修订机制、§6 表 1 和图 5–6、§7–8 审计局限与试用。引用固定预印本，页码不与会议版混用。
- 课表选读：Omar Shaikh 等，[Learning Next Action Predictors from Human-Computer Interaction](https://arxiv.org/abs/2603.05923v1)，2026，§3.3 手机子样本、§4.1–4.2 检索与奖励、§5–6 实验切分和表 3–5。[OpenClaw](https://github.com/openclaw/openclaw) 是另一个选读入口；网关与按需推理部分按课堂场景说明，不是对当前仓库的实现审计。
- 图表补充：第 8 页链接指向 Valerie Chen 等，[Need Help? Designing Proactive AI Assistants for Programming](https://arxiv.org/abs/2410.04596)，编程助手实验，柱高按课件读图。第 46–50、55–56 页对照 Yijia Shao 等，[Deep Personalization 项目页](https://nvlabs.github.io/deep-personalization/)，2026，图 1、2、4 以及 A week with Coco，区分回放测量、现场部署均值和一周用户研究。
- 原视频、字幕、英文课件与论文插图各归权利人。未见整套公开转载授权；本页不转载视频、字幕、课堂截图或论文图，在线原页由浏览器从斯坦福官网载入。
