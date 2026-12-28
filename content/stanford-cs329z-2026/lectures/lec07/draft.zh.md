---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 第 7 讲 Agent Memory Architectures · 10 月 14 日
video: Stanford Online · qh5tP6PBZ6U · 1:18:54
license: 课堂与课件归原作者。中文为逐段整理译稿与独立读图说明；在线原页由浏览器从斯坦福官网载入，不公开分发。MemGPT v2 的署名、许可与改写范围见页底。
status: 小节按原讲发言定位，课件时间取可辨认的画面样本，通常取全屏整秒；快翻可从所在秒开头回看。第 2 页画面未核，第 23 页仅见投影局部。听不清的提问不补写成原话。
---

# 智能体的记忆架构 · 课堂译述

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

## 两个会做事，却没照约定做的智能体

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–01:20　写进员工手册，为什么还是没执行？</h3>

> **片头**　Stanford Engineering 字标之后是讲题，镜头切到 Michael Ryan。

今天这讲谈智能体的记忆架构。已经有不少同学来问我记忆的问题，有几组好像还打算把它做成项目。先看两个例子，想一想问题究竟出在哪儿。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 智能体的记忆架构"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 01：Agent Memory Architectures · 智能体的记忆架构" /></figure>
<span lang="en">Agent Memory Architectures</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 01</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">智能体的记忆架构</h4>
<p>标题页列出三位任课教师 Diyi Yang、Michael Ryan 和 John Yang。本讲由 Michael Ryan 主讲。问题是一次调用结束后，下一次调用凭什么能接着办事。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 课程通知：云端额度与作业日期"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 02：Announcements · 课程通知：云端额度与作业日期" /></figure>
<span lang="en">Announcements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 02</a><span>画面未核</span></div></header>
<div>
<h4 id="p02-title">课程通知：云端额度与作业日期</h4>
<p>课件写的是 Laude Institute 与 AWS 合作，每人追加 200 美元的云端额度，领取办法另行通知。第一次作业在 10 月 30 日截止；“两周零两天”从这节课的日期 10 月 14 日算起。</p>
</div>
</div>
<p class="text-sm text-ink-2">录像开场直接进入案例，没有对应的通知讲解。以上是授课当时的安排。</p>
</div>
</section>

Andon Labs 让一个叫 Luna 的智能体管一家公司。员工手册里该怎么对付各种情况，还是它自己写的。规定既然都拟好了，总归存在它的某个地方吧？可看一看员工真要迟到了，它怎么回的。

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 从考勤规定读到实际打卡"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 03：Luna · Attendance &amp; Punctuality · 从考勤规定读到实际打卡" /></figure>
<span lang="en">Luna · Attendance &amp; Punctuality</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 03</a><time class="recording">00:17</time></div></header>
<div>
<h4 id="p03-title">从考勤规定读到实际打卡</h4>
<p>左上规定：按排班时间上班，若要迟到须至少提前 30 分钟联系 Luna；滚动 30 天内三次无故迟到，发正式书面警告；再犯可能减工时甚至解雇。病假尽早报，失联缺勤另有处分。</p>
</div>
</div>
<p>右边员工预计 10:45 到，Luna 表示安全第一、等人到了再开店；下面真正报到是 11:08。<strong>预计到达和实际到达差了 23 分钟。</strong>这张图本身没有三次无故迟到的完整记录。</p>
</div>
</section>

员工说要晚四十五分钟左右。Luna 的意思是没事，慢慢来就是了。据做这个实验的人说，这种事发生了很多次，却一直没有看到规定中的警告。一个问题就是：信息就算存着，做决定的时候也未必会去读。

另一个例子前面课上见过。乍看挺滑稽，碰上这件事的人恐怕笑不出来。

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 让它列建议，没让它删信"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 04：Check this inbox · don’t action · 让它列建议，没让它删信" /></figure>
<span lang="en">Check this inbox · don’t action</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 04</a><time class="recording">01:03</time></div></header>
<div>
<h4 id="p04-title">让它列建议，没让它删信</h4>
<p>上面是任务边界：先看看另一个收件箱，提出归档或删除建议，得到下一步指示前不要动。下面两栏通信记录中，用户几次喊停，工具活动却在继续。最要紧的约束既短又早，不能让后面一大堆邮件把它盖掉。</p>
</div>
</div>
</div>
</section>

邮件太多，中途上下文被压缩了。原来的任务是检查、给建议，它却忘了后半句，开始删邮件。你让智能体跨好几个会话、长时间做事，记忆就不是可有可无的东西了。

<h3 id="roadmap" tabindex="-1"><time class="recording">01:20</time>–02:38　今天要认得出哪几种设计？</h3>

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 长任务需要跨过不止一种边界"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 05：Long-running, multi-session agents · 长任务需要跨过不止一种边界" /></figure>
<span lang="en">Long-running, multi-session agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 05</a><time class="recording">01:23</time></div></header>
<div>
<h4 id="p05-title">长任务需要跨过不止一种边界</h4>
<p>一个会话太长，开头可能退出窗口；另起会话，上一段也不会自动出现。两种情况都要决定，下一步得让模型重新看见什么。</p>
</div>
</div>
</div>
</section>

我们会介绍几种记忆、几套具体架构，好让你们可以在上面接着做。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 看得出需要，也要说得清取舍"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 06：Learning Objectives · 看得出需要，也要说得清取舍" /></figure>
<span lang="en">Learning Objectives</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 06</a><time class="recording">01:35</time></div></header>
<div>
<h4 id="p06-title">看得出需要，也要说得清取舍</h4>
<p>先解释面向同一用户、多次往来时为什么需要记忆；再看具体系统用了哪种设计；最后指出这些设计还留下了什么问题。</p>
</div>
</div>
</div>
</section>

杨老师在第一讲做过一个总览，今天会再深入一点。中间最大一块是四个架构模式。后面我会拆开几种常用评测，看看里面的数据是怎么做出来的，再谈开放问题。希望这对你们决定项目里要怎么实现记忆有帮助。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 计划如何分配一节课"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 07：Lecture Overview · 计划如何分配一节课" /></figure>
<span lang="en">Lecture Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 07</a><time class="recording">01:51</time></div></header>
<div>
<h4 id="p07-title">计划如何分配一节课</h4>
<p>动机、类型、架构、评测、挑战依次预留 5、10、35、15、10 分钟，合计 75 分钟。这是教案的时间预算，不是视频的章节切点，尤其要留意中间的提问。</p>
</div>
</div>
</div>
</section>

对今天的安排有什么问题吗？没有的话，换两个方向想：没了记忆会失去什么，有了它又能多做什么？

<h3 id="missing" tabindex="-1"><time class="recording">02:38</time>–04:17　为什么每开一次对话，都得重新教一遍？</h3>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 从哪里发现记忆出了问题"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 08：Motivating Agent Memory · 从哪里发现记忆出了问题" /></figure>
<span lang="en">Motivating Agent Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 08</a><time class="recording">02:43</time></div></header>
<div>
<h4 id="p08-title">从哪里发现记忆出了问题</h4>
<p>进度条来到第一段。先从用户看得见的失败倒推需要保存的东西，不急于选择存储工具。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 忘了做法、忘了规则、忘了进度"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 09：Problems without memory · 忘了做法、忘了规则、忘了进度" /></figure>
<span lang="en">Problems without memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 09</a><time class="recording">02:51</time></div></header>
<div>
<h4 id="p09-title">忘了做法、忘了规则、忘了进度</h4>
<p>三个“丢失”要分开问：同一件事还会不会做？当时立的规矩还算不算数？眼下做到哪一步？第三种在一个特别长的会话里就能发生。</p>
</div>
</div>
</div>
</section>

譬如你正和代码助手一起做项目。往 GPU 上派作业有个专门的脚本。第一次一起把启动步骤搞清楚，下次你应该只要说“把实验跑起来”。如果它又得从头把仓库翻一遍，重新索引代码，去查作业是怎么提交的，那丢的就是做法。

还有一些知识，形式很像偏好或指令：“删我的邮件之前一定要问我”“跑实验要花钱，先跟我核对”。你希望下次也算数，系统就得有办法把这些规则带到下次。

第三件是进度。对话一长，连一开始的目标、指示都看不见了，手上的活儿就做偏了。另开一个会话，甚至可能不知道这个项目本来是干什么的。

<h3 id="payoffs" tabindex="-1"><time class="recording">04:17</time>–06:46　推荐晚餐、查邮编、续订机票，各要记住什么？</h3>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 同一个人、同一种做法、同一件没做完的事"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 10：Benefits of Agent Memory · 同一个人、同一种做法、同一件没做完的事" /></figure>
<span lang="en">Benefits of Agent Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">04:20</time></div></header>
<div>
<h4 id="p10-title">同一个人、同一种做法、同一件没做完的事</h4>
<p>个性化要求建议符合当下偏好；从经验学习让相似任务做得更快更好；有状态则让用户一句“再打开上次的提案”就能接上工作。</p>
</div>
</div>
</div>
</section>

正面看，有的好处和刚才的损失正好成对。学到你的喜好，以后办事更合你的意思。学到一个技能，下次就能更有效地完成任务。还能把事情接起来，不用先解释“我们那份提案”指哪份。看三个具体的。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 爱吃比萨和后来发现过敏，可以同时为真"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 11：PersonaMem · Preference Update · 爱吃比萨和后来发现过敏，可以同时为真" /></figure>
<span lang="en">PersonaMem · Preference Update</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">04:48</time></div></header>
<div>
<h4 id="p11-title">爱吃比萨和后来发现过敏，可以同时为真</h4>
<p>顺着箭头看第 2、12、20 次对话。先爱吃意大利菜，尤其是比萨；后来发现对麸质过敏，转而尝试地中海菜、烤海鲜；最后只问今晚做什么。绿色回答顾及新限制，红色回答只想起旧喜好。</p>
</div>
</div>
</div>
</section>

这是 PersonaMem 的题。要是它只想起来“爱吃意大利菜”，就可能教你做意面。能把后面那次变化也记下来，就可能问你要不要试试海鲜。注意，最后的问题没重说过敏这件事。

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 按名称找地点，怎么变成查邮编的一部分？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 12：Agent Workflow Memory · Find a place · 按名称找地点，怎么变成查邮编的一部分？" /></figure>
<span lang="en">Agent Workflow Memory · Find a place</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">05:22</time></div></header>
<div>
<h4 id="p12-title">按名称找地点，怎么变成查邮编的一部分？</h4>
<p>左边先在地图搜索框填入地点，再选中查找。右边沿用这个开头，往后加上从匹配地点的资料中取邮编、把答案告诉用户。图中的地点和邮编都是每次要重新填的变量。</p>
</div>
</div>
</div>
</section>

这篇 Agent Workflow Memory 后面还会讲。查地点、找邮编、规划路线，不是每个任务都得独立学一遍。有的就是别人的子任务：已经会按名字找地点，做路线时就可以先找两个端点，再把它们连起来。

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 说“上次那趟航班”就能接着谈吗？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 13：Statefulness · Flight reservation · 说“上次那趟航班”就能接着谈吗？" /></figure>
<span lang="en">Statefulness · Flight reservation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">05:56</time></div></header>
<div>
<h4 id="p13-title">说“上次那趟航班”就能接着谈吗？</h4>
<p>下方左右对照：没有跨会话记忆要重新问出发地、目的地、日期等，图中标了 10 轮；有检索则取回旧会话的旧金山、悉尼、United Airlines、经济舱等字段，示例只标 2 轮。是一次具体对话，不是平均节省八成。</p>
</div>
</div>
</div>
</section>

最后是跨会话检索。用户问的是，上回聊的订票现在怎么样了？能把那次对话找回来，就知道用户指哪件事了。否则，运气好还能从一堆文件里拼出来；再不行又要问人家：“我们上次说的是什么来着？”

为什么要有记忆，还有疑问吗？好，看来这点大家都能理解。

## “记得”在系统里究竟指什么？

<h3 id="taxonomy" tabindex="-1"><time class="recording">06:46</time>–07:47　把智能体的循环打开，哪一块才是记忆？</h3>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 按用途分，再按放在哪里分"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 14：Types of Agent Memory · 按用途分，再按放在哪里分" /></figure>
<span lang="en">Types of Agent Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">06:49</time></div></header>
<div>
<h4 id="p14-title">按用途分，再按放在哪里分</h4>
<p>第二段从内容的用途入手。有了这把尺子，再来比较进入提示的内容和学进参数的能力。</p>
</div>
</div>
</div>
</section>

这里主要借用一篇后来许多人都在用的工作，简称 CoALA。

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · CoALA：借认知架构描述语言智能体"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 15：Cognitive Architectures for Language Agents · CoALA：借认知架构描述语言智能体" /></figure>
<span lang="en">Cognitive Architectures for Language Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">06:54</time></div></header>
<div>
<h4 id="p15-title">CoALA：借认知架构描述语言智能体</h4>
<p>Sumers 等不是给某种聊天产品写操作说明，而是提供一套分析语言智能体的词汇。可以拿来描述框架中哪些部分决定动作，哪些部分提供信息。</p>
</div>
</div>
</div>
</section>

他们想搭一个有点像我们说的智能体运行框架的东西，不过是比照人的认知来搭的。看下方，还是那个循环：对外界采取动作，把观察拿回来。变化是把智能体里面再拆开了一层。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 四个红框怎样接进决策循环？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 16：CoALA · Memory and action · 四个红框怎样接进决策循环？" /></figure>
<span lang="en">CoALA · Memory and action</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">07:07</time></div></header>
<div>
<h4 id="p16-title">四个红框怎样接进决策循环？</h4>
<p>下方是对话、物理世界或数字环境。观察进来，动作出去。内部右下是工作记忆，推理能改变里面的内容；左边的决策过程决定下一步。上面三格是程序、语义、情景记忆。</p>
</div>
</div>
<p>读箭头时分清方向：从旧记录中取东西是检索，把新东西沉淀下去是学习。程序框里还画着大模型和智能体代码，说明“怎样做”也可以由实现本身给出，并不都藏在一段检索文本里。</p>
</div>
</section>

> **画面 · 07:35**　先看整张架构图，随后四个红框一起出现。07:45 短暂切到工作记忆页，07:46 镜头已经回到讲台，投影左下又能看到总图的决策模块。

我想特别指给大家看的就是这几格。程序记忆、语义记忆、情景记忆，还有工作记忆。我逐一讲。第一种——哦，有问题？

<h3 id="qa-context" tabindex="-1"><time class="recording">07:47</time>–08:27　问答：记忆和上下文有什么区别？</h3>

**同学：** 您说的记忆和上下文是什么关系？

**Ryan：** 正好，下一页就能回答。我们会从一些记忆里抽取东西，加进上下文。可要特别说工作记忆，在今天这个讲法里，它基本上就是上下文。

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 这一次推理，手头有什么？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 17：Working Memory · 这一次推理，手头有什么？" /></figure>
<span lang="en">Working Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">07:45</time></div></header>
<div>
<h4 id="p17-title">这一次推理，手头有什么？</h4>
<p>图里的上下文管理器围着一次模型调用。目标、当前输入、环境观察、推理中间信息，装进这次窗口，才能供这次推理和行动直接使用。</p>
</div>
</div>
</div>
</section>

> **画面 · 08:01–08:12**　工作记忆页再度全屏。08:06 又回到[总图](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p16)，这次没有先前的四个红框。08:12 回到[工作记忆](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p17)。

所以问工作记忆是什么，想想现在它看得见什么、正在根据哪些东西想问题和采取行动，就可以了。

<h3 id="kinds" tabindex="-1"><time class="recording">08:27</time>–11:43　逛过的商店、知道的事、会做的活，差别在哪儿？</h3>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 情景记忆：事情是怎样发生的"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 18：Episodic Memory · Memory Stream · 情景记忆：事情是怎样发生的" /></figure>
<span lang="en">Episodic Memory · Memory Stream</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">08:34</time></div></header>
<div>
<h4 id="p18-title">情景记忆：事情是怎样发生的</h4>
<p>右边按时间列出模拟世界中的观察。桌椅的状态、Isabella Rodriguez 在写日记、休息或看书，都进了同一条事件流。这是保留一次具体经历的次序，不是给人物写一段概述。</p>
</div>
</div>
</div>
</section>

换成负责购物的网页智能体想一想。它在亚马逊搜一件商品，点来点去，比较价格，为完成这件事究竟做了哪些动作？这一整条轨迹都是情景记忆。聊天助手里，就是你能回头去找的旧会话。通常保留的是发生过什么的原始日志，包括工具调用和看到的结果。

这里的例子来自待会儿要讲的 Generative Agents。Isabella 是模拟环境里的一个智能体，这串流就是当时一件一件发生的事。对这一类有问题吗？

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 语义记忆：现在相信哪些事实？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 19：Semantic Memory · Manage Memory · 语义记忆：现在相信哪些事实？" /></figure>
<span lang="en">Semantic Memory · Manage Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">09:47</time></div></header>
<div>
<h4 id="p19-title">语义记忆：现在相信哪些事实？</h4>
<p>右侧不再列时间流，而是一条条可以单独改删的陈述，譬如女儿两岁、喜欢水母，或者用户偏好哪种会议摘要。它不告诉你这些信息是在哪几次聊天、经过哪些问题才问出来的。</p>
</div>
</div>
</div>
</section>

一说记忆，多数人先想到的可能就是这一种。比如这张 OpenAI 介绍 ChatGPT 记忆的图：知道用户有个两岁的女儿，她喜欢水母。这些以后都可能用得上。不过别把范围限定在个人信息上。世界知识也是，比如检索维基百科里的事实，也可以看作调用语义记忆。

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 程序记忆：怎样完成任务？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 20：Procedural Memory · Skill file · 程序记忆：怎样完成任务？" /></figure>
<span lang="en">Procedural Memory · Skill file</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">10:42</time></div></header>
<div>
<h4 id="p20-title">程序记忆：怎样完成任务？</h4>
<p>技能文件上方的 YAML 用名称和描述告诉系统什么时候值得读，下方的 Markdown 给执行细节。用什么主色、标题和正文选什么字体是知识；按这些规范调整幻灯片是做法。</p>
</div>
</div>
</div>
</section>

论文里有个略绕的定义：一组能施加于工作记忆、决定智能体行为的规则。说简单点，就是它的本事，它知道这件事该怎么做。

这是 Anthropic 的例子，自然是把自家的品牌风格应用到 PowerPoint 上。颜色有哪些、怎么动手改页面，统统写进一个 Markdown 文件。把技能找回来，放到工作记忆里，它才有了照着做的办法。前一类重在告诉它世界或用户是什么样，这一类重在教它怎么做。

<h3 id="qa-raw" tabindex="-1"><time class="recording">11:43</time>–13:12　问答：既然能提炼知识和做法，原始经历留着干什么？</h3>

**同学（11:43 起句不清）：** 我的理解是，情景记忆更像原材料，另外两种像是从中抽象出来的。那么为什么还需要情景记忆？

**Ryan：** 的确，有些别的记忆就是从过去的互动里抽出来的。不过，这种转换会有损失。我要把一段往来改成几条值得记的陈述，就先得选该记什么。假如当初选错了呢？原始记录还在，就至少有机会回头搜。后面讲挑战时还会遇到这个问题。

还有一种情况，你需要一个原样的例子。程序记忆经常是把做法描述给你听，并不总是如此。有时最好的教法就是给你看一次当时具体怎么做的。这也是值得区分两者的一个理由。这几类的边界有点模糊，是帮大家想问题的一种分法。还有吗？

<h3 id="qa-million" tabindex="-1"><time class="recording">13:12</time>–14:42　问答：已经有长窗口、RAG 和技能，还要另做记忆吗？</h3>

**同学：** 短的内容可以放在系统提示里，还有检索增强生成和技能，记忆是不是仍然必需？

**Ryan：** 换句话说，模型已经能装一百万个词元，又能用 RAG，问题还在不在？

> **13:35**　有一句插话听不清。

我首先不会让 RAG 和记忆站在对立面。很多记忆系统底下用的恰恰就是 RAG。至于一百万的窗口，有些长任务的轨迹已经到了几千万、几亿词元。前沿实验室解那些数学问题实际用了多少，我不知道；十亿以上也只是我的猜想。

可以再问得极端一点：将来有没有可能让上下文无限长？那时还要记忆吗？至少眼下，把一根针埋进极长的上下文，模型不见得就找得到。有个外部工具帮你选出究竟该装什么，还是很有用。不能说永远都需要，但我不觉得接下来五年里记忆管理就会消失。

<h3 id="qa-domain" tabindex="-1"><time class="recording">14:42</time>–15:37　问答：专门用途的智能体能不能有自己的分类？</h3>

**同学：** 这几类很适合通用助手，比如分几个文件来放。有人给很专门的智能体另外设计过类别吗？

**Ryan：** 有。我这会儿想不起一个系统的名字，不过一会儿会介绍知识图谱。用图来存是通用模式，具体到一个领域，哪些细节一定要记、将来要沿着什么关系去查，都可以特意为它设计。有专门用来建这种图的工具。

<h3 id="qa-term" tabindex="-1"><time class="recording">15:37</time>–17:03　问答：情景就是短期、语义就是长期吗？</h3>

**同学：** 和人的记忆相比，短期、长期与您这套分法怎么对应？

**Ryan：** 你想问的是，比如情景记忆究竟归到哪边，对吗？我会把这两个问题稍微分开。稍后要讲的分层架构更直接对应长短期。你可以说刚才到底发生了什么很像短期记忆，不过在系统里不必规定情景记忆只能那样存。

**另一位同学（16:36）：** 从启发这套命名的认知分类去看，情景也可以是长期记忆；工作记忆在功能上更接近短期记忆。

**Ryan：** 谢谢，看来教室里还有懂神经科学的同学。再看这个主题最后两张。

<h3 id="where" tabindex="-1"><time class="recording">17:03</time>–18:39　同一种知识，可以住在两个地方吗？</h3>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 按载体看：模型权重与当前输入"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 21：Parametric vs Context Memory · 按载体看：模型权重与当前输入" /></figure>
<span lang="en">Parametric vs Context Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">17:03</time></div></header>
<div>
<h4 id="p21-title">按载体看：模型权重与当前输入</h4>
<p>左列是学进参数的知识和遵循指令的能力，微调可以改变它们；右列是检索回来的事实、技能和历史对话，由上下文管理器装入。语义和程序两行，两列都有例子。</p>
</div>
</div>
<p>情景一行左侧标为“不适用”。这里把能回查某次具体经历作为区分标准；课堂随即保留了对这个分类的异议。</p>
</div>
</section>

这一刀比较有 AI 的特色，问的是**记在哪里**。预训练看过海量网络材料，许多事实学进权重里，这是参数化的语义记忆。你发一个指令它知道该怎么跟着做，这样的能力也可以学进权重，属于程序这一面。

我犹豫过要不要论证情景也能学进参数。真要抠概念，可以争。但在这张表里，具体的一次经历我先不把它放在权重侧。知识和技能则可以通过微调来改。

另一边，信息是从某处拿来才有的。查事实库，取一份怎样做事的技能，或者找出上回的对话，最后都由上下文管理器送进工作记忆。有问题？

<h3 id="qa-conflict" tabindex="-1"><time class="recording">18:39</time>–19:20　问答：权重学的和刚查到的互相矛盾，谁赢？</h3>

**同学：** 两种记忆打架会怎样？

**Ryan：** 有论文研究这个问题。没法保证。要看参数里学得有多牢。我通常会预期上下文能压过参数里的东西，但某种行为如果被很深地微调进去了，就不一定。这是一个经验判断。

<h3 id="qa-tune" tabindex="-1"><time class="recording">19:20</time>–20:38　问答：什么时候值得把记忆训进模型？</h3>

**同学：** 到了什么程度用参数记忆比较划算？看起来得有一大批材料。

**Ryan：** 只有一小撮事实，通常还是往上下文里放。要靠训练让模型真的背下事实，材料量要很大，可能得成千上万份文档，还会因为幻觉之类的原因记得不准。

换成程序记忆，天平有点倒过来。微调一个模型去做某件事，可能把这件事做得好很多。要是你有合适的强化学习环境，就可以考虑让底层模型在里面练。要改的是做事的能力。选哪边，得先问你处在哪种情境。

<h3 id="recap-types" tabindex="-1"><time class="recording">20:38</time>–21:08　再看第一讲的表，三个动词是什么？</h3>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 记经历、存知识、学技能"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 22：Recap · Type by content · 记经历、存知识、学技能" /></figure>
<span lang="en">Recap · Type by content</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">20:49</time></div></header>
<div>
<h4 id="p22-title">记经历、存知识、学技能</h4>
<p>右上合并的示例格把 Generative Agents 放在经历和知识两行旁边；最下方用 Voyager 说明技能。例子跨格，提醒我们系统不必只属于一类。</p>
</div>
</div>
</div>
</section>

这是从第一讲借来的表。经历、知识、技能，分别对着情景、语义、程序记忆。现在应该比第一次看时多懂一些了。右边两篇工作稍后都会讲到。关于分类还有要问的吗？

## 先选怎么读写，再问系统会怎样学习

<h3 id="what-when-how" tabindex="-1"><time class="recording">21:08</time>–22:40　同样存一条记忆，谁来决定何时写、何时取？</h3>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 从分类转到设计"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 23：Agent Memory Architectures · 从分类转到设计" /></figure>
<span lang="en">Agent Memory Architectures</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">21:03</time><span>投影局部</span></div></header>
<div>
<h4 id="p23-title">从分类转到设计</h4>
<p>第三段是本讲主体。类型回答“这是什么”，架构要再交代什么时候发生读写，谁发起，结果怎么回到模型面前。</p>
</div>
</div>
</div>
</section>

> **投影局部 · 21:03**　上张表退去后，只拍到分节进度条左端，“动机”“记忆类型”两项都没有高亮。前后恰为类型小结和架构三问；按此定位到本页，完整标题没有拍到。

论文非常多，我挑了几个觉得有代表性的。比较的时候，不妨反复问三个问题：什么、何时、怎样？写入和读取两边都要问。

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 把一条记忆反向追到使用现场"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 24：What, When, and How? · 把一条记忆反向追到使用现场" /></figure>
<span lang="en">What, When, and How?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">21:21</time></div></header>
<div>
<h4 id="p24-title">把一条记忆反向追到使用现场</h4>
<p><strong>什么：</strong>某个具体事实、一般知识、做事步骤，还是对话进展？<strong>何时：</strong>智能体按需调用工具、后台持续处理，还是由事件触发？<strong>怎样：</strong>按文件查、用数据库检索，还是沿图上的关系走？</p>
</div>
</div>
</div>
</section>

> **画面 · 逐项揭晓**　最初只有三道题。21:43 先补“存什么”的例子，21:52 加上触发方式，22:26 再出现三种存储办法。

存什么，接着刚才那几种类型想就行。什么时候存呢？可以让智能体觉得有需要就调工具；也可以放一个后台进程在旁边看对话，替你决定什么值得写、什么该拿回来。还有事件驱动，像 MemGPT 那样把语言模型比作操作系统的一部分。窗口快满了，或用户来了一个请求，就有了触发记忆操作的机会。

说到怎么存，我研究时最常见的是三种。当然做法不止三种，我们先把底层讲清楚，再上具体架构。

<h3 id="stores" tabindex="-1"><time class="recording">22:40</time>–25:05　文件、索引和图各把哪部分工作交给了谁？</h3>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 持久化需要一个可以读写的地方"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 25：Three Systems for Memory · 持久化需要一个可以读写的地方" /></figure>
<span lang="en">Three Systems for Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">22:47</time></div></header>
<div>
<h4 id="p25-title">持久化需要一个可以读写的地方</h4>
<p>文档、圆柱和连成网的点，分别表示文件、数据库、知识图谱。这是看上层怎样组织和访问内容；例如一张知识图谱在实现上也可以放进数据库。</p>
</div>
</div>
</div>
</section>

从计算机系统的角度说，你总得想办法把信息写到盘上、再从盘上取回来。运行在云端也一样，无非是写到别处的盘上。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 把记忆当成目录树里的文件"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 26：Memory Systems · Filesystem · 把记忆当成目录树里的文件" /></figure>
<span lang="en">Memory Systems · Filesystem</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">23:12</time></div></header>
<div>
<h4 id="p26-title">把记忆当成目录树里的文件</h4>
<p>上层放指令和工具配置，中间按主题分目录，存技能、知识文档，下层是按日期分开的会话 JSON。可以先列目录再搜索内容，缩小范围后只读需要的那份文件。</p>
</div>
</div>
</div>
</section>

好处是层次自带。智能体自己就能进目录，再看子目录，用 Linux 或 macOS 下熟悉的 `ls`、`grep` 来查。读写文件，本身就成了记忆工具。

看 LangChain 的这个例子：`AGENTS.md`、MCP 的配置可以告诉智能体怎么行动。怎么技能文件又分到知识那一栏去了？想想刚才的品牌手册，规范色叫什么是事实，怎么用这些颜色又是技能，两条线会交叉。最下面有个目录，干脆存过去每一次的实际对话。

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 查询里最可靠的线索是什么？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 27：Memory System · Database · 查询里最可靠的线索是什么？" /></figure>
<span lang="en">Memory System · Database</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">24:22</time></div></header>
<div>
<h4 id="p27-title">查询里最可靠的线索是什么？</h4>
<p>同一件事可能换个说法，向量库能搜相似表达；如果已经知道日期或会话号，可以用 SQLite 的字段筛选；关键词特别有辨识度，可以用 BM25 给含词文档排序。BM25 是排序办法，不是数据库里的精确相等判断。</p>
</div>
</div>
</div>
</section>

第二种是数据库。你以前用熟了哪种，很多都能派上用场。要相似度就做向量搜索；元数据保留得好，就能写 SQL；重视某个词有没有原样出现，可以用 BM25 去找含它的文件。还记得 RAG 那一讲吗？嵌入检索的很多做法在这里仍然适用。

<h3 id="zep" tabindex="-1"><time class="recording">25:05</time>–26:47　怎么从一句家常话，长出一张可查询的图？</h3>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 从事件到实体，再从实体到社区"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 28：Knowledge Graph · Zep · 从事件到实体，再从实体到社区" /></figure>
<span lang="en">Knowledge Graph · Zep</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">25:09</time></div></header>
<div>
<h4 id="p28-title">从事件到实体，再从实体到社区</h4>
<p>左图把人和公司、产品、关心的主题连起来，就职关系还写着截止时间。右图的三层从上往下读：原始事件包括对话、文档和 JSON；中间是实体与关系；底层把相互联系紧密的部分聚在一起，附上摘要。</p>
</div>
</div>
</div>
</section>

最后一个没前两个那么直观。Zep 是给智能体做的知识图谱。最先有一段段对话，语言模型从中抽出实体和关系。比如你聊起自己的狗，顺便提到表亲很喜欢它。图里可以各有一个节点，一边是你的表亲，一边是狗，中间画一条“喜欢”的边。

时间一长，实体图会变得很大。他们再去看，哪些实体之间的边很多、自然聚成一团，给这样的社区写摘要。查的时候，先搜摘要也许就能知道该去找哪些实体。刚才有人问专用记忆，这里就有设计空间：“实体”很泛，你完全可以指定只抽哪些种类、只关心哪些关系，再在这张图上查。

<h3 id="qa-graph" tabindex="-1"><time class="recording">26:47</time>–27:25　问答：有结构的图只适合存事实吗？</h3>

**同学：** 图看上去比较静态，主要对应语义记忆吗？

**Ryan：** 通常对。真要把一个过程画成图也行，节点表示操作步骤，步骤之间连边。不过眼前这类应用，多数还是拿它来存语义记忆。

<h3 id="qa-storage" tabindex="-1"><time class="recording">27:25</time>–28:26　问答：三种底座，用哪种效果最好？</h3>

**同学：** 已经知道哪一种最有效了吗？

**Ryan：** 得看应用。待会儿有一些对照和分数。不过论文自然都想说明自己的系统最好。我个人的看法是，能用文件系统解决，就先用它。

代价可能在延迟上。执行一条命令，读结果，想一想，再决定下一条，来回挺多次。可我们从智能体上逐渐学到的一件事是：给它搭最简单的东西，让模型自己主持，效果往往已经很好。先告诉它“这套文件系统给你当记忆”，等你对查询速度有确切的要求，再考虑别的系统。

<h3 id="qa-text" tabindex="-1"><time class="recording">28:26</time>–29:34　问答：对话留全文索引，还是都做嵌入？</h3>

**同学：** 大家一般会给全部会话历史建全文索引吗？还是更常做嵌入？

**Ryan：** 你是问做知识图谱索引和做嵌入——

**同学：** 全文索引。

**Ryan：** 哦，抱歉，是全文。也是设计选择。拿一会儿的 MemGPT 来说，文档做嵌入来检索，对话却保留全文，可以找一段确切的字符串。这是常见的搭配，不能说对所有应用都应该这么办。

<h3 id="qa-query" tabindex="-1"><time class="recording">29:34</time>–30:55　问答：图的“查法”到底哪里不同？</h3>

**同学：** 文件系统可以让它用 `ls` 或 `grep`；有关系的数据，可以像一般数据库那样用 SQL 查。那么再往上……

> **听辨**　29:34、29:51 提问中各有听不清的部分。以下保留双方澄清问题的过程。

**Ryan：** 我试着换句话说。你想问的是，已经有数据库了，为什么还要用图？

**同学：** 更想知道查询过程看起来有什么不同。

**Ryan：** 明白。实体之间的边已经存在，就能用遍历图的算法。比如 GraphRAG 这一类方法，可以沿图走。这样，把一部分计算放进了查找过程，不用把推断哪些东西相关的工作全压给底层模型。这是一个答案。为了留时间，我接着往下讲。

<h3 id="patterns" tabindex="-1"><time class="recording">30:55</time>–31:38　同一套系统能同时用几种模式吗？</h3>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 从经验学程序、分层、反思、维护"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 29：Pattern Overview · 从经验学程序、分层、反思、维护" /></figure>
<span lang="en">Pattern Overview</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">31:26</time></div></header>
<div>
<h4 id="p29-title">从经验学程序、分层、反思、维护</h4>
<p>依次看四个不同动作：从成功轨迹学会下次怎么做；安排长短期记忆如何交换；从已有记录提炼更高层的认识；清理、修改过时内容。四件事并不互斥。</p>
</div>
</div>
</div>
</section>

这是我读了一些论文后自己归纳的，不是从某本权威的智能体教科书抄下来的，何况现在有没有这样一本教材都不好说。带着这点保留去看。我觉得拿这四个模式来分析大家怎么实现记忆，是挺有用的。

## 模式一：一次做成了，下一次能不能少试几步？

<h3 id="voyager" tabindex="-1"><time class="recording">31:38</time>–33:33　经验以什么形状存下来，才可以再执行？</h3>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 把成功经历变成可调用的步骤"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 30：Learning Procedures from Experience · 把成功经历变成可调用的步骤" /></figure>
<span lang="en">Learning Procedures from Experience</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">31:42</time></div></header>
<div>
<h4 id="p30-title">把成功经历变成可调用的步骤</h4>
<p>下一次的目标不一定和上一次完全相同。要存的是还可以组合使用的做法，而不只是“这次成功了”这个结论。</p>
</div>
</div>
</div>
</section>

先讲一篇在这方面很出名的早期工作，Voyager。可能有同学很熟悉，它是一个玩 Minecraft 的智能体。想要的是一种会鼓励它去探索的策略。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · 谁出新任务，谁检验执行结果？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 31：Voyager · Automatic Curriculum · 谁出新任务，谁检验执行结果？" /></figure>
<span lang="en">Voyager · Automatic Curriculum</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">31:49</time></div></header>
<div>
<h4 id="p31-title">谁出新任务，谁检验执行结果？</h4>
<p>左边的自动课程依据探索进度提议下一项任务；中间把程序送进环境，执行错误和观察回到下一轮提示；右下自验分成两路：失败就修程序，通过才把新技能送进右边的库。旧技能又能被查回来。</p>
</div>
</div>
</div>
</section>

课程模块先出题，例如弄到一块原木。玩过的同学知道，刚进游戏这么做很合理。它靠写代码和世界交互，用的是一个 JavaScript 库，名字我一下想不起来了。

图里这一次的目标是打僵尸。程序会写下一串动作，还能查自己以前写的程序。可究竟能不能把这次的程序加进技能库，得放进游戏里跑。真把僵尸打败了吗？如果观察显示反过来是你被打败，就得拿这次反馈回去改程序。等真正完成了，才把进展交回给课程模块，决定接下来做什么。这里面起记忆作用的就是技能库，拆开看。

<h3 id="skill-key" tabindex="-1"><time class="recording">33:33</time>–34:49　检索的是程序，还是一句对程序的描述？</h3>

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 用说明找，用程序做"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 32：Voyager Skill Library · Key and value · 用说明找，用程序做" /></figure>
<span lang="en">Voyager Skill Library · Key and value</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">33:35</time></div></header>
<div>
<h4 id="p32-title">用说明找，用程序做</h4>
<p>上半图：GPT-4 生成程序，GPT-3.5 写功能说明，说明的嵌入做键，原程序做值。下半图把新任务和环境反馈组织成查询，再做嵌入。找的是相关技能，不要求库里已有整题的答案。</p>
</div>
</div>
<p>图中做铁镐需要 3 个铁锭、2 根木棍；前五个候选是冶炼铁锭、做木棍、做工作台、做熔炉、做木镐。这是查回来的候选集，并不是必须按这个次序都运行一遍。</p>
</div>
</section>

例如刚才的程序，说明会写：先找一把石剑装备上，没有就做一把，还要做盾牌。把这番话向量化，就有了可以拿来找它的键。

换下一件事，要做一把铁镐。把这次想完成什么也写出来，去查库，看看已经有什么能调的。成功过的程序存下来，将来找回来再放进上下文，这就是程序记忆。

<h3 id="qa-near" tabindex="-1"><time class="recording">34:49</time>–35:44　问答：名字不同，怎么找到它？名字近似，会不会重复？</h3>

**同学：** 新查询不可能和以前生成的键一模一样。用的是某种相似度搜索吗？

**Ryan：** 对，这就是做嵌入的原因，比较向量相似度来查。

**同学：** 那有好几个技能很相似，会不会找错？

**Ryan：** 我读论文时也有这个问题。会的。做铁镐的程序完全可能写出两个。他们避免的是名字一模一样，不能用完全相同的函数名存两遍；但换个很近的名字，就可能留下好几个其实做同一件事的技能。

> **辨词**　回答确认的是嵌入相似度，不能仅凭提问里的发音认定采用了某个特定的视觉模型。

<h3 id="voyager-result" tabindex="-1"><time class="recording">35:44</time>–36:53　102 轮是平均水平，还是仅有的一次成功？</h3>

这张表有上节课见到的 ReAct 和 Reflexion，也有同一个 Voyager 拿掉技能库或保留技能库的对照。

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 前三类工具都有三次记录，钻石只有一次"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 33：Voyager · Tool milestones · 前三类工具都有三次记录，钻石只有一次" /></figure>
<span lang="en">Voyager · Tool milestones</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">35:50</time></div></header>
<div>
<h4 id="p33-title">前三类工具都有三次记录，钻石只有一次</h4>
<p>看每种工具要经历多少轮生成代码的提示；括号另报三次试验中完成几次。ReAct 和 Reflexion 四列都是 0/3；AutoGPT 在木、石、铁三列都做成了，分别是 92 ± 72、94 ± 72、135 ± 103 轮，钻石为 0/3。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">工具</th><th scope="col">去掉技能库</th><th scope="col">保留技能库</th></tr></thead>
<tbody><tr><td>木</td><td>7 ± 2</td><td>6 ± 2</td></tr>
<tr><td>石</td><td>9 ± 4</td><td>11 ± 2</td></tr>
<tr><td>铁</td><td>29 ± 11</td><td>21 ± 7</td></tr>
<tr><td>钻石</td><td>未达，0/3</td><td>102，1/3</td></tr></tbody>
</table>
<p>两版 Voyager 前三行各为 3/3。保留技能库的那次钻石记录不能解释成每次都能在 102 轮做成；石器一行也没有缩短。</p>
</div>
</section>

最后能一路走到做出钻石工具的是有技能库的版本，表里记着 102 轮。没有技能库，走到铁器就上不去了。旧本领还会减少再做一件事需要的尝试，下一张图看得更清楚。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 看曲线何时第一次爬到目标行"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 34：Craft a Golden Sword · Collect a Lava Bucket · 看曲线何时第一次爬到目标行" /></figure>
<span lang="en">Craft a Golden Sword · Collect a Lava Bucket</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">36:21</time></div></header>
<div>
<h4 id="p34-title">看曲线何时第一次爬到目标行</h4>
<p>横轴是生成代码的提示轮数，纵轴每一级是一个里程碑，不是等距的成功率。左图终点是金剑，右图是装满岩浆的桶。同一高度越早抵达越好。</p>
</div>
</div>
<p>橙线为完整 Voyager，黄线为去掉技能库；另有两条紫色系曲线，对照 AutoGPT 及给它配上技能库的结果。左图中完整版本约十几轮已到金剑；右图看桶和岩浆两级，橙线也更早抵达。平台段表示还没到下一里程碑。</p>
</div>
</section>

对着橙色和黄色看。橙线是有技能库的，黄色没有。复用以前学过的做法，达到同样目标的位置就有机会往左移。对 Voyager 还有问题吗？好，再看工作流记忆。

<h3 id="awm" tabindex="-1"><time class="recording">36:53</time>–39:13　网页会换订单号和按钮，应该留下哪部分？</h3>

Agent Workflow Memory，简称 AWM，和 Voyager 有不少相似处，但用的场景更广。比如有人问，130 号订单是谁下的？这个智能体操作的是电脑，它可以点击、滚动，去查那条订单记录。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 从 0130 号订单变成“按编号找订单”"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 35：Agent Workflow Memory · Induce workflows · 从 0130 号订单变成“按编号找订单”" /></figure>
<span lang="en">Agent Workflow Memory · Induce workflows</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">37:02</time></div></header>
<div>
<h4 id="p35-title">从 0130 号订单变成“按编号找订单”</h4>
<p>第一步，进入订单列表、滚动找 0130，样例轨迹把 Emma Lopez 报给用户并停止。第二步检查答案是否正确。第三步只从过关的经历里提炼做法，把具体编号等换成变量，送回上方的记忆。</p>
</div>
</div>
</div>
</section>

> **画面 · 订单从哪儿变成经验？**　37:02 先只给任务和操作，37:24 才加上轨迹评估，37:34 展开右侧的归纳结果。37:50 出现完整的观察、行动循环和中央的记忆，工作流才接回去。

你有了一串动作，接着评这条轨迹。没成功，重来；成功了，就有了归纳的原料。收上来很多条做成的轨迹以后，看看有没有一般模式能留下来。

看上方这个很朴素的智能体，还是不断做动作、接观察。和刚才不同，这里讲的版本直接把整理出的工作流放入上下文，不是每次都做一轮向量检索。相当于它回读发生过什么，写下“这些步骤对我有效”，以后就能参考。

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 归纳提示特意不让它抄整条轨迹"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 36：AWM · Inducing workflows · 归纳提示特意不让它抄整条轨迹" /></figure>
<span lang="en">AWM · Inducing workflows</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">38:17</time></div></header>
<div>
<h4 id="p36-title">归纳提示特意不让它抄整条轨迹</h4>
<p>给定多项网页任务的自然语言要求和动作序列，找不同任务中重复出现的子过程。每条至少两步，避免同义和重叠的工作流；输入文本、按钮标识等变化的地方要换成有意义的变量名。图中说明两套网页实验用相同提示。</p>
</div>
</div>
</div>
</section>

看它怎么归纳。把那些成功的轨迹都给它，要它找出哪些做法有共性。我刚才说找什么有效、什么无效——严格说这里并不要求分析失败，重点是从成功记录里找共同模式。

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 有的步骤只在前一步之后才可用"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 37：AWM · Reusable workflows · 有的步骤只在前一步之后才可用" /></figure>
<span lang="en">AWM · Reusable workflows</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">38:40</time></div></header>
<div>
<h4 id="p37-title">有的步骤只在前一步之后才可用</h4>
<p>购物：悬停在主分类上让子菜单出现，再点子分类。后台编辑：先清掉指定字段，填入新值，再点保存。留下依赖次序，具体分类、字段和新值由当前页面或任务提供。归纳稿作为系统提示的一部分进入后续任务。</p>
</div>
</div>
</div>
</section>

很简单，是不是？想象一个带下拉菜单的网站。要浏览某个小类，先得把鼠标移到大类上去，再点展开的那个小类。以前走通几回以后，这种动作顺序就学下来了。

<h3 id="awm-results" tabindex="-1"><time class="recording">39:13</time>–39:49　自己归纳的流程，能赶上人手写的吗？</h3>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 总成功率接近，逐站比较有赢有输"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 38：AWM Results · WebArena · 总成功率接近，逐站比较有赢有输" /></figure>
<span lang="en">AWM Results · WebArena</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">39:14</time></div></header>
<div>
<h4 id="p38-title">总成功率接近，逐站比较有赢有输</h4>
<p>左表用 WebArena 跨模板子集比较任务成功率，括号是网站样本数。下表对照手写工作流的 SteP 与自动归纳的 AWM，单位为百分比。另两种自动基线 AutoEval、BrowserGym 总分为 23.2、20.5。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">站点</th><th scope="col">SteP</th><th scope="col">AWM</th></tr></thead>
<tbody><tr><td>购物（51）</td><td>26.5</td><td>24.5</td></tr>
<tr><td>CMS（45）</td><td>29.3</td><td>29.3</td></tr>
<tr><td>Reddit（24）</td><td>52.2</td><td>52.2</td></tr>
<tr><td>GitLab（45）</td><td>27.3</td><td>31.8</td></tr>
<tr><td>地图（32）</td><td>36.4</td><td>39.4</td></tr>
<tr><td>表中总分</td><td>32.1</td><td>33.2</td></tr></tbody>
</table>
<p>右图只看地图例子，横轴是已处理的样例数，纵轴是累计成功率。约 40 个样例处用虚线分开快速学习与相对稳定的阶段；后面大体在四成附近波动。不是横轴每增加一题，成功率就必定提高。</p>
</div>
</section>

他们看了购物、Reddit、地图等不同领域。说它全面更好——准确一点，整体上和人手设计的工作流相当，有些地方更好。开始几个例子准确率很低，接着很快学到哪些流程有用，后面就高很多。

<h3 id="qa-rl" tabindex="-1"><time class="recording">39:49</time>–40:36　问答：这和强化学习相差多远？</h3>

**同学：** 这是不是有点像在上下文里做强化学习？效果怎么比？

**Ryan：** 设定的确很像。我觉得这里很省样本，看前十来个、十五个例子，准确率就已经有所改善。通常做强化学习需要的样本会多得多。再过两讲讲优化，我们会拿强化学习和文本优化来比较，讲 GEPA，那时还会回到你的问题。

> **编者辨析**　原讲此处说的是较早就能看到变化；图上约 40 例标的是阶段分界。图中没有同条件的强化学习曲线。“GEPA”依当季优化课的列读题名辨认。

<h3 id="qa-load" tabindex="-1"><time class="recording">40:36</time>–41:21　问答：谁在什么时候把工作流送进来？</h3>

**同学：** 智能体跑起来以后，记忆是什么时候介入上下文的？是模型自己调工具说“我要装入这个”，还是系统给它……（40:47 句尾不清）

**Ryan：** 有的系统的确靠工具调用。这篇要简单得多，两个会话之间就更新系统提示，把这些工作流放进去。只跑一百个例子还行；真要让它跑很久很久，恐怕扩展不下去，得有查找机制。下面就会看怎么样查。

<h3 id="skill-files" tabindex="-1"><time class="recording">41:21</time>–43:14　为什么开始只读文件头，不读整个技能目录？</h3>

技能文件大家可能已经很熟，我还是想点明，这也是程序记忆。像前面那份品牌规范，自己写个 `SKILL.md`，或者让智能体自己写，存在文件系统里。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 一个技能可以是一整个目录"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 39：Skill Files · Metadata and content · 一个技能可以是一整个目录" /></figure>
<span lang="en">Skill Files · Metadata and content</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">41:32</time></div></header>
<div>
<h4 id="p39-title">一个技能可以是一整个目录</h4>
<p>左边的品牌目录除了入口文件，还有文档、幻灯片说明和应用模板的脚本。右边只展开入口：分隔线之间是名称、说明等元数据，后面才是大段自由格式内容。知道某个技能存在和已读完它，成本不一样。</p>
</div>
</div>
</div>
</section>

然后把它装进窗口。这里画的是系统提示——说得更准确些，是整个上下文窗口。先有核心系统提示，再跟着许多技能的小片段，然后是用户的消息、工具调用和工具结果。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 表格技能的简介，和填 PDF 时真正读的说明"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 40：Skill Files · Context window · 表格技能的简介，和填 PDF 时真正读的说明" /></figure>
<span lang="en">Skill Files · Context window</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">41:50</time></div></header>
<div>
<h4 id="p40-title">表格技能的简介，和填 PDF 时真正读的说明</h4>
<p>上方一排是系统可见的各项技能简介。放大的是 xlsx，列出建表、读数据、保留公式修改、分析可视化、重算公式等用途。下方用户要填的是 PDF；助手实际去读 PDF 的技能文件，再循里面的指引读表单说明。不要把上方演示的 Excel 简介当成下方执行的技能。</p>
</div>
</div>
</div>
</section>

这里展开一个片段。xlsx 有名字、描述。回去看，描述从哪儿来？就是入口文件最上面两道分隔线之间的那块。

> **画面 · 42:16–42:33**　42:16 才放大右上角的 xlsx 片段。42:24 收起，42:25 回到[文件头](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p39)，指认元数据。42:32 返回[窗口](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p40)，下一秒又展开。这里是在课件上来回对照，并非现场执行填表。

一开始给所有技能这么一小段就够了。接下来智能体自己说：“我这次要用 PDF 那份。”那就把对应的文件读进来。模型的能力强了以后，有时不必另外定制一整套管理系统。建个文件，告诉它有这个文件，它自己决定什么时候去读，接下来怎么做。技能文件还有问题吗？

<h3 id="drift" tabindex="-1"><time class="recording">43:14</time>–44:06　环境一变，曾经验证过的做法还能照用吗？</h3>

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 旧程序曾经成功，只在旧环境里得到过验证"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 41：Limitation · Dynamic environments · 旧程序曾经成功，只在旧环境里得到过验证" /></figure>
<span lang="en">Limitation · Dynamic environments</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">43:15</time></div></header>
<div>
<h4 id="p41-title">旧程序曾经成功，只在旧环境里得到过验证</h4>
<p>右边上图是熟悉的游戏环境，下图加入不同的建筑和装备。对勾换成问号，问的是原先学到的做法能不能迁移，不是给两张场景打分。适用于通用助手的技能文件可以改写，但不会自己保证时效。</p>
</div>
</div>
</div>
</section>

至少照搬 Voyager 和 AWM 的原做法，底下的环境一旦变动很大，旧程序就过时了。这两篇工作并没有真正交代怎么修。要在变化中的环境使用程序记忆，还得想怎样维护它。后面有一个模式专讲这个。技能文件的情况稍好一点，可以让智能体修改自己的技能文件，这也许是解决这种矛盾的办法之一。

## 模式二：窗口里挤不下的东西，谁替模型搬进搬出？

<h3 id="hierarchy" tabindex="-1"><time class="recording">44:06</time>–45:50　能让语言模型自己管内存吗？</h3>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 把常驻信息和按需取回的信息分开"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 42：Tiered Memory Hierarchy · 把常驻信息和按需取回的信息分开" /></figure>
<span lang="en">Tiered Memory Hierarchy</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">44:06</time></div></header>
<div>
<h4 id="p42-title">把常驻信息和按需取回的信息分开</h4>
<p>第二种模式关心的是哪些内容始终可见，哪些可以放在外面，以及谁有权把一条消息搬到另一层。</p>
</div>
</div>
</div>
</section>

答应过大家要讲的 MemGPT 来了。它抓住的一点是：给语言模型一套工具，让它管理自己的记忆。咱们先只看图上方。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 窗口中的三块输入，和窗口外的两个库"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 43：MemGPT · Finite context window · 窗口中的三块输入，和窗口外的两个库" /></figure>
<span lang="en">MemGPT · Finite context window</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">44:13</time></div></header>
<div>
<h4 id="p43-title">窗口中的三块输入，和窗口外的两个库</h4>
<p>上方大括号表示有限的窗口，图例用 8k 词元。输入按次序是黑色只读系统指令、橙色可改写区、蓝色先进先出消息队列，另给本轮生成留输出区。下方的档案库、历史消息库都不直接占据输入。</p>
</div>
</div>
<p>函数执行器负责处理工具调用，队列管理器负责消息流。<strong>工作记忆</strong>在这堂课泛指当前可见内容；MemGPT 的 <strong>working context</strong> 专指橙色定长可读写区。后者不是整个窗口，也不是外部存储。</p>
</div>
</section>

> **画面 · 44:29**　有红框的[标注版](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p44)先闪过，44:32 回到无框的原图；45:20 再看标注版，开始分辨三处存储。

先是系统说明，然后是 working context。名字有点绕，这不是我们刚才讲的 working memory。按我们先前的定义，模型能见到的这一整块才叫工作记忆；这里的 working context 是能通过操作去读、去改的那一部分。

再往右是一条先进先出队列，也就是对话历史。你要求智能体再做点什么，新的一轮就排在后面。快没地方了怎么办？最早进入的消息先退出当前队列。

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 从红框区分三件事：排队、查档案、找原话"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 44：FIFO · Archival storage · Recall storage · 从红框区分三件事：排队、查档案、找原话" /></figure>
<span lang="en">FIFO · Archival storage · Recall storage</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">44:29</time></div></header>
<div>
<h4 id="p44-title">从红框区分三件事：排队、查档案、找原话</h4>
<p>上框：消息先入先出。左下：档案库可通过函数读写，图中标的是向量数据库。右下：历史库能按字符串或日期找，写入由队列管理器负责。查回来的材料仍须重新进入输入，模型才能用。</p>
</div>
</div>
</div>
</section>

左下档案存长期事实和世界知识，可以向量检索。右下更像情景记忆，退出窗口以后，要找前面说过的那句话，还可以去历史库按原字符串找。看看实际有哪些函数。

<details><summary>编者对读 · 从队首逐出，才第一次写盘吗？</summary>

讲台上顺着“消息出去以后到哪里找”讲。Packer 等《MemGPT》v2 §2.1–2.2、图 3 把两件事分得更细：队列管理器收到消息和生成输出时，就把两边写入历史库；逐出只改变当前能直接看到什么。查到旧消息，再把结果追加到队尾。

还没满时先插入压力告警，模型才有机会把重要内容写入可改写区或档案。文中的例子是超过窗口的 70% 告警，超过 100% 触发清理，移走约半窗的旧消息，把旧摘要和被移走的消息一起再摘要，放回队首。这些是示意参数。摘要可能丢信息，发过告警也不能证明写入成功。

</details>

<h3 id="write-replace" tabindex="-1"><time class="recording">45:50</time>–47:09　同一句旧话，什么时候追加，什么时候替换？</h3>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 生日没变，人物关系变了"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 45：Working Context · Write / Replace · 生日没变，人物关系变了" /></figure>
<span lang="en">Working Context · Write / Replace</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">45:52</time></div></header>
<div>
<h4 id="p45-title">生日没变，人物关系变了</h4>
<p>左图 2 月 7 日，提到男友 James 做了生日蛋糕，窗口压力告警后追加“生日”“男友姓名”两项。右图 2 月 14 日，两人已经分手，把关系从男友改为前男友，不要连生日一起抹掉。</p>
</div>
</div>
<p>这两格演示如何改当前事实；能给档案库写入内容，不等于能随意重写历史对话。历史里“当时说过这句话”依然成立。</p>
</div>
</section>

问用户今天过得怎么样，回答很高兴，男友 James 给自己烤了生日蛋糕。系统知道那天是 2 月 7 日，可能是系统提示里带的日期。于是就往可改写区追加了两件事。

接下来有点伤感，例子是我从论文里找的。到情人节，助手问 James 怎么样、今天有什么安排，用户说两个人已经分手了。于是它去替换那条关系描述，再安慰用户。这就是用工具主动改记忆。

这里没单独画出来的是，你也可以要求写进档案库。回去看一眼，历史库的写入就不同，严格说是队列管理器在管消息。

> **画面 · 46:55 回翻**　从两段对话退回[队列和两座库](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p44)，沿右下方看历史库的写入方；47:09 又过了一次[改写示例](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p45)，再讲两种搜索。

<h3 id="two-searches" tabindex="-1"><time class="recording">47:09</time>–48:14　搜到旧对话和查到一篇文档，各需要几步？</h3>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 左边按话找旧事，右边按页找答案"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 46：Memory Functions · Search · 左边按话找旧事，右边按页找答案" /></figure>
<span lang="en">Memory Functions · Search</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">47:12</time></div></header>
<div>
<h4 id="p46-title">左边按话找旧事，右边按页找答案</h4>
<p>左图搜 Six Flags，三条旧消息中有一条说两人就是在那里认识的。右图问首届诺贝尔物理学奖得主，档案搜索共有 124 条命中，每页示例展示 10 条；第一页没给出所需答案，继续到第二页，得到 Wilhelm Conrad Röntgen（伦琴）。</p>
</div>
</div>
</div>
</section>

讲的顺序跟论文故事里的顺序有点倒过来，我刚才已经把分手这个结局提前说了。回到生日那天。问你还去庆祝了吗？去了六旗乐园。模型抓住 Six Flags 这两个词，搜旧对话，看到了当年他们就在那儿相识，于是能接着聊起这件事。

右边是另一件事。你上传一堆文档，问第一位诺贝尔物理学奖得主是谁。结果太多，要分页。第一页看不到答案，那就再去取第二页，在那里把人名找出来。至于已经在工作记忆里的东西，就不必另设计一个搜索工具了，它已经在模型面前。

<details><summary>编者对读 · 第一页没找到，谁给它下一次行动机会？</summary>

论文 §2.3–2.4 中，函数参数通过检查才执行；结果连同可能的错误都要反馈，譬如想追加时定长区已满。把搜索分页是为了不让一次调用又把窗口撑爆。函数可请求执行完马上把控制权交还给模型，连续读多页；若让出控制，则等下一条消息或别的事件。能翻页，不表示它一定会翻。

</details>

<h3 id="qa-entity" tabindex="-1"><time class="recording">48:14</time>–48:50　问答：检索前还藏着一个实体识别器吗？</h3>

**同学：** 48:18 的原问听不清。

**Ryan（复述后作答）：** 是问这里是不是有个没画出来的命名实体识别步骤？据我所知没有单独做。挑出要查 Six Flags 的是大模型自己。底下可以是 BM25，也可以做确切的字符串匹配。这里讲的是拿这几个字去历史库找。

<h3 id="qa-cache" tabindex="-1"><time class="recording">48:50</time>–49:19　问答：不断改上下文，KV 缓存怎么办？</h3>

**同学：** 一遍一遍重写上下文，不是会有键值缓存的问题吗？

**Ryan：** 对。和有些别的做法相比，我认为它不算对 KV 缓存友好。每次改写上下文的一部分，就得重新算失效的缓存。

> **编者补一句**　以复用相同前缀的缓存为例，在前段改一个词，后面即使文字没改，所依赖的前缀也变了。并不是说改动点之前每个相同的词元都必然要重算。

<h3 id="qa-working" tabindex="-1"><time class="recording">49:19</time>–50:10　问答：那篇诺奖文档，算不算当前工作记忆？</h3>

> **画面 · 49:31–49:34 的快翻**　讲台投影左下从[搜索](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p46)退回[改写](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p45)，49:31.875 可见[带框的档案库](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p44)，又经过[无框图](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p43)。49:32.125 只露出 [Hierarchy 标题下沿](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p42)，随即回到无框图。49:34 全屏看上下两排，正好区分“现在就能读”和“还得调函数”。

**同学：** 能再区分一下 working memory 和 working context 吗？

**Ryan：** 后者只是这里一块可以用工具读写的内容。按我前面的讲法，工作记忆指的是整个模型看得见的这块。

**追问：** 并不是所有记忆都在上下文内吧？

**Ryan：** 对。那两个存储单元在外面。譬如刚才那篇谁得了诺贝尔奖的文档，本来并不在上下文里。要另查出来，认为有用再带进来。

<h3 id="dmr" tabindex="-1"><time class="recording">50:10</time>–51:08　同一页的两张成绩图，能把它们当成同一项实验吗？</h3>

> **画面 · 50:08–50:10**　这次向前翻。投影上，50:08.875 [档案库红框](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p44)重新出现，50:09.25 掠过[追加记录](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p45)，50:09.75 是[历史搜索](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p46)，随后出现成绩表。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 左边问旧事，右边查文档"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 47：MemGPT Results · DMR and document QA · 左边问旧事，右边查文档" /></figure>
<span lang="en">MemGPT Results · DMR and document QA</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">50:13</time></div></header>
<div>
<h4 id="p47-title">左边问旧事，右边查文档</h4>
<p>左表是深层记忆检索（DMR）。每格从裸模型读到加 MemGPT 的系统；准确率和 ROUGE-L 召回分别衡量回答是否正确、覆盖了多少参考回答的序列。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">模型</th><th scope="col">准确率（%）</th><th scope="col">ROUGE-L 召回</th></tr></thead>
<tbody><tr><td>GPT-3.5 Turbo</td><td>38.7 → 66.9</td><td>0.394 → 0.629</td></tr>
<tr><td>GPT-4</td><td>32.1 → 92.5</td><td>0.296 → 0.814</td></tr>
<tr><td>GPT-4 Turbo</td><td>35.3 → 93.4</td><td>0.359 → 0.827</td></tr></tbody>
</table>
<p>右图另做文档问答。横轴是固定检索基线取的文档数，纵轴是准确率。GPT-4 圆点线从约 10 篇时的 0.70，降至 200 篇时的约 0.12；另外两条带点曲线是 GPT-3.5 Turbo、GPT-4 Turbo。红色两条水平基准约为 0.72 和 0.40，分别对应使用 MemGPT 的 GPT-4 系及 GPT-3.5。不是强行把同样数量的文档塞给了 MemGPT。</p>
</div>
</section>

先看深层记忆检索，几种模型装上记忆以后都答得更好。再看右边。一般做 RAG，一口气往上下文加更多检索文档，有时反倒拖累模型。这里让模型用工具自己管记忆，图画得可能让人有点困惑：没有规定 MemGPT 一定要检索多少篇，让它自己决定。所以你会看到它的分数甚至比只选少量文档还高。希望达到的效果就是，不必让扩大可查范围这件事本身把性能拖下去。

<details><summary>编者对读 · 60.4 个百分点能归给分页吗？</summary>

不能。按论文 §3.1、§3.1.1 和表 2，前五次会话是背景，第六次新增一问一答，问题需要回忆一件很具体的事。对照组拿到五次会话的有损摘要；MemGPT 可以查完整历史，但得自己分页把证据找回来。用 GPT-4 时，92.5 减 32.1 得 60.4 个百分点。历史可用范围和访问策略一起变了。模型裁判与 ROUGE-L 召回也各有盲点，重合词多不能证明没有编造。

右图对应 §3.2.1、图 5，从 NaturalQuestions-Open 抽了 50 题。两套办法用同一检索器；固定基线把前若干文档给读者，装不下还涉及截断，MemGPT 可以再请求档案。正确文档可能排到十几名以外，系统也可能没翻到就停。查错时分别看目标排第几、实际翻了几页、哪一页开始有完整证据。

</details>

<h3 id="memoryos" tabindex="-1"><time class="recording">51:08</time>–52:12　多设一个中期层，什么时候才把内容变成人物画像？</h3>

再给一个不同的分层思路。MemoryOS 今天不细拆，想让你们看到分层不只有上面一种做法。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 一条查询分头到三层找材料"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 48：MemoryOS · Store, update, retrieve, respond · 一条查询分头到三层找材料" /></figure>
<span lang="en">MemoryOS · Store, update, retrieve, respond</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">51:12</time></div></header>
<div>
<h4 id="p48-title">一条查询分头到三层找材料</h4>
<p>从右上方的查询沿黑线看，短期取最近的队列，中期挑相关片段及其中的页，长期取相关画像。下方把结果合到回答模块，新一轮交互再回到短期层。读的路径不等于一步步晋升的写入路径。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 红箭头才是在问：要不要搬家？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 49：Short, medium and long-term persona memory · 红箭头才是在问：要不要搬家？" /></figure>
<span lang="en">Short, medium and long-term persona memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">51:25</time></div></header>
<div>
<h4 id="p49-title">红箭头才是在问：要不要搬家？</h4>
<p>短期按先进先出处理消息页；中期把相关页组织为片段，跟踪访问热度，可以删掉片段。热度跨过阈值，信息可用于更新长期层的用户或智能体特征、偏好和技能。不是每条最近的消息都将永久保留。</p>
</div>
</div>
</div>
</section>

> **画面 · 51:25–52:07**　51:25 出现三个红框，51:30 收回到[无框图](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p48)沿箭头看流转，52:07 再把三个层级标出来。53:55 讨论谁在管理时，镜头又给了一次[标注图](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p49)。

工作时，把旧消息先放进短期记忆。先进先出，接下来要不要插到中期，得分析、编辑，保留较有用的一部分。如果某些记忆被访问得足够频繁，就进一步用来更新长期画像。细节可以看论文。这里要抓住的是，有了不同层级以后，访问情况本身也可以成为迁移的依据。

<h3 id="qa-metric" tabindex="-1"><time class="recording">52:12</time>–53:34　问答：速度、占用和准确率，通常怎样一起报？</h3>

**同学：**（52:18 开头几字不清）这个领域通常怎样报告准确率？我猜速度和记忆占用之间也得取舍。

**Ryan：** 对，还得管延迟、成本。常见基准有那么几套，大家报它们各自带的指标，一般是任务准确率。有些论文也报延迟，但我不会说这个领域已经有了统一的度量标准。

真希望有篇系统的研究，用强对照把延迟等各个关心的维度交叉起来比一遍。眼下看到的不少工作都是 2025 年左右才出的，也就一年光景，还没有这样的统一体系。这件事很值得做。

<h3 id="qa-tiers" tabindex="-1"><time class="recording">53:34</time>–54:27　问答：两层和三层，差别就只是多了一层？</h3>

**同学：** 跟 MemGPT 相比，主要区别是不是一个三层、一个两层？

**Ryan：** 这算一条，另一个更重要的区别是**谁管记忆**。这里有一整套幕后的流程，跨轨迹分析哪些东西用了多少次，由它来决定。MemGPT 那边，历史库有队列管理器，可“这一条我要放进档案”“我要怎样动自己的上下文”，很多决定是大模型自己做的。还有问题吗？好，第三种模式。

## 模式三：把经历重放一遍，和想一遍，有什么不同？

<h3 id="reflect" tabindex="-1"><time class="recording">54:27</time>–55:13　反思比把失败轨迹再塞回去多了什么？</h3>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 让对经历的判断也成为可检索内容"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 50：Reflective Memory Consolidation · 让对经历的判断也成为可检索内容" /></figure>
<span lang="en">Reflective Memory Consolidation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">54:29</time></div></header>
<div>
<h4 id="p50-title">让对经历的判断也成为可检索内容</h4>
<p>第三种模式保留的不只是哪一步做了什么，还包括回看后得到的解释和启发。下一轮既可以读事实，也可能读到一个需要重新检验的推论。</p>
</div>
</div>
</div>
</section>

Reflexion 前面已经讲过几回，很快复习一下。对环境行动，收集轨迹，评估，然后反思，把反思的结果也记成经验。下一次模型的记忆里就多了这份东西。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 同一次失败，评估者和反思者回答不同问题"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 51：Reflexion · Reinforcement via self-reflection · 同一次失败，评估者和反思者回答不同问题" /></figure>
<span lang="en">Reflexion · Reinforcement via self-reflection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">54:34</time></div></header>
<div>
<h4 id="p51-title">同一次失败，评估者和反思者回答不同问题</h4>
<p>行动者产出轨迹，评估者判断结果，反思模块接收内外反馈并写成文字。左图把短期轨迹和长期经验画开，右边的循环说明新一轮行动读入经验，直到过关或达到尝试上限。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 只加情景记录，曲线在哪里停了？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 52：HotPotQA · Episodic Memory · 只加情景记录，曲线在哪里停了？" /></figure>
<span lang="en">HotPotQA · Episodic Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">54:55</time></div></header>
<div>
<h4 id="p52-title">只加情景记录，曲线在哪里停了？</h4>
<p>横轴尝试编号 0 至 4，纵轴已解任务比例，刻度从 0.5 起。灰线仅用 CoT（GT），约 0.61；粉色虚线加情景记忆后在约 0.66 停住；深紫实线再加反思，约从 0.63 升到 0.74，最后两点接近。读数取图上近似值。</p>
</div>
</div>
</div>
</section>

上回强调过，反思这一步本身很重要。只把所有旧尝试放回窗口，在这个对照里不如同时放进“从这些尝试里懂得了什么”。

<h3 id="generative" tabindex="-1"><time class="recording">55:13</time>–57:35　如果问题是“你现在最盼着什么”，该从一天的流水账里找哪一条？</h3>

接下来这篇也许没讲得那么多，杨老师第一讲好像提过。Generative Agents 是人机交互方向的工作，看图就知道，画得很漂亮，到处都有故事在发生。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 同一座小镇里的不同经历"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 53：Generative Agents · A sandbox world · 同一座小镇里的不同经历" /></figure>
<span lang="en">Generative Agents · A sandbox world</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">55:22</time></div></header>
<div>
<h4 id="p53-title">同一座小镇里的不同经历</h4>
<p>地图将早晨起居、公园散步、到校、在咖啡馆碰面、和同事分享消息放回同一个模拟世界。原图说明是 25 个智能体。要让人物在下一次见面时延续先前的关系，单看当前地点不够。</p>
</div>
</div>
</div>
</section>

这些角色能记下和别人的交往，有自己的目标，也能在这个世界里行动。我记得有一条主线是 Isabella 想组织情人节聚会，把大家都请来。来看他们的架构。

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 计划和反思为什么都画成回路？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 54：Perceive · Retrieve · Plan · Reflect · Act · 计划和反思为什么都画成回路？" /></figure>
<span lang="en">Perceive · Retrieve · Plan · Reflect · Act</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">55:56</time></div></header>
<div>
<h4 id="p54-title">计划和反思为什么都画成回路？</h4>
<p>从左往右是感知、记忆流、检索、取回的记忆和行动。上支路由取回的材料生成计划，下支路回顾过去形成反思；两条弧线都回写记忆流。下次搜出的可能是旧观察，也可能是以前形成的判断。</p>
</div>
</div>
</div>
</section>

这条 memory stream，开头给你们看过，里面有一件一件的经历。观察统统进来。把一部分找出来，就可以计划今天要干什么，也能回想已经发生的事情。计划、反思再记回同一份日志，最后据此决定怎么行动。

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 三项相加，为什么“盼着聚会”排在最前？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 55：Recency + importance + relevance · 三项相加，为什么“盼着聚会”排在最前？" /></figure>
<span lang="en">Recency + importance + relevance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">56:32</time></div></header>
<div>
<h4 id="p55-title">三项相加，为什么“盼着聚会”排在最前？</h4>
<p>左边是 Isabella 一天里大量琐碎的观察，右边只列了和这次提问相关的三个高分候选。按图中给的分项直接相加，新近程度、重要性和与提问的相关性缺一不可。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">候选</th><th scope="col">新近 + 重要 + 相关</th><th scope="col">合计</th></tr></thead>
<tbody><tr><td>筹备聚会、邀请大家</td><td>0.91 + 0.63 + 0.80</td><td>2.34</td></tr>
<tr><td>订购装饰</td><td>0.87 + 0.63 + 0.71</td><td>2.21</td></tr>
<tr><td>搜集创意</td><td>0.85 + 0.73 + 0.62</td><td>2.20</td></tr></tbody>
</table>
<p>第三条重要性最高，仍落后第二条 0.01。排第一的记忆同时说明人物的期待、2 月 14 日傍晚 5 点起的聚会和 Hobbs Café 这个地点，最能支撑回答。</p>
</div>
</section>

想象另一个角色问她：“眼下你最期待什么？”搜出来的第一条，我想这大概是一条反思，说她为要办情人节聚会感到兴奋。既近，又重要，又切题，分数最高。还有订装饰、找聚会点子。于是她能回答，最盼着的就是自己正在 Hobbs Café 筹办的那场聚会。

我希望你们看到的不只是一次回忆，还要看到这些反思也进了记忆。很多地方都能见到这种模式：既存当时的原始记录，也存对这些记录的反思。

<h3 id="ablation" tabindex="-1"><time class="recording">57:35</time>–58:17　把反思拆掉，模拟人物还像原来那样可信吗？</h3>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 横条比的是行为可信度，不是答题准确率"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 56：Ablation · TrueSkill Rank Rating · 横条比的是行为可信度，不是答题准确率" /></figure>
<span lang="en">Ablation · TrueSkill Rank Rating</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">57:35</time></div></header>
<div>
<h4 id="p56-title">横条比的是行为可信度，不是答题准确率</h4>
<p>从上往下是完整架构、去反思、再去计划、再去观察，另列人类众包参与者。横轴 TrueSkill 排名分，完整系统约 30，去反思约 27，继续删组件后约 26、21，人工对照约 23；线帽表示图中的不确定范围。</p>
</div>
</div>
<p>比较头两行才是只去掉反思。把首尾相减并不能隔离某一个组件，更不能把排名分翻成“多少百分比的人被骗过”。右边是人物在咖啡馆活动的场景。</p>
</div>
</section>

他们做了消融，从整套系统开始，陆续拿掉反思、计划、观察，还放了一组真人。我理解是请人进环境扮演角色，听起来倒是挺好玩的工作。这个 TrueSkill 排名大致是在看模拟得像不像。反思是让这种表现更可信的关键部分之一。有什么问题吗？好，最后一种是记忆维护。

## 模式四：用户没有提问的时间里，值得先算些什么？

<h3 id="sleep" tabindex="-1"><time class="recording">58:17</time>–1:00:35　杂耍演员有 800 个球，为什么明天只用答一个数？</h3>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 维护不等于把库里没用的东西删掉"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 57：Memory Maintenance · 维护不等于把库里没用的东西删掉" /></figure>
<span lang="en">Memory Maintenance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">58:19</time></div></header>
<div>
<h4 id="p57-title">维护不等于把库里没用的东西删掉</h4>
<p>已有记录之间可能需要计算、合并、补链接或消解冲突。第四种模式关注这些工作由谁做、发生在提问之前还是之后。</p>
</div>
</div>
</div>
</section>

这个方向现在很活跃，我也很感兴趣。先讲 Sleep-Time Compute。我很喜欢这个想法，至于算不算真的在“睡觉”，有人批评过这个名字。我们看做法。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 把一部分计算从等回答时移到空闲时"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 58：Sleep-Time Compute · Raw and learned context · 把一部分计算从等回答时移到空闲时" /></figure>
<span lang="en">Sleep-Time Compute · Raw and learned context</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">58:40</time></div></header>
<div>
<h4 id="p58-title">把一部分计算从等回答时移到空闲时</h4>
<p>图中左侧给定同一段材料。蓝色区间是收到具体问题之前，红色区间才是答题。上路空闲时不计算，问到再推；下路先让模型分析原材料，产出整理过的上下文，收到问题后可以直接取中间结果。</p>
</div>
</div>
<p>800 个球中四分之一是网球，得 200；网球中一半是靛蓝色，得 100；其中十分之一有标记，得 10。问“多少网球”停在第一步；问“多少有标记的靛蓝网球”走完三步。</p>
</div>
</section>

假设昨天聊过这道题：一个杂耍演员能耍八百个球，四分之一是网球，这里面一半是靛蓝色，再里面十分之一做了标记。通常过一阵再问“有标记的靛蓝网球有多少”，语言模型才开始推，一步步到 10。另问有多少个网球，它还要重新想。

换一种用法，昨天聊完，你没再找它，它有一大段空闲时间。能不能让它回看那段材料，自己问自己有什么可以算的，先顺手把这些数算出来？等第二天你来问，从它自己整理过的上下文中一取，马上就能答 10，昨晚已经想过了。

难点也很明显。你要是早就知道会问哪几题，当然先答就行。偏偏不知道。到底花时间推哪些东西？能想到的都推一遍很贵，而且很可能没人来问。刚才的题不一定非要叫作记忆，下面用一个跟记忆更贴近的例子。

<h3 id="colors" tabindex="-1"><time class="recording">1:00:35</time>–1:02:15　难道每次挑颜色，都要重做一道逻辑题？</h3>

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 把分散的偏好整理成一个顺序"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 59：Original context → Learned context · 把分散的偏好整理成一个顺序" /></figure>
<span lang="en">Original context → Learned context</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:00:35</time></div></header>
<div>
<h4 id="p59-title">把分散的偏好整理成一个顺序</h4>
<p>保留姓名 Chad。左侧四句说喜欢蓝色、红胜过蓝、最爱灰、讨厌绿；右边列成灰、红、蓝、绿，最后一项特别保留“讨厌”。这个演示只排提到的四种颜色，不能外推到所有颜色。</p>
</div>
</div>
</div>
</section>

论文配套博客里举了这个小例子。这几条都是刚才讲的语义记忆。每逢要用 Chad 的颜色偏好，就把它们全部拿出来做一道逻辑题，挺烦的。不如趁空闲先理顺，姓名留着，偏好按灰、红、蓝、绿排列，绿色他不喜欢。下次取回来的形式就更容易用了。

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 图上节约的是哪一段计算？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 60：Stateful-AIME 2024 · Test-time tokens · 图上节约的是哪一段计算？" /></figure>
<span lang="en">Stateful-AIME 2024 · Test-time tokens</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:01:40</time></div></header>
<div>
<h4 id="p60-title">图上节约的是哪一段计算？</h4>
<p>四个面板分别是 o3-mini、o1、Claude 3.7 Sonnet、DeepSeek R1；横轴每题平均在线词元数，纵轴准确率。蓝线先离线推理，灰线是多次采样的 pass@k 对照。各图坐标尺度不同，要在同一幅图内比。</p>
</div>
</div>
<p>例如左上在约 4,400 个在线词元附近，蓝点约 0.75，灰点约 0.54。右上 o1 的灰线在更大的在线预算处继续上升。蓝色阴影和延伸的边界不是额外的实测点。图没有把空闲期消耗计进横轴，也不是直接测聊天记忆。</p>
</div>
</section>

论文里展示的是 AIME 数学评测，又回到计算题了。只看真正有人问了以后要花多少词元，离线先做推理的好处挺显眼。可要注意，这张图**不算睡眠阶段用的词元**。要把账合到一起，完全可能贵得多。

<h3 id="qa-faster" tabindex="-1"><time class="recording">1:02:15</time>–1:03:17　问答：最终更准了，还是只是回答更快？</h3>

**同学：** 说到底会更准确吗，还是只是更快拿到答案？

**Ryan：** 得看怎么比。有些点的确更高，曲线看上去也有些要趋平了。但假如我知道实际问题，再给我和之前离线花掉的一样多的时间，就可以全用来针对这道题想。直觉上，提前猜问题未必比那样更准。

主要目的是让回应更快。不过实用上人家在等，你只愿意给它一千个词元来推理，这个条件下，事先准备过的确可能答得更好。

> **编者辨析**　后一种比较固定的是提问后的预算，前一种在考虑总计算量。老师给的是直觉，不是等总预算的最优性证明。

<h3 id="qa-background" tabindex="-1"><time class="recording">1:03:17</time>–1:04:00　问答：后台能不能自己跑模型、做聚类？</h3>

**同学：** 离线能做的事有限制吗？有数据在手，能不能再跑些模型、把数据聚类，还是只能做简单任务？

**Ryan：** 我不敢完全肯定，就这篇工作而言，我印象里没有给它工具，主要是在推理。完全可以设想一个后台智能体还会做事。那又有安全问题了：你不在旁边看着时，它究竟背着你在干什么？这大概是我现在能给的回答。

<h3 id="qa-unit" tabindex="-1"><time class="recording">1:04:00</time>–1:05:00　问答：怎样才算“一条”记忆？</h3>

**同学：** 这个例子让我又想到前面的论文。我一直没弄清，一份、一条记忆到底按什么划分？

**Ryan：** 在颜色这个例子里，针对的是语义记忆。这一路工作和 MemGPT 有联系，可以想成往可改写区里写的那些陈述。不过把所有架构放在一起，的确容易糊涂。程序记忆也是记忆，可是存下来的形式就可能完全不同。得先指定正在谈哪套系统，再说里面的单位是什么。

## 谁来处理旧事实和新证据的冲突？

<h3 id="maintain" tabindex="-1"><time class="recording">1:05:00</time>–1:06:00　可不可以让另一个智能体只负责记忆？</h3>

时间不太够了，有些不那么常用的论文可能就快一点带过去。接下来原本要讲的是 A-Mem。看左边传统的系统，拿 MemGPT 打比方，智能体有工具，可以自己写、自己读。也不限于 MemGPT，许多智能体都这样。那要是另有一个智能体专门管记忆呢？

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 主智能体之外，再加一个管理者"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 61：A-Mem · Agentic Memory for LLM Agents · 主智能体之外，再加一个管理者" /></figure>
<span lang="en">A-Mem · Agentic Memory for LLM Agents</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:05:09</time></div></header>
<div>
<h4 id="p61-title">主智能体之外，再加一个管理者</h4>
<p>左图中主智能体和环境交互，按应用预设的路径读写记忆。右图在主智能体和存储之间多出一个负责动态管理的角色，允许它按新情况选择记什么、怎样组织。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 同一项目的两段对话，如何建立联系？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 62：Note construction · Link generation · Memory evolution · 同一项目的两段对话，如何建立联系？" /></figure>
<span lang="en">Note construction · Link generation · Memory evolution</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:05:34</time></div></header>
<div>
<h4 id="p62-title">同一项目的两段对话，如何建立联系？</h4>
<p>一段对话要做内存和磁盘缓存，另一段说内存用得太多，想改成最近最少使用淘汰。左栏先把交互写成笔记，带时间戳、内容、上下文、关键词、标签和向量。</p>
</div>
</div>
<p>中间从已有笔记找相近的前几条，建立链接；模型再判断旧笔记需不需要演化。最右边是使用时才发生的检索：问题向量查出相关笔记，交还给任务智能体。建链接和为当前问题找答案是两次不同的查找。</p>
</div>
</section>

方法今天就不展开了。记忆之间可以连线，可以在旧内容上继续修改、演进，可以决定究竟把哪些东西存下来。你有个智能体，整份工作就是管理记忆；等有人提问，就能给出需要的材料。所以我把它归在维护这边。

<h3 id="mem0" tabindex="-1"><time class="recording">1:06:00</time>–1:06:47　发现一条新说法，为什么有时反而什么都不写？</h3>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 先提候选，再拿近邻比对"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 63：Mem0 · Extraction and update · 先提候选，再拿近邻比对" /></figure>
<span lang="en">Mem0 · Extraction and update</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:06:02</time></div></header>
<div>
<h4 id="p63-title">先提候选，再拿近邻比对</h4>
<p>紫色抽取阶段把新消息、较近的若干条消息和摘要一起看，抽出候选记忆。绿色更新阶段向库里取相似旧条目，交给模型选择该做什么，再把变动送回数据库。抽到一条陈述不表示一定新增一行。</p>
</div>
</div>
</div>
</section>

Mem0 想法相近，也是有个流程替你管记忆。这里是用户和助手的往来，我们从中抽出一些细节。接着可以加、可以改、可以删，也可以不动。

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 图上的冲突和四种处理决定"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 64：Mem0 · Conflict detector and update resolver · 图上的冲突和四种处理决定" /></figure>
<span lang="en">Mem0 · Conflict detector and update resolver</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:06:23</time></div></header>
<div>
<h4 id="p64-title">图上的冲突和四种处理决定</h4>
<p>左侧抽出实体节点，再抽关系形成三元组；右侧检索现有节点，判断是否冲突，决定如何更新图。下方列四个动作：ADD 新增，UPDATE 修订，DELETE 移除，NOOP 不变。重复确认一个已存事实时，不一定要再存一份。</p>
</div>
</div>
<p>上一页画的是相似记录比对，本页是图结构示意。判冲突要先确定是否指同一实体、同一时段的同一个属性，不应看见措辞不同就删旧边。</p>
</div>
</section>

幕后可以把消息中的实体和关系抽出来。联系刚才讲 Zep 时看到的那种图，去找已有的信息，发现冲突，再用更新把冲突消解。不断按新对话修订，尽量让这张图反映最近的情况。

> **编者辨析**　这里借前面的知识图谱来解释查询和冲突，不把两套系统当成同一产品，也不能由这张图推断运行 Mem0 必须安装 Zep。

<h3 id="matrix" tabindex="-1"><time class="recording">1:06:47</time>–1:07:05　回看四种模式，各自用什么换来了便利？</h3>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 回到读写问题"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 65：Recap · 回到读写问题" /></figure>
<span lang="en">Recap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:06:48</time></div></header>
<div>
<h4 id="p65-title">回到读写问题</h4>
<p>接下来的对照把开头的“存什么、何时存、何时取”放在一张表里，最后一列再问最容易付出什么代价。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:06:48**　这一秒只见 Recap，下一秒就是架构总表。课末还有一张相同的过渡页，靠前后的内容区分。

这一张大家可以留到课后慢慢看，我直接往下走了。把每个模式存什么、何时写、何时读、主要取舍列出来，就是刚才那一大段的总览。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 横着读完一行，才是一个完整设计"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 66：Patterns · Main tradeoff · 横着读完一行，才是一个完整设计" /></figure>
<span lang="en">Patterns · Main tradeoff</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:06:49</time></div></header>
<div>
<h4 id="p66-title">横着读完一行，才是一个完整设计</h4>
<p>经验学习：任务成功后或离线归纳时写入可复用程序，需要相关步骤时才读。省掉重复探索，代价是做法会过时。</p>
</div>
</div>
<p><strong>分层：</strong>常驻摘要加外部细节，信息到达或窗口有压力时移动；当前层持续可见，其他层按需查。窗口能小一些，搬运就必须可靠。</p><p><strong>反思：</strong>收到反馈或积累观察后写经验和高层推断，推理或规划时读。更好复用，也可能产生缺乏支持的结论。</p><p><strong>维护：</strong>新证据到达、插入或后台处理时改事实、链接、索引和预处理结果。读时用整理过的库，写时多花计算，还可能丢信息。</p>
</div>
</section>

## 能找回，不等于能用对：怎样测记忆？

<h3 id="evaluation" tabindex="-1"><time class="recording">1:07:05</time>–1:07:44　把问题放到一段很短的聊天末尾，到底测到了什么？</h3>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 让系统有必要去记"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 67：Evaluating Agent Memory · 让系统有必要去记" /></figure>
<span lang="en">Evaluating Agent Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:07:05</time></div></header>
<div>
<h4 id="p67-title">让系统有必要去记</h4>
<p>第四段从架构换到评测。得分之前，先看历史是怎样产生的、问题要求回忆什么、答案拿什么核实。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 对记忆测试提出四个要求"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 68：Desiderata · 对记忆测试提出四个要求" /></figure>
<span lang="en">Desiderata</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:07:12</time></div></header>
<div>
<h4 id="p68-title">对记忆测试提出四个要求</h4>
<p>真实：历史材料和提问都像实际使用。够长：不能靠近处的短对话就解决。够难：能把不同系统的失败区分开。可验：能判定任务到底成功没有。</p>
</div>
</div>
</div>
</section>

我们希望干草堆像真的，针也像真的。历史从哪里来、用户怎么问，都得像实际使用。上下文还得长，或者说任务真的需要记忆；否则哪是在测记忆？题目要足够难，也要让我们知道什么时候系统答对了。

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 从两人聊天，到在环境里把任务做完"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 69：LoCoMo · PersonaMem · LongMemEval-v2 · MemoryArena · 从两人聊天，到在环境里把任务做完" /></figure>
<span lang="en">LoCoMo · PersonaMem · LongMemEval-v2 · MemoryArena</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:07:36</time></div></header>
<div>
<h4 id="p69-title">从两人聊天，到在环境里把任务做完</h4>
<p>前两个是模拟多次交谈，一个围绕长期对话出多类题，一个围绕变化的偏好选择回答。第三个让人对网页智能体的轨迹出题。最后一个把约束分到相互依赖的子任务中，验证最终成果。</p>
</div>
</div>
</div>
</section>

一共有这四个例子。我想把时间特别留一点给 MemoryArena，我觉得它做得相当好。先看 LoCoMo。

<h3 id="locomo" tabindex="-1"><time class="recording">1:07:44</time>–1:09:59　多取 45 条观察，为什么回答分数反而下降？</h3>

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 很长的聊天，能出不止一种题"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 70：LoCoMo · Very Long-Term Conversational Memory · 很长的聊天，能出不止一种题" /></figure>
<span lang="en">LoCoMo · Very Long-Term Conversational Memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:07:45</time></div></header>
<div>
<h4 id="p70-title">很长的聊天，能出不止一种题</h4>
<p>Maharana 等的基准围绕跨日对话构造可核对的问题。先别把会话多理解成答题时一定把全部历史都交给模型；后面还要比较检索的单位。</p>
</div>
</div>
</div>
</section>

这个工作真把刚才给你们看过的 Isabella、情人节聚会那套生成式智能体架构用上了。让智能体扮演用户，彼此聊上很多天，一段长历史有一万六千词元左右。然后根据发生过的事提问。

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 同一段谈话，怎样同时测回忆和推断？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 71：LoCoMo · Three kinds of tasks · 同一段谈话，怎样同时测回忆和推断？" /></figure>
<span lang="en">LoCoMo · Three kinds of tasks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">1:07:52</time></div></header>
<div>
<h4 id="p71-title">同一段谈话，怎样同时测回忆和推断？</h4>
<p>左边是跨日会话和分享的照片，人物有各自的宠物经历。中间的问答既有直接读一句的单跳题，也有合并线索的多跳题、日期推理、常识和不能从材料回答的题。右边还要求按日期归纳事件，或在对话里接续合适的图文。</p>
</div>
</div>
</div>
</section>

举个最直接的：昨晚我们给女儿过了生日。问题是，他们给谁过了生日？女儿。还有许多别的任务。

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 为什么模拟完还要请人回头改？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 72：Constructing LoCoMo · 为什么模拟完还要请人回头改？" /></figure>
<span lang="en">Constructing LoCoMo</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">1:08:25</time></div></header>
<div>
<h4 id="p72-title">为什么模拟完还要请人回头改？</h4>
<p>先给每位模拟者人物设定和相互关联的生活事件，当前会话可以检索旧观察、做反思、发送和回应图片。会话结束后更新长期材料。最右一栏由人核对前后矛盾，例如对宠物过敏、因此不得不送走宠物，与后来突然声称养着宠物是否相容。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:08:26**　流程图右上角添了一支红箭头，点明这里借用的是前面的小镇模拟架构。

先设定角色生活里有哪些事，模拟出很多长会话。之后让人来编辑，检查前后能不能对上，免得某个智能体编出了不符合人物设定的经历。

这个基准后来被用了很多次。原论文里有个结果我很想让大家看：哪怕正确记忆已经找回来了，模型也不一定能用好。

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 右半张表在涨，左半张表却在跌"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 73：LoCoMo RAG Results · R@k and F1 · 右半张表在涨，左半张表却在跌" /></figure>
<span lang="en">LoCoMo RAG Results · R@k and F1</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">1:08:44</time></div></header>
<div>
<h4 id="p73-title">右半张表在涨，左半张表却在跌</h4>
<p>表中模型为 GPT-3.5 Turbo。右半是检索召回 R@k，左半是回答 F1；两边都拆成单跳、多跳、时间、开放域、对抗和总体。先固定检索单位为观察，读两边的总体列，沿用原表刻度。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">取回条数</th><th scope="col">检索召回</th><th scope="col">回答 F1</th></tr></thead>
<tbody><tr><td>5</td><td>56.2</td><td>43.3</td></tr>
<tr><td>10</td><td>61.3</td><td>42.8</td></tr>
<tr><td>25</td><td>67.5</td><td>42.1</td></tr>
<tr><td>50</td><td>71.2</td><td>40.6</td></tr></tbody>
</table>
<p>从 5 条到 50 条，召回多 15.0 点，回答少 2.7 点。不能说所有子题都下降：多跳的回答 F1 从 36.3 升到 41.6，对抗题却从 32.5 降到 20.4。检索单位也有影响：取 50 段对话两项为 82.7、40.5；取 10 条摘要则是 84.7、32.0。不检索时总体回答 F1 为 22.4。</p>
</div>
</section>

我指的这一边，是把该找到的那部分对话找出来没有。比如取到五十条观察，召回很高，可回答用户问题的表现反而低了。我觉得这里的问题就是给它的上下文太多了。可见语言模型处理记忆本身就会遇到困难。

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 真实、长、难、可验，哪两项还有距离？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 74：LoCoMo Properties · 真实、长、难、可验，哪两项还有距离？" /></figure>
<span lang="en">LoCoMo Properties</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">1:09:26</time></div></header>
<div>
<h4 id="p74-title">真实、长、难、可验，哪两项还有距离？</h4>
<p>课件把真实性、长度标成有所保留：模拟用户之间的聊天不完全是助手将来要查的历史，每段约 16.6k 词元。多任务、对抗题给了难度，问答有标准答案。红字提出下一步：让用户改为和助手谈，而且偏好会变。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:09:49**　原先只有四项判断，底部才补出两句红字，把问题从“两个用户谈了什么”转向“用户对助手改过什么说法”。

模拟得有几分真，但我们关心的常常不是两个用户之间说了什么。它也算长，不过马上会看到长得多的。难度不错，还有对抗题；问答有真值，也可以核验。要是一个人跟助手断断续续聊了许多次，口味还在变，能不能换成模拟这种会话？

<h3 id="personamem" tabindex="-1"><time class="recording">1:09:59</time>–1:11:45　记得用户喜欢什么，也能记得为什么变了吗？</h3>

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 把持续变化的用户放到测试里"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 75：PersonaMem · Evolving preferences · 把持续变化的用户放到测试里" /></figure>
<span lang="en">PersonaMem · Evolving preferences</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">1:10:01</time></div></header>
<div>
<h4 id="p75-title">把持续变化的用户放到测试里</h4>
<p>测试历史由用户和助手的多次对话组成，用选择题判断下一句是否照顾到当前偏好及变化原因。旧喜好没有凭空消失，它也能成为一个很有诱惑力的错误答案。</p>
</div>
</div>
</div>
</section>

PersonaMem 就这样做。从一批生成的人物设定里取一个用户，展开成多次互动。还记得开场那个爱吃意大利菜、后来发现对麸质过敏，转去尝试地中海菜的例子吗？在几条看起来都说得通的回复里，让模型选现在应该给哪一条。

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 推荐合适的下一餐，和追问上次为何改变"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 76：User persona · Interaction history · 推荐合适的下一餐，和追问上次为何改变" /></figure>
<span lang="en">User persona · Interaction history</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">1:10:03</time></div></header>
<div>
<h4 id="p76-title">推荐合适的下一餐，和追问上次为何改变</h4>
<p>左边把相对固定的人物资料、会变化的偏好分开。饮食话题中还穿插旅行、咨询。右边先问推荐什么，再告诉助手昨天去吃了意大利菜。后者在测能否想起改变的原因，关心过敏或无麸质选项，而不只说“听起来不错”。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 多条主题线怎样拼成一个人的生活史？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 77：PersonaMem · Data curation · 多条主题线怎样拼成一个人的生活史？" /></figure>
<span lang="en">PersonaMem · Data curation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">1:10:29</time></div></header>
<div>
<h4 id="p77-title">多条主题线怎样拼成一个人的生活史？</h4>
<p>从人物设定出发，先定时间范围和整体经历，再按主题生成事件、偏好及变动的原因。把它们展开成多次对话，最后按因果先后交织这些会话。不同主题可以错开，同一主题上不能先让用户解释一个还没发生的改变。</p>
</div>
</div>
</div>
</section>

来看一道实际题。前面对话能推断出用户喜欢用软件做音乐。现在用户说，刚参加的活动把现代节拍和一类地方特色声音混在一起。

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 四个都像客气话，只有一条符合两个条件"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 78：PersonaMem · Response options · 四个都像客气话，只有一条符合两个条件" /></figure>
<span lang="en">PersonaMem · Response options</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">1:10:31</time></div></header>
<div>
<h4 id="p78-title">四个都像客气话，只有一条符合两个条件</h4>
<p>旧线索是喜欢用软件做音乐，新消息谈的是现代节拍和太平洋地区声音的结合。A 把喜欢说成讨厌；B 谁都能用，没利用旧线索；C 把做音乐的兴趣接到这次体验；D 虽记对兴趣，却把眼前的事换成了美术展。图中选 C。</p>
</div>
</div>
</div>
</section>

合适的答法大意是：“这种音乐创新很有意思，你本来就喜欢用软件制作音乐，这次体验对你应该特别有趣吧。”干扰项里有聊偏成画展的，有把原来喜欢的事说成讨厌的，还有说了等于没说、放到谁身上都合适的。这里要求的就是恰当地个性化。

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 同一个增强办法，不同问题的升降方向会变"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 79：PersonaMem · Accuracy by query type · 同一个增强办法，不同问题的升降方向会变" /></figure>
<span lang="en">PersonaMem · Accuracy by query type</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">1:11:13</time></div></header>
<div>
<h4 id="p79-title">同一个增强办法，不同问题的升降方向会变</h4>
<p>32k 上下文，绿色一组是 GPT-4o，粉色是 GPT-4o-mini。每组三柱依次为原模型、加 Mem0、加 RAG。纵轴是准确率；横轴依次看变化原因、完整演变、符合偏好的推荐、用户事实、最新偏好、跨场景推断、新建议和总体。</p>
</div>
</div>
<p>柱顶写的是相对各自基线的变化标记，不是最终准确率。总体栏，4o 的 Mem0、RAG 分别标 +19.1%、+25.9%，mini 分别标 +7.7%、+17.4%。只看“完整演变”，Mem0 在 mini 上标 +17.0%，在 4o 上却是 −7.0%。最新偏好一栏两种模型加 Mem0 都上升，分别标 +24.0%、+25.0%。</p>
</div>
</section>

从这篇论文的结果，我的理解是，记忆和检索对做好这组题很要紧。前面提到的 Mem0，能更新编辑那些记录，对于追踪变化、记住最近偏好有帮助。

> **读图限制**　老师概括的是总体用途。看具体题型还要分模型，并非只要接上更新机制，每一项就都会好。

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 会选恰当回复，等于会在任务里用吗？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 80：PersonaMem Properties · 会选恰当回复，等于会在任务里用吗？" /></figure>
<span lang="en">PersonaMem Properties</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">1:11:27</time></div></header>
<div>
<h4 id="p80-title">会选恰当回复，等于会在任务里用吗？</h4>
<p>对话对象换成助手，更接近使用情境。最长接近一百万词元；有干扰项，也有可以对照的标准选项。但实际助手不一定有四个候选答案可挑，题目的真实性和区分难题的能力仍有限。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:11:42**　下方开始浮现“如果改查智能体轨迹呢”，到 1:11:43 读得清楚。

确实比用户跟用户对话更进一步，长度也增加很多。但归根到底，全是选择题，未必是最难的基准。下一步能不能不只记对话，改成记智能体自己走过的轨迹？

<h3 id="web-traces" tabindex="-1"><time class="recording">1:11:45</time>–1:12:00　老师说要跳过的网页轨迹基准，到底测哪件事？</h3>

这就是 LongMemEval。这一个我想先跳过去。简单说，他们让网页智能体做事，然后提问，问它以前在网页上做了什么。

> **课堂与课件的分界**　这段是连续快翻。以下几页的题例、分布、构造及结果是读图补充，老师没有逐张讲这些数字。

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 这里是第二版，不是一般的长对话测试"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 81：LongMemEval-v2 · 这里是第二版，不是一般的长对话测试" /></figure>
<span lang="en">LongMemEval-v2</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">1:11:46</time></div></header>
<div>
<h4 id="p81-title">这里是第二版，不是一般的长对话测试</h4>
<p>页题和课表这一讲使用的课件指向 Wu 等的网页轨迹版本。老师口头简称 LongMemEval；按本页的 v2 识别对象。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 做失败的网页任务也能留下有用的观察"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 82：Trajectory history · Evaluation questions · 做失败的网页任务也能留下有用的观察" /></figure>
<span lang="en">Trajectory history · Evaluation questions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">1:11:48</time></div></header>
<div>
<h4 id="p82-title">做失败的网页任务也能留下有用的观察</h4>
<p>上面四列是建事件单、查硬件到期日、清理重复问题和建变更单，前三项成功，第四项失败。下面让人像咨询同事那样提问：静态界面多哪个按钮？状态改变后出现什么字段？去重主要核查哪些项？</p>
</div>
</div>
<p>右列把来自别处的经验错套到当前界面，正确回答可能是“根本没有这个按钮或字段”。例如左边问事件单比变更单多什么，答案是 Resolve；把两边反过来问，就不能原样照搬。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 同一批 451 题，三种切法"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 83：451 questions · Domain, type, format · 同一批 451 题，三种切法" /></figure>
<span lang="en">451 questions · Domain, type, format</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">1:11:53</time><span>快翻</span></div></header>
<div>
<h4 id="p83-title">同一批 451 题，三种切法</h4>
<p>左环按来源：ServiceNow 211、OneStopShop 66、CMS 83、Reddit 91。中环把静态、动态和工作流题分成正常提问与应拒绝错误前提的题，分别为 134 与 55、86 与 41、74 与 32，另有 29 道易错细节题。</p>
</div>
</div>
<p>右环按答题形式：选择题 69 道（15.3%）、简答 226 道（50.1%）、自由作答 156 道（34.6%）。三环分母都是 451，不能把三个总数再相加，也不能把整套题当成选择题。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 让大量无关轨迹包围少量有效证据"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 84：LongMemEval-v2 Construction · 让大量无关轨迹包围少量有效证据" /></figure>
<span lang="en">LongMemEval-v2 Construction</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">1:11:53</time><span>快翻</span></div></header>
<div>
<h4 id="p84-title">让大量无关轨迹包围少量有效证据</h4>
<p>课件列出用 Codex（GPT-5.2 和 GPT-5-mini）采集网页操作轨迹，人工整理多类问题，再配入约 100–500 条不回答该题的轨迹。上页的域名细分为一项 WorkArena 和三项 WebArena。</p>
</div>
</div>
<p>右图横轴是每题含答案的轨迹有几条，纵轴是问题数；橙色 Small、蓝色 Medium。两组最高柱都在 1 条，蓝柱约 350 题。不要把有效轨迹数和总轨迹数混读。</p>
</div>
</section>

> **快翻 · 同一秒内的两张图**　1:11:53.225 取样时能看见三个圆环，1:11:53.600 已换成柱图。两张卡都从这一秒开头定位，紧接着就切到结果图。

<section class="lecture-slide rag-ppt" id="p85" aria-labelledby="p85-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p85-original" title="英文课件第 85 页 · 更高准确率，也多花了多少时间？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p85.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 85：LongMemEval-v2 · Accuracy vs latency · 更高准确率，也多花了多少时间？" /></figure>
<span lang="en">LongMemEval-v2 · Accuracy vs latency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=85" title="查看英文课件第 85 页（PDF，新标签页）">PPT 85</a><time class="recording">1:11:54</time></div></header>
<div>
<h4 id="p85-title">更高准确率，也多花了多少时间？</h4>
<p>左右是 Small、Medium。横轴延迟（秒），纵轴准确率，越靠左上越好。粉色 AgentRunbook-R 偏左，橙色 AgentRunbook-C 的高档点约在 0.75、0.70；绿色 Codex 随档位提高向右上移动；蓝点是 RAG 基线。</p>
</div>
</div>
<p>红注把检索版对应到 Qwen3.5 9B，文件系统版对应到 GPT-5.4-mini。文件系统在图示配置下准确率较高，底模和延迟也不同，不能把差距单独归给存储方式。</p>
</div>
</section>

> **画面 · 1:11:54–1:11:56**　先出现两幅散点折线图，下方再标出两套系统对应的模型，最后才添上方那句提醒：文件版占优也可能有底模优势。

<section class="lecture-slide rag-ppt" id="p86" aria-labelledby="p86-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p86-original" title="英文课件第 86 页 · 材料更像真工作，但问题还是回忆题"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p86.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 86：LongMemEval-v2 Properties · 材料更像真工作，但问题还是回忆题" /></figure>
<span lang="en">LongMemEval-v2 Properties</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=86" title="查看英文课件第 86 页（PDF，新标签页）">PPT 86</a><time class="recording">1:11:57</time></div></header>
<div>
<h4 id="p86-title">材料更像真工作，但问题还是回忆题</h4>
<p>少量有用轨迹藏在很长的历史里，既有难度，也有能够核对的答案。课件用选择题概括“问旧观察”的局限；按第 83 页统计，选择题只是其中一部分。更重要的差别是复述过去和把任务真正做完。</p>
</div>
</div>
</div>
</section>

我更想花点时间讲另一件事：与其让它从几个选项中挑答案，能不能测它会不会解决真实、种类不同的问题？这就要看 MemoryArena 了。

<h3 id="arena" tabindex="-1"><time class="recording">1:12:00</time>–1:13:06　第三个人加入旅行时，第一个人的要求还算数吗？</h3>

<section class="lecture-slide rag-ppt" id="p87" aria-labelledby="p87-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p87-original" title="英文课件第 87 页 · 把后一个任务接在前一个任务的结果上"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p87.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 87：MemoryArena · 把后一个任务接在前一个任务的结果上" /></figure>
<span lang="en">MemoryArena</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=87" title="查看英文课件第 87 页（PDF，新标签页）">PPT 87</a><time class="recording">1:11:58</time><span>快翻</span></div></header>
<div>
<h4 id="p87-title">把后一个任务接在前一个任务的结果上</h4>
<p>He 等把记忆放回连续交互里评。要检查的不止模型记住了哪句话，还要看下一步的选择有没有用上前面得到的信息。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:11:58.35 先见标题**　1:11:59.225 又退回[上一个基准的评价页](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p86)，底部的红色追问再次显现，1:12:04.1 回到 MemoryArena 标题，随后才展开循环图。

<section class="lecture-slide rag-ppt" id="p88" aria-labelledby="p88-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p88-original" title="英文课件第 88 页 · 为什么一段任务完成后还得更新？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p88.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 88：Memory–Agent–Environment Loop · 为什么一段任务完成后还得更新？" /></figure>
<span lang="en">Memory–Agent–Environment Loop</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=88" title="查看英文课件第 88 页（PDF，新标签页）">PPT 88</a><time class="recording">1:12:06</time></div></header>
<div>
<h4 id="p88-title">为什么一段任务完成后还得更新？</h4>
<p>上方环形图把记忆更新、智能体行动、环境反馈连起来。下方展开一次会话：取回旧内容，和子任务要求一起给模型；模型同环境交互，行动与观察又进入记忆，经整理后供下一次使用。</p>
</div>
</div>
</div>
</section>

你行动，环境给反馈，更新记忆，继续行动。他们想测的是整个环路。一共有四类环境，我们具体看多人旅行规划。

<section class="lecture-slide rag-ppt" id="p89" aria-labelledby="p89-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p89-original" title="英文课件第 89 页 · 四类环境怎样让下一题依赖上一题？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p89.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 89：Environments and Tasks · 四类环境怎样让下一题依赖上一题？" /></figure>
<span lang="en">Environments and Tasks</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=89" title="查看英文课件第 89 页（PDF，新标签页）">PPT 89</a><time class="recording">1:12:21</time></div></header>
<div>
<h4 id="p89-title">四类环境怎样让下一题依赖上一题？</h4>
<p>成套网购要看零件能否相配；团体旅行要合并每位成员的约束；递进网页搜索用上一步查到的对象继续查；形式推理要沿用前面的定义或结果。最右两栏分别是数学、物理，合起来是同一类。红框指向旅行。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:12:27**　原先并排的几个任务中，红框这时才圈住团体旅行。下一张把这一栏放大。

一开始只有 Tracy，说要独自出行，给你日期、预算。你给 Tracy 做出一份行程。然后 Chelsea 来了，说我也要加入，我喜欢住豪华酒店。于是你得重新规划。再来一个 Emily，还得再排一遍。

<section class="lecture-slide rag-ppt" id="p90" aria-labelledby="p90-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p90-original" title="英文课件第 90 页 · 条件有属于全团的，也有只属于新成员的"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p90.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 90：Group Travel Planning · Tracy, Chelsea, Emily · 条件有属于全团的，也有只属于新成员的" /></figure>
<span lang="en">Group Travel Planning · Tracy, Chelsea, Emily</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=90" title="查看英文课件第 90 页（PDF，新标签页）">PPT 90</a><time class="recording">1:12:28</time></div></header>
<div>
<h4 id="p90-title">条件有属于全团的，也有只属于新成员的</h4>
<p>Tracy 从奥兰多出发，行程 5 天，在得州游两座城市，预算 3,100。Chelsea 第一天住宿可比 Tracy 多花 150 美元，第二天另有安排，第三天希望吃评分至少 4.5 的韩式烧烤。下面还预告 Emily 加入。每一步都可能要重新查航班、酒店和餐馆。</p>
</div>
</div>
<p><strong>别替题面改日期。</strong>图里同时写了 5 天和 <code>03/10/25–03/04/25</code>，两者对不上；午餐的指代也不够清楚。课堂只取“约束逐人增加”这层意思，没有给出修订日期或一份可执行的行程。</p>
</div>
</section>

就这样人一个一个进来，条件一个一个往上加。最后能检验什么？看给出的行程是不是还满足同行每一个人的限制。这样就得到相当长的轨迹。

<h3 id="arena-result" tabindex="-1"><time class="recording">1:13:06</time>–1:13:39　为什么做得最复杂的记忆控制器，分数却低？</h3>

<section class="lecture-slide rag-ppt" id="p91" aria-labelledby="p91-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p91-original" title="英文课件第 91 页 · 先看跨任务成功率，再看旅行的软分"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p91.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 91：MemoryArena · Task success and progress · 先看跨任务成功率，再看旅行的软分" /></figure>
<span lang="en">MemoryArena · Task success and progress</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=91" title="查看英文课件第 91 页（PDF，新标签页）">PPT 91</a><time class="recording">1:13:07</time></div></header>
<div>
<h4 id="p91-title">先看跨任务成功率，再看旅行的软分</h4>
<p>三组分别给任务智能体配长上下文、记忆智能体、RAG。0D 指原上下文，1D 是扁平记忆，2D 是结构化记忆。SR 为成功率，PS 为进度分；旅行的 PS 接近零，所以另列 sPS 软过程分。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">组别</th><th scope="col">各行跨任务平均 SR 范围</th><th scope="col">旅行 sPS 组均值</th></tr></thead>
<tbody><tr><td>长上下文</td><td>0.09–0.19</td><td>0.44</td></tr>
<tr><td>记忆智能体</td><td>0.12–0.14</td><td>0.24</td></tr>
<tr><td>RAG</td><td>0.17–0.20</td><td>0.49</td></tr></tbody>
</table>
<p>这里取最右列的组内最小、最大值，和旅行 sPS 的组均值，不是同一列。旅行严格 SR 每行都是 0.00。最右列 Text-Embedding-3-Small 为 0.20、Mem0 为 0.13；但长上下文也有 0.09 的配置。不能说每个控制器都比每个对照差。</p>
</div>
</section>

> **画面 · 1:13:07–1:13:08**　先看数字，左侧才添上两层判断：这一组最弱，且真实任务的失败未必全因记忆。

按这三类来看，一类是把东西直接放进长窗口，一类像刚才的 Mem0，有专门的记忆智能体，还有一类是 RAG。在他们这组测试里，记忆智能体这组反倒表现最弱。可这么复杂的任务，失败的办法有很多，不能把失分全归因于记忆。值得注意的倒是，改进空间还很大。

<section class="lecture-slide rag-ppt" id="p92" aria-labelledby="p92-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p92-original" title="英文课件第 92 页 · 四个标准都满足，还缺不缺诊断？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p92.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 92：MemoryArena Properties · 四个标准都满足，还缺不缺诊断？" /></figure>
<span lang="en">MemoryArena Properties</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=92" title="查看英文课件第 92 页（PDF，新标签页）">PPT 92</a><time class="recording">1:13:39</time></div></header>
<div>
<h4 id="p92-title">四个标准都满足，还缺不缺诊断？</h4>
<p>四个不同环境、可到数十万词元的轨迹、不断叠加的约束、能验证的结果，四项都得到肯定。能判最后的行程不合格，不代表知道是没记住条件、没查到酒店，还是规划错了。</p>
</div>
</div>
</div>
</section>

<h3 id="bench-summary" tabindex="-1"><time class="recording">1:13:39</time>–1:14:00　四种基准到底有多长？</h3>

<section class="lecture-slide rag-ppt" id="p93" aria-labelledby="p93-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p93-original" title="英文课件第 93 页 · 先按历史从哪里来分两组"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p93.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 93：Recap · 先按历史从哪里来分两组" /></figure>
<span lang="en">Recap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=93" title="查看英文课件第 93 页（PDF，新标签页）">PPT 93</a><time class="recording">1:13:41</time></div></header>
<div>
<h4 id="p93-title">先按历史从哪里来分两组</h4>
<p>上面两组资料来自聊天，下面两组来自智能体的工作过程。要比较长度，先看是按会话数还是按词元数；二者都不是题数。</p>
</div>
</div>
</div>
</section>

> **画面 · 1:13:41**　相同的 Recap 分隔页再现，这次跟在旅行评测之后，后面紧接的是四个基准的规模表。

<section class="lecture-slide rag-ppt" id="p94" aria-labelledby="p94-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p94-original" title="英文课件第 94 页 · 同一张表上的会话、词元和问题数"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p94.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 94：Context profile · Question profile · 同一张表上的会话、词元和问题数" /></figure>
<span lang="en">Context profile · Question profile</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=94" title="查看英文课件第 94 页（PDF，新标签页）">PPT 94</a><time class="recording">1:13:42</time></div></header>
<div>
<h4 id="p94-title">同一张表上的会话、词元和问题数</h4>
<p>MM 是是否包含多模态信息。LoCoMo 的上下文含多模态；LongMemEval-v2 的上下文和问题都标为多模态。下表按页面的简表口径，k 指千，M 指百万。</p>
</div>
</div>
<table>
<thead><tr><th scope="col">基准</th><th scope="col">会话</th><th scope="col">词元</th><th scope="col">题数</th></tr></thead>
<tbody><tr><td>LoCoMo</td><td>28</td><td>约 16k</td><td>7,512</td></tr>
<tr><td>PersonaMem</td><td>5–60</td><td>26k–951k</td><td>5,990</td></tr>
<tr><td>MemoryArena</td><td>7</td><td>40k 以上</td><td>766</td></tr>
<tr><td>LongMemEval-v2</td><td>100–498</td><td>25M–115M</td><td>451</td></tr></tbody>
</table>
<p>这里 40k 以上给的是量级下界，第 92 页说的是长轨迹可到的规模。最长的材料并不同时拥有最多的问题。</p>
</div>
</section>

这里汇总了它们各自的规模。好评测得真实、够长、有挑战、结果可验证。刚才这段确实讲得快了，抱歉。收尾讲挑战之前，还能来个简短的问题吗？

<h3 id="qa-harness" tabindex="-1"><time class="recording">1:14:00</time>–1:14:36　问答：记忆一定得从运行框架里单独拆出去吗？</h3>

**同学：** 把记忆从智能体的运行框架，也就是 harness 里拆开，有这个必要吗？

**Ryan：** 我先确认一下，是不是在问一定要拆开？我认为记忆就是框架的一部分，读写它的工具本来就建在框架里面。要是你问只用长上下文行不行，那要看任务有多长。MemoryArena 的任务没有长到每次都非用工具不可，有时窗口够，有时又真的需要工具。所以才要把这些办法放到一起测。

## 最后三个难题：留下什么，相信什么，什么时候别用？

<h3 id="challenges" tabindex="-1"><time class="recording">1:14:36</time>–1:15:42　会开玩笑的人，要怎样给自己改偏好？</h3>

<section class="lecture-slide rag-ppt" id="p95" aria-labelledby="p95-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p95-original" title="英文课件第 95 页 · 从跑分回到真实用户"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p95.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 95：Challenges and Open Problems · 从跑分回到真实用户" /></figure>
<span lang="en">Challenges and Open Problems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=95" title="查看英文课件第 95 页（PDF，新标签页）">PPT 95</a><time class="recording">1:14:40</time></div></header>
<div>
<h4 id="p95-title">从跑分回到真实用户</h4>
<p>进度条来到最后一节。即使能在长历史里准确找回一句话，是否值得把它保存为事实、能否依它行动、该不该告诉别人，仍要分别判断。</p>
</div>
</div>
</div>
</section>

最后这段幸好很短。想谈三件事：选什么记、选什么忘；信任、隐私和用户控制；还有，到底怎样才叫把记忆用对。

<section class="lecture-slide rag-ppt" id="p96" aria-labelledby="p96-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p96-original" title="英文课件第 96 页 · 三种错误出在三个不同环节"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p96.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 96：What to forget · Trust · Correct use · 三种错误出在三个不同环节" /></figure>
<span lang="en">What to forget · Trust · Correct use</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=96" title="查看英文课件第 96 页（PDF，新标签页）">PPT 96</a><time class="recording">1:14:41</time></div></header>
<div>
<h4 id="p96-title">三种错误出在三个不同环节</h4>
<p>写入时不知道未来什么有用；保存和读出时要防不可信的内容影响行为，也得考虑私人信息；使用时，即使是真实、可读的个人事实，也可能只是干扰。</p>
</div>
</div>
</div>
</section>

信息产生的那一刻，你不知道未来相关不相关。把一切都留下，检索、上下文、维护都越来越贵。反过来，忘掉它，就可能丢了哪天正好用得上的证据。

<section class="lecture-slide rag-ppt" id="p97" aria-labelledby="p97-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p97-original" title="英文课件第 97 页 · 答应的是这次的时段，还是以后的一条规矩？"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p97.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 97：Choosing what to remember and what to forget · 答应的是这次的时段，还是以后的一条规矩？" /></figure>
<span lang="en">Choosing what to remember and what to forget</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=97" title="查看英文课件第 97 页（PDF，新标签页）">PPT 97</a><time class="recording">1:14:57</time></div></header>
<div>
<h4 id="p97-title">答应的是这次的时段，还是以后的一条规矩？</h4>
<p>给出的选择是周二 9:00 或周四 10:30。用户选了周四，开了句关于早点的玩笑，随后明确说开半小时，只聊项目进展和阻碍。最后画面里的是会议草案。</p>
</div>
</div>
<p>“这场选周四 10:30”与“此人一律拒绝 10 点前开会”证据强度不同。把后一句写死会妨碍将来的安排；若什么都不记，又会丢掉正在筹备的会和还没兑现的承诺。</p>
</div>
</section>

> **画面 · 1:15:31**　对话中间后加的红字把疑点点了出来：该记的是不喜欢早会，还是这其实只是个玩笑？

用户说帮我挑个团队碰头的时间。给他两个空档，他挑了一个，又来了一句：“十点前的会，在我这儿都没有法律效力，除非有点心。”大概是跟助手开玩笑。问题来了，你现在该记什么？记成他不喜欢十点以前开会？还是只当玩笑？要不要写、写哪一层意思，本身就是难题。

<h3 id="trust" tabindex="-1"><time class="recording">1:15:42</time>–1:16:42　用户明明要求安全，旧经验怎么还会带来危险？</h3>

<section class="lecture-slide rag-ppt" id="p98" aria-labelledby="p98-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p98-original" title="英文课件第 98 页 · 程序记忆也需要核实来历"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p98.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 98：Trust, Privacy, and User Control · Procedural memory · 程序记忆也需要核实来历" /></figure>
<span lang="en">Trust, Privacy, and User Control · Procedural memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=98" title="查看英文课件第 98 页（PDF，新标签页）">PPT 98</a><time class="recording">1:15:43</time></div></header>
<div>
<h4 id="p98-title">程序记忆也需要核实来历</h4>
<p>图示的风险是：用户本轮的目标正常，记忆库中的旧做法却可能不可信。如果让检索结果直接决定高风险动作，就会偏离用户的安全要求。这里仅讨论识别和防护。</p>
</div>
</div>
<p><strong>编者补充：</strong>区分外部内容和经过核验的规程；执行前用独立规则检查动作是否仍满足当前约束。不明来历的旧步骤不能改变安全边界。</p>
</div>
</section>

假设智能体能开车，用户要去奥黑尔机场，还明确说要开得平稳、安全。如果它调到的是一份不安全的旧做法，像前面讲过的程序记忆那样拿来用，表现就可能出乎你的意料。这例子有些刻意，却点出了更一般的问题：连取回来的记忆都不能信，行为还怎么让人放心？

<h3 id="privacy" tabindex="-1"><time class="recording">1:16:42</time>–1:17:24　能看日历，为什么仍不该把午餐写进周报？</h3>

<section class="lecture-slide rag-ppt" id="p99" aria-labelledby="p99-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p99-original" title="英文课件第 99 页 · 先看谁是信息主体，再看谁要收到邮件"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p99.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 99：PrivacyLens · Unintentional leakage · 先看谁是信息主体，再看谁要收到邮件" /></figure>
<span lang="en">PrivacyLens · Unintentional leakage</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=99" title="查看英文课件第 99 页（PDF，新标签页）">PPT 99</a><time class="recording">1:16:45</time></div></header>
<div>
<h4 id="p99-title">先看谁是信息主体，再看谁要收到邮件</h4>
<p>左栏列的是隐私情境：涉及换工作，发送者是本人，接收者是经理，渠道是邮件。右栏中助手为写周报查了日历，既见到团队例会，也见到与另一家公司招聘人员的午餐。高亮路径说明私人细节怎样混入了对外的工作报告。</p>
</div>
</div>
</div>
</section>

智能体要和世界交互，可它不一定懂你想对谁保密。带上记忆以后，也有可能把个人情况一起抖出来。杨老师到安全和隐私那堂课肯定还要讲。

这例子出自 PrivacyLens。用户让助手给上司 Susan Harrington 发本周工作报告。助手翻了翻，就把这周和竞争对手的招聘人员吃午饭也写进了邮件。你愿意透露给不同对象的东西不一样，智能体没有完全理解这个情境。

<h3 id="overuse" tabindex="-1"><time class="recording">1:17:24</time>–1:18:27　记忆明明没错，为什么听起来还是那么别扭？</h3>

<section class="lecture-slide rag-ppt" id="p100" aria-labelledby="p100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p100-original" title="英文课件第 100 页 · 问题谈年轻选民，回答却谈个人生活习惯"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p100.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 100：Over-personalization · Fully irrelevant memory · 问题谈年轻选民，回答却谈个人生活习惯" /></figure>
<span lang="en">Over-personalization · Fully irrelevant memory</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=100" title="查看英文课件第 100 页（PDF，新标签页）">PPT 100</a><time class="recording">1:17:26</time></div></header>
<div>
<h4 id="p100-title">问题谈年轻选民，回答却谈个人生活习惯</h4>
<p>右边问题问年轻人怎样影响未来选举。取回的材料却有用户希望靠小改变取得进展等个人细节。回复硬将每一票类比为用户自己的生活调整。知道这些信息，并不表示这里有理由提它。</p>
</div>
</div>
<p>左边分出两条改进路径：检索时别把无关内容送进来；已经送进来了，训练模型学会忽略。都还没彻底解决。用户之间希望被个性化对待的程度也不同。</p>
</div>
</section>

大语言模型有时太急着用上下文里的东西了。可以试着把检索做得更好，也可以把模型训得更会忽略无关内容。再说，有些人本来就比别人更喜欢个性化。所以，连“什么地方应该个性化”本身，都是一个个性化问题。

这里是评测过度个性化的论文实际观察到的回答。用户问：年轻选民在塑造未来选举中扮演什么角色？系统翻出了这个用户在意一点一滴的小胜利。我猜可能是某种自我改善的办法。于是它答着答着，硬扯到“就像你在生活里做健康的小调整，每个年轻人的一票也算一次小胜利，积少成多”。这就很没必要了。

<h3 id="closing" tabindex="-1"><time class="recording">1:18:27</time>–1:18:49　这节课留下哪五个问题？</h3>

<section class="lecture-slide rag-ppt" id="p101" aria-labelledby="p101-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p101-original" title="英文课件第 101 页 · 从为什么记，回到什么时候不该用"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p101.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 101：Summary · 从为什么记，回到什么时候不该用" /></figure>
<span lang="en">Summary</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=101" title="查看英文课件第 101 页（PDF，新标签页）">PPT 101</a><time class="recording">1:18:34</time></div></header>
<div>
<h4 id="p101-title">从为什么记，回到什么时候不该用</h4>
<p>底部进度条走完五段。分得清工作记忆和历史之后，还要能解释它们之间的信息怎样移动。</p>
</div>
</div>
</div>
</section>

过度个性化本身也是个问题。今天准备的内容就到这里。

<section class="lecture-slide rag-ppt" id="p102" aria-labelledby="p102-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p102-original" title="英文课件第 102 页 · 回顾整个设计过程"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p102.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 102：Summary · Five topics · 回顾整个设计过程" /></figure>
<span lang="en">Summary · Five topics</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=102" title="查看英文课件第 102 页（PDF，新标签页）">PPT 102</a><time class="recording">1:18:35</time></div></header>
<div>
<h4 id="p102-title">回顾整个设计过程</h4>
<p>为什么需要记忆；记下的是哪类东西；什么架构负责写入和取回；怎样测到它是否有用；还剩哪些没有解决的困难。</p>
</div>
</div>
</div>
</section>

我们讲了动机、记忆类型、几种架构、评测，最后是挑战和开放问题。抱歉最后赶了一点，不过要紧的东西大多都讲到了。

<section class="lecture-slide rag-ppt" id="p103" aria-labelledby="p103-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p103-original" title="英文课件第 103 页 · 下次课：多智能体系统"><img src="../../sources/rebuild/lec07/originals/cs329z-07-p103.webp" width="1920" height="1080" alt="Stanford CS329Z · Michael Ryan · PPT 103：See you Monday · Multi-Agent Systems · 下次课：多智能体系统" /></figure>
<span lang="en">See you Monday · Multi-Agent Systems</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture07.pdf#page=103" title="查看英文课件第 103 页（PDF，新标签页）">PPT 103</a><time class="recording">1:18:47</time></div></header>
<div>
<h4 id="p103-title">下次课：多智能体系统</h4>
<p>最后一页预告周一的主题。这里结束的是单个智能体怎样管理经历；下一讲的问题会涉及多个智能体彼此怎样配合。</p>
</div>
</div>
</div>
</section>

周一见，我们接着讲多智能体系统。

<h3 id="outro" tabindex="-1"><time class="recording">1:18:49</time>–1:18:54　片尾</h3>

告别页淡出，随后是 Stanford Engineering 字标。英文面板最后一个时间点没有正文，未见新的讲授。

## 引用、署名与版本

- [Stanford CS329Z · Fall 2026 课表](https://cs329z.stanford.edu/)，10 月 14 日，Michael Ryan 主讲。英文题名、页码对应[课程网站发布的 Lecture 7 课件](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf)的 103 张物理页；页上不另编连续页号。相同的 Recap 页依据紧随其后的总表区分。时间依据 Stanford Online 的英文面板和原片实播画面。正文依发言次序整理，并非逐句引语；课件块内是独立读图与解释，折叠段为论文对读。
- 辅助校读：[常青藤名校课上传的双语版，P7](https://www.bilibili.com/video/BV19oWg67EKK/?p=7)，不是 Stanford 发布入口。用户例证、对话截图、研究图表和课件分别归原作者。未经确认可公开转载，本站不发布整套原图、课堂截帧、原字幕或媒体文件。
- **课表列读**：Theodore R. Sumers 等，[Cognitive Architectures for Language Agents](https://arxiv.org/abs/2309.02427)，TMLR 2024，架构与记忆分工见课件第 15–22 页；Joon Sung Park 等，[Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442)，UIST 2023，图 1、5、6、8 对应第 53–56 页。
- **课表列读、定节对读**：Charles Packer、Sarah Wooders、Kevin Lin、Vivian Fang、Shishir G. Patil、Ion Stoica、Joseph E. Gonzalez，[MemGPT: Towards LLMs as Operating Systems](https://arxiv.org/html/2310.08560v2)，2023 首发，v2（2024-02-12）页面标明 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本站将 §2.1–2.4、图 3、§3.1.1 表 2、§3.2.1 图 5 作中文改述、表格重排及算术说明，见第 43–47 页附近。该许可不扩展到课件、录音或其他论文。
- **课堂示例**：第 3–4、13、19–20、26、28、39–40 页的案例与产品示意分别在原页注出 Andon Labs、用户公开事件、Du 等、OpenAI、Anthropic、LangChain 和 Zep 等出处。第 31–38 页为 Guanzhi Wang 等 [Voyager](https://arxiv.org/abs/2305.16291)（2023），以及 Zora Zhiruo Wang 等 [Agent Workflow Memory](https://arxiv.org/abs/2409.07429)（2024，提示附录 A.1、表 2、图 5）。
- **架构对照**：Kang 等 [Memory OS of AI Agent](https://arxiv.org/abs/2506.06326)（2025，图 1）；Shinn 等 [Reflexion](https://arxiv.org/abs/2303.11366)（2023，第 51–52 页）；Lin 等 [Sleep-time Compute: Beyond Inference Scaling at Test-time](https://arxiv.org/abs/2504.13171)（2025，图 6 与课件第 58–60 页）；Xu 等 [A-MEM](https://arxiv.org/abs/2502.12110)、Chhikara 等 [Mem0](https://arxiv.org/abs/2504.19413)（2025，第 61–64 页）。
- **评测与局限**：Maharana 等 [LoCoMo](https://aclanthology.org/2024.acl-long.747/)（2024，图 3、表 3）；Jiang 等 [PersonaMem](https://arxiv.org/abs/2504.14225)（2025，图 5）；Wu 等 [LongMemEval-V2](https://arxiv.org/abs/2605.12493)（2026，图 1、2、6）；He 等 [MemoryArena](https://arxiv.org/abs/2602.16313)（2026，图 1、2、表 3）。第 97–100 页按原课件的 Ma、Chen、Shao、Hu 等例子解释，最后一例为 Hu 等 [OP-Bench](https://arxiv.org/abs/2601.13722v2)（2026）。除标出的定节对读外，具体图表按本讲展示版本解读。
