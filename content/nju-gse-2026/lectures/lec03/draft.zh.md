---
source: 南京大学 · 蒋炎岩《生成式软件工程》2026 秋 · 第 3 讲《版本管理 (1)》
video: 软件仓库管理 [03-Raw/26生成式软件工程/NJU] · BV1kybV6DE47 · 1:40:14
license: 官网讲义、课件按 CC BY-NC 4.0 署名改编；录像与第三方作品不在该授权内。
status: 原片从开场至下课连续译述。第 26–28 页快速翻过，第 33 页只闪现；第 34、35 页仅见官网，另行折叠。
---

# 版本管理 (1)

## 同一个要求，为什么总要看了成品才知道不对？

### 00:00–02:28　说“做一个国民级应用”，每个人想的都是同一个吗？

开头的投影已经是一张梗图。蒋老师接着前面的课说，生活里总有用起来不顺手的东西。现在可以把真正想办的事告诉一个助手，让它替你挡掉其中一些烦琐的步骤。顺手的做法还可以提炼成技能，以后接进自己的日常流程。他说刚才给大家演示了这种用法；这段录像从回顾开始，并没有拍进那次操作的全过程。

<section class="lecture-slide" id="p01" aria-labelledby="p01-title" tabindex="-1">
<header><span>PPT 01</span><h4 id="p01-title">快讯：GPT-6 发布了</h4><time class="recording">00:12</time></header>
<div class="slide-copy">
<p class="class-note"><strong>读图：</strong>紫色标示原课件里的模型扩写。开头两张网图是课堂引子，不用作模型能力的独立证据。</p>
<figure class="art" id="p01-art" title="当导师追问上周的进展"><img src="assets/slides/p01.webp" width="1279" height="1046" alt="一只手伸向标有 GPT-6 Astra 的选择框。配文说，被导师追问上周什么都没做，突然想起一个不属于自己的力量。" /></figure>
</div>
<details><summary>附录 · 讲义原文｜版本管理</summary>
<p>前两讲讨论了模型能做什么，以及怎样通过提示词和上下文让它理解我们的目标。这一讲进入真正的软件工程任务：从零开始构建一个项目，并让它在持续修改中保持可理解、可恢复、可协作。</p>
</details>
</section>

模型又往前走了一步。用上了没有？他自己试下来，有惊喜，但原来指望的那种编程上的飞跃，似乎并没有完全发生。有经验的工程师往往能看出一个设计还差点什么，知道要往哪个方向推；模型更像是领到一项任务，就把它完成。到了要作品位判断的时候，他还经常得把结果批回去。

<section class="lecture-slide" id="p02" aria-labelledby="p02-title" tabindex="-1">
<header><span>PPT 02</span><h4 id="p02-title">但设计上还是要骂</h4><time class="recording">01:00</time></header>
<div class="slide-copy">
<p class="class-note"><strong>区分说话人：</strong>老师说必须继续给设计反馈；Simon 的引文和下面的推论是紫字扩写。</p>
<h5>我好像还可以再苟活几个月</h5>
<ul>
<li>当然这是因为面对了非常开放的 intent-spec-impl 空间</li>
<li><span class="aigc">“做一个好用的界面”：什么叫好用，往往看到第一版才说得清。</span><ul>
<li><span class="aigc">实现会反过来改变需求；设计过程中，题目本身也在变。</span></li>
</ul>
</li>
</ul>
<h5>开放的问题，也能逐步变得可求解</h5>
<ul>
<li><span class="aigc">Simon 在 1973 年指出：结构良好与结构不良的问题之间，边界是流动的。(The Structure of Ill Structured Problems)</span></li>
<li><span class="aigc">由此看设计：每一次反馈，都在把“我想要”变成更明确的约束；今天还要骂，并不意味着这会是永久的能力边界。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜为什么要看到第一版才说得清？</summary>
<p>开场谈到 GPT-6 时，老师的使用感受是：幻觉少了，品味提升了，但遇到设计问题，还是需要不断批评和反馈。“我好像还可以再苟活几个月。”这句玩笑延续了前两讲的主题：从意图（Intent），到规格（Spec），再到实现（Impl），存在非常开放的选择空间。你说“做一个好用的界面”，常常要看到第一版，才发现自己真正介意的是什么。实现也在反过来帮助我们确定需求。</p>
</details>
</section>

他开玩笑说，看来自己还能多撑几个月。不过，做比较复杂的任务时，这一代确实快了，也省了不少 token，他说自己还专门量过。这里没有给出可复做的测试条件或具体数值。

**我们究竟在什么时刻会说它没做好？** 给在座每个人同一个题目：做一个国民级的应用。即使请一屋子顶尖产品经理来，各人脑子里也不会是同一个东西。意图、规格和实现之间的选择太多，模型又不能直接读你的脑子。你没说出来的那些选择，它就会朝自己的方向走。

还有一个让他不太舒服的变化。从他用过的几个版本看，代码写得越来越紧，越来越不想读。他猜，会不会和推理过程也变得紧凑有关？这只是猜测。以前还会特意写提示，要求代码合乎人类工程师的习惯；现在，真要人一句一句审的时候，自己又未必肯看了。那是不是只要最后能做对，就随它去了？

### 02:28–05:00　从数学证明、午饭到一颗骰子

这一回最让他吃惊的其实是空间理解。为什么一家公司花那么多力气让模型学数学，最后可能连这样的任务也受益？他给出自己对这条路线的解释。

<section class="lecture-slide" id="p03" aria-labelledby="p03-title" tabindex="-1">
<header><span>PPT 03</span><h4 id="p03-title">“理应当做到”的事就是能做到</h4><time class="recording">02:36</time></header>
<div class="slide-copy">
<p class="class-note"><strong>这是讲者个人对技术路线的理解。</strong>下图是发布画面与帖文，不是比赛排名或对照实验。</p>
<h5>我对 OpenAI AGI Roadmap 的理解：一切对齐到数学逻辑推理</h5>
<ul>
<li>直接杀死了比赛 😂 (具身赛道的人应该在瑟瑟发抖)</li>
</ul>
<figure class="art" id="p03-art" title="发布画面与一位研究者的感慨"><img src="assets/slides/p03.webp" width="1122" height="1600" alt="上方是 ASTRA 字样和机器装置，下方帖文担心自己做了小半年的工作比不过新的基线。这是课件所引的个人反应。" /></figure>
</div>
<details><summary>附录 · 讲义原文｜模型进步以后，人还要学什么？</summary>
<p>老师用“理应当做到的事就是能做到”形容一些生成结果带来的冲击，并把自己对模型发展路线的理解概括为向数学逻辑推理对齐。这是一种从使用经验出发的判断。对这门课更直接的问题是：模型进步这么快，我们还要学什么？答案仍然是，对世界建立正确的概念和理解。你要能看出一个设计好在哪里，知道该追问什么，也知道怎样把一个大目标分解成可以推进的工作。</p>
</details>
</section>

数学语言很难，可是有一点对训练特别有利。给出一个定理和一份证明，推理规则可以让世界各地的人共同检验。**难，并不等于验收标准含糊。** 02:59 左右，画面快速往前翻，短暂掠过开头的图，又落到“但设计上还是要骂”。和刚才那个国民级应用对照，数学问题恰好走在另一头。03:05 左右回到空间理解这一页。

推理看起来离日常生活很远。马上就要吃午饭，去几食堂？这难道不是一个只能问自己内心的问题吗？老师说，仔细看，脑子里也在给不同因素投票。他下午有会，要选一个快的办法，快到还来得及睡一小会儿更好。做了 A 会带来 B，选了这一个选项，后面允许的选择就变了。这当中已经有离散数学课上讲的命题逻辑。

按他的理解，先在容易判定对错的任务上练习推理，再把学习范围向外推。譬如一把鲁班锁，问第一块能沿哪个方向抽出来；给一个立体的投影，找出同一个物体；看到骰子的几面，从几幅展开图里挑对的那张。人做这些题，会在脑子里转一转、折一折。他认为从简单的空间任务开始训练，模型也有机会学到，并不是语言模型就一定做不了。

### 05:00–06:47　花了小半年做的搜索，换模型后还有用吗？

这件事落到了自己的研究上。师生已经花了小半年，希望在原来模型空间感知还比较弱的条件下，靠对话也能生成像样、符合约束的 3D 打印模型。他们手里还有一些很能说明问题的例子。

想想小时候玩过的光栅尺一类玩具，从左边和右边看，出现的是两幅不同的图案。要把这样的要求变成一个能造出来的结构，原来可以让程序沿一棵很大的搜索树找方案。结果老师说，昨天换了新模型试，同样的要求一次就给做出来了。那花了这么长时间的工作，接下来问题要怎么选？他很替自己的博士生着急。**这说的是一次具体经历，不是此前整个研究都被判定没有价值。**

他还提到在社交平台看到的机械臂演示：给模型一帧画面，问下一步干什么，再看下一帧，就有人试着让它抓东西、叠衣服。令他感慨的是，用的还是带视觉能力的语言模型，甚至还没怎么精心设计提示。他对表现的评价来自看到的演示，本课没有现场操纵机械臂，也没有做同条件测评。

06:42 左右，投影切回写课时用的文字提纲。开头几个判断，投影片上并没有逐字列齐。

<figure class="demo" id="d01" data-time="06:44" title="老师的提纲比开场投影片多出几行">
<img src="assets/screen/d01.webp" width="365" height="132" alt="编辑器里列着幻觉、品味、价格和设计反馈，接下来是开放的意图、规格和实现空间。" />
<samp>幻觉更低了<br />品味提升了<br />价格变贵了<br /><strong>但设计上还是要骂</strong>（我好像还可以再苟活几个月）</samp>
</figure>

说不定哪天上着课，模型又进步了，老师会宣布不用上了，大家直接去做产品。玩笑开完，眼下该学什么？

## 从新建一个空目录开始

### 06:47–09:42　开车还需要会修车吗？

有人问，到了 AI 时代还用不用学操作系统、数据库这些课？老师说，他自己对长远的答案也没有把握。

<section class="lecture-slide" id="p04" aria-labelledby="p04-title" tabindex="-1">
<header><span>PPT 04</span><h4 id="p04-title">Anyway... 我们还是要学习的</h4><time class="recording">07:00</time></header>
<div class="slide-copy">
<h5>创造力需要正确的概念和理解</h5>
<p>对世界<strong>建立正确的概念和理解</strong>，是具有发散和创造能力的前提。</p>
<p><span class="aigc">专家的知识围绕核心概念组织；这样的组织方式帮助我们在新情境中运用知识。<a href="https://www.nationalacademies.org/read/9853/chapter/5">How People Learn (2000)</a></span></p>
<h5>今天：进入真正的软件工程任务</h5>
<p>从零开始构建一个项目。首先，什么是一个<strong>软件工程项目</strong>？</p>
</div>
</section>

把时间倒回汽车刚问世的时候。假如开一两公里就会出毛病，司机当然得知道车是怎么工作的，出问题还得自己处理。当时说“不懂汽车原理，怎么能当司机”，听上去像今天说“要进软件行业，操作系统和数据库总得学好”一样自然。

再想想今天，从地下车库出发，说一声要去哪里，车就能开起来。最后仍要把动力传给机械装置，但从目的地到车轮之间经过的那一长串东西，驾驶者已经不可能样样都懂。AI 替人做的甚至不只是腿脚的功夫，还有一部分智力劳动。以后还要按今天的方式学吗？他没有现成的课程表，欢迎有想法的人跟他讨论。

**就今天，他的回答仍然是要学。** 学到正确的概念，可以从别的领域借来一个好办法，再让模型帮你把它做出来。模型放大了执行能力，至于要借什么、为什么值得借，得先知道世界上有这样的办法。

现在真的要开始一个项目了。做课程作业，可能先到指定地点下载一个包，从里面的东西开始改。如果项目完全是自己的，打开电脑，第一步呢？他给的答案平常得很：建个目录，起个喜欢的名字，然后才有地方开始写。

### 09:42–13:28　产品做出来了，怎么只有我能打开？

面对一个空目录，你怎么知道接下来应该往里放什么？也许是上课时看老师打开过一个工程，不经意间记住里面有些文件；也许是同学发来一个仓库链接，你点进去，看到了网页上的文件列表。一个个项目看下来，就有了最初的印象。

<section class="lecture-slide" id="p05" aria-labelledby="p05-title" tabindex="-1">
<header><span>PPT 05</span><h4 id="p05-title">什么是一个软件工程项目？</h4><time class="recording">10:00</time></header>
<div class="slide-copy">
<h5>一个目录，一组文件，一个可交付的东西</h5>
<ul>
<li>目录里的文件，混合了 intent、spec、impl、……</li>
<li>经过 build / 运行，可以得到 <code>npm run dev</code> 的本地窗口，也可以是一个 <code>.exe</code>。</li>
</ul>
<p><span class="aigc">原课件标注：下图为模型生成。</span></p>
<figure class="art" id="p05-art" title="从项目目录到交付物"><img src="assets/slides/p05.webp" width="1280" height="640" alt="原课件的生成插图：意图、规格、实现放在同一个项目目录中，经构建得到应用窗口或可执行文件。" /></figure>
</div>
<details><summary>附录 · 讲义原文｜一个目录，为什么还不算管好了项目</summary>
<p>从最朴素的角度看，软件工程项目就是一个目录，目录里有文件：需求说明表达意图，接口文档和测试描述规格，源代码承担实现，构建脚本把它们组织起来。经过构建或运行，可以得到一个可交付的东西，例如打开 <code>npm run dev</code> 启动的本地网页，或者运行一个编译得到的可执行文件。</p>
</details>
</section>

一堆文件合在一起，最后要交出点东西。你对 Agent 说“帮我运行”，窗口弹出来，或者浏览器打开了。老师讲了个笑话：有人兴高采烈地在网上宣布，新模型太厉害了，自己一口气做了好几个了不起的产品，顺手把 `localhost` 加端口号发了出去。

**自己点开没问题，全世界的人怎么都看不见？** 别人的 `localhost` 指的是别人自己的机器。若你没说要让全世界的人都访问，助手把你当开发者，启动一个本地开发服务器给你调试，其实相当合理。等准备好了才部署出去，这也是一种工程约定。知道两件事不同，才会在意图里补上“谁应该能访问”。

再往前追。最开始学编程，也许在开发环境里点一下就编译运行。后来知道，构建目录里的东西是一批命令行工具做出来的；到能自己用 GCC 把 `hello.c` 变成可执行的 `hello`，就已经在做一个小小的软件项目了。

那到底什么是软件？不止眼前的投影。老师指了指讲台上的升降桌，连它都有高度显示，他报出来的是 106 厘米。没有控制它的软件，升降动作都成问题。把代码、文档等相关材料列一串算一种定义，他更喜欢另一种说法：**软件是人类世界的需求在信息世界里的投影。** 今天从一个目录里去看这个投影。

### 13:28–15:10　一只优盘究竟替你保存了什么？

老师讲起自己的第一位博士生。那位同学大约 2012 年进入南大。大一经常去机房，自己的笔记本屏幕小，来回拷贝代码又很麻烦。今天也许花几百块钱淘一块二手显示器，在宿舍就能舒服地写代码，那时候的自然选择却是去机房。

<section class="lecture-slide" id="p06" aria-labelledby="p06-title" tabindex="-1">
<header><span>PPT 06</span><h4 id="p06-title">古早时期：That's All</h4><time class="recording">13:47</time></header>
<div class="slide-copy">
<h5>一个优盘，装着全部代码</h5>
<ul>
<li>我的第一个 PhD Student 的故事（约 2012）：大一把代码保存在优盘上；优盘坏了，代码没了。</li>
<li>交作业：打包发邮件；现在似乎变成了网页上传。</li>
</ul>
<p><span class="aigc">原课件标注：下图为模型生成。</span></p>
<figure class="art" id="p06-art" title="优盘坏了，代码没了"><img src="assets/slides/p06.webp" width="1280" height="702" alt="原课件的生成插图：左边是学生拿着损坏的优盘，右边把项目打包成压缩文件，经邮件交作业。" /></figure>
</div>
<details><summary>附录 · 讲义原文｜优盘没坏，仍然有哪些问题？</summary>
<p>早期做课程作业，事情往往到这里就结束了。老师的第一个博士生在大一时，把代码保存在优盘上；优盘坏了，代码也就没了。大约在 2012 年，打包发邮件还是很自然的作业提交方式。今天改成网页上传，虽然交作业方便了，单靠“目录里存着文件”的项目管理方式，却没有发生根本变化。</p>
<p>即使优盘不坏，也还有别的问题。昨天的版本能运行，今天改坏了，怎样回去？一个功能改了一半，突然需要修复另一处错误，怎样暂时放下它？你和同学从同一份代码出发，各自修改了一些文件，怎样把结果汇合起来？</p>
</details>
</section>

于是想出个好办法：代码就放在优盘上，走到哪台机器，插上就能干活。到大二，优盘坏了，早年那些珍藏的启蒙作业也就全没了。真要说损失，似乎也不至于怎样，只是回头再想看看当年的作品，就没得看了。

老师自己上学时，交作业也是打一个压缩包发邮件。后来换成在网页上传。把此刻的一份文件送出去，这个问题解决了；如果还要不断地改，之前的版本之间是什么关系，光有这份压缩包看不出来。

### 15:10–17:46　作业改了，还要给每个人重发一封邮件吗？

今天再做软件项目，他希望大家把 Git 当成一种基本工具。除了记着眼前这个目录，还能把以前的状态留下来，互相比较，需要时恢复。

<section class="lecture-slide" id="p07" aria-labelledby="p07-title" tabindex="-1">
<header><span>PPT 07</span><h4 id="p07-title">今天：Git</h4><time class="recording">15:44</time></header>
<div class="slide-copy">
<h5>项目版本管理有了标准答案</h5>
<p><span class="aigc">保存当前文件之外，还能保留、比较和恢复历史版本。<a href="https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control">Pro Git</a></span></p>
<h5>作业发布与提交也很容易</h5>
<ul>
<li><code>git clone</code>：获取作业项目。</li>
<li><code>git pull</code>：获取后续更新。</li>
<li><code>make submit</code>：提交作业。</li>
</ul>
<p><span class="aigc"><code>make submit</code> 是课程项目约定的提交入口，由项目里的 Makefile 定义。<a href="https://www.gnu.org/software/make/manual/html_node/Preparing.html">GNU Make</a></span></p>
</div>
<details><summary>附录 · 讲义原文｜谁定义了 make submit？</summary>
<p>这些需求自然引出了版本管理：除了保存项目现在的样子，还要保存它经过哪些状态，以及这些状态之间的关系。Git 是今天必须掌握的基础工具。课程可以让同学用 <code>git clone</code> 获取作业，用 <code>git pull</code> 接收更新，再通过项目约定的 <code>make submit</code> 入口提交。这里的 <code>make submit</code> 由课程的 Makefile 定义，不是 Git 自带的命令。Git 负责版本，项目规则负责怎样构建、验证和交付。</p>
</details>
</section>

他感叹，今天让 Agent 代写一封投诉、办完事后顺便关掉浏览器，自己信任的情况下甚至不再去看一遍；以前却还要靠邮件来回管理整个项目。从邮件切换到 Git，已经让发作业轻松了很多。

学生从远端取到项目。老师改了作业，在同一个地方更新，上课说一声“有更新了”，大家就可以拉下来，不用逐人再发一份。交作业时，课程还可以提供一个命令，让脚本把包打好、上传到课程网站。他说这已经有点像以后要谈的 CI/CD 流程。这里的 `make submit` 是课程给的自动化入口，并非装了 Git 到哪儿都能用。

16:51 以后，投影在这页和后面两页之间来回切换，16:56 左右已经掠过“留意”那一页，17:14 又回到 Git。老师转过来问：每次领作业你都打开过一个仓库，有没有留意，有的项目多一个文件，有的偏偏少一个？同样是文档，写法也不一样。每天这些信号都在眼前过，我们究竟学到了多少？

### 17:46–20:25　好的 README，和地铁里的路牌有什么相似？

中学时老师布置的事情太多，照着做才能做完。要是把这个习惯带到大学，听到“把作业拉下来”，就只完成这一个动作，别处绝不多碰一下。老师说，这有点像只为赶紧完成任务而训练出来的 AI。省时间当然没错，可多点进去看一眼，可能就有意外的收获。

<section class="lecture-slide" id="p08" aria-labelledby="p08-title" tabindex="-1">
<header><span>PPT 08</span><h4 id="p08-title">学习变容易以后，学习意识更重要</h4><time class="recording">18:40</time></header>
<div class="slide-copy">
<h5>大量别人的项目，就是你的学习素材</h5>
<ul>
<li>公众号上满天都是 GitHub 链接。</li>
<li>哪怕没有人告诉你哪个好、哪个不好，看得多了，也会有感觉。</li>
</ul>
<h5>“上课耽误学习”的本质</h5>
<p>课外的信息量、信息密度巨大，但我们从未教过<strong>如何用好</strong>。</p>
<p><span class="aigc">把一次浏览变成一个具体问题：这个项目里的哪一个细节，是我自己做时不会想到的？</span></p>
</div>
<details><summary>附录 · 讲义原文｜学习变容易以后，留意变得更重要</summary>
<p>现在到处都能看到 GitHub 链接，每一个真实项目都可能成为学习素材。问题在于，看到很多项目，不会自动把它们的设计变成自己的知识。你可能打开过几十个仓库，却没有注意过它们如何组织目录，为什么保留某些文件，又为什么忽略另一些文件。</p>
</details>
</section>

现在打开项目，很容易看到长得没边的 README，满是用字符拼出来的目录树和框图，看了几份就熟悉了那股批量生成的味道。偶尔点开一个十几年前就开始维护的老项目，反而觉得清爽。首页很短，看完以后自己接下来想看的东西，顺着三个链接就能找过去。这时才值得问：为什么这一份读起来舒服？

他在香港找路时有过类似的体验。地下通道很复杂，眼前分成三个口，**恰好在自己拿不准的地方，正前方就有牌子，告诉他三个口分别通向哪里。** 再想想自己有时在南京的地铁站里，要环顾四周，甚至走出一段距离，才找到一张地图。信息都有，差别在于人做选择的那一刻，它在不在眼前。

### 20:25–22:15　一个维护了十几年的项目，怎么拿来学？

把路牌的经验搬到自己做的界面上。此刻有个人站在这个页面前，他接下来可能要做 A、B、C 三件不同的事。能不能用尽量少的东西，让三种人都立刻找到方向？写 README 也一样。看过几份真正好的，就可以拿着它们问模型：“为什么我看这一份，没有刚才那种感觉？”这次你有了可以比较的实物。

这也是他理解的“上课耽误学习”。一门课很难塞进一个成熟仓库里的信息量。工程师维护了十几年，中途说不定崩过一次，旧办法实在受不了，做了一次大的重构，才留下今天这个样子。打开网页就能看见结果，**但能打开，和能把里面的经验学走，是两件事。** 学校没怎么教过怎样使用这些高密度材料，学生也不一定准备好了。

老师把自己之所以能站在这里讲课，半开玩笑地归到一种格外强的注意力上。那这种注意力怎么练？

### 22:15–24:40　先把作者的答案挡住

他有个习惯，刚看到一个东西，先把眼前已经给出来的方案暂时放到一边。假如换成我来解决这个问题，会怎么做？脑子里先有了自己的方案，才去比较哪个更好。比自己想得差，容易一眼看出来；真正叫人兴奋的是，遇见了自己没想到的好办法。

<section class="lecture-slide" id="p09" aria-labelledby="p09-title" tabindex="-1">
<header><span>PPT 09</span><h4 id="p09-title">留意：让每一次阅读都成为学习</h4><time class="recording">22:40</time></header>
<div class="slide-copy">
<h5>Virtually Implement：先在脑中做一遍</h5>
<ul>
<li>看到问题，先问自己：我会怎么想？如何 approach？</li>
<li>再看作者的做法：</li>
<li>如果一致——很好。</li>
<li>如果不一致——就是一个学习的机会。</li>
</ul>
<h5>对细节保持注意力</h5>
<ul>
<li>读别人的东西，甚至 AI 生成的东西，都要有“感知细节”的意识。</li>
<li>哪怕只看到一段话，也可以预测下一段是什么。</li>
<li><strong>留意</strong>使你持续学习、水平持续上升。</li>
</ul>
<p><span class="aigc">对照时再追问一句：“这个差异来自什么约束或假设？”学习研究中的“自我解释”，也关注把解题步骤与背后的原理联系起来。Chi et al. (1989)</span></p>
</div>
<details><summary>附录 · 讲义原文｜读到答案之前，可以先做什么？</summary>
<p>一个很有效的技巧是 virtually implement：先在脑子里做一遍。读论文时，看到作者提出的问题，先停下来想：换成我，会怎样解决？需要哪些数据结构，哪些前提，可能在哪里失败？然后再看作者的方案。如果想法一致，就可以比较实现细节；如果不一致，就追问差异来自哪个约束、哪条自己不知道的经验。</p>
<p>这个方法也适用于读代码、看文档，甚至阅读 AI 生成的一段话。你能不能预测下一段会说什么？为什么作者在这里多检查了一次返回值？为什么一个看上去简单的功能，还配有构建说明和测试？每次多留意一个细节，原有的知识网络就可能向外长出一点。</p>
<p>课堂说“上课耽误学习”，背后是课外的信息量和信息密度已经非常大，而我们未必学过怎样使用这些资源。学习知识的门槛降低了，主动发现自己不知道什么的意识，就更重要了。Git 恰好是一个很好的例子：很多人听说过，甚至每天都在用，却没有真正观察过它做了什么。</p>
</details>
</section>

以前说读研究论文可以这样做。老师还提到前面展示过的一种现象：顺着作者已经写好的论述往下走，连模型都可能一路被带进作者的逻辑里。先独立试做，可以拿来读论文，也可以用来学高等数学、计算机系统基础。

结果有三种。想法一样，至少这个关节你自己也能走通。教材的方法比你的更巧、更简洁，追着问一句“他怎么想到的”，这个办法就有机会长进自己的知识里。还有很偶然的一种，你的做法反倒更好。他笑说也许一万次才碰上那么一次，可那一下的正反馈很强，会让人想再往前做点好玩的东西。

读仓库、读别人写的东西，乃至读 AI 生成的文字，都可以练这个动作。24:31 左右画面切回提纲。接下来要用一组很具体的问题看看，平常使用 Git 时到底留意过什么。

<figure class="demo" id="d02" data-time="24:35" title="从面试问题到请模型补一小段历史">
<img src="assets/screen/d02.webp" width="721" height="174" alt="源稿提出 rebase 与合并冲突的问题，双括号要求补 Git 简介和历史，重点介绍 Git 以前的做法。" />
<samp>git rebase 是什么 (0/10)<br />git merge conflict 以后会观察到什么？<br />〔节略〕<br /><strong>尤其是 Git 之前怎么管理版本</strong></samp>
</figure>

## 在文件里碰见一次合并冲突

### 24:40–29:08　第二行到底应该是 2，还是 3？

GitHub 使得分发代码异常方便。老师说，今天从 npm 相关的项目到编辑器配置，都能在上面找到。它甚至成了今天用 AI 开发时的一项基础设施。但经常从 GitHub 下载东西，能不能算用过 Git？

<section class="lecture-slide" id="p10" aria-labelledby="p10-title" tabindex="-1">
<header><span>PPT 10</span><h4 id="p10-title">Git：听说过，还是用过？</h4><time class="recording">25:10</time></header>
<div class="slide-copy">
<p class="class-note"><strong>范围：</strong>数字是老师讲的这次面试经历，不是对所有学生的抽样结论。</p>
<h5>上周的保研面试</h5>
<ul>
<li>解释什么是 Git：多多少少都能说两句。</li>
<li><code>git rebase</code> 是什么：0/10。</li>
<li><code>git merge</code> 冲突以后，会观察到什么？<ul>
<li>竟然没有人说出：文本内容冲突时，双方内容和冲突标记会直接写入工作区文件；<code>git status</code> 显示 <code>both modified</code>。</li>
</ul>
</li>
</ul>
<h5>第一没用过，第二没有留意</h5>
<p>如果平时刷各种材料，多多少少会刷到；真正用过，也要留意眼前发生的事。</p>
<p><span class="aigc">观察入口：<a href="https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging">打开冲突文件，看看 Git 留下了什么</a>。</span></p>
</div>
<details><summary>附录 · 讲义原文｜从“我想撤销”推导出快照</summary>
<p>老师在保研面试中问过几个问题：什么是 Git？什么是 <code>git rebase</code>？<code>git merge</code> 发生冲突以后，你会观察到什么？第一个问题，多数人还能说上几句；被问到 rebase 的十位同学却没有答出来。合并冲突时，也没有人主动说出：常见文本冲突的双方内容和冲突标记，会直接出现在工作区文件里。</p>
<p>这不只是少背了几个术语。真正使用过一个工具，也需要留意眼前发生的变化。否则，“知道 Git 是版本管理工具”和“能够预测下一条命令的后果”之间，会一直隔着很远。</p>
</details>
</section>

上周末参加推免面试，问“什么是 Git”，有的同学能讲下载、分发，有的还能讲到用快照管理项目。老师说，这不是非要把所有人都问倒，能说到哪一层，就知道他理解到了哪里。十个人没人答出 `rebase` 是什么，他倒不太意外。出乎意料的是后面这一问：**合并发生冲突以后，你能看见什么？**

老师改了作业框架，发来一个更新；你早把本地的同一份代码改得面目全非。现在，很可能就让 Agent 去处理。老师自己有时也这么办。回来时模型说解决了、测试通过了，扫一眼改动，好像没问题。可是中间那一刻究竟发生过什么？当学生的时候，哪怕只停一小会儿看看呢？

退到 Git 设计者的位置。一个文件原来几行全是 1，两个人各改第二行，一个改成 2，一个改成 3。应该留下哪个？Git 并不知道。只说一声“对不起，合不了”，然后什么也不管，选择就全部推给了开发者。可开发者要替你做这个决定，首先得找到两份互相抵触的内容。

这不就是刚才说的地铁指路吗？**人在这里作选择，就把作选择所需的东西放在这里。** 打开普通文本冲突的文件，会看到成排的尖括号、等号，标着 `HEAD` 和另一边的名字，两段代码放到了一起。IDE 还可能就地给出接受对方修改之类的按钮。人得判断该选哪边，或怎样把两边合成合适的新内容，再完成提交。

见过一两次，即使记不得每种标记，至少应该能说出两边的代码摆在了一起。他觉得答不上来，一种可能是确实没有一起开发过，另一种是有机会看见，却没留意。哪怕只让不同的 Agent 分支开发，也很容易遇到这个问题。后半堂课他会专门把现场停在冲突尚未解决的时候。

### 29:08–32:37　只许保留一个“作业”目录，怎么回到昨天？

老师读书时 Git 还没这么普及。同学们真的会做出“作业 V1”“作业 V2”“作业最终版”。先承认它的好处：新手手滑改错了，回头想看看昨天是怎么写的，老目录还在，点开就行。

<section class="lecture-slide" id="p11" aria-labelledby="p11-title" tabindex="-1">
<header><span>PPT 11</span><h4 id="p11-title">Git 之前，版本怎么管？</h4><time class="recording">29:20</time></header>
<div class="slide-copy">
<h5>先把旧的留下来</h5>
<ul>
<li><span class="aigc">最直接：复制整个目录，叫 <code>作业-v1</code>、<code>作业-v2</code>、<code>作业-最终版</code>。</span><ul>
<li><span class="aigc">能找回旧文件；但“哪份从哪份改来、谁改了什么”，要靠人记。</span></li>
</ul>
</li>
<li><span class="aigc">用工具记：RCS 等工具替你保存文件的历史版本。</span></li>
</ul>
<h5>再让大家一起改</h5>
<ul>
<li><span class="aigc">CVS、SVN：把历史放在一台服务器，大家取出文件、修改，再交回去。</span></li>
<li><span class="aigc">Git：保存项目的一个个版本，也记录它们的来路，帮助大家汇合改动；通常每个人本地就有完整历史。</span></li>
</ul>
<p><span class="aigc"><a href="https://git-scm.com/book/en/v2/Getting-Started-About-Version-Control">版本管理的几种做法 · Pro Git</a></span></p>
</div>
<details><summary>附录 · 讲义原文｜给目录加一个版本号，够吗？</summary>
<p>先从自己已有的经验出发：人和 Agent 都会犯错误，对的代码会被改错，设计会推翻重来，所以我们希望项目具备“回溯时间”的能力。最直接的做法，是复制整个目录，分别叫作“作业-v1”“作业-v2”“作业-最终版”。只要旧目录还在，就能找回旧文件；但版本一多，谁从哪份改来、哪个文件该配哪个配置，就需要靠人记忆。</p>
</details>
</section>

现在给自己提一个小要求：文件里有代码、文档、需求、规格、测试用例，不想去管一长排目录名，只保留一个叫“作业”的目录。能不能给我一条命令，列出它都有哪些版本？再给我一条命令，把这个目录变回列表里的某一个状态？

到这里，什么分支、合并、冲突都还没有提，已经可以发明一个简化的版本管理器了。接着用，发现要和室友同步；再用，发现你们会改到同一个文件。坐下来想想这一种情形怎么办，新的概念就有了来路。

他拿过去使用 SVN 的经验作比较。设想只存一个初始状态，改一行记一个补丁，再改一行再记一个，听起来很节约。可如果用户要立即回到相距很远的一版，朴素地逐项重放或倒推一长串差异就很费事。当然也可以做缓存。他更喜欢从“把我立刻带回那个版本”出发，先给用户一个容易理解的项目快照模型。

**校注：** 这是用简化的差分链讲设计取舍，不是说实际的 SVN 只能逐条倒退。SVN 也给目录做版本管理，有按提交分配的修订号。反过来，Git 以快照解释项目状态，打包对象时也能用差量压缩。对用户呈现什么，与磁盘上如何节省空间，是两层问题。

### 32:37–34:47　为什么一个内核项目会逼出自己的管理工具？

说到 Git 的来历，老师把时间拨回 Linux 内核开发的早期。那时要把各处分散的修改汇合，办法之一就是打包发布版本，在邮件列表上传补丁。

<section class="lecture-slide" id="p12" aria-labelledby="p12-title" tabindex="-1">
<header><span>PPT 12</span><h4 id="p12-title">Git 从哪里来？</h4><time class="recording">32:42</time></header>
<div class="slide-copy">
<h5>一个大项目，逼出了自己的工具</h5>
<p><span class="aigc">原课件标注：下图为模型生成。</span></p>
<figure class="art" id="p12-art" title="Linux 内核的改动怎样汇合"><img src="assets/slides/p12.webp" width="1280" height="480" alt="原课件的生成时间线：1991—2002 年用补丁和打包文件，2002 年转向 BitKeeper，2005 年开始开发 Git。" /></figure>
<p><span class="aigc"><a href="https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git">Git 简史 · Pro Git</a></span></p>
</div>
<details><summary>附录 · 讲义原文｜Linux 开发为什么需要自己的工具？</summary>
<p>版本管理工具逐步接管了这些工作。RCS 等工具管理文件历史，CVS、SVN 等系统支持围绕服务器协作，Git 则让开发者通常在本地也拥有项目历史。Git 的诞生与 Linux 内核开发有关：内核曾依靠补丁和打包文件协作，后来使用 BitKeeper；2005 年，原有的免费使用安排结束，内核社区开始开发自己的工具。速度、大规模协作和分支支持，都是实际工作推动出来的要求。<a href="https://git-scm.com/book/en/v2/Getting-Started-A-Short-History-of-Git">Git 简史</a></p>
</details>
</section>

比方说有人改了 `a.c`，把变更发出来，维护者从邮件里挑出要接受的修改，整合到自己手里那份代码，再发布下一版。32:56 左右投影退回了上一页，马上又翻回来。后来社区还使用过 BitKeeper。老师把转折说得很直白：Linux 的作者 Linus Torvalds 终于想自己做一个概念简单、用起来又合适的工具。年份是 2005，比不少人想象得年轻。

他提到有兴趣可以看 *Pro Git*，笑说现在甚至可以叫 Agent 先去读，自己上学时则确实得看这些文档。33:39 起，屏幕在这张时间线和项目回溯之间来回切了几次。

<section class="lecture-slide" id="p13" aria-labelledby="p13-title" tabindex="-1">
<header><span>PPT 13</span><h4 id="p13-title">我们要的是项目级“回溯时间”</h4><time class="recording">33:55</time></header>
<div class="slide-copy">
<p class="class-note"><strong>注意前提：</strong>“捞回来”要求那份内容已经进过仍然保留的历史。</p>
<h5>人和 Agent 都会犯错误</h5>
<ul>
<li>设计会被改掉，对的代码会被改错……</li>
<li>哪怕手滑把文件删掉了，只要已保存在 Git 历史中，就能捞回来。</li>
</ul>
<h5>Git 管理的是项目的快照</h5>
<ul>
<li><span class="aigc">一次提交，记下纳入版本管理的文件当时的内容，以及它们在目录里的位置。</span></li>
<li><span class="aigc">为什么要以项目为单位？代码和配置一起改过，只恢复旧代码、留下新配置，可能拼出一个从未正常运行过的版本。</span></li>
<li><span class="aigc">“存过盘”不等于“存进历史”：希望将来回到的状态，需要提交保存。</span></li>
</ul>
<p><span class="aigc"><a href="https://git-scm.com/book/en/v2/Getting-Started-What-is-Git%3F">快照与提交 · Pro Git</a></span></p>
</div>
<details><summary>附录 · 讲义原文｜为什么要恢复一整套文件？</summary>
<p>最需要建立的概念是：<strong>Git 管理项目的快照。</strong> 快照描述纳入版本管理的文件在某个状态下的内容和目录位置。为什么要以项目为单位？因为源代码、接口和配置经常要一起变化。只恢复旧代码，却留下新配置，可能拼出一个历史上从未正常运行过的版本。</p>
<p>一次提交（commit）把这样的快照与作者、说明、父提交等信息联系起来。父提交记录它从哪里来，于是一个个状态构成了历史。你删除一个已经提交过的文件，再提交一次，新快照里虽然没有它，仍被保留的旧快照里却还有。编辑器里“存过盘”和 Git 里“提交过”，保存的是不同层次的状态。</p>
</details>
</section>

人会犯错，Agent 也会。只要那一版已经留在历史里，就有机会再捞回来。为什么不是单独把某个文件存一下？刚才列出来的程序、测试、文档要能配在一起。这才有了项目级的回溯。

<section class="lecture-slide" id="p14" aria-labelledby="p14-title" tabindex="-1">
<header><span>PPT 14</span><h4 id="p14-title">从已有经验，长出 Git 的概念</h4><time class="recording">34:11</time></header>
<div class="slide-copy">
<h5>“现在的你”是一个知识网络</h5>
<p>学习的方式，是自然地“外推”它，这样可以帮你记忆。</p>
<ul>
<li><span class="aigc">你知道改错了想撤销 → 项目也需要能回去的旧状态。</span></li>
<li><span class="aigc">你知道几个文件要配套 → 应当记住项目在同一时刻的样子。</span></li>
<li><span class="aigc">你知道多人会同时修改 → 需要知道各自从哪里出发，才能汇合改动。</span></li>
</ul>
<h5>让“快照”成为推出来的需求</h5>
<p><span class="aigc">试着预测：删除一个已经提交过的文件，再提交一次，旧版本里还能找到它吗？能——新快照里没有它，旧快照仍然记着它。</span></p>
</div>
<details><summary>附录 · 讲义原文｜每次快照都要复制整个目录吗？</summary>
<p>Git 也不需要为每个快照机械复制全部文件。它用对象保存内容和目录结构，未变化的部分可以复用；逻辑上是完整快照，存储上可以共享数据。<a href="https://git-scm.com/book/en/v2/Git-Internals-Git-Objects">Git 对象</a></p>
</details>
</section>

他请大家再回想这一小段是怎么讲下来的：从已经有的经验出发，问“我还想要什么”，再推出下一层概念。句子之间有推理关系。话题绕回了开头，如果那么多事情都能用推理联系起来，也许连今天觉得模型不太行的品位问题，未来都可能有办法。这里他用的是推测的口气。

## 在空仓库里做几次不值得效仿的提交

### 34:47–37:40　目录明明是空的，刚才的命令改了哪里？

刚才画面从幻灯片切回文字稿，现在翻到“从空白开始”。这一次他决定不拿现成项目讲，直接开终端。

<section class="lecture-slide" id="p15" aria-labelledby="p15-title" tabindex="-1">
<header><span>PPT 15</span><h4 id="p15-title">从空白开始</h4><time class="recording">34:50</time></header>
<div class="slide-copy">
<p class="class-note"><strong>分开看：</strong>最下面的二次编辑问题来自课件扩写。下面的终端演示从空目录做起，并没有照着这道题逐步执行。</p>
<h5>Tutorial 告诉你的基本模型</h5>
<p><code>git init</code> 会得到一个空的 repository (repo)。可以使用一些不知道什么意思的命令，和 GitHub、GitLab、……建立关联。</p>
<ul>
<li><code>git clone</code>：从远处下载代码</li>
<li><code>git add</code>：可以“添加”到 Staging Area (Index)</li>
<li><code>git commit</code>：可以“提交”一个快照</li>
</ul>
<h5>就可以开工了？</h5>
<p><span class="aigc"><code>git add hello.c</code> 之后，又改了 <code>hello.c</code>，下一次 commit 会提交哪个版本？</span></p>
<p><span class="aigc">提交的是 <strong>add 时暂存的内容</strong>。会运行一个命令，和知道它改变了什么，是两回事。<a href="https://git-scm.com/docs/git-add">Git 官方说明</a></span></p>
</div>
<details><summary>附录 · 讲义原文｜从 init、add、commit 到分支与合并</summary>
<p><code>git init</code> 在目录中建立一个仓库（repository，简称 repo），最初还没有提交。<code>git clone</code> 从已有仓库建立本地副本。GitHub、GitLab 可以托管远端仓库，但在本地记录版本并不要求先连接这些平台。</p>
<p>接下来要区分三个东西。工作区是你正在编辑的文件；暂存区（Staging Area，也叫 Index）保存下一次提交准备采用的内容；提交历史保存已经记录下来的快照。<code>git add hello.c</code> 会把此刻 <code>hello.c</code> 的内容放入暂存区，普通的 <code>git commit</code> 再据此创建提交。</p>
<p>因此有一个很值得亲手试的问题：先修改 <code>hello.c</code>，执行 <code>git add hello.c</code>，然后又修改它，最后执行 <code>git commit</code>，提交的是哪个版本？答案是 add 时暂存的版本。后续修改仍然在工作区，要再次 add 才会进入这次提交。可以用 <code>git diff</code> 观察尚未暂存的修改，用 <code>git diff --cached</code> 观察暂存区相对当前提交的变化。暂存区让你能够组织一次提交的内容，而不是被迫把此刻所有编辑一并记录下来。<a href="https://git-scm.com/docs/git-add">git add 文档</a></p>
</details>
<details><summary>附录 · 讲义原文｜分支如何移动，冲突和重放发生在哪里？</summary>
<p>分支则让项目能够从同一个起点沿不同方向推进。可以把分支名理解为指向某个提交的可移动引用；在通常的分支工作方式下，<code>HEAD</code> 表示当前所在的分支。你在这个分支上创建新提交，分支引用就向前移动。另一个分支仍然可以停在原处，或沿自己的路线前进。</p>
<p>假设你和同学从同一版本开始，一个修改界面，一个修复解析器。<code>git merge</code> 会结合共同祖先和双方的变化，尝试得到合并结果。双方已经分叉时，常见结果是创建一个有两个父提交的合并提交；如果一方只是另一方的后续，Git 也可能只把分支引用向前移动，这叫 fast-forward。</p>
<p>当双方对同一段文本做了无法自动协调的修改，Git 通常会在工作区文件里写入 <code>&lt;&lt;&lt;&lt;&lt;&lt;&lt;</code>、<code>=======</code>、<code>&gt;&gt;&gt;&gt;&gt;&gt;&gt;</code> 等标记，展示需要人工决定的内容，同时在 <code>git status</code> 中报告例如 <code>both modified</code> 的状态。解决冲突，就是阅读上下文，把文件编辑成最终应有的内容，移除标记，再用 <code>git add</code> 标记已解决并完成合并。二进制文件、删除与修改冲突等情况不一定呈现同样的文本标记，所以关键是同时检查状态和文件。<a href="https://git-scm.com/book/en/v2/Git-Branching-Basic-Branching-and-Merging">分支与合并</a></p>
<p><code>git rebase</code> 则把一串提交所代表的改动，依次重放到新的起点上。例如你基于旧主线做了两次修改，现在主线已经前进，可以把这两次修改重新应用到新主线之后。重放得到的提交通常有新的标识，过程中也可能冲突。它适合在约定允许的范围内整理工作；如果别人已经依赖原来的提交，你再改写它们，就会增加协作成本。<a href="https://git-scm.com/book/en/v2/Git-Branching-Rebasing">Rebase</a></p>
<p>理解这些操作后，再回头看命令，就不再只是记住“输入什么”。你可以在操作前预测：工作区会变吗？下一次提交包含什么？哪个引用会移动？历史里会增加什么关系？这才是可以继续外推的知识。</p>
</details>
</section>

在空目录 `/tmp/hello` 里执行 `git init`。出来一长段英文提示，提到初始分支名 `master`，也提到可以另行选择名字。遇到看不懂的提示，你可以让 Agent 解释每一句，也可以索性跳过去。两种方式花的时间不一样，能学到的东西也不一样。

普通列目录，刚才还是什么都没有，现在似乎也什么都没有。再让工具把隐藏项列出来：多了一个 `.git`。现在问 Git，仓库在哪个分支上，有多少次提交？

<figure class="demo" id="d03" data-time="35:51" title="仓库已经存在，还没有一次提交">
<img src="assets/screen/d03.webp" width="363" height="129" alt="终端显示当前分支名 master、尚无提交。列出隐藏项可以看到 .git。" />
<samp>On branch master<br /><strong>No commits yet</strong><br />〔节略〕<br />.git</samp>
</figure>

这和从远端取得一份已有的代码不同。本地已经有一个仓库，可还没给自己的项目留过一次快照。他打开 `hello.c`，随手写下两行：第一行是 `int main() {`，第二行就关上大括号。保存退出，执行 `git add hello.c`，再让大家看 `git status`。

<figure class="demo" id="d04" data-time="36:22" title="文件已暂存，首个提交仍未产生">
<img src="assets/screen/d04.webp" width="363" height="152" alt="git add hello.c 后，状态同时显示 No commits yet 和待提交的新文件 hello.c。" />
<samp>git add hello.c<br />git status<br />On branch master<br /><strong>No commits yet</strong><br />Changes to be committed:<br />〔节略〕<br />new file: &nbsp; hello.c</samp>
</figure>

**现在同一个屏幕里，既有“还没有提交”，又有“准备提交的变化”。** 文件已经进了候选清单，历史却还没前进一步。Git 还把怎样撤出暂存的提示放在旁边。老师在终端和投影片之间切了几次，把重点放在下一步：为什么创建快照还要带上一段话？

如果只把几次提交叫作作业 V1、V2、V3，仍然在用过去复制目录那一套。修一个错误、加一个功能、调整脚本、改一份文档，这些才是值得分别记下来的一次次变化。一个有意义的改动做完了，就可以留一次提交，不必等到所谓的“下一个大版本”。

### 37:40–39:40　“一件很酷的事”算不算好说明？

他输入 `git commit`，意外地发现弹出来的编辑器是 GNU nano。编辑的是一份提交说明，下面带注释的地方已经列出了分支、首个提交和新文件。应该在第一行写点什么呢？他特意写了一句看似很得意、其实没交代内容的话，保存退出。

<figure class="demo" id="d05" data-time="38:06" title="第一次提交：到底做了什么酷事？">
<img src="assets/screen/d05.webp" width="363" height="87" alt="终端回显根提交 bccfe44，两行新增，建立普通文件 hello.c。" />
<samp>[master (root-commit) bccfe44] <strong>I did some cool stuffs</strong><br />1 file changed, 2 insertions(+)<br />create mode 100644 hello.c</samp>
</figure>

终端明确报告，这是一个根提交，一个文件增加了两行。命令成功了。去看别人的项目，有时一条提交很大，有时只修了很小的一处。为什么这里要 `add`，什么时候应该 `commit`，说明怎么写得像样？刚接触一个工具，光靠会跑几条命令，离能作这些判断还有距离。

38:48 左右投影已经短暂翻到“获取下一级知识”，随即又回到终端。他把问题扔给 Pi：刚才我做了一次 Git 提交，这符合好的工程实践吗？借助语音输入，问这一句花不了多少时间。Pi 查了日志，还打开这次提交里 `hello.c` 的实际改动，再列出一张表。

<figure class="demo" id="d06" data-time="39:38" title="Pi 逐项评第一条提交">
<img src="assets/screen/d06.webp" width="354" height="321" alt="表格比较提交信息、格式、粒度和代码内容，认为标题看不出改了什么。" />
<samp>这个 commit 不太符合 best practice。主要问题在<strong>提交信息</strong>（其次代码本身也有问题）。<br />〔节略〕<br />说明「做了什么 + 为什么」，让未来的你和协作者能看懂</samp>
</figure>

第一条批评就中了他的圈套：这句话完全看不出干了什么。模型还谈到统一前缀、改动粒度，以及函数里没有 `include`、没有显式 `return`。**这些是模型的意见，并不是编译器的诊断。** 这个空函数体没有用到库声明；对 C99 及以后的宿主环境，返回 `int` 的 `main` 走到末尾相当于返回 0。稍后真正编译出错的是另一次编辑。

### 39:40–41:14　快照画在圆圈里，说明该写在哪里？

Git 保存的是一个个版本。老师站起来在黑板上画两个圆，左边 V₁，右边 V₂。注意他把 `msg` 写在什么位置。

<figure class="demo" id="d07" data-time="40:31" title="板书：版本之间的那支箭头">
<img src="assets/screen/d07.webp" width="208" height="103" alt="两个圆分别标着 V1、V2，箭头旁写改，箭头下标了 msg。" />
<samp>V₁ → V₂<br />改 · <strong>msg</strong></samp>
</figure>

从 V₁ 走到 V₂，中间作了一次修改。提交说明要让读者看懂**这一步做了什么**。一路读下去，修过什么错误，增加过什么需求，中途为什么有一次重构，就组成了项目如何长成今天这样的一段历史。板书是在画开发推进的方向，不是在规定 Git 内部父指针的方向。

反过来，如果有一万次提交，每一条都是“我做了件很酷的事”，会变成什么样？那一万条说明几乎没有信息，还不如根本不用给它留这个字段，直接数 V1、V2 就好了。

临近一个版本收尾时，可能要留一句说明，表示现在决定冻结这个版本。可要是刚才最后一个 bug 已经修掉，两边文件完全相同，还能再做一次提交吗？

### 41:14–43:15　没有改文件，能有一个新提交吗？

他说理论上应该可以，于是当场试。普通提交没有成功；给它一条说明再试，结果一样。

<figure class="demo" id="d08" data-time="41:34" title="只换提交说明，Git 仍然拒绝">
<img src="assets/screen/d08.webp" width="360" height="83" alt="先执行普通提交，再带一条 Hi? 说明提交，两次都是没有可提交的变化。" />
<samp>git commit<br />〔节略〕<br />nothing to commit, working tree clean<br />git commit -m &apos;Hi?&apos;<br />〔节略〕<br /><strong>nothing to commit, working tree clean</strong></samp>
</figure>

这两次只说明**默认行为**不接受这份没有新差异的候选。老师重新打开 Pi，要求在不改变内容的情况下做一个提交。Pi 先看状态和历史，换了一个选项，再把结果列出来。

<figure class="demo" id="d09" data-time="41:54" title="新提交不一定意味着一份新内容">
<img src="assets/screen/d09.webp" width="353" height="140" alt="Pi 用允许空提交的选项，列表中两条记录分别是 Empty commit 和第一次的说明。" />
<samp>git commit <strong>--allow-empty</strong> -m &quot;Empty commit&quot;<br />〔节略〕<br />a227ea4 Empty commit<br />bccfe44 I did some cool stuffs</samp>
</figure>

这回多了 `a227ea4`，下面仍是第一次的 `bccfe44`。他又退回普通终端看日志。文件的内容一样，历史上的记录却是两条。找到入口并不意味着应该大量使用。Pi 举了触发 CI 或留档的用途，老师回到黑板上讲另一种选择。

<figure class="demo" id="d10" data-time="43:07" title="给版本贴标签，给变化写理由">
<img src="assets/screen/d10.webp" width="244" height="120" alt="黑板上 V2 下方的标签指向一个状态，箭头旁的标注描述走向下一状态的动作。" />
<samp><strong>tag</strong>, v0.1<br />〔板书局部〕</samp>
</figure>

假设走到 V₂ 的修改是最后一个 bug fix，这个状态已经可以发布。直接在这里挂一个 `v0.1` 的标签，就能指明是哪一版。也可以在某些有需要的流程里，特意再多留一次没有内容变化的记录，把“修了最后一个错误”和“现在决定冻结 0.1”两个动作分开。偶尔有理由这样做，不是以后每个节点都要再添一个空提交。

### 43:15–45:00　背完命令以后，怎样再往下学一层？

会用 `add`、`push`、`pull`，好像已经能开工了。他说，水面下还有一大块，是别人以前吃过亏才积累下来的做法。

<section class="lecture-slide" id="p16" aria-labelledby="p16-title" tabindex="-1">
<header><span>PPT 16</span><h4 id="p16-title">获取下一级知识</h4><time class="recording">43:30</time></header>
<div class="slide-copy">
<h5>学会追问，学习才进入正轨</h5>
<p>绝大部分人都倒在了“获取下一级知识”的路上。</p>
<ul>
<li><span class="aigc">“能运行”以后：为什么别人还要写 <code>.gitignore</code>？</span></li>
<li><span class="aigc">“文件都在”以后：为什么换一台电脑就编译不了？</span></li>
</ul>
<h5>Best Practice 从哪里来？</h5>
<p>软件和系统都有<strong>约定俗成</strong>的 best practice，而每一个都是血的教训，或者对旧设计忍无可忍的产物。</p>
<ul>
<li><span class="aigc">把源码和编译产物一起提交：源码改了，产物忘了更新——同一件事有了两份互相矛盾的状态。</span></li>
<li><span class="aigc">把自己的绝对路径写进配置：在我电脑上能跑，到了同学那里就失效。</span></li>
</ul>
<p><span class="aigc"><strong>“目录里有什么”和“项目需要共同保存什么”，是两个问题。</strong></span></p>
</div>
<details><summary>附录 · 讲义原文｜哪怕只有 hello.c，也需要工程判断</summary>
<p>教程把几个命令教完，似乎就可以开工了。但软件和系统里还有大量约定俗成的 best practices，也就是在实践中积累的良好做法。它们经常来自一次次踩坑，或者开发者对旧设计忍无可忍后的改进。</p>
<p>例如，目录里同时有 <code>hello.c</code> 和编译得到的 <code>hello</code>，要不要一起提交？如果两者都保存，下一次只改了源码却忘记重新编译，仓库就会出现两份不一致的状态。别人到底该相信哪份？如果只保存源码，也还要说明怎样构建，让其他人有条件重建结果。“我的目录里有什么”和“项目需要共同保存什么”，是两个问题。</p>
</details>
</section>

不妨倒过来，拿已经见过的现象去问：“为什么提交说明要这样写？这么做究竟有什么好处？”老师承认，很多道理自己知道，而且平时会照着做；真让他用两个小时慢慢想，也许能写出很好的解释。可现在一边上课一边照顾现场，大脑里留给临时思考的容量就有限，随口给的解释未必最好。

这时可以找擅长解释的模型讨论，让它帮你把平常只凭直觉遵守的约定讲明白。开场那张图里“不属于自己的力量”，在这里又被他借用了一回。下面干脆主动做一件不合适的事，看模型能不能发现。

### 45:00–48:25　源码已经交了，再把编译出来的程序也交上去

代码应该是能编译的吧？他把刚才的 `hello.c` 编译成 `hello`，运行了一次。程序没打印什么，倒是目录里多出了一个文件。再看状态，`hello` 出现在未跟踪项目里。

教程中有一个特别省事的写法。改了三五个文件，不想一个一个列 `a.c`、`b.c`、`c.c`，就在当前目录用 `git add .`。他这么做了，再查状态，刚才的可执行文件就成了待提交的新文件。接着用 `slop` 作说明，提交成功。

<figure class="demo" id="d11" data-time="45:36" title="可执行文件和源码进了不同的提交">
<img src="assets/screen/d11.webp" width="363" height="356" alt="编译 hello.c 后多出 hello，起初是未跟踪文件，整目录暂存后以 slop 为说明提交了它。" />
<samp>gcc hello.c -o hello<br />〔节略〕<br />Untracked files: 〔节略〕 hello<br />git add .<br />〔节略〕<br />[master 04f4f85] slop<br /><strong>create mode 100755 hello</strong></samp>
</figure>

Git 没有阻止。它也没有说“你提交了零行，所以什么都没发生”。新增的是二进制文件，终端最后一行清楚地记下了可执行文件的模式和名字。

老师再开 Pi，问这些提交有什么不合适。模型看了前面的历史，声称按严重程度排序。第一项是说明没有信息量：`slop` 没说改了什么，`Empty commit` 只复述这是空提交，最早那一句甚至被它叫作“主观废话”。它建议用简短动词说清改动，比如修复长度检查里差一位的问题，还提出可以考虑 Conventional Commits 一类前缀约定。

<figure class="demo" id="d12" data-time="46:43" title="模型建议忽略编译产物">
<img src="assets/screen/d12.webp" width="359" height="122" alt="Pi 将 hello.c 列作两行修改，把 hello 标成编译产物；蓝色选区建议忽略产物。" />
<samp>hello.c &nbsp; 2 行改动<br />〔节略〕<br /><strong>hello 是编译产物</strong>，根本不该进版本库 → 应加 .gitignore，用构建系统产出</samp>
</figure>

第二项说到提交内容了。过去打包交作业，V1 的压缩包里有一个编译好的程序，V2 里也有一个。照搬到共同开发的仓库，先不说越存越大，假定有一万个文件、一百个合作者，每个人的构建环境都可能不一样。有的产物带日期，有的带构建标识或本机信息。即使从同样的源代码出发，两个人生成的二进制也可能不同。

两边都把 `hello` 改了，你准备怎么把两个二进制文件合成一个？最好先把应该怎样构建说清楚，让它从一致的输入重新生成。要是生成的东西是一张图片，又该听谁的？老师用它提醒大家，实践里的类别并不总像刚才这个例子那么分明。

模型还批评了空提交，提到缺少问题单和上下文、分支名、签名等。要记得刚才那一次空提交就是特意做的试验；不能只看它把哪一项排在前面，就把每条建议一律当成规定。

### 48:25–50:11　让 Pi 整理历史，先问还有谁依赖它

既然挑出了这么多问题，老师干脆问它能不能修。发出去之后等了一会儿，好像没有动静。他先猜是不是断网了，看到后面又有输出，随即收回这个判断：这次是花的时间比较长。

<figure class="demo" id="d13" data-time="48:52" title="Pi 对旧历史的判断有一个明显的错">
<img src="assets/screen/d13.webp" width="357" height="119" alt="选中的回答把三次提交都叫作根提交，随后提出重写为两个提交。" />
<samp>仓库只有 <strong>3 个 root commit</strong>，没有 remote，工作区干净〔节略〕<br />新建 main 分支，重写为两个有意义、单一职责的提交</samp>
</figure>

Pi 提议丢掉空提交和提交编译产物的那段历史，从另一条起点重新组织，改成有明确分工的两次提交。老师特别留意到，它先考虑了有没有远端。他说明这个临时仓库没有和别处同步，没有别人在上面接着做，所以可以这样大改；若别人手里也有原来的历史，就麻烦了。

**看图校注：** 模型说“3 个 root commit”不对。已经看见的三次提交，是在同一条线上先后作出的，只有第一条没有父提交。即使没有配置远端，也不能仅凭这一点证明世界上没有其他副本。这里还能依据老师交代的现场背景。

<figure class="demo" id="d14" data-time="49:04" title="重写后，Pi 列出两条新记录">
<img src="assets/screen/d14.webp" width="356" height="77" alt="Pi 将忽略规则和程序骨架分开列为两条，分配了新的提交号。" />
<samp>196a2a9 <strong>chore: ignore compiled hello binary</strong><br />〔节略〕<br />9ce44b0 feat: add hello world program</samp>
</figure>

整理结果里，`9ce44b0` 放程序骨架，`196a2a9` 用 `.gitignore` 忽略编译产物。Pi 还报告当前分支换成了 `main`。老师自己再列目录、看 `git log`，磁盘上还有 `hello` 和 `hello.c`，新分支的日志里却是两条新说明。注意，**当前历史不再列出旧提交，不等于旧对象已经从磁盘消失**；下半场会在另外一个窗口里再次看见它们。

<figure class="demo" id="d15" data-time="49:42" title="回到终端，看那条看似完成的功能">
<img src="assets/screen/d15.webp" width="360" height="52" alt="git log 显示标题声称添加 hello world，正文明确说还不打印任何东西。" />
<samp>feat: add hello world program<br /><strong>Print nothing yet; scaffold a minimal main().</strong></samp>
</figure>

一眼能读的标题，下面另有正文。只读“添加 hello world 程序”，容易以为已经有输出，正文特意补了一句，现在还什么也不打印，只搭了个最小的 `main`。老师还提到，在提交说明里写上类似 `Fixes #3` 的关键词，GitHub 可以顺带关闭关联的问题。这里说的是平台功能；要等相应提交进入默认分支，不是本地敲完提交就会关闭远端问题。

这些细节，靠反复使用才会逐渐熟悉。和一个刚上手的人相比，有经验的人多出来的，常常就是碰见过这些情形，也知道该去哪里问。

## 提交之前，谁来拦下那一个字母？

### 50:11–52:28　只改了一个字，还用检查吗？

老师打趣，大家是生来就在用 Agent 的一代，手敲 `git status` 可能都算古代手艺了。就在说这句话前后，屏幕短暂切出又回来。他在终端把 `status` 敲成了 `statuds`，Git 提示最像的命令是 `status`。照着重试，`main` 是干净的。

<section class="lecture-slide" id="p17" aria-labelledby="p17-title" tabindex="-1">
<header><span>PPT 17</span><h4 id="p17-title">多问一句：为什么、该不该？</h4><time class="recording">50:14</time></header>
<div class="slide-copy">
<h5>哪怕只是放一个 hello.c</h5>
<p>缺少足够的知识，也会犯错误。这时候，对细节的“注意力”就非常重要了。</p>
<blockquote>
<p>AGENTS.md: 在做任何 git 操作之前，都逐个文件检查变化，并为我 (新手) 解释是否符合 best practice，为什么，以及相关的概念。</p>
</blockquote>
<h5>让解释长出下一次判断的能力</h5>
<ul>
<li><span class="aigc"><code>hello.c</code>：程序的源码，要保存。</span></li>
<li><span class="aigc"><code>hello</code>：如果是编译出来的可执行文件，通常不提交；保存源码和构建方法，让别人也能生成它。</span></li>
<li><span class="aigc">接着追问：这个文件是项目的输入，还是构建、运行留下的产物？别人拿到仓库，是否具备重建它的条件？</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样让 Agent 帮新手作判断？</summary>
<p>对刚开始做项目的同学，可以在自己的 <code>AGENTS.md</code> 中加入这样一条学习约定：</p>
<blockquote>
<p>在做任何 git 操作之前，都逐个文件检查变化，并为我（新手）解释是否符合 best practice，为什么，以及相关的概念。</p>
</blockquote>
<p>这条约定的价值在于让具体变化成为学习入口。面对一个文件，先判断它承担什么作用，再决定是否提交。老师反复提醒新生的几类问题，可以放在一起理解：</p>
</details>
</section>

记不住具体拼法，只要知道 Git 能干什么，也能指挥 Agent 按好习惯完成。可这就很难分辨，离开 Agent 以后自己还会不会。他说这点也许没那么重要，但若想利用这段时间学习，有一个办法。

他在项目里打开 `AGENTS.md`。以后不管叫模型做什么 Git 操作，先让它逐个文件看变化，把自己当新手，说明这样改好不好、为什么。现在故意给它留一个坏例子。

<figure class="demo" id="d16" data-time="51:04" title="把“请先教我”写进项目约定">
<img src="assets/screen/d16.webp" width="362" height="48" alt="编辑器里的 AGENTS.md 要求在 Git 操作之前逐文件说明是否合适以及理由。" />
<samp>在做任何 git 操作之前，都<strong>逐个文件检查变化</strong>，并为我（新手）解释是否符合 best practice，为什么，以及相关的概念。</samp>
</figure>

老师在原来那个空的 `main` 里单独添了一行 `a`。能编过吗？亲自试一次。

<figure class="demo" id="d17" data-time="51:19" title="有可执行文件，不代表新源码编得过">
<img src="assets/screen/d17.webp" width="364" height="190" alt="老师把一行孤立的 a 塞进 main。GCC 在第二行报未声明的标识符和缺少分号。" />
<samp>gcc hello.c -o hello<br />hello.c:2:3: <strong>error: ‘a’ undeclared</strong> 〔节略〕<br />hello.c:2:4: error: expected ‘;’ before ‘}’ token</samp>
</figure>

再开会话，只说“做一次 Git 提交”，没特意提醒这里有个错误。他说自己也不知道模型会怎么答。平时交作业，改一个字而已，想都不想就交了；这一次模型却先看了变化，真的又跑了一次编译。

<figure class="demo" id="d18" data-time="51:35" title="收到提交要求后，Pi 先重新编译">
<img src="assets/screen/d18.webp" width="357" height="293" alt="会话先给出编译命令和退出码 1，随后建议不要直接提交。" />
<samp>让我先验证这个改动能否编译通过：<br />〔节略〕<br /><strong>exit code: 1</strong><br />〔节略〕<br />当前不建议直接提交，其中 hello.c 的改动有问题。</samp>
</figure>

退出码是 1。Pi 不建议把 `hello.c` 按现在的样子交上去，解释了那个 `a` 和分号的问题，还单独评估了新建的 `AGENTS.md`。老师很欣赏这种解释，猜测除了眼前的要求，可能也有诸如使用中文、这是上课所以多讲一些之类的系统提示在起作用。他没有在此展示并核实整套系统提示。

**它真的修了吗？** 老师顺口说了一句，连修都帮你修好了。屏幕上的回复却还在给选择，下一条命令就能检验这句话。先记住：看到修复建议，和看到文件被改过，再编译通过，还差两步。

### 52:28–55:14　面试要写的二分查找，为什么会出现在这里？

Pi 的解释从“提交应当是一份完整、自洽的快照”说到一个后果：以后退到这一版，或者想用 `bisect` 查一个错误，只会得到一份编译失败的代码。老师说这个后果自己也知道，可临场一下子还没想起来。先演示另一个自己非常喜欢的功能。他在右边另开终端，调出了 `blame` 的用法，再把文件名给它。

<figure class="demo" id="d19" data-time="52:51" title="blame 区分旧行和没交的新行">
<img src="assets/screen/d19.webp" width="360" height="100" alt="右侧终端中第一行和结尾归到旧提交，中间的 a 对应八个零和 Not Committed Yet。" />
<samp>git blame hello.c<br />〔节略〕<br />00000000 (<strong>Not Committed Yet</strong> 〔节略〕 2) &nbsp; a</samp>
</figure>

函数的开头和结尾都能追到 `9ce44b0`。中间那行是八个零，写着“还没有提交”。**那个 `a` 此刻依然在。** 这正好也回答了上一个问题：现场既没有证据说它已经修好，也没有把这行坏代码做成新提交。

就算历史上从来没分过支，已经能做很多事。老师问，大家都知道二分查找吧，保研或找工作时也许还会被要求手写。想象把一次次提交排成一个很长的数组。今天发现一个 bug，未必是你今天的代码引进来的。有一个测试用例，或者任何能判定它有没有发生的检查，就可以往回查。

假定从某次修改开始一直有这个错误，之前都没有。能通过的记 0，不能通过的记 1。**一长串 0 接一长串 1，找第一个 1。** 中间挑一次测，就知道哪一半可以先排除。查到界线以后再看改动，用 `blame` 追某行的来历。要是中间某版连程序都构建不出来，用它根本回答不了那个测试问题。这里讲的是一个判定稳定、只有一次转折的例子，并没有在终端里实际跑完一轮二分。

他回头看模型的长回答。要求每个可交付的提交能够通过构建和测试，讲出来谁都觉得有道理。可要在每次碰到这种小修改时都想起来，得靠一次次实践强化。至于 `AGENTS.md`，项目共同的约定可以放进仓库；模型还让他确认用途。他决定这里先不提交了。

### 55:14–57:27　新同学交的仓库里，为什么会有他电脑上的东西？

老师讲起以前带新同学做研究的经历。刚进组，第一周任务往往很小：开个仓库，搭个架子，让一两件东西跑起来。过几天一打开仓库，导师的血压开始往上走。

<section class="lecture-slide" id="p18" aria-labelledby="p18-title" tabindex="-1">
<header><span>PPT 18</span><h4 id="p18-title">进组以后的高血压时刻</h4><time class="recording">55:20</time></header>
<div class="slide-copy">
<h5>我和许多研究生新生都说过</h5>
<ul>
<li>生成的文件不提交 (<code>dist/</code>、log、……)</li>
<li>个人的配置不提交 (<code>.vscode</code> 中的个人设置等)</li>
<li><span class="aigc">判断的是用途：团队共享、可移植的配置可以提交，不能只看目录名。</span></li>
<li>密钥不能提交 (审稿的时候见过好多)</li>
<li>临时文件不提交 (<code>.DS_Store</code>、……)</li>
<li>规则是活的：package lock, generated header, ...</li>
</ul>
<h5>忽略不等于遗忘</h5>
<ul>
<li><span class="aigc"><a href="https://git-scm.com/docs/gitignore"><code>.gitignore</code></a> 不会让已经被跟踪的文件自动退出版本管理。</span></li>
<li><span class="aigc">密钥一旦泄露，删掉当前文件也不能收回别人拿到的副本；应先撤销或轮换凭据，再处理历史。<a href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository">GitHub 指南</a></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜应该共享哪些文件，误提交以后怎么办？</summary>
<ul>
<li>构建产物和运行日志通常不提交，例如 <code>dist/</code>、编译得到的程序和调试日志；应让源码、依赖和构建方法能够重建所需结果。</li>
<li>个人配置通常不提交，尤其是包含自己机器上的绝对路径、私人偏好的设置；团队共享、可移植的编辑器配置则可以有意保留。</li>
<li>密钥不能提交。源码需要共享，并不意味着访问服务的凭据也应一起共享。</li>
<li><code>.DS_Store</code> 等临时文件不提交，它们既不表达项目意图，也不参与项目构建。</li>
</ul>
<p>这些不是按文件名机械执行的禁令。依赖锁文件虽然由工具生成，却常常用于固定依赖版本；有些项目也有意保存生成的头文件或静态发布产物。需要解释的是，这个文件为何构成共同维护的项目状态，以及怎样保证它与其他文件一致。</p>
<p><code>.gitignore</code> 可以把这些约定落实为忽略规则，但它不会让已经被跟踪的文件自动退出版本管理，更不会抹掉历史。<a href="https://git-scm.com/docs/gitignore">gitignore 文档</a> 这也解释了为什么误提交密钥后，仅仅删除当前文件不够：旧提交可能仍保留它，别人也可能已经取得副本。版本管理帮助我们记住过去；不该公开的东西一旦进入过去，就不能假装它从未发生。</p>
</details>
</section>

有人把整个 `dist` 和运行日志都交上来，有人交了自己的 VS Code 配置，里面还写着本机 C 盘下某条固定路径。拿到另一台机器上，谁有这条路径？更严重的是，他说自己审稿时还见过看起来仍有效的服务凭据。这里是提醒保密风险，没有展示或验证任何凭据。

再举一个让人很容易中招的例子。macOS 上用 Finder 打开目录，可能留下记录文件夹显示方式的 `.DS_Store`。普通列目录默认不显示点开头的名字；把隐藏项列出来，他那套终端还给它配了一个小苹果标记。要是没看见，顺手用刚才那种省事的整目录暂存方法呢？

<figure class="demo" id="d20" data-time="57:18" title="普通列表没看见，整目录暂存却带进来了">
<img src="assets/screen/d20.webp" width="363" height="167" alt="git add . 后，待提交列表有 .DS_Store、AGENTS.md 和改过的 hello.c。" />
<samp>git add .<br />git status<br />〔节略〕<br />new file: <strong>.DS_Store</strong><br />new file: AGENTS.md<br />modified: hello.c</samp>
</figure>

这一屏把三个不同问题留到了一起：`.DS_Store` 是临时文件；`AGENTS.md` 是否应该分享，要看它是什么约定；`hello.c` 确实是源码，可眼下还编不过。编译出来的 `hello` 倒没再挤进来。**这时是待提交，不是已经提交。** 后面换到可视化工具，还能看到同一批暂存内容。

### 57:27–59:34　“生成的都不交”，能不能做成一条铁律？

Git 没有理由见到点开头的名字就略过。`.github` 里可能放了整个团队都要用的工作流；刚才那个记录目录显示偏好的文件却会经常变，对别人也没用。两者在普通列表里都容易看不见。

那就禁止提交自动生成的文件？还有 `package-lock.json`。又比如用另一套很大的工具链生成一个头文件。如果把这个头文件也放进项目，其他人哪怕没有那套工具链、不再下载许多额外依赖，也能编译。**在一个环节它是产物，到下一个环节又是输入。** 这里没有一条只看文件名就不会出错的规则。

他自己做软件工程研究，过去一种很典型的工作就是检查仓库合不合规范。给 `.DS_Store` 写一条规则，再为另一类问题补一条，攒成一个工具，提交前给警告。他用很夸张的口气说，这类活现在被大模型抢走了。它会耐心逐项检查，还会在回答里加个表情，免得你太沮丧。

要是把学生叫到办公室说，导师首先已经有点着急了，接着还要尽量和气地说“这个项目不太符合工程实践”。就算导师只是平静地教一个知识，学生也难免觉得，老板在批评我，这件事大概本来就应该知道。能在见导师之前反复问，心理负担小多了。他又拿开头那个“本不属于自己的力量”的梗开了一回玩笑。

## 规则名要不要大写，提示声到底响没响？

### 59:34–1:01:38　等 Agent 做一件事的时候，先想另一件事

最近在一个标准比较严的项目里，老师希望连小地方都尽量做好。Git 在提交前可以挂一批检查。什么叫 hook？比如一个函数被调用，到它结束的时候，另外做一件事；Agent 也有类似的事件。

<section class="lecture-slide" id="p19" aria-labelledby="p19-title" tabindex="-1">
<header><span>PPT 19</span><h4 id="p19-title">大写还是小写？</h4><time class="recording">59:42</time></header>
<div class="slide-copy">
<h5>真实项目中的一个选择</h5>
<pre><code class="language-markdown">[TYPO-CHECK] Docs should be typo-free
v.s.
[typo-check] Docs should be typo-free
</code></pre>
<p>Check-rule 的名字应该是大写还是小写？</p>
<h5>直觉也值得追问</h5>
<p>我的直觉是“大写似乎更好，但不是极强”，但不太说得出原因。</p>
<p><span class="aigc">先想一想：方括号里的字符，是一句话的一部分，还是一个可以被引用的规则名字？</span></p>
</div>
<details><summary>附录 · 讲义原文｜大写还是小写，也值得追问</summary>
<p>真实项目里出现过一个很小的设计选择：</p>
<pre><code class="language-text">[TYPO-CHECK] Docs should be typo-free
[typo-check] Docs should be typo-free
</code></pre>
<p>这是同一条文档检查规则的两种写法。老师的直觉是“大写似乎更好，但不是极强”，一时又说不清原因。这样的犹豫很有价值：它提示我们，直觉背后可能有可以讨论的设计理由。</p>
</details>
</section>

他临时转到终端，提出一个跟提交无关、却能把“钩子”讲清楚的要求：一轮任务做完，需要我输入时，能不能提醒一下？

<figure class="demo" id="d21" data-time="1:00:37" title="等模型时，临时加一项提醒">
<img src="assets/screen/d21.webp" width="357" height="66" alt="Pi 输入框里要求配置一个全局钩子，等需要用户输入时提醒。" />
<samp>配置一个全局的 hook，在 <strong>agent 需要输入</strong>的时候 Ding 一声提醒</samp>
</figure>

让 Pi 在那边处理。他说 Claude Code、Codex、Pi 一类工具都有办法在某个时点接一个动作。回到刚才那个项目，提交前可能有几十条检查规则，要给每一条起个名字。只看“文档里不应该有错别字”，`[TYPO-CHECK]` 和 `[typo-check]` 都能表达这件事。检查本身没毛病，究竟选上面那个，还是下面那个？

他有点偏向大写，但要非常具体地解释为什么，又很难。这一类两难在学习、生活里到处都有。每次都多问一句，积累的东西就多了。投影在 1:01:38 这一秒已经短暂闪过答案，又翻了回去。先去看另一边做完了没有。

### 1:01:38–1:02:34　处理函数跑完了，听众就一定能听见吗？

屏幕上先是 Pi 查阅扩展接口、试提示音，随后出现一小段注册事件和运行处理函数的测试结果。

<figure class="demo" id="d22" data-time="1:01:48" title="先测回调，不是现场验收">
<img src="assets/screen/d22.webp" width="355" height="65" alt="测试输出注册了 agent_settled 事件，并报告处理函数运行完毕。" />
<samp>registered events: [ &apos;agent_settled&apos; ]<br /><strong>handler ran OK</strong></samp>
</figure>

Pi 宣布配好了。这里测试回调用的是模拟的接口环境，输出 `handler ran OK`，至多说明那次调用走完了。扩展还得在当前会话里载入。老师照提示重载，再输入一句 `Hi`。

<figure class="demo" id="d23" data-time="1:02:04" title="重新载入以后，向 Pi 发一句 Hi">
<img src="assets/screen/d23.webp" width="358" height="254" alt="会话显示重新载入扩展。模型说如果已经重载，这时应该能听到提示声。" />
<samp>Reloaded keybindings, extensions, skills, prompts, themes, and context files<br />Hi<br />〔节略〕<br />如果你刚在 pi 里执行了 /reload，那么现在你<strong>应该</strong>已经听到过一声「叮」了</samp>
</figure>

会话回答说，按说现在已经听到一声了。老师先问有没有，开始觉得没有，接着又说好像听见很轻的一声。画面短暂切换。他再发一次 `Hi`，等它答完，还是觉得没听到。模型这回列出了没有声音时可以检查的地方。他认为需求至少被理解了，要继续还可以让它修，不过这一次就到这里。

**原片可核到哪一步？** 屏幕给出的目标频率是 1046.5 Hz。对原片音轨作静态频谱检查，试音时、两次 `Hi` 回复结束附近，都有一小段约 1046 Hz 的窄峰，后两次约在 1:02:05 和 1:02:16。这支持录音中有相应信号，不能据此断定教室里的听众都听清了，也不能把老师最后的犹疑改成“现场验收成功”。

### 1:02:34–1:03:08　大写的是固定名字，还是一句普通英文？

回到刚才没讲完的问题。老师让 GPT 试着解释自己的直觉。为什么全大写似乎稍好一点，却又谈不上非它不可？

<section class="lecture-slide" id="p20" aria-labelledby="p20-title" tabindex="-1">
<header><span>PPT 20</span><h4 id="p20-title">这里，我会选 TYPO-CHECK</h4><time class="recording">1:02:51</time></header>
<div class="slide-copy">
<p class="class-note"><strong>这一页的解释来自模型。</strong>标题中的“我”不能当成老师的逐条背书。</p>
<h5>用字形提示不同的角色</h5>
<ul>
<li><span class="aigc"><code>[TYPO-CHECK]</code> 是固定的规则标识；<code>Docs should be typo-free</code> 是解释规则的自然语言。大写让两者在视觉上更容易分开。</span></li>
<li><span class="aigc">讨论“违反了 <code>TYPO-CHECK</code>”时，这个短名字也更像一个明确的引用。这是此处的设计判断，并非“大写总是更可读”。</span></li>
</ul>
<h5>约定赋予字形含义</h5>
<ul>
<li><span class="aigc">一个类比：<a href="https://www.rfc-editor.org/rfc/rfc8174.html">RFC 8174</a> 明确，<code>MUST</code> 等关键词仅在大写时承载约定的特殊含义，避免与普通行文混淆。</span></li>
<li><span class="aigc">它没有规定 check-rule 必须大写。项目若已有小写规则体系，或工具要求小写，应优先保持一致。</span></li>
</ul>
<p><span class="aigc">所以“大写似乎更好，但不是极强”：这里有让规则标识更醒目的理由，也有比这点偏好更重要的上下文。</span></p>
</div>
<details><summary>附录 · 讲义原文｜什么时候反而该选小写？</summary>
<p>这里，方括号里的名字是固定的规则标识，后面则是解释规则的自然语言。大写让两者更容易在视觉上区分；讨论“违反了 <code>TYPO-CHECK</code>”时，它也更像一个明确的引用。这样，读者可以迅速区分“我们正在引用哪条规则”和“这条规则说了什么”。</p>
<p>不过，如果整个项目已经使用小写标识，或处理规则的工具要求小写，保持一致可能比局部的醒目更重要。我们得到的不是“大写永远优于小写”，而是理解了这个选择涉及的角色区分、可引用性和一致性。对一个微小细节多问一句为什么，也是在训练设计能力。</p>
</details>
</section>

模型找到的分界是，前面是个可以反复指认的固定名字，后面才是说给人听的自然语言。老师觉得有意思的是，它还拿 RFC 里的关键词作类比，像是在分析他为什么会这样想。这里的 RFC 不是给 Git 检查规则起名的硬规定。

如果学 Git 时连这样的细节也肯多问几回，他觉得学到的会比几条命令多得多。投影短暂回到文字提纲，接下去要亲手看看，Git 存下来的东西究竟长什么样。

## 黑板上的树，能不能在磁盘上找到？

### 1:03:08–1:06:20　改了 b.txt，那个巨大的子目录也得复制一份吗？

有了 `AGENTS.md`，有人随时解释，下面就可以追问一点内部原理了。老师说自己在操作系统课上讲过一次 Git，这里只起个头：把它看成一种**持久化的数据结构**。要让过去的版本继续可以访问，保留下来的究竟是什么？

<section class="lecture-slide" id="p21" aria-labelledby="p21-title" tabindex="-1">
<header><span>PPT 21</span><h4 id="p21-title">告别古法学习</h4><time class="recording">1:03:30</time></header>
<div class="slide-copy">
<h5>计算机科学定律：你想要的就一定有人做</h5>
<ul>
<li>把关键细节以直观的方式呈现出来</li>
<li>人类的视觉系统是非常高效的<ul>
<li>软件可视化已经几十年进展缓慢，然后，忽然所有问题都解决了</li>
</ul>
</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜让工具把真实细节展开</summary>
<p>课堂有一句半开玩笑的“计算机科学定律”：你想要的，就一定有人做。遇到难以理解的概念，可以先寻找有没有工具把它直观地展示出来。现在还多了一种可能：把自己的学习需要写清楚，让 Agent 制作一个工具。</p>
</details>
</section>

想想刚才说的快照。要留下一个项目的状态，得记住一棵目录树。他在黑板下半部画一个根，再在下面添上 `a.txt`、子目录 `hi` 和 `d`。`hi` 里面有 `b.txt`。至于 `d`，实在太大，一个三角形代替，里面多得画不下的文件就不管了。这是 V₁。

<figure class="demo" id="d24" data-time="1:04:42" title="第一棵树：别一改就复制大目录">
<img src="assets/screen/d24.webp" width="183" height="140" alt="板书画出 V1 的根目录、文件和下方包含大批文件的子树。" />
<samp>V₁<br />〔下方三角形指代整个子目录〕</samp>
</figure>

要做 V₂，只改了 `b.txt`。当然得记下它的新内容。想用最小的代价留下整棵新树，除此以外还得重建什么？

老师在右边另画一个根。能不能让它指回左边那个 `hi`？不行！沿着它找下来就还是老的 `b.txt`。所以要有一个新的 `hi` 指到新的内容，新的根再指到这个 `hi`。**从变化处到根，这一路都得跟着变。** 可根下的 `a.txt` 呢？指回去就行。那个大得画不下的 `d` 呢？也只要指回去。

两条跨过去的线画得不太漂亮，老师说，要紧的是它们替我们省掉了什么。就算项目里有上百万个文件，通常也不会分上一千层目录，每一层可以再分很多类，没几层就能把东西组织起来。这时只增添一条路径上的少量新东西，就得到了一个看起来完整的新版本。这里说的是对象怎样共享，没说每个被重写的目录无论多宽，代价都相同。

### 1:06:20–1:08:12　记住内容、名字和来历，得有几种东西？

说有指针，总得指到一点什么。在终端里展开 `.git`，看里面的 `objects`。一串短目录名下还有一串很长的文件名。刚才日志里的提交号，能不能在这些名字里认出来？

<figure class="demo" id="d25" data-time="1:06:57" title="文件系统中的对象不是画出来的圆">
<img src="assets/screen/d25.webp" width="358" height="324" alt="终端展开 .git/objects，短目录名与下面的长文件名分两段显示，19 所在行被选中。" />
<samp>objects<br />〔节略〕<br /><strong>19</strong> / 6a2a9〔节略〕<br />〔节略〕<br />9c / e44b0〔节略〕</samp>
</figure>

开头两位作目录名，再接上下面的文件名。比如 `19` 加 `6a2a9…`，就看见了刚才 `main` 上那次提交的开头 `196a2a9`。他把磁盘上这些普通文件和黑板上的节点联系起来。

<figure class="demo" id="d26" data-time="1:07:15" title="第二棵树：新根继续指向没变的子树">
<img src="assets/screen/d26.webp" width="345" height="140" alt="V1、V2 共享中间的对象。新版本右边分层标出 commit、tree 和 blob。" />
<samp>V₂ — <strong>commit</strong><br />〔根目录〕tree<br />〔文件内容〕blob</samp>
</figure>

老师在右边补上三层名字。`commit` 是一次提交；它指向的根目录是 `tree`，树下可以再有树；走到文件的内容，`blob` 就是一串字节。这是今天用到的三类对象。现在可以不断给这个结构添新版本。即使只从大学里学过的数据结构出发，一步步也有机会想到这样的设计。

可是，纸上讲完总有点不踏实。Git 真的是这样实现的吗？还有一个很自然的追问，既然能在 V₁ 上长出 V₂，同样也可以从 V₁ 再长出另一棵树。他在黑板上又画出一个小岔。两个世界分开之后，再合到一起的那一刻，里面会发生什么？

他笑称有条“计算机科学定律”：你想要的东西，一定有人做。于是转身开浏览器。

### 1:08:12–1:09:40　一个能画出提交的教程，为什么不支持 add？

先看他过去上课也用过的工具。投影片刚才闪过两次的提示词，是他今天想和这件老作品作对照的另一种办法。

<section class="lecture-slide" id="p22" aria-labelledby="p22-title" tabindex="-1">
<header><span>PPT 22</span><h4 id="p22-title">把真实的 Git Repo 展开给你看</h4><time class="recording">1:08:15</time></header>
<div class="slide-copy">
<p class="class-note"><strong>这是给模型的任务要求。</strong>与后文的实物对照，不能把要求直接当成已经验收的能力。</p>
<blockquote>
<p>实现 gitv 命令行工具 (nodejs)，把一个<strong>真实</strong>的 git repo (你可以使用 git 命令) 路径里的主要概念彻底、完整地可视化。展示任何对象之前，都从文件系统里的真实文件、原始 bytes 出发，展示一步步如何解析，解析成了什么。通过空间合理的方式排布各类对象，并支持拖动；明快、极简的风格，不要多余的 tooltip text 等，在能够 self-explain 的时候绝不出现文字。大小文件的可视化都要有不错的视觉效果，对于有具体内容的文件，有适当的大小和视觉风格显示内容、diff 等。启动一个 http server，持续监听目录中 git 的变化，并且在发生变化后，用 css 动画效果展示 repo 发生的变化。浅色背景适合课堂展示。</p>
</blockquote>
<h5>直接生成，现场对比</h5>
<ul>
<li>GPT-6 直出 v.s. <a href="https://learngitbranching.js.org/">https://learngitbranching.js.org/</a>; 国模直出 v.s. <a href="https://code.cs61a.org/">https://code.cs61a.org/</a></li>
</ul>
<h5>从看懂到学懂</h5>
<ul>
<li><span class="aigc">算法可视化研究的启发：学习者怎样使用可视化，比可视化展示了什么更影响学习效果。Hundhausen 等，2002</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜怎样用真实仓库检验可视化工具？</summary>
<p>这次的例子是 <code>gitv</code>。目标是一个用 Node.js 实现的命令行工具，接收真实 Git 仓库的路径，启动 HTTP 服务，在浏览器中展示仓库的主要概念。这里特意强调“真实”：展示对象前，要能从文件系统里的文件和原始字节出发，解释怎样解析成对象，再展示对象之间的关系。</p>
<p>一个 blob 保存文件内容，tree 把文件名与对象组织成目录结构，commit 关联根目录树和父提交。可视化要帮助学生把这些名字和磁盘中的数据联系起来。内容应能展开阅读，修改应能比较，大小文件都要合理显示。仓库发生变化时，页面持续监听，并用动画显示对象和引用如何变化。明快的浅色背景、可拖动的布局、尽量能自行说明含义的视觉关系，都是为了让课堂上的注意力落在变化本身。</p>
<p>于是，一个适合学习的实验就很自然了：先预测执行 add 后会发生什么，再观察；接着修改文件但不 add，看看哪些内容保持原样；提交以后，再找出新提交、目录树和分支引用。视觉工具降低了观察成本，预测与核对则让观察变成理解。</p>
<p>课堂把直接生成的工具与 <a href="https://learngitbranching.js.org/">Learn Git Branching</a> 等已有学习工具作比较，也拿生成的编程环境与 <a href="https://code.cs61a.org/">61A Code</a> 对照。这样的比较应该落在细节上：能否看清关键状态，交互是否顺畅，边界情况是否处理得当，能不能真的帮助使用者。一次课堂生成结果体现的是这次任务的表现，不能直接推成模型之间的普遍排名。</p>
</details>
</section>

等页面打开，出现的是 Learn Git Branching。老师称它为“古法编程”的杰作之一。左边可以输入命令，右边有一张会动的提交图。教程已经给了 C0、C1，初始的 `main` 在 C1。连 `git status` 都能模拟，显示一份叫 `cal/OskiCostume.stl` 的文件有待提交的修改。那么按刚才的习惯，加一下？

<figure class="demo" id="d27" data-time="1:09:11" title="教学模拟器拒绝 git add">
<img src="assets/screen/d27.webp" width="295" height="226" alt="Learn Git Branching 的控制台在能显示 status 的同时，明确提示没有暂存机制。" />
<samp>Ready to commit! (as always in this demo)<br />$ git add .<br /><strong>There is no concept of adding / staging files</strong>, so that option or command is invalid!</samp>
</figure>

没想到得到一条明确的拒绝：这个练习里没有暂存的概念，**它永远已经准备好了**。直接 `git commit`，图上果然多出一个 C2，`main` 也挪到了它旁边。老师又在图上来回选 C1、C2，左边陆续出现对应的 `checkout` 命令。

<figure class="demo" id="d28" data-time="1:09:35" title="检出 C1 后，main 没有退回去">
<img src="assets/screen/d28.webp" width="150" height="143" alt="教学图里 HEAD 的紫色箭头指向 C1，绿色 main 箭头仍指向 C2。" />
<samp><strong>HEAD → C1</strong><br />main → C2</samp>
</figure>

注意两个不同颜色的箭头。回到 C1 的时候，跟着去的是 `HEAD`，`main` 还在 C2。看分叉和指针的变化，这个简化模型很好用。可要是想知道前面那个暂存区究竟存了什么，问它就问不到了。

### 1:09:40–1:11:16　屏幕上这三个黄色框，能对上刚才的终端吗？

今天老师想把整个真实仓库也画出来。他给模型一段要求，生成了一个叫 `gitv` 的工具。他没有先挑一个漂亮样例，直接让它看刚才做了一堆试验的目录。

<figure class="demo" id="d29" data-time="1:10:01" title="gitv 从本机目录启动">
<img src="assets/screen/d29.webp" width="286" height="131" alt="命令行显示工具在查看 /tmp/hello，发现 14 个对象，正在监听。" />
<samp>gitv .<br />〔节略〕<br />/tmp/hello<br /><strong>14 objects</strong> · sha1 · watching</samp>
</figure>

这次命令行报出 `/tmp/hello`，数到 14 个对象，而且还在监听。窗口里既有过去的提交，又有一片没有提交的文件。把那一块放大，看看和 57:18 的状态能否对上。

<figure class="demo" id="d30" data-time="1:10:13" title="分清暂存的版本与下方的文件">
<img src="assets/screen/d30.webp" width="444" height="173" alt="gitv 的黄色 index 卡片分列 .DS_Store、AGENTS.md 和 hello.c，下面还有各自的工作区内容。" />
<samp>index &nbsp; .DS_Store<br />index &nbsp; AGENTS.md<br />index &nbsp; hello.c<br />〔下方右侧文件中还能看见〕<strong>a</strong></samp>
</figure>

上面是三份索引记录，下面才是工作区里相应的文件。`.DS_Store`、`AGENTS.md`、`hello.c` 都在，最右边小框里还是那个独占一行的 `a`。这一次可以把提交之前的状态也直接指给人看。

他承认即使模型有视觉能力，第一版排出来也有一些不太像样的地方。于是又切回刚才那张投影片，讲自己为什么这样写要求。允许工具调用 Git，但在展示一个对象之前，先找到文件系统里真实的文件。**从这些字节出发，一步步拆给我看，怎么就解释成了这棵树、这个文件？** 还得一直盯着仓库，目录一变，图里跟着动。这样才有办法分清楚，哪儿是自己理解错了，哪儿只是模拟器设计成那样。

### 1:11:16–1:13:00　一个 15 字节的小程序，怎么用了 31 字节？

老师把终端和浏览器并排放好。左边再看一次 `status`，三项变化还在。他说先把这一块清掉，把这个试验目录的工作区和暂存区恢复到当前提交的状态。右边相应的几个框也消失了。

<figure class="demo" id="d31" data-time="1:11:54" title="演示目录回到 main 的当前版本">
<img src="assets/screen/d31.webp" width="354" height="40" alt="终端回显 HEAD 的标识是 196a2a9，说明为忽略编译出的 hello。" />
<samp>HEAD is now at <strong>196a2a9</strong> chore: ignore compiled hello binary</samp>
</figure>

这里消失的是尚未提交的变化，**不是多做了一次“删除文件”的提交**。这种操作会丢掉未保存进历史的工作，课堂用的是可以丢弃的临时目录。

接着他拖动右侧画布，指了指 `main`，又回头找最早那句“做了点很酷的事”。要小心，画布同时画着刚才整理前后的对象，早先那条提交并不是新 `main` 日志里的祖先。两条历史都用到了这个没有实际功能的 `hello.c`。他把它叫作空的，点进去看，**空的是函数体，不是文件**。

<figure class="demo" id="d32" data-time="1:12:28" title="同一个 blob，为什么有三个长度？">
<img src="assets/screen/d32.webp" width="298" height="282" alt="右侧对象面板中能看到压缩数据、解压结果和以 blob 15 开始的对象头。" />
<samp>zlib · 解压<br />31 B → inflate → <strong>23 B</strong><br />〔节略〕<br />blob &nbsp; 0x20 &nbsp; <strong>15</strong> &nbsp; 00 &nbsp; body</samp>
</figure>

面板显示这个对象从本地 `objects` 下面读出来。先是一串压缩过的字节，解开以后，31 字节反而成了 23 字节。小东西也背着压缩格式的开销，未必省空间。再把解开的东西分段，前面是 `blob`、一个空格、十进制的 `15`、一个零字节。头占了 8 个字节，剩下的 15 个才是文件本身。

把屏幕上的两行按原来的换行算一遍：`int main() {` 是 12 个字节，加一次换行、一个右大括号和末尾换行，正好 15。`15 + 8 = 23`，而 31 是这个松散对象压缩后在磁盘上的大小。面板里的三种数没有矛盾。

又点开编译产物。这次解开后长得多，内容也不是一段 C 源码。

<figure class="demo" id="d33" data-time="1:12:55" title="可执行文件的开头从哪里算起？">
<img src="assets/screen/d33.webp" width="299" height="252" alt="上半部是解压后的字节，前面仍有 blob 头；紧跟分隔符的正文从 7f、E、L、F 开始。" />
<samp>2.3 KB → inflate → 15 KB<br />〔节略〕<br />blob &nbsp; 0x20 &nbsp; 15832 &nbsp; 00 &nbsp; body<br />〔正文开头〕<strong>7f 45 4c 46</strong></samp>
</figure>

选中的字节是 `7f 45 4c 46`，后三个正是 `ELF`。前面仍有同样格式的 `blob` 头，正文长度的数字在十六进制视图里换了行，是 `15832`。文本文件、可执行文件，到了这一层都可以是一串字节。

### 1:13:00–1:14:20　刚才读到的字节里，哪里写着 hello.c 这个名字？

再点开 `tree`。同样从磁盘上的内容开始，52 字节解开有 43 字节。找找看，能不能直接在里面读到文件名？他把 `100644` 和旁边的一段字节选给大家看。

<figure class="demo" id="d34" data-time="1:13:25" title="tree 中的名字指向内容对象">
<img src="assets/screen/d34.webp" width="292" height="199" alt="面板将一个树条目拆成模式、文件名和对象标识，文件名是 hello.c。" />
<samp>mode &nbsp; 20 &nbsp; name &nbsp; 00 &nbsp; 20 raw bytes<br />〔节略〕<br />100644 &nbsp; <strong>hello.c</strong> → b2f99762</samp>
</figure>

这一个条目里先写模式，空格之后是 `hello.c`，零字节之后是实际指向的对象标识。注意面板里两个 `20` 的意思不同：作为分隔符的是十六进制 `20`，就是空格；最后写的 `20 raw bytes` 是这个仓库中对象标识本身的长度。6 位模式、1 个空格、7 个文件名字节、1 个零字节、20 个标识字节，一共 35。再加上 `tree 35` 和终止零字节，正好对上解开的 43。

如果打开把编译产物也提交了的那一版，根目录下面应该有几个条目？

<figure class="demo" id="d35" data-time="1:13:46" title="把可执行文件交进去的那一版">
<img src="assets/screen/d35.webp" width="302" height="244" alt="同一目录的两个条目采用不同模式：hello 可以执行，hello.c 记录的是源码。" />
<samp>100755 &nbsp; <strong>hello</strong> 〔节略〕<br />100644 &nbsp; <strong>hello.c</strong> 〔节略〕</samp>
</figure>

两个。`100755` 的 `hello` 是可执行的，`100644` 的 `hello.c` 还是刚才那份源码。分别沿连线能到两个不同的内容对象。老师试着把框拖开一点，好让别人看清每条线指到哪里。他承认这个布局不完美，基本是第一次生成的效果，最多稍微改过要求，让模型去掉一点东西，眼前这些问题并没有逐一调过。

## 同一行发生冲突，到底有几份 hello.c？

### 1:14:20–1:16:18　分支名字后面真的是一个指针吗？

已经可以在真实目录里看对象。老师换了一个任务，打算让左边的 Agent 开两个分支，在同一个文件里制造两处互不相容的修改，右边只管观察。想了一下，还得把要求说清楚。

<figure class="demo" id="d36" data-time="1:14:46" title="只要求制造冲突条件，还没要求合并">
<img src="assets/screen/d36.webp" width="255" height="69" alt="输入框要求建 A、B，让两个方向对 hello.c 作相冲的编辑。" />
<samp>Creates <strong>A and B</strong>, make a conflict editing to hello.c</samp>
</figure>

Pi 开始工作，右边陆续长出新的框和连线。等两边同步过来，左边的命令输出已经把两份文件的第一行各列了一次。这里先停一下：**做了两种会冲突的修改，还没有执行合并。**

<figure class="demo" id="d37" data-time="1:15:13" title="两条分支，两种 main 的签名">
<img src="assets/screen/d37.webp" width="728" height="401" alt="同一个出发点分出两个提交。A 一侧是 void 参数，B 一侧有 argc 和 argv。" />
<samp>分支 A 把首行改成 int main(void) { 并提交 94d2b56<br />分支 B 把首行改成 <strong>int main(int argc, char **argv) {</strong> 并提交 27e7fd3</samp>
</figure>

共同出发点是 `196a2a9`。A 把第一行改成 `int main(void) {`，得到 `94d2b56`；B 把同一行改成带 `argc`、`argv` 的形式，得到 `27e7fd3`。当前在 B，原来的 `main` 还停在出发点。

在右边点一下名字 A，窗口里出现一个路径。

<figure class="demo" id="d38" data-time="1:15:28" title="分支名落到怎样的文件上">
<img src="assets/screen/d38.webp" width="299" height="286" alt="点开 A 后，右侧小窗显示 refs/heads/A 和它解码得到的提交对象标识。" />
<samp><strong>refs/heads/A</strong><br />〔节略〕<br />UTF-8 · 解析<br />94d2b56〔节略〕</samp>
</figure>

`refs/heads/A`，把这个小文件中的字节按文本读出来，就是以 `94d2b56` 开头的那串标识。老师说，这个例子里的分支就是一个指针，`HEAD` 还是指向指针的指针。顺着 A 走到相应的目录，找到它的 `hello.c`，是 `void`；B 那边则有两个参数。他觉得要是再和模型磨几轮，视觉效果也能做得好很多。

**校注：** 现场指着图从引用一路说到树，中间不要少画一层。这里 A 先指到一个**提交**，提交再指到根树；`HEAD` 此时通过 B 找到另一个提交。刚才看的是一个松散引用文件，不意味着所有仓库永远为每个分支各放一个独立文件。

### 1:16:18–1:17:32　状态里只有一条，索引里为什么有三条？

老师再提出第二个要求。这次真的尝试合并，但要把冲突状态留给大家看。想象两个人各自很熟悉项目，碰巧都重构了这段代码。现在站在 B 这边，要把 A 合进来。

<figure class="demo" id="d39" data-time="1:16:28" title="执行合并后，终端报告双方都修改了文件">
<img src="assets/screen/d39.webp" width="247" height="222" alt="老师要求停在冲突状态，工具执行合并，git status 输出 both modified: hello.c。" />
<samp>Try to merge; show me the state of merge conflict<br />〔节略〕<br /><strong>both modified: &nbsp; hello.c</strong></samp>
</figure>

Git 报告文件内容冲突，自动合并没能完成。`status` 里的 `both modified` 说明两边都改过，却没告诉你哪种函数签名才是产品要的。左边文字列出了 A、B，右边的变化则不在已经提交的那一排，而在未提交区域。

<figure class="demo" id="d40" data-time="1:17:16" title="一个路径为什么出现三份索引记录？">
<img src="assets/screen/d40.webp" width="152" height="267" alt="gitv 将同一路径的索引项标为 base、ours、theirs，下面是标着 UU 的工作区文件。" />
<samp>index · base &nbsp; hello.c<br />index · ours &nbsp; hello.c<br />index · theirs &nbsp; hello.c<br />〔工作区〕hello.c &nbsp; <strong>UU</strong></samp>
</figure>

原来索引里一个叫 `hello.c` 的地方，现在一口气列了三次。`base` 是两边原来的共同版本；`ours` 是这一次合并所在的 B；`theirs` 是正在合进来的 A。对应索引的第 1、2、3 阶段。**是一个路径有三份索引记录，不是目录里突然多了三个同名文件。**

那么编辑器里真正打开的那一个是什么样？点开下方带 `UU` 的工作区文件，这正是面试时问的那个问题。

<figure class="demo" id="d41" data-time="1:17:31" title="直接打开 hello.c，而不只读模型的解释">
<img src="assets/screen/d41.webp" width="298" height="200" alt="文件内容面板中同一个 main 有两个候选声明，上方是 HEAD 的双参数版本，下方是 A 的 void 版本。" />
<samp>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD<br />int main(int argc, char **argv) {<br /><strong>=======</strong><br />int main(void) {<br />&gt;&gt;&gt;&gt;&gt;&gt;&gt; A<br />}</samp>
</figure>

上半段在 `<<<<<<< HEAD` 下面，是 B 的双参数写法。等号之下是 `void`，最后标着 A。两边共用的那个右大括号在标记之外，没有被复制两次。到这里，平常容易混在一起的三处提示就分开了：状态告诉你**哪里**有冲突，索引保留**哪几份输入**，工作区把**需要人决定的两段**放到了一起。

### 1:17:32–1:18:10　选了 B 的内容，为什么不等于没合并？

这才有下一句很短的要求：解决它。左边出现写入文件的记录。Pi 留下的是带命令行参数那一份，去掉标记，暂存，再完成合并提交。

<figure class="demo" id="d42" data-time="1:17:36" title="写回选定版本，终端里已经干净">
<img src="assets/screen/d42.webp" width="251" height="260" alt="工具写入带命令行参数的版本，随后在 B 分支执行暂存和提交，状态显示工作区干净。" />
<samp>write /tmp/hello/hello.c<br />int main(int argc, char **argv) {<br />}<br />〔节略〕<br />On branch B<br /><strong>nothing to commit, working tree clean</strong></samp>
</figure>

这一帧很适合停一下。终端已经在 B 上报出工作区干净，右边的图一时还保留着冲突时的样子。稍后老师指给大家看，那几份临时记录不见了。要判断是不是真的合并过，最有说服力的东西是哪一个？他点开了新生成的提交对象。

<figure class="demo" id="d43" data-time="1:17:45" title="合并是否真的发生？数新对象的父提交">
<img src="assets/screen/d43.webp" width="296" height="66" alt="gitv 的提交对象面板中 tree 下方有两行 parent，分别以 B、A 的提交号开头。" />
<samp>tree &nbsp; e252f8〔节略〕<br /><strong>parent</strong> &nbsp; 27e7fd3〔节略〕<br /><strong>parent</strong> &nbsp; 94d2b56〔节略〕</samp>
</figure>

第一项给出一棵树，下面有**两行** `parent`，再往下还有作者信息。先是合并前 B 的 `27e7fd3`，再是 A 的 `94d2b56`。图上没有另外造一份内容不同的源码：选的就是 B 的版本。新提交 `da07bef` 仍然把两边走过的路都记下来了。回头查日志，B 已经移过去，A 还留在原地。

这就把上半堂黑板上的两个问题拆开了：这次选中哪个**状态**，和它从哪几次提交**发展而来**。这次看见了写入、干净状态和双亲关系，尚不能据此宣称两方对程序的要求都已验证通过。

## 把执行过程摊开，能不能让小学生也看懂？

### 1:18:10–1:20:30　一行 print，下面为什么还是空的？

老师关掉刚才的演示，回到那段给 `gitv` 的要求。他觉得在座同学现在有时间，很值得找一件自己好奇的东西，先让模型做一个能看的版本，再自己调、跟着学。哪怕布局还粗糙，几次试下来，已经知道从前觉得抽象的那些名词指的是什么了。

换个例子。上 SICP 的时候，用没用过 `code.cs61a.org`？他对是不是官方版本还带了个问号。网站打开，放大，是一个叫 61A Code 的在线开发环境。他写下一行 Python，点运行。

上面有了代码，下面也开出了输出窗口。等了一阵子，他猜也许要先把 Python 的运行时加载到本地，这里的网络不太快。界面上还有保存、分享、登录等入口，他说可以用这样的环境做作业。中间另开了一下页面，又切回来。

<figure class="demo" id="d44" data-time="1:19:26" title="61A Code 的第一行和输出区">
<img src="assets/screen/d44.webp" width="386" height="357" alt="上方编辑器中是 print 调用，下方输出页签已打开，这帧内看不到返回的 Hello。" />
<samp>print(&quot;Hello!&quot;)<br />〔下方〕<strong>untitled (Output)</strong></samp>
</figure>

直到这张画面，下方也没有可见的 `Hello!`。等待不等于运行报错，老师对加载速度的猜想也没有得到网络诊断的验证。这里看的是一个可以把写程序和运行放在一起的工具。

最近自己有个小项目，团队也得做一个类似的东西。他打开 Pico 的几个页面，指着一些一眼能看出是让 AI 一次生成的地方说，这未必够得上一个完整 IDE，不过效果已经不错了。他特意把两件事分开：很多页面没有逐个调，**但整个系统怎么组织，他自己把过关**。按他的介绍，同一个设计可以做网页应用，也能借 Electron 做成双击打开的桌面程序。这段展示的是网页。

### 1:20:30–1:22:12　第一节 Python，先给孩子一个很大的整数

他们要教小学三四年级的孩子写 Python。他问，第一节课上来，要是先教怎么配 PyCharm，会发生什么？怕是一下就把小朋友吓跑了。他宁肯做一个极简的页面，先让小朋友对 Python 留下一个印象：真好玩。

于是屏幕上出现了一串长得离谱的十进制数字。把整数变成字符串，大家好像都知道怎么做，可这里不是把数字原样打印出来。这个整数是先把用 Unicode 方块拼的图案编码进去得到的。现在从位数算出需要多少字节，按顺序还原成字节串，再解码。

<figure class="demo" id="d45" data-time="1:21:24" title="从一串十进制数字到十份问候">
<img src="assets/screen/d45.webp" width="727" height="384" alt="左边的大整数先按位长确定字节数，再转成字节并解码。右边是重复出现的点阵 Python。" />
<samp>n = (hello.bit_length() + 7) // 8<br />hello = hello.to_bytes(n, &quot;big&quot;).decode()<br /><strong>print(hello * 10)</strong></samp>
</figure>

左边的 `hello` 已经从整数换成了字符串。现在把它乘以 10，右边一下铺开了十份点阵字样。对初学者来说，一句很短的程序就有了可以马上看见的效果。

换到汉诺塔。他说自己还有调试器。递归调用之前，先提示接下来会怎么移动；把回放往后推，盘子就真的挪过去了。还可以换多一点的盘子，往前、往后拖。

<figure class="demo" id="d46" data-time="1:22:01" title="六个盘子和同一时刻的调用栈">
<img src="assets/screen/d46.webp" width="727" height="407" alt="汉诺塔界面中源码第七行高亮，右边有盘子、移动方向、局部变量和分层的递归轨迹。" />
<samp>hanoi(n - 1, aux, dst, src)<br />n = 2 &nbsp; src = &quot;C&quot; &nbsp; dst = &quot;B&quot; &nbsp; aux = &quot;A&quot;<br />〔回放速度〕<strong>16×</strong></samp>
</figure>

看这个停下来的瞬间。整个题目有六个盘，眼下这层调用的 `n` 却是 2。左边高亮的是接下来要做的递归调用，右边同时有柱子、盘子和这一层的参数，下面还能找到它嵌在哪一串调用里。过去老师可能得一边画、一边擦、一边解释栈，现在可以把最想讲的一步停给大家看。

### 1:22:12–1:24:40　先给一个世界，再给一个循环

更让他兴奋的问题是，三四年级的小朋友自己能编什么程序？给他们一个很小的接口，再给一个可以玩起来的世界。投影换成 Pico World，左边是一段不需要自己定义递归函数的程序，右边有一座台子，上面站着一枚火箭。

<figure class="demo" id="d47" data-time="1:22:31" title="Pico World 运行到结尾">
<img src="assets/screen/d47.webp" width="726" height="407" alt="程序最后一行投放火箭，右侧可见已经立在四层平台上的红白火箭，下方是执行时间轴。" />
<samp>drop(x, y, &quot;metal&quot;)<br />〔节略〕<br /><strong>drop(0, 0, &quot;rocket&quot;)</strong></samp>
</figure>

把时间轴往回拖。最后一句还没执行，火箭就不在了。先看前面三层循环，按 `z`、`x`、`y` 走，调用一次，世界里就有一块金属落下来。继续往前，可以看到平台建到哪一层了，也可以退回去看。

<figure class="demo" id="d48" data-time="1:23:08" title="把进度条移回循环内部">
<img src="assets/screen/d48.webp" width="726" height="407" alt="同一程序左边的循环行被点亮，右边只有台阶和落下的金属块，变量面板已经变了。" />
<samp>z = 3<br />x = 1<br /><strong>y = -1</strong></samp>
</figure>

程序停在这一步，旁边的变量明明白白写着 `z = 3`、`x = 1`、`y = -1`。再动一下进度，方块、源码高亮和变量都要跟着走。他说这一页的效果是特意调过的，第一版连坐标轴都和预期不符，被他批评了一回。后来不管连续播放还是左右拖动，运动看起来都平滑了。

老师问，还记不记得初学编程的快乐？写个二重循环，打出一个星号三角形，就很高兴。这里还是循环，只是现在可以在三维世界里堆、挖，像在一层层打印。刚学的几行 Python 就有了用处。

其他例子他没花这么多精力调。看看斐波那契递归，调用到哪里，树就展开到哪里。

<figure class="demo" id="d49" data-time="1:23:54" title="递归树还没算完的那个节点">
<img src="assets/screen/d49.webp" width="726" height="407" alt="斐波那契例子同时显示源码、树、变量和栈。树中一个 fib(1) 正被高亮。" />
<samp>Fibonacci Recursion<br />fib(4)〔节略〕<strong>fib(1)</strong></samp>
</figure>

又换到插入排序，把进度拉回开头，再看它怎样逐个比较，把要插入的元素挪到适当位置。

<figure class="demo" id="d50" data-time="1:24:08" title="插入排序：相同的数也能认出身份">
<img src="assets/screen/d50.webp" width="726" height="407" alt="插入排序同时保留数值和小写字母。两个 5 的标记分别是 a、c，正在插入的是带 d 的 2。" />
<samp>插入 &nbsp; <strong>2 / d</strong><br />〔节略〕<br />5 / a &nbsp; 5 / c</samp>
</figure>

数值都是 5 的两项还有不同的字母标记，因而拖动过程中能认出哪一个是哪一个。他说背后有一个专门把需求做成这种课件的编译技能，也试过价格较低的国产模型。这里能辨到他提了 Flash，完整版本名不清楚。在他自己的任务范围里，效果已经可用。他开玩笑说，接下来就可以拿去挣钱了。这里没有逐个核验展示出的所有算法和输入。

### 1:24:40–1:26:32　同样听过合并，为什么有人能重新讲一遍？

绕了一圈又回到那个面试问题。一个人面对合并冲突，想不起会看到什么；另一个人在学每门课、每个算法的时候，都借工具把过程打开，追到自己能从零把概念再搭起来。老师问，如果两个人同时来求职，会怎样？

<section class="lecture-slide" id="p23" aria-labelledby="p23-title" tabindex="-1">
<header><span>PPT 23</span><h4 id="p23-title">愿意学懂，成了真正有价值的品质</h4><time class="recording">1:24:45</time></header>
<div class="slide-copy">
<h5>“把细节做好” 的 Bar</h5>
<ul>
<li>大学里没训练过，真上了战场就都得死</li>
<li>很多大学老师真正的好东西打开都没打开过，就只会照本宣科、断章取义<ul>
<li>我真的无法接受看公众号学习依然心安理得的老登</li>
</ul>
</li>
</ul>
<h5>好消息：真正学懂和成绩是正相关的</h5>
<ul>
<li><strong>愿意学懂</strong>，就成了真正有价值的品质。</li>
</ul>
<h5>遗憾的是，自己的学习时间非常有限</h5>
<figure class="art" id="p23-art" title="有限的学习时间"><img src="assets/slides/p23.webp" width="207" height="198" alt="一个人把手放在胸前，配字是“我的心里只有一件事，就是学习”。" /></figure>
</div>
<details><summary>附录 · 讲义原文｜为什么要亲自打开好工具？</summary>
<p>老师对“只是读过介绍，却从未真正打开好东西”的学习方式很不满意。没有使用过优秀工具，就很难知道“把细节做好”到底意味着什么。愿意亲自操作，发现一个细节，继续追问，这种愿意学懂的品质会越来越有价值。遗憾的是，即使学习让人快乐，每个人的学习时间仍然有限；更应该把工具用在值得理解的问题上。</p>
</details>
</section>

他的判断是，只要已经有人能把细节做到那个程度，招聘方就可能拿同样的标准衡量其他人。当然还有另一种极端可能，AI 强到最后谁也没什么竞争力。他笑说那说不定反倒最好。这里是在表达危机感，不是给出就业数据。

老师再解释“上课耽误学习”这句话。假如一门课只把书念一遍，真正好的代码和工程项目，连老师自己都没打开看过，学生花在课堂上的那些时间，原本可以拿来做什么？刚才那个框架，按他的估计，连视觉调整在内，大体就是两天里的碎片时间做出来的。他羡慕同学手里还有大块时间；自己想学的东西也很多，偏偏能用来学的时间很有限。

说是来讲 Git，其实绕来绕去，讲的始终是怎样把一件工程上的小事做好。

## 用一个冒号、一处空格和一次提交管理项目

### 1:26:32–1:29:32　模型刚给过规范，自己有始有终吗？

要是刚才始终留意，模型给出的结果里还有一处不一致。老师切回刚才的提交日志，让大家和开头几条比较。

<section class="lecture-slide" id="p24" aria-labelledby="p24-title" tabindex="-1">
<header><span>PPT 24</span><h4 id="p24-title">更多的 Best Practices</h4><time class="recording">1:26:38</time></header>
<div class="slide-copy">
<h5>比如，你会写 Commit Message 吗？</h5>
<ul>
<li><a href="https://www.conventionalcommits.org/en/v1.0.0-beta/">Conventional Commits</a></li>
<li><span class="aigc"><code>fix(parser): accept repeated spaces between arguments</code></span><ul>
<li><span class="aigc">类型 + 范围 + 行为变化：人可以浏览，工具可以分类、生成 changelog。</span></li>
</ul>
</li>
</ul>
<h5>Diff 留下改动，Message 留下理由</h5>
<ul>
<li><span class="aigc">正文示例：旧解析器把连续空格当成空参数，导致复制来的命令失败；现在忽略多余空格，保留引号内空格。</span></li>
<li><span class="aigc"><code>fix:</code> 只能说明“修了 bug”；触发条件、设计理由和 issue 链接，才能帮助后来的人判断“这段代码能不能删”。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜提交要留下可以理解的变化</summary>
<p>再来看一个日常问题：你会写 commit message 吗？<code>update</code> 当然能成为提交说明，但几个月后翻历史，它几乎不能帮助任何人。假设修复了命令解析器，可以写成：</p>
<pre><code class="language-text">fix(parser): accept repeated spaces between arguments
</code></pre>
<p>这是 <a href="https://www.conventionalcommits.org/en/v1.0.0/">Conventional Commits</a> 风格的示例：<code>fix</code> 表示修复，<code>parser</code> 标示范围，后面说明行为变化。固定结构既方便人浏览，也方便工具分类和生成更新记录。具体项目可以采用不同约定，关键在于形成稳定、可理解的表达。</p>
<p>标题之后，还可以解释：旧解析器把连续空格当成空参数，导致复制来的命令失败；现在忽略参数之间的多余空格，但保留引号内部的空格。代码 diff 展示怎样改，提交说明补上为什么改、想保留什么。将来有人想删除这段逻辑，就能找到判断依据，而不必重新猜一遍。</p>
</details>
</section>

前面是英文标题，底下还有详细解释。轮到真正处理 A 和 B 时，模型就开始自由发挥，英文和中文混在一起了。不过格式还保留了一部分：先用一个短标识说改动属哪一类，再概述做了什么，下面还可以有正文。看看那一次决策在历史里留下了什么。

<figure class="demo" id="d51" data-time="1:27:17" title="刚才的决定已经变成日志中的一句话">
<img src="assets/screen/d51.webp" width="361" height="26" alt="终端选中合并说明，除了合入方向，还标出留下哪个 main 签名。" />
<samp>merge: 合并分支 A 到 B，<strong>保留 main 的命令行参数签名</strong></samp>
</figure>

这里的 `merge:` 是类型前缀，后面把合入的方向、保留参数的决定都写了出来。这个例子并没有写括号里的范围。老师说，多看一些这样的项目，就会知道背后还有成文的约定。他打开 Conventional Commits 的说明，短短一页，直接看规范部分。

<figure class="demo" id="d52" data-time="1:27:50" title="规范细到冒号后的空格">
<img src="assets/screen/d52.webp" width="612" height="146" alt="Conventional Commits 的 Specification 把第一条末尾的 space 选中了。" />
<samp>〔节略〕followed by a colon and a <strong>space</strong>.</samp>
</figure>

第一项就规定以类型开头，例如新功能用 `feat`、修错用 `fix`，接冒号，后面要跟一个**空格**。老师特意选中了最后这个词。这里讨论的是团队选择采用的格式，并非 Git 缺一个空格就不让你提交。

他和学生合作时，还有一种经常令他头疼的空格。在 Markdown 里夹英文，有人习惯在中文和英文之间空一格，他自己这样写已经成了肌肉记忆。说着打开 `README.md`，现场打了这么一句。先别读下面的解释，你看出来哪儿不一样了吗？

<figure class="demo" id="d53" data-time="1:28:35" title="同一句里的两种排版习惯">
<img src="assets/screen/d53.webp" width="272" height="34" alt="在 README.md 里，第一处 hello.c 前面有空格，第二处 hello 却直接和汉字相连。" />
<samp>你好，这是 <strong>hello.c</strong>，还有<strong>hello</strong></samp>
</figure>

前面“这是”和 `hello.c` 之间隔了一格，后面“还有”和 `hello` 却粘在一起。他说，哪怕通篇都不空，他也会觉得你在遵守某种约定；最别扭的是**明明是一份文档，同样的地方处理得不一样**。他又当场改动那一行，把例子撤了回去。

代码要尽量按同一种方式排，文档也一样。项目越大，维护者越需要这种一致性。他笑说这件事放在 AI 时代，倒也许不需要自己太操心了，至少用 AI 的同学在这一点上少让他头疼。

### 1:29:32–1:31:20　一百个错误都追到了同一次修改，接下来呢？

屏幕在提交说明和下一页之间快速往返，老师准备找一篇更长的实践文章给大家看。

<section class="lecture-slide" id="p25" aria-labelledby="p25-title" tabindex="-1">
<header><span>PPT 25</span><h4 id="p25-title">Best Practices：让错误可恢复</h4><time class="recording">1:29:36</time></header>
<div class="slide-copy">
<h5>一、给自己留退路</h5>
<p>还有随处可见的 <a href="https://sethrobertson.github.io/GitBestPractices/">best practice</a>。</p>
<ul>
<li><span class="aigc"><strong>及时 commit</strong>：实验前留检查点；只在工作区里的修改，Git 未必能救。</span></li>
<li><span class="aigc"><strong>备份与恢复</strong>：误操作后先保护现场，再查 reflog；远端 clone 不包含未提交文件。</span></li>
</ul>
<h5>二、把探索整理成别人能接手的变化</h5>
<ul>
<li><span class="aigc"><strong>发布前整理</strong>：按一个意图拆分提交，把修复和相应测试放在一起；顺手格式化另开提交。</span></li>
<li><span class="aigc"><strong>让历史可检验</strong>：整理后的提交能构建、能测试，review、revert、bisect 才有可靠的单位。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜先留检查点，还是先整理提交？</summary>
<p><a href="https://sethrobertson.github.io/GitBestPractices/">Git Best Practices</a> 收集了许多实践经验。这些经验可以从几个工程问题来理解：怎样留退路，怎样让别人读懂变化，怎样让协作可预期，以及怎样让约定得到执行。</p>
<p>留退路，意味着探索过程中及时保存检查点。不要因为将来的历史想整理得漂亮，就让今天的工作一直只存在于工作区。误操作后先保护现场，再考虑通过记录引用移动的 reflog 等机制寻找原有提交。远端仓库可以保存已推送的历史，但不会自动备份你尚未提交的编辑。</p>
<p>让别人读懂，意味着把探索过程整理成围绕明确意图的提交。修复一个错误和对应的回归测试可以在一起，顺手格式化整个项目通常应该分开。整理后的每一步如果能构建、能验证，审查者就能逐步理解，出问题时也有可靠的定位单位。</p>
</details>
</section>

刚才还说代码和排版要统一，打开的这篇文章开头却说，不存在一个放之四海皆准的答案。标题可以读成“常作提交，稍后完善，整理好再发布”。他请大家回去带着问题读，也可以请 AI 一起解释。投影先回了一趟上一页，随后停在怎样给自己留退路这一页。

<figure class="demo" id="d54" data-time="1:29:45" title="最佳实践原文先声明没有统一答案">
<img src="assets/screen/d54.webp" width="637" height="266" alt="网页标题是 Commit Often, Perfect Later, Publish Once，目录按提交、备份和工作流等问题组织。" />
<samp><strong>Commit Often, Perfect Later, Publish Once</strong>: Git Best Practices<br />〔节略〕there is no One True Answer〔节略〕</samp>
</figure>

比如说，为什么要及时提交？刚开始的小项目，第一次放进两三千行也许不成问题。一旦各部分已经有错综复杂的关系，一次大改就可能同时打坏许多处。想象某一版一下改了一万行，后面修了一百个 bug，每次追查都指向同一个大提交。即使查到这里，又怎么样？哪一个修完了，哪几处还有问题？

如果每次只作一件能说清楚的修改，后来发现这里错了，再有一个很清楚的修复，就可以把两次记录配对。这个配对，比“所有错误都出在那一万行里”更有审计价值。

再想想优盘的故事。改了很久，本地机器物理损坏，没来得及送到别处。要是已经留了小的提交，又及时推到了远端，才有机会从另外一个地方取回来。**这里起备份作用的是后半步。** 老师又点到审阅、撤销和前面讲过的二分查找。

### 1:31:20–1:31:35　十五秒翻过了哪些内容？

这几页翻得很快。老师只说还有 hooks、CI 这些事情，后面也许会讲。画面先从恢复错误转到协作约定。

<section class="lecture-slide" id="p26" aria-labelledby="p26-title" tabindex="-1">
<header><span>PPT 26</span><h4 id="p26-title">Best Practices：让协作可预期</h4><time class="recording">1:31:21</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速翻页：</strong>本页只停留约 6 秒。以下分类是课件紫字，不是现场逐条演示。</p>
<h5>三、稳定共同依赖的东西</h5>
<ul>
<li><span class="aigc"><strong>不擅自改写别人依赖的历史</strong>：改写会把整理成本转嫁给协作者；修错通常追加提交。</span></li>
<li><span class="aigc"><strong>约定分支与发布流程</strong>：谁合并、如何回移补丁、何时打 tag；共同规则让交接可预期。</span></li>
</ul>
<h5>四、让约定有执行机制</h5>
<ul>
<li><span class="aigc"><strong>Hooks + CI</strong>：本地尽早反馈，服务端守住合入条件；同步上游后重新测试组合结果。</span></li>
<li><span class="aigc"><strong>连接 issue、commit 和审查</strong>：从“为什么改”能找到“改了什么”，再找到“如何验收”。</span></li>
</ul>
<p><span class="aigc">我的分类：降低丢失、理解和协调成本。原文也强调，具体 workflow 取决于项目。<a href="https://sethrobertson.github.io/GitBestPractices/">Git Best Practices</a></span></p>
</div>
<details><summary>附录 · 讲义原文｜规则由谁执行，组合以后还测不测？</summary>
<p>让协作可预期，需要约定哪些历史可以整理，哪些已经成为他人的依赖；也要说明谁负责合并、如何发布、怎样把修复送到维护中的旧版本。让约定得到执行，则可以借助 hooks 和持续集成（CI）：前者在开发操作附近尽早反馈，后者在集成流程中自动检查构建和测试结果。</p>
<p>这些机制并不替代思考。你自己的修改测试通过了，合入更新后的主线还需要检查组合结果；一段提交说明符合格式，也不等于它解释清楚了行为。规则的价值，最终要落实到恢复、理解和协调的成本上。</p>
</details>
</section>

接着是一次已有仓库上的任务。

<section class="lecture-slide" id="p27" aria-labelledby="p27-title" tabindex="-1">
<header><span>PPT 27</span><h4 id="p27-title">SWE-Bench：接手已有项目的一次修改</h4><time class="recording">1:31:27</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速翻页：</strong>本页约两秒后就切到下一页，两个测试集合的定义来自课件。</p>
<h5>输入是项目现场，输出是补丁</h5>
<p>然后你会发现，这些任务和软件工程日常任务是关联非常大的。</p>
<ul>
<li><span class="aigc">经典 SWE-bench 从真实 GitHub issue 和对应 PR 构建任务：给定仓库、起始提交 <code>base_commit</code> 和问题描述，产出 patch。<a href="https://arxiv.org/abs/2310.06770">任务定义</a></span></li>
<li><span class="aigc">日常工作顺序：理解现象 → 复现 → 找调用路径和已有约定 → 修改 → 验证 → 检查 diff。</span></li>
</ul>
<h5>修好这个问题，同时守住已有行为</h5>
<ul>
<li><span class="aigc"><code>FAIL_TO_PASS</code>：针对问题的测试，由失败变为通过。</span></li>
<li><span class="aigc"><code>PASS_TO_PASS</code>：原来通过的测试，修改后仍然通过。<a href="https://www.swebench.com/SWE-bench/api/harness/">评测规则</a></span></li>
<li><span class="aigc">小而完整的改动便于定位失败；固定起点让别人能重放修改。前面的习惯，在这里都有用。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜一行修复，背后是一整套工程工作</summary>
<p>这些习惯与软件工程日常任务直接相关。经典 <a href="https://arxiv.org/abs/2310.06770">SWE-bench</a> 从真实 GitHub 项目的 issue 和修复构建任务：给定一个已有仓库的状态与问题描述，让模型产出补丁。它要求模型接手已经存在的设计，在上下文中完成修改。</p>
<p>可以把工作过程理解为：读懂现象，复现问题，找到相关调用路径和项目约定，修改实现，再验证修复及已有行为。评测中的 <code>FAIL_TO_PASS</code> 测试应从失败变成通过，<code>PASS_TO_PASS</code> 测试应继续通过。这两个名字说明了修复的双重要求：解决新问题，同时守住已有能力。<a href="https://www.swebench.com/SWE-bench/api/harness/">SWE-bench 评测实现</a></p>
</details>
</section>

一行修复的例子刚出现，屏幕已经翻到 `gh`、`glab`，又退回这一页。老师的口头问题也转向大家平时见过哪些命令。**没有在这里展开 SWE-bench 的评测过程，也没有现场修改 Astropy。** 这两页的材料可以停下来另读。

<section class="lecture-slide" id="p28" aria-labelledby="p28-title" tabindex="-1">
<header><span>PPT 28</span><h4 id="p28-title">一行修复，背后是一整套工程工作</h4><time class="recording">1:31:33</time></header>
<div class="slide-copy">
<p class="class-note"><strong>快速翻页：</strong>老师在第 28、29 页间来回切换。以下案例来自课件，现场没有运行 Astropy 或验证这个补丁。</p>
<h5>真实任务：Astropy 的嵌套模型</h5>
<ul>
<li><span class="aigc"><a href="https://huggingface.co/datasets/SWE-bench/SWE-bench">SWE-bench 任务</a> <code>astropy__astropy-12907</code>：把两个独立线性模型先打包再组合，依赖矩阵却把它们算成互相依赖。<a href="https://github.com/astropy/astropy/issues/12906">Issue #12906</a></span></li>
<li><span class="aigc">根因：拼接矩阵时，把右侧子模型的依赖矩阵填成了全 1；修复为保留原矩阵。<a href="https://github.com/astropy/astropy/pull/12907/files">代码改动</a></span></li>
</ul>
<h5>“改对”之后，怎样让项目接受？</h5>
<ul>
<li><span class="aigc">真实 PR 还补了不同嵌套方式的测试、changelog；经过 review 合并，再回移到 <code>v5.0.x</code>。<a href="https://github.com/astropy/astropy/pull/12907">PR #12907</a></span></li>
<li><span class="aigc">代码解释怎么修，测试留下证据，changelog 告知用户，回移把修复送到仍在维护的版本。</span></li>
<li><span class="aigc">SWE-bench 主要验收补丁的测试结果；现实项目还要完成沟通、审查和交付。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜Astropy 的一行差异修复了什么？</summary>
<p>Astropy 的一个真实问题能把这件事讲得很具体。它的建模工具用一个布尔矩阵表示输出对输入的依赖：某个位置为真，表示对应输出依赖那个输入。两个独立的一维线性模型并排组合时，预期矩阵应只有对角线为真。可是，将这两个模型先组成子模型，再与另一个模型组合后，它们对应的区域却变成了全真，仿佛两个本来独立的计算突然相互依赖。仅仅多包了一层组合，依赖关系就错了。<a href="https://github.com/astropy/astropy/issues/12906">Astropy Issue #12906</a></p>
<p>根因在拼接依赖矩阵的代码中：右侧已经是子模型的矩阵时，原实现把对应区域填成了 <code>1</code>，丢掉了原矩阵的内部结构。修复只需把填入的值改为 <code>right</code>，保留那份已经计算好的依赖关系。实际 PR 同时增加了不同嵌套方式的测试和更新记录。<a href="https://github.com/astropy/astropy/pull/12907/files">修复代码与测试</a> 这项修改随后合并进入项目主线。<a href="https://github.com/astropy/astropy/pull/12907">PR #12907</a></p>
<p>所以，“只改了一行”描述的是最终代码差异的大小。要找到这一行，需要理解用户遇到的行为和项目中的抽象；要让项目接受它，需要留下验证证据；要让用户得到它，还需要完成集成与交付。SWE-bench 主要通过测试验收补丁，真实工程则还包括这些沟通和发布工作。</p>
</details>
</section>

### 1:31:35–1:33:30　项目已经在 Git 里，为什么还要装另外两条命令？

老师问，自己的项目放在 GitHub 或 GitLab 上时，有没有看见过 Agent 试着调用 `gh`、`glab`，遇到 `command not found`，只好又退回去写 Git 命令？

<section class="lecture-slide" id="p29" aria-labelledby="p29-title" tabindex="-1">
<header><span>PPT 29</span><h4 id="p29-title">Git 之外：gh 与 glab</h4><time class="recording">1:31:45</time></header>
<div class="slide-copy">
<h5>从问题到合入，把流程接起来</h5>
<p>甚至为了管理 non-git 的部分，还专门有 gh, glab 这些工具。</p>
<figure class="art" id="p29-art" title="一次修复跨越 Git 和托管平台"><img src="assets/slides/p29.webp" width="1280" height="720" alt="读问题后在本地修改、测试、提交快照并推送；到平台提出 PR 或 MR，接受 CI 和评审。需要修改就回到工作区，通过后合并。" /></figure>
<p><span class="aigc">Git 保存和传输版本；<a href="https://cli.github.com/manual/">gh</a> / <a href="https://docs.gitlab.com/cli/">glab</a> 操作平台上的 issue、PR/MR 与 CI 状态，让人和 Agent 都能从命令行完成协作。</span></p>
</div>
<details><summary>附录 · 讲义原文｜平台上的问题和检查由谁管理？</summary>
<p>Git 管理版本，但 issue、审查讨论和 CI 运行状态属于平台协作对象。为此，还有 GitHub 的 <a href="https://cli.github.com/manual/">gh</a> 和 GitLab 的 <a href="https://docs.gitlab.com/cli/">glab</a> 等命令行工具。一个完整流程可以从读取 issue 开始，经过本地修改、测试、提交和推送，再创建 Pull Request（PR）或 Merge Request（MR），查看检查与审查反馈，继续修改，直到合入。这样，人和 Agent 都能通过命令行把版本操作与平台上的协作过程连接起来。</p>
</details>
</section>

Git 可以记下代码的快照。可是在 GitHub 上还可以发问题单、给别人的代码写评论。你刚才点进一个 `tree`，那里有 `hello.c`，有 `.gitignore`，哪里有某人给这段代码写的评论？这些协作记录并不随着项目目录树一起保存。

托管平台用得多了，就值得再做一套命令行工具来管这部分东西。经过身份确认，可以查分配给自己的问题，取内容，做完再处理问题单的状态。对 Agent 来说，这样就能把一个比较长的目标和很多小动作联系起来。老师说自己会同时交代，做小步的、可以审计的提交，遵守分支和线性历史的规则。

他切到自己做的 Pico 项目，翻出长长一串提交记录。其中一条可以同时看到本地名字和远端跟踪名字。

<figure class="demo" id="d55" data-time="1:33:06" title="切到 Pico 仓库：本地与远端跟踪引用并列">
<img src="assets/screen/d55.webp" width="574" height="16" alt="日志顶部同一行列出当前 main、origin/main 和 origin/HEAD。" />
<samp>commit ea113eb〔节略〕 (<strong>HEAD → main</strong>, origin/main, origin/HEAD)</samp>
</figure>

他感叹，现在很多次小提交自己都没逐条去管。这里屏幕展示的是**本地日志所记录的引用**，没有现场领取、关闭问题单，也没有演示一次平台审查通过。回到课件，他说，讲了这么多 Git，这门课讲的终究是软件工程。

### 1:33:30–1:36:34　把一团乱麻切成多大，才找得到责任边界？

最后这一小段，老师说反而更重要。Git 是一个软件，背后有一种组织项目的方式：**项目是由一次次原子变更推进的快照。** 今天要记住的是这句话，前面许多东西都能从它推出去。

<section class="lecture-slide" id="p30" aria-labelledby="p30-title" tabindex="-1">
<header><span>PPT 30</span><h4 id="p30-title">回到软件工程</h4><time class="recording">1:33:44</time></header>
<div class="slide-copy">
<h5>项目 = 由 Atomic Change 推进的快照</h5>
<p>可以分支，可以合并。这是人类成功的经验。</p>
<ul>
<li>人无法处理“一团混沌”</li>
<li>必须分解成可以理解、可以审计的小任务<ul>
<li>出了问题可以 bisect，发生冲突可以解决</li>
<li>有些项目要求 linear history：历史易于追溯，cherry-pick / blame 友好</li>
</ul>
</li>
</ul>
<h5>AI-native 也要避免“一团混沌”</h5>
<ul>
<li>在无限大能力模型到来之前，这条法则依然成立</li>
<li><span class="aigc"><strong>一个 change 对应一个意图</strong>：出了问题，才能单独解释、验证、撤销。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜用原子变更推进项目</summary>
<p>回到软件工程，可以把这一讲的核心概括为：<strong>项目是由原子变更推进的快照，可以分支，可以合并。</strong> 原子变更（atomic change）在这里指围绕一个明确意图组织的完整修改，它应当能够被解释、验证，并在需要时单独撤销。它不一定只改一个文件，也不一定只有几行。</p>
<p>为什么强调这一点？因为人很难处理“一团混沌”。一次改了接口、重写了实现、更新了依赖、调整了格式，最后测试失败，应该从哪里找起？如果这些变化有清楚的边界，就可以分别理解、审查和处理冲突。</p>
<p>历史还可以成为调试工具。<code>git bisect</code> 在已知好版本与坏版本之间，通过不断测试中间提交缩小范围，帮助定位引入问题的变化；<code>git revert</code> 可以记录撤销某次变化的新提交。它们好不好用，与历史中的变化是否完整、是否可验证密切相关。</p>
<p>有些项目要求线性历史（linear history），将集成后的提交组织成较直接的一条主线。这样便于阅读和追踪，也方便用 <code>cherry-pick</code> 把指定提交的变化应用到其他分支，或结合 <code>blame</code> 追查代码行的来历。不过，线性只是组织形式。每一步都意义不明、不能运行，排成一条直线也不会自动变成好历史。</p>
<p>在模型能力还有限时，AI 参与开发同样需要避免“一团混沌”。一次交给它一个有边界的目标，保留可以检验的状态，发现偏差后及时反馈，这些仍然是有效的工程方法。代码生成速度提高了，并没有自动消除理解和集成的难度。</p>
</details>
</section>

有了一系列快照，随时可以从其中一个出发做试验。失败了，在没影响主线的情况下放弃这条路；成功了，再把变化合回来。还可以同时推进好几路。做过大作业的人可能有体会，这里动一点，那边也要改，几处改到一半就搅在一起，已经弄不明白哪部分影响了哪部分。

人的脑子应付不了一次涌来的所有需求和代码。所以要把需求拆成能够理解、能够审计的小任务，一步步往前走。出了问题可以二分，合作时可以追一行代码的来历。老师又在黑板上画了一个共同祖先，两边各自往下走了许多步。要是每一步都很小，能不能找出究竟是其中哪两步不相容？至少，其余许多没有冲突的部分就容易处理一些。

有的项目还要求线性历史。他把不同的办法并排画出来。像刚才那样，汇合时一个提交有两个直接的父提交，接着还可以再分再合，长成很典型的 Git 提交图。

<figure class="demo" id="d56" data-time="1:35:56" title="板书：同一出发点之后各自往前走">
<img src="assets/screen/d56.webp" width="94" height="108" alt="黑板上一个分叉下面各画了一串圆点，若干圆被圈起来。" />
<samp>〔板书局部〕两列圆点表示分开的修改。</samp>
</figure>

另一种是要求主线看起来像一条直线，把改动重放过来。模型能帮忙解决不少重放和冲突处理的工作，他自己维护的一些严肃项目就采用这种办法。他特意说，并不是线性就全是好处；只是对他们现在的工作，追查、挑出某一次改动移到别处、查哪一行是谁引入的，会方便些。

在能力无限的模型出现之前，把历史拆好也能给 AI 省事。一眼查到某次变更的来历，有些文件也许就不用再从头读一遍，连上下文都能省一点。可具体怎样管一个有许多组件的项目？他又翻回刚才那个给小朋友用的程序。

## 为什么老师敢让几个 Agent 同时改？

### 1:36:34–1:38:56　拖一下滑块，应该由谁通知编辑器、变量表和火箭？

在定架构的时候，他反倒不急着并行。先和一个能力强的模型反复讨论，直到把接口定下来。这里没想好，后面很可能就得没完没了地来回改。他说第一讲已经展示过类似的安排，这次可以看一个具体的例子。

<section class="lecture-slide" id="p31" aria-labelledby="p31-title" tabindex="-1">
<header><span>PPT 31</span><h4 id="p31-title">Agent 能力之内的项目</h4><time class="recording">1:36:43</time></header>
<div class="slide-copy">
<h5>架构设计：单线程，反复讨论</h5>
<p>比如 Pico Playground：和高智力模型讨论，直到收敛。</p>
<ul>
<li>将设计落到文档、规则、示例：比如测试要做到什么程度</li>
<li>仍然要学操作系统、编译原理、数据库：这里有人类积累的好设计</li>
<li><span class="aigc">架构先确定接口与不变量，后续任务才有可以独立行动的边界。</span></li>
</ul>
<h5>实现：有限并发，立即反馈</h5>
<ul>
<li><code class="language-math math-inline">n \le 3</code> 个 terminal</li>
<li>AGENTS.md 明确协作规则，例如 linear history</li>
<li>人脑并发控制：布置不冲突的任务</li>
<li>不管 AI 的质量如何，都立即检查、视觉验收、反馈</li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜Agent 能力之内的项目，怎样协作</summary>
<p>如果项目已经落在 Agent 能力之内，例如课堂提到的 Pico Playground，人的工作可以怎样变化？老师的实践是，架构阶段先“单线程”：与能力强的模型反复讨论，直到接口、约束和总体设计逐渐收敛，再把结果写成文档、规则和示例，包括测试要做到什么程度。</p>
<p>这个阶段仍然需要人的知识。为什么还要学习操作系统、编译原理和数据库？因为这些领域积累了大量好设计：怎样划分职责，怎样表达不变量，怎样隔离变化，怎样协调并发。知道这些，才能在讨论中提出有效问题，判断模型给出的方案是否值得继续。</p>
<p>进入实现阶段后，可以打开少量终端并行工作。老师给出的实践范围是不超过三个终端，通过 <code>AGENTS.md</code> 说明协作规则，例如历史如何整理、任务怎样集成，再由人脑承担一部分并发控制：尽量安排相互不冲突的任务。这个数量是个人工作方式，不是并发 Agent 的普遍上限。</p>
<p>每一轮产出都应尽快检查；有界面的项目，立即打开看看，给出视觉验收反馈。无论你觉得模型这一次的质量高不高，都不要让未确认的设计选择积累太久。架构讨论收敛共同前提，有限并发推进独立工作，快速反馈纠正理解偏差，三者需要配合起来。</p>
</details>
</section>

他在 Pico 项目里启动开发环境。终端列出汉诺塔、插入排序、Pico World 等一批页面。他打开先前那个会落下金属方块的程序。这个界面看起来有许多会互相影响的组件：运行程序产生结果，拖进度条，代码编辑器要跟着走，右边的世界、底下的轨迹和旁边的变量也要对得上。

如果每一块都可以偷偷改别的组件，哪里有了新功能，其他地方就得跟着猜。老师说，他把绝大部分接口设计成函数式的。对这里约定好的输入，程序产生的执行轨迹可以看作程序的一个纯函数，各种结果按约定好的推导关系展开。确实会共同影响多处的状态，比如光标位置，才集中登记在一个很小的地方。

<figure class="demo" id="d57" data-time="1:38:23" title="停在火箭出现之前，几块视图必须对得上">
<img src="assets/screen/d57.webp" width="727" height="407" alt="编辑器光标落在第七行，右边仍只有金属台阶，下方的游标停在标号 7，变量 z、x、y 都是 3。" />
<samp><strong>drop(0, 0, &quot;rocket&quot;)</strong><br />z = 3 &nbsp; x = 3 &nbsp; y = 3</samp>
</figure>

就看这一帧。光标已经落在放火箭的那一行，三维世界里仍然只有平台。和 1:22:31 的完成画面对照，**走到这一行和已经执行完这一行，是两个位置**。如果大家对这个位置的含义理解不同，单独看每块组件都画得像模像样，拼起来也会不对。

按老师的估计，最核心的共享状态大约十几行，再用十几行把各块组装起来。其余部分就可以当黑盒。他甚至会要求写可视化的 Agent 不要翻库函数实现，只看接口。这样省下许多上下文，他说几万 token 就有机会做出一个这样的练习环境。这是他的项目经验，画面没有给出逐文件计数或 token 用量测量。

### 1:38:56–1:39:57　不让模型打开浏览器，谁来看结果？

架构谈妥，才轮到同时开几个终端。他回到课件，又去找项目里的 `AGENTS.md`，边找边说文件可能已经改过了，得看看那些约定还在不在。

<figure class="demo" id="d58" data-time="1:39:15" title="Pico 项目怎样约束并行工作的 Agent">
<img src="assets/screen/d58.webp" width="727" height="224" alt="编辑器显示库的公有界面与实现分开；规则中还写明小步提交、英文说明、线性历史。" />
<samp>Compiler 只依赖它导出的 <strong>public surface</strong>，不从 private implementation 推断用法。<br />〔节略〕<br />实现时小步提交，英文一行 commit message。<br />保持线性提交历史，远端有提交时 rebase。</samp>
</figure>

画面里，编译这一侧只看库公开的接口，不从私有实现猜用法。关于协作，写着小步提交、英文一行说明、保持线性历史。老师又说到一个看似和“立刻检查”相反的安排：不必让 Agent 自己反复调用视觉模型，也不让它在浏览器里来回操作，这些都要消耗不少 token。

那谁来检查？他的另一块屏幕上始终开着会即时刷新的浏览器。他给几个 Agent 分派好不同的事，自己看着画面，哪里不满意就立即反馈，右边看得见的东西也就一点点变好。他这里说的是自己的日常工作方式，并没有在最后这一分钟实际启动三条任务跑一遍。

这类项目在他看来，已经落到了 Agent 当下能完成的范围里。他很相信这个范围还会扩大，将来更多项目或许只需前面一次不太重的讨论，就能接着这样做下去。那会带来一个让他有点发怵的问题。

### 1:39:57–1:40:14　如果快上一千倍，版本还怎么管？

<section class="lecture-slide" id="p32" aria-labelledby="p32-title" tabindex="-1">
<header><span>PPT 32</span><h4 id="p32-title">当 Agent 快了 1000 倍</h4><time class="recording">1:39:58</time></header>
<div class="slide-copy">
<p class="class-note"><strong>这是留给下次的问题。</strong>一千倍是假设，不是本节课测得的性能。</p>
<h5>一个思想实验：代码产能暴涨</h5>
<ul>
<li>Agent 可以 1000X 更快地生产代码</li>
<li>Git“为人设计”的使用方式，可能跟不上这个速度<ul>
<li><span class="aigc">生成一分钟，人工验收一小时：积压的是等待判断的变更。</span></li>
<li><span class="aigc">即使修改不同文件，也可能同时改变同一个接口约定。</span></li>
</ul>
</li>
</ul>
<h5>从零设计一个 Agent VCS</h5>
<ul>
<li>快照、变更，以及一个 change algebra</li>
<li><span class="aigc">系统要回答：哪些变更能组合、哪些必须排队、哪些需要重新验证？</span></li>
<li><span class="aigc">像数据库处理事务一样，让 Agent 提交“基于某个版本的修改”，由系统控制它何时生效。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜如果代码产能再提高一千倍</summary>
<p>最后做一个思想实验：假设 Agent 生产代码的速度提高一千倍，会发生什么？“一千倍”在这里用来放大矛盾，并非一次测量结果。生成一分钟，人工理解和验收一小时，积压的就会是等待判断的变更。Git 本身还能保存它们，但围绕人工提交、审查和协调组织起来的工作方式，可能成为瓶颈。</p>
<p>如果从零开始为 Agent 设计版本控制系统，也许应该把快照、变更以及变更如何组合放到中心。所谓 change algebra，可以理解为描述变更组合规则的一套运算：两项变化能否独立应用？能否交换顺序？是否依赖某个前置变化？冲突以后应当重做哪一部分？</p>
</details>
</section>

1:39:59 这一秒，下一张图极短地闪了一下，马上又回到“一千倍”。

<section class="lecture-slide" id="p33" aria-labelledby="p33-title" tabindex="-1">
<header><span>PPT 33</span><h4 id="p33-title">快照、变更与并发控制</h4><time class="recording">1:39:59.5</time></header>
<div class="slide-copy">
<p class="class-note"><strong>只闪过，未展开。</strong>1:39:59 这一秒中，约在 59.4–59.6 秒可见完整画面，随即退回第 32 页。下面的图、公式和验证方案是课件内容。</p>
<h5>在快照上并行工作，在发布时决定顺序</h5>
<figure class="art" id="p33-art" title="两个 Agent 都完成了，凭什么发布？"><img src="assets/slides/p33.webp" width="1100" height="420" alt="两个 Agent 从同一快照生成变更。读当前主线 H，形成并验证候选 C；发布前检查 HEAD 是否仍是 H。若已变就重读、重组、重验，若验证失败则交回修订。" /></figure>
<p><span class="aigc"><strong>MVCC</strong> 管理多个版本；<strong>change algebra</strong> 描述变更怎样组合。可交换的变更满足 <code class="language-math math-inline">\Delta_B(\Delta_A(S)) = \Delta_A(\Delta_B(S))</code>，但组合结果仍需满足项目的不变量。</span></p>
<p><span class="aigc">图为一种设计设想：生成与测试在锁外进行；只对验证过的确切版本做原子发布。版本已变，就重新组合、验证。参考：<a href="https://www.postgresql.org/docs/current/transaction-iso.html">PostgreSQL 并发控制</a>。</span></p>
</div>
<details><summary>附录 · 讲义原文｜多版本与变更组合有什么区别？</summary>
<p>这与数据库中的多版本并发控制（MVCC）有相通之处：不同工作可以基于各自看到的版本推进，系统在它们生效时协调关系。但两者并不是同一个概念。MVCC 关心多个版本下的并发访问；变更的组合规则还要表达修改如何衔接。即使两项修改可以交换应用顺序，结果也未必符合项目要求。</p>
</details>
<details><summary>附录 · 讲义原文｜什么时候才能发布验证过的版本？</summary>
<p>一种可能的设计是，让 Agent 在独立快照上生成变更，系统把变更与当前主线组合，验证候选结果，再原子地发布这个确切版本。发布时需要确认主线还是验证所依据的版本；如果其他 Agent 已经推进了它，就重新组合并验证。锁可以只保护短暂的版本读取或发布过程，耗时的生成和测试在锁外完成。否则，把整个开发过程锁住，只是把并发工作重新排成了长队。</p>
</details>
</section>

如果 Agent 写代码真的快了一千倍，我们要怎样管理这些版本？老师把这个问题留到了下一讲，随后说了下课。**原片到这里结束，没有接着讲下面两页。**

<details><summary>官网补充 · 第 34 页｜合并成功之后，还要问什么？</summary>
<section class="lecture-slide" id="p34" aria-labelledby="p34-title" tabindex="-1">
<header><span>PPT 34</span><h4 id="p34-title">合并成功之后，还要问什么？</h4></header>
<div class="slide-copy">
<p class="class-note"><strong>仅官网课件。</strong>未在本讲原片看到这一页。以下是模型补充的例子，不是课堂对话。</p>
<h5>Jujutsu 已经靠近这个方向</h5>
<ul>
<li><span class="aigc">稳定的 change ID：一个变更经过修改、rebase，仍能追踪其身份。见 <a href="https://docs.jj-vcs.dev/latest/tutorial/">Jujutsu Tutorial</a>。</span></li>
<li><span class="aigc">冲突可以作为状态保存；operation log 记录仓库操作，并支持并发操作的协调。见 <a href="https://docs.jj-vcs.dev/latest/conflicts/">First-Class Conflicts</a> 与 <a href="https://docs.jj-vcs.dev/latest/operation-log/">Operation Log</a>。</span></li>
</ul>
<h5>没有文本冲突，也可能违反约定</h5>
<ul>
<li><span class="aigc">项目要求：至少一名值班员在岗。快照中，甲、乙都在岗。</span><ul>
<li><span class="aigc">Agent A 看到乙在岗，把甲改成离岗；Agent B 看到甲在岗，把乙改成离岗。</span></li>
<li><span class="aigc">即使修改分别落在两个文件里，合并后也会无人值班。</span></li>
</ul>
</li>
<li><span class="aigc">数据库里，这叫 <strong>write skew</strong>：只提供快照还不够，需要约束验证或更强的并发控制。参考：<a href="https://www.postgresql.org/docs/current/transaction-iso.html">事务隔离</a>。</span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜分别正确，合在一起为什么不行？</summary>
<p>考虑一个简单例子：项目要求至少有一名值班员在岗，初始状态是甲、乙都在岗。Agent A 看到乙在岗，就把甲改为离岗；Agent B 看到甲在岗，就把乙改为离岗。两项修改可以写在不同文件里，文本合并没有任何冲突，结果却是无人值班。这类似数据库中的 write skew：各自依据旧快照作出的决定，组合后破坏了共同约束。快照和局部检查之外，还需要检查组合结果或采用更强的并发控制。<a href="https://www.postgresql.org/docs/current/transaction-iso.html">事务隔离与并发异常</a></p>
</details>
<details><summary>附录 · 讲义原文｜Jujutsu 怎样追踪同一项变更？</summary>
<p>Jujutsu 的一些设计更接近把“变更”放在中心的思路：它用稳定的 change ID 跟踪经过修改或 rebase 的变更，允许把冲突作为状态保存，也用 operation log 记录仓库操作并协调并发操作。<a href="https://docs.jj-vcs.dev/latest/tutorial/">Jujutsu 教程</a>、<a href="https://docs.jj-vcs.dev/latest/conflicts/">冲突模型</a>、<a href="https://docs.jj-vcs.dev/latest/operation-log/">操作日志</a> 这些机制提供了值得研究的方向；课堂设想的自动组合、验证和准入流程，还需要进一步设计。</p>
</details>
</section>
</details>

<details><summary>官网补充 · 第 35 页｜Agent 时代：项目管理会变成什么？</summary>
<section class="lecture-slide" id="p35" aria-labelledby="p35-title" tabindex="-1">
<header><span>PPT 35</span><h4 id="p35-title">Agent 时代：项目管理会变成什么？</h4></header>
<div class="slide-copy">
<p class="class-note"><strong>仅官网课件。</strong>本讲停在“快了一千倍怎么办”的问题上。这一页的假设和条件不要读成老师已经在现场给出的方案。</p>
<h5>一种可能性：大步历史，极致的正确性保障</h5>
<ul>
<li>Agent 通过 lock / unlock 获得快照，完成修改、验证后进入<span class="aigc">主线；锁只保护取版本和发布，工作在独立快照中进行。</span></li>
<li><span class="aigc">人定义意图、不变量、验收标准；Agent 生成候选变更，系统依据验证结果准入。</span></li>
<li><span class="aigc">人只看有意义的大步历史；机器保留细粒度操作和验证证据，供定位、重放、回退。</span></li>
</ul>
<h5>“出什么问题修好就行”</h5>
<ul>
<li>甚至“审计”可能也不是问题了：反正没有 Agent 能被开除、能坐牢</li>
<li><span class="aigc">这个设想成立的关键：<strong>错误能否在造成不可逆后果前被发现，修复是否足够便宜？</strong></span></li>
<li><span class="aigc">测试全绿只是已有验收条件通过。验证越强、恢复越便宜，越能放手让 Agent 大步前进。</span></li>
<li><span class="aigc">审计的重心可能转向：<strong>系统凭什么接受这个变更？缺失的约束是什么？</strong></span></li>
</ul>
</div>
<details><summary>附录 · 讲义原文｜错误代价变低，哪些责任仍然存在？</summary>
<p>再往前想，人看到的历史也许只保留有意义的大步变化，机器则保存更细的操作和验证证据。老师用“反正没有 Agent 能被开除、能坐牢，出什么问题修好就行”挑战以追责为中心的审计习惯：如果生成和修复都足够便宜，工程流程是否可以把更多精力放在正确性保障和恢复能力上？</p>
<p>这仍然取决于错误能否及时发现、后果是否可恢复，以及验收标准能覆盖多少真实要求。测试全绿说明已有检查通过了；如果“至少一人值班”从未写进要求或检查，就不能指望文件合并替我们保证它。人的责任会更多落在定义意图、不变量和完成标准上，系统则需要解释：它凭什么接受这次变化？</p>
<p>未来的项目管理也许会更像持续运行的并发控制与验证系统。要参与设计这样的系统，今天学习快照、分支、原子变更和数据库并发控制，恰恰是在积累能够向外推演的概念。</p>
</details>
</section>
</details>

## 来源与校订说明

- 蒋炎岩，南京大学《生成式软件工程》2026 秋，第 3 讲《版本管理 (1)》。[课程官网与课表](https://jyywiki.cn/GSE/2026/) · [原始讲义](https://jyywiki.cn/GSE/2026/lect3.md) · [官方幻灯片](https://jyywiki.cn/GSE/2026/slides3.html)（2026-12-27 核对）。课表同一项列有 [Lab1：个人数字助手](https://jyywiki.cn/GSE/2026/lab1.md)，实验页题为《实验 (1)：会成长的个人助手》，注明建议性质、不记分。这是官网关联，不是本片另有一段布置实验的口述。
- 录像：[软件仓库管理（03-Raw）](https://www.bilibili.com/video/BV1kybV6DE47/) · [作者合集](https://space.bilibili.com/202224425/lists/8942017?type=season)。原片为单 P，按标称 1:40:14 排时。公开字幕不可用；用音轨分窗识别、错位复识、疑段再辨，结合投影、终端和板书以自己的话译述，不是逐字字幕。时间取自原片，课件时间指能看到该页的位置，不一定是第一次翻到的时刻。第 33 页取证于 1:39:59.5。末尾保留下课语，媒体实际轨长与标称时长相差不足一秒。
- 官网讲义与幻灯片依网站标明的 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/) 署名、非商业使用。课件原题、正文与原图随讲解编排，紫字保留课件标出的模型扩写，讲义按主题分放在附录；补充了读图说明、校注与替代文字。第 2、9、22 页三篇文献的原链分别遇到访问拒绝或证书问题，保留原标目，不挂未核通的链接。
- 网站许可不外推到录像、第三方图文、软件或模型输出。课堂画面仅为解释相应现象摘取局部，小字择要转写，省略处以“节略”等标明。涉及凭据及可能丢失改动的操作，只说明问题和后果，不提供执行流程。老师的推测、工具的自述与终端或录音中能独立观察的结果分开记录。
- 校注核对：[Apache Subversion 功能说明](https://subversion.apache.org/features.html) · Scott Chacon、Ben Straub，*Pro Git* [Git Objects](https://git-scm.com/book/en/v2/Git-Internals-Git-Objects)、[Packfiles](https://git-scm.com/book/en/v2/Git-Internals-Packfiles) · [C 的 main 与返回值](https://en.cppreference.com/w/c/language/main_function.html) · [GitHub 关联问题与合入条件](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/linking-a-pull-request-to-an-issue)。
