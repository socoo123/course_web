---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 4: Primary-Backup Replication；视频 ID gXiDmq1zDq4，英文原语言自动字幕
video: Lecture 4: Primary-Backup Replication · 93:00 · 2021-02-25 · MIT 6.824: Distributed Systems
license: 本视频独立查询的元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明确；本页为中文整理，技术校注另行标识。
status: 已顺序阅读全部 2484 条字幕，整理为 36 个连续时间段，含课后问答；42:18–50:00 为分组活动及零散会务字幕，不能恢复分组讨论。已核对原片板书、投图和分组间隔，未核音；末条字幕至 93:01.520，末句未完。
---

# L4 中文译稿：主备复制

<style>
.reading :not(pre) > code {overflow-wrap:anywhere}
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

这节课的图要往返看几次：红色输出在哪里停下，绿色线通到谁，日志上什么时候多出一根反向箭头。正文按课堂顺序译述，保留课后问答；每张画面旁另写读图提示。

## 主机消失了，还是心跳没到？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–02:00 主备复制为何值得单独上一讲

今天讨论 primary-backup replication，也就是主备复制。这只是第一次系统地介绍这个主题，后面整个学期还会不断回来讨论。VMware Fault Tolerance 这篇论文很适合作为入口，因为它把许多复制系统都会遇到的问题放在了一个清楚的设计中。

今天先讨论复制能够容忍哪些故障、不能容忍哪些故障，再看主备方案共有的挑战。接着介绍两条主要路线：状态转移，以及复制状态机。今天的论文采用后者；课程后面的实验也会沿着复制状态机的方向做。上次 GFS 对 chunk 的复制同样可以从这个角度理解。最后用 VMware FT 把这些抽象问题具体化。

<section class="lecture-slide rag-ppt" id="s0139" aria-labelledby="s0139-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0139-original" title="课堂板书 02:19 · 先决定复制什么"><img src="assets/screen/mit-6824-04-t0139.webp" width="1627" height="726" alt="课堂板书 02:19：课程计划将复制分为传状态和复制状态机。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=139" title="从 02:19 打开原片（新标签页，原站可能有声音）" aria-label="从 02:19 打开原片（新标签页，原站可能有声音）"><time>02:19</time></a></div></header>
<div>
<h4 id="s0139-title">先决定复制什么</h4>
<p>右边从 2 approaches 分叉：上面是 state transfer，下面是 replicated state machine。下面的 VM FT 是贯穿这两种取舍的例子，不是第三种互斥的方案。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=120" title="从 02:00 打开原片（新标签页，原站可能有声音）">02:00</a>–05:00 先限定故障：机器正确运行，然后停止

讲师先说明课前问题的答复方式：午夜之前发来的通常都已回复，之后发来的会尽力处理。尚未回答的问题可以在讲课时直接提出，不必等到最后。

我们大部分论文与实验采用的模型是 fail-stop：计算机正常工作时遵守协议，计算结果正确；发生故障后停止，而不是继续向外发出任意错误结果。例如风扇坏了，处理器过热，机器关机；有人绊掉电源线，机器突然消失；网络线断了，机器可能仍在执行，但外部无法与它通信。

<section class="lecture-slide rag-ppt" id="s0288" aria-labelledby="s0288-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0288-original" title="课堂板书 04:48 · 箭头终点是机器停止"><img src="assets/screen/mit-6824-04-t0288.webp" width="1644" height="564" alt="课堂板书 04:48：fail-stop 指向停止工作的计算机。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=288" title="从 04:48 打开原片（新标签页，原站可能有声音）" aria-label="从 04:48 打开原片（新标签页，原站可能有声音）"><time>04:48</time></a></div></header>
<div>
<h4 id="s0288-title">箭头终点是机器停止</h4>
<p>fail-stop 下面的 failure → stops computer 给的是本讲的故障假设。假设机器停止后不再计算，不等于其他机器能立刻知道它已经停止。</p>
</div>
</div>
</div>
</section>

软件有时也会努力把部分错误转化为“停止”。例如检查数据的 checksum，发现不一致就停止服务，而不是继续使用可能损坏的数据。这样的模型让我们可以把注意力集中在“一个正确参与者突然不再工作”之后怎么办。

> **编者校注：** 网络断开不等于物理机器已停止。课堂随后马上用网络分区说明：其他节点不能仅凭失联断言它已崩溃。

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）">05:00</a>–07:00 多放一份机器，并不能修复所有错误

逻辑错误是一个明显的边界。假如程序在某条路径上错误地除以零，主机运行同一段程序会失败，备机也可能同样失败。复制相同软件没有自动消除软件缺陷。

配置错误也类似：描述副本位置的配置本身写错，增加副本并不会使配置自动正确。本课程大部分时间也不处理恶意节点伪造消息、故意破坏协议的情况；这类问题到学期后面才会接触。

还有一些故障是否能容忍，取决于部署。例如地震摧毁一个机房，如果主备就在同一机房，两份一起消失；若它们在足够远的地方，才可能由幸存者继续服务。可见“有两个副本”不是完整的容错说明，还必须看故障会不会同时影响两个副本。

<section class="lecture-slide rag-ppt" id="s0405" aria-labelledby="s0405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0405-original" title="课堂板书 06:45 · 为什么偏偏地震前面有个 maybe"><img src="assets/screen/mit-6824-04-t0405.webp" width="1644" height="918" alt="课堂板书 06:45：除停止外另列软件、配置、恶意参与者和相关灾害。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=405" title="从 06:45 打开原片（新标签页，原站可能有声音）" aria-label="从 06:45 打开原片（新标签页，原站可能有声音）"><time>06:45</time></a></div></header>
<div>
<h4 id="s0405-title">为什么偏偏地震前面有个 maybe</h4>
<p>logic bugs、configuration error 与 malicious 都写在第二组。第三组另写 maybe: earthquake，提醒我们要看一场灾害波及几份副本，而不能把冗余份数当成无条件保证。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=420" title="从 07:00 打开原片（新标签页，原站可能有声音）">07:00</a>–09:00 第一项挑战：你怎么知道主机真的死了

在分布式系统里，观察到收不到消息，无法直接区分“机器故障”和“网络分区”。主机可能仍在运行，只是备机无法访问它；甚至还有一些客户端能够访问主机。

如果备机此时自行宣布成为主机，就可能有两台机器同时处理请求。一部分客户端访问原主机，另一部分访问新主机，两个状态不断分叉。网络恢复以后，不能指望这些不同的修改自动变成一个正确的状态。

这就是 split brain，脑裂。上次讨论 GFS 已经遇到这个问题，今天会再次遇到，下周还会继续。复制协议必须有明确的办法避免出现两个独立的主机。

<section class="lecture-slide rag-ppt" id="s0528" aria-labelledby="s0528-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0528-original" title="课堂板书 08:48 · 第一个问题留着问号"><img src="assets/screen/mit-6824-04-t0528.webp" width="1632" height="553" alt="课堂板书 08:48：是否主机已死与脑裂风险。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=528" title="从 08:48 打开原片（新标签页，原站可能有声音）" aria-label="从 08:48 打开原片（新标签页，原站可能有声音）"><time>08:48</time></a></div></header>
<div>
<h4 id="s0528-title">第一个问题留着问号</h4>
<p>Has primary failed? 的下面写 split-brain system。只凭没有听到对方回应，两边都可能得出对方停了的判断。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00 同步、切换与“最新状态”是不同问题

第二项挑战是让主备保持同步。我们希望主机故障以后，备机能接着主机的工作继续执行。对客户端而言，整个复制系统应像一台更可靠的机器，而不是在切换以后突然给出不可能出现的结果。

这要求修改不能遗漏，顺序不能颠倒，而且同一修改在两边必须产生相同效果。如果操作具有非确定性，只把看起来相同的操作送过去还不够。

第三项挑战发生在实际切换的瞬间。主机可能执行到操作的一半，也可能刚要发送回复。备机需要知道自己应该继续什么，但它通常无法判断最后一个回复到底已经发出，还是还没发出。能否再发一遍？这也属于协议的一部分。

<section class="lecture-slide rag-ppt" id="s0709" aria-labelledby="s0709-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0709-original" title="课堂板书 11:49 · 在同步和切换之间插入两条约束"><img src="assets/screen/mit-6824-04-t0709.webp" width="1644" height="918" alt="课堂板书 11:49：失效检测、按序同步、非确定性与切换问题。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=709" title="从 11:49 打开原片（新标签页，原站可能有声音）" aria-label="从 11:49 打开原片（新标签页，原站可能有声音）"><time>11:49</time></a></div></header>
<div>
<h4 id="s0709-title">在同步和切换之间插入两条约束</h4>
<p>Keep primary/backup in sync 下方分别写了 apply changes in order 和 non-determinism。顺序与确定性都成立，还要处理最后一行 fail over 时最后一个输出的命运。</p>
</div>
</div>
</div>
</section>

**问：什么时候需要 failover？这个词是什么意思？**

答：主机不再能提供服务时，由备机接管，这就叫 failover。若有多个备机，还需要判断哪个拥有最新状态。甚至可能所有机器都停止后重新启动，但各自保存的进度不同。今天的系统不会展开所有这些问题，后面的协议会处理更多情形。

## 把状态搬过去，还是把执行重演一遍？

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00 两种路线：传状态，或传操作

状态转移的直观方式是：客户端请求主机，主机修改自身状态，再把状态或状态变化交给备机。若希望已回复给客户端的修改不会在切换时消失，就不能在相应状态还没有受到保护时随意回复。

<section class="lecture-slide rag-ppt" id="s0800" aria-labelledby="s0800-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0800-original" title="课堂板书 13:20 · 先画状态转移"><img src="assets/screen/mit-6824-04-t0800.webp" width="1646" height="561" alt="课堂板书 13:20：第一条路线由 P 向 B 传状态。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=800" title="从 13:20 打开原片（新标签页，原站可能有声音）" aria-label="从 13:20 打开原片（新标签页，原站可能有声音）"><time>13:20</time></a></div></header>
<div>
<h4 id="s0800-title">先画状态转移</h4>
<p>从 C 到 P，再从 P 到 B。P 和 B 中间狭窄处写的是检查点和状态，强调传输的是主机已产生的状态，而不是给另一个执行者重做的请求。</p>
</div>
</div>
</div>
</section>

另一种方式是 replicated state machine，简称 RSM：主机把操作交给备机，由备机自己执行，而不是把执行后产生的大量状态全部搬过去。课堂画出的概念流程是，主机收到请求，将操作发送给备机，备机执行并确认，主机执行并回复。

<section class="lecture-slide rag-ppt" id="s0917" aria-labelledby="s0917-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0917-original" title="课堂板书 15:17 · 再画复制状态机"><img src="assets/screen/mit-6824-04-t0917.webp" width="1644" height="918" alt="课堂板书 15:17：上下对照状态转移与发送操作的 RSM。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=917" title="从 15:17 打开原片（新标签页，原站可能有声音）" aria-label="从 15:17 打开原片（新标签页，原站可能有声音）"><time>15:17</time></a></div></header>
<div>
<h4 id="s0917-title">再画复制状态机</h4>
<p>下图 P 到 B 的箭头明确标 operations。上下两行端点相同，差别在跨越网络的东西：计算结果还是重做计算所需的操作。</p>
</div>
</div>
</div>
</section>

两种方法最终都要达到一个条件：从同一个初始状态出发，在主机发生修改后，备机也能到达匹配的状态。只要这个条件成立，切换才有可能看起来像同一台机器继续运行。

> **编者校注：** 这里的先后顺序是入门示意，不是所有 RSM 的统一执行顺序。VMware FT 后面明确区分“备机已收到日志”和“备机已经执行日志”，主机放行输出并不必须等待备机执行完毕。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00 为什么传操作可能更便宜

假设一个操作会产生 1 GB 状态变化，传送全部变化就需要搬运这 1 GB；如果操作本身很短，而且备机能确定地重新计算结果，发送操作可能便宜得多。因此，本课程很多系统采用复制状态机。

GFS 的例子可以帮助理解：主副本把 append 或 write 操作交给其他副本，而不是先独自完成所有修改，再发送整个修改后的文件。VMware FT 所选择的状态机层次更低，接近 x86 机器的执行。

**问：客户端为什么不需要再把结果数据发给备机？**

答：如果两边初始状态相同，操作确定，那么相同操作自然产生相同结果，不必额外发送计算产生的状态。

**追问：怎样判断任意程序中的操作是否确定？**

答：通常要把复制边界内的操作设计成确定的，不允许未受控制的非确定性。稍后会看这个系统怎样处理本来并不确定的机器行为。

> **编者校注：** “传操作”仍包含操作必需的参数和输入数据，并不表示 write 的字节、网络收到的请求等可以省略。省下的是可以由备机重新计算的状态变化。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00 可以混合两种方式，复制层次也可以不同

**问：有没有混合方案？**

答：有。正常运行时可以传操作；当副本失败，需要创建一个全新的副本时，再先传送已有副本的状态。建立新副本相对少见，正常运行中的操作复制则十分频繁。

接下来考虑复制哪个层次。GFS 复制的是应用层操作，协议理解 append 和 write 的含义。因此应用本身必须参与容错：知道怎样转发操作、怎样保证它们按照要求执行。

VMware FT 的特别之处是把复制放在机器层次。状态包含寄存器和内存，执行是普通机器指令。原有应用和操作系统不需要为了容错而修改，就能够运行在这样一个被复制的机器环境中。

换句话说，原本完全没有为容错设计的业务程序，也有机会得到透明的主备保护。这种透明性，是论文最有吸引力的地方。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00 为什么虚拟机监控器是关键

普通加法、分支、函数调用容易理解，但机器还会遇到中断等外部事件。假如主机收到中断，怎样使备机在合适的位置收到同样的中断？这是机器层复制必须解决的问题。

历史上可以依靠昂贵的专用硬件，让两个或三个处理器严格同步运行，并使用硬件机制协调或投票。课堂以航空系统等场景说明这条路线，但那不是今天系统的目标。这里想保护的是普通企业应用，并尽量使用普通服务器。

论文采用的工具是 virtualization。让虚拟机监控器控制执行环境，就不必要求两台实体处理器在物理时钟上严格同步。监控器能够截获外部事件，然后控制这些事件何时对客户机可见。

<section class="lecture-slide rag-ppt" id="s1397" aria-labelledby="s1397-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1397-original" title="课堂板书 23:17 · 应用层能看懂文件，机器层能截获事件"><img src="assets/screen/mit-6824-04-t1397.webp" width="1644" height="918" alt="课堂板书 23:17：文件级操作与透明的机器级复制对比。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1397" title="从 23:17 打开原片（新标签页，原站可能有声音）" aria-label="从 23:17 打开原片（新标签页，原站可能有声音）"><time>23:17</time></a></div></header>
<div>
<h4 id="s1397-title">应用层能看懂文件，机器层能截获事件</h4>
<p>application-level 后面列出 file、append 和 write。下半页 machine level 旁写 transparent!，再补 virtual machines；免改应用的代价是还得照料客户机操作系统。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–26:00 透明性的价值与单核限制

客户端希望看到的是一个服务器，而不是自己管理两份执行。VMware FT 既是一个清楚的教学案例，也是实际产品中的设计。

<section class="lecture-slide rag-ppt" id="s1520" aria-labelledby="s1520-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1520-original" title="课堂板书 25:20 · 从 C 看 S，才是透明性的检验"><img src="assets/screen/mit-6824-04-t1520.webp" width="1644" height="918" alt="课堂板书 25:20：虚拟化透明复制，对客户表现为单机。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1520" title="从 25:20 打开原片（新标签页，原站可能有声音）" aria-label="从 25:20 打开原片（新标签页，原站可能有声音）"><time>25:20</time></a></div></header>
<div>
<h4 id="s1520-title">从 C 看 S，才是透明性的检验</h4>
<p>板书中间是 appears to C that S is a single machine。主备可以运行两份、日志有先后，但客户不应因此看到仿佛两台互相矛盾的服务器。</p>
</div>
</div>
</div>
</section>

不过论文中的实现有重要限制：仅支持单处理器虚拟机，不能让一个客户机内的多个线程在多个虚拟 CPU 上并行执行。许多同学在课前问题里注意到了这一点，后面会解释原因。

讲师提到，后来的产品支持多核，设计可能已变化，也可能采用状态转移；但他没有掌握具体实现，今天不展开。选择这篇早期论文，是因为它非常清楚地展示了复制状态机及其核心困难。

> **版本边界：** 后续产品机制在课堂中明确属于不确定的说明，本页不把它当成已核验的现代产品事实。全文讨论论文对应的 vSphere 4.0 设计。

<span class="lecture-point" id="t1560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）">26:00</a>–29:00 VMM 怎样控制外部事件

virtual machine monitor，VMM，也叫 hypervisor。它运行在物理硬件之上，向上提供虚拟机器；客户机操作系统，例如 Linux，及其应用运行在虚拟机器内。一个实体主机可以运行多个 VM，不过今天主要画一台主机上的一个 VM。

这里 FT 功能放在 hypervisor 中。物理中断不是直接交给客户机 Linux，而是先进入监控器。监控器决定什么时候把虚拟中断交给客户机，因此能够在客户机观察到事件之前把事件记录下来。

<section class="lecture-slide rag-ppt" id="s1728" aria-labelledby="s1728-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1728-original" title="课堂板书 28:48 · 从硬件往上读四层"><img src="assets/screen/mit-6824-04-t1728.webp" width="1024" height="805" alt="课堂板书 28:48：硬件上方是虚拟化容错层、Linux 与应用。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1728" title="从 28:48 打开原片（新标签页，原站可能有声音）" aria-label="从 28:48 打开原片（新标签页，原站可能有声音）"><time>28:48</time></a></div></header>
<div>
<h4 id="s1728-title">从硬件往上读四层</h4>
<p>最下方 HW，上面 VM FT，再上是 Linux 和应用。左边的折返线先把硬件事件送给监控器；要在两边控制交付位置，不能任由物理中断直接钻进客户机。</p>
</div>
</div>
</div>
</section>

计划就是：主机发生外部事件时，主机侧 FT 既把它交给自己的客户机，也通过 logging channel 告诉备机侧 FT。两边运行相同版本的操作系统和应用，并从相同状态开始。

## 主备能同时接管吗？

<span class="lecture-point" id="t1740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）">29:00</a>–32:00 一次请求怎样经过两份执行

客户端发来的网络包先到达主机硬件，再由 FT 接管。FT 将对应输入和事件送往备机，同时把输入交给主机客户机。Linux 按平常方式处理中断、执行程序，最终可能产生一个回复。

<section class="lecture-slide rag-ppt" id="s1845" aria-labelledby="s1845-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1845-original" title="课堂板书 30:45 · 主机侧把一次输入分成两路"><img src="assets/screen/mit-6824-04-t1845.webp" width="1644" height="918" alt="课堂板书 30:45：主机接收客户输入并通过 logging 通道发给备机。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1845" title="从 30:45 打开原片（新标签页，原站可能有声音）" aria-label="从 30:45 打开原片（新标签页，原站可能有声音）"><time>30:45</time></a></div></header>
<div>
<h4 id="s1845-title">主机侧把一次输入分成两路</h4>
<p>底部 C 的箭头先去左边硬件。红线一支经 VM FT 向上进入 Linux，另一支走两台监控器之间的 logging。日志通道连接的是两侧 FT，不是两份应用自己互发 RPC。</p>
</div>
</div>
</div>
</section>

客户机写的是虚拟网卡，看起来像在操作硬件，实际先进入 VMM。VMM 再驱动真实网卡，把回复送给客户端。

<section class="lecture-slide rag-ppt" id="s1909" aria-labelledby="s1909-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1909-original" title="课堂板书 31:49 · 红线什么时候穿过实体网卡"><img src="assets/screen/mit-6824-04-t1909.webp" width="1644" height="918" alt="课堂板书 31:49：主机上的应用输出经 FT 到硬件，再去客户方向。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1909" title="从 31:49 打开原片（新标签页，原站可能有声音）" aria-label="从 31:49 打开原片（新标签页，原站可能有声音）"><time>31:49</time></a></div></header>
<div>
<h4 id="s1909-title">红线什么时候穿过实体网卡</h4>
<p>P 内向下转的红色箭头先回到左侧 VM FT，再通到 HW 和底部网络。客户机提交了发送请求与客户已经收到回复，是两件事。此处尚未画稍后的确认条件。</p>
</div>
</div>
</div>
</section>

备机也执行同样的处理过程，但事件必须在同一个**指令流位置**注入，而不是仅仅“差不多同时”。输入相同、状态相同，Linux 就会运行相同的处理程序，最终也尝试发送相同的回复。

区别在最后一步：备机侧 FT 知道自己当前是备机，所以把这个输出丢弃，不真的发到网络。正常情况下，客户端只看到主机的输出。

<section class="lecture-slide rag-ppt" id="s1968" aria-labelledby="s1968-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1968-original" title="课堂板书 32:48 · 右边也运算，输出却没有落到硬件"><img src="assets/screen/mit-6824-04-t1968.webp" width="1644" height="918" alt="课堂板书 32:48：备机上的返回箭头止于 VM FT，主机侧穿到外部。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1968" title="从 32:48 打开原片（新标签页，原站可能有声音）" aria-label="从 32:48 打开原片（新标签页，原站可能有声音）"><time>32:48</time></a></div></header>
<div>
<h4 id="s1968-title">右边也运算，输出却没有落到硬件</h4>
<p>右侧 Backup 的红线从 logging 进入 Linux，回到 VM FT 就停了。对比左边红线的终点，正常重放不让两台机器各自向同一客户发一份结果。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）">32:00</a>–35:00 共享存储承担两项职责

图中还有一个存储服务器，可以把它理解为两台 VM 使用的磁盘。应用写文件，经过客户机操作系统和虚拟设备，最终由主机侧 FT 与存储系统通信。它与客户端通信的相似之处在于，都是虚拟机边界之外的 I/O；不同之处是，这里的请求通常由虚拟机主动发起。

<section class="lecture-slide rag-ppt" id="s2027" aria-labelledby="s2027-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2027-original" title="课堂板书 33:47 · 新添的绿色长弧线通向存储"><img src="assets/screen/mit-6824-04-t2027.webp" width="1644" height="918" alt="课堂板书 33:47：绿色箭头从 P 绕到独立的共享存储。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2027" title="从 33:47 打开原片（新标签页，原站可能有声音）" aria-label="从 33:47 打开原片（新标签页，原站可能有声音）"><time>33:47</time></a></div></header>
<div>
<h4 id="s2027-title">新添的绿色长弧线通向存储</h4>
<p>右边 storage server 独立于两个 VM。绿色写请求从主机一侧出去；尽管客户机用的是虚拟本地盘接口，这次写的影响也会越过复制边界。</p>
</div>
</div>
</div>
</section>

存储服务器还承担另一个职责：保存一个用于仲裁的标志。当主备失去联系，准备脱离复制模式、独立提供服务时，需要通过这个标志决定谁有权继续。

<section class="lecture-slide rag-ppt" id="s2117" aria-labelledby="s2117-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2117-original" title="课堂板书 35:17 · 磁盘旁又有一个 flag"><img src="assets/screen/mit-6824-04-t2117.webp" width="1644" height="918" alt="课堂板书 35:17：存储服务器下方标出仲裁标志。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2117" title="从 35:17 打开原片（新标签页，原站可能有声音）" aria-label="从 35:17 打开原片（新标签页，原站可能有声音）"><time>35:17</time></a></div></header>
<div>
<h4 id="s2117-title">磁盘旁又有一个 flag</h4>
<p>右边存储服务器下沿写了 flag。普通文件块与这个标志用途不同：前者保存客户数据，后者让失联双方有地方作共同决定。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 客户机看到的是虚拟磁盘接口，不要求客户机 Linux 自己知道背后是远程存储。论文列举 Fibre Channel、iSCSI 共享存储；课堂用“网络存储服务器”作概念图。

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2100" title="从 35:00 打开原片（新标签页，原站可能有声音）">35:00</a>–38:00 失联以后，原主机也不能径直继续

假设 logging channel 断开。主备都能观察到对方不再响应，却不能确定是对方机器死了，还是网络出了问题。更困难的情形是，两台机器都还活着，也都还能访问存储服务器。

<section class="lecture-slide rag-ppt" id="s2176" aria-labelledby="s2176-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2176-original" title="课堂板书 36:16 · 一条路断，不等于所有路都断"><img src="assets/screen/mit-6824-04-t2176.webp" width="1644" height="918" alt="课堂板书 36:16：两台之间日志链路中断，但存储仍可达。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2176" title="从 36:16 打开原片（新标签页，原站可能有声音）" aria-label="从 36:16 打开原片（新标签页，原站可能有声音）"><time>36:16</time></a></div></header>
<div>
<h4 id="s2176-title">一条路断，不等于所有路都断</h4>
<p>绿色波浪线只切过 logging；主备同存储之间仍可能有路。若单凭这种失联就各自解除复制约束，原主继续运行与备机接管可以同时发生。</p>
</div>
</div>
</div>
</section>

备机会想：“我要成为主机。”原主机会想：“我要忽略备机，独自继续服务。”论文把这两种脱离复制约束、独立执行的动作都称为 go live。

两边都要向存储系统执行原子的 test-and-set。把标志想成初始为 0：操作原子地读取旧值，并将它置为 1。先到者读到旧值 0，知道自己获得资格；后到者读到 1，知道另一方已经胜出，必须终止自己。

<section class="lecture-slide rag-ppt" id="s2240" aria-labelledby="s2240-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2240-original" title="课堂板书 37:20 · 0 → 1 必须是一个不可拆分的动作"><img src="assets/screen/mit-6824-04-t2240.webp" width="1644" height="918" alt="课堂板书 37:20：共享存储原子仲裁把标志从零改成一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2240" title="从 37:20 打开原片（新标签页，原站可能有声音）" aria-label="从 37:20 打开原片（新标签页，原站可能有声音）"><time>37:20</time></a></div></header>
<div>
<h4 id="s2240-title">0 → 1 必须是一个不可拆分的动作</h4>
<p>右下方写 test and set，存储框中的标志由 0 指向 1。两个参与者依赖同一原子对象；若把它拆成先读再写，两边都可能先读到 0。</p>
</div>
</div>
</div>
</section>

关键不是“谁觉得自己是主机”，而是**最多有一个参与者能够成功获得仲裁结果**。原主机也必须遵守，不能因自己原来是主机就跳过这一关。

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–41:00 问答：标志何时复位，仲裁不可达又怎么办

**问：标志什么时候重新变成 0？**

答：这属于 repair 的过程。如果原来两台机器，坏了一台，现在只剩一台，再坏一次就没有副本了，所以必须建立新备机。通过管理界面或管理软件创建相同 VM 状态的新副本，确认它进入正确的复制协议后，才可以重新准备下一轮仲裁。

课堂此处先用人工管理或监控软件发起复制的直观说法说明过程，讨论返回后还会再画一次。

**问：不仅 logging channel 断了，通往存储服务器的路径也断了呢？**

答：这时不能获得仲裁结果，系统只能等待，不能因为着急就让双方自行继续。等网络或故障得到修复，才可能恢复推进。两台机器都活着而网络全断开，也一样可能无法服务。

**问：图中那个箭头是不是表示客户端直接读取存储服务器？**

答：不是。读取存储的是客户机中的系统或应用，FT 也会为仲裁访问存储。讲师说明箭头原本想沿网络连到相应组件，画法造成了误解，客户端不在这里直接读共享磁盘。

<section class="lecture-slide rag-ppt" id="s2448" aria-labelledby="s2448-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2448-original" title="课堂板书 40:48 · 讲师把容易误解的绿线接回了主机"><img src="assets/screen/mit-6824-04-t2448.webp" width="1644" height="918" alt="课堂板书 40:48：新增绿色回程指向主机而非客户 C。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2448" title="从 40:48 打开原片（新标签页，原站可能有声音）" aria-label="从 40:48 打开原片（新标签页，原站可能有声音）"><time>40:48</time></a></div></header>
<div>
<h4 id="s2448-title">讲师把容易误解的绿线接回了主机</h4>
<p>先前的绿线停在 C 旁边；现在沿延长线回到左边 HW 与 VM FT 一带。客户访问的是服务 VM，并没有为了取结果而自行查询共享盘。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 论文 §2.3、§3.1 明确说明故障后会自动恢复冗余，而不是必须人工操作；“标志复位”是课堂的生命周期解释，论文没有给出一个可以脱离副本清理和重建流程独立调用的复位算法。

<span class="lecture-point" id="t2460" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2460" title="从 41:00 打开原片（新标签页，原站可能有声音）">41:00</a>–42:18 分组讨论的两个问题

讲师安排 breakout rooms，希望大家相互说服，而不只是记住结论：

1. 为什么上述仲裁机制不会产生两个主机？
2. 这样的设计合理吗？是否只是把容错最困难的部分推给了存储服务器？

讲师停止共享屏幕，请课程工作人员建立分组。字幕记录到约 42:18，进入分组活动区间。

<span class="lecture-point" id="t2538" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=2538" title="从 42:18 打开原片（新标签页，原站可能有声音）">42:18</a>–50:00 分组活动区间：不能从字幕恢复讨论

这一段不是可恢复的课程讨论。字幕在 42:17.839–46:19.440 有约四分钟空白；46 分钟附近仅有尝试加入其他房间、似乎无法加入的会务发言；47 分钟附近有人表示仍被留在原处。随后再次有长时间无字幕，49 分钟附近只有很短的过渡语，49:54 左右开始重新共享屏幕。

原片分镜在这一段主要是会议参与者画面和黑底姓名框，不能据此还原各分组的技术讨论。这里保留上传录像的时间，不展示与课程无关的人像和姓名；未核音。

<span class="lecture-point" id="t3000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）">50:00</a>–54:00 再次解释 repair 与复位的先后关系

全班回来后，有同学再次请讲师解释标志复位。讲师重新画一个简化图，把存储服务器的两种职责拆开：磁盘是一种职责，仲裁是另一种职责。把两者分开想，有助于避免把存储读写和主机选定混为一谈。

<section class="lecture-slide rag-ppt" id="s3100" aria-labelledby="s3100-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3100-original" title="课堂板书 51:40 · 重画：各自的磁盘图标与右侧仲裁框"><img src="assets/screen/mit-6824-04-t3100.webp" width="1644" height="697" alt="课堂板书 51:40：主备链路失联，右侧独立画出 flag 为零。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3100" title="从 51:40 打开原片（新标签页，原站可能有声音）" aria-label="从 51:40 打开原片（新标签页，原站可能有声音）"><time>51:40</time></a></div></header>
<div>
<h4 id="s3100-title">重画：各自的磁盘图标与右侧仲裁框</h4>
<p>这里先把服务权问题单独拿出来。看最右边 flag 框里的 0 和 P、B 中间的断线。这是解释仲裁的简图，不能据两个小圆柱推断默认部署换成了独立磁盘方案。</p>
</div>
</div>
</div>
</section>

初始有主机、备机和一个为 0 的仲裁标志。分区发生后，两者执行 test-and-set，一个获得资格，另一个终止。此时只有一个服务实例，标志为 1，但暂时不需要再仲裁，因为还没有新备机。

<section class="lecture-slide rag-ppt" id="s3168" aria-labelledby="s3168-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3168-original" title="课堂板书 52:48 · 现在 P 独立服务，flag 是 1"><img src="assets/screen/mit-6824-04-t3168.webp" width="1644" height="918" alt="课堂板书 52:48：P 开始独立运行，旧 B 消失，标志为一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3168" title="从 52:48 打开原片（新标签页，原站可能有声音）" aria-label="从 52:48 打开原片（新标签页，原站可能有声音）"><time>52:48</time></a></div></header>
<div>
<h4 id="s3168-title">现在 P 独立服务，flag 是 1</h4>
<p>P 下方写上 Live，右边 B 原来的上半个方框已被擦去。最底下的请求指向 P。服务已经恢复，但暂时只有一份活动执行，不能把这个阶段误认为修复完成。</p>
</div>
</div>
</div>
</section>

接着通过 VMware 的 VMotion 相关机制克隆幸存 VM，把运行状态复制到新机器。课堂用“在克隆和切换过程中暂停服务”解释如何得到一致的副本：新备机状态建立正确，复制通道准备好，再复位标志，恢复由主备共同参与的服务。

<section class="lecture-slide rag-ppt" id="s3200" aria-labelledby="s3200-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3200-original" title="课堂板书 53:20 · 新 B 已经出现，右侧仍是 1"><img src="assets/screen/mit-6824-04-t3200.webp" width="1644" height="918" alt="课堂板书 53:20：画出替代备机 B 时标志仍为一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3200" title="从 53:20 打开原片（新标签页，原站可能有声音）" aria-label="从 53:20 打开原片（新标签页，原站可能有声音）"><time>53:20</time></a></div></header>
<div>
<h4 id="s3200-title">新 B 已经出现，右侧仍是 1</h4>
<p>注意两处不同步的笔迹：中间补回 B 的框，最右 flag 还没有改回 0。课堂用这两个步骤区分准备新副本和准备下一轮仲裁。</p>
</div>
</div>
</div>
</section>

讲师确认这是否回答了问题，并表示仍有疑惑可以下课后继续问。随后回到最核心的目标：对外看起来像一台机器。

<section class="lecture-slide rag-ppt" id="s3227" aria-labelledby="s3227-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3227-original" title="课堂板书 53:47 · 最后再看右上角的仲裁者"><img src="assets/screen/mit-6824-04-t3227.webp" width="1644" height="918" alt="课堂板书 53:47：重新配对后把仲裁标志复位。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3227" title="从 53:47 打开原片（新标签页，原站可能有声音）" aria-label="从 53:47 打开原片（新标签页，原站可能有声音）"><time>53:47</time></a></div></header>
<div>
<h4 id="s3227-title">最后再看右上角的仲裁者</h4>
<p>上方可辨 Arbitration，框里又写回 0；中间两台的连线也补上了。擦除旧 B、建立新 B、恢复下一轮资格是合起来考虑的，不能单独抽出一个定时清零动作。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 论文 §3.1 说 FT VMotion 在复制过程中尽量保持主机运行，典型暂停小于一秒；不能把课堂简图理解成整个状态传送期间都停机。完整冗余重建通常以分钟计，暂停时间与总重建时间不是同一个数。

## 执行中断、时钟与非确定性

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–56:00 从相同寄存器和内存出发

把状态想成寄存器加内存。主机依次执行递增、递减、分支等指令；备机从完全相同的状态出发，也运行同一段程序。如果分支所依据的状态相同，两边就走向同一个分支，接着继续相同的执行。

对确定性指令而言，这件事可以归纳地成立：开始相同，执行一步后仍相同，继续执行后仍相同。因此没必要逐次把所有计算结果传给备机。

<section class="lecture-slide rag-ppt" id="s3349" aria-labelledby="s3349-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3349-original" title="课堂板书 55:49 · 递增、递减、分支都能在本地重做"><img src="assets/screen/mit-6824-04-t3349.webp" width="1646" height="911" alt="课堂板书 55:49：两份状态及主机侧普通指令序列。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3349" title="从 55:49 打开原片（新标签页，原站可能有声音）" aria-label="从 55:49 打开原片（新标签页，原站可能有声音）"><time>55:49</time></a></div></header>
<div>
<h4 id="s3349-title">递增、递减、分支都能在本地重做</h4>
<p>P、B 两个方框内各有一大一小两片状态。左列从 inc、dec 到 br；若初始寄存器、内存与事件相同，决定分支的条件本身也相同。</p>
</div>
</div>
</div>
</section>

真正要找的是 sources of divergence，哪些地方可能打破这条归纳链。只要漏掉一种，之后的执行就可能不再相同。

<span class="lecture-point" id="t3360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3360" title="从 56:00 打开原片（新标签页，原站可能有声音）">56:00</a>–59:00 读时钟与中断为什么会破坏确定性

讲师请大家举非确定性指令的例子，同学回答：取得当前时间。

两台机器不是在相同物理时刻执行每一条指令。如果各自读取时钟，就可能得到不同值；之后程序依赖这个值，执行就分叉。因此要把这样的操作也变成可重放、结果一致的操作。

输入包和定时器中断是另一类问题。假设主机在第 1 条和第 2 条指令之间处理中断，而备机在更晚的位置处理中断。即使中断内容相同，处理时看到的状态也可能不同，最终结果就不同。

<section class="lecture-slide rag-ppt" id="s3499" aria-labelledby="s3499-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3499-original" title="课堂板书 58:19 · 同一个中断，必须插在同一个缝里"><img src="assets/screen/mit-6824-04-t3499.webp" width="1644" height="920" alt="课堂板书 58:19：两边的递增和递减之间各插入一处中断。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3499" title="从 58:19 打开原片（新标签页，原站可能有声音）" aria-label="从 58:19 打开原片（新标签页，原站可能有声音）"><time>58:19</time></a></div></header>
<div>
<h4 id="s3499-title">同一个中断，必须插在同一个缝里</h4>
<p>两列指令都是先 inc 再 dec。注意每列第 1 与第 2 条之间添了小箭头，下方都指向 S′。把右边的箭头下移一行，中断处理程序看到的寄存器就可能不同。</p>
</div>
</div>
</div>
</section>

所以要求不是“都处理过这个包”，甚至不只是“包的先后顺序一样”，还要求事件在相同的指令流位置对客户机生效。

<span class="lecture-point" id="t3540" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3540" title="从 59:00 打开原片（新标签页，原站可能有声音）">59:00</a>–62:00 问答：单处理器为什么可以有线程，多核为什么困难

**问：并发也会带来非确定性，但这里是单处理器，而且 hypervisor 控制中断；线程切换能否一起被控制？**

<section class="lecture-slide rag-ppt" id="s3557" aria-labelledby="s3557-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3557-original" title="课堂板书 59:17 · 先把外部事件列在一起"><img src="assets/screen/mit-6824-04-t3557.webp" width="1181" height="734" alt="课堂板书 59:17：非确定性、输入包和周期中断列为分歧来源。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3557" title="从 59:17 打开原片（新标签页，原站可能有声音）" aria-label="从 59:17 打开原片（新标签页，原站可能有声音）"><time>59:17</time></a></div></header>
<div>
<h4 id="s3557-title">先把外部事件列在一起</h4>
<p>input pkts 与 timer interrupts 被一个右括号括起。收到的字节和中断发生的执行位置都必须复制；不能让备机由自己的设备另选一个到达点。</p>
</div>
</div>
</div>
</section>

答：这是很好的观察。先考虑真正多核的情形：两条线程同时争一把锁，在主机上 A 获胜，在备机上 B 获胜，就会形成不同的执行。要重放这样的竞争，需要额外记录和控制共享内存访问等行为，复杂得多。

论文中的解决办法是把这个问题排除：只支持单处理器 VM。同一时刻只有一个客户机指令流执行。只要外部输入和中断都在相同执行位置出现，客户机的线程调度也会重放同样的过程。

<section class="lecture-slide rag-ppt" id="s3680" aria-labelledby="s3680-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3680-original" title="课堂板书 61:20 · 叉掉的是 multicore，不是线程"><img src="assets/screen/mit-6824-04-t3680.webp" width="1644" height="918" alt="课堂板书 61:20：多核一行被画叉，并注明不允许。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3680" title="从 61:20 打开原片（新标签页，原站可能有声音）" aria-label="从 61:20 打开原片（新标签页，原站可能有声音）"><time>61:20</time></a></div></header>
<div>
<h4 id="s3680-title">叉掉的是 multicore，不是线程</h4>
<p>右向箭头接 disallow，左边又画叉。限制的是这篇论文中的多 vCPU 并行执行；单 vCPU 上 Linux 仍能调度多个线程。</p>
</div>
</div>
</div>
</section>

所以它不是“不能运行多线程程序”，而是不能在这个 VM 内让线程在多个虚拟 CPU 上真正并行。讲师再次强调，后来的系统怎样支持多核不在今天的讨论范围，他也不打算在不掌握细节时猜测。

<span class="lecture-point" id="t3720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）">62:00</a>–64:00 不是把全部指令流发送给另一台机器

**问：只传应用执行的指令，不传 Linux 的指令吗？**

讲师借此澄清：实际上普通的递增、递减、分支等指令根本不用传。两边已经有相同程序映像，从相同执行点开始，自然会执行这些确定性步骤。需要发送的是可能发生分歧的事件或结果，不是每一条机器指令。

这也覆盖客户机内核，不是只保护用户态程序。Linux 本身运行在被复制的 VM 内。

以中断为例：中断先进入 hypervisor，监控器知道客户机当时停在何处。假设客户机已经执行到位置 100，监控器决定在这里交付中断，那么它给备机发送的记录就包含“在位置 100 交付该中断”，以及必要的关联数据。

<span class="lecture-point" id="t3840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）">64:00</a>–67:00 备机不能跑到尚未知道的未来

<section class="lecture-slide rag-ppt" id="s3888" aria-labelledby="s3888-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3888-original" title="课堂板书 64:48 · 读第一条日志：100、I、data"><img src="assets/screen/mit-6824-04-t3888.webp" width="1644" height="534" alt="课堂板书 64:48：FT 向另一侧发送包含位置一百、中断和数据的记录。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3888" title="从 64:48 打开原片（新标签页，原站可能有声音）" aria-label="从 64:48 打开原片（新标签页，原站可能有声音）"><time>64:48</time></a></div></header>
<div>
<h4 id="s3888-title">读第一条日志：100、I、data</h4>
<p>左侧中断 I1 进入 FT。VM 旁的 100 同时出现在横向消息的第一格；I 是中断事件，后面带关联数据。100 指的是在执行到哪里交付，不是等 100 毫秒。</p>
</div>
</div>
</div>
</section>

假设随后又在位置 200 发生一个中断，主机发出下一条日志。备机收到这些边界以后，就知道自己可以从前一个事件点运行到下一个事件点，并在准确位置交付事件。

<section class="lecture-slide rag-ppt" id="s3920" aria-labelledby="s3920-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3920-original" title="课堂板书 65:20 · 第二条的 200 给出下一段终点"><img src="assets/screen/mit-6824-04-t3920.webp" width="1644" height="918" alt="课堂板书 65:20：上下两条事件记录分别位于一百、二百。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3920" title="从 65:20 打开原片（新标签页，原站可能有声音）" aria-label="从 65:20 打开原片（新标签页，原站可能有声音）"><time>65:20</time></a></div></header>
<div>
<h4 id="s3920-title">第二条的 200 给出下一段终点</h4>
<p>下方 I2 一行补上 200 与新的中断描述。上面一条记录并没列出 100 到 200 之间每一步发生的普通计算；备机有相同程序，能按已知边界自己走完这段。</p>
</div>
</div>
</div>
</section>

CPU 的硬件性能计数等机制可以帮助 VMM 在所需执行位置取回控制权，再注入虚拟中断。这样两边以相同顺序执行相同的指令，但不必在相同的物理时间执行。

课堂把这个约束说成“备机落后一个消息”：在不知道下一个事件边界以前，不能先跑过去，然后才发现本来应该在更早的位置交付中断。

<section class="lecture-slide rag-ppt" id="s3979" aria-labelledby="s3979-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3979-original" title="课堂板书 66:19 · 落后的是消息边界"><img src="assets/screen/mit-6824-04-t3979.webp" width="1644" height="918" alt="课堂板书 66:19：两条中断消息下方补记备机须落后消息边界。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=3979" title="从 66:19 打开原片（新标签页，原站可能有声音）" aria-label="从 66:19 打开原片（新标签页，原站可能有声音）"><time>66:19</time></a></div></header>
<div>
<h4 id="s3979-title">落后的是消息边界</h4>
<p>图底新写了 lags behind msg。备机不能先越过下次应交付事件的位置，再把它补进去；这不等于主备每次恰差一条 CPU 指令。</p>
</div>
</div>
</div>
</section>

**问：所以确定性操作不走 logging channel，只有可能分歧的操作才需要记录？**

答：正是如此。两边已经拥有 Linux 等程序的二进制，没必要把每条普通指令再通过网络传一次。

> **编者校注：** 指令计数是课堂的解释模型，论文 §2.1 只概述性能计数器等事件定位技术，没有给出完整的 x86 精确陷入实现。日志还包括输出边界与管理控制项，不能把“只记非确定性”当成日志格式的穷尽定义。

<span class="lecture-point" id="t4020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4020" title="从 67:00 打开原片（新标签页，原站可能有声音）">67:00</a>–69:00 非确定性指令：发送结果，而不是各算一次

再看读时钟一类指令。课堂用一个简化实现解释：hypervisor 在客户机执行前识别需要特殊处理的指令，使执行到这些位置时陷入监控器。监控器模拟该指令并记下它的效果。

<section class="lecture-slide rag-ppt" id="s4098" aria-labelledby="s4098-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4098-original" title="课堂板书 68:18 · 先截获那条标了 ND 的指令"><img src="assets/screen/mit-6824-04-t4098.webp" width="970" height="899" alt="课堂板书 68:18：执行位置 341 的非确定性指令陷入 FT。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4098" title="从 68:18 打开原片（新标签页，原站可能有声音）" aria-label="从 68:18 打开原片（新标签页，原站可能有声音）"><time>68:18</time></a></div></header>
<div>
<h4 id="s4098-title">先截获那条标了 ND 的指令</h4>
<p>左侧执行映像里标出 341 和 ND，旁边线条向下折进 FT。课堂借这个位置演示截获一条结果不完全取决于寄存器与内存的指令。</p>
</div>
</div>
</div>
</section>

假设在位置 341 遇到这条指令，它把数值 221 放入某个寄存器，主机侧记录执行位置和这个结果，发送给备机。备机稍后运行到相应指令时，也进入 hypervisor，但由备机侧监控器把记录中的 221 放入对应寄存器。

<section class="lecture-slide rag-ppt" id="s4128" aria-labelledby="s4128-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4128-original" title="课堂板书 68:48 · 341 和 221 是两种数字"><img src="assets/screen/mit-6824-04-t4128.webp" width="1644" height="918" alt="课堂板书 68:48：ND 的结果 221 由主机送到备机。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4128" title="从 68:48 打开原片（新标签页，原站可能有声音）" aria-label="从 68:48 打开原片（新标签页，原站可能有声音）"><time>68:48</time></a></div></header>
<div>
<h4 id="s4128-title">341 和 221 是两种数字</h4>
<p>左侧 341 标的是指令位置，下面另写的 221 却是结果。横向消息的小格只简画 ND 和 221；不要把 221 当作计时器中断序号。</p>
</div>
</div>
</div>
</section>

这样客户机看到的效果相同。不是要求两台实体机器的时钟绝对相同，而是不允许备机独立选择一个可能不同的结果。

> **编者校注：** “预先改写为会陷入的指令”是课堂帮助理解截获的简图，不是论文披露的完整实现；不能据此断言所有现代 hypervisor 都在启动时扫描并改写全部程序。

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–71:00 问答：备机是检查结果，还是直接重放结果

**问：修改指令的工作发生在创建 VM 时吗？**

答：在这个解释模型中，可以把它想成启动客户机时准备好这些截获机制。

**问：备机重新执行非确定性指令，再检查结果对不对？**

答：不是。备机监控器知道指令应改变哪些状态，直接把主机记录的效果应用到相应寄存器或状态里，不需要重新读取本机时钟再比较。

<section class="lecture-slide rag-ppt" id="s4219" aria-labelledby="s4219-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4219-original" title="课堂板书 70:19 · 右边出现第二个 221"><img src="assets/screen/mit-6824-04-t4219.webp" width="1644" height="918" alt="课堂板书 70:19：备机侧从记录中恢复 221。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4219" title="从 70:19 打开原片（新标签页，原站可能有声音）" aria-label="从 70:19 打开原片（新标签页，原站可能有声音）"><time>70:19</time></a></div></header>
<div>
<h4 id="s4219-title">右边出现第二个 221</h4>
<p>从下方的结果格往右跟，在 B 上 FT 把同一个值交到客户机。右侧新写的 221 不是又做一次独立测量碰巧相同，而是应用日志里的已知效果。</p>
</div>
</div>
</div>
</section>

**追问：所以 hypervisor 要事先理解这些特殊指令及其位置？**

答：是的，虚拟化本来就需要处理这类机器行为。VMware 的团队拥有这方面的实现经验，FT 建立在已有虚拟化和确定性重放机制之上。

随后有同学提出新问题：如果一段程序完全由确定性指令组成，备机是否可能跑得比主机快？

<span class="lecture-point" id="t4260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）">71:00</a>–74:00 问答：若主机在 50 处被打断，备机已经到 60 呢

讲师先说明，两边通常使用相近硬件，系统也有调节运行速度的机制；周期性定时器中断会不断产生同步事件，不会一直没有日志。

同学进一步明确问题：不是平均速度，而是某一段内，主机执行到 50 时发生中断，备机却已经跑到 60，怎么办？

答：这种越过尚未确定事件点的执行不能发生。备机必须落后日志所确定的边界。主机还没完成这段执行、还没告诉备机下一个边界在哪里，备机就不能先执行这整段。

**追问：是落后一条指令吗？**

答：不是一条指令，是 logging channel 中的一个消息边界。可以把它想成主机先完成一段，备机再执行已知的那一段。

讲师接受了学生用“像 batching”帮助理解的说法，随后转入故障切换与另一条关键规则。

> **编者校注：** “一个 epoch 后面”在这里是解释执行先后关系的类比。论文 §2.1 明确说其实现不需要把中断统一延迟到固定 epoch 末尾；不能将课堂类比改写成论文采用固定批次中断机制。

## 回复发出去之前，备机要走到哪里？

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–76:00 回复没被客户端收到时，靠什么继续

先看一个场景：客户端请求到主机，请求输入也已送到备机的 FT；主机处理请求，准备或尝试回复，随后发生故障，而客户端还没有收到回复。

<section class="lecture-slide rag-ppt" id="s4485" aria-labelledby="s4485-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4485-original" title="课堂板书 74:45 · 这次假设输入已经过了日志通道"><img src="assets/screen/mit-6824-04-t4485.webp" width="1482" height="921" alt="课堂板书 74:45：输入到达 P 并被复制给 B 的 FT。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4485" title="从 74:45 打开原片（新标签页，原站可能有声音）" aria-label="从 74:45 打开原片（新标签页，原站可能有声音）"><time>74:45</time></a></div></header>
<div>
<h4 id="s4485-title">这次假设输入已经过了日志通道</h4>
<p>底下的 C 先把消息交给左边 FT；两套 FT 之间的小盒标为 IP，头朝右。P 中的下行线回到本机 FT，但这行代码跑过不能证明客户收到了包。</p>
</div>
</div>
</div>
</section>

讲师一边走图一边修正说明：备机在接管之前，需要先完成已有日志的重放，在仍然作为备机重放时继续抑制普通输出；经过仲裁和接管流程后，才成为对外服务的主机。

<section class="lecture-slide rag-ppt" id="s4517" aria-labelledby="s4517-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4517-original" title="课堂板书 75:17 · 收到输入与在客户机中处理输入相隔一步"><img src="assets/screen/mit-6824-04-t4517.webp" width="1482" height="921" alt="课堂板书 75:17：备机侧输入从 FT 进入虚拟机执行。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4517" title="从 75:17 打开原片（新标签页，原站可能有声音）" aria-label="从 75:17 打开原片（新标签页，原站可能有声音）"><time>75:17</time></a></div></header>
<div>
<h4 id="s4517-title">收到输入与在客户机中处理输入相隔一步</h4>
<p>右侧新增的箭头从 FT 向上进入 B。这是把已收的日志交给重放中的客户机，不代表 B 已经能对真实网络自由发包。</p>
</div>
</div>
</div>
</section>

客户端没有看到回复，原来的通信协议会决定怎样处理丢失，例如超时与重传。因为备机已拥有该输入，所以可以继续与已知历史一致的执行。真正危险的是下一种情形：客户端已经看到成功结果，备机却还不知道这次操作。

> **编者校注：** 这里的“重传”不能直接等同于重新执行一次业务请求。TCP 重传重复字节与应用主动新发一个 increment 是两个层次，业务重试仍取决于应用协议。论文也不保证每个输出恰好发送一次。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–78:00 计数从 10 变成 11，却又回到 10

假设请求是把一个变量从 10 增加到 11。主机执行了递增，向客户端回复 11，然后故障。但很不巧，发往备机的输入日志根本没到达。

<section class="lecture-slide rag-ppt" id="s4596" aria-labelledby="s4596-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4596-original" title="课堂板书 76:36 · 把中间的叉和左上的 11 连起来"><img src="assets/screen/mit-6824-04-t4596.webp" width="1492" height="921" alt="课堂板书 76:36：主机变为十一，而输入日志中途丢失。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4596" title="从 76:36 打开原片（新标签页，原站可能有声音）" aria-label="从 76:36 打开原片（新标签页，原站可能有声音）"><time>76:36</time></a></div></header>
<div>
<h4 id="s4596-title">把中间的叉和左上的 11 连起来</h4>
<p>P 旁的旧值 10 已变成框内 11，两个 FT 之间的消息却停在一个叉上。若左侧向外的线真把结果先给了 C，B 随后就缺少这次改变的原因。</p>
</div>
</div>
</div>
</section>

**问：这个场景有问题吗？**

同学回答：有。备机不知道这次递增，接管时仍认为值是 10，对外结果会不一致。

讲师确认：客户端已经见到 11，再请求递增时，本应得到 12，却可能又得到 11。这不像同一台正常服务器的连续执行。

**问：怎样避免？**

同学回答：主机发送日志以后，等待备机确认，再对外输出；不一定等备机实际执行，只要它确实保留了必要日志，接管前能够追上即可。

这就是 Output Rule。主机回复之前，必须先知道备机已经收到重建这次输出所需的信息。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–80:00 输出规则保护的是外界已经知道的事实

主机侧 FT 可以把待发回复暂存在输出边界。收到备机确认以后，知道对方已有必要输入，即使此刻主机故障，备机也会在接管前把状态推进到相容的位置，这时才允许回复真正离开系统。

<section class="lecture-slide rag-ppt" id="s4699" aria-labelledby="s4699-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4699-original" title="课堂板书 78:19 · 第一处改动：先把待发的输出截在 FT"><img src="assets/screen/mit-6824-04-t4699.webp" width="1644" height="918" alt="课堂板书 78:19：输出规则下，主机产生结果但暂不外发。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4699" title="从 78:19 打开原片（新标签页，原站可能有声音）" aria-label="从 78:19 打开原片（新标签页，原站可能有声音）"><time>78:19</time></a></div></header>
<div>
<h4 id="s4699-title">第一处改动：先把待发的输出截在 FT</h4>
<p>顶端写上 Output Rule。P 的粗下箭头此刻止在 FT，横线上的叉也已擦掉，日志得以继续向 B 传。不要把“P 算出 11”当成“11 已出机器”。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="s4711" aria-labelledby="s4711-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4711-original" title="课堂板书 78:31 · 第二处改动：ACK 从右向左"><img src="assets/screen/mit-6824-04-t4711.webp" width="1644" height="918" alt="课堂板书 78:31：日志箭头向右，回执箭头向左。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4711" title="从 78:31 打开原片（新标签页，原站可能有声音）" aria-label="从 78:31 打开原片（新标签页，原站可能有声音）"><time>78:31</time></a></div></header>
<div>
<h4 id="s4711-title">第二处改动：ACK 从右向左</h4>
<p>看两个 FT 之间，新添的 ack 箭头从 B 返回 P。它回答“所需日志到了没有”，不是客户确认，也不是 B 报告自己已经运行完加法。</p>
</div>
</div>
</div>
</section>

**问：这是否只是在解决非确定性？如果备机当前点到输出点之间都是确定性指令，还需要吗？**

答：需要关心的是客户端实际观察到什么。如果外界已经看到 11，切换后却只剩 10，就违背了单机式行为。确定性计算本身不能替代缺失输入的复制，也不能抹去外部已经发生的观察。

<section class="lecture-slide rag-ppt" id="s4725" aria-labelledby="s4725-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4725-original" title="课堂板书 78:45 · 第三处改动：向下越过 FT 的箭头"><img src="assets/screen/mit-6824-04-t4725.webp" width="1644" height="918" alt="课堂板书 78:45：确认回来后，主机侧可以把十一放到网络。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4725" title="从 78:45 打开原片（新标签页，原站可能有声音）" aria-label="从 78:45 打开原片（新标签页，原站可能有声音）"><time>78:45</time></a></div></header>
<div>
<h4 id="s4725-title">第三处改动：向下越过 FT 的箭头</h4>
<p>现在 P 的 FT 下方才补出通往底部网络的竖箭头。先确认，后放行。图把所需日志简画成一条横线，并没有单画论文要求的输出专用项。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 课堂将规则简写成“此前日志全部确认”。论文 §2.2 更严格：**每个输出操作还要生成专门的输出日志项，并等待该项被备机确认**，使备机必须重放到相应输出点才可转入自由执行。仅确认前一个输入并不足以表达完整协议。具体推导见[课程资料 §2](#/c/mit-6.824-2021/lec/lec04?v=materials)。

<span class="lecture-point" id="t4800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4800" title="从 80:00 打开原片（新标签页，原站可能有声音）">80:00</a>–82:00 问答：日志已收到，确认丢了怎么办

讲师强调，这个学期见到的复制系统都会有某种类似的对外输出约束。甚至“读请求马上回复”也需要仔细判断：服务端是否真的具有资格、状态是否满足对外承诺，不能仅因为它不修改数据就跳过所有协议。

**问：请求日志到达备机，但确认没有回到主机；客户端要重新执行命令吗？会收到什么信号？**

答：主机此时还不能把受限回复发给客户端。若主机故障，备机接管；客户端根据原有客户端—服务器协议处理没有收到回复的情况，通常涉及超时和重传。复制机制保证不会让客户端先看到已成功的新值，再因切换而看到被遗忘的旧状态。

<section class="lecture-slide rag-ppt" id="s4880" aria-labelledby="s4880-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4880-original" title="课堂板书 81:20 · 把确认回程擦去，再验一次"><img src="assets/screen/mit-6824-04-t4880.webp" width="1644" height="918" alt="课堂板书 81:20：确认没有回到 P 时，受限输出不能放行。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4880" title="从 81:20 打开原片（新标签页，原站可能有声音）" aria-label="从 81:20 打开原片（新标签页，原站可能有声音）"><time>81:20</time></a></div></header>
<div>
<h4 id="s4880-title">把确认回程擦去，再验一次</h4>
<p>与上一帧比较，横线下方的 ack 文字和原来向左的箭头已擦去，P 到网络的下行线也不再完整。请求日志到了，不等于主机已经收到允许放行的证据。</p>
</div>
</div>
</div>
</section>

讲师随后收束正确性讨论：这是一个很清楚的复制状态机案例，突出非确定性与输出规则；但在机器层做这件事，也会付出性能成本。

## 性能数据与课后故障追问

<span class="lecture-point" id="t4920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4920" title="从 82:00 打开原片（新标签页，原站可能有声音）">82:00</a>–85:00 性能：应用数字很好，网络极限负载更困难

论文的第一张表中，开启 FT 后的应用性能接近未开启 FT 时的性能，这非常令人印象深刻。但第二张表的网络测试显示，某些情况下吞吐量差距明显。课堂概括其中一个情况为约三成下降，并问原因是什么。

<section class="lecture-slide rag-ppt" id="s4965" aria-labelledby="s4965-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4965-original" title="课堂投图 82:45 · 左圈是比值，右表是实际速率"><img src="assets/screen/mit-6824-04-t4965.webp" width="1500" height="496" alt="课堂投图 82:45：左侧应用性能比列被圈，右边为网络测试表。" /></figure>
<div><span>课堂投图</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=4965" title="从 82:45 打开原片（新标签页，原站可能有声音）" aria-label="从 82:45 打开原片（新标签页，原站可能有声音）"><time>82:45</time></a></div></header>
<div>
<h4 id="s4965-title">左圈是比值，右表是实际速率</h4>
<p>左表圈中的 0.98、0.95、0.99、0.94 是 FT / non-FT；最后一行原片可辨 MS-SQL DVD Store。右表单位却是 Mbit/s，不能直接把左边比值搬过去。</p>
</div>
</div>
</div>
</section>

同学先指出，外部输入只到主机，还要再复制给备机；又问主机同时向客户端输出是否也占用带宽。讲师确认数据转发会产生开销，并特别强调输出需要等备机确认，不能像没有备机那样立即发出。

<section class="lecture-slide rag-ppt" id="s5029" aria-labelledby="s5029-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5029-original" title="投图与板书 83:49 · 右边的 940 和 604 来自同一行"><img src="assets/screen/mit-6824-04-t5029.webp" width="1502" height="665" alt="投图与板书 83:49：网络接收一行 940 与 604 被特别标出。" /></figure>
<div><span>投图与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5029" title="从 83:49 打开原片（新标签页，原站可能有声音）" aria-label="从 83:49 打开原片（新标签页，原站可能有声音）"><time>83:49</time></a></div></header>
<div>
<h4 id="s5029-title">右边的 940 和 604 来自同一行</h4>
<p>先找 Receive (1Gb)，蓝圈与箭头连着 base 940 和 FT 604。同一行最右 730 是日志带宽。下一行 Transmit 的 FT 数值是 855；不能把两行混作一次双向测试。</p>
</div>
</div>
</div>
</section>

性能仍然不错，但透明复制不是免费的。许多高吞吐系统选择在应用层复制较粗粒度的操作，可以减少这种底层事件同步；代价是应用必须参与协议，像之前的 GFS 那样。

讲师意识到已经超时，结束正式授课，允许有课的同学离开，并留下继续答疑。

> **编者校注：** 表 1 的基线是“同一 VM 未开启 FT”，不是裸机；表 2 不同场景下降幅度不同，不能统称下降 30%。1 Gb 日志链路的接收测试为 940→604 Mbit/s，发送为 940→855 Mbit/s。接收侧日志带宽瓶颈、事件处理与输出等待应分开看；完整表格解读见课程资料 §7。

<span class="lecture-point" id="t5100" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5100" title="从 85:00 打开原片（新标签页，原站可能有声音）">85:00</a>–87:00 课后问答：递增本身不是确定性的吗

**问：数值 10 已经在内存里，递增不是确定性指令吗？为什么这个例子还需要给备机发送信息？**

答：要分清两件事。收到客户端发来的“递增”请求，是一个外部输入；这个请求到达主机 hypervisor 时，必须转发给备机，并在相同指令位置交付。

<section class="lecture-slide rag-ppt" id="s5179" aria-labelledby="s5179-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5179-original" title="课堂板书 86:19 · 回到输出图：inc 写在了输入旁"><img src="assets/screen/mit-6824-04-t5179.webp" width="1644" height="921" alt="课堂板书 86:19：在下方客户端到主机的线上补写 inc。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5179" title="从 86:19 打开原片（新标签页，原站可能有声音）" aria-label="从 86:19 打开原片（新标签页，原站可能有声音）"><time>86:19</time></a></div></header>
<div>
<h4 id="s5179-title">回到输出图：inc 写在了输入旁</h4>
<p>左下角新添 inc，就挨着从 C 绕上去的箭头。要复制的是外部发起的递增要求以及受控事件；应用中执行加一这一步本身可以在本地确定地重做。</p>
</div>
</div>
</div>
</section>

在客户机里面，把 10 加到 11 的计算可以确定地重放，不必再发送每条加法指令或每次内存修改。但如果没有复制最开始的请求，备机根本不知道为什么要做这次计算。

主机产生回复以后，还要暂缓发送，直到收到必要日志的确认。如此主机故障时，备机至少可以先处理这个输入，使状态与已向外承诺的结果相容。

<section class="lecture-slide rag-ppt" id="s5237" aria-labelledby="s5237-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5237-original" title="课堂板书 87:17 · 右边也填入了 11"><img src="assets/screen/mit-6824-04-t5237.webp" width="1644" height="921" alt="课堂板书 87:17：P 和 B 最终都能到达十一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5237" title="从 87:17 打开原片（新标签页，原站可能有声音）" aria-label="从 87:17 打开原片（新标签页，原站可能有声音）"><time>87:17</time></a></div></header>
<div>
<h4 id="s5237-title">右边也填入了 11</h4>
<p>左边 P 的旧值与新值早已写好，课后这次回画又在 B 的框上沿补了一个 11。那是重放能达到的状态，不是要求在每一次 ACK 时左右两个整数已经同步。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–88:00 课后问答：目标是分布式 VM，还是保护既有应用

**问：这里主要是因为没有 hypervisor 就很难控制中断，所以帮助备份一个实际服务器；还是为了把虚拟机本身分布到多台机器？**

答：目标是让原本跑在单机上的业务应用更能容忍机器故障。把同一应用放到两台 FT 管理的机器上，由 hypervisor 透明地保持执行一致。

所以 VM 是实现这一目标的设计选择，而且是很有用的选择，因为它提供了可以控制机器级执行的边界。不是为了“有一个分布式 VM”而复制，而是为了让既有服务不用重写就得到容错。

<span class="lecture-point" id="t5280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5280" title="从 88:00 打开原片（新标签页，原站可能有声音）">88:00</a>–90:00 课后问答：重复输出、旧主复活与多个备机

**问：遵守输出规则，客户端仍可能收到两次相同回复吗？**

答：可以。网络模型本来就允许消息重复，TCP 等协议具备处理重复包的机制；应用自身也可以有适当的重复抑制机制。输出规则没有消除最后一个输出是否已经离开原主机的不确定性。

**问：原主机停了几分钟，新主机接管并建立新备机，标志也复位了。原主机这时又回来呢？**

答：必须确保原来的主机实例已经真正终止、清理，不能让它以旧身份继续参与。否则简单复位标志并不能安全地开始下一轮。

**问：如果有多个备机，仲裁服务器是否需要保存比一个标志更多的东西？**

答：是的，这个方案是为一个主机和一个备机定制的。更多备机会引入额外问题，下周会用更完整的协议处理。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–91:00 课后问答：流水线不能消除每个输出的条件

**问：延迟是不是只影响第一个包？后面的包可以沿通道连续流动，带宽应该恢复到差不多吧？**

答：每个输入包都要传给备机，每个受约束的输出都要满足输出规则，不能认为只有建立流水线时才付一次成本。备机至少要接收日志并返回确认，主机才能放行相应输出。

论文讨论了如何尽快发出这些确认，以减少往返路径上的处理延迟。这里确认的是日志接收，不必等待客户机执行完毕。

> **编者校注：** 多个请求确实可以重叠，不能反过来把上述回答理解为“全系统每次只许有一个在途包”。吞吐与延迟还受窗口、批处理、链路能力和处理开销影响。

<span class="lecture-point" id="t5460" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=gXiDmq1zDq4&amp;t=5460" title="从 91:00 打开原片（新标签页，原站可能有声音）">91:00</a>–93:00 课后问答：UDP、心跳与故障检测超时

**问：论文提到 UDP，是不是 logging channel 用 UDP？丢一个包、没有确认就认为备机失败吗？**

讲师主要回答了后半个问题：不会因为一次没有收到响应就立即宣布失败。系统有周期性活动，例如定时器中断导致的日志通信；会等待一段时间、多次观察，再决定对方失联。

同学继续追问心跳是谁发出的。讲师用周期性定时器日志解释：正常运行时 logging channel 不应长时间完全没有活动，这也能提供对方是否仍在工作的线索。

另一位同学提醒论文似乎写的是几秒。讲师表示记不清精确数字，猜测也许更短，又不确定是否与克隆时间混淆。录像在这个未完成的回答附近结束。

> **编者校注：** 论文 §2.3 明确说 **UDP 用于服务器间心跳**，同时监测日志及确认流，故障检测超时是几秒量级。§3.5 描述 logging channel 处理使用 TCP 栈回调，不能把学生问题中的“日志通道使用 UDP”照抄成结论。克隆暂停典型小于一秒，恢复冗余通常需数分钟，是另外两种时间。末条 ASR 延至 93:01.520，末句不完整，不替课堂补出确定回答。

## 引用与校订说明

- Frans Kaashoek，MIT 6.824 Spring 2021，*Lecture 4: Primary-Backup Replication*，视频 ID `gXiDmq1zDq4`。频道 MIT 6.824: Distributed Systems；上传日 2021-02-25；时长 5580 秒。入口见[公共资料](#/c/mit-6.824-2021)。
- 原始英文自动字幕 `sources/p3-lec04/lec04-2021.en-orig.json3`，同时保存 `en.json3`；规范化 JSON、VTT、全文位于同目录的 `captions/`。2484 条，00:03.199–93:01.520，首段约三秒没有字幕。已按顺序对读字幕、原片板书与课堂圈注，未核音；时间段是按话题整理的阅读分段，不是逐句对齐。
- 技术对照：2021 课表链接的 [l-vm-ft.txt](http://nil.csail.mit.edu/6.824/2021/notes/l-vm-ft.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/vm-ft-faq.txt) 与 [VMware FT 论文](http://nil.csail.mit.edu/6.824/2021/papers/vm-ft.pdf)。讲义文件首行仍写 2020，保留原始快照，不冒称独立重写的 2021 讲义。
- ASR 中的 perma-backup、petition、FT 的多种误写及 test-and-set、VMotion 等按书面来源规范化；无法可靠确认的姓名不补全。repair 自动化、克隆暂停、输出专用日志、固定 epoch 类比、TCP/UDP 和性能表口头概述均与正文分开校注。讲义中的 bounce buffer、GFS 租约例子未在可辨认课堂中展开，未补写成课堂内容。
- 本视频元数据独立标注 CC Attribution。课堂投出的性能表来自 Daniel J. Scales、Mike Nelson、Ganesh Venkitachalam 的 VMware FT 论文表 1、2；[论文精读](#/c/mit-6.824-2021/lec/lec04?v=materials)另作分母与带宽分析。未执行实验。


- 画面取自 MIT 6.824: Distributed Systems 频道发布的 [Spring 2021 本讲原片](https://www.youtube.com/watch?v=gXiDmq1zDq4)。选取 43 幅，按内容裁去工具栏、遮去无关角标和人物小窗。每幅标出的秒数可直达原片采样点，不表示开始书写或换页时间。图旁说明是编者读图，非课堂引语；画面与课程原作归相应权利人，不推定视频 CC 的具体版本。未核音。
