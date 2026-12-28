---
source: Stanford CS329Z · Fall 2026 · 11 月 11 日 · John Yang 主讲 · LLM-as-Judge & Evaluation Infrastructure
video: Stanford Online · J61-q-mk9y0 · 1:20:02 · 平台标题为 Lecture 13
license: 课程及课件归原作者。中文逐段译述和图表注解为本站整理；在线原页由浏览器从斯坦福官网载入。未获公开转载课件、录像、字幕或课堂截图的授权。
status: 小节按发言分段，课件时间为原片可辨整秒。部分为讲台投影，封面只见局部。快翻另记实见点，不作逐帧断言。43:28 与 44:33 附近的学生原话不可辨，按讲者复述交代。
---

# 模型当裁判与评测设施 · 课堂逐段译述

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

## 验证器出了错，分数会往哪个方向走？

<h3 id="opening" tabindex="-1"><time class="recording">00:00</time>–04:08　比起解一道题，为什么还要费心设计验收？</h3>

今天我们专门看两件事：语言模型能不能当裁判，以及拿到一堆判决，究竟怎样报告评测结果。

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p01-original" title="英文课件第 1 页 · 验收工作也需要验收"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p01.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 1：LLM-as-Judge &amp; Evaluation Infrastructure。验收工作也需要验收" /></figure>
<span lang="en">LLM-as-Judge &amp; Evaluation Infrastructure</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">PPT 1</a><time class="recording">00:06</time></div></header>
<div>
<h4 id="p01-title">验收工作也需要验收</h4>
<p>这堂课追问的是：智能体交出一件东西，谁来判？判一次以后，凭什么相信这个判决？如果同一道题做了几次，又怎样把判决汇成一个分数？</p>
</div>
</div>
<p>课件署名 Diyi Yang、Michael Ryan、John Yang，本堂由 John Yang 主讲。录像标题中的 Lecture 13 指常规授课序号；按含嘉宾讲座、访谈的课表顺序，这是第 15 讲。</p>
<p class="text-sm text-ink-2">画面：开场 00:00–00:05 是校名片头和转场。封面在讲台右侧只露出标题和署名的一部分。</p>
</div>
</section>

上次谈基准，来来回回讲的是题目、环境、验证。沿着这个结构，就能把写程序、上网办事、操作电脑这些工作变成一道道能测的题。这次把镜头拉近一点，只盯住最后那一块。

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p02-original" title="英文课件第 2 页 · 从“谁判”走到“报哪个数”"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p02.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 2：Roadmap。从“谁判”走到“报哪个数”" /></figure>
<span lang="en">Roadmap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">PPT 2</a><time class="recording">00:16</time></div></header>
<div>
<h4 id="p02-title">从“谁判”走到“报哪个数”</h4>
<p>路线图给动机、评分器类型、模型裁判分别预留 7、13、35 分钟，再用 20 分钟谈偏差和验证，5 分钟谈随机性。这里是计划用时。</p>
</div>
</div>
<p>贯穿五段的要求是可靠和客观。最后一段换了一个问题：暂时相信每次的判决，再讨论多次运行。</p>
<p class="text-sm text-ink-2">画面：00:16 先见投影局部；00:44 可看完整路线图。</p>
</div>
</section>

同一个模型可以报很多种指标。先得有人给每份作业打分，才谈得上指标。程序题跑测试；两家聊天机器人在对战平台上回答问题，可以请人来投票。可是能找来的人就这么多，每个人能坐下来批卷的时间也有限。有没有机会让模型顶上一部分？

在 Transformer 成为主流之后，早在 2018、2019 年前后，大家就开始重新想这个问题。最初只是比较两段文字，能不能不用 BLEU、ROUGE？再往下走，是能不能模仿人更喜欢什么。这条线和后来的奖励模型、从人类反馈中做强化学习（RLHF）连在一起。

更近的一步是让裁判自己动手。比如智能体做出一个网站，要把所有好坏都写成测试，既费事，又有不少地方根本没有唯一正确答案。能不能让另一个智能体实际用一遍这个网站，试过再说？

当然，模仿人的模型并不完美。我们还得检查它的偏好、同一张卷子再判会不会改口、它跟真人的选择是否相符。最后把裁判暂时放下：如果同一道题让**做题的模型**跑了好几次，怎样把这几次说清楚？照例，随时打断提问。

<h3 id="checks" tabindex="-1"><time class="recording">04:08</time>–06:44　能用代码检查的，只有代码吗？</h3>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p03-original" title="英文课件第 3 页 · 验证为什么值得单讲？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p03.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 3：Motivation。验证为什么值得单讲？" /></figure>
<span lang="en">Motivation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">PPT 3</a><time class="recording">04:08</time></div></header>
<div>
<h4 id="p03-title">验证为什么值得单讲？</h4>
<p>如果分数不对，原因可能在交卷者，也可能在批卷者。接下来的例子先把这两者分开，再看同一个交卷者多做几遍会怎样。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：短暂出现于讲台投影，随即切到任务流程。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p04-original" title="英文课件第 4 页 · 任务的三块和中间的交互"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p04.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 4：Task formulation。任务的三块和中间的交互" /></figure>
<span lang="en">Task formulation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">PPT 4</a><time class="recording">04:12</time></div></header>
<div>
<h4 id="p04-title">任务的三块和中间的交互</h4>
<p>左边的问题是：要求视频缩放到 1280×720，出来却是 1920×1080，请查原因。中间是智能体和环境之间的往返，既能在终端、浏览器、模拟器中发生，也可能涉及现实世界。</p>
</div>
</div>
<p>智能体观察、行动，再根据结果继续；交上来的产物才从中间流到右边。右边既可跑单元或端到端测试，也可用量表或偏好做判断。题意、可操作的环境、验收方法构成这里说的三块。</p>
<p class="text-sm text-ink-2">画面：04:12 先见投影，04:13 起可看全屏。</p>
</div>
</section>

这幅图应该很眼熟。开始做第二次作业的同学，在 Harbor 里跑过任务，就能看到不同编程基准到底长什么样。今天只看最右边。

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p05-original" title="英文课件第 5 页 · 绿色边框圈住了什么？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p05.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 5：Verification。绿色边框圈住了什么？" /></figure>
<span lang="en">Verification</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">PPT 5</a><time class="recording">04:35</time></div></header>
<div>
<h4 id="p05-title">绿色边框圈住了什么？</h4>
<p>保留上一页的问题与环境，只把验证框圈起来。要求的是输出尺寸；题目里顺带提到“也许去查参数解析”，不等于修复必须改那个文件。</p>
</div>
</div>
<p>图把最终判决画成通过或失败。那是评分器的输出，不是独立证明；稍后要把它和实际对错交叉核验。</p>
<p class="text-sm text-ink-2">画面：04:35–04:36 绿色外框出现；下一张换成三个具体任务。</p>
</div>
</section>

作业里要接触 HumanEval、SWE-bench 和 Terminal-Bench。把它们排在一起，差不多能看到从 2021 年以来编程基准的一条发展线。它们大量使用测试做验证，一点也不奇怪。真的做开发，也有测试驱动开发，也会写单元、集成、端到端测试。

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p06-original" title="英文课件第 6 页 · 三件事都能写成检查"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p06.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 6：Check with code。三件事都能写成检查" /></figure>
<span lang="en">Check with code</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">PPT 6</a><time class="recording">04:37</time></div></header>
<div>
<h4 id="p06-title">三件事都能写成检查</h4>
<p>查事实（BrowseComp）可先想到与标准答案比较；修缺陷（SWE-bench）看规定的测试能否通过；下单（τ-bench）则查订单是否写进数据库。三条黑底都是示意条件。</p>
</div>
</div>
<p>“能写代码检查”不限于编程题。查事实未必要求字符相同，后面第 21 页还会用模型判等价；订单也要核对是否是正确的那一单。</p>
</div>
</section>

好处是什么？测试一旦写成，以后判新作业，重新跑就行了。不必每重判一次都把人请回来，或再请一个模型从头做一遍判断。代码能表达的事情还挺多。注意看图里的这三栏，跟刚才说的三个编程基准**不是同一组**；这三栏真正要求写代码的只有中间一个。

τ-bench 有模拟用户在跟助手来回说话。比如用户要取消订单，你不用看助手最后有没有说“已取消”，找到用户说的那一条数据库记录，看状态到底变了没有。这个检查很好写。再如 BrowseComp 一类的事实检索，或者以前那种只有一个标准答案的考试题，如果约定是精确匹配，也很容易写成程序。

<h3 id="evolving" tabindex="-1"><time class="recording">06:44</time>–08:42　如果题意不变，正确答案会变吗？</h3>

确定的检查可以恰到好处地核对一件事。可有的任务压根不存在那个唯一的东西。

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p07-original" title="英文课件第 7 页 · 答案不止一个，要求也不止一层"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p07.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 7：Deterministic checks → judgment。答案不止一个，要求也不止一层" /></figure>
<span lang="en">Deterministic checks → judgment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">PPT 7</a><time class="recording">06:48</time></div></header>
<div>
<h4 id="p07-title">答案不止一个，要求也不止一层</h4>
<p>从左到右，找事实、修缺陷、写论文、改善代码可读性、做一档好电视节目，越来越难拿一份唯一答案验收。横轴表示判断空间，不是题目难度排名。</p>
</div>
</div>
<p>底下四处容易漏：参考解之外也可行；过程可能另有约束；正确之上还要看质量；没全做完也可能值得部分分。</p>
</div>
</section>

这学期反复举的例子是遵循指令。Arena 让大家拿开放问题来评聊天机器人。怎样出题、怎样算好，非常取决于提问的那个人，也取决于你请的是哪一群人来评。动机很清楚的题，未必只有一份标准解。

再往前想一步。以前我们说模型经过后训练，哪些题算难会变。现在连**题目的答案**都可能变。把今天用的搜索词拿到四年前，搜索引擎会返回同样的页面吗？你可以试着把检索环境和返回值固定住，可有时很难做到。评分方法得经得起这种变化，还要分辨哪些变化只是噪声，哪些本来就是应该响应的新信息。

<h3 id="misgrade" tabindex="-1"><time class="recording">08:42</time>–11:05　测试全绿为什么还会报错分？</h3>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p08-original" title="英文课件第 8 页 · 分数偏高和偏低是两种错"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p08.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 8：False positive / false negative。分数偏高和偏低是两种错" /></figure>
<span lang="en">False positive / false negative</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">PPT 8</a><time class="recording">08:42</time></div></header>
<div>
<h4 id="p08-title">分数偏高和偏低是两种错</h4>
<p>行看实际解得对不对，列看评分器判对还是判错。主对角线是该过的过、该拒的拒。左下误放，报高了；右上误杀，报低了。</p>
</div>
</div>
<p>误放例：新修复测试过了，未列入的回归测试却坏了。误杀例：τ²-bench 遇到验证器未预想的好办法。两种错可以同时发生，平均分刚好相同也不能证明逐题可靠。</p>
</div>
</section>

以前讲奖励投机，强调验收和问题陈述要对得上。这次说的是一件相关、却不完全一样的事：即使目标对了，验证本身也得够好。正确的放行，错误的拦住。听起来太简单了？看两个方向的例子。

一边是《The SWE-bench Illusion》指出的问题。模型交上来的补丁，在评分器选中的那部分测试上都过了。拿到项目更完整的测试上跑，才发现别的地方坏了。可为什么不一开始就全跑？有的项目全跑太慢，有的用例不稳定，有的测试本身就把仓库里偶然的细节写得太死。选子集有现实理由，代价是**可能把错误解判成通过**。

另一边，Anthropic 谈过 Opus 4.5 在 τ²-bench 中的例子。这是 τ-bench 扩展任务领域和交互方式后的版本。模型提出一种原先验证逻辑没想到、对用户反而不错的方案，结果没有得分。这里缺的是让好解通过的能力。

评测里很多想法说出来一点也不惊人。难处是你真的动手时，能不能列出这样一张清单，两个方向都去查。

<h3 id="variance" tabindex="-1"><time class="recording">11:05</time>–15:05　同题五次过两次，应该怎样告诉用户？</h3>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p09-original" title="英文课件第 9 页 · 第二、第五次成功，该报什么？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p09.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 9：Five trials。第二、第五次成功，该报什么？" /></figure>
<span lang="en">Five trials</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">PPT 9</a><time class="recording">11:06</time></div></header>
<div>
<h4 id="p09-title">第二、第五次成功，该报什么？</h4>
<p>一题独立记下五个结果：败、成、败、败、成。按每次 0 或 1 算均值是 40%；问五次里有没有成功过，答有；问是否五次都成功，答没有。</p>
</div>
</div>
<p>三个读数分别针对一次使用、有没有展现过能力、这批记录是否次次可靠。后两项是对这一组的判断，还不是未来的概率。</p>
</div>
</section>

最后还会回来算这道题。先别假设把温度调成零，长程、多轮任务就必定每次走出完全相同的解。为什么会这样，底层计算可以到 CS336 等课里继续看。这里先承认有波动：五次里两次漂亮地做完，三次彻底失败，报多少？

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p10-original" title="英文课件第 10 页 · 同一组结果，三个盲点"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p10.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 10：What each summary hides。同一组结果，三个盲点" /></figure>
<span lang="en">What each summary hides</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">PPT 10</a><time class="recording">12:20</time></div></header>
<div>
<h4 id="p10-title">同一组结果，三个盲点</h4>
<p>均值藏住波动和题间差异。只问有没有过，藏住运气及重试开销。要求全部过，既不区分差一点和全错，也会把一次设施故障算进来。</p>
</div>
</div>
<p>增加预算对两个事件的影响相反：已有一次成功，追加尝试不会把“至少一次”变回否；已经有一次失败，再多成功也无法把“全通过”变回是。</p>
</div>
</section>

一种办法，报均值。对于只有 0、1 的奖赏，40% 还容易解释。现在让奖赏取 0 到 1 之间的任意数呢？五次都只做到四成，和两次全对三次全错，平均数一模一样。

换个极端的例子。假如是纳维–斯托克斯方程有关的千禧年难题，谁会先关心能不能解出 40% 的次数？解出来一次就已经很了不起了。这时要看的是给若干次机会，**能不能至少有一次成功**。HumanEval 的 pass@k 就是这个思路，第二次作业里也解释了为什么那类编程问题会这么报。

反过来，你会接受客服对同一个请求试很多遍，只要有一次办对就算合格吗？你关心的是不是每次都能办好。τ-bench 的 pass^k 正是把 k 次都成功才记为成功。假如单次只有一成把握，画两条曲线看看：多给几次，至少中过一次的机会往上走，次次都中的机会往下走。

所以没有脱离用途的唯一正确指标。要看题有多难，还要看这项工作本来是怎样被使用的。

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p11-original" title="英文课件第 11 页 · 把验证拆成四个设计问题"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p11.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 11：Reliable, fair verifiers。把验证拆成四个设计问题" /></figure>
<span lang="en">Reliable, fair verifiers</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">PPT 11</a><time class="recording">14:57</time></div></header>
<div>
<h4 id="p11-title">把验证拆成四个设计问题</h4>
<p>先选什么类型的评分器，再决定是否需要、如何设置模型裁判。然后检查裁判给分的理由，最后决定同题多次结果怎么报告。前两问构造判决，第三问核验判决，第四问才汇总。</p>
</div>
</div>
</div>
</section>

动机讲久了，后面几部分得快一点。转到评分器前，有问题吗？

## 代码、人和模型，各自能看见什么？

<h3 id="grader-types" tabindex="-1"><time class="recording">15:05</time>–19:14　先选评分器，还是先选检查的位置？</h3>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p12-original" title="英文课件第 12 页 · 给同一份作业换三种阅卷人"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p12.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 12：Grader Types。给同一份作业换三种阅卷人" /></figure>
<span lang="en">Grader Types</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">PPT 12</a><time class="recording">15:05</time></div></header>
<div>
<h4 id="p12-title">给同一份作业换三种阅卷人</h4>
<p>这里按谁执行检查来分：脚本、人、受提示的模型。检查执行后的状态还是检查动作序列，是另一条轴，不要把两条轴绑死。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：后面 17:26.35 又短暂回到这个分节标题。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p13-original" title="英文课件第 13 页 · 六列代价，两个观察对象"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p13.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 13：Cost · speed · reliability · flexibility · scale · nuance。六列代价，两个观察对象" /></figure>
<span lang="en">Cost · speed · reliability · flexibility · scale · nuance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">PPT 13</a><time class="recording">15:09</time></div></header>
<div>
<h4 id="p13-title">六列代价，两个观察对象</h4>
<p>代码便宜、快、易复跑且容易放大，灵活性和细腻程度低。人工慢、贵、难批量做，但能处理例外。模型成本居中、速度快、可批量，能接开放标准。</p>
</div>
</div>
<p>表里把代码的可靠性记为“是”，把后两者记作“部分”。前提是相同输入、相同环境和稳定脚本；它说的是判决容易重现，不担保测对了目标。最下面两格是最后留下什么、一路做过什么。</p>
<p class="text-sm text-ink-2">画面：15:09 先见投影，15:16 转全屏；17:26.3 和 17:27.5 还会回翻。</p>
</div>
</section>

接下来十来分钟，脑子里先放着这三行：单元测试、请人标注、用语言模型分担人的工作。横着看，第一列是花多少钱，下一列是判得快不快，其他几列也可以自己比较。之后再沿着替代文本指标、模仿偏好、模拟实际行动这条线专门讲模型裁判。

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p14-original" title="英文课件第 14 页 · 脚本能看终态，也能翻记录"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p14.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 14：Code Based Graders。脚本能看终态，也能翻记录" /></figure>
<span lang="en">Code Based Graders</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">PPT 14</a><time class="recording">16:00</time></div></header>
<div>
<h4 id="p14-title">脚本能看终态，也能翻记录</h4>
<p>五种抓手：字符串或模式、缺陷与回归测试、环境状态、静态分析、工具调用。右边小程序把测试结果、订单记录、是否查验身份这几项接在一起，任一必要条件失败都不过。</p>
</div>
</div>
<p>F2P 指修复前失败、修复后应通过；P2P 指原来就通过、修复后仍应通过。日志里有过某次调用，不等于调用成功，更不能自动推出先后顺序正确。</p>
</div>
</section>

我猜不少同学给第二次作业设计验收时，最终会用测试。想找灵感，可以看看 Terminal-Bench Science。下面随便设想一个例子，我不是这个领域的专家，例子不妥尽管指正。

假如一项科学任务最后交回一串字符，题意严格规定是哪 32 个字符，直接检查相等就行。若容许多种结果，真正关心的是某种结构有没有按规定出现三次，就去检查这个性质，别要求整串都跟一份参考一模一样。这就是我喜欢单元测试的一个原因。

> **画面 · 17:26–17:28**　17:26.3 扫过评分器表，17:26.35 短暂退到[评分器分节页](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p12)，17:27.5 再回到[三类评分器表](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p13)。这一次看的是成本和速度两列。

以前做 SWE-bench，要从现有项目里找测试；Terminal-Bench 有人专门写。现在给定要验收的产物，模型也能帮忙生成测试。花力气生成一次，以后可以反复用。

> **画面 · 18:06**　回到[脚本检查示例](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p14)，讲者把注意力从便宜、快速转到灵活性和细节。

问题出在它写好就不动了。比如 SWE-bench Verified、Multilingual、Terminal-Bench 1.0、WebArena，按我现在的看法，已经很难靠那套固定测试继续拉开差距。说模型做得好，指的是**按这些测试**做得好。大家都能过以后，训练时奖励没什么可区分的，比较模型时也一样。我把这种区分能力比作化石燃料，用掉了就没了。

> **编者注**　这里说的饱和是讲者对当时区分能力的判断，不是这些基准分数一律达到 100%，也不表示旧测试不能继续防回归。

<h3 id="boundary" tabindex="-1"><time class="recording">19:14</time>–23:36　不想把实现写死，测试能往哪儿移？</h3>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p15-original" title="英文课件第 15 页 · 该去哪里找证据？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p15.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 15：Codebase vs. environment。该去哪里找证据？" /></figure>
<span lang="en">Codebase vs. environment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">PPT 15</a><time class="recording">19:14</time></div></header>
<div>
<h4 id="p15-title">该去哪里找证据？</h4>
<p>蓝框的 SWE-bench 从项目测试里挑 F2P、P2P，Terminal-Bench 在容器中跑针对具体任务的测试。橙框的 τ-bench 比数据库终态，OSWorld 则用脚本查文件、配置和应用状态。</p>
</div>
</div>
<p>这四种都可自动执行。观察点从源代码接口换成可执行产物，再换成环境留下的记录，能容纳的解法就不一样。</p>
</div>
</section>

测试仍然很好用，关键在于你多想一步，把断言放在哪一层。假设要求模型实现一套代码，拿斐波那契数列举例。你可以在测试里规定必须有某个类、某个函数、某种方法签名。这样测起来很方便，但实现长什么样也让你规定了。

再看 ProgramBench。给一个命令行工具，比如 FFmpeg、jq 或 grep，让模型做一套实现。还是测试，不过现在先把模型交的工程编成可执行文件，再用给定输入和选项运行，核对输出文件或标准输出。测试根本不必知道它内部用了哪个函数。

要是你想做一道有挑战的题，又怕检查太细把能用的解法都排除掉，不妨问：**我能不能把验证往上提一层？** 从查工程里怎么写，改成查工程编出来的东西能做什么。

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p16-original" title="英文课件第 16 页 · 约束过多，更新太慢，还可能漏测"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p16.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 16：Prescriptive · static · reductive。约束过多，更新太慢，还可能漏测" /></figure>
<span lang="en">Prescriptive · static · reductive</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">PPT 16</a><time class="recording">21:35</time></div></header>
<div>
<h4 id="p16-title">约束过多，更新太慢，还可能漏测</h4>
<p>指定类和方法会排除别的实现；写好的测试不会随能力或题意变化自行更新；没有检查到的错误也不会自己报红。要求太窄和覆盖不足，完全可能发生在同一套测试里。</p>
</div>
</div>
</div>
</section>

局限也还在。如果真正要测的是从零实现一个项目的能力，刚才的做法仍然要求程序能接收某种视频文件、某个选项得叫指定的名字。你选在哪一层验证，就把那一层的约定变成了必需条件。它比规定内部代码自由，不是完全开放。明白这个区别吗？好，我看到有人在点头。

还有覆盖的问题。你测试了前一千个斐波那契数，第 1001 个呢？这个例子当然还可以谈形式化方法；但就眼下的经验测试而言，已经测过很多点，不自动意味着所有点都对。

<h3 id="humans" tabindex="-1"><time class="recording">23:36</time>–27:46　请人来判，能放宽哪些约束？</h3>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p17-original" title="英文课件第 17 页 · 可以请谁，用哪种方式判？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p17.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 17：Human Graders。可以请谁，用哪种方式判？" /></figure>
<span lang="en">Human Graders</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">PPT 17</a><time class="recording">23:36</time></div></header>
<div>
<h4 id="p17-title">可以请谁，用哪种方式判？</h4>
<p>让专家审，收集许多普通人的票，给两份匿名作品选优，或让用户真实协作后评价。右边的选择还有“平局”，跟逼人二选一相比，留下了“不足以分高下”的信息。</p>
</div>
</div>
</div>
</section>

既然脚本容易固定、遗漏微妙的地方，而工作本来就是给人做的，为什么不请人来看？刚才说的 Arena，就是把回答放在一起让人投票。更有趣的是大家后来怎样选择评者。

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p18-original" title="英文课件第 18 页 · 换一群人，问题也换了"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p18.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 18：Chatbot Arena · GDPval · Co-Gym。换一群人，问题也换了" /></figure>
<span lang="en">Chatbot Arena · GDPval · Co-Gym</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">PPT 18</a><time class="recording">24:08</time></div></header>
<div>
<h4 id="p18-title">换一群人，问题也换了</h4>
<p>Arena 让公众投匿名对战票，图上以 Elo 表示汇总排名。GDPval 请 44 个职业的专家盲比模型与专家交付物，看模型对专家的胜率。Co-Gym 的真实用户带来自己的任务，评结果也评协作。</p>
</div>
</div>
<p>第一项收公众选择，第二项靠专业背景，第三项需要经历那次合作；三种票不能当成同一类独立样本混在一起。</p>
</div>
</section>

OpenAI 的 GDPval 想看现实中有经济价值的工作，比如金融业务，可能拿 Excel、PowerPoint 这样的办公文件交差。真正重要的是问题有没有答好，不见得非要这一列放 A、那一列放 B。第一版就请有相关经验的人评。讲到当时表现突出的模型，我记不准具体是哪一代了。

Diyi 团队的 Co-Gym 又不同，参与者要跟智能体一起干活，最后让当事人评：这一路合作得怎么样？这几类题的解法空间都大，做事人的习惯也会影响最后长什么样。

你当然可以把题目写得特别死。比如本来只要核查一份 S-1 申报文件，却为了方便测试，规定电子表格必须叫某个名字，A、B、C、D 列一项项怎么摆。验收方便了，原题也变味了。把人放回来，有机会跳出这个两难：人知道自己究竟想完成什么。

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p19-original" title="英文课件第 19 页 · 人判也有测量误差"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p19.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 19：Cost · disagreement · repeatability。人判也有测量误差" /></figure>
<span lang="en">Cost · disagreement · repeatability</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">PPT 19</a><time class="recording">26:41</time></div></header>
<div>
<h4 id="p19-title">人判也有测量误差</h4>
<p>新模型需要重新请人，耗时可达数日或数周。评者意见不同，需报告一致性；换时间、换人群、换上下文都可能改判，真实协作也不能原样回放。</p>
</div>
</div>
<p>“金标准”在这里指人最接近我们关心的体验，不等于任一位评者给出的分数就是无误差的真值。</p>
</div>
</section>

代价当然是人很贵，我希望以后也还是这样。不过我更担心的是意见不一致。同一份程序跑同一套稳定测试，结果应当相同。同一位评者明天起床，照着同一张量表看，未必还会给今天的分。

这不是说人评有分歧就不该用，而是应该给出置信区间、做统计检验，说明结果有多可靠、能否重现。真要重做一遍，既贵又难，于是自然想到能不能请模型代劳。

<h3 id="judge-input" tabindex="-1"><time class="recording">27:46</time>–30:56　模型拿到一份、两份、还是一份外加参考？</h3>

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p20-original" title="英文课件第 20 页 · 把标准和作品一起交给模型"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p20.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 20：LM-as-a-Judge Graders。把标准和作品一起交给模型" /></figure>
<span lang="en">LM-as-a-Judge Graders</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">PPT 20</a><time class="recording">27:46</time></div></header>
<div>
<h4 id="p20-title">把标准和作品一起交给模型</h4>
<p>可问是否等价于参考解、按量表给 1–10 分、两份里选优，或逐条判断关于答案的断言。右侧判等示例要求读问题、候选和标准解，返回提取出的答案、说明、正确与否。</p>
</div>
</div>
<p>一份还是两份决定比较方式；给不给参考、要不要量表决定裁判能用什么证据。成对也可以带量表。</p>
</div>
</section>

先把几种提问方式想清楚。这里有一份解，再给模型一张量表，让它把要求逐项用在这份解上。可以拿标准答案来核，也可以列一张清单，问某件事到底发生了没有。另一种做法则是把 A 和 B 都拿来，问喜欢哪个，或者做排序。比较时也完全可以给一张量表。

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p21-original" title="英文课件第 21 页 · 模型承担的判断量有多大？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p21.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 21：Specific → open-ended。模型承担的判断量有多大？" /></figure>
<span lang="en">Specific → open-ended</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">PPT 21</a><time class="recording">29:13</time></div></header>
<div>
<h4 id="p21-title">模型承担的判断量有多大？</h4>
<p>左端 BrowseComp 和 HLE 把回答和标准解交给模型，判最终答案是否等价。中间 MT-Bench 给多轮对话，可以独立打分，也可二选一。右端 AlpacaEval 比候选与基线的答复，报告控制长度后的胜率。</p>
</div>
</div>
<p>右端的参照是比较对手，不是左端那种保证正确的答案。</p>
</div>
</section>

同样叫模型裁判，两端相差很远。拿财务表格打个比方：必填的识别号有没有填，这可以核得很死。若问整份处理是不是够妥当，有时又很难有唯一写法。这个比方不一定好，重点是模型裁判既能做非常具体的核对，也可以面对“这是我大致的要求，看看你怎么评价”的问题。

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p22-original" title="英文课件第 22 页 · 重判、换位和校准各管一件事"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p22.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 22：Non-deterministic · biased · needs calibration。重判、换位和校准各管一件事" /></figure>
<span lang="en">Non-deterministic · biased · needs calibration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">PPT 22</a><time class="recording">30:25</time></div></header>
<div>
<h4 id="p22-title">重判、换位和校准各管一件事</h4>
<p>同一份材料多判几次，能看出随机波动。对调顺序、留意长度和风格，能查系统性偏向。另请人独立标注，才能检验判决是不是贴近目标。多抽几次不能抵消总朝一边偏的误差。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p23-original" title="英文课件第 23 页 · 什么能相加，什么必须全过？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p23.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 23：Combining graders。什么能相加，什么必须全过？" /></figure>
<span lang="en">Combining graders</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">PPT 23</a><time class="recording">30:32</time></div></header>
<div>
<h4 id="p23-title">什么能相加，什么必须全过？</h4>
<p>右图蓝点是代码，棕点是人，紫点是模型。前三行用代码；BrowseComp、MT-Bench 标模型；Arena、Co-Gym 标人。GDPval 同时标人和模型，不是每项都只能选一种。</p>
</div>
</div>
<p>可以同时要求通过测试与代码整洁，也可给分项权重后设总分线。人工抽查模型是否仍与人一致，是检查评分器，不是给每份作业再加一项分数。</p>
</div>
</section>

回去还可以把这一节开头的表再看一遍。第二次作业要选评分方法时，想好自己愿意付什么代价，哪些方面一种评法胜过另一种。进入模型裁判的细节前，还有问题吗？

## 一、让模型评文本：它比词面重叠更接近人吗？

<h3 id="geval" tabindex="-1"><time class="recording">30:56</time>–36:29　词重合得多，就真是一份好摘要吗？</h3>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p24-original" title="英文课件第 24 页 · 从评一段文字，到核查一项行动"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p24.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 24：LM-as-a-Judge。从评一段文字，到核查一项行动" /></figure>
<span lang="en">LM-as-a-Judge</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">PPT 24</a><time class="recording">30:56</time></div></header>
<div>
<h4 id="p24-title">从评一段文字，到核查一项行动</h4>
<p>这一节既有接受指令、直接给分的生成模型，也有专门用偏好数据训练的奖励模型。两者都能代人提供信号，产生信号的方式不同。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：讲台投影上短暂出现，随后进入三阶段总图。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p25-original" title="英文课件第 25 页 · 三次改变评价对象"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p25.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 25：Metrics · preferences · actions。三次改变评价对象" /></figure>
<span lang="en">Metrics · preferences · actions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">PPT 25</a><time class="recording">30:57</time></div></header>
<div>
<h4 id="p25-title">三次改变评价对象</h4>
<p>先问传统文本指标能否换掉，再问对人的选择能否预测，最后问模型能否检查操作及其后果。每走一步，裁判需要看到的证据也在变多。</p>
</div>
</div>
<p>这是按研究问题分组，不是按论文发表年份排序。早期的偏好学习论文会排在较晚的文本指标之后。</p>
</div>
</section>

在注意力和今天这批模型出现前，人们已经在尝试用机器代人判断了。今天不追那么远，从 BERT、ELMo 前后这一轮工作讲起。还记得上次讲到的蕴含关系等传统语言任务吗？先看能否替代精确匹配、BLEU 这类老办法，再向前走到人的选择和人的行动。

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p26-original" title="英文课件第 26 页 · 第一阶段：文本如何计分？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p26.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 26：Phase 1 · NLP Metrics。第一阶段：文本如何计分？" /></figure>
<span lang="en">Phase 1 · NLP Metrics</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">PPT 26</a><time class="recording">32:09</time></div></header>
<div>
<h4 id="p26-title">第一阶段：文本如何计分？</h4>
<p>把词面重合换成语言模型后，还得有办法比较新旧指标。下面三项工作都用人的评分作对照，但分别看分数、条件概率和同一份问卷。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：全屏快翻的分节页；下一秒已到 G-Eval。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p27-original" title="英文课件第 27 页 · 摘要和对话都有多种好写法"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p27.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 27：G-Eval · n-gram overlap。摘要和对话都有多种好写法" /></figure>
<span lang="en">G-Eval · n-gram overlap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">PPT 27</a><time class="recording">32:10</time></div></header>
<div>
<h4 id="p27-title">摘要和对话都有多种好写法</h4>
<p>左图把长文里的重要内容压成短摘要，右图按轮次接续对话。两类输出都可能换一种措辞表达原意。只数连续几个词同时出现，能否反映读者在意的连贯、事实和相关性？</p>
</div>
</div>
</div>
</section>

拿 G-Eval 来看。以前有一篇文章，得先想办法拿到一份参考摘要，让模型再写一份，数两份里相同的连续词串。这个想法有道理：如果和人写的参考用了相近的词，或许也讲了相近的事。别忘了，几年前生成文字还不像今天这么便宜。

可是做过 BM25 小测的同学已经见过这种问题。查询里用的是 queen，相关的文章却出现了 empress 或 princess，按字面不一定能对上。它们并不是严格同义词，却可能有语义联系。同样的怀疑也可以用在摘要上：换一种说法，词面没交集，内容未必不相关。论文还拿对话生成试了一遍。

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p28-original" title="英文课件第 28 页 · 先说明怎样判，再合成一个分数"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p28.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 28：G-Eval · evaluation steps。先说明怎样判，再合成一个分数" /></figure>
<span lang="en">G-Eval · evaluation steps</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">PPT 28</a><time class="recording">33:52</time></div></header>
<div>
<h4 id="p28-title">先说明怎样判，再合成一个分数</h4>
<p>给任务描述与一个评价维度，先让模型写出检查步骤，再放入原文、候选摘要并填评分栏。图左示范连贯性，右侧说明举的是事实一致性，两者不能混成一个定义。</p>
</div>
</div>
<p>柱图横轴是允许的 1–5 分。将各分值乘对应概率再求和，图示得到 2.59，不是只取最高柱的 3 分。图内步骤还残留“1 到 10”的说法；正文、横轴和结果按五档解读。</p>
</div>
</section>

把重叠统计换成什么？我刚才差点说成让人判，这里是让**语言模型**来判。给同一份候选、同样的参考或原文，请它按一到五分评，再做一次不一定得同一个数。注意这里变的是打分，不是摘要本身。

看图下方的分布。课堂上可以把它想成判多次，有的分出现得多，有的少，再做加权平均。这已经跟前面五次运行的问题有点像了。

> **编者注**　若能取得各分档的输出概率，可以直接算期望分；若只有一次次报出的整数，就用重复抽样的频率近似。二者都不同于重新生成若干份摘要、择优提交。

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p29-original" title="英文课件第 29 页 · 排名更接近人，仍可能偏爱机器文风"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p29.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 29：G-Eval · SummEval。排名更接近人，仍可能偏爱机器文风" /></figure>
<span lang="en">G-Eval · SummEval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">PPT 29</a><time class="recording">35:01</time></div></header>
<div>
<h4 id="p29-title">排名更接近人，仍可能偏爱机器文风</h4>
<p>表按连贯、事实一致、流畅、相关分列；每列对照人工分的 Spearman 秩相关与 Kendall τ。G-Eval-4 在 AVG 栏报告的是 0.514 和 0.418。前者衡量排名关系，不是有 51.4% 的判决和人一样。</p>
<p><strong>核算：</strong>课件截图里的四个秩相关为 0.582、0.507、0.455、0.547，等权平均约 0.523，并非 0.514。会议版表 1 的流畅度一格又是 0.506，摘要仍报告 0.514。这里保留各自标注，不把报告值说成四格直接平均的结果。</p>
</div>
</div>
<p>同一张表里 ROUGE-1 的平均秩相关是 0.192，UniEval 是 0.474。右图按“人更好、机器更好、一样好”分组；即使人类评者偏向人工摘要，GPT-3.5 摘要的平均机器分仍略高。纵轴只从 3.75 画到 4，别把小差距看成悬殊胜负。</p>
</div>
</section>

老方法有的堆了许多规则，有的巧妙地把文本当成分布再比距离。把这套复杂东西拿掉，怎么证明新的办法有用？先请一批人沿着几条相同的维度给摘要打分，再看每一项机器指标跟对应的人工评分有多强的关系。

注意这一点：现在要被验证的是**评分方法本身**。后面几篇会一再用人作参照来回答这个问题。

<h3 id="gptscore" tabindex="-1"><time class="recording">36:29</time>–39:24　每多一个任务，就得重写一套评分规则吗？</h3>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p30-original" title="英文课件第 30 页 · 把想评的方面写进提示"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p30.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 30：GPTScore · aspect definition。把想评的方面写进提示" /></figure>
<span lang="en">GPTScore · aspect definition</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">PPT 30</a><time class="recording">36:29</time></div></header>
<div>
<h4 id="p30-title">把想评的方面写进提示</h4>
<p>绿色框指定任务和维度，组装成模板，配合数据与可选示例，再把候选文本当成可能的续写。改变维度描述，就能换一把尺，而不必为每种任务另写一个词面指标。</p>
</div>
</div>
<p>图里的相关性和信息量是不同问题：句句不跑题，仍有可能漏掉关键事实。</p>
</div>
</section>

GPTScore 走了相近的一步，但想把它做得更一般。想想 T5 当时怎么把许多建模任务收进同一种形式：给输入，生成输出。评分能不能也这样统一？不只是把一份参考和一份生成文本拿来比较，而是换任务、换维度，还用同一种做法。

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p31-original" title="英文课件第 31 页 · “写一段怎样的文字”本身就是条件"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p31.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 31：GPTScore · conditional generation。“写一段怎样的文字”本身就是条件" /></figure>
<span lang="en">GPTScore · conditional generation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">PPT 31</a><time class="recording">37:01</time></div></header>
<div>
<h4 id="p31-title">“写一段怎样的文字”本身就是条件</h4>
<p>把原输入、任务和质量要求作为前缀，看模型认为候选续写有多可能。这里取的是续写的条件似然或由它得到的分数，不是问模型“你给几分”，也不是答案正确的概率。</p>
</div>
</div>
<p>表把维度分配给摘要、对话、数据转文本和机器翻译。流畅度可跨任务；摘要另看覆盖和事实，对话还问能否纠错、接住话题、追问，翻译则看准确性与综合质量。</p>
</div>
</section>

这一页的表可能最值得看。摘要、对话、机器翻译，看起来没那么多大类，细分起来却很长。上一篇表里有四项，这里可以把“某段文字好在哪里”拆得细得多。

早期论文常做的一件事，是对一种生成任务尽量列全质量标准。后来语言模型把输入形式、输出形式统一起来，现在连验证也这么做。这跟我们见过的从各个语言学小测验走到 SuperGLUE、MMLU 那类综合测评有点像。再往后到 Arena 一类系统，有些工作索性不拆了：请人投一票，由投票者自己综合这些方面。

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p32-original" title="英文课件第 32 页 · 换数据、换模型，再比相关性"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p32.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 32：GPTScore · transfer。换数据、换模型，再比相关性" /></figure>
<span lang="en">GPTScore · transfer</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">PPT 32</a><time class="recording">38:37</time></div></header>
<div>
<h4 id="p32-title">换数据、换模型，再比相关性</h4>
<p>课件汇总 19 个模型，规模从 8000 万到 1750 亿参数，覆盖 4 类任务、22 个方面、37 个数据集。左图同色点追踪同一模型，红横线是平均表现；比较基础设置、带指令、带指令和示例。</p>
</div>
</div>
<p>右表分 BAGEL 和 SFRES，看信息量、自然度和流畅度。以 BAGEL 流畅度均值为例，三列为 35.8、37.6、41.6（按表中百分刻度）；SFRES 信息量却从 25.5 到 24.7、24.0。“总体有帮助”不等于每格都递增。</p>
<p class="text-sm text-ink-2">画面：38:37 先在投影上露出结果，38:39.3 又回到维度表；38:51.333 再见结果，38:54 切全屏。</p>
</div>
</section>

> **画面 · 38:39.3–38:51.333**　刚翻到结果，讲者又回到[各个维度的定义](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p31)继续比较，随后再次放出[跨数据集结果](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p32)。

这一轮大实验就是问，把同一套思路拿到大大小小 19 个模型、4 类任务、22 个方面和许多数据集上，还能不能看到与人工偏好更一致的趋势？要记的是研究范围扩大了，不能把它读成某一个指标在某一个小表上取胜。

<h3 id="experts" tabindex="-1"><time class="recording">39:24</time>–42:08　把同一张问卷交给教师和模型，会得到同一种意见吗？</h3>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p33-original" title="英文课件第 33 页 · 换评者，不换试卷"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p33.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 33：Can LLMs Replace Human Evaluation?。换评者，不换试卷" /></figure>
<span lang="en">Can LLMs Replace Human Evaluation?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">PPT 33</a><time class="recording">39:24</time></div></header>
<div>
<h4 id="p33-title">换评者，不换试卷</h4>
<p>上路让人读任务说明、样例和问题，给选项打勾；下路用相同材料向模型发问。把问卷保持不变，才能比较两组排序是否相似、同一组内部波动有多大。</p>
</div>
</div>
<p>一套问卷测开放故事，另一套检查受扰动文本；人工评估难复现，正是要引入对照的原因。</p>
</div>
</section>

下一篇干脆把一直绕着走的问题写进题目：模型能不能替代人工评价？我们说过人评不稳定、难重跑。模型跟人意见相符是一回事；面对同一批判断题，它的回答变动有多大，跟人自己的波动比起来怎样，又是另一回事。

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p34-original" title="英文课件第 34 页 · 故事写得好，至少有四种含义"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p34.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 34：Identical instructions, samples and questions。故事写得好，至少有四种含义" /></figure>
<span lang="en">Identical instructions, samples and questions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">PPT 34</a><time class="recording">40:06</time></div></header>
<div>
<h4 id="p34-title">故事写得好，至少有四种含义</h4>
<p>给英语教师和模型同一个写作提示及短篇，看语法是否通顺、各部分是否连贯、读者是否喜欢、是否扣住题意。语法通顺不保证切题。</p>
</div>
</div>
<p>两类评者都要按相同维度判断。另一项任务涉及异常文本识别，关注裁判有没有放过明显别扭的表达。</p>
</div>
</section>

做法很直接。两边拿到同样的说明、样本和问题，真人这边请的是专家。看故事题，比刚才又开放了一些。给一小段背景描述，再给要评的故事，右边就是问两组评者的四个问题。要求已经不再是一个很确切的目标答案了。

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p35-original" title="英文课件第 35 页 · 排得一样，不等于打得一样"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p35.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 35：Expert ratings · story generation。排得一样，不等于打得一样" /></figure>
<span lang="en">Expert ratings · story generation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">PPT 35</a><time class="recording">40:51</time></div></header>
<div>
<h4 id="p35-title">排得一样，不等于打得一样</h4>
<p>上半人工写的故事，下半 GPT-2 写的故事。每个维度列出均分、离散程度和评者间一致性。看“喜欢程度”：人给两组 3.78、2.59，ChatGPT 给 2.44、1.59。顺序相同，刻度不同。</p>
</div>
</div>
<p>研究还改变措辞和采样看稳定性。课件另指出模型对不自然的文本较宽松；这不是说故事表里模型的每个均分都高于人。</p>
</div>
</section>

结论又见面了：很多地方模型和专家的倾向很接近，改改问法、重新抽样也相当稳定。不过最后一句很有意思，碰到不自然的文本，模型可能比专家更宽容。

这让人想到另一个问题，今天没有时间专门读那条线的论文。设想让四个模型都写摘要，然后偏偏只请其中一个模型评分。它给自己写的东西会不会更高的分？过去一些实验确实看到这种倾向。要检验一个裁判是否稳健，这本身就值得单独研究。

> **论文对读**　“偏爱自己的作品”与“更喜欢某种文风”难分。Zheng 等在 §3.3 明确说，其数据还不足以从质量差异里分离出普遍的自我偏好。不要把讲者举的假设型号看成这张表的受测对象。

## 二、让模型学偏好：选得像人，就能替人发奖励吗？

<h3 id="preferences" tabindex="-1"><time class="recording">42:08</time>–43:28　既然总拿人的选择验指标，为什么不直接学选择？</h3>

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p36-original" title="英文课件第 36 页 · 第二阶段：学会选择"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p36.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 36：Phase 2 · Human Preferences。第二阶段：学会选择" /></figure>
<span lang="en">Phase 2 · Human Preferences</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">PPT 36</a><time class="recording">42:08</time></div></header>
<div>
<h4 id="p36-title">第二阶段：学会选择</h4>
<p>第一阶段把人当评价指标的参照。这一阶段把“同一问题下人更喜欢哪一份”直接做成学习目标，也把学到的信号拿去训练生成者。</p>
</div>
</div>
</div>
</section>

前面问传统文本指标能不能换成模型。在不少任务里可以，验证的依据几乎总是它和人对得上。那就直接问：能不能让模型表现得像人那样选择？

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p37-original" title="英文课件第 37 页 · 同一把尺，可以打分，也可以当奖励"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p37.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 37：Learn · prompt · validate。同一把尺，可以打分，也可以当奖励" /></figure>
<span lang="en">Learn · prompt · validate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">PPT 37</a><time class="recording">42:17</time></div></header>
<div>
<h4 id="p37-title">同一把尺，可以打分，也可以当奖励</h4>
<p>能从选择记录学出裁判吗？能让已有模型按提示直接代判吗？哪些方法能让判决更可信？把分数用来选模型是评测；把分数反馈给模型、据此改变以后的输出，就是训练。</p>
</div>
</div>
<p>后一种用法会改变裁判今后看到的样本。如果它总把某种表面特征当成质量，生成者也可能学到这个偏好。</p>
</div>
</section>

可以做后训练，或者从数据上动手，让模型模仿你我的偏好。这个“人”可以是一位用户，通常却是一大群人。学会模仿之后，只给一个提示，它能不能真的代人干批卷的活？最后还有那个躲不开的问题：这么干，可靠吗？

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p38-original" title="英文课件第 38 页 · 偏好学习比聊天机器人更早"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p38.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 38：Deep reinforcement learning from human preferences。偏好学习比聊天机器人更早" /></figure>
<span lang="en">Deep reinforcement learning from human preferences</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">PPT 38</a><time class="recording">43:18</time></div></header>
<div>
<h4 id="p38-title">偏好学习比聊天机器人更早</h4>
<p>2017 年的运动控制例子。横轴训练步，纵轴任务真实奖励；橙线直接用真实奖励训练，几条蓝线用模拟比较（350、700、1400 次），紫线用 750 次人的比较。八格是不同控制任务。</p>
</div>
</div>
<p>例如 walker 的紫线低于橙线，ant 却是紫线更高。图中用什么训练，与最后拿什么衡量训练结果，是两件事。</p>
<p class="text-sm text-ink-2">画面：43:18 初见这张图，讲者正要展开就停下来听提问。</p>
</div>
</section>

这条研究线很有意思，它其实占了……好，有问题？

<h3 id="qa-unnatural" tabindex="-1"><time class="recording">43:28</time>–44:59　问答：“不自然的文本”是谁觉得不自然？</h3>

**同学：**〔首句听不清。讲者随后复述问题。〕

**John Yang：** 你说的是前一页的“不自然”？好，问题是这个词到底指什么。

> **画面 · 43:32.8–43:35.2**　投影从控制任务曲线退回，在[阶段标题](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p36)和[三个问题](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p37)之间快速来回，最后停到[人和模型评故事的表](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p35)。现在解释的是表上方的限定语。

可以从奖励投机的角度想。后面有个例子，某些模型裁判喜欢长回答。如果摘要量表根本没考虑长度和重复，它可能把没有新增信息、只是在重复的文本评得比简明版本更高。这就偏离了写摘要的目的。这样说清楚了吗？〔此处声音有缺失。〕

**同学：**〔44:33 的短回应在原站标为不可辨。〕

**John Yang：** 对。这一点问得好。说“人类偏好”有一块灰色地带，我们其实在把自己的偏好带进去。细究起来，你觉得不自然的地方和我觉得的可能很不一样。不过一份摘要把同一句话反复说个没完，大概我们都会觉得奇怪。这里我是用这种极端情形解释这个词。

> **编者注**　这是讲者借后面要谈的篇幅偏差作说明，并非第 35 页表中“不自然”的操作定义。审查摘要时，可把重复、事实错误、风格偏好分开标注，再看不同人是否仍有分歧。

<h3 id="rewards" tabindex="-1"><time class="recording">44:59</time>–51:13　模型还在学，谁来批它不断写出的新摘要？</h3>

> **画面 · 44:58.8–45:00**　从故事表向前翻，越过[阶段页](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p36)，44:59.2 又闪过[偏好三问](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p37)，重新出现[控制实验的曲线](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p38)。讲者接着谈这条研究线，没有逐格讲机器人实验。

这个问题很好。接着看，早期 OpenAI 还在以非营利机构身份发 NeurIPS 论文时，相当一部分工作就跟这里有关。挑这一条线，是因为它直接通向后来常说的 RLHF。

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p39-original" title="英文课件第 39 页 · 从“像参考”换成“人选这个”"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p39.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 39：Learning to summarize from human feedback。从“像参考”换成“人选这个”" /></figure>
<span lang="en">Learning to summarize from human feedback</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">PPT 39</a><time class="recording">45:22</time></div></header>
<div>
<h4 id="p39-title">从“像参考”换成“人选这个”</h4>
<p>左右两项早期工作关心开放文本的奖励。参考摘要只是一种写法，ROUGE 是质量的替代量。把同文的多份摘要拿给人选，能不能学到更贴近读者的目标，进而训练摘要器？</p>
</div>
</div>
</div>
</section>

大家也许在别的语言模型课上学过：先有基座模型，用监督微调让它能按指令对话，再用基于偏好的奖励做后训练。今天不展开强化学习算法，思路跟前面接触过的策略优化有联系。

又见到了 ROUGE 和参考摘要。它们只能间接反映质量。跟 G-Eval 的变化很细：先前是做出一把尺，事后检查分数跟人是不是相近；现在干脆拿“人会选哪个”来教一个模型。先别纠结措辞，两边最终都想弄清楚人喜欢什么。

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p40-original" title="英文课件第 40 页 · 三列图里，有两个被训练的模型"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p40.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 40：Collect feedback → train reward → PPO。三列图里，有两个被训练的模型" /></figure>
<span lang="en">Collect feedback → train reward → PPO</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">PPT 40</a><time class="recording">47:02</time></div></header>
<div>
<h4 id="p40-title">三列图里，有两个被训练的模型</h4>
<p>先在同一篇原文下采样两份摘要，记下人选谁。再训练奖励模型，让被选中的摘要得分更高。最后让策略产生新摘要，奖励模型为它打分，用 PPO（近端策略优化）更新策略。</p>
</div>
</div>
<p>训练奖励模型需要比较对，奖励模型学好后能给单份新作提供标量。并不需要每一步更新都让人同时看两份。</p>
</div>
</section>

真正有意思的是怎样把评测变成训练数据。想象把 Arena 那样的比较大批量做起来：同一篇原文，模型写出 A 和 B，人挑一个。把两份输出以及哪份获选记成一条，积累很多这样的记录，拿它们训练奖励模型。它要学会预测的就是人的选择。

然后换一件事做。让另一个模型开始写新摘要，或者做理解笑话这类更开放的任务。谁给新输出发奖励？现在不需要每一步都付费找人标。奖励模型接过来，候选写出来，它就能评分，让训练朝受偏好的方向走。

也可以设想另一种做法：一万个标注员随时待命，训练系统每生成一批东西就发过去，他们立刻评完、把奖励送回来。无论成本还是技术上都很难办。训练一个代评者，就是要从这个高频循环里把人移出来。**人没有从目标里消失，人的选择已经进了奖励模型的训练数据。**

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p41-original" title="英文课件第 41 页 · 分高的到底是裁判，还是摘要器？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p41.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 41：Human preferences on TL;DR。分高的到底是裁判，还是摘要器？" /></figure>
<span lang="en">Human preferences on TL;DR</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">PPT 41</a><time class="recording">50:27</time></div></header>
<div>
<h4 id="p41-title">分高的到底是裁判，还是摘要器？</h4>
<p>左图横轴模型规模，纵轴是摘要胜过人工参考稿的比例，虚线 0.5 表示打平。人类反馈训练的橙线从约 0.6 升到 0.7；监督微调和仅预训练两条线在虚线下。</p>
</div>
</div>
<p>右图按整体、覆盖、连贯、准确性拆开看，整体与覆盖差距明显，连贯性更接近。原图注明在 67 亿参数处，长度差可解释人类反馈与监督方法差距的约三分之一。课件还报告奖励模型比 ROUGE 更能预测偏好，可迁移到新闻摘要。</p>
</div>
</section>

前面几篇是在证明新的指标靠得住；这里多做了一层验证：拿这把尺大规模训练之后，另一个模型真的更能写出你我喜欢读的东西了吗？这才是那几条曲线的作用。

<h3 id="instructions" tabindex="-1"><time class="recording">51:13</time>–52:51　从只写摘要推广到任意指令，改了什么？</h3>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p42-original" title="英文课件第 42 页 · 摘要只占请求的一小块"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p42.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 42：InstructGPT · beyond summarization。摘要只占请求的一小块" /></figure>
<span lang="en">InstructGPT · beyond summarization</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">PPT 42</a><time class="recording">51:13</time></div></header>
<div>
<h4 id="p42-title">摘要只占请求的一小块</h4>
<p>API 样本中，生成占 45.6%，开放问答 12.4%，头脑风暴 11.2%，摘要仅 4.2%；还有聊天、改写、分类、抽取等。示例包括想职业建议、写故事、把剧目梗概改成广告提纲。</p>
</div>
</div>
<p>要扩展到这些任务，不可能为每个新题都准备唯一答案，但仍可以让人示范、比较哪份更符合指令。</p>
</div>
</section>

InstructGPT 是个里程碑。前面只做摘要，一种语言任务做通以后，同一个过程又被用到右边这些开放式生成任务。这里就到了大家熟悉的 RLHF。

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p43-original" title="英文课件第 43 页 · 先示范，再比较，最后优化"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p43.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 43：Demonstrations · rankings · reinforcement learning。先示范，再比较，最后优化" /></figure>
<span lang="en">Demonstrations · rankings · reinforcement learning</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">PPT 43</a><time class="recording">51:53</time></div></header>
<div>
<h4 id="p43-title">先示范，再比较，最后优化</h4>
<p>第一列用人写的理想回复做监督微调。第二列对同一提示采出多个候选，请人排序，再训练奖励模型。第三列对新回复预测奖励，用 PPO 调整策略。</p>
</div>
</div>
<p>同样都是三列图，第 40 页从收集摘要偏好开始，这页把训练初始策略所需的人工示范也单独画出来了。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p44-original" title="英文课件第 44 页 · 参数少，也可能更合评者心意"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p44.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 44：InstructGPT · model size and preference。参数少，也可能更合评者心意" /></figure>
<span lang="en">InstructGPT · model size and preference</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">PPT 44</a><time class="recording">51:57</time></div></header>
<div>
<h4 id="p44-title">参数少，也可能更合评者心意</h4>
<p>课件比较 13 亿参数的 InstructGPT 与 1750 亿参数的 GPT-3，标注者更喜欢前者的输出。左图四小格换提示分布和评者组，横轴规模，纵轴则统一相对 1750 亿监督微调模型计胜率。</p>
</div>
</div>
<p>右图看是否尝试正确指令、遵守显式约束、出现幻觉、用语适合助手。第三项越低越好。课件也概括了真实性、毒性和能力回退；不能把这组偏好结果推广成小模型在所有任务都赢。</p>
<p class="text-sm text-ink-2">画面：51:57 第一次闪过；52:45 才回到本页概括结果。</p>
</div>
</section>

> **画面 · 51:57–52:01**　结果图一闪而过。51:57.8 起，投影逆着翻过[指令训练](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p43)、[任务分布](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p42)、[摘要结果](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p41)，51:59 停到[摘要训练的三列图](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p40)。再顺着原路翻回来，52:01 又见指令训练。要对照的是反馈怎样进入训练，不是横轴数字。

挺有意思，两张图出自两篇不同的论文，传达的却是很相近的事。先收标注。之前说评判可以给量表分，可以让人表示相对偏好，还有别的形式。现在任务更多，收回来的偏好数据格式也更多，训练奖励模型的办法要做相应调整，让这些记录都能派上用场。基本做法却没有变。

> **画面 · 52:45**　这次才回到[指令跟随结果](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p44)，对比的是偏好和行为表现。

又能看到开放任务的改善。进度有点慢了，下面我讲快一点。

<h3 id="mtbench" tabindex="-1"><time class="recording">52:51</time>–56:55　说裁判有八成把握，究竟数了什么？</h3>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p45-original" title="英文课件第 45 页 · 照顾到第二轮，才算听懂对话"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p45.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 45：MT-Bench + Chatbot Arena。照顾到第二轮，才算听懂对话" /></figure>
<span lang="en">MT-Bench + Chatbot Arena</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">PPT 45</a><time class="recording">52:51</time></div></header>
<div>
<h4 id="p45-title">照顾到第二轮，才算听懂对话</h4>
<p>表里的写作题先写旅行博客，再要求每句用同一个字母开头。数学题先代入求值，再解方程。知识题先解释经济指标，接着给幼儿讲。同一首轮答案，第二轮还得记住前文、满足新约束。</p>
</div>
</div>
<p>固定问题便于比较不同系统；让用户自行提问则能观察实际需求。两者都在问，能否用模型近似人对助手的偏好。</p>
</div>
</section>

这学期应该是第二、第三次见到 Arena 了。细读这篇论文，我觉得相当重要的一点是作者把模型裁判的不同做法摆到了一起。

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p46-original" title="英文课件第 46 页 · 参考解是一种证据，不是第三种票数"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p46.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 46：Pairwise · single answer · reference-guided。参考解是一种证据，不是第三种票数" /></figure>
<span lang="en">Pairwise · single answer · reference-guided</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">PPT 46</a><time class="recording">53:04</time></div></header>
<div>
<h4 id="p46-title">参考解是一种证据，不是第三种票数</h4>
<p>80 道多轮题和 Arena 的真人选择提供参照。可以同时比两份，分别给分，也可以在任一种方式中附上参考解。跨轮比较应把各自的上下文放对。</p>
</div>
</div>
<p>右图从央行买债的选择题追问日常影响。甲重复货币供应量，乙分别谈借贷、物价和就业。裁判认为乙更切合“举三个例子”；这并不证明其中每个经济因果判断都查证过。</p>
</div>
</section>

可以让它给两份答复投票，可以一次只给一份打分，还可以研究加上一份参考解是不是判得更好。论文给了不少具体例子。要说模型可以代人，还要给出统计上的把握：它在哪些题上跟人相符，有多稳定，误差有多大？想弄清楚怎样论证，可以仔细看原文。

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p47-original" title="英文课件第 47 页 · 同一份答卷换到后面，还能赢吗？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p47.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 47：Position bias · consistency。同一份答卷换到后面，还能赢吗？" /></figure>
<span lang="en">Position bias · consistency</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">PPT 47</a><time class="recording">53:36</time></div></header>
<div>
<h4 id="p47-title">同一份答卷换到后面，还能赢吗？</h4>
<p>表按裁判和提示分行，依次列换位一致、两次都选第一、两次都选第二、格式出错。默认提示下 Claude-v1、GPT-3.5、GPT-4 的一致率为 23.8%、46.2%、65.0%。</p>
</div>
</div>
<p>GPT-4 一行余下为 30.0%、5.0%、0。人机一致超过八成是另一项比较，并非这张表的结论。改选项名后 Claude-v1 的一致率升到 56.2%，提示标签本身也可能影响判决。</p>
</div>
</section>

这里先挑一个后面还要讲的问题。两份回答，标成 A 还是标成 B，放第一还是第二，竟然会影响胜负。看一致性那一列：把 A、B 整个对调，裁判的偏好还留在原来那份作品上吗？有些裁判相当多时候看起来就是爱选第一份。

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p48-original" title="英文课件第 48 页 · 表头是分类胜率，不是裁判一致率"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p48.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 48：Category-wise win rate。表头是分类胜率，不是裁判一致率" /></figure>
<span lang="en">Category-wise win rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">PPT 48</a><time class="recording">54:48</time></div></header>
<div>
<h4 id="p48-title">表头是分类胜率，不是裁判一致率</h4>
<p>四行是被比较的助手，八列从写作、角色扮演到数学、编程、抽取及知识。GPT-4 在推理为 49.3%，编程为 56.3%，STEM 为 76.6%；GPT-3.5 的编程为 55.0%。</p>
</div>
</div>
<p>这些数回答“该模型在这一类里赢多少”，不是“它当裁判时与人同意多少”。要查后一项，必须取同题、同答对上的两份判决。</p>
<p class="text-sm text-ink-2">画面：54:48 先在投影上出现，54:54 回翻；55:49 再看本表。</p>
</div>
</section>

> **画面 · 54:54**　分类胜率表短暂出现后，回到[位置偏差表](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p47)。讲者还在讨论为什么会偏。

顺序、长度，这些本来不该支配判断的信号，一旦大规模用起来就会冒出来。有时纠偏的思路倒简单：同一道问题保留正确的偏好对象，把展示顺序打散，拿这样的样本去训练。发现一种不希望的规律，就得有相应的数据来纠正它。

> **画面 · 55:49**　投影再次转到[分类胜率](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p48)，讲者指向不同任务列。

把平台做好，带点对战游戏的趣味，再开放给大家，大家问的可不止传统语言任务。编程、数学、抽取，换到不同类别，裁判跟人对得上吗？今天可能觉得迁移很自然，那时大家还没有这么有把握。

> **编者辨表**　讲者在这里提出跨类别的人机一致性问题。投影的表 7 给的是参赛模型胜率，不能直接据它算裁判与人一致多少。下面改查同一篇论文里真正比较裁判的表。

<details>
<summary>阅读补充 · 一致 65%、66%、85%，为什么都能成立？</summary>

**换位是否改判**（Zheng 等 §3.3–3.4，表 2、4）。研究者对每道首轮题用 GPT-3.5 在温度 0.7 下生成两答，刻意得到相近的答卷。GPT-4 默认提示换位一致率 65.0%；另有 30.0% 两次都选首位、5.0% 都选末位。这里没有人类真值。给少量示例后，一致率到 77.5%，论文也报告调用开销约为原来的四倍。更稳定不等于判得更对。

**同一题，两种人机比较口径**（§4.1–4.2，表 5a）。MT-Bench 八类各十题，共 58 位人工评者参与。第一轮，换位冲突按平局处理，并把平票也算入时，GPT-4 成对判决与人一致 66%（1343 票），人与人一致 63%（721 票）。仅比较非平票时，两项分别为 85%（859 票）、81%（479 票）。分母缩了，连等概率随机选中的基线也从三选一变成二选一。Arena 则是用户自己提问，匿名比较后才揭晓身份，不能把两种票混算。

**有办法独立核对时再查正确性**。表 4 拿十道数学题各排两次，数把错误答案认可为正确的次数：默认判 14/20，提示先作答再评 6/20，先独立生成参考再拿来对照 3/20。是这一小批的误判数，不是说任意参考答案都可信。

</details>

<h3 id="prometheus" tabindex="-1"><time class="recording">56:55</time>–1:00:18　怎样让另一个模型按我的标准审稿？</h3>

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p49-original" title="英文课件第 49 页 · 能否训练一个开放的专用裁判？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p49.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 49：Prometheus · a rubric evaluator。能否训练一个开放的专用裁判？" /></figure>
<span lang="en">Prometheus · a rubric evaluator</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">PPT 49</a><time class="recording">56:55</time></div></header>
<div>
<h4 id="p49-title">能否训练一个开放的专用裁判？</h4>
<p>图从常规问答、难题评测转向按用户自定标准评分。指令和回答之外，再给理想参考与逐档标准，要求裁判写反馈并报分。目标是让裁判随量表改变关注点，不只是复述通用好坏。</p>
</div>
</div>
</div>
</section>

还有最后一个问题：前面看到不少早期方案用的是不开放的模型。能不能按自己给的细则，训一个开放的评分模型？Prometheus 给了具体做法和训练所需的材料，不止是说“可以用偏好反馈”。

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p50-original" title="英文课件第 50 页 · 评“合规”时，不能用“写得全面”代替"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p50.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 50：Feedback Collection。评“合规”时，不能用“写得全面”代替" /></figure>
<span lang="en">Feedback Collection</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">PPT 50</a><time class="recording">57:54</time></div></header>
<div>
<h4 id="p50-title">评“合规”时，不能用“写得全面”代替</h4>
<p>以 Llama-2-Chat-13B 为起点，使用 1000 份量表、2 万条指令、10 万份 GPT-4 反馈。示例是一家在线银行的商业计划，量表把完全不理监管到充分落实合规分成五档。</p>
</div>
</div>
<p>输入包括问题、待评方案、量表、参考答案。方案虽完整介绍了业务，却只浅谈合规，因此示例反馈给 3/5。训练材料中的自动反馈不等于十万次真人审核。</p>
</div>
</section>

看这里的用户自定义评分标准。把各种指令、各种档次的量表和反馈凑到一起，正好可以教会模型我们一直在说的这种细粒度判断。

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p51-original" title="英文课件第 51 页 · 先看总列，再找不赢的那一列"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p51.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 51：Prometheus · Pearson correlation。先看总列，再找不赢的那一列" /></figure>
<span lang="en">Prometheus · Pearson correlation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">PPT 51</a><time class="recording">58:08</time></div></header>
<div>
<h4 id="p51-title">先看总列，再找不赢的那一列</h4>
<p>左图行是裁判，列是不同数据，颜色越深与人工评分的 Pearson 相关越高。45 份定制量表的总体比较为 Prometheus 0.897、GPT-4 0.882、GPT-3.5 0.392。</p>
</div>
</div>
<p>在 Vicuna Bench，三者反而是 0.716、0.717、0.743。右侧堆叠柱把问题分为分评不符、泛泛而谈、过度乐观、偏题、过苛、脱离量表等；过苛占比从 GPT-4 的 14% 到 Prometheus 的 31.43%。这是各自问题的构成，不是全部答卷的错误率。</p>
</div>
</section>

类似的热图以后还会常见。一个方格说的是，固定某个数据集和量表，某一位模型裁判的分跟人的分关系有多密切。做模型的论文和单纯发布基准的论文不大一样。你要证明新模型可以跟当时最好的方法比较，同时也要说明训练配方能跨几套指令任务用，不是只把一种题练熟。

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p52-original" title="英文课件第 52 页 · 都给四分，还能选出更好的？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p52.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 52：Pointwise vs. pairwise。都给四分，还能选出更好的？" /></figure>
<span lang="en">Pointwise vs. pairwise</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">PPT 52</a><time class="recording">58:59</time></div></header>
<div>
<h4 id="p52-title">都给四分，还能选出更好的？</h4>
<p>题目要求给十岁孩子讲天空为何是蓝色。甲谈瑞利散射和波长的四次方，乙从阳光有许多颜色、空气让蓝光向各处散开讲起。左边各评一次，都给 4/5；右边并看，选乙。</p>
</div>
</div>
<p>量表分档可能抹平小差异，成对选择可以突出受众是否听得懂。反过来，两份都不及格也能选出更好的一份。</p>
</div>
</section>

最后实际看一眼量表的两种用法。右边是很熟悉的成对选择；左边先给每一份单独打分，再比这两个分。我至少还没见到有哪篇论文能清楚地说明其中一种总比另一种好。让模型给绝对分，还是让它给相对偏好，常常也是为了适配后面的训练目标。

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p53-original" title="英文课件第 53 页 · 学裁判、用裁判、改裁判"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p53.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 53：Human preferences · recap。学裁判、用裁判、改裁判" /></figure>
<span lang="en">Human preferences · recap</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">PPT 53</a><time class="recording">59:59</time></div></header>
<div>
<h4 id="p53-title">学裁判、用裁判、改裁判</h4>
<p>从反馈学摘要和 InstructGPT 把人的选择变成训练信号；MT-Bench 与 Arena 对照模型和真人的选择；Prometheus 把评价要求和档位写得更具体，训练专门裁判。三组研究回答的问题不同。</p>
</div>
</div>
</div>
</section>

回头看，一开始那几个问题现在各有了相应的研究。还剩二十分钟，后面的部分得再快点。继续前有没有问题？

## 三、让模型评行动：它得看到什么才有资格下结论？

<h3 id="acting-judge" tabindex="-1"><time class="recording">1:00:18</time>–1:03:11　让模型判一个能运行的作品，给它什么？</h3>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p54-original" title="英文课件第 54 页 · 第三阶段：从文字转到行动"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p54.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 54：Phase 3 · Human Actions。第三阶段：从文字转到行动" /></figure>
<span lang="en">Phase 3 · Human Actions</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">PPT 54</a><time class="recording">1:00:10</time></div></header>
<div>
<h4 id="p54-title">第三阶段：从文字转到行动</h4>
<p>“订好了”是一句话，“订单已经写入”是一个状态，“写入前先获同意”则是一段有顺序的行为。要评价后两者，单给最后一句已经不够。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p55-original" title="英文课件第 55 页 · 裁判是看录像，还是自己上手？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p55.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 55：Trajectories · interaction · experts。裁判是看录像，还是自己上手？" /></figure>
<span lang="en">Trajectories · interaction · experts</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">PPT 55</a><time class="recording">1:00:19</time></div></header>
<div>
<h4 id="p55-title">裁判是看录像，还是自己上手？</h4>
<p>只读轨迹能否判断成功？如果能使用工具，能不能主动检查环境？最后与专家比较，判决可靠吗？前者只能看留存的材料，后者还要决定去哪儿查。</p>
</div>
</div>
<p>两种裁判都可以用于验收或产生训练信号；这还没有回答它们能不能取代真值检查。</p>
</div>
</section>

三个方向里，今天还在变化最快的大概就是这一块。以前交上来的往往只是文字，裁判比较或评分就可以。现在模型真能做出能运行的东西。

想象有人做了个像《我的世界》那样的游戏。让模型来验收，总不能把能在浏览器里跑的整套代码往上下文里一塞，就问“做得好不好”。解题时模型能当智能体，为什么批卷时不能？让它按按钮、切屏，看看按了有没有反应，画面怎么样，换一种组合能不能正常工作。这类问题不只存在于游戏。

可以循序渐进。先不让裁判操作，换掉以前给它的摘要，改给一条解 SWE-bench 或 Terminal-Bench 任务时留下的行动轨迹。不给测试，只让它看问题和这一路行动，它能知道任务过没过吗？如果能看懂，能不能进一步让它亲自去查？再跟专家比，可靠不可靠？这里多出来的评价对象，正是到达终点的那段过程。

<h3 id="webvoyager" tabindex="-1"><time class="recording">1:03:11</time>–1:06:57　看得到网站却拿不到源码，怎样留下证据？</h3>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p56-original" title="英文课件第 56 页 · 没有站点后台，能看到什么？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p56.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 56：WebVoyager · live websites。没有站点后台，能看到什么？" /></figure>
<span lang="en">WebVoyager · live websites</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">PPT 56</a><time class="recording">1:03:11</time></div></header>
<div>
<h4 id="p56-title">没有站点后台，能看到什么？</h4>
<p>中间是执行任务的网页智能体：从用户接题，读屏幕和带文本的网页元素，选择点击、输入或滚动，再看下一屏，直到交回答复。例子是查商品延保费用。</p>
</div>
</div>
<p>这张图画的是做题循环。另一个模型事后利用保存下来的证据判卷，不是说它拿到了网站私有数据库。</p>
</div>
</section>

先想一个假设的问题。要看模型做出的订房网站像不像原网站，如果手上有 Airbnb 的源码，或许可以照着参考实现写很多测试，再跑在候选实现上。问题是我们根本没有那份源码，只有普通人看得到的网站。

能不能把观察到的行为变成检查？比如在原网站上经历登录、预订、调节价格筛选，记下这一路操作，再看另一份实现能否重现相应行为。换言之，不一定要拿到原代码，交互本身就可以贡献验证材料。

> **编者辨例**　网站复现和重放是讲者帮助理解的假设。WebVoyager 论文实际让智能体在真实网站上完成用户任务，研究者再评价这条轨迹，不以复刻某个网站为实验目标。

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p57-original" title="英文课件第 57 页 · 一张终屏和一串截图有何差别？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p57.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 57：WebVoyager · navigation history。一张终屏和一串截图有何差别？" /></figure>
<span lang="en">WebVoyager · navigation history</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">PPT 57</a><time class="recording">1:05:01</time></div></header>
<div>
<h4 id="p57-title">一张终屏和一串截图有何差别？</h4>
<p>左侧多站点示例用框和编号标出可交互元素，右边航班搜索页把输入框、选项和结果放在同一视觉上下文中。编号让动作指向具体控件，截图留下动作前后的证据。</p>
</div>
</div>
<p>给 GPT-4V 的判据包括任务、导航截图和最终回答，再由人判同样的任务来检验它。能看到填写目的地，不等于已确认航班。</p>
</div>
</section>

这跟上次说 WebArena 时的接口问题相似。网页原来不是给语言模型用的，接触过 Selenium、Beautiful Soup 的同学容易想象：先把可操作元素找出来，用框和编号对应上，再把页面截图一起交给智能体，它就能在网页间导航了。

走过哪几页，在哪儿点过，把这些画面留住，最后把轨迹和答复交给另一个模型看。这时候才是在给网页任务做模型裁判。

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p58-original" title="英文课件第 58 页 · 先读成功率，再问是谁判的"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p58.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 58：WebVoyager · success by site。先读成功率，再问是谁判的" /></figure>
<span lang="en">WebVoyager · success by site</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">PPT 58</a><time class="recording">1:06:01</time></div></header>
<div>
<h4 id="p58-title">先读成功率，再问是谁判的</h4>
<p>人工评的整体任务成功率：多模态 WebVoyager 为 59.1%，纯文本为 40.1%。星号行是自动评测，原模型总体约 57.1%。这两个总数只差 2 个百分点，不能推断逐题相合。</p>
</div>
</div>
<p>全表共 15 站、643 题，星号取三次自动评测汇总，原页只截到八个站点。Coursera 这一列，人工 73.8%，对应自动评测 57.9%（表列波动 ±2.2），相差 15.9 个百分点。Allrecipes 则是纯文本 55.6%、多模态 53.3%，视觉输入也不是站站都赢。</p>
</div>
</section>

值得再去看的是消融实验。把模型换掉会怎么样？材料全给、只给其中一部分、去掉视觉信息只给文本，结果各有什么变化？做系统时你该问的是：一次运行能留下那么多东西，**哪些东西必须给裁判，它才有资格报一个分？**

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p59-original" title="英文课件第 59 页 · 85.3% 是裁判一致率，不是过关率"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p59.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 59：Agreement ≠ success。85.3% 是裁判一致率，不是过关率" /></figure>
<span lang="en">Agreement ≠ success</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">PPT 59</a><time class="recording">1:06:56</time></div></header>
<div>
<h4 id="p59-title">85.3% 是裁判一致率，不是过关率</h4>
<p>左表的 k 指交给裁判的最后几张截图。只给末张、末两张、末三张、全部时，与人工判决一致率为 75.3%、79.7%、81.3%、85.3%，扣掉偶然一致的 κ 从 0.51 到 0.70。</p>
</div>
</div>
<p>左表为 300 题子集，全部截图一行，自动判成功为 58.3%。右表在全套任务上另换执行模型（行）与裁判（列），如执行者固定 GPT-4V，换三个裁判得 57.1、55.1、63.0。左表检验给多少证据，右表检验由谁来判。不要混用两个实验的数值。</p>
<p class="text-sm text-ink-2">画面：1:06:55.4 投影可辨，1:06:56 全屏，1:06:57 已在叠化。</p>
</div>
</section>

这里看到的整体一致程度相当高。

> **编者注**　注意区分执行者看不看得见页面，和裁判事后能看见几张图；两种删减不在同一端。

<h3 id="trajectory" tabindex="-1"><time class="recording">1:06:57</time>–1:10:03　程序异常退出，可以直接判失败吗？</h3>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p60-original" title="英文课件第 60 页 · 把判决再送回做题者"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p60.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 60：Autonomous evaluation and refinement。把判决再送回做题者" /></figure>
<span lang="en">Autonomous evaluation and refinement</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">PPT 60</a><time class="recording">1:06:58</time></div></header>
<div>
<h4 id="p60-title">把判决再送回做题者</h4>
<p>左框两条路：先用看图模型写描述、再用语言模型推断；或让强视觉语言模型直接结合图文判断。右上在推理时根据失败反思重试；右下筛出有用轨迹，再做行为克隆。</p>
</div>
</div>
<p>分开做可检查中间描述、选择不同成本的模型，但也多了一道丢信息的关口。直接读图则依赖模型本身的视觉理解。</p>
<p class="text-sm text-ink-2">画面：上一页淡出后，1:06:57.2 可清楚读到新图。</p>
</div>
</section>

以前做网页基准，后来就做到更一般的电脑操作。OSWorld 的许多判断要人专门写检查。现在试着把这个条件拿走：不为每道题另找人写测试，光看指令和轨迹，发现做坏了就把信号送回去，能不能帮做题的智能体改进？这又回到了前面奖励模型的想法。

一种办法是先描述再推理。负责推断的语言模型自己看不懂图，就让一个能看图的较小模型把屏幕上发生的事写出来，交给它连起来判断。另一种做法是直接用很强的视觉模型，把图和任务一起交给它，看它能不能直接作判断。

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p61-original" title="英文课件第 61 页 · 异常退出不等于没做成"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p61.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 61：Early stop · captioning error。异常退出不等于没做成" /></figure>
<span lang="en">Early stop · captioning error</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">PPT 61</a><time class="recording">1:09:08</time></div></header>
<div>
<h4 id="p61-title">异常退出不等于没做成</h4>
<p>左例要在指定合并请求下留言。轨迹异常结束，页面却已出现目标评论。绿色判词和图注都说任务已成功，旁边另有红色 FAILURE 标记；不要把停止状态直接读成用户目标失败。</p>
</div>
</div>
<p>右例问开车一小时能否到达。转成文字时，把公共交通的 1 小时 43 分错当车程，和回答里的 16 分钟发生冲突。图注指出直接用 GPT-4V 看图可纠正这项错误。先追查哪一步丢了交通方式。</p>
</div>
</section>

看左边，用户要在一条合并请求下留言，写上 LGTM，意思是“看起来没问题”。智能体点击、滚动、输入，后来提前停了。可是查看网页，评论已经在那里。用户要办的事办成了。这里裁判没有因为执行过程抛出异常，就把已经发生的结果抹掉。

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p62-original" title="英文课件第 62 页 · 整条任务与单个动作问法不同"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p62.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 62：WebArena and iOS evaluation prompts。整条任务与单个动作问法不同" /></figure>
<span lang="en">WebArena and iOS evaluation prompts</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">PPT 62</a><time class="recording">1:09:56</time></div></header>
<div>
<h4 id="p62-title">整条任务与单个动作问法不同</h4>
<p>左边按找信息、导航、改内容分开。找信息要核对答复，后两种重点看动作历史和最终页面，要求解释并给成功或失败。</p>
</div>
</div>
<p>右边逐步比较 iOS 操作前后：更接近目标、不确定、已到达、偏离目标。去往闹钟应用只能算接近目标，不能算闹钟已经设好。顶部概括成二分类，右图实际更细。</p>
<p class="text-sm text-ink-2">画面：讲者很快略过提示正文，左右两栏依原页解释。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p63-original" title="英文课件第 63 页 · 不要把“判得准”算成“做得成”"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p63.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 63：Oracle agreement and refinement。不要把“判得准”算成“做得成”" /></figure>
<span lang="en">Oracle agreement and refinement</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">PPT 63</a><time class="recording">1:10:02</time></div></header>
<div>
<h4 id="p63-title">不要把“判得准”算成“做得成”</h4>
<p>左下柱图在同一执行策略下换人和三种裁判，纵轴是被判成功的轨迹比例。右上才是相对基准判决的准确率。课件标题概括为 74.4%–92.9%，表中还列有较低的 QWen-VL-chat，网页 68.0%、Android 70.2%。</p>
</div>
</div>
<p>右下横轴是追加反思的轮次。WebArena 从 15.6% 到第 3 轮 GPT-4V 的 20.2%，增 4.6 个百分点，相对约 29%；理想检查器达 25.9%。页首另报 iOS 相对约 75% 的改善，别把它接到左侧 Android 柱上。</p>
<p class="text-sm text-ink-2">画面：图表只短暂闪过，数值是课件对读，讲者未在这里逐项报数。</p>
</div>
</section>

> **画面 · 1:09:56–1:10:03**　先换成评估提示，再闪过有柱图和折线的结果页。图上补充了两种裁判和后续改进的对照；这段不是现场运行网页。

也别由这一个成功例子就以为拿个现成模型，看一遍轨迹就能分清成败。编程智能体上也看到类似的困难。最初直接让模型判断，效果并不总像人们预想得那么好。时间有点紧，图我就快些翻过去。

<h3 id="workspace" tabindex="-1"><time class="recording">1:10:03</time>–1:11:00　能自己找文件的裁判，和只看文字的裁判差在哪儿？</h3>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p64-original" title="英文课件第 64 页 · 把主动取证也交给裁判"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p64.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 64：Agent-as-a-Judge。把主动取证也交给裁判" /></figure>
<span lang="en">Agent-as-a-Judge</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">PPT 64</a><time class="recording">1:10:03</time></div></header>
<div>
<h4 id="p64-title">把主动取证也交给裁判</h4>
<p>图中三列分别让固定上下文的模型、会使用工具的智能体、专家评审来核查成果。若交付物是整个工作目录，中间一列可以自己定位文件、阅读、检索并查对轨迹，而不只是读开发者的总结。</p>
</div>
</div>
</div>
</section>

现在不只看网页或图形界面，回到编程和其他值得让智能体做的工作。Agent-as-a-Judge 专门做了一套基准，用来展示让智能体评智能体是怎么回事。

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p65-original" title="英文课件第 65 页 · 逐项做对与整题完成差多远？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p65.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 65：DevAI · hierarchical requirements。逐项做对与整题完成差多远？" /></figure>
<span lang="en">DevAI · hierarchical requirements</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">PPT 65</a><time class="recording">1:10:20</time></div></header>
<div>
<h4 id="p65-title">逐项做对与整题完成差多远？</h4>
<p>55 道开发任务有 365 项要求和 125 项较软的偏好。左图 R0 到 R2 构成依赖链，另列可选偏好。右表 I 按单项独立算，D 要把前提也算进来。</p>
</div>
</div>
<p>人工评 GPT-Pilot：独立要求满足 44.80%，考虑依赖后 28.96%，整题解决率 1.81%。能自行结束任务是另一行；停止了，未必做完了。</p>
</div>
</section>

看，同一个请求下面跟着这么多条要求。要是裁判自己能去工作区看，就有机会针对不同要求分别找出依据。

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p66-original" title="英文课件第 66 页 · 工作区可查，哪些差距缩小？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p66.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 66：Alignment with experts。工作区可查，哪些差距缩小？" /></figure>
<span lang="en">Alignment with experts</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">PPT 66</a><time class="recording">1:10:30</time></div></header>
<div>
<h4 id="p66-title">工作区可查，哪些差距缩小？</h4>
<p>按 MetaGPT、GPT-Pilot、OpenHands 三列，普通模型裁判与人的对齐率为 84.15%、65.30%、60.38%；智能体裁判为 88.52%、83.88%、90.44%。行里的括号是与人工基准的差距。</p>
</div>
</div>
<p>课件把两组粗略概括成约七成、九成，另称相对三人专家组时间与费用约节省 97%。90.44% 是判决对齐，不是 OpenHands 解决了九成任务：下半表该列整题解决率为 1.81%。</p>
</div>
</section>

这些论文通常会做相似的比较：新办法比原先好多少、能否接近人类判断、还有什么不一致的地方。这一次比较的是智能体式裁判。

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p67-original" title="英文课件第 67 页 · 两种证据，两种参照"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p67.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 67：Human actions · passive and active。两种证据，两种参照" /></figure>
<span lang="en">Human actions · passive and active</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">PPT 67</a><time class="recording">1:10:48</time></div></header>
<div>
<h4 id="p67-title">两种证据，两种参照</h4>
<p>用页面轨迹判定，WebVoyager 报告与人约 85% 一致；主动检查工作区时，Agent-as-a-Judge 相对普通模型裁判更接近专家。</p>
</div>
</div>
<p>本页把约 74%–93% 的基准比较并在第一条下；具体数字来自第 63 页 Pan 等的实验，并非 WebVoyager 的又一组人机一致率。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p68-original" title="英文课件第 68 页 · 平均可用，还需看薄弱环节"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p68.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 68：Human actions · reliability。平均可用，还需看薄弱环节" /></figure>
<span lang="en">Human actions · reliability</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">PPT 68</a><time class="recording">1:11:00</time></div></header>
<div>
<h4 id="p68-title">平均可用，还需看薄弱环节</h4>
<p>WebArena 例说明代理判决有时足以帮助重试，约 29% 是相对改善。逐站点核对又能发现超过 10 个百分点的差异。能推动总体改进，和能在每个场合独自验收，是不同要求。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：1:10:59.2 已见本页，1:11:00.2 切向偏差章节。</p>
</div>
</section>

这段过得有点快，今天恐怕没法全部细讲了。到这里，有没有很快能问的问题？没有？那我们转到偏差和验证判决。

## 顺序、篇幅和人群，怎样影响裁判？

<h3 id="position" tabindex="-1"><time class="recording">1:11:00</time>–1:12:05　对调两份答复，为什么判决也会换？</h3>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p69-original" title="英文课件第 69 页 · 裁判为什么给这张票？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p69.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 69：Biases + Validating Judgment。裁判为什么给这张票？" /></figure>
<span lang="en">Biases + Validating Judgment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">PPT 69</a><time class="recording">1:11:01</time></div></header>
<div>
<h4 id="p69-title">裁判为什么给这张票？</h4>
<p>一个模型可以非常稳定地总选前一份。要判断它有没有按内容选，接下来要让内容不动，改变本来不该支配判决的因素。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：1:11:00.2 可见分节标题。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p70-original" title="英文课件第 70 页 · 偏向谁，怎样查？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p70.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 70：Position · length · alignment。偏向谁，怎样查？" /></figure>
<span lang="en">Position · length · alignment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">PPT 70</a><time class="recording">1:11:02</time></div></header>
<div>
<h4 id="p70-title">偏向谁，怎样查？</h4>
<p>先查先后顺序，再查回答长短，最后用特定任务的人类反馈验证和调整评分器。前两项试探干扰因素，第三项决定我们究竟想预测哪种判断。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：1:11:01.8 已出现问题列表。</p>
</div>
</section>

做奖励模型，要确认它是**因为你想奖励的那件事**才给出奖励。前面已经看到两个反例：一看先后顺序，二看回答长度。先很快看顺序。

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p71-original" title="英文课件第 71 页 · 明说“忽略顺序”够吗？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p71.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 71：LLMs Are Not Fair Evaluators。明说“忽略顺序”够吗？" /></figure>
<span lang="en">LLMs Are Not Fair Evaluators</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">PPT 71</a><time class="recording">1:11:28</time></div></header>
<div>
<h4 id="p71-title">明说“忽略顺序”够吗？</h4>
<p>图中同一题的两份回答分别以相反顺序交给 GPT-4。无论直接问谁赢，还是分别报分，都可能出现换位后胜者改变的情形。即使要求不受顺序影响，也得真正换一次试试。</p>
</div>
</div>
<p>给答卷独立编号，调换展示位置以后再按编号还原。否则“连续两次选第一”会被错记为意见稳定。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p72-original" title="英文课件第 72 页 · 总胜率相同，逐题也可能翻票"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p72.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 72：Conflict rate。总胜率相同，逐题也可能翻票" /></figure>
<span lang="en">Conflict rate</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">PPT 72</a><time class="recording">1:11:33</time></div></header>
<div>
<h4 id="p72-title">总胜率相同，逐题也可能翻票</h4>
<p>右表让 Vicuna-13B 先出、后出。GPT-4 裁它与 ChatGPT 的对战时，胜率为 51.3% 和 23.8%，冲突 37/80；对 Alpaca-13B，两边都是 92.5%，仍有 4/80 冲突。</p>
</div>
</div>
<p>换成 ChatGPT 裁前一组，胜率从 2.5% 到 82.5%，冲突达 66/80。算冲突率时，逐题比较还原身份后的两次判决，不同记 1，再除题数。两边胜率相减会把相反方向的改判抵消。</p>
<p><strong>原页勘误：</strong>第 72、73 页顶部沿用第 65 页的 DevAI 说明，不是本实验的方法；这里按页内原表和讲者的更正读。</p>
</div>
</section>

噢，这里把前面的字重复放上来了。实际做法很直观：交换两份答复的顺序，检查模型的判断是否一致。

> **画面 · 1:11:38–1:11:46**　从[冲突率表](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p72)折回[两种顺序的示意图](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p71)，再翻回表。要核对的是哪一份答复被选中，不是屏幕上还写不写“第一”。

研究发现换位后并不总是一致，所以作者还设计了办法来改善它。

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p73-original" title="英文课件第 73 页 · 为什么要保留每一次判决？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p73.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 73：Multiple evidence · balanced position · human calibration。为什么要保留每一次判决？" /></figure>
<span lang="en">Multiple evidence · balanced position · human calibration</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">PPT 73</a><time class="recording">1:11:50</time></div></header>
<div>
<h4 id="p73-title">为什么要保留每一次判决？</h4>
<p>两种顺序分别收集多份评判证据。每份作品在前、在后各有 k 个分，按作品汇拢，再除以 2k。先后顺序被平衡，同时不会丢掉各次结果。</p>
</div>
</div>
<p>BPDE 是综合两个位置的判决分布得到的分歧度量。图中高于或等于阈值 β 的例子交人看，低于阈值才比较校准分。分数接近和判决摇摆是两种不同信号。</p>
<p class="text-sm text-ink-2">画面：1:11:49 正在换图，1:11:49.2 可见完整流程。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p74" aria-labelledby="p74-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p74-original" title="英文课件第 74 页 · 多判几次，还是请人看难题？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p74.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 74：Accuracy vs. human assistance。多判几次，还是请人看难题？" /></figure>
<span lang="en">Accuracy vs. human assistance</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=74" title="查看英文课件第 74 页（PDF，新标签页）">PPT 74</a><time class="recording">1:12:03</time></div></header>
<div>
<h4 id="p74-title">多判几次，还是请人看难题？</h4>
<p>左表按准确率、κ、成本比较。GPT-4 原始为 52.7%、0.24、2 美元；每个顺序取三份证据并平衡位置为 62.5%、0.37、6.38 美元；再让人介入最难的 20%，为 73.8%、0.56、23.1 美元。</p>
</div>
</div>
<p>右图用 ChatGPT 裁，横轴交人协助的比例，纵轴准确率；红线按 BPDE 挑题，在相同正预算下高于普通分歧选择和随机选择。横轴不是模型参数量。</p>
<p><strong>原页勘误：</strong>上方约九成、七成和节约 97% 是第 66 页旧文，不能拿来总结这里的位置校准。</p>
<p class="text-sm text-ink-2">画面：1:12:02.2 可辨此表，课堂没有逐项推算。</p>
</div>
</section>

这篇把问题作了比较正式的数学表述，想仔细弄懂可以读原文。课堂上先把换位检验这个想法带走。

<h3 id="length" tabindex="-1"><time class="recording">1:12:05</time>–1:13:41　评摘要，怎么会奖励越写越长？</h3>

差不多同一时期，还有 Alpaca 一条线。大家也许听过，用模型而不是真人来判断哪份输出更遵循指令，基准就能自动跑。

<section class="lecture-slide rag-ppt" id="p75" aria-labelledby="p75-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p75-original" title="英文课件第 75 页 · 回答长了一倍，质量也变好了吗？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p75.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 75：Length-Controlled AlpacaEval。回答长了一倍，质量也变好了吗？" /></figure>
<span lang="en">Length-Controlled AlpacaEval</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=75" title="查看英文课件第 75 页（PDF，新标签页）">PPT 75</a><time class="recording">1:12:06</time></div></header>
<div>
<h4 id="p75-title">回答长了一倍，质量也变好了吗？</h4>
<p>以 Arena 排名为对照，色带表示 Spearman 秩相关：纯看输出长度也有 0.35；AlpacaEval 2.0 与 MT-Bench 都是 0.94，控制长度的版本为 0.98。</p>
</div>
</div>
<p>这里问的是反事实：如果被测答复和基线一样长，裁判会如何选？不是把长答案直接截断，也不是把“短”规定成好。</p>
<p class="text-sm text-ink-2">画面：1:12:05.2 首次全屏，1:13:14.2 短暂回翻。</p>
</div>
</section>

原团队的 Yann Dubois 等人在后续工作里发现，如果完全不管生成内容的篇幅，奖励模型很容易把长当成好。写摘要本来要压缩内容，如果这样给奖励，问题就尤其明显。

<section class="lecture-slide rag-ppt" id="p76" aria-labelledby="p76-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p76-original" title="英文课件第 76 页 · 把长度这一项设成零"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p76.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 76：Logistic regression。把长度这一项设成零" /></figure>
<span lang="en">Logistic regression</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=76" title="查看英文课件第 76 页（PDF，新标签页）">PPT 76</a><time class="recording">1:12:58</time></div></header>
<div>
<h4 id="p76-title">把长度这一项设成零</h4>
<p>逻辑回归用三部分预测取胜概率：模型与基线的能力差、标准化长度差经过 tanh 后的贡献、两者与具体指令的交互。tanh 让极端长度差的影响渐渐饱和。</p>
</div>
</div>
<p>先用观察数据拟合，再令长度差为零，保留模型与指令项，算同长度时的预测胜率。若长文额外包含必要论据，长度和质量本来就纠缠，调整结果仍依赖模型假设。</p>
</div>
</section>

从高处看，可以把它想成给长度影响加个限制。评价指令遵循也好，用反馈去做后训练也好，我们得问一问，消去这层影响会发生什么。

> **画面 · 1:13:14.2–1:13:16.2**　又看一眼[等长这个问题](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p75)，返回[长度差公式](#/c/stanford-cs329z-2026/lec/lec15?v=draft&section=p76)，接着才是六个模型的颜色表。

<section class="lecture-slide rag-ppt" id="p77" aria-labelledby="p77-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p77-original" title="英文课件第 77 页 · 读一行，看从简写到详写的跨度"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p77.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 77：Concise · standard · verbose。读一行，看从简写到详写的跨度" /></figure>
<span lang="en">Concise · standard · verbose</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=77" title="查看英文课件第 77 页（PDF，新标签页）">PPT 77</a><time class="recording">1:13:17</time></div></header>
<div>
<h4 id="p77-title">读一行，看从简写到详写的跨度</h4>
<p>每组三列是简短、常规、冗长。GPT-4 的 1106 预览版，原胜率 22.9%、50.0%、64.3%；控制后为 41.9%、50.0%、51.6%。跨度从 41.4 缩到 9.7 个百分点。</p>
</div>
</div>
<p>Mixtral 行控制后是 23.0%、23.7%、23.2%，不再是越长越高。颜色看同一行内的变化，不要把这些百分数当作逐题正确率。</p>
<p class="text-sm text-ink-2">画面：1:13:16.2 已切到热图。</p>
</div>
</section>

在没调过的 AlpacaEval 里看这几行，冗长版本都比简短版本分高。把长度控制住，分数就靠近多了。

<section class="lecture-slide rag-ppt" id="p78" aria-labelledby="p78-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p78-original" title="英文课件第 78 页 · 相关性和抗干扰要分列读"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p78.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 78：Correlation · gameability · adversarial gain。相关性和抗干扰要分列读" /></figure>
<span lang="en">Correlation · gameability · adversarial gain</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=78" title="查看英文课件第 78 页（PDF，新标签页）">PPT 78</a><time class="recording">1:13:40</time></div></header>
<div>
<h4 id="p78-title">相关性和抗干扰要分列读</h4>
<p>原始、控制长度、长度归一、长度平衡四行。与 Arena 的秩相关依次 0.94、0.98、0.96、0.95；可操纵程度按表中尺度依次为 26%、10%、15%、15%，后者越低越好。</p>
</div>
</div>
<p>最右列是专门扰动下的胜率增益，依次 0.0、8.5、3.6、40.8。控制长度在前两项好，不代表所有干扰都已消失。</p>
<p class="text-sm text-ink-2">画面：1:13:39.8 可见这张比较表，讲者随即转向 AutoMetrics。</p>
</div>
</section>

> **编者注**　讲者用“长度惩罚”作直观概括；本页比较的具体办法是根据拟合结果估计等长胜率，不是从每个长答案里扣固定分，更没有在这张表里逐项验证后训练方案。

<h3 id="labels" tabindex="-1"><time class="recording">1:13:41</time>–1:15:44　换一群用户，能不能只请他们判少量样本？</h3>

<section class="lecture-slide rag-ppt" id="p79" aria-labelledby="p79-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p79-original" title="英文课件第 79 页 · 只有少量反馈，如何定出好文案？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p79.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 79：AutoMetrics · scarce labels。只有少量反馈，如何定出好文案？" /></figure>
<span lang="en">AutoMetrics · scarce labels</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=79" title="查看英文课件第 79 页（PDF，新标签页）">PPT 79</a><time class="recording">1:13:42</time></div></header>
<div>
<h4 id="p79-title">只有少量反馈，如何定出好文案？</h4>
<p>左边每条产品描述只有赞或踩。右边拟合出的五个信号是避免禁用内容、优化提示后的裁判、语气、搜索可见性、带例子的裁判，权重约为 26.3%、23.6%、19.9%、15.3%、14.9%。</p>
</div>
</div>
<p>这些是适合这批产品反馈的组合，不是通用写作配方。换成行程规划，下一页连指标名称都会换。</p>
<p class="text-sm text-ink-2">画面：1:13:41.2 换成商品文案示例。</p>
</div>
</section>

接下来是 Michael 的工作 AutoMetrics。有些开放文本题很容易看出好坏，请普通人评就够了。可是每来一种新任务，要是都从头找许多人在不同候选之间投票，成本就上去了。能不能先拿到一小把标签，就迅速构造出一个模仿这批人判断的评分器？

<section class="lecture-slide rag-ppt" id="p80" aria-labelledby="p80-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p80-original" title="英文课件第 80 页 · 先提出多把尺，再用少量人评筛选"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p80.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 80：Generate · retrieve · regress · report。先提出多把尺，再用少量人评筛选" /></figure>
<span lang="en">Generate · retrieve · regress · report</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=80" title="查看英文课件第 80 页（PDF，新标签页）">PPT 80</a><time class="recording">1:14:42</time></div></header>
<div>
<h4 id="p80-title">先提出多把尺，再用少量人评筛选</h4>
<p>一边据人评生成候选标准，一边从含 48 个已有指标的 MetricBank 检索。按文档取相关候选，用训练集人工信号做偏最小二乘回归，选出组合，最后在报告里把权重拆开。</p>
</div>
</div>
<p>旅行例里，本地文化、当地体验、住宿、已有奖励模型、具体细致分别约占 24.8%、20.4%、19.5%、17.8%、17.5%。权重说明组合如何工作，性能还要另取没参与拟合的反馈检查。</p>
</div>
</section>

Michael 先准备了一大批可能用得上的指标，再做筛选。完整流程很长，简化了想：有一个指标库，有彼此很不一样的任务，也有不同的人群。这一轮要找的是，针对**这种任务和这批评者**，哪些指标组合起来最符合他们已经给过的判断？

<section class="lecture-slide rag-ppt" id="p81" aria-labelledby="p81-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p81-original" title="英文课件第 81 页 · 最多改善多少，在哪些任务会倒退？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p81.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 81：AutoMetrics · Kendall correlation。最多改善多少，在哪些任务会倒退？" /></figure>
<span lang="en">AutoMetrics · Kendall correlation</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=81" title="查看英文课件第 81 页（PDF，新标签页）">PPT 81</a><time class="recording">1:15:40</time></div></header>
<div>
<h4 id="p81-title">最多改善多少，在哪些任务会倒退？</h4>
<p>表前两列是指标库已有专门度量的任务，后三列没有直接对应的现成指标。以 GPT-4o-mini 为骨干，EvalGen 的 Kendall 相关从直接裁判的 0.161 到 0.334，CoGym 却从 0.199 到 −0.034，后者还带 ±0.17 的波动。</p>
</div>
</div>
<p>换用 Qwen-3-32B 时，CoGym 又从 0.276 到 0.365。论文摘要限定为少于 100 条反馈、相对直接裁判的相关性改善<strong>最高</strong>可达 33.4%；不是每格提高 33.4 个百分点。另有代理奖励实验，不能据此取消独立检查。</p>
<p class="text-sm text-ink-2">画面：1:15:39.6 至 1:15:40.4 的取样可见表格，讲者没有逐格解读。</p>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p82" aria-labelledby="p82-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p82-original" title="英文课件第 82 页 · 偏差不会靠加题自动抵消"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p82.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 82：Validating judgment。偏差不会靠加题自动抵消" /></figure>
<span lang="en">Validating judgment</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=82" title="查看英文课件第 82 页（PDF，新标签页）">PPT 82</a><time class="recording">1:15:41</time></div></header>
<div>
<h4 id="p82-title">偏差不会靠加题自动抵消</h4>
<p>顺序、篇幅、同源风格可能把票持续推向一边。顺序要做换位，篇幅要做控制，面向特定任务的人评可用来拟合并检查裁判。样本越多只能让我们更清楚地看到稳定偏差。</p>
</div>
</div>
<p class="text-sm text-ink-2">画面：1:15:40.6 已切到这张小结。</p>
</div>
</section>

所以这里最重要的是能否很快定制评价，不是把某一个指标宣布为所有问题的答案。我这段讲得很快，时间只剩几分钟了。

<details>
<summary>课外对读 · 如果人留下的是一句自由评论，而不是一个分数呢？</summary>

课表补充阅读 AutoLibra（Zhu 等，预印本 §2.1–2.3）换了一个输入。CoGym 有 197 条带用户意见的轨迹，另在 Sotopia、WebArena、WebVoyager 各为 100 条轨迹收集观察者反馈。第 4 节实验随机留出 20% 轨迹做验证。每段整体反馈可能只说到少数几个方面。

先把评论落到“具体行为、如何评价、褒还是贬”，再跨任务聚类，形成带定义和正反例的量表。图 1 里一个例子是页面操作时选错了用户想要的型号。要归纳的是“有没有选中用户指定的对象”，不是“有没有访问某个品牌网站”。新轨迹上每项可判正、负或不适用；不涉及该项的任务不应自动记错。

接着反过来验量表和裁判：人的意见里有多少被同方向的发现覆盖？裁判报出的发现里有多少没有人工意见对应？**自拟例**：人写“时间对，地点漏了”，裁判却只报“时间正确、措辞清楚、标题易读”。人的两点只对上一个，覆盖率 1/2；裁判三点有两个无人提及，冗余率 2/3。即便提了“地点”，若判成地点正确，方向相反也不能算覆盖。

冗余不等于错误，人也可能只是没提。反馈提取、归类、匹配又都可能错。AutoMetrics 问如何拟合已有评分，AutoLibra 在这里问能否发现人关心的行为；二者都不能替代本来就能独立核验的硬条件。

</details>

## 判完一次，再判五次，数字该怎么报？

<h3 id="at-least" tabindex="-1"><time class="recording">1:15:44</time>–1:17:42　跑了五遍，只给三次机会，为什么不看前三遍？</h3>

<section class="lecture-slide rag-ppt" id="p83" aria-labelledby="p83-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p83-original" title="英文课件第 83 页 · 现在换成被测者多跑几次"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p83.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 83：Handling Nondeterminism。现在换成被测者多跑几次" /></figure>
<span lang="en">Handling Nondeterminism</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=83" title="查看英文课件第 83 页（PDF，新标签页）">PPT 83</a><time class="recording">1:15:44</time></div></header>
<div>
<h4 id="p83-title">现在换成被测者多跑几次</h4>
<p>前面固定一份作品，观察裁判会不会改口。这里固定一个任务，得到多份不同作品。每一份先有自己的通过或失败，再讨论多次尝试的用途。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p84" aria-labelledby="p84-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p84-original" title="英文课件第 84 页 · 五条记录能支撑哪种陈述？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p84.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 84：Five trials revisited。五条记录能支撑哪种陈述？" /></figure>
<span lang="en">Five trials revisited</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=84" title="查看英文课件第 84 页（PDF，新标签页）">PPT 84</a><time class="recording">1:15:49</time></div></header>
<div>
<h4 id="p84-title">五条记录能支撑哪种陈述？</h4>
<p>又是第 2、5 次成功。2/5 是这一批的单次均值；五次中至少一次成功为是，五次全成功为否。要问“只给三次机会呢”，不能挑恰好有利的三条作答。</p>
</div>
</div>
<p>只有在尝试可比较时，组合计数才有意义。重试时如果保留上次失败提示，就不是同一条件下独立重抽。</p>
</div>
</section>

回到最开始的问题。现在先不管是不是模型在判，反正同一道题已经有好几次运行结果。怎样才算把分数报对？这一页大家见过了，来看具体做法。

<section class="lecture-slide rag-ppt" id="p85" aria-labelledby="p85-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p85-original" title="英文课件第 85 页 · 五次里挑三次，有一次过就算"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p85.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 85：pass@k · at least one。五次里挑三次，有一次过就算" /></figure>
<span lang="en">pass@k · at least one</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=85" title="查看英文课件第 85 页（PDF，新标签页）">PPT 85</a><time class="recording">1:16:04</time></div></header>
<div>
<h4 id="p85-title">五次里挑三次，有一次过就算</h4>
<p>每题先跑 n 次，c 次过。等可能、不放回地选 k 条，总数 C(n,k)；全败只能从 n−c 条失败中选，故本题估计值为 1 − C(n−c,k)/C(n,k)。先逐题算，再按题平均。</p>
</div>
</div>
<p>右图 n=5、c=2、k=3。十组三元组里只有 1、3、4 全败，所以为 9/10。左侧论文实验使用 n=200、k 不超过 100，不是右图的演示规模。</p>
<p><strong>版本：</strong>页首写 Chen 等 2023，所链 HumanEval 预印本首发为 2021 年。课堂也说明更早就有类似做法，重点是论文明确了如何估计。</p>
</div>
</section>

在 HumanEval 之前，已经有编程题这么想了，HumanEval 把它明确写了下来。做第二次作业时，如果你设计的题对模型确实很难，你关心的是它哪怕有一次能做出来，pass@k 就值得当主要指标。

为什么右边会冒出组合数、期望这些数学符号？我们想问的是：给三次机会，至少有一次成功的情形有多少？手头真的做了五次，那么 n 是 5，k 是 3。别让这五条记录恰好按什么顺序排，决定你报出去的数。

> **编者验算**　比如挑第 1、3、4 次，恰好一次都没过。挑第 1、2、3 次却过了一次。只看列表前三条，重新排一下就可能改判；把十种选法都算进去就不会。

<h3 id="all-pass" tabindex="-1"><time class="recording">1:17:42</time>–1:19:30　“每次都成功”是上一个事件的反面吗？</h3>

再把要求反过来。回到 τ-bench 这样的客服场景，你更在意的是每次遇到这个请求都答对。手头有 n 次结果，问其中取 k 次，比如取三次，三次全部通过的可能性有多大？

<section class="lecture-slide rag-ppt" id="p86" aria-labelledby="p86-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p86-original" title="英文课件第 86 页 · 这一页换了一批结果"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p86.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 86：pass^k · all attempts。这一页换了一批结果" /></figure>
<span lang="en">pass^k · all attempts</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=86" title="查看英文课件第 86 页（PDF，新标签页）">PPT 86</a><time class="recording">1:17:46</time></div></header>
<div>
<h4 id="p86-title">这一页换了一批结果</h4>
<p>本页第 1、2、4 次成功，n=5、c=3，问的是 k=2。十对里只有 (1,2)、(1,4)、(2,4) 全过。本题用 C(c,k)/C(n,k)，即 3/10，再跨题平均。</p>
</div>
</div>
<p><strong>注意：</strong>标题和公式是 pass^k，顶部释义前误写成 pass@k。这里换了 c，也换了 k，不能拿 30% 与上页的 90% 互减。全成功的反面是至少一次失败，而非至少一次成功。</p>
</div>
</section>

> **编者注**　口头举的是“若取三次”，屏幕演算却取两次。讲者说的“反过来”是要求从宽变严，**不是概率取补数**。两次里恰有一次过，既满足至少一次过，又不满足全过。

<section class="lecture-slide rag-ppt" id="p87" aria-labelledby="p87-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p87-original" title="英文课件第 87 页 · 两个 50%，哪个更值得重试？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p87.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 87：Same average, different behavior。两个 50%，哪个更值得重试？" /></figure>
<span lang="en">Same average, different behavior</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=87" title="查看英文课件第 87 页（PDF，新标签页）">PPT 87</a><time class="recording">1:18:17</time></div></header>
<div>
<h4 id="p87-title">两个 50%，哪个更值得重试？</h4>
<p>四题各跑四次。A 每题都过两次，六种取二中，五种至少一次成功，一种全成功。因此 pass@2 约 83%，pass^2 约 17%。B 前两题全过，后两题全败，两种指标都为 50%。</p>
</div>
</div>
<p>A 的“像抛硬币”描述这张观测表，不是预先知道真实成功率为一半。若真按独立公平硬币重新投两次，至少一次正面是 75%，两次全正面是 25%。</p>
</div>
</section>

第二次作业每人只做一道任务。要是把大家做的题合成一套基准，再让两个智能体都来跑，做成的方式可能完全不同。光报均值，表里 A 和 B 都是一半。换成至少有一次成功，或者每次都要过，它们立刻分开了。选哪一个，还得看任务。

<section class="lecture-slide rag-ppt" id="p88" aria-labelledby="p88-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="art" id="p88-original" title="英文课件第 88 页 · 一次成功能否挑出来？一次失手有何后果？"><img src="../../sources/rebuild/lec15/originals/cs329z-15-p88.webp" width="1920" height="1080" alt="Stanford CS329Z · John Yang · PPT 88：Which metric fits the deployment?。一次成功能否挑出来？一次失手有何后果？" /></figure>
<span lang="en">Which metric fits the deployment?</span><div><a href="https://web.stanford.edu/class/cs329z/slides/lecture15.pdf#page=88" title="查看英文课件第 88 页（PDF，新标签页）">PPT 88</a><time class="recording">1:19:14</time></div></header>
<div>
<h4 id="p88-title">一次成功能否挑出来？一次失手有何后果？</h4>
<p>有测试替你选补丁、找到一个有效结果就能结束的搜索，适合问 pass@k。每次都面对用户、会实际下单或发邮件，就还得关心 pass^k。</p>
</div>
</div>
<p>报告时写清 k 和每题实跑的 n。前者说明允许几次或要求连续几次都过，后者说明用了多少观测估计；若不能识别哪份成功，“至少一份好”不等于“交付了一份好”。</p>
</div>
</section>

非常难的数学题，愿意往里投很多计算，只要有一次真正解出来，问 pass@k。要的是办事可靠，问 pass^k。

<h3 id="end" tabindex="-1"><time class="recording">1:19:30</time>–1:20:02　下次课接着看什么？</h3>

这是最后一页。下周一请原 SWE-bench 团队的 Carlos 和 Alex 来做客座讲座，下周还会谈智能体安全。感恩节后，我会回来再给大家讲一次编程智能体。谢谢大家。

**1:19:57–1:20:02**　Stanford Engineering 片尾标识；转写面板最后一条为空，没有新的讲解。

## 引用与来源

- 图表勘误核对：Yang Liu 等，[G-Eval: NLG Evaluation using GPT-4 with Better Human Alignment](https://aclanthology.org/2023.emnlp-main.153.pdf)（EMNLP 2023），摘要、表 1，对照课件第 29 页。

- [Stanford CS329Z，Fall 2026 课表](https://cs329z.stanford.edu/#schedule) · 第 8 周周三；[Diyi Yang、Michael Ryan、John Yang 的英文课件](https://web.stanford.edu/class/cs329z/slides/lecture15.pdf)。课件块标 PDF 物理页，讲者口述在块外。英文图表和引文归各原作者，中文按图表独立解释。未将原页、原片截图或原字幕作为公开素材。
- [Stanford Online 原讲](https://www.youtube.com/watch?v=J61-q-mk9y0) · John Yang，原站英文转写与实播画面；[常青藤名校课的中英字幕对照版，P15](https://www.bilibili.com/video/BV19oWg67EKK/?p=15) 仅辅助校读，并非官方版本。未获转载许可。板块以原讲为时间轴，镜头切换与发言交界可能相差几秒。
- 指定阅读：Mikaela Grace 等，[Demystifying Evals for AI Agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents)（2026），τ²-bench 机票判例、三类评分器、多次尝试和评测设施。课表预告的八步路线在文章中，课堂没有逐条讲；见[笔记中的客服验收方案](#/c/stanford-cs329z-2026/lec/lec15?v=notes&section=harness)。
- 指定阅读：Lianmin Zheng 等，[Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena](https://arxiv.org/pdf/2306.05685v4#page=3)（2023），§2.2–4.2，表 2、4、5a、7。补充阅读：Hao Zhu 等，[AutoLibra: Agent Metric Induction from Open-Ended Human Feedback](https://arxiv.org/pdf/2505.02820v3#page=3)（2025 预印本，图 1、§2.1–2.3，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)），按作者版本解读，另拟覆盖与冗余算例；[课表会议入口](https://openreview.net/forum?id=4BjGVZ7Bxn)。
- 指定阅读：Michael J. Ryan 等，[AutoMetrics: Approximate Human Judgements with Automatically Generated Evaluators](https://arxiv.org/abs/2512.17267)（2025 预印本，课表列 ICLR 2026）。用摘要核对“最高”这一限定，表按课件第 81 页读。
- 编者对照：Hongliang He 等，[WebVoyager: Building an End-to-End Web Agent with Large Multimodal Models](https://arxiv.org/pdf/2401.13919v4)（2024），§5 表 1–3；Mark Chen 等，[Evaluating Large Language Models Trained on Code](https://arxiv.org/pdf/2107.03374#page=3)（2021），式 1；Shunyu Yao 等，[τ-bench: A Benchmark for Tool-Agent-User Interaction in Real-World Domains](https://arxiv.org/pdf/2406.12045#page=4)（2024），第 4–5 页 Pass^k metric。其他研究按相应课件页内嵌图和本讲解说介绍。
