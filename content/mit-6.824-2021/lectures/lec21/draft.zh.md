---
source: MIT 6.824 Spring 2021 L21；bu41Qt9G5Qo 的英文原语言自动字幕
video: Lecture 21: Project Presentations · 98:00 · MIT 6.824: Distributed Systems · 2021-05-20 上传
license: 视频元数据标为 Creative Commons Attribution license (reuse allowed)，未给出具体版本；本页为中文逐段整理
status: 已顺序读完全部 2829 条字幕；逐段对照原片，选取 118 个投影片、终端与演示画面；未核音、未运行项目。可见结果、口述数据和扩展估计分开说明。
---

# 项目展示：从一张选票到一个游戏房间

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

五个选民，三个计票者。停掉一个计票进程，屏幕上还会不会出现胜者？这是一开始的演示。一个半小时后，最后一组已经讲完，大家又回到这次投票，问的是另一个问题：每个人交来的真是一张合法的票吗？

> **怎样看这八组展示**　正文按课堂顺序译述，图旁为编者读图。投影片上的设计、演示这一次的结果和问答里承认的限制，是三种不同的证据。屏幕下方时间可直达原片；小节时间按话题划分。当天的 AnalogicFS 另作[独立阅读](#/c/mit-6.824-2021/lec/lec21?v=materials)，没有算成第九个项目。

## 项目一 · 怎样只让计票者知道总数？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 私人电子投票：两个不同的攻击面

第一组把项目题目写作 *Distributed Private Electronic Voting*。项目想解决的是网络投票中的选民隐私：疫情期间，远程投票很有吸引力，但不能让计票者轻易知道每个人投了什么。

<section class="lecture-slide rag-ppt" id="s0023" aria-labelledby="s0023-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0023-original" title="项目投影片 00:23 · 投票系统的题目包含两个要求"><img src="assets/screen/mit-6824-21-t0023.webp" width="1450" height="381" alt="项目投影片 00:23：投影片题名 Distributed Private Electronic Voting。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=23" title="从 00:23 打开原片（新标签页，原站可能有声音）" aria-label="从 00:23 打开原片（新标签页，原站可能有声音）"><time>00:23</time></a></div></header>
<div>
<h4 id="s0023-title">投票系统的题目包含两个要求</h4>
<p>Distributed 说的是把计票责任分散，Private 说的是每台机器能知道什么。紧接着的两张故障图会把这两件事拆开。</p>
</div>
</div>
</div>
</section>

最朴素的方案是所有选民把票交给一个计票服务器。服务器需要检查每人最多投一次，再计算胜者。即使传输被加密，服务器在处理时仍可能把选民身份与选票联系起来。

<section class="lecture-slide rag-ppt" id="s0093" aria-labelledby="s0093-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0093-original" title="项目投影片 01:33 · 先把五张票都给一个人"><img src="assets/screen/mit-6824-21-t0093.webp" width="1720" height="963" alt="项目投影片 01:33：五个选民把票发给一台计票服务器，由它输出胜者。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=93" title="从 01:33 打开原片（新标签页，原站可能有声音）" aria-label="从 01:33 打开原片（新标签页，原站可能有声音）"><time>01:33</time></a></div></header>
<div>
<h4 id="s0093-title">先把五张票都给一个人</h4>
<p>沿 V1 到 V5 的箭头走，所有 vote 都先进入 VC，最后只输出一个 Winner。若统计只需要胜者，为什么中间的人还看到了全部选择？</p>
</div>
</div>
</div>
</section>

项目允许攻击者做两件事：让服务器发生 fail-stop 故障，以及被动窥探计票服务器；**不处理服务器或选民主动偏离协议的拜占庭行为**。报告者明确承认，这个假设是否足以用于真实选举是另一个问题。

<section class="lecture-slide rag-ppt" id="s0118" aria-labelledby="s0118-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0118-original" title="项目投影片 01:58 · 红叉画在唯一的 VC 上"><img src="assets/screen/mit-6824-21-t0118.webp" width="1720" height="963" alt="项目投影片 01:58：单一计票者被红叉盖住，右侧不再有胜者。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=118" title="从 01:58 打开原片（新标签页，原站可能有声音）" aria-label="从 01:58 打开原片（新标签页，原站可能有声音）"><time>01:58</time></a></div></header>
<div>
<h4 id="s0118-title">红叉画在唯一的 VC 上</h4>
<p>服务器一旦停机，所有路径都断在同一点。图中失去的不只是一个副本，而是唯一能给出结果的角色。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0151" aria-labelledby="s0151-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0151-original" title="项目投影片 02:31 · 服务器还工作，也可能出了问题"><img src="assets/screen/mit-6824-21-t0151.webp" width="1720" height="963" alt="项目投影片 02:31：计票服务器被标红，仍有箭头通往胜者。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=151" title="从 02:31 打开原片（新标签页，原站可能有声音）" aria-label="从 02:31 打开原片（新标签页，原站可能有声音）"><time>02:31</time></a></div></header>
<div>
<h4 id="s0151-title">服务器还工作，也可能出了问题</h4>
<p>这一次 Winner 仍能出现。VC 变成红色，代表有人能观察其状态；结果算对和单票保密是两项检查。</p>
</div>
</div>
</div>
</section>

先处理崩溃：让多个计票者各自收到所有选票，任何一个活着就能计票。但是，这会扩大隐私暴露面——只要窥探其中一个，就可能知道所有选民的选择。因此，还需要改变每台服务器收到的内容。

<section class="lecture-slide rag-ppt" id="s0171" aria-labelledby="s0171-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0171-original" title="项目投影片 02:51 · 换成三位计票者"><img src="assets/screen/mit-6824-21-t0171.webp" width="1720" height="963" alt="项目投影片 02:51：五个选民与三个计票者分列左右。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=171" title="从 02:51 打开原片（新标签页，原站可能有声音）" aria-label="从 02:51 打开原片（新标签页，原站可能有声音）"><time>02:51</time></a></div></header>
<div>
<h4 id="s0171-title">换成三位计票者</h4>
<p>左边还是五名选民，右边成了 VC1、VC2、VC3。先只数角色，不要把投票人数五当成门槛参数里的 n。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–05:00 从完整选票改为 Shamir 秘密份额

<section class="lecture-slide rag-ppt" id="s0182" aria-labelledby="s0182-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0182-original" title="项目投影片 03:02 · 第一种复制：每台都拿整票"><img src="assets/screen/mit-6824-21-t0182.webp" width="1720" height="963" alt="项目投影片 03:02：五名选民向三台计票者分别传送整票。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=182" title="从 03:02 打开原片（新标签页，原站可能有声音）" aria-label="从 03:02 打开原片（新标签页，原站可能有声音）"><time>03:02</time></a></div></header>
<div>
<h4 id="s0182-title">第一种复制：每台都拿整票</h4>
<p>看交叉线上的 vote。只要任一计票者拿到五人的完整输入，它就能独自计票。这还不是稍后的门槛方案。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0193" aria-labelledby="s0193-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0193-original" title="项目投影片 03:13 · 停掉两台，第三台还能给答案"><img src="assets/screen/mit-6824-21-t0193.webp" width="1720" height="963" alt="项目投影片 03:13：在整票模型里 VC1、VC2 停机，VC3 仍输出胜者。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=193" title="从 03:13 打开原片（新标签页，原站可能有声音）" aria-label="从 03:13 打开原片（新标签页，原站可能有声音）"><time>03:13</time></a></div></header>
<div>
<h4 id="s0193-title">停掉两台，第三台还能给答案</h4>
<p>上面两个红叉与下方的 Winner 箭头同时出现。这演示的是整票复制的可用性，不能把“两台可停”套给后面 k 等于 2 的配置。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0215" aria-labelledby="s0215-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0215-original" title="项目投影片 03:35 · 把故障换成被观察"><img src="assets/screen/mit-6824-21-t0215.webp" width="1720" height="963" alt="项目投影片 03:35：第一位计票者被标红，输入仍是完整选票。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=215" title="从 03:35 打开原片（新标签页，原站可能有声音）" aria-label="从 03:35 打开原片（新标签页，原站可能有声音）"><time>03:35</time></a></div></header>
<div>
<h4 id="s0215-title">把故障换成被观察</h4>
<p>第一位计票者变色，仍接收所有人的投票。只增加副本会增加能看见每张完整选票的位置，下一页才改变消息内容。</p>
</div>
</div>
</div>
</section>

项目借助 Shamir secret sharing。选票暂时只有 0 和 1 两个值；选民把票拆成 $n$ 个份额，重建门槛为 $k$。单个份额看起来随机，不足 $k$ 个份额不泄露原值，收集至少 $k$ 个才能恢复秘密。展示把这个密码学原语作为黑盒，没有推导多项式插值。

<section class="lecture-slide rag-ppt" id="s0250" aria-labelledby="s0250-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0250-original" title="项目投影片 04:10 · 一张票拆成 n 份"><img src="assets/screen/mit-6824-21-t0250.webp" width="1720" height="963" alt="项目投影片 04:10：投票值经过秘密分享得到多个份额。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=250" title="从 04:10 打开原片（新标签页，原站可能有声音）" aria-label="从 04:10 打开原片（新标签页，原站可能有声音）"><time>04:10</time></a></div></header>
<div>
<h4 id="s0250-title">一张票拆成 n 份</h4>
<p>左边只有一个二值 v，中间黑框写 Shamir Secret Sharing，下面是 n、k。右侧分出的 n 个 part 送往不同位置，k 是恢复需要的数量。</p>
</div>
</div>
</div>
</section>

实际计票不是先恢复每张票。每个选民把不同份额发给不同计票服务器；服务器收齐选民的份额后，在自己的位置把这些份额相加，再向其他计票者发送这个局部和。被交换的是**总票数的份额**，不是某个选民的完整投票。

<section class="lecture-slide rag-ppt" id="s0278" aria-labelledby="s0278-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0278-original" title="项目投影片 04:38 · 同一张连线图，传的东西变了"><img src="assets/screen/mit-6824-21-t0278.webp" width="1720" height="963" alt="项目投影片 04:38：选民连到三个计票者，连线改标 part。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=278" title="从 04:38 打开原片（新标签页，原站可能有声音）" aria-label="从 04:38 打开原片（新标签页，原站可能有声音）"><time>04:38</time></a></div></header>
<div>
<h4 id="s0278-title">同一张连线图，传的东西变了</h4>
<p>和 03:02 比，连线上不再是整张 vote，而是紫色 part。要沿某一个接收端看它从各个选民那里得到的对应份额。</p>
</div>
</div>
</div>
</section>

报告者强调，单个局部和仍不直接暴露各个选民的票。随后由足够多的局部和恢复总票数，从而把“能算出谁赢”和“能还原每个人投给谁”分开。

<section class="lecture-slide rag-ppt" id="s0298" aria-labelledby="s0298-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0298-original" title="项目投影片 04:58 · 计票者先做本地求和"><img src="assets/screen/mit-6824-21-t0298.webp" width="1720" height="963" alt="项目投影片 04:58：计票者 a 汇总各人的第 a 份，通过虚线发出局部和。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=298" title="从 04:58 打开原片（新标签页，原站可能有声音）" aria-label="从 04:58 打开原片（新标签页，原站可能有声音）"><time>04:58</time></a></div></header>
<div>
<h4 id="s0298-title">计票者先做本地求和</h4>
<p>绿色框代表第 a 个计票者。左边各行都选取第 a 份，右边蓝框才是这几项加起来的局部和。向其他计票者转发的是蓝框。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）">05:00</a>–07:00 重试与持久化必须保持同一次分享

拿到 $k$ 个局部和后，计票者恢复投给 1 的总人数，与选民数的一半比较，决定胜者。画面与口述都只给出大于和小于一半的分支，没有说明平票规则。

<section class="lecture-slide rag-ppt" id="s0328" aria-labelledby="s0328-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0328-original" title="项目投影片 05:28 · 门槛和多数票，分母不一样"><img src="assets/screen/mit-6824-21-t0328.webp" width="1720" height="963" alt="项目投影片 05:28：计票者收到 k 个和后重建总数，右下列出二选一判胜规则。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=328" title="从 05:28 打开原片（新标签页，原站可能有声音）" aria-label="从 05:28 打开原片（新标签页，原站可能有声音）"><time>05:28</time></a></div></header>
<div>
<h4 id="s0328-title">门槛和多数票，分母不一样</h4>
<p>左边输入的是 k 个局部和；右边判胜却要拿恢复后的总和与选民人数的一半比。屏幕只有大于和小于两行，没有等号分支。</p>
</div>
</div>
</div>
</section>

这一流程依赖选民和计票者诚实执行协议。选民确实提供合法的 0/1 选票，各份额也来自同一份分享；本实现没有证明这些条件的机制。

<section class="lecture-slide rag-ppt" id="s0353" aria-labelledby="s0353-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0353-original" title="项目投影片 05:53 · 放大右侧的前提"><img src="assets/screen/mit-6824-21-t0353.webp" width="1720" height="963" alt="项目投影片 05:53：投票图右侧要求选民和计票者遵循协议。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=353" title="从 05:53 打开原片（新标签页，原站可能有声音）" aria-label="从 05:53 打开原片（新标签页，原站可能有声音）"><time>05:53</time></a></div></header>
<div>
<h4 id="s0353-title">放大右侧的前提</h4>
<p>well behaved 后括号写的是 follow protocol。这句话限定了覆盖范围，和 93 分钟处回到投票的追问要一起读。</p>
</div>
</div>
</div>
</section>

对不可靠网络，RPC 会周期性重发，直到收到确认。对选民故障，需要持久化选票以及已经生成的份额：重启后若重新随机生成一套，再把新旧份额混发给不同计票者，重建正确性就会失去基础。对计票者故障，$n$ 个服务器中保留 $k$ 个即可，因此可容忍 $n-k$ 个计票服务器崩溃。

<section class="lecture-slide rag-ppt" id="s0374" aria-labelledby="s0374-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0374-original" title="项目投影片 06:14 · 红色 ACK 是给谁的"><img src="assets/screen/mit-6824-21-t0374.webp" width="1720" height="963" alt="项目投影片 06:14：不可靠网络示意中两条红色确认路径，页脚说明定期重发 RPC。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=374" title="从 06:14 打开原片（新标签页，原站可能有声音）" aria-label="从 06:14 打开原片（新标签页，原站可能有声音）"><time>06:14</time></a></div></header>
<div>
<h4 id="s0374-title">红色 ACK 是给谁的</h4>
<p>两处返回箭头表示接收确认。未见确认时周期性重发，能处理部分消息丢失；确认本身没有给出重启后还记得什么。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0394" aria-labelledby="s0394-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0394-original" title="项目投影片 06:34 · 为什么持久化要放在选民身边"><img src="assets/screen/mit-6824-21-t0394.webp" width="1720" height="963" alt="项目投影片 06:34：选民旁新增持久化存储，页脚同时写 parts 和 vote。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=394" title="从 06:34 打开原片（新标签页，原站可能有声音）" aria-label="从 06:34 打开原片（新标签页，原站可能有声音）"><time>06:34</time></a></div></header>
<div>
<h4 id="s0394-title">为什么持久化要放在选民身边</h4>
<p>左上 Persister 连到第一名选民。原票之外还要保留那次生成的份额，否则一部分接收者持有旧份额、另一部分持有新份额。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0415" aria-labelledby="s0415-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0415-original" title="项目投影片 06:55 · 三位计票者中停一位"><img src="assets/screen/mit-6824-21-t0415.webp" width="1720" height="963" alt="项目投影片 06:55：计票者故障页标出允许 n 减 k 次崩溃。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=415" title="从 06:55 打开原片（新标签页，原站可能有声音）" aria-label="从 06:55 打开原片（新标签页，原站可能有声音）"><time>06:55</time></a></div></header>
<div>
<h4 id="s0415-title">三位计票者中停一位</h4>
<p>中间一台被叉掉，仍有两条求和路径。下方给出的上限是 n−k；演示把这两个参数分别设成 3 和 2。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）">07:00</a>–08:00 投票演示

切到示例测试。配置里有三个计票者、五个选民，门槛 $k=2$。报告者说网络设为不可靠。先把模拟故障的两行注释掉，看正常计票。

<section class="lecture-slide rag-ppt" id="s0442" aria-labelledby="s0442-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0442-original" title="演示代码 07:22 · 第一次先不制造停机"><img src="assets/screen/mit-6824-21-t0442.webp" width="990" height="542" alt="演示代码 07:22：测试代码中三台计票者、五名选民、门槛二，停机注入暂未启用。" /></figure>
<div><span>演示代码</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=442" title="从 07:22 打开原片（新标签页，原站可能有声音）" aria-label="从 07:22 打开原片（新标签页，原站可能有声音）"><time>07:22</time></a></div></header>
<div>
<h4 id="s0442-title">第一次先不制造停机</h4>
<p>makeConfig 一行依次可见 3、5、2 和测试票组。randomServer 和 crashCounter 两行开头是注释，随后才调用 startVoting。</p>
</div>
</div>
</div>
</section>

第一轮，终端打印选票 `0 0 1 1 1`，三票为 1，胜者是 1。

<section class="lecture-slide rag-ppt" id="s0448" aria-labelledby="s0448-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0448-original" title="课堂演示 07:28 · 第一次：从票数复算胜者"><img src="assets/screen/mit-6824-21-t0448.webp" width="412" height="78" alt="课堂演示 07:28：终端显示 0 0 1 1 1、胜者 1 与 PASS。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=448" title="从 07:28 打开原片（新标签页，原站可能有声音）" aria-label="从 07:28 打开原片（新标签页，原站可能有声音）"><time>07:28</time></a></div></header>
<div>
<h4 id="s0448-title">第一次：从票数复算胜者</h4>
<p>五个数里后三个为 1，3 大于 5/2；下面是 winner 为 1 和 PASS。末行的秒数是本次测试运行时间，不是系统吞吐量。</p>
</div>
</div>
</div>
</section>

再把随机挑一台计票者、让它崩溃的两行代码启用。因为还有两个计票者，预期仍能计票。这次终端打印 `0 1 1 1 0`，同样是三票为 1，胜者仍是 1。

<section class="lecture-slide rag-ppt" id="s0460" aria-labelledby="s0460-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0460-original" title="演示代码 07:40 · 第二次先停一台，再启动投票"><img src="assets/screen/mit-6824-21-t0460.webp" width="978" height="393" alt="演示代码 07:40：代码启用了随机计票者故障，再执行启动、取结果和清理。" /></figure>
<div><span>演示代码</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=460" title="从 07:40 打开原片（新标签页，原站可能有声音）" aria-label="从 07:40 打开原片（新标签页，原站可能有声音）"><time>07:40</time></a></div></header>
<div>
<h4 id="s0460-title">第二次先停一台，再启动投票</h4>
<p>197、198 行不再有注释号，先选 randomServer 再调用 crashCounter。故障注入在 startVoting 之前，并非在已完成一半的投票中途切断。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0467" aria-labelledby="s0467-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0467-original" title="课堂演示 07:47 · 第二次有故障，输入也换了"><img src="assets/screen/mit-6824-21-t0467.webp" width="412" height="81" alt="课堂演示 07:47：第二次显示 0 1 1 1 0、胜者 1 与 PASS。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=467" title="从 07:47 打开原片（新标签页，原站可能有声音）" aria-label="从 07:47 打开原片（新标签页，原站可能有声音）"><time>07:47</time></a></div></header>
<div>
<h4 id="s0467-title">第二次有故障，输入也换了</h4>
<p>这回中间三张为 1，首尾是 0。重新数一遍，还是三比二；屏幕再次打印胜者 1 和 PASS。</p>
</div>
</div>
</div>
</section>

**读图校注：** 两次程序都重新产生了测试选票，恰好总数相同，并不是固定同一组选票重放。屏幕打印单票是测试程序展示输入，不表示每台计票服务器都收到整票。

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–10:30 问答：测了什么，课程知识用在哪里

提问者关心测试范围和性能数据。回答是已经编写测试套件，覆盖不同选民数、计票者数、选民故障和服务器故障，但没有性能测量。报告者表示可以提供 GitHub 链接；字幕本身没有可定位仓库地址。

另一问是，除了测试框架，还用到了哪些分布式系统思想？小组解释，最初的投票方案来自密码学课程作业，这次重点是从网络和故障角度重审它：发生重试、选民重启、计票者故障时，原有密码学流程还能否正确运行。网络分区没有单独展开，其影响被类比为相关计票者不可达。主持人因时间限制结束这一组，转向私人统计。

## 项目二 · 私人数据怎样汇成统计结果？

<span class="lecture-point" id="t0630" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=630" title="从 10:30 打开原片（新标签页，原站可能有声音）">10:30</a>–13:00 Sys 私人聚合统计：输入保密还不够

第二个项目收集聚合统计。标题页把项目写作 **Sys**，不是字幕里的 `sis`。报告者希望同时讨论恶意客户端、服务器及密码学工具，包括多方计算、零知识证明，以及广播这样的分布式通信机制。

<section class="lecture-slide rag-ppt" id="s0650" aria-labelledby="s0650-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0650-original" title="项目投影片 10:50 · 第二组把三个目标写进题名"><img src="assets/screen/mit-6824-21-t0650.webp" width="1607" height="382" alt="项目投影片 10:50：标题为 Sys: A secure, reliable, scalable private analytics system。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=650" title="从 10:50 打开原片（新标签页，原站可能有声音）" aria-label="从 10:50 打开原片（新标签页，原站可能有声音）"><time>10:50</time></a></div></header>
<div>
<h4 id="s0650-title">第二组把三个目标写进题名</h4>
<p>原页写作 Sys，接着是 secure、reliable、scalable。别把这三个形容词都当成演示结果：后面会分别加上输入检查、复制和并行。</p>
</div>
</div>
</div>
</section>

先把问题简化为求和。服务器维护一个键值表，键是统计项索引，值是若干总和；客户端有身份（举例是 IP 地址）、要更新的统计项，以及私有输入。直接提交会同时泄露三者。

<section class="lecture-slide rag-ppt" id="s0710" aria-labelledby="s0710-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0710-original" title="项目投影片 11:50 · 求的不是一个无名总数"><img src="assets/screen/mit-6824-21-t0710.webp" width="1720" height="914" alt="项目投影片 11:50：两位客户端给出统计项编号与三元输入，右端按键存储总和。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=710" title="从 11:50 打开原片（新标签页，原站可能有声音）" aria-label="从 11:50 打开原片（新标签页，原站可能有声音）"><time>11:50</time></a></div></header>
<div>
<h4 id="s0710-title">求的不是一个无名总数</h4>
<p>橙色的 2、9 是不同的统计项，绿色向量才是要贡献的值。右上 key / sum 两列说明每个索引有自己的一组累加器。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0727" aria-labelledby="s0727-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0727-original" title="项目投影片 12:07 · 把三种可见信息标出来"><img src="assets/screen/mit-6824-21-t0727.webp" width="1720" height="914" alt="项目投影片 12:07：单服务器旁标出同时获知身份、索引和输入的问题。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=727" title="从 12:07 打开原片（新标签页，原站可能有声音）" aria-label="从 12:07 打开原片（新标签页，原站可能有声音）"><time>12:07</time></a></div></header>
<div>
<h4 id="s0727-title">把三种可见信息标出来</h4>
<p>下方把 identity、index、input 并排列出。按原样发给服务器，它既知道请求从哪来，又知道更新哪一行和具体输入。</p>
</div>
</div>
</div>
</section>

下一步引入两个不串通的服务器。客户端把输入秘密分享，服务器分别计算局部键值表，再合并恢复全局总和。在至少一个服务器诚实的假设下，不再暴露每个客户端的输入，只暴露统计和。然而，服务器仍能看见“哪个身份更新了哪个统计项”，这本身就可能敏感。

<section class="lecture-slide rag-ppt" id="s0748" aria-labelledby="s0748-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0748-original" title="项目投影片 12:28 · 一个输入改走两路"><img src="assets/screen/mit-6824-21-t0748.webp" width="1720" height="914" alt="项目投影片 12:28：同一客户端的更新分为两份，分别进入两个局部表。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=748" title="从 12:28 打开原片（新标签页，原站可能有声音）" aria-label="从 12:28 打开原片（新标签页，原站可能有声音）"><time>12:28</time></a></div></header>
<div>
<h4 id="s0748-title">一个输入改走两路</h4>
<p>黄、蓝两色分别走向上下两台聚合服务器。每台保留自己的表，不要求任意一台单独还原一人的输入。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0778" aria-labelledby="s0778-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0778-original" title="项目投影片 12:58 · 隐藏输入后还剩什么"><img src="assets/screen/mit-6824-21-t0778.webp" width="1720" height="914" alt="项目投影片 12:58：合并总和后仍暴露身份与统计项之间的关联。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=778" title="从 12:58 打开原片（新标签页，原站可能有声音）" aria-label="从 12:58 打开原片（新标签页，原站可能有声音）"><time>12:58</time></a></div></header>
<div>
<h4 id="s0778-title">隐藏输入后还剩什么</h4>
<p>两张局部表在右边汇合。页脚已经把 input 换成 sum，却仍列着 identity 和 index：仅知道某人更新哪一项，有时就足够敏感。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0780" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=780" title="从 13:00 打开原片（新标签页，原站可能有声音）">13:00</a>–15:00 代理切断身份联系，证明限制非法输入

为了把身份和索引分开，每个服务器获得自己的加密公钥；客户端将对应份额加密后，广播给中间代理，由代理转交目标服务器。代理知道发送者和部分时间信息，却不能解密份额；服务器知道统计项、总和及转发时序，但不直接接收客户端连接。

<section class="lecture-slide rag-ppt" id="s0815" aria-labelledby="s0815-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0815-original" title="项目投影片 13:35 · 中间加一层转发"><img src="assets/screen/mit-6824-21-t0815.webp" width="1720" height="914" alt="项目投影片 13:35：两条消息可通过不同代理到达两台服务器。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=815" title="从 13:35 打开原片（新标签页，原站可能有声音）" aria-label="从 13:35 打开原片（新标签页，原站可能有声音）"><time>13:35</time></a></div></header>
<div>
<h4 id="s0815-title">中间加一层转发</h4>
<p>跟着左右两种颜色看：客户端先把分别封装的消息交给中间的代理组，再转给两台目的服务器。每条交叉线只是路由关系。</p>
</div>
</div>
</div>
</section>

报告者的关键限定是：**不能让代理与服务器同时落入能关联两侧信息的攻击者手中**。匿名性还保留时间信息泄露，并非消除所有可关联信号。

<section class="lecture-slide rag-ppt" id="s0843" aria-labelledby="s0843-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0843-original" title="项目投影片 14:03 · 把两行 learn 对起来读"><img src="assets/screen/mit-6824-21-t0843.webp" width="1720" height="914" alt="项目投影片 14:03：代理和服务器各自可见的信息分列在图下。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=843" title="从 14:03 打开原片（新标签页，原站可能有声音）" aria-label="从 14:03 打开原片（新标签页，原站可能有声音）"><time>14:03</time></a></div></header>
<div>
<h4 id="s0843-title">把两行 learn 对起来读</h4>
<p>代理一侧是身份、时机；聚合端一侧是时机、索引、总和。时机出现在两边，所以这里不能读成“完全看不到访问模式”。</p>
</div>
</div>
</div>
</section>

匿名输入又带来完整性问题：系统只想接收 0 或 1，恶意用户却可能秘密提交十亿，使总和失真。于是客户端还生成关于份额的零知识证明，服务器交互验证这些份额能否重建为合法输入，而不获知输入具体是什么。

<section class="lecture-slide rag-ppt" id="s0876" aria-labelledby="s0876-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0876-original" title="项目投影片 14:36 · 哪怕输入是秘密，也得检查是否合法"><img src="assets/screen/mit-6824-21-t0876.webp" width="1720" height="914" alt="项目投影片 14:36：不合要求的红色输入传播到汇总表，页脚指出客户端可能给出错误输入。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=876" title="从 14:36 打开原片（新标签页，原站可能有声音）" aria-label="从 14:36 打开原片（新标签页，原站可能有声音）"><time>14:36</time></a></div></header>
<div>
<h4 id="s0876-title">哪怕输入是秘密，也得检查是否合法</h4>
<p>红色一直延伸到右端结果表。输入隐藏以后，单纯加起来不保证每一项都符合二值约定。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–17:00 复制和并行是设计方向，尚未全部实现

<section class="lecture-slide rag-ppt" id="s0924" aria-labelledby="s0924-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0924-original" title="项目投影片 15:24 · 新增的是合法性条件"><img src="assets/screen/mit-6824-21-t0924.webp" width="1720" height="914" alt="项目投影片 15:24：带证明的输入被标为格式合法，代理与服务器的可见信息不变。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=924" title="从 15:24 打开原片（新标签页，原站可能有声音）" aria-label="从 15:24 打开原片（新标签页，原站可能有声音）"><time>15:24</time></a></div></header>
<div>
<h4 id="s0924-title">新增的是合法性条件</h4>
<p>客户端的两份消息都带上了标记，底部新增 Only well-formed inputs。它针对能否纳入求和，不是身份认证，也没有增加存储副本。</p>
</div>
</div>
</div>
</section>

证明检查解决的是非法输入，不能避免服务器崩溃。由于恢复统计需要两个服务器的局部表，任何一侧丢失都成问题。报告者提出可用 Raft 式或主备式复制提高可靠性。

<section class="lecture-slide rag-ppt" id="s0936" aria-labelledby="s0936-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0936-original" title="项目投影片 15:36 · 证明通过以后，服务器还会坏"><img src="assets/screen/mit-6824-21-t0936.webp" width="1720" height="914" alt="项目投影片 15:36：两台聚合端之一故障，图下注明服务器可能崩溃并丢失数据。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=936" title="从 15:36 打开原片（新标签页，原站可能有声音）" aria-label="从 15:36 打开原片（新标签页，原站可能有声音）"><time>15:36</time></a></div></header>
<div>
<h4 id="s0936-title">证明通过以后，服务器还会坏</h4>
<p>下方的聚合端被失效图标覆盖。另一份局部表仍在，代理也在，但右侧完整统计所需的另一份状态已经缺失。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s0960" aria-labelledby="s0960-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0960-original" title="项目投影片 16:00 · 可靠性方案：分别复制两端"><img src="assets/screen/mit-6824-21-t0960.webp" width="1720" height="914" alt="项目投影片 16:00：两侧聚合端各画出多个副本，提出性能疑问。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）" aria-label="从 16:00 打开原片（新标签页，原站可能有声音）"><time>16:00</time></a></div></header>
<div>
<h4 id="s0960-title">可靠性方案：分别复制两端</h4>
<p>右侧两台单机都画成了一叠，而不是把上下两表合给同一个角色。页脚随即转向下一个问题：这样做还能有好性能吗？</p>
</div>
</div>
</div>
</section>

吞吐方面，可由代理对输入做哈希分区，让多台服务器并行验证证明并聚合，最后以类似 reduce 的步骤合并中间结果。

<section class="lecture-slide rag-ppt" id="s0985" aria-labelledby="s0985-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0985-original" title="项目投影片 16:25 · 并行方案：再按输入分工"><img src="assets/screen/mit-6824-21-t0985.webp" width="1720" height="914" alt="项目投影片 16:25：右侧出现四组处理节点，页脚询问是否都已经实现。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=985" title="从 16:25 打开原片（新标签页，原站可能有声音）" aria-label="从 16:25 打开原片（新标签页，原站可能有声音）"><time>16:25</time></a></div></header>
<div>
<h4 id="s0985-title">并行方案：再按输入分工</h4>
<p>上下两路进一步拆成多组，右侧箭头汇到一张统计表。这里的关键小字是“截止前能否把这些全部做完？”报告者的回答是否定的。</p>
</div>
</div>
</div>
</section>

随后报告者主动区分了方案和实现：截止展示时间，**复制和并行版本尚未完成**。接下来演示的是不复制、不并行的版本，用 Rust 实现。不能把前面的完整设计图当成所有功能已经落地。

<section class="lecture-slide rag-ppt" id="s0996" aria-labelledby="s0996-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0996-original" title="项目投影片 16:36 · 演示的是哪一个版本"><img src="assets/screen/mit-6824-21-t0996.webp" width="1286" height="514" alt="项目投影片 16:36：演示页明确标注未复制、未并行。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=996" title="从 16:36 打开原片（新标签页，原站可能有声音）" aria-label="从 16:36 打开原片（新标签页，原站可能有声音）"><time>16:36</time></a></div></header>
<div>
<h4 id="s0996-title">演示的是哪一个版本</h4>
<p>DEMO 下的括号明写 Non-replicated, non-parallel。把这行与上一页的叠放机器对照，就知道哪些还不能计入原型的能力。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）">17:00</a>–19:00 演示与可靠性问答

先看右边两个终端，分别启动两台聚合服务器，再接上中间两个代理。报告者在左边的终端模拟一千个诚实客户端。客户端生成输入份额和证明，代理转发，服务器验证后接收输入。

<section class="lecture-slide rag-ppt" id="s1031" aria-labelledby="s1031-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1031-original" title="课堂演示 17:11 · 两台代理、两个不同的聚合端"><img src="assets/screen/mit-6824-21-t1031.webp" width="947" height="687" alt="课堂演示 17:11：四个终端窗格列出两个代理与相同的两个目的端。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1031" title="从 17:11 打开原片（新标签页，原站可能有声音）" aria-label="从 17:11 打开原片（新标签页，原站可能有声音）"><time>17:11</time></a></div></header>
<div>
<h4 id="s1031-title">两台代理、两个不同的聚合端</h4>
<p>代理 0 与 1 分别监听 8080 和 8081；两处 Proxying to 都列出 8082 与 8084。它们各自都能往两个聚合端转发。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1036" aria-labelledby="s1036-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1036-original" title="课堂演示 17:16 · 左端开始发一千份输入"><img src="assets/screen/mit-6824-21-t1036.webp" width="1269" height="191" alt="课堂演示 17:16：客户端开始发送一千份输入，旁边是代理的转发信息。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1036" title="从 17:16 打开原片（新标签页，原站可能有声音）" aria-label="从 17:16 打开原片（新标签页，原站可能有声音）"><time>17:16</time></a></div></header>
<div>
<h4 id="s1036-title">左端开始发一千份输入</h4>
<p>左边的客户端正在运行，明确打印 Sending 1000 inputs，右边是代理配置。这里数的是输入条数，不是每秒处理条数。</p>
</div>
</div>
</div>
</section>

**演示边界：** 终端能看见 `Sending 1000 inputs` 和两路 `Accepted input`。将来组合两张局部表得到总和，是报告者接下来解释的步骤；这几帧没有展示一张可以逐项核算的最终全局表。

<section class="lecture-slide rag-ppt" id="s1042" aria-labelledby="s1042-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1042-original" title="课堂演示 17:22 · 两张表分别接收"><img src="assets/screen/mit-6824-21-t1042.webp" width="916" height="1004" alt="课堂演示 17:22：中间两个代理窗口与右侧两组持续刷新的接受记录。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1042" title="从 17:22 打开原片（新标签页，原站可能有声音）" aria-label="从 17:22 打开原片（新标签页，原站可能有声音）"><time>17:22</time></a></div></header>
<div>
<h4 id="s1042-title">两张表分别接收</h4>
<p>右上、右下各自出现多行 Accepted input 与索引。这里能看到接收过程，不能从一行 Accepted 推断所有异常输入都会被拒绝。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1048" aria-labelledby="s1048-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1048-original" title="课堂演示 17:28 · 演示终端也有时间，但不是 EC2 的数字"><img src="assets/screen/mit-6824-21-t1048.webp" width="632" height="158" alt="课堂演示 17:28：本地客户端显示一千份输入以及约 10.93 秒的耗时。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1048" title="从 17:28 打开原片（新标签页，原站可能有声音）" aria-label="从 17:28 打开原片（新标签页，原站可能有声音）"><time>17:28</time></a></div></header>
<div>
<h4 id="s1048-title">演示终端也有时间，但不是 EC2 的数字</h4>
<p>本次客户端显示 Time elapsed 约 10.93 秒。它包含客户端这批工作；稍后谈到的四核每秒约一千次来自另一场服务端测量，不能把二者拼成一次基准。</p>
</div>
</div>
</div>
</section>

问：当前实现能容忍哪些失败？答：客户端向所有代理广播，所以只要一个代理存活，消息仍可转发；两个代理可容忍一个失败。但两个聚合服务器尚未复制，任一服务器失效就无法重建数据。

问：只支持求和吗？答：实现目前只做求和；加法秘密分享原则上可支持线性函数，更复杂函数没有继续探索。报告者认为求和已经能覆盖很多统计需求，但没有给出应用覆盖率的实证调查。

<span class="lecture-point" id="t1140" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1140" title="从 19:00 打开原片（新标签页，原站可能有声音）">19:00</a>–21:30 性能口径与零知识证明的测试

报告者说，客户端生成份额和证明只需几毫秒以内，通信量为几 KB。服务端在 EC2 上做过测量，每个服务器只分配四核，以把更多核留给客户端负载生成；口述吞吐量约每秒一千次查询。

他又估计，如果每个逻辑服务器用二十台并行机器，可能接近每秒 22000 次查询。这是**扩展估计，不是刚才那个未并行实现的实测结果**；实验都在同一数据中心，也未反映跨地域延迟。

问：零知识证明如何真正写进代码？答：参考一篇论文，使用有限域库，按协议执行有限域运算；论文没有在字幕中被完整指认。问：怎样确认检查器有效？答：可以让恶意客户端提交坏证明，检查服务器是否拒绝；刚才演示只有诚实客户端，未展示这一负例。随后切换到协作编辑器。

## 项目三 · BukaDocs 如何合并两个编辑者的修改？

<span class="lecture-point" id="t1290" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1290" title="从 21:30 打开原片（新标签页，原站可能有声音）">21:30</a>–24:00 BukaDocs：同样的字符不是同一个操作

第三组的题名写作 **BukaDocs**。演示网页的左上角排成了 `Buka Docs`。自动字幕把名字识别成了好几种写法，这里按标题页统一。

<section class="lecture-slide rag-ppt" id="s1305" aria-labelledby="s1305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1305-original" title="项目投影片 21:45 · 先校正名字：BukaDocs"><img src="assets/screen/mit-6824-21-t1305.webp" width="1912" height="1068" alt="项目投影片 21:45：海龟围着 BukaDocs 项目标题。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1305" title="从 21:45 打开原片（新标签页，原站可能有声音）" aria-label="从 21:45 打开原片（新标签页，原站可能有声音）"><time>21:45</time></a></div></header>
<div>
<h4 id="s1305-title">先校正名字：BukaDocs</h4>
<p>题名由 Buka 和 Docs 连写。把四周的海龟留在图里，下一页就要用它们代替文档里的字符。</p>
</div>
</div>
</div>
</section>

问题是，不同节点按不同次序收到编辑 RPC，最终文档可能不同。项目使用 CRDT，让操作与字符具有全局唯一身份。报告用不同颜色海龟的增删说明：删除某只海龟，不能误删后来加入的另一只同类对象；两次“添加同一字符”也不是同一个操作。

<section class="lecture-slide rag-ppt" id="s1310" aria-labelledby="s1310-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1310-original" title="项目投影片 21:50 · 三个副本从同一状态开始"><img src="assets/screen/mit-6824-21-t1310.webp" width="1914" height="1073" alt="项目投影片 21:50：初始状态的三个副本各有一只海龟。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1310" title="从 21:50 打开原片（新标签页，原站可能有声音）" aria-label="从 21:50 打开原片（新标签页，原站可能有声音）"><time>21:50</time></a></div></header>
<div>
<h4 id="s1310-title">三个副本从同一状态开始</h4>
<p>三个圆各有一只相同的绿海龟。把它想成文档里已有的同一个字符。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1316" aria-labelledby="s1316-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1316-original" title="项目投影片 21:56 · 两次删、一次添"><img src="assets/screen/mit-6824-21-t1316.webp" width="1914" height="1073" alt="项目投影片 21:56：两个副本要删除原海龟，第三个副本要添加一只。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1316" title="从 21:56 打开原片（新标签页，原站可能有声音）" aria-label="从 21:56 打开原片（新标签页，原站可能有声音）"><time>21:56</time></a></div></header>
<div>
<h4 id="s1316-title">两次删、一次添</h4>
<p>上方两个人各做 Remove，下方的人做 Add。不要急着把三个动作当作整数加减，删除发生时本地怎样辨认对象也很重要。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1323" aria-labelledby="s1323-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1323-original" title="项目投影片 22:03 · 把各自的操作送出去"><img src="assets/screen/mit-6824-21-t1323.webp" width="1914" height="1073" alt="项目投影片 22:03：三个副本两两传递增删请求。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1323" title="从 22:03 打开原片（新标签页，原站可能有声音）" aria-label="从 22:03 打开原片（新标签页，原站可能有声音）"><time>22:03</time></a></div></header>
<div>
<h4 id="s1323-title">把各自的操作送出去</h4>
<p>每个圆都向另外两个圆发 RPC。箭头的端点相同，不代表被接收和应用的先后也相同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1330" aria-labelledby="s1330-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1330-original" title="项目投影片 22:10 · 一个圆剩一只，另外两个空了"><img src="assets/screen/mit-6824-21-t1330.webp" width="1914" height="1073" alt="项目投影片 22:10：三处次序不同，只有左上副本还显示一只绿海龟。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1330" title="从 22:10 打开原片（新标签页，原站可能有声音）" aria-label="从 22:10 打开原片（新标签页，原站可能有声音）"><time>22:10</time></a></div></header>
<div>
<h4 id="s1330-title">一个圆剩一只，另外两个空了</h4>
<p>左边先删两次再加，右边删、加、删，下方加、删、删。图上三种顺序最终得到两种画面，朴素的按外观删除会分歧。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1361" aria-labelledby="s1361-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1361-original" title="项目投影片 22:41 · 给新增对象另一种颜色"><img src="assets/screen/mit-6824-21-t1361.webp" width="1914" height="1073" alt="项目投影片 22:41：两种颜色把旧对象的删除和新对象的插入区别开来。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1361" title="从 22:41 打开原片（新标签页，原站可能有声音）" aria-label="从 22:41 打开原片（新标签页，原站可能有声音）"><time>22:41</time></a></div></header>
<div>
<h4 id="s1361-title">给新增对象另一种颜色</h4>
<p>Remove 指着绿色的旧对象，Add 送出去的是金色的新对象。颜色只是在演讲里演示唯一身份，并不要求文档真用颜色当键。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1384" aria-labelledby="s1384-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1384-original" title="项目投影片 23:04 · 这一次三个副本都只剩新对象"><img src="assets/screen/mit-6824-21-t1384.webp" width="1914" height="1073" alt="项目投影片 23:04：最终三个副本都只有金色海龟。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1384" title="从 23:04 打开原片（新标签页，原站可能有声音）" aria-label="从 23:04 打开原片（新标签页，原站可能有声音）"><time>23:04</time></a></div></header>
<div>
<h4 id="s1384-title">这一次三个副本都只剩新对象</h4>
<p>三只金色海龟不是额外三次插入，而是同一个新增对象在三份副本中的视图。</p>
</div>
</div>
</div>
</section>

这套序列结构的投影片明确写着 **LSEQ**，用可变长键给字符排序。先看 `ac`，一人加 `b` 得到 `abc`，另一人加 `d` 得到 `acd`。等两边都收到修改，希望得到的是 `abcd`。

<section class="lecture-slide rag-ppt" id="s1416" aria-labelledby="s1416-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1416-original" title="项目投影片 23:36 · 序列 CRDT 的名字可以核实"><img src="assets/screen/mit-6824-21-t1416.webp" width="1914" height="1073" alt="项目投影片 23:36：LSEQ 标题下的原始 ac 分别变成 abc 和 acd。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1416" title="从 23:36 打开原片（新标签页，原站可能有声音）" aria-label="从 23:36 打开原片（新标签页，原站可能有声音）"><time>23:36</time></a></div></header>
<div>
<h4 id="s1416-title">序列 CRDT 的名字可以核实</h4>
<p>标题是 LSEQ: sequence CRDT with variable-length-keys。上面的 ac 分成两条路：左边往中间加 b，右边在末尾加 d。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1421" aria-labelledby="s1421-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1421-original" title="项目投影片 23:41 · 别把两份整文档当成二选一"><img src="assets/screen/mit-6824-21-t1421.webp" width="1914" height="1073" alt="项目投影片 23:41：两条编辑路径在下方汇合成 abcd。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1421" title="从 23:41 打开原片（新标签页，原站可能有声音）" aria-label="从 23:41 打开原片（新标签页，原站可能有声音）"><time>23:41</time></a></div></header>
<div>
<h4 id="s1421-title">别把两份整文档当成二选一</h4>
<p>下方新出现的 Eventual state 是 abcd。要留下两次有效插入，而不是看谁最后上传完整文本。</p>
</div>
</div>
</div>
</section>

再用更小的例子解释位置：起止标记是 0 和 8，`h` 放到 4，`i` 放到 7。若想在 `i` 后面、结束标记前面放一个 `!`，7 和 8 之间没有另一个整数位置，就延长键，写成 `(7,2)`。这里是两段位置标识，不能按小数 7.2 解释。

<section class="lecture-slide rag-ppt" id="s1436" aria-labelledby="s1436-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1436-original" title="项目投影片 23:56 · 只用一段键也能排好 h 和 i"><img src="assets/screen/mit-6824-21-t1436.webp" width="1914" height="1073" alt="项目投影片 23:56：起止点之间插入键为 4 和 7 的两个小写字母。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1436" title="从 23:56 打开原片（新标签页，原站可能有声音）" aria-label="从 23:56 打开原片（新标签页，原站可能有声音）"><time>23:56</time></a></div></header>
<div>
<h4 id="s1436-title">只用一段键也能排好 h 和 i</h4>
<p>从左到右，START 是 0，h 在 4，i 在 7，END 是 8。试在最后两点之间再找一个可用整数。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–26:00 删除集合与传播流程

<section class="lecture-slide rag-ppt" id="s1451" aria-labelledby="s1451-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1451-original" title="项目投影片 24:11 · 没有整数空位，就延长位置键"><img src="assets/screen/mit-6824-21-t1451.webp" width="1914" height="1073" alt="项目投影片 24:11：新增两段键 7,2，对应叹号。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1451" title="从 24:11 打开原片（新标签页，原站可能有声音）" aria-label="从 24:11 打开原片（新标签页，原站可能有声音）"><time>24:11</time></a></div></header>
<div>
<h4 id="s1451-title">没有整数空位，就延长位置键</h4>
<p>从 7 向下连出的椭圆写 7,2，下面是叹号。它仍然位于 i 与结束标记之间，而不是把 7 这个键本身改掉。</p>
</div>
</div>
</div>
</section>

报告者说，这种序列算法可以减少协调，位置标识长度增长也有相应优化；但原本的删除方案依赖因果传递和恰好一次传递，小组不想连同相关机制全部实现。

<section class="lecture-slide rag-ppt" id="s1475" aria-labelledby="s1475-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1475-original" title="项目投影片 24:35 · 为什么还要自己做删除集合"><img src="assets/screen/mit-6824-21-t1475.webp" width="1914" height="1073" alt="项目投影片 24:35：LSEQ 页增加左右两列优缺点。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1475" title="从 24:35 打开原片（新标签页，原站可能有声音）" aria-label="从 24:35 打开原片（新标签页，原站可能有声音）"><time>24:35</time></a></div></header>
<div>
<h4 id="s1475-title">为什么还要自己做删除集合</h4>
<p>左下列最终一致、键增长慢；右下列因果送达和恰好一次送达。这里读的是小组对所选删除方案的归纳，不是说任何序列 CRDT 都得依赖这两个条件。</p>
</div>
</div>
</div>
</section>

他们改用一个只增长的删除集合：删除字符时记录它的位置键。例如把 `h`、`i` 的键 4 和 7 加入集合，呈现文档时便只剩下 `(7,2)` 对应的 `!`。删除对象的身份由键确定。

<section class="lecture-slide rag-ppt" id="s1495" aria-labelledby="s1495-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1495-original" title="项目投影片 24:55 · 把删除知识单独存起来"><img src="assets/screen/mit-6824-21-t1495.webp" width="1914" height="1073" alt="项目投影片 24:55：原序列旁出现标明 4 和 7 的红色删除集合。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1495" title="从 24:55 打开原片（新标签页，原站可能有声音）" aria-label="从 24:55 打开原片（新标签页，原站可能有声音）"><time>24:55</time></a></div></header>
<div>
<h4 id="s1495-title">把删除知识单独存起来</h4>
<p>红框 Deletion Set 里放的是 4 和 7。键 (7,2) 虽然以 7 开头，却不是被删掉的那个 7。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1507" aria-labelledby="s1507-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1507-original" title="项目投影片 25:07 · 把存储状态和显示结果并排"><img src="assets/screen/mit-6824-21-t1507.webp" width="1914" height="1073" alt="项目投影片 25:07：叠加删除集合后的文档与只显示叹号的视图等价。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1507" title="从 25:07 打开原片（新标签页，原站可能有声音）" aria-label="从 25:07 打开原片（新标签页，原站可能有声音）"><time>25:07</time></a></div></header>
<div>
<h4 id="s1507-title">把存储状态和显示结果并排</h4>
<p>左边仍画了 h、i 和删除集合，双向箭头右边只保留边界和叹号。这表示可见内容等价，并非宣布删除记录现在都能安全清理。</p>
</div>
</div>
</div>
</section>

系统有多个客户端和服务器，客户端每次联系一台服务器，失败就重试。两端都保存字符的 AVL 树及删除集合；使用 AVL 树是为了操作效率。服务器收到插入或删除后更新本地结构、持久化，再向其他服务器和客户端传播，最后向发起客户端返回成功。

<section class="lecture-slide rag-ppt" id="s1521" aria-labelledby="s1521-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1521-original" title="项目投影片 25:21 · 一台客户端一次找一台服务器"><img src="assets/screen/mit-6824-21-t1521.webp" width="1914" height="1045" alt="项目投影片 25:21：客户端连到两侧服务器，服务器相互传播。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1521" title="从 25:21 打开原片（新标签页，原站可能有声音）" aria-label="从 25:21 打开原片（新标签页，原站可能有声音）"><time>25:21</time></a></div></header>
<div>
<h4 id="s1521-title">一台客户端一次找一台服务器</h4>
<p>蓝色服务器之间互通，外围绿色客户端分别接入。页顶还写了重试直到成功回复；这张结构图的节点数不要与稍后口述的三对三配置混用。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1545" aria-labelledby="s1545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1545-original" title="项目投影片 25:45 · 同样两类状态，两端都要存"><img src="assets/screen/mit-6824-21-t1545.webp" width="1914" height="1045" alt="项目投影片 25:45：客户端与服务端都带有平衡树和删除集合。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1545" title="从 25:45 打开原片（新标签页，原站可能有声音）" aria-label="从 25:45 打开原片（新标签页，原站可能有声音）"><time>25:45</time></a></div></header>
<div>
<h4 id="s1545-title">同样两类状态，两端都要存</h4>
<p>放大下方：客户端和服务器各带一棵 AVL 树及一个 Deletion set。前者负责高效维护有序字符，后者保留已经知道的删除。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）">26:00</a>–28:00 协同编辑演示与使用动机

<section class="lecture-slide rag-ppt" id="s1566" aria-labelledby="s1566-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1566-original" title="项目投影片 26:06 · 按 1、2、3、4 追一条修改"><img src="assets/screen/mit-6824-21-t1566.webp" width="1914" height="1045" alt="项目投影片 26:06：编号箭头与四步说明展示发送、持久化、转发和回复。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1566" title="从 26:06 打开原片（新标签页，原站可能有声音）" aria-label="从 26:06 打开原片（新标签页，原站可能有声音）"><time>26:06</time></a></div></header>
<div>
<h4 id="s1566-title">按 1、2、3、4 追一条修改</h4>
<p>先送操作，服务器更新自己的树和集合并持久化，再向其他服务器及客户端转发，最后回复发起者。图中第 3 步写的是转发，不是所有副本都已完成的证明。</p>
</div>
</div>
</div>
</section>

演示页面只是一个很小的文本框。小组说其他客户端也在同时输入；当前窗口先出现了几行字，后来连句子中间的颜色词都被改了。注意这里只投出了一个客户端，不能从这一屏量出其他副本何时全都看到了同一份文档。

<section class="lecture-slide rag-ppt" id="s1589" aria-labelledby="s1589-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1589-original" title="课堂演示 26:29 · 把目光放在中间一行"><img src="assets/screen/mit-6824-21-t1589.webp" width="662" height="260" alt="课堂演示 26:29：简易编辑框出现招呼语和正在输入的英文。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1589" title="从 26:29 打开原片（新标签页，原站可能有声音）" aria-label="从 26:29 打开原片（新标签页，原站可能有声音）"><time>26:29</time></a></div></header>
<div>
<h4 id="s1589-title">把目光放在中间一行</h4>
<p>浏览器里只有 Buka Docs 标头和输入框，最上面已有招呼语，下面的 this 刚开始输入。留意这两行之间的位置。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1611" aria-labelledby="s1611-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1611-original" title="课堂演示 26:51 · 中间的一行出现了 brown turtle"><img src="assets/screen/mit-6824-21-t1611.webp" width="662" height="260" alt="课堂演示 26:51：多行文本中第二行出现 brown turtle。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1611" title="从 26:51 打开原片（新标签页，原站可能有声音）" aria-label="从 26:51 打开原片（新标签页，原站可能有声音）"><time>26:51</time></a></div></header>
<div>
<h4 id="s1611-title">中间的一行出现了 brown turtle</h4>
<p>这时中间已出现 the quick brown turtle，下方还有另一行文字。页面上没有展示操作标识或对端的时钟。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s1623" aria-labelledby="s1623-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1623-original" title="课堂演示 27:03 · 同一行又从 brown 变成 green"><img src="assets/screen/mit-6824-21-t1623.webp" width="662" height="260" alt="课堂演示 27:03：第二行改成 green turtle，并继续写到句末。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1623" title="从 27:03 打开原片（新标签页，原站可能有声音）" aria-label="从 27:03 打开原片（新标签页，原站可能有声音）"><time>27:03</time></a></div></header>
<div>
<h4 id="s1623-title">同一行又从 brown 变成 green</h4>
<p>第二行已经写到 the quick green turtle jumped over the lazy …。既修改前面的单词，又接着往后写，正好示范为什么只记录末尾追加不够。</p>
</div>
</div>
</div>
</section>

有人问海龟主题的来历。小组曾共同教一门网页开发课，海龟是那门课的吉祥物。他们用 Google Docs 收集学生问题，却在超过约 75 人同时编辑时遇到问题，于是萌生做自己的编辑器的想法。这是项目动机中的使用经历，不是对 Google Docs 当前容量的测量结论。

接下来提问转向状态到底放在哪里，以及客户端崩溃后如何处理。

<span class="lecture-point" id="t1680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1680" title="从 28:00 打开原片（新标签页，原站可能有声音）">28:00</a>–30:00 问答：可信客户端、三服务器与复制代价

小组回答，所有客户端和所有服务器都保留文档数据结构；当前假定客户端可信。客户端掉线时，尚未发给服务器的编辑留在它自己一侧，等重新上线再发送，之后收敛。字幕没有解释客户端永久丢失本地状态时如何找回这些未发送修改。

为什么选这类序列 CRDT？回答很务实：它是小组较早找到的方案，做完可变长键逻辑之后，剩下的主要是可靠传播消息，容易推进项目。

演示运行了三个服务器与三个客户端，每个客户端连接自己的服务器。服务器既分担客户端请求，也用于冗余；但增加服务器会增加相互传播的 RPC，完成全局收敛的时间也可能变长。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–32:40 问答：批量编辑测量及外推限制

口述测量中，约三千次请求、五客户端与五服务器，约三秒收敛。测试都在 localhost，同一台机器既提供很快的 RPC，也承担全部计算，因此不能直接预测真实集群上的表现。

另一组压力测试把约 19000 次编辑同时发出，使用一百个客户端、五服务器，约 32 秒收敛；同样一百客户端、五服务器，三千次编辑约三秒。追问确认，这些修改是并行批量发出的，不是均匀分散在一段时间里。

有人问：既然能处理很多编辑，为什么商业编辑器不这样做？报告者提到 operational transformation，并推测成本、工程优先级或使用场景可能影响选择，明确没有提供产品内部证据。主持人随后转入 eggscrambler。

## 项目四 · 匿名消息怎样凑齐同一轮？

<span class="lecture-point" id="t1960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1960" title="从 32:40 打开原片（新标签页，原站可能有声音）">32:40</a>–35:00 eggscrambler：匿名广播与可交换加密

标题页写作 **eggscrambler**。第四组用匿名投稿平台作动机：集中式管理员可以审查消息，而能关联 Google 表单、网络记录等信息的人还可能追溯投稿者。项目希望把消息广播给所有参与者，却不暴露消息是谁提交的。

<section class="lecture-slide rag-ppt" id="s1979" aria-labelledby="s1979-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1979-original" title="项目投影片 32:59 · 题名里的 scramble 指混洗"><img src="assets/screen/mit-6824-21-t1979.webp" width="1750" height="549" alt="项目投影片 32:59：eggscrambler 的题名与匿名广播副标题。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=1979" title="从 32:59 打开原片（新标签页，原站可能有声音）" aria-label="从 32:59 打开原片（新标签页，原站可能有声音）"><time>32:59</time></a></div></header>
<div>
<h4 id="s1979-title">题名里的 scramble 指混洗</h4>
<p>原页把 eggscrambler 连在一起写，副标题点出 anonymous broadcasting 和 commutative encryption。要发布的是消息，想隐藏的是它和提交者的对应关系。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2036" aria-labelledby="s2036-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2036-original" title="项目投影片 33:56 · 投稿平台里谁能看到什么"><img src="assets/screen/mit-6824-21-t2036.webp" width="1907" height="877" alt="项目投影片 33:56：匿名投稿示意中管理员位于发布路径中间，红色标出审查与身份关联问题。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2036" title="从 33:56 打开原片（新标签页，原站可能有声音）" aria-label="从 33:56 打开原片（新标签页，原站可能有声音）"><time>33:56</time></a></div></header>
<div>
<h4 id="s2036-title">投稿平台里谁能看到什么</h4>
<p>白箭头从投稿人经过表单、管理员到发布页，红叉标出可以截断发布的地方。向回的红线提出来源能否被关联的担忧。这是动机示意，不是对实际运营者的指认。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2056" aria-labelledby="s2056-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2056-original" title="项目投影片 34:16 · 不要把匿名广播读成秘密通信"><img src="assets/screen/mit-6824-21-t2056.webp" width="1907" height="877" alt="项目投影片 34:16：问题定义为向所有人广播而不揭示来源。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2056" title="从 34:16 打开原片（新标签页，原站可能有声音）" aria-label="从 34:16 打开原片（新标签页，原站可能有声音）"><time>34:16</time></a></div></header>
<div>
<h4 id="s2056-title">不要把匿名广播读成秘密通信</h4>
<p>原页的两个关键词是 everyone 和 without revealing who。要求每个人都能收到消息，并不要求只让某一位收件人知道消息内容。</p>
</div>
</div>
</div>
</section>

协议由参与者共同执行，使用可交换加密。报告者解释，如果解密必须严格沿加密顺序倒退，顺序可能暴露身份，因此需要允许改变处理次序的密码学结构。

<section class="lecture-slide rag-ppt" id="s2072" aria-labelledby="s2072-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2072-original" title="项目投影片 34:32 · 两个设计选择各管一层"><img src="assets/screen/mit-6824-21-t2072.webp" width="1907" height="877" alt="项目投影片 34:32：设计页并列去中心化和可交换加密，附顺序可交换的等式。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2072" title="从 34:32 打开原片（新标签页，原站可能有声音）" aria-label="从 34:32 打开原片（新标签页，原站可能有声音）"><time>34:32</time></a></div></header>
<div>
<h4 id="s2072-title">两个设计选择各管一层</h4>
<p>第一页只列出 decentralization 和 commutative encryption。等式交换两层处理的顺序；它是这个设计用到的性质，不负责服务器之间的执行协调。</p>
</div>
</div>
</div>
</section>

参与者加入一轮，提交加密消息；消息在加密阶段恰好经过各参与者一次，混洗阶段由参与者加密并打乱列表次序，最后解密得到匿名消息集合。这是报告者对各阶段用途的描述，不是完整协议规范。

<section class="lecture-slide rag-ppt" id="s2090" aria-labelledby="s2090-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2090-original" title="项目投影片 34:50 · 最醒目的是第 4 步 SCRAMBLE"><img src="assets/screen/mit-6824-21-t2090.webp" width="1907" height="877" alt="项目投影片 34:50：六步协议及三人示意图，第四步混洗被突出标记。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2090" title="从 34:50 打开原片（新标签页，原站可能有声音）" aria-label="从 34:50 打开原片（新标签页，原站可能有声音）"><time>34:50</time></a></div></header>
<div>
<h4 id="s2090-title">最醒目的是第 4 步 SCRAMBLE</h4>
<p>列表把准备、提交、加密、混洗、解密与揭示分栏列出。高亮的是 encrypt &amp; shuffle；下方给出的示意输出顺序是 m₂、m₁、m₃，不是参与者原先的排列。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）">35:00</a>–38:00 Raft 同时承担状态复制和步骤协调

小组先声明：所有参与者诚实时，他们认为协议可实现匿名性。对恶意参与者，他们相信某些破坏可能在公开检查时暴露，但没有声称完成对全部攻击的证明；其他路线包括 mixnets、DC-nets。

<section class="lecture-slide rag-ppt" id="s2118" aria-labelledby="s2118-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2118-original" title="项目投影片 35:18 · 括号里的 we think 不能漏掉"><img src="assets/screen/mit-6824-21-t2118.webp" width="1907" height="877" alt="项目投影片 35:18：匿名性说明限定诚实参与者，并谨慎表述检测能力，另列 mix-nets 与 DC-nets。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2118" title="从 35:18 打开原片（新标签页，原站可能有声音）" aria-label="从 35:18 打开原片（新标签页，原站可能有声音）"><time>35:18</time></a></div></header>
<div>
<h4 id="s2118-title">括号里的 we think 不能漏掉</h4>
<p>第一条先限定 all honest。接下来谈异常时能否检测，作者特意加了表示不确定的括号。把它和 42 分钟后的回答放在一起看。</p>
</div>
</div>
</div>
</section>

应用先发起一轮广播，系统向参与者收集消息，运行协议，再把结果交给各参与者或发布到平台。底层复用了实验里的 Raft，把协议进度表示成复制状态机。

<section class="lecture-slide rag-ppt" id="s2169" aria-labelledby="s2169-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2169-original" title="项目投影片 36:09 · 一轮广播从应用看只有四个动作"><img src="assets/screen/mit-6824-21-t2169.webp" width="1621" height="735" alt="项目投影片 36:09：应用客户端和服务之间依次交互启动、索取消息、执行和返回。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2169" title="从 36:09 打开原片（新标签页，原站可能有声音）" aria-label="从 36:09 打开原片（新标签页，原站可能有声音）"><time>36:09</time></a></div></header>
<div>
<h4 id="s2169-title">一轮广播从应用看只有四个动作</h4>
<p>从右向左是 Start，服务反向索取消息，在内部运行协议，然后才把结果送回。应用可以只看到这个接口，不等于服务内部不需要协调。</p>
</div>
</div>
</div>
</section>

Raft 还有协调作用：混洗要按某个顺序进行，参与者通过类似 test-and-set 的状态转换获得轮次。实现中“状态机服务器”消费 Raft 提交并更新状态，“状态机客户端”观察状态变化，执行推动协议的动作，再向 leader 提交下一次状态修改。

<section class="lecture-slide rag-ppt" id="s2207" aria-labelledby="s2207-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2207-original" title="项目投影片 36:47 · 把服务拆成三个逻辑角色"><img src="assets/screen/mit-6824-21-t2207.webp" width="855" height="620" alt="项目投影片 36:47：三层色块从下到上为 Raft、状态机服务端和状态机客户端。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2207" title="从 36:47 打开原片（新标签页，原站可能有声音）" aria-label="从 36:47 打开原片（新标签页，原站可能有声音）"><time>36:47</time></a></div></header>
<div>
<h4 id="s2207-title">把服务拆成三个逻辑角色</h4>
<p>从底向上，Raft 推送更新给状态机服务端，再由状态机客户端观察进度并决定下一步。这里的 Client 不是右上层那个最终用户应用。</p>
</div>
</div>
</div>
</section>

小组还实现配置变更，使节点能加入或退出。因为一轮协议需要所有本轮参与者在线，移除故障节点主要是为后续轮次恢复推进能力；不能由此推导一轮已经开始的密码学运算能随意丢掉参与者继续。

<section class="lecture-slide rag-ppt" id="s2254" aria-labelledby="s2254-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2254-original" title="项目投影片 37:34 · 两条斜线到达不同位置"><img src="assets/screen/mit-6824-21-t2254.webp" width="1561" height="665" alt="项目投影片 37:34：两个节点分别绘出三层，普通协议消息与成员变更沿不同箭头转交。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2254" title="从 37:34 打开原片（新标签页，原站可能有声音）" aria-label="从 37:34 打开原片（新标签页，原站可能有声音）"><time>37:34</time></a></div></header>
<div>
<h4 id="s2254-title">两条斜线到达不同位置</h4>
<p>Protocol 指向 leader 侧的状态机服务端，Configuration Change 则指到下层 Raft。推进本轮协议和修改参与成员不是同一种操作。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–40:00 预录演示与组件划分问答

<section class="lecture-slide rag-ppt" id="s2284" aria-labelledby="s2284-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2284-original" title="项目投影片 38:04 · 再接上真正的应用客户端"><img src="assets/screen/mit-6824-21-t2284.webp" width="1905" height="874" alt="项目投影片 38:04：两套三层结构上方接入各自的应用客户端。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2284" title="从 38:04 打开原片（新标签页，原站可能有声音）" aria-label="从 38:04 打开原片（新标签页，原站可能有声音）"><time>38:04</time></a></div></header>
<div>
<h4 id="s2284-title">再接上真正的应用客户端</h4>
<p>上方新增的红框写 Application Client，Broadcast 先到状态机客户端。问答中的设备边界正是由这两类 Client 引起的。</p>
</div>
</div>
</div>
</section>

展示播放预录 demo。一台电脑先启动实例并分享配置，另一台加入。两人发起第 0 轮、提交消息，取得两条输出。

<section class="lecture-slide rag-ppt" id="s2309" aria-labelledby="s2309-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2309-original" title="预录演示 38:29 · 等第 0 轮启动"><img src="assets/screen/mit-6824-21-t2309.webp" width="797" height="215" alt="预录演示 38:29：预录终端等待启动第 0 轮。" /></figure>
<div><span>预录演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2309" title="从 38:29 打开原片（新标签页，原站可能有声音）" aria-label="从 38:29 打开原片（新标签页，原站可能有声音）"><time>38:29</time></a></div></header>
<div>
<h4 id="s2309-title">等第 0 轮启动</h4>
<p>有了节点还没开始收齐消息。终端两次打印 Waiting for round 0，接着提示按键启动这一轮。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2339" aria-labelledby="s2339-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2339-original" title="预录演示 38:59 · 第一轮结果有两行"><img src="assets/screen/mit-6824-21-t2339.webp" width="649" height="267" alt="预录演示 38:59：第 0 轮完成，结果区有两行，随后等待第 1 轮。" /></figure>
<div><span>预录演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2339" title="从 38:59 打开原片（新标签页，原站可能有声音）" aria-label="从 38:59 打开原片（新标签页，原站可能有声音）"><time>38:59</time></a></div></header>
<div>
<h4 id="s2339-title">第一轮结果有两行</h4>
<p>绿色状态写 Round 0 succeeded，下面有两条结果；再往下已经等待 round 1。遮住了示例文字中的个人标识。</p>
</div>
</div>
</div>
</section>

随后再加入一个实例。小组解释，这同时增加了一位消息提交者和一个 Raft 节点。新节点赶上进度后，第 1 轮的输出增至三条。演示没有给出成员变更过程的完整 Raft 日志。

<section class="lecture-slide rag-ppt" id="s2346" aria-labelledby="s2346-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2346-original" title="预录演示 39:06 · 新实例追到第 1 轮"><img src="assets/screen/mit-6824-21-t2346.webp" width="720" height="188" alt="预录演示 39:06：新实例从等待旧轮次进入下一轮。" /></figure>
<div><span>预录演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2346" title="从 39:06 打开原片（新标签页，原站可能有声音）" aria-label="从 39:06 打开原片（新标签页，原站可能有声音）"><time>39:06</time></a></div></header>
<div>
<h4 id="s2346-title">新实例追到第 1 轮</h4>
<p>新窗口从等待第 0 轮推进到第 1 轮，并显示 Starting round 1。它没有重新参加前面已经结束的广播。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2355" aria-labelledby="s2355-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2355-original" title="预录演示 39:15 · 下一轮变成三条输出"><img src="assets/screen/mit-6824-21-t2355.webp" width="767" height="435" alt="预录演示 39:15：第 1 轮的结果列表已有三行消息。" /></figure>
<div><span>预录演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2355" title="从 39:15 打开原片（新标签页，原站可能有声音）" aria-label="从 39:15 打开原片（新标签页，原站可能有声音）"><time>39:15</time></a></div></header>
<div>
<h4 id="s2355-title">下一轮变成三条输出</h4>
<p>左侧实例的 round 1 列表出现 hi 1、hi 2 和第三条消息。这里看到的是三份提交，至于由几个独立的人控制，正是随后同学的追问。</p>
</div>
</div>
</div>
</section>

提问者关心应用、客户端、Raft 状态机是否一定要部署在不同设备上。回答是，“状态机客户端”和“状态机服务器”的拆分主要为了实现清晰，可以整体看成服务器，并非一定要求分离硬件。问答随后转向网络分区。

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2400" title="从 40:00 打开原片（新标签页，原站可能有声音）">40:00</a>–42:00 问答：多数派可用，不等于匿名集合足够大

如果网络被切成多个都不到多数的部分，Raft 无法继续，协议会停住。小组说，如果有一侧能组成多数，它可以对无响应节点提交移除请求，收缩配置，让后续广播继续。

有人指出演示中的隐私问题：同一个人若提交了三条消息中的两条，看到最终集合时，剩下一条必然属于另一个人，已经不匿名了。小组解释演示确实在同一电脑上运行了两个实例，也承认这类控制多个身份的情况是攻击。

他们最初主要假定参与者诚实，攻击者监听网络流量；这个假设不等于抵抗内部参与者合谋。

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–44:00 问答：无法检测的排除攻击

提问进一步具体化：若某人控制除一人外的全部参与者，又能影响成员加入和移除，就能构造只剩一个未知消息的轮次。系统会发现吗？小组最终明确回答：在控制 $n-1$ 个参与者的情况下，**当前系统不会检测出这一点**。

报告者认为至少需要两个诚实参与者才能获得相应匿名性，并提到彼此被隔离时的察觉；但没有给出完整协议证明。前面“恶意行为可能显式失败”的信心不能覆盖这个已经承认的反例。

主持人肯定展示并结束问答，随后进入 9P 接口上的容错项目。

## 项目五 · 用 9P 统一不同服务

<span class="lecture-point" id="t2640" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2640" title="从 44:00 打开原片（新标签页，原站可能有声音）">44:00</a>–47:00 9P：把资源接口统一起来

第五个项目的原题是 *Free Fault Tolerance at the 9P Interface*。这里的“免费”是说尽量不改被复制的服务，并不是承诺没有运行开销。报告从 serverless 出发：开发者将应用拆成函数，云平台负责扩缩容和资源配置，理论上可以减少运维并提高利用率。

<section class="lecture-slide rag-ppt" id="s2671" aria-labelledby="s2671-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2671-original" title="项目投影片 44:31 · 题目里的 free 修饰什么"><img src="assets/screen/mit-6824-21-t2671.webp" width="1711" height="370" alt="项目投影片 44:31：题名 Free Fault Tolerance at the 9P Interface。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2671" title="从 44:31 打开原片（新标签页，原站可能有声音）" aria-label="从 44:31 打开原片（新标签页，原站可能有声音）"><time>44:31</time></a></div></header>
<div>
<h4 id="s2671-title">题目里的 free 修饰什么</h4>
<p>作者把切入点选在 9P interface。接下来的路径是先统一哪些请求能被观察，再在那里接上复制，而非重新发明每一种服务。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s2713" aria-labelledby="s2713-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2713-original" title="项目投影片 45:13 · 把基础设施交给平台"><img src="assets/screen/mit-6824-21-t2713.webp" width="1719" height="882" alt="项目投影片 45:13：Serverless 页列出短时无状态函数、平台扩缩容和资源利用。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2713" title="从 45:13 打开原片（新标签页，原站可能有声音）" aria-label="从 45:13 打开原片（新标签页，原站可能有声音）"><time>45:13</time></a></div></header>
<div>
<h4 id="s2713-title">把基础设施交给平台</h4>
<p>第一条把函数限定为小、短命、无状态，通过 HTTP 调用。下面两条描述的是提供方可集中安排资源的潜在好处，不是实测的利用率。</p>
</div>
</div>
</div>
</section>

但是，报告者认为当时的函数平台缺乏丰富的直接通信能力，复杂应用往往借助额外虚拟机或存储服务转发，导致碎片化命名空间和定制通信逻辑。这里描述的是 2021 年报告中的问题背景，不是今日云产品的统一行为说明。

<section class="lecture-slide rag-ppt" id="s2798" aria-labelledby="s2798-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2798-original" title="项目投影片 46:38 · 可拆成函数，不代表方便组合"><img src="assets/screen/mit-6824-21-t2798.webp" width="1714" height="831" alt="项目投影片 46:38：报告提出通信能力有限、资源管理和统一命名缺失三个问题。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2798" title="从 46:38 打开原片（新标签页，原站可能有声音）" aria-label="从 46:38 打开原片（新标签页，原站可能有声音）"><time>46:38</time></a></div></header>
<div>
<h4 id="s2798-title">可拆成函数，不代表方便组合</h4>
<p>第二页把通信原语、资源管理和命名并排写出来。若不同服务要用不同方式发现和访问，拼装应用仍然要写不少专用逻辑。</p>
</div>
</div>
</div>
</section>

项目借鉴 Plan 9 的 single-system-image 思想：服务通过一个全局层次命名空间暴露资源，应用以文件系统式操作访问，不必每种服务各写一套 RPC，也不必知道资源在哪台机器上。

<span class="lecture-point" id="t2820" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）">47:00</a>–51:00 统一命名空间与 S3 示例

<section class="lecture-slide rag-ppt" id="s2832" aria-labelledby="s2832-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2832-original" title="项目投影片 47:12 · 先画一棵所有人都看得懂的树"><img src="assets/screen/mit-6824-21-t2832.webp" width="1714" height="831" alt="项目投影片 47:12：Plan 9 风格的根目录向下接 S3、内存文件系统和调度器。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2832" title="从 47:12 打开原片（新标签页，原站可能有声音）" aria-label="从 47:12 打开原片（新标签页，原站可能有声音）"><time>47:12</time></a></div></header>
<div>
<h4 id="s2832-title">先画一棵所有人都看得懂的树</h4>
<p>从根目录往下分出 S3、memfs、sched。叶子既能是对象键，也能是调度队列。single system image 描述的是看见统一入口，不是所有资源放进了一台机器。</p>
</div>
</div>
</div>
</section>

报告者列出命名空间中的 S3 服务、内存文件系统和调度器。顶层由 `named` 维护，`locald` 从全局队列取工作，各个 `npsrv` 向 `named` 注册。顶层命名服务类似 ZooKeeper；不同 9P 服务把自身资源接入这棵树。例如，一个适配服务可以把 S3 bucket 中的键暴露成文件。

<section class="lecture-slide rag-ppt" id="s2957" aria-labelledby="s2957-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2957-original" title="项目投影片 49:17 · 接口表里不只有 read 和 write"><img src="assets/screen/mit-6824-21-t2957.webp" width="1714" height="831" alt="项目投影片 49:17：命名配置服务、调度器和 9P 服务下列出普通与带版本的读写操作。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=2957" title="从 49:17 打开原片（新标签页，原站可能有声音）" aria-label="从 49:17 打开原片（新标签页，原站可能有声音）"><time>49:17</time></a></div></header>
<div>
<h4 id="s2957-title">接口表里不只有 read 和 write</h4>
<p>上面写 named、locald 和 npsrv，下表还有 ReadV、WriteV；说明文字明确提到版本不匹配会失败。服务统一在一组调用下，具体操作仍有自己的条件。</p>
</div>
</div>
</div>
</section>

接口是一组小而固定的文件系统操作，如 Read、Write、Remove、Stat。把命名空间挂载到 Linux，就能像查看目录一样浏览 S3 的键。

<section class="lecture-slide rag-ppt" id="s3000" aria-labelledby="s3000-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3000-original" title="课堂演示 50:00 · Linux 挂载点下先能看到什么"><img src="assets/screen/mit-6824-21-t3000.webp" width="840" height="80" alt="课堂演示 50:00：挂载点目录列出存储、锁、队列和副本相关条目。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）" aria-label="从 50:00 打开原片（新标签页，原站可能有声音）"><time>50:00</time></a></div></header>
<div>
<h4 id="s3000-title">Linux 挂载点下先能看到什么</h4>
<p>这一屏列的是 /mnt/9p。除了 s3，还能看到 locks、runq 和 memfsd-replicas 一类条目。文件系统调用是共同的访问方式。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3008" aria-labelledby="s3008-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3008-original" title="课堂演示 50:08 · 进入 S3 对应的子树"><img src="assets/screen/mit-6824-21-t3008.webp" width="845" height="181" alt="课堂演示 50:08：挂载的 S3 列表包含 test123 和其他键，尚无 test456。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3008" title="从 50:08 打开原片（新标签页，原站可能有声音）" aria-label="从 50:08 打开原片（新标签页，原站可能有声音）"><time>50:08</time></a></div></header>
<div>
<h4 id="s3008-title">进入 S3 对应的子树</h4>
<p>绿色文件名里已经有 test123，还没有 test456。先记下这个差异，再看后面的对象列表。这里列出的不是学生本机的普通工作目录。</p>
</div>
</div>
</div>
</section>

接着，报告者从挂载点向 `test456` 写入 `aaa`，再回到 S3 管理页面。对象计数从 6 到 7，新一行 `test456` 出现在原来的 `test123` 下面。演示的是两边都能看到这个新键，不是用两个界面测试所有并发语义。

<section class="lecture-slide rag-ppt" id="s3037" aria-labelledby="s3037-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3037-original" title="课堂演示 50:37 · 用一次普通重定向写新键"><img src="assets/screen/mit-6824-21-t3037.webp" width="693" height="24" alt="课堂演示 50:37：终端写入 aaa，挂载路径的最后一段是 test456。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3037" title="从 50:37 打开原片（新标签页，原站可能有声音）" aria-label="从 50:37 打开原片（新标签页，原站可能有声音）"><time>50:37</time></a></div></header>
<div>
<h4 id="s3037-title">用一次普通重定向写新键</h4>
<p>终端能辨认出 echo、aaa 和末尾的 test456。它经过的是 /mnt/9p/s3 下面的路径，不需要在这个调用处使用 S3 客户端库。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3045" aria-labelledby="s3045-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3045-original" title="课堂演示 50:45 · 原列表还显示六项"><img src="assets/screen/mit-6824-21-t3045.webp" width="1366" height="486" alt="课堂演示 50:45：S3 对象页计数六，列表有 test123 而无 test456。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3045" title="从 50:45 打开原片（新标签页，原站可能有声音）" aria-label="从 50:45 打开原片（新标签页，原站可能有声音）"><time>50:45</time></a></div></header>
<div>
<h4 id="s3045-title">原列表还显示六项</h4>
<p>浏览器里的 Objects (6) 和 test123 是核对基准。这一帧仍是刷新前的旧列表，不能据此计量后端的可见性延迟。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3052" aria-labelledby="s3052-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3052-original" title="课堂演示 50:52 · 刷新后新条目出现"><img src="assets/screen/mit-6824-21-t3052.webp" width="1366" height="511" alt="课堂演示 50:52：对象列表增至七，出现被选中的四字节 test456。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3052" title="从 50:52 打开原片（新标签页，原站可能有声音）" aria-label="从 50:52 打开原片（新标签页，原站可能有声音）"><time>50:52</time></a></div></header>
<div>
<h4 id="s3052-title">刷新后新条目出现</h4>
<p>Objects 变成 7，蓝色选中的新行叫 test456，大小一栏是 4.0 B。三字母后还有默认换行，恰好能解释第四个字节；这里只核对界面，没有额外下载对象。</p>
</div>
</div>
</div>
</section>

重点不是“文件接口天然可靠”，而是所有服务都有相同操作边界，给复制层提供统一截入位置。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00 在 9P 边界复制未修改的服务

报告者实现了基于 chain replication 的容错层，用类似 ZooKeeper 的 `named` 服务管理配置。复制层把 9P 操作发送给不同服务实例，目标是无需修改服务自身即可获得复制能力。

<section class="lecture-slide rag-ppt" id="s3077" aria-labelledby="s3077-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3077-original" title="项目投影片 51:17 · 不改服务，在哪一层做复制"><img src="assets/screen/mit-6824-21-t3077.webp" width="1711" height="706" alt="项目投影片 51:17：在统一接口插入复制层，列出的两个服务无需修改。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3077" title="从 51:17 打开原片（新标签页，原站可能有声音）" aria-label="从 51:17 打开原片（新标签页，原站可能有声音）"><time>51:17</time></a></div></header>
<div>
<h4 id="s3077-title">不改服务，在哪一层做复制</h4>
<p>interpose at 9P interface 是整页的关键。下面三行才分别给出链复制、用 named 管理配置与故障切换，以及两个接入的服务 memfsd 和 npuxd。</p>
</div>
</div>
</div>
</section>

投影片列出两个已经接入的服务：内存文件系统 `memfsd`，以及暴露本机持久存储的 `npuxd`。演示启动五个副本，在命名空间中查看其注册信息，向一个副本写小字符串，并从另一端副本读出相同内容。

<section class="lecture-slide rag-ppt" id="s3169" aria-labelledby="s3169-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3169-original" title="课堂演示 52:49 · 先数注册表里的五行"><img src="assets/screen/mit-6824-21-t3169.webp" width="811" height="180" alt="课堂演示 52:49：内存文件系统副本目录有五项，端口后缀依次为 30001 到 30005。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3169" title="从 52:49 打开原片（新标签页，原站可能有声音）" aria-label="从 52:49 打开原片（新标签页，原站可能有声音）"><time>52:49</time></a></div></header>
<div>
<h4 id="s3169-title">先数注册表里的五行</h4>
<p>memfs-replica 下面五个后缀从 30001 排到 30005。这里是五个注册实例，不能把五行解释为五台独立的物理机器。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3193" aria-labelledby="s3193-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3193-original" title="课堂演示 53:13 · 从第一处写，到最后一处读"><img src="assets/screen/mit-6824-21-t3193.webp" width="711" height="104" alt="课堂演示 53:13：一端写 aaa，另一端读取并得到 aaa。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3193" title="从 53:13 打开原片（新标签页，原站可能有声音）" aria-label="从 53:13 打开原片（新标签页，原站可能有声音）"><time>53:13</time></a></div></header>
<div>
<h4 id="s3193-title">从第一处写，到最后一处读</h4>
<p>上行经后缀 30001 的路径写入 aaa，下行经 30005 读取同名文件，末行返回 aaa。中间空白遮住了终端提示符。</p>
</div>
</div>
</div>
</section>

随后终止一个副本，命名空间中原来的五项只剩四项。在相同文件上继续写入另一个字符串，再从另一端读出。报告者解释，链已自动重配置，而内存文件系统实现未修改。这段展示没有给出复制提交点、故障检测规则、外部副作用或非确定性操作的完整处理细节，不能由 demo 推断所有 9P 服务都无条件适用。

<section class="lecture-slide rag-ppt" id="s3226" aria-labelledby="s3226-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3226-original" title="课堂演示 53:46 · 五项变四项，哪一项不见了？"><img src="assets/screen/mit-6824-21-t3226.webp" width="811" height="153" alt="课堂演示 53:46：刷新后副本目录只保留四项，原来的第四项消失。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3226" title="从 53:46 打开原片（新标签页，原站可能有声音）" aria-label="从 53:46 打开原片（新标签页，原站可能有声音）"><time>53:46</time></a></div></header>
<div>
<h4 id="s3226-title">五项变四项，哪一项不见了？</h4>
<p>重新列出的四个后缀是 30001、30002、30003、30005，少了 30004。目录变化是观察到的结果，谁确认新配置则需要协议解释。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3237" aria-labelledby="s3237-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3237-original" title="课堂演示 53:57 · 换一段内容，排除只是看到了旧值"><img src="assets/screen/mit-6824-21-t3237.webp" width="711" height="104" alt="课堂演示 53:57：同一文件在四成员配置中写入 bbb，另一端读回 bbb。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3237" title="从 53:57 打开原片（新标签页，原站可能有声音）" aria-label="从 53:57 打开原片（新标签页，原站可能有声音）"><time>53:57</time></a></div></header>
<div>
<h4 id="s3237-title">换一段内容，排除只是看到了旧值</h4>
<p>这次路径末尾仍是文件名 aaa，但写入的内容换成 bbb；另一端确实返回 bbb。把文件名与文件内容分开，才能读出这次重配置后的变化。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–56:00 问答：为什么选链复制，能否添加副本

提问者问，统一接口既然可以接不同复制协议，为什么选择链复制？回答是它作为起点比较简单，并非接口要求一定使用链复制，也可以研究 Raft 等其他方案。

另一问直指动态成员管理：系统启动后能增加副本吗？回答是**当前不能，仍在开发中**。刚才删除失败副本的重配置不意味着已经实现新副本加入、状态传输和追赶。

接着有人联系 Plan 9 的网络连接文件化，询问客户端是否也以类似方式使用网络资源。

<span class="lecture-point" id="t3360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3360" title="从 56:00 打开原片（新标签页，原站可能有声音）">56:00</a>–58:00 问答：统一接口的性能成本

报告者说明当前客户端和服务通过 TCP 通信。9P 抽象是否足够高效仍是开放问题；他们已对一个用 9P 写的调度器做过基准，暂时看不到很大的额外开销，但不同服务和调度器负载状态可能改变结论。

提问者继续设想能否把不同网卡也表达为文件资源并分片网络流量，随后自行收住话题。字幕没有形成一项已实现的网络分片功能。主持人转向形式化验证项目。

## 项目六 · 把证明拆成可组合的部分

<span class="lecture-point" id="t3480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3480" title="从 58:00 打开原片（新标签页，原站可能有声音）">58:00</a>–61:00 模块化验证：证明应当跟代码一样可组合

<section class="lecture-slide rag-ppt" id="s3494" aria-labelledby="s3494-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3494-original" title="项目投影片 58:14 · 模块化修饰的是验证"><img src="assets/screen/mit-6824-21-t3494.webp" width="1710" height="500" alt="项目投影片 58:14：标题为 Modular Verification of Distributed Systems。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3494" title="从 58:14 打开原片（新标签页，原站可能有声音）" aria-label="从 58:14 打开原片（新标签页，原站可能有声音）"><time>58:14</time></a></div></header>
<div>
<h4 id="s3494-title">模块化修饰的是验证</h4>
<p>题名中的 Modular 很重要。接下来不是演示一个更快的服务，而是问能不能为每个组件写一次规范，让使用者不必重新理解组件内部。</p>
</div>
</div>
</div>
</section>

第六个项目从实验经历切入：并发、网络故障和非确定性交织，很难靠测试枚举所有角落。验证是在数学模型上证明性质，但也不是万能药——规范写错，证明的不是想要的性质；模型漏掉真实执行，定理也不覆盖现实系统。

<section class="lecture-slide rag-ppt" id="s3521" aria-labelledby="s3521-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3521-original" title="项目投影片 58:41 · 测试最难碰到哪类情况"><img src="assets/screen/mit-6824-21-t3521.webp" width="1710" height="739" alt="项目投影片 58:41：并发与网络失败让测试可能漏掉角落情况。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3521" title="从 58:41 打开原片（新标签页，原站可能有声音）" aria-label="从 58:41 打开原片（新标签页，原站可能有声音）"><time>58:41</time></a></div></header>
<div>
<h4 id="s3521-title">测试最难碰到哪类情况</h4>
<p>前两项是并发和网络失败，括号里有丢包、重复、重排。最后一句还只有“形式验证能排除错误”，先别在这张半页停下。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s3568" aria-labelledby="s3568-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3568-original" title="项目投影片 59:28 · 结论下面又加了两个限定"><img src="assets/screen/mit-6824-21-t3568.webp" width="1710" height="739" alt="项目投影片 59:28：形式验证能排除错误的说法下补出规范和模型两条条件。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3568" title="从 59:28 打开原片（新标签页，原站可能有声音）" aria-label="从 59:28 打开原片（新标签页，原站可能有声音）"><time>59:28</time></a></div></header>
<div>
<h4 id="s3568-title">结论下面又加了两个限定</h4>
<p>先补 subject to the specification，再补 and the model。一个限定问证明了什么，另一个问证明覆盖了哪些执行，缺一不可。</p>
</div>
</div>
</div>
</section>

字幕把已有工作识别为 `iron fleets`、`verde`，投影片明确写作 **IronFleet、Verdi**。展示重点是可复用组件规范：真实系统由键值服务、锁服务、ZooKeeper 等部件组合而成，证明也应沿同样边界组合。

项目尤其想把客户端程序纳入规范，而非只说明服务器行为。客户端可能要重试、更新分片位置缓存，这些逻辑也影响端到端正确性。所用方法是并发分离逻辑。

<section class="lecture-slide rag-ppt" id="s3656" aria-labelledby="s3656-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3656-original" title="项目投影片 60:56 · 不只证明服务器，也要给客户端规范"><img src="assets/screen/mit-6824-21-t3656.webp" width="1710" height="739" alt="项目投影片 60:56：组件组合、客户端规范与并发分离逻辑出现在同一页。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3656" title="从 60:56 打开原片（新标签页，原站可能有声音）" aria-label="从 60:56 打开原片（新标签页，原站可能有声音）"><time>60:56</time></a></div></header>
<div>
<h4 id="s3656-title">不只证明服务器，也要给客户端规范</h4>
<p>上面明确列出 IronFleet 和 Verdi。下方先要求 specifications for clients，再给出 concurrent separation logic 这个方法。对既有工作的评语是报告者的取舍。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3660" title="从 61:00 打开原片（新标签页，原站可能有声音）">61:00</a>–64:00 先为分片键值服务提供简单接口规范

第一个案例是内存中的分片键值系统。键被划入固定分片，分片能在服务器之间迁移，由协调器发起移动，类似课程 Lab 4 的部分结构；但**没有 Raft 复制，也没有持久化或故障容忍**。

客户端库 `KVClerk` 提供 Put、Get、ConditionalPut，后者只有在旧值符合预期时才更新。目标是提供线性化的键值服务规范，让使用者能像操作理想映射那样推理。

<section class="lecture-slide rag-ppt" id="s3735" aria-labelledby="s3735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3735-original" title="项目投影片 62:15 · 分片可以搬，客户端接口保持不变"><img src="assets/screen/mit-6824-21-t3735.webp" width="1710" height="739" alt="项目投影片 62:15：键值服务的客户端 API 包含 Put、Get 和 ConditionalPut。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3735" title="从 62:15 打开原片（新标签页，原站可能有声音）" aria-label="从 62:15 打开原片（新标签页，原站可能有声音）"><time>62:15</time></a></div></header>
<div>
<h4 id="s3735-title">分片可以搬，客户端接口保持不变</h4>
<p>上面两行说键空间划成分片、分片能迁移。观察 KVClerk 的第三项 ConditionalPut：调用者要同时给期望值和新值。</p>
</div>
</div>
</div>
</section>

投影片上框出了 `ck is a KVClerk`。左侧从 $k\mapsto w$ 开始，执行 `ck.Put(k, v)` 后得到 $k\mapsto v$；右侧从 $k\mapsto v$ 开始，执行 `ck.Get(k)` 后返回 $v$，且仍有 $k\mapsto v$。这是分离逻辑规范的示意，不能把前提中的资源断言弱化成“我刚才见过这个值”，再据此断言任何并发都不影响读取。

<section class="lecture-slide rag-ppt" id="s3799" aria-labelledby="s3799-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3799-original" title="项目投影片 63:19 · 不要把两列的前置条件看反"><img src="assets/screen/mit-6824-21-t3799.webp" width="1221" height="546" alt="项目投影片 63:19：KVClerk 的两个规范列出 Put 更新映射、Get 返回并保留映射。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3799" title="从 63:19 打开原片（新标签页，原站可能有声音）" aria-label="从 63:19 打开原片（新标签页，原站可能有声音）"><time>63:19</time></a></div></header>
<div>
<h4 id="s3799-title">不要把两列的前置条件看反</h4>
<p>左列用 w 代表旧值，Put 后换成 v。右列 Get 返回 v，同时保留下面关于 k 的断言。框里没有让调用者传入任何分片服务器地址。</p>
</div>
</div>
</div>
</section>

规范的意义在于隐藏分片位置、跨服务器通信、重试和刷新路由的细节。随后项目开始研究最简单的容错协议，转向 single-decree Paxos。

<span class="lecture-point" id="t3840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）">64:00</a>–66:00 从一次写寄存器到单调知识

Single-decree Paxos 对一个值达成共识，可视为一次写寄存器：一旦值被确定，以后不会改成别的值。项目已经实现并部分验证它；核心性质是，一旦知道某个值已经提交，就不可撤销地知道未来看到的已提交值仍然是它。

<section class="lecture-slide rag-ppt" id="s3881" aria-labelledby="s3881-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3881-original" title="项目投影片 64:41 · 先证明一次写，进度是部分验证"><img src="assets/screen/mit-6824-21-t3881.webp" width="1712" height="792" alt="项目投影片 64:41：Single-decree Paxos 被描述为一次写寄存器，明确标注只完成部分验证。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3881" title="从 64:41 打开原片（新标签页，原站可能有声音）" aria-label="从 64:41 打开原片（新标签页，原站可能有声音）"><time>64:41</time></a></div></header>
<div>
<h4 id="s3881-title">先证明一次写，进度是部分验证</h4>
<p>第二行把单值共识比作容错的一次写寄存器。第三行明确写 Partially verified，最后一行才是提交后不可撤销的确切值知识。</p>
</div>
</div>
</div>
</section>

报告者提出一个推广，称为 monotone Paxos：提交不再只意味着“准确值永远等于 15”，而可以意味着“以后观察到的已提交值至少是 15”。这要求值域有明确的顺序，系统不断增加值，其他副本获得越来越大的下界知识。

<section class="lecture-slide rag-ppt" id="s3955" aria-labelledby="s3955-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3955-original" title="项目投影片 65:55 · 把精确值换成下界"><img src="assets/screen/mit-6824-21-t3955.webp" width="1712" height="792" alt="项目投影片 65:55：Monotone Paxos 以值域上的偏序表达不断增加的下界。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3955" title="从 65:55 打开原片（新标签页，原站可能有声音）" aria-label="从 65:55 打开原片（新标签页，原站可能有声音）"><time>65:55</time></a></div></header>
<div>
<h4 id="s3955-title">把精确值换成下界</h4>
<p>关注 lower bound 和 partial order。若某次只得到下界 15，之后看到 18 并不矛盾；这和永远只能看到 15 是不同的规范。</p>
</div>
</div>
</div>
</section>

这不是把安全性降为“随便选一个更大的整数”，而是在寻找更适于复用证明的抽象；具体协议代码没有在口述中展开。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–68:00 用前缀序理解日志复制

若把值换成日志，定义一条日志是另一条的前缀时，前者“小于”后者，就可以把增长解释成追加日志。参与者知道某个前缀已经固定，而未来日志可以继续延长。

<section class="lecture-slide rag-ppt" id="s3982" aria-labelledby="s3982-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3982-original" title="项目投影片 66:22 · 给日志选一个偏序"><img src="assets/screen/mit-6824-21-t3982.webp" width="1710" height="445" alt="项目投影片 66:22：取日志为值，第一条日志小于等于第二条当且仅当它是后者前缀。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=3982" title="从 66:22 打开原片（新标签页，原站可能有声音）" aria-label="从 66:22 打开原片（新标签页，原站可能有声音）"><time>66:22</time></a></div></header>
<div>
<h4 id="s3982-title">给日志选一个偏序</h4>
<p>公式的 iff 后面写的是前缀，而非长度比较。两条日志即使一长一短，也可能谁都不是谁的前缀。</p>
</div>
</div>
</div>
</section>

朴素实现的问题是每次 RPC 发送整个日志：对单值 Paxos 尚可，对不断增长的日志则越来越昂贵。只传后缀等优化逐步加入后，结构会变得像 Raft。

<section class="lecture-slide rag-ppt" id="s4043" aria-labelledby="s4043-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4043-original" title="项目投影片 67:23 · 从整条日志到只发后缀"><img src="assets/screen/mit-6824-21-t4043.webp" width="1710" height="445" alt="项目投影片 67:23：前缀关系下增加整日志发送的代价和后缀优化。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4043" title="从 67:23 打开原片（新标签页，原站可能有声音）" aria-label="从 67:23 打开原片（新标签页，原站可能有声音）"><time>67:23</time></a></div></header>
<div>
<h4 id="s4043-title">从整条日志到只发后缀</h4>
<p>下面两行先写每次 RPC 都带 full log，再说可以只传 suffix。后者是优化方向；问答里报告者明确区分了现有代码和希望达到的性能。</p>
</div>
</div>
</div>
</section>

报告者的真正目标不是宣称发明并优化了一个替代 Raft 的系统，而是借这个抽象验证 Raft 式系统，让证明路径从一次写寄存器、单调知识推进到日志复制。**直接验证 Raft 仍是未来工作**。

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–70:40 问答：入门工具、实现范围和性能

<section class="lecture-slide rag-ppt" id="s4101" aria-labelledby="s4101-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4101-original" title="项目投影片 68:21 · 目标是将来验证 Raft 式系统"><img src="assets/screen/mit-6824-21-t4101.webp" width="1713" height="690" alt="项目投影片 68:21：总结页把用单调 Paxos 验证 Raft 式系统列为未来目标。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4101" title="从 68:21 打开原片（新标签页，原站可能有声音）" aria-label="从 68:21 打开原片（新标签页，原站可能有声音）"><time>68:21</time></a></div></header>
<div>
<h4 id="s4101-title">目标是将来验证 Raft 式系统</h4>
<p>结论页的 in the future 和 Raft-like 缺一不可。下一行强调推理也应像写代码一样可组合；不能把这页读成“已经验证了 Raft”。</p>
</div>
</div>
</div>
</section>

有人希望从软件角度入门形式化验证。这里已经离开幻灯片，工具名没有画面可作进一步确认。报告者建议从字幕读作 `daphne`、通常写作 Dafny 的工具开始，认为它比较容易上手真实代码和验证思路；也提醒当时不少工作仍很学术化，离普遍用于日常工程还有距离。

是否实现 monotone Paxos？回答是已经直接实现基于该想法的日志复制，而不是一个泛型框架；每条 RPC 仍发送完整日志，运行时间长了会非常慢。相关推理工作仍在进行。

是否测过实际性能？没有。现有代码不是想推荐运行的优化实现，报告者只是认为优化后应能接近 Raft 式方案，不能把这种预期写成测量结果。随后进入 PP2。

## 项目七 · PP2 并发写同一文件时，谁能看见什么？

<span class="lecture-point" id="t4240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4240" title="从 70:40 打开原片（新标签页，原站可能有声音）">70:40</a>–73:00 PP2：自托管文件系统

第七组标题写作 **PP2: A Simple Distributed File System**。字幕把口头展开记作 Pigeon Protocol 2，原页只写缩写。小组希望让用户在普通硬件上自行保存数据，获得分布式容错而不完全依赖云公司。报告将方案类比 Frangipani，但表示复制使用 Raft，文件系统放在服务器而非客户端一侧。

<section class="lecture-slide rag-ppt" id="s4260" aria-labelledby="s4260-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4260-original" title="项目投影片 71:00 · PP2 是投影片能核实的名称"><img src="assets/screen/mit-6824-21-t4260.webp" width="1884" height="412" alt="项目投影片 71:00：PP2 标题为 A Simple Distributed File System。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）" aria-label="从 71:00 打开原片（新标签页，原站可能有声音）"><time>71:00</time></a></div></header>
<div>
<h4 id="s4260-title">PP2 是投影片能核实的名称</h4>
<p>英文题名只展开了系统类型：一个简单的分布式文件系统。接下来请把块层用什么复制、文件系统代码在哪边运行分开看。</p>
</div>
</div>
</div>
</section>

项目使用 4096 字节块、最大 2 MB 文件，理论磁盘容量 32 GB，但当前状态实际上受 RAM 容量限制。服务器和客户端可以增加，不过争用同一文件时，锁竞争会影响性能。小组重心是可用性与崩溃恢复，没有给出性能测量，也不应把其对性能的悲观预期当成 Raft 的普遍基准结论。

<section class="lecture-slide rag-ppt" id="s4314" aria-labelledby="s4314-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4314-original" title="项目投影片 71:54 · 用参数表对齐讨论的尺度"><img src="assets/screen/mit-6824-21-t4314.webp" width="1839" height="890" alt="项目投影片 71:54：项目概览给出块大小、文件与磁盘上限、服务器侧文件系统及可用性优先的目标。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4314" title="从 71:54 打开原片（新标签页，原站可能有声音）" aria-label="从 71:54 打开原片（新标签页，原站可能有声音）"><time>71:54</time></a></div></header>
<div>
<h4 id="s4314-title">用参数表对齐讨论的尺度</h4>
<p>作者列的是 4096 字节块、最大文件 2 MB、最大磁盘容量 32 GB。上方两行给出和 Frangipani 的差别：用 Raft 代替 Petal，文件系统放在服务器侧。这里的容量不是落盘实测。</p>
</div>
</div>
</div>
</section>

报告者把目标描述成 POSIX 风格的强一致性：一次写成功后，后续读取应看到写入的数据，除非被新的写覆盖。底层有通过 Raft 复制的 data-mode journal，类似预写日志，用于保证更新原子性及崩溃时的语义。

<section class="lecture-slide rag-ppt" id="s4351" aria-labelledby="s4351-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4351-original" title="项目投影片 72:31 · 先圈出 after 与 commit"><img src="assets/screen/mit-6824-21-t4351.webp" width="1856" height="729" alt="项目投影片 72:31：一致性页列出提交后的可见性、data-mode journaling 和带租约的锁。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4351" title="从 72:31 打开原片（新标签页，原站可能有声音）" aria-label="从 72:31 打开原片（新标签页，原站可能有声音）"><time>72:31</time></a></div></header>
<div>
<h4 id="s4351-title">先圈出 after 与 commit</h4>
<p>斜体段落把承诺放在写完成提交之后。下方两项是数据日志和带租约的分布式锁；它们分别在谈更新的原子性和对块的互斥访问。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4380" title="从 73:00 打开原片（新标签页，原站可能有声音）">73:00</a>–75:00 日志、锁和非标准的 write

服务器使用分布式锁、租约和一个很小的块缓存来协调互斥访问。面向客户端提供 open、close、read、write 等类 POSIX 操作。

报告者特别指出，这个 write **不是标准 POSIX write 的完整语义**：接口注释说，它会把客户端缓冲副本中**直到当前 seek 指针为止的部分**连同新数据一起刷回，而不只是把给定缓冲写到指定位置。因此，后面 demo 中“两个客户端写”的含义也要沿着这一接口理解。

<section class="lecture-slide rag-ppt" id="s4449" aria-labelledby="s4449-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4449-original" title="项目投影片 74:09 · 关键注释写着 not a POSIX write"><img src="assets/screen/mit-6824-21-t4449.webp" width="1675" height="885" alt="项目投影片 74:09：PP2 四个操作的代码式接口，Write 注释明确非标准 POSIX 写。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4449" title="从 74:09 打开原片（新标签页，原站可能有声音）" aria-label="从 74:09 打开原片（新标签页，原站可能有声音）"><time>74:09</time></a></div></header>
<div>
<h4 id="s4449-title">关键注释写着 not a POSIX write</h4>
<p>对照 Read 上方的 current seek pointer，再看 Write 上方的 up to the seek pointer。它刷回缓冲前缀和新数据，正是为了让两份文件内容相互竞争。</p>
</div>
</div>
</div>
</section>

左侧终端先打开文件 `tt`，写入 `something`，右侧随后读取同一文件。下一步让两边同时刷新各自的本地副本，模拟并发冲突。

<section class="lecture-slide rag-ppt" id="s4488" aria-labelledby="s4488-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4488-original" title="录屏演示 74:48 · 先打开 tt，拿到描述符 0"><img src="assets/screen/mit-6824-21-t4488.webp" width="613" height="388" alt="录屏演示 74:48：第一个终端创建文件 tt 并用描述符 0 发出写入。" /></figure>
<div><span>录屏演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4488" title="从 74:48 打开原片（新标签页，原站可能有声音）" aria-label="从 74:48 打开原片（新标签页，原站可能有声音）"><time>74:48</time></a></div></header>
<div>
<h4 id="s4488-title">先打开 tt，拿到描述符 0</h4>
<p>图中提示找不到文件，接着创建并打开它，得到 fd 0。底行才是 write 0 something，请先分清这里的 0 指代的是哪个对象。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4492" aria-labelledby="s4492-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4492-original" title="录屏演示 74:52 · 写九个字节，等这次提交完成"><img src="assets/screen/mit-6824-21-t4492.webp" width="616" height="306" alt="录屏演示 74:52：第一个终端记录提交 something 与写入九字节。" /></figure>
<div><span>录屏演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4492" title="从 74:52 打开原片（新标签页，原站可能有声音）" aria-label="从 74:52 打开原片（新标签页，原站可能有声音）"><time>74:52</time></a></div></header>
<div>
<h4 id="s4492-title">写九个字节，等这次提交完成</h4>
<p>左侧可以读到多条 Committing blk，随后是 Committed 和 Wrote 9 bytes。something 有九个字母，下一次读取应该得到这一串。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4499" aria-labelledby="s4499-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4499-original" title="录屏演示 74:59 · 右端先输错一次，再读到同一串"><img src="assets/screen/mit-6824-21-t4499.webp" width="486" height="260" alt="录屏演示 74:59：另一个终端用描述符重新读取，显示 something。" /></figure>
<div><span>录屏演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4499" title="从 74:59 打开原片（新标签页，原站可能有声音）" aria-label="从 74:59 打开原片（新标签页，原站可能有声音）"><time>74:59</time></a></div></header>
<div>
<h4 id="s4499-title">右端先输错一次，再读到同一串</h4>
<p>打开 tt 后得到文件描述符 0。用名字读先出现 Invalid arguments，改用描述符后可以辨出 Read data: something。这个细节正好把接口页和操作连在一起。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–77:00 并发覆盖演示与明确未完成项

两个客户端同时提交文件副本，报告者说两个事务都进入日志的不同位置，最终由其中一个完整覆盖结果胜出；按报告者解释，是左侧客户端的事务胜出。其主张是不会出现两个副本字节交错混合的半成品；一次演示不能替所有并发交错作证。

<section class="lecture-slide rag-ppt" id="s4516" aria-labelledby="s4516-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4516-original" title="录屏演示 75:16 · 两个本地副本开始走不同的路"><img src="assets/screen/mit-6824-21-t4516.webp" width="1146" height="382" alt="录屏演示 75:16：两个终端各自打开文件，左边准备更长的写入。" /></figure>
<div><span>录屏演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4516" title="从 75:16 打开原片（新标签页，原站可能有声音）" aria-label="从 75:16 打开原片（新标签页，原站可能有声音）"><time>75:16</time></a></div></header>
<div>
<h4 id="s4516-title">两个本地副本开始走不同的路</h4>
<p>左侧读出了 something，底行开始输入更长的字符串。右边也已重新打开同一个文件。两个窗口的并列说明操作来自不同客户端，不代表两笔写有同一个提交位置。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4532" aria-labelledby="s4532-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4532-original" title="录屏演示 75:32 · 日志里的两段，不是两个成功就能合并"><img src="assets/screen/mit-6824-21-t4532.webp" width="1158" height="251" alt="录屏演示 75:32：左侧显示两段日志并写入二十二字节，右侧写入七字节。" /></figure>
<div><span>录屏演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4532" title="从 75:32 打开原片（新标签页，原站可能有声音）" aria-label="从 75:32 打开原片（新标签页，原站可能有声音）"><time>75:32</time></a></div></header>
<div>
<h4 id="s4532-title">日志里的两段，不是两个成功就能合并</h4>
<p>左边能看到 Replaying block segment 0 和 1，以及后面的 Committed。两边底行各自写入 22 与 7 字节；它们并不意味着文件最后就一定增长了 29 字节。</p>
</div>
</div>
</div>
</section>

**读图校注：** 左侧能看到日志先后处理两段，两个终端分别报告写入 22 和 7 字节。胜出顺序是报告者结合日志的解释；片中没有给出两端都在最后一次提交后再独立完整读回的对照。

小组列出限制：只有一个根目录；块目前存在 RAM，真正写入磁盘仍待完成，投影片还特别提醒写放大；只支持直接 inode 块指针，没有间接块；还可增加 FUSE 层或更完整的 POSIX 兼容性。持久化尚未完成尤其限制了“崩溃恢复”能被外推到哪些故障情形。

<section class="lecture-slide rag-ppt" id="s4561" aria-labelledby="s4561-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4561-original" title="项目投影片 76:01 · 真正持久化仍在下一步"><img src="assets/screen/mit-6824-21-t4561.webp" width="1498" height="666" alt="项目投影片 76:01：后续工作列出目录、块持久化、间接寻址与 FUSE 或 POSIX 兼容。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4561" title="从 76:01 打开原片（新标签页，原站可能有声音）" aria-label="从 76:01 打开原片（新标签页，原站可能有声音）"><time>76:01</time></a></div></header>
<div>
<h4 id="s4561-title">真正持久化仍在下一步</h4>
<p>Future Direction 的第二条是 Persist blocks to disk，下面接着提醒写放大。目录、间接块和 FUSE 也列在这里；不能从终端里出现 disk 一词推断它们已经完成。</p>
</div>
</div>
</div>
</section>

问到测试时，小组说先对各层做测试，尽量 mock 下层，包括块层、Raft 键值存储和 journal，再做集成测试。

<span class="lecture-point" id="t4620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4620" title="从 77:00 打开原片（新标签页，原站可能有声音）">77:00</a>–79:20 问答：测试证据与比 POSIX 更强的原子性

小组称设计了五个集成情景，demo 是其中较有意思的一个；字幕在这一处把相关词识别为 `partitions`，不能据此确认五个全是网络分区测试。还尝试过压力测试，但受时间限制并未完全做好。仓库在口述中被提及，却没有可恢复地址。

提问者指出，并发写整个文件都以完整事务胜出的语义，可能比 POSIX 本身对这种情况要求的更强。小组承认这有些意外，认为 journal 和块写原子性使覆盖保持干净。

进一步追问说，若更积极缓存而不立即记日志，行为可能不同；小组回应这正是当前不积极缓存的原因，块缓存大小只有一个。最后转入游戏框架。

## 项目八 · Pinguino 的游戏房间在断网时归谁？

<span class="lecture-point" id="t4760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4760" title="从 79:20 打开原片（新标签页，原站可能有声音）">79:20</a>–82:00 Pinguino：按区域分散游戏逻辑

最后一组设计容错的多人游戏框架，项目名 **Pinguino** 可由题名页与演示页面相互核对。以分房间的游戏或匹配大厅为背景，单一中央服务器同时处理全部玩家动作，会成为性能瓶颈及故障点。

<section class="lecture-slide rag-ppt" id="s4846" aria-labelledby="s4846-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4846-original" title="项目投影片 80:46 · 游戏中的瓶颈和等待"><img src="assets/screen/mit-6824-21-t4846.webp" width="1539" height="525" alt="项目投影片 80:46：蓝底问题页写有中心游戏服务器瓶颈和延迟、容错权衡。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4846" title="从 80:46 打开原片（新标签页，原站可能有声音）" aria-label="从 80:46 打开原片（新标签页，原站可能有声音）"><time>80:46</time></a></div></header>
<div>
<h4 id="s4846-title">游戏中的瓶颈和等待</h4>
<p>第一条说所有动作过同一台服务器会形成瓶颈，第二条把延迟与容错并列。把逻辑分区只解答了前一个问题。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4855" aria-labelledby="s4855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4855-original" title="项目投影片 80:55 · 原页写作 Pinguino"><img src="assets/screen/mit-6824-21-t4855.webp" width="1916" height="488" alt="项目投影片 80:55：Pinguino 项目题名，说明它面向容错游戏框架。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4855" title="从 80:55 打开原片（新标签页，原站可能有声音）" aria-label="从 80:55 打开原片（新标签页，原站可能有声音）"><time>80:55</time></a></div></header>
<div>
<h4 id="s4855-title">原页写作 Pinguino</h4>
<p>读题名后半句 A Fault Tolerant Game Framework。项目交付的是供游戏开发者选用的框架，并不是要用演示前端的复杂度衡量它。</p>
</div>
</div>
</div>
</section>

方案把游戏区域分配给多个 worker。一个房间的玩家主要与同房间玩家和物体交互，不需要每次动作都经过全局服务器。一个 worker 还可以负责多个低负载房间，不强制一房一机。

<section class="lecture-slide rag-ppt" id="s4885" aria-labelledby="s4885-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4885-original" title="项目投影片 81:25 · 为什么一个 worker 下有两块冰"><img src="assets/screen/mit-6824-21-t4885.webp" width="1801" height="861" alt="项目投影片 81:25：协调器连接三个工作节点示例和一个备份，第一工作节点有两个区域。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4885" title="从 81:25 打开原片（新标签页，原站可能有声音）" aria-label="从 81:25 打开原片（新标签页，原站可能有声音）"><time>81:25</time></a></div></header>
<div>
<h4 id="s4885-title">为什么一个 worker 下有两块冰</h4>
<p>左下 Worker 1 框里是两个区域，另两框各画一只企鹅。右上黄色的 Coordinator Backup 备份的是协调关系，不是所有角色每次移动都要经过的总服务器。</p>
</div>
</div>
</div>
</section>

核心权衡是延迟与容错：如果每一步移动都同步等待可靠复制，游戏体验可能受影响；但关键交易又不能因为换服务器丢失。

<span class="lecture-point" id="t4920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=4920" title="从 82:00 打开原片（新标签页，原站可能有声音）">82:00</a>–84:00 协调器、备份与未来负载均衡

协调器维护区域到 worker、worker 到副本，以及玩家相关映射。每个 worker 有两个副本；协调器自身也有一个备份，相关映射变化在完全处理前送往备份。

大部分高频动作由 worker 处理，协调器主要管理元数据和心跳。worker 出问题时，它负责重新安排玩家；由于区域归属集中管理，这个结构也有利于迁移区域和做负载均衡。

这里后续会说明，跨区域移动和区域级负载均衡仍是未来工作，因此“结构支持这些方向”不代表已经实现自动迁移。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–86:00 两种动作接口分别承诺什么

开发者把游戏视为状态机，定义动作类型，并选择 fast move 或 stable move。Fast move 优先尽快处理，减少延迟；stable move 在完整处理前确保动作到达两个副本，面向购买物品等重要状态变化。

如果主要 worker 故障，stable move 的目标是让接手节点能恢复已经完成的关键交易；fast move 不作同样承诺。报告者以自己的小 demo 区分二者：企鹅坐标移动使用 fast move，聊天消息使用 stable move。位置偶尔跳动可以接受，聊天记录则不希望无故消失。

<section class="lecture-slide rag-ppt" id="s5091" aria-labelledby="s5091-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5091-original" title="项目投影片 84:51 · 动作类型和确认策略是两件事"><img src="assets/screen/mit-6824-21-t5091.webp" width="1554" height="1056" alt="项目投影片 84:51：开发者接口列出两类提交方法、带坐标的移动和带正文的聊天数据结构。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5091" title="从 84:51 打开原片（新标签页，原站可能有声音）" aria-label="从 84:51 打开原片（新标签页，原站可能有声音）"><time>84:51</time></a></div></header>
<div>
<h4 id="s5091-title">动作类型和确认策略是两件事</h4>
<p>上面两行分别是 sendFastMove 和 sendStableMove；再看下面的 Move 与 ChatMessage。前者带 X、Y，后者带 Message，两者都有 Username。把哪种动作交给哪条路径，是开发者的选择。</p>
</div>
</div>
</div>
</section>

这里“动作会到副本”与“客户端成功前已确认复制”是两件事，stable move 强调后者。

<span class="lecture-point" id="t5160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5160" title="从 86:00 打开原片（新标签页，原站可能有声音）">86:00</a>–88:00 游戏演示与功能边界

报告者说，极简前端中的企鹅移动由 worker 0 处理，动作也传给 worker 1、2。日志能看到两次移动和一条聊天消息；聊天走 stable move。报告者也说日志里不容易直接看出等待过程。在人为加入网络延迟时，stable move 会比 fast move 更慢。

<section class="lecture-slide rag-ppt" id="s5201" aria-labelledby="s5201-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5201-original" title="课堂演示 86:41 · 先看位置，还没看日志"><img src="assets/screen/mit-6824-21-t5201.webp" width="1116" height="667" alt="课堂演示 86:41：演示网页的标题与初始企鹅位置。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5201" title="从 86:41 打开原片（新标签页，原站可能有声音）" aria-label="从 86:41 打开原片（新标签页，原站可能有声音）"><time>86:41</time></a></div></header>
<div>
<h4 id="s5201-title">先看位置，还没看日志</h4>
<p>网页左上写着 Welcome to Pinguino!；小企鹅先在画面左下方。先记住它对左边界的位置，下一帧看它向哪边移动。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s5210" aria-labelledby="s5210-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5210-original" title="课堂演示 86:50 · 同一窗口，企鹅向右上移动"><img src="assets/screen/mit-6824-21-t5210.webp" width="1116" height="667" alt="课堂演示 86:50：相同裁切范围里企鹅移至更靠右、靠上的位置。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5210" title="从 86:50 打开原片（新标签页，原站可能有声音）" aria-label="从 86:50 打开原片（新标签页，原站可能有声音）"><time>86:50</time></a></div></header>
<div>
<h4 id="s5210-title">同一窗口，企鹅向右上移动</h4>
<p>对照上一幅，企鹅已经换了位置。仅凭前端图像能说位置变了，还不知道哪份副本收到了动作。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s5212" aria-labelledby="s5212-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5212-original" title="课堂演示 86:52 · 两次 fast move 也发送给副本"><img src="assets/screen/mit-6824-21-t5212.webp" width="656" height="231" alt="课堂演示 86:52：两次快速移动都向两个副本发送，日志打印相应坐标。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5212" title="从 86:52 打开原片（新标签页，原站可能有声音）" aria-label="从 86:52 打开原片（新标签页，原站可能有声音）"><time>86:52</time></a></div></header>
<div>
<h4 id="s5212-title">两次 fast move 也发送给副本</h4>
<p>日志中每次都有发往 worker 1、worker 2 的记录，后面的位置分别是 (462, 210) 和 (397, 167)。快路径并不是完全不复制。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s5234" aria-labelledby="s5234-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5234-original" title="课堂演示 87:14 · 聊天区多出一条 hi"><img src="assets/screen/mit-6824-21-t5234.webp" width="278" height="89" alt="课堂演示 87:14：网页聊天区出现 You: hi，下方是发送按钮和输入栏。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5234" title="从 87:14 打开原片（新标签页，原站可能有声音）" aria-label="从 87:14 打开原片（新标签页，原站可能有声音）"><time>87:14</time></a></div></header>
<div>
<h4 id="s5234-title">聊天区多出一条 hi</h4>
<p>发送按钮上方显示 You: hi。它说明演示界面出现了一条消息，却没有给出消息到达两个副本的时间。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s5238" aria-labelledby="s5238-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5238-original" title="课堂演示 87:18 · 把 fast 与 stable 放在同一段日志里"><img src="assets/screen/mit-6824-21-t5238.webp" width="655" height="320" alt="课堂演示 87:18：同一日志列出快速移动、稳定聊天、两份副本发送记录和消息 hi。" /></figure>
<div><span>课堂演示</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5238" title="从 87:18 打开原片（新标签页，原站可能有声音）" aria-label="从 87:18 打开原片（新标签页，原站可能有声音）"><time>87:18</time></a></div></header>
<div>
<h4 id="s5238-title">把 fast 与 stable 放在同一段日志里</h4>
<p>上半段是 fast move，下半段是 sending chat message、stable move 及发往两个副本的记录，最终打印 typed: hi。没有独立的确认时间戳，不能从行序量出稳定路径多等了多久。</p>
</div>
</div>
</div>
</section>

随后明确列出尚未实现的功能：玩家现在加入后被分配到一个房间，不能自由跨房间切换；理想情况是通过协调器获得新区域状态和新 worker 位置。让一个 worker 管理多个区域的设计，也是在为未来区域负载均衡预留空间。

<section class="lecture-slide rag-ppt" id="s5277" aria-labelledby="s5277-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5277-original" title="项目投影片 87:57 · 区域能分配，不等于能平滑切换"><img src="assets/screen/mit-6824-21-t5277.webp" width="1557" height="520" alt="项目投影片 87:57：未来工作包括跨区域移动和按区域平衡工作节点负载。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5277" title="从 87:57 打开原片（新标签页，原站可能有声音）" aria-label="从 87:57 打开原片（新标签页，原站可能有声音）"><time>87:57</time></a></div></header>
<div>
<h4 id="s5277-title">区域能分配，不等于能平滑切换</h4>
<p>Future Work 下只有两项：区域间无缝迁移与按区域给 worker 做负载均衡。这能帮助判断前面系统图里的箭头表示结构，还是已经做完的功能。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t5280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5280" title="从 88:00 打开原片（新标签页，原站可能有声音）">88:00</a>–90:00 问答：原子动作与分区中的协调器

动作是否原子？小组回答，动作顺序处理，对涉及变量加锁后再修改。

接下来的问题是：若网络分区把主协调器与一部分 worker 留在一侧，备份与另一部分留在另一侧，会怎样？第一位回答者说，worker 通常只联系主协调器，备份在主失效后接管；隔离 worker 仍可能与玩家继续交互，但整体区域映射的变化暂时不能经由主协调器处理。

**这里先记下“只联系主协调器”。** 下一位发言者对备份能做什么又有补充，两个回答之间留下了一个分区时的难题。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–92:00 问答：同一个房间会不会在两侧分叉

另一位成员说，备份在分区期间会为它能联系到的 worker 充当协调器，重连后再把数据交给原协调器合并。提问者立即指出风险：两侧都试图给无法联系的区域补副本时，同一房间可能被两边接管并继续演化。

小组尝试用“房间属于一个 worker”“某些副本会被放弃”“玩家也无法联系失联 worker”“重连后优先较新的副本”等解释回应，但字幕中的论述并未形成明确、统一的防分叉规则。

<section class="lecture-slide rag-ppt" id="s5421" aria-labelledby="s5421-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5421-original" title="项目投影片 90:21 · 分区问题让大家重新调出这张图"><img src="assets/screen/mit-6824-21-t5421.webp" width="1062" height="434" alt="项目投影片 90:21：问答回到协调器、协调器备份及其下工作节点的连接关系。" /></figure>
<div><span>项目投影片</span><a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5421" title="从 90:21 打开原片（新标签页，原站可能有声音）" aria-label="从 90:21 打开原片（新标签页，原站可能有声音）"><time>90:21</time></a></div></header>
<div>
<h4 id="s5421-title">分区问题让大家重新调出这张图</h4>
<p>这次只看上面两块黄色框。连接表明主备有联系，却没有画出失联后谁仍能分配同一房间。下方各条箭头也没有标明冲突历史如何合并。</p>
</div>
</div>
</div>
</section>

因此，本段保留为**设计尚待澄清的问答**。不能把“取更新副本”补成已经解决并发历史冲突，也不能代替报告者补出多数派、任期或 fencing 协议。

<span class="lecture-point" id="t5520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5520" title="从 92:00 打开原片（新标签页，原站可能有声音）">92:00</a>–93:00 问答：为什么用移动和聊天作 API 示例

小组解释，框架真正区分的是快速动作与稳定动作；“移动”和“聊天”只是前端方便展示的两种实例。稳定动作通常较少，适合不能丢的交易，即使耗时稍长也可接受；高频移动则更重视延迟。

主持人宣布本轮项目展示结束，肯定各组成果。随后有人回到第一组投票系统追问安全性。

## 回到投票问题与学期收尾

<span class="lecture-point" id="t5580" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5580" title="从 93:00 打开原片（新标签页，原站可能有声音）">93:00</a>–95:00 补问投票系统：怎样限制恶意选民

提问者设想，选民给不同计票者提交彼此不一致的内容，甚至与另一人配合，使某些总和仍然看似正常；系统有没有检查每个人是否正确投票？

第一组再次明确：**没有处理恶意投票**。这对真实选举很重要，但超出此次项目选择的范围。可以回看[第一组的诚实执行前提](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s0353)与[第二组额外要求输入合法的那一页](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s0924)；不能把后一组所做的检查记在前一组名下。一个曾考虑、后来未实现的方向是公开账本与零知识证明，使参与者能证明自己提交的份额确实满足相应关系。报告者没有把它列为已实现功能。

这段补问与最初的 fail-stop 模型一致，也说明“隐私”“正确计票”“恶意选民防护”不能当成同一个保证。

<span class="lecture-point" id="t5700" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=bu41Qt9G5Qo&amp;t=5700" title="从 95:00 打开原片（新标签页，原站可能有声音）">95:00</a>–98:00 最后一课与结束后的交流

教师正式结束本学期课堂，感谢同学在疫情学期的参与、邮件与问题交流，希望以后有机会见面，也感谢助教在实验调试上的帮助，并祝期末考试顺利。

愿意继续讨论的同学和项目组可以留下。随后有学生询问已邮件联系过的考试安排，教师说明正在处理，会另行回复；字幕中的个别人名或短语不清，不据此补写具体安排。最后是同学致谢、教师回应并停止录制。

## 引用与整理边界

- MIT 6.824 Spring 2021，第 21 讲，原片 [Lecture 21: Project Presentations](https://www.youtube.com/watch?v=bu41Qt9G5Qo)，MIT 6.824: Distributed Systems 频道，2021-05-20，98:00。元数据标明 Creative Commons Attribution（允许再利用），具体版本未提供。各项目的投影片、界面与演示归相应作者，中文译述与读图说明为本站整理。
- 依据全部 2,829 条英文原语言自动字幕和原片画面，按话题取整秒分节。截取教学区域，裁除或遮去头像、姓名、账号及无关窗口；时间标记是取样点，不代表准确换页时间。未核音，未运行项目，亦未从画面追查个人、代码仓库或外部演示站点。

- 首条字幕在 00:09.840；末条结束于 98:01.280，比整数视频时长多 1.280 秒，原始值保留。视频范围内字幕区间并集有 96 个空隙，合计 193.794 秒；最长是开头的 9.840 秒，最长内部空隙为 75:39.840–75:48.800（8.960 秒，处于文件系统展示）。这些不等于实测静音或已知漏讲内容。本页不以连续标题表示逐毫秒内容都已恢复。
- Shamir、Raft、9P、single-decree Paxos 等可由上下文辨认的术语做常规拼写整理；专名优先依据可辨画面，画面不足时仍注明字幕的不确定性。
- 同日 AnalogicFS 指定阅读另见[课程资料](#/c/mit-6.824-2021/lec/lec21?v=materials)，没有被补入展示时间轴。
