---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 17: Cache Consistency: Memcached at Facebook；视频 eYZg0YJtFEE 英文原语言自动字幕
video: Lecture 17: Cache Consistency: Memcached at Facebook · 104:15 · MIT 6.824: Distributed Systems · 上传日期 2021-05-04
license: 本视频独立元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明；本文为自主中文逐段整理译述。
status: 对照 2021 录像的 35 个课堂定格，未核音。全部 2535 条字幕按序文本阅读，整理为 38 个时间段，含课后问答；按原片画面核对读写图号、现场更正和三组竞争。62:56 左右宣布分组，69:03 左右返回，中间仅零星字幕，讨论不能恢复。字幕并集有 180 处间隙共 697.737 秒，最长 263 秒，不等于静音检测；原始末条至 104:16.800，比整数片长超出 1800 ms，未改写原件。
---

# Facebook 的 Memcache：从一台网站服务器到三场缓存竞争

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

讲到中途，讲师把 `put(k,2)` 擦掉了。这一笔决定了问题是在比较两个写者，还是在追踪一个迟到的读者。可以先从[两个写者的反例](#/c/mit-6.824-2021/lec/lec17?v=draft&section=s1879)读到[现场更正](#/c/mit-6.824-2021/lec/lec17?v=draft&section=s4460)，再看[散课前重新圈出的 2](#/c/mit-6.824-2021/lec/lec17?v=draft&section=s6226)。

## 网站变大以后，瓶颈往哪里走？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 一篇以规模和工程经验为中心的论文

今天讨论 Facebook 在 2013 年发表的 Memcache 论文。Memcached 仍被广泛使用，很多大型网站也采用相近的架构。这是一篇经验论文：重点不是提出全新的分布式算法，而是说明怎样把真实系统扩展到每秒十亿乃至数十亿次请求。

可以从三个角度读它。第一，使用 MySQL、memcached 这样的现成软件，仍然能做出极高吞吐，成果非常可观。第二，设计一直在性能与一致性之间取舍，而且这里主要由性能需求推动。第三，如果一开始没有认真组织一致性，后来补上所需的保证会相当困难。

此前许多系统追求线性一致性或外部一致性；Facebook 的这类应用并不要求信息流里的每条新闻立刻反映最新写。落后几秒通常可以接受。因此不能拿“它不是线性一致的”就当作对论文的全部评价。但目标较弱，也不意味着完全不用处理一致性。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00 网站起步：一台机器就能装下所有东西

讲师先说明安排：先讲性能，因为它驱动了整个设计；再讲这些选择引出的几个一致性问题。理解背景可以从一个普通网站的演进开始。

<section class="lecture-slide rag-ppt" id="s0225" aria-labelledby="s0225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0225-original" title="课堂板书 03:45 · 读一篇经验论文的三个角度"><img src="assets/screen/mit-6824-17-t0225.webp" width="1704" height="944" alt="课堂板书 03:45：Memcache 2013 开场板书列出性能、性能与一致性的张力、经验教训。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=225" title="从 03:45 打开原片（新标签页，原站可能有声音）" aria-label="从 03:45 打开原片（新标签页，原站可能有声音）"><time>03:45</time></a></div></header>
<div>
<h4 id="s0225-title">读一篇经验论文的三个角度</h4>
<p>Experience paper 下有 Three lessons。先看 impressive perf.，再看性能与一致性的 tension，最后还有 cautionary tales。板书末行的 Successful 与这些警示并不冲突。</p>
</div>
</div>
</div>
</section>

刚起步时，租一台机器，上面运行 Apache 一类 Web 服务器、PHP 或 Python 应用，以及 MySQL 数据库，就足够了。浏览器请求进入应用，应用查询数据库，生成页面；数据库提供 SQL、事务、持久保存和故障恢复。所有长期状态集中在数据库，备份与恢复的对象也很明确。

<section class="lecture-slide rag-ppt" id="s0322" aria-labelledby="s0322-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0322-original" title="课堂板书 05:22 · 三个圆圈还在一台机器上"><img src="assets/screen/mit-6824-17-t0322.webp" width="1704" height="951" alt="课堂板书 05:22：早期网站把 Web 服务、应用和数据库放在同一台带磁盘的机器上。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=322" title="从 05:22 打开原片（新标签页，原站可能有声音）" aria-label="从 05:22 打开原片（新标签页，原站可能有声音）"><time>05:22</time></a></div></header>
<div>
<h4 id="s0322-title">三个圆圈还在一台机器上</h4>
<p>HTTPd、php、DB 画在同一个长方框上方，DB 旁写着 MySQL。左边一支请求箭头，右边只接一份磁盘符号：现在还没有跨机器的缓存协议。</p>
</div>
</div>
</div>
</section>

随着用户增加，第一个瓶颈常常是应用计算。很多用户同时请求页面，执行应用代码消耗全部 CPU；即使数据库还能处理请求，单台前端机器也无法再扩展。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–08:00 多台无状态前端为什么容易扩容

最直接的改造是保留一个数据库，把 Web 服务器与应用复制到许多前端机器上。更多用户来了，就增加前端；所有前端连接同一个数据库。

这种扩容相对简单，因为前端不保存必须一致的长期状态。数据集中在数据库，不需要再设计一套前端之间的复制协议。前端崩溃，只需让别的前端接管请求或补一台机器，不需要从那台前端恢复用户数据。

<section class="lecture-slide rag-ppt" id="s0473" aria-labelledby="s0473-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0473-original" title="课堂板书 07:53 · 复制的是前端，不是用户的三份账本"><img src="assets/screen/mit-6824-17-t0473.webp" width="1704" height="951" alt="课堂板书 07:53：三台无状态前端连到右侧同一数据库。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=473" title="从 07:53 打开原片（新标签页，原站可能有声音）" aria-label="从 07:53 打开原片（新标签页，原站可能有声音）"><time>07:53</time></a></div></header>
<div>
<h4 id="s0473-title">复制的是前端，不是用户的三份账本</h4>
<p>左边三个 FE 的连线收束到同一个 DB。FEs are stateless 说的是不把必须恢复的长期数据只交给某一前端；失去一个 FE 并不要求找回它的私有数据库。</p>
</div>
</div>
</div>
</section>

在这个简化模型里，所有前端的读写都通过数据库，所以一致性与并发控制仍交给数据库。课程里已经讨论过的许多复制难题，此时还没有出现在前端层。

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–11:00 第二个瓶颈：数据库分片带来新的协调成本

单个数据库的容量和吞吐也有上限。讲师用大约每秒十万次简单读查询、几千次写事务作为量级示意；超过后，就需要把数据库拆到多台机器。

例如按键范围分成几片：一片放较小的键，第二片放中间的键，第三片放更大的键。前端知道键在哪一片，访问键 32 时去第一片，访问键 50 时去第二片。若请求均匀地分散在不同分片，就能利用多台数据库并行处理。

<section class="lecture-slide rag-ppt" id="s0645" aria-labelledby="s0645-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0645-original" title="课堂板书 10:45 · 32 和 50 为什么走向不同的框"><img src="assets/screen/mit-6824-17-t0645.webp" width="1704" height="951" alt="课堂板书 10:45：三段键范围及 32、50 两个路由样本，左下提醒跨片事务。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=645" title="从 10:45 打开原片（新标签页，原站可能有声音）" aria-label="从 10:45 打开原片（新标签页，原站可能有声音）"><time>10:45</time></a></div></header>
<div>
<h4 id="s0645-title">32 和 50 为什么走向不同的框</h4>
<p>上方请求写 32，落在第一片；斜线标 50，指向中间一片。板上用 1–40、40–70、70–100 示意分区，未规定端点归属。左下的 Cross-shard txn 正是同时碰到两片时的新成本。</p>
</div>
</div>
</div>
</section>

这一步比复制无状态前端痛苦。事务若跨越分片，就不能只依赖一台数据库自己的事务机制；要么设计放置策略，让常用的一组键尽量共处一片，要么引入两阶段提交等跨机器协议。继续把分片切得更细，虽然增加并行度，也可能增加跨片事务的频率。

<span class="lecture-point" id="t0660" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=660" title="从 11:00 打开原片（新标签页，原站可能有声音）">11:00</a>–14:00 用旁路缓存承接大量读取

另一条扩展路径是：不让数据库承担所有读取。在应用旁边增加缓存层，如 memcached 或 Redis。前端先查缓存；命中就立即返回，未命中才访问持久存储，再把结果放入缓存。写则仍然直接进入数据库。

Facebook 的负载非常适合这个方向：用户大多数时候看别人的动态、图片和新闻，读远多于写。缓存服务器可以极其简单，核心就是一个内存哈希表，不必为每次查询承担完整 SQL 和数据库事务的开销。

术语上，一份 memcached 程序或正在运行的服务进程叫 memcached；把许多这样的服务器组织起来的整个系统，论文称为 memcache。不能因为两词很接近，就把单机软件自带的能力与 Facebook 额外构建的分布式机制混为一谈。

<section class="lecture-slide rag-ppt" id="s0830" aria-labelledby="s0830-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0830-original" title="课堂板书 13:50 · 读和写开始走两条路"><img src="assets/screen/mit-6824-17-t0830.webp" width="1704" height="951" alt="课堂板书 13:50：上方读访问缓存，下方写直接抵达存储。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=830" title="从 13:50 打开原片（新标签页，原站可能有声音）" aria-label="从 13:50 打开原片（新标签页，原站可能有声音）"><time>13:50</time></a></div></header>
<div>
<h4 id="s0830-title">读和写开始走两条路</h4>
<p>上面的 get 在 FE 和中间一叠缓存之间往返，最下面的 write 却绕过这些框直达 Storage。memcache 用括号概括一组服务，memcached 指其中单个程序。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=840" title="从 14:00 打开原片（新标签页，原站可能有声音）">14:00</a>–17:00 缓存不只是加速器，还是数据库的负载屏障

讲师把缓存 KV 与当时 Lab 3 中的 KV 部分作比较：数据结构本身很简单，可能为不同哈希桶加锁，以利用机器内部并发。真正的挑战是让数据库与缓存保持足够一致，以及防止数据库被击穿。

一旦前端依靠缓存扩展到每秒十亿次请求，数据库就已经不是按这个总请求量配置的。缓存故障后，如果这些请求全部绕过缓存去访问数据库，数据库会过载，进而导致整个服务失败。因此论文中很多技巧的目的，是尽量避免突然增加数据库的请求量。

<section class="lecture-slide rag-ppt" id="s0978" aria-labelledby="s0978-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0978-original" title="课堂板书 16:18 · 先后多出的两条问题"><img src="assets/screen/mit-6824-17-t0978.webp" width="1704" height="951" alt="课堂板书 16:18：缓存路径下列出一致性与避免数据库过载两个问题。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=978" title="从 16:18 打开原片（新标签页，原站可能有声音）" aria-label="从 16:18 打开原片（新标签页，原站可能有声音）"><time>16:18</time></a></div></header>
<div>
<h4 id="s0978-title">先后多出的两条问题</h4>
<p>图底下先是 DB + Cache consistent?，再是 Avoid DB overload。其余缓存机器就算一台不坏，只要一次失效让大量读直奔右边，第二个问题也会发生。</p>
</div>
</div>
</div>
</section>

**问：前面的设计为什么强调客户端无状态？** 这里的客户端是前端服务器。答：这样扩展前端不需要复制数据，也不需要协调前端状态；任何一台前端失败都可以替换，因为真正的数据在数据库中。

> **版本校注：** 课堂 2021 Lab 3 对应本路线复制 KV 的主题，不是固定 2026 实验的同号接口。这里也没有主张把缓存的弱一致语义用于实验 KV。

## 写完数据库，为什么删缓存而不是改缓存？

<span class="lecture-point" id="t1020" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1020" title="从 17:00 打开原片（新标签页，原站可能有声音）">17:00</a>–20:00 “最终一致”之外，最想保住的是读到自己的写

加入缓存之后，必须说明希望得到什么语义。讲师称其为 eventual consistency，同时指出这个词本身很模糊；更明确的是，他们没有追求线性一致性。

写仍交给数据库排序和执行，不能让权威数据因为并发写变成随意的状态。读取则允许落后：用户页面晚一两秒出现一条动态，甚至晚几百毫秒，往往看不出来。但落后几小时就不是同一个问题。

还有一个特别重要的要求：用户应尽量读到自己的写。例如刚更新一个键，随后再读它，最好能看见刚才的结果；否则不但界面古怪，应用代码也更难写。这与 ZooKeeper 中“普通读可以落后，但同一客户端有额外顺序约束”的思路有些相似，不过不是相同的形式化契约。

<section class="lecture-slide rag-ppt" id="s1208" aria-labelledby="s1208-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1208-original" title="课堂板书 20:08 · 允许落后，但刚改过的东西呢？"><img src="assets/screen/mit-6824-17-t1208.webp" width="1704" height="951" alt="课堂板书 20:08：板书把数据库写顺序、可接受旧读与读己之写分开。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1208" title="从 20:08 打开原片（新标签页，原站可能有声音）" aria-label="从 20:08 打开原片（新标签页，原站可能有声音）"><time>20:08</time></a></div></header>
<div>
<h4 id="s1208-title">允许落后，但刚改过的东西呢？</h4>
<p>第一行 Write ordering 后面括号里是 database。第二行允许读落后，第三行又单列 clients read their own writes。后者是努力达成的目标，不能从 eventual 一词中直接推出。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–23:00 数据库日志驱动失效，应用负责重新填入

基本策略是缓存失效。前端修改数据库；数据库旁运行一个叫 mcsqueal 的进程，观察提交日志，发现某个修改影响键 k，就发送 `delete(k)`，把缓存中的旧结果删掉。

<section class="lecture-slide rag-ppt" id="s1336" aria-labelledby="s1336-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1336-original" title="课堂板书 22:16 · 日志这条路只带回一个删除动作"><img src="assets/screen/mit-6824-17-t1336.webp" width="1704" height="951" alt="课堂板书 22:16：前端写 MySQL，日志提取键 k 后向缓存发送 delete(k)。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1336" title="从 22:16 打开原片（新标签页，原站可能有声音）" aria-label="从 22:16 打开原片（新标签页，原站可能有声音）"><time>22:16</time></a></div></header>
<div>
<h4 id="s1336-title">日志这条路只带回一个删除动作</h4>
<p>从左下 FE 写到 MySQL，再看数据库旁圈出的 squeal 与标 k 的弧线。上边的 delete(k) 指回缓存，并没有把一张算好的页面沿这条线送回去。</p>
</div>
</div>
</div>
</section>

之后有读请求到来，缓存返回未命中，应用从数据库查询数据，再把查询结果放回缓存。为什么不让缓存自己查询数据库？因为应用存进缓存的未必是一条原始数据库记录。

应用可能把文本加工成 HTML，也可能查询多个记录、计算一个聚合结果，再缓存这个派生值。只有应用知道它想缓存什么。因此缓存放在访问路径的一侧，由应用管理，称作 look-aside cache；它不是透明地夹在应用与数据库之间、替应用完成所有事情的一层。

<span class="lecture-point" id="t1380" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1380" title="从 23:00 打开原片（新标签页，原站可能有声音）">23:00</a>–26:00 一次页面读取往往拆成许多键查询

讲师回到论文的读写示意图。前端为了生成一张网页，可能需要几十到几百个键。客户端一次发出多个请求，实际联系许多 memcached 服务器；返回后，可以继续处理已经命中的部分。

<section class="lecture-slide rag-ppt" id="s1428" aria-labelledby="s1428-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1428-original" title="课堂板书 23:48 · 把读者补回原图，才能看懂 look-aside"><img src="assets/screen/mit-6824-17-t1428.webp" width="1704" height="951" alt="课堂板书 23:48：新增读取前端，图上标出 read、put 及 look-aside。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1428" title="从 23:48 打开原片（新标签页，原站可能有声音）" aria-label="从 23:48 打开原片（新标签页，原站可能有声音）"><time>23:48</time></a></div></header>
<div>
<h4 id="s1428-title">把读者补回原图，才能看懂 look-aside</h4>
<p>左上多了一个 FE。长弧线 read 越过缓存去 MySQL，短箭头则从前端回到缓存。读者得自己知道怎样查询和加工数据。下方 FE 是写路径，不是缓存替它执行 SQL。</p>
</div>
</div>
</div>
</section>

缺少的部分需要向数据库发 `SELECT`。数据库返回后，应用可做加工，然后把结果填入 memcache。这里最重要的角色关系是：**读取数据库和回填缓存都是前端发起的，memcached 本身不知道背后的 SQL。**

整个流程可以理解为“先查结果缓存，再做昂贵计算或查询，最后缓存结果”。这也解释了为什么仅靠数据库知道某行被修改，并不意味着数据库能直接构造所有受影响的缓存值。

<section class="lecture-slide rag-ppt" id="s1546" aria-labelledby="s1546-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1546-original" title="课堂论文图与批注 25:46 · 现场贴出的图到底是哪一幅？"><img src="assets/screen/mit-6824-17-t1546.webp" width="1704" height="951" alt="课堂论文图与批注 25:46：课堂所贴的两个三角形是读写路径图，标题手写 fig 2，左上另注 client 与 nil。" /></figure>
<div><span>课堂论文图与批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1546" title="从 25:46 打开原片（新标签页，原站可能有声音）" aria-label="从 25:46 打开原片（新标签页，原站可能有声音）"><time>25:46</time></a></div></header>
<div>
<h4 id="s1546-title">现场贴出的图到底是哪一幅？</h4>
<p>上方手写 Reads + writes (fig 2)，图内左半却是 1. get k、2. SELECT、3. set (k,v)，右半是 UPDATE 后 delete。看两个 web server 顶点，可以与论文第 2 页左上的 Figure 1 逐项核对。</p>
</div>
</div>
</div>
</section>

> **图号校注：** 字幕的 figure two 与投影上方手写的 “fig 2” 相符，因而不能仅归咎于自动识别。对照指定论文第 2 页，课堂所贴的两个三角形读写流程实际是 **Figure 1**；同页 **Figure 2** 才是地域与存储复制的总体架构。

<span class="lecture-point" id="t1560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1560" title="从 26:00 打开原片（新标签页，原站可能有声音）">26:00</a>–29:00 为什么写者还要自己发送 delete

写路径先更新数据库，例如发表帖子或修改图片关联。这是普通数据库事务。事务完成后可以回复前端，而 mcsqueal 的失效传播是异步进行的；不能假定返回时所有缓存都已删干净。

因此写者还会立即删除自己所在 cluster 的缓存键。这样同一前端接着读取时会 miss，重新查询数据库，避免直接命中自己刚写之前的旧值。这一步主要服务于 read-your-writes；其他缓存副本的失效仍由日志驱动的管道负责。

<section class="lecture-slide rag-ppt" id="s1700" aria-labelledby="s1700-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1700-original" title="课堂论文图与批注 28:20 · 右边三角形的第二步是 delete"><img src="assets/screen/mit-6824-17-t1700.webp" width="1704" height="951" alt="课堂论文图与批注 28:20：写路径高亮数据库更新与缓存删除，旁注异步失效和读己之写。" /></figure>
<div><span>课堂论文图与批注</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1700" title="从 28:20 打开原片（新标签页，原站可能有声音）" aria-label="从 28:20 打开原片（新标签页，原站可能有声音）"><time>28:20</time></a></div></header>
<div>
<h4 id="s1700-title">右边三角形的第二步是 delete</h4>
<p>右图 1. UPDATE 与 2. delete k 都被划线。数据库一侧另写 squeal、asynchronously，缓存下面却用弯箭头连向 read our own writes。前端本地删除和日志异步传播的用处不同。</p>
</div>
</div>
</div>
</section>

**问：为什么写者不在删除之后直接 set 新值？** 讲师说，这是另一种更新式方案，原则上可以做，但需要更认真地协调数据库、缓存与客户端的顺序。接下来用两名写者说明为什么“直接更新”并不自动正确。

<span class="lecture-point" id="t1740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1740" title="从 29:00 打开原片（新标签页，原站可能有声音）">29:00</a>–32:00 两个写者的缓存更新可以倒序到达

假设键初值为 0。C1 把数据库里的 k 写成 1；稍后 C2 把它写成 2，所以数据库当前是 2。但 C1 在回填缓存之前被延迟了，C2 却先执行缓存 `set(k,2)`。等 C1 恢复，它执行 `set(k,1)`，便把缓存中的新值覆盖成旧值。

之后的读取可能长期得到 1。这不只是一个请求在传播窗口内稍微落后，而是旧结果被重新固定在缓存里，直到再次修改、淘汰或其他修复发生。

<section class="lecture-slide rag-ppt" id="s1879" aria-labelledby="s1879-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1879-original" title="课堂板书 31:19 · 两行 set 与两次提交顺序相反"><img src="assets/screen/mit-6824-17-t1879.webp" width="1704" height="951" alt="课堂板书 31:19：C1 和 C2 先后把库写成 1、2，却先存缓存 2、后存 1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1879" title="从 31:19 打开原片（新标签页，原站可能有声音）" aria-label="从 31:19 打开原片（新标签页，原站可能有声音）"><time>31:19</time></a></div></header>
<div>
<h4 id="s1879-title">两行 set 与两次提交顺序相反</h4>
<p>最上方 k=0。沿 C1、C2 的竖线向下看，先是左边写 1，再是右边写 2；可右边的 set(k,2) 高于左边的 set(k,1)，也就更早发生。最下方缓存格子旁写着 stale value。</p>
</div>
</div>
</div>
</section>

一种改进是由数据库给更新附上顺序号或时间戳，让缓存拒绝倒序更新；但这需要数据库与缓存协作。讲师认为 Facebook 选择失效方案，一个重要原因就是更容易围绕现成组件实现：数据库旁边的进程读取日志，发已有的 delete 操作。

后面还会出现相似的旧值回填问题，但那时是读者与写者竞争，可以借助缓存自己的 lease 机制处理。

<span class="lecture-point" id="t1920" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1920" title="从 32:00 打开原片（新标签页，原站可能有声音）">32:00</a>–34:00 既然前端会删，为什么还保留 mcsqueal

**问：前端已经执行 delete，为什么需要额外进程再发失效？** 答：后面会看到，缓存不止一份。写者会删除本地使用的那份，但系统还需要把失效传播到其他缓存副本。

有人继续确认，是否要向每一份 memcache 副本发 delete。讲师暂时不展开消息细节，转到总体部署图：此前的无状态前端、分片数据库与旁路缓存都很常见，接下来才是 Facebook 为进一步扩展而采取的具体组织方式。

<section class="lecture-slide rag-ppt" id="s1997" aria-labelledby="s1997-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1997-original" title="课堂板书 33:17 · 为什么还要保留日志驱动的删除？"><img src="assets/screen/mit-6824-17-t1997.webp" width="1704" height="951" alt="课堂板书 33:17：绿色弧线强调从日志进程到多个缓存的删除路径。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=1997" title="从 33:17 打开原片（新标签页，原站可能有声音）" aria-label="从 33:17 打开原片（新标签页，原站可能有声音）"><time>33:17</time></a></div></header>
<div>
<h4 id="s1997-title">为什么还要保留日志驱动的删除？</h4>
<p>再看右端绿色弧线，起点是在数据库旁工作的进程，指向上边的 delete(k)。写者删掉自己使用的那一份，不代表叠在一起的其他缓存也都收到了。</p>
</div>
</div>
</div>
</section>

首先是把完整的数据中心部署到不同地域。课堂用美国西海岸与东海岸两个 region 作例子。

## 区域、集群、分片和热点副本

<span class="lecture-point" id="t2040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2040" title="从 34:00 打开原片（新标签页，原站可能有声音）">34:00</a>–38:00 跨地域复制：读靠近用户，写集中到主地域

每个 region 都有很多前端、一个由许多 memcached 服务器组成的缓存层，以及分片后的数据库存储层。东海岸的数据库保存西海岸数据的副本，而不是只保存东海岸用户的一小部分键。

<section class="lecture-slide rag-ppt" id="s2176" aria-labelledby="s2176-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2176-original" title="课堂板书 36:16 · 每一岸各有三层"><img src="assets/screen/mit-6824-17-t2176.webp" width="1704" height="951" alt="课堂板书 36:16：东西海岸两地域均有前端、缓存和存储，西侧标主地域。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2176" title="从 36:16 打开原片（新标签页，原站可能有声音）" aria-label="从 36:16 打开原片（新标签页，原站可能有声音）"><time>36:16</time></a></div></header>
<div>
<h4 id="s2176-title">每一岸各有三层</h4>
<p>West coast 和 East 两大框内都画着前端、mc、Storage。底下分别标 region-primary 和 region-backup，不能把整座右侧数据中心当成左侧的一台缓存分片。</p>
</div>
</div>
</div>
</section>

一个 region 是主地域，另一个是副本地域。所有数据库写都发到主地域，即使发起写的前端在东海岸也是如此。主数据库执行事务，再把更新日志异步传播到另一个 region；当地数据库应用更新后，失效消息进一步清理当地缓存。

<section class="lecture-slide rag-ppt" id="s2237" aria-labelledby="s2237-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2237-original" title="课堂板书 37:17 · 跨海岸写，复制回来再删"><img src="assets/screen/mit-6824-17-t2237.webp" width="1704" height="951" alt="课堂板书 37:17：右侧发起的写去西侧主库，存储层向东复制，东侧再失效。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2237" title="从 37:17 打开原片（新标签页，原站可能有声音）" aria-label="从 37:17 打开原片（新标签页，原站可能有声音）"><time>37:17</time></a></div></header>
<div>
<h4 id="s2237-title">跨海岸写，复制回来再删</h4>
<p>长曲线从右上前端出发，落在左下主存储；横线连接两边的 Storage。右下 invalidate(k) 再从副本存储指向上面的缓存。注意这不是一次跨洲同步缓存写。</p>
</div>
</div>
</div>
</section>

这样做的收益是本地读。东海岸用户连接附近前端，从当地缓存获得数据，不必为每次读取横跨美国。代价是副本及缓存会落后一些，但这与应用接受短暂陈旧的目标相容。

> **角色校注：** 课堂将日志复制与 mcsqueal 画在一起解释。论文实际依靠 MySQL 复制更新数据库，mcsqueal 从提交内容提取缓存失效，二者不是同一个协议。

<span class="lecture-point" id="t2280" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2280" title="从 38:00 打开原片（新标签页，原站可能有声音）">38:00</a>–40:00 问答：客户端固定联系哪台缓存服务器

**问：副本 region 的前端写主数据库后，自己删除哪里的缓存？** 答：删除它在本地访问的缓存。另一地域的数据库和缓存会通过异步复制与失效管道跟上。

**问：一个客户端总是联系同一个 memcached 吗？** 不是。键分散在许多服务器上；生成一页通常要取多个键，因此前端会并行联系多个 memcached，短时间内可能接触整个缓存层。对于固定的键，在分配关系未变时会找到固定的服务器。

讲师提到一致性哈希：服务器失败或成员变化之后，键到服务器的映射可能改变。学生由此提出读到自己写入结果的保证在故障切换后是否还能成立，讲师让大家先保留这个问题，后面再讨论相应竞争与补救。

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2400" title="从 40:00 打开原片（新标签页，原站可能有声音）">40:00</a>–43:00 问答：同步完成写，不代表异步副本已经追上

学生确认读写顺序。讲师强调：先完成数据库写，再 delete 本地缓存；下一次 get 未命中后，才从存储获取结果。不是“先删，然后某个时间再真正写入”。

**问：前面说写是异步的，那怎么确保删完后能读到？** 答：对主数据库的事务写本身是同步等待完成的；异步的是数据库副本复制和缓存失效传播。

**追问：如果我在副本 region 写主数据库，然后删本地缓存，却从尚未更新的本地数据库重读，仍会得到旧值吧？** 讲师确认这正是一个真实问题，后面会说明 remote marker。接下来先继续性能主线，因为仅有跨地域复制还不够。

<section class="lecture-slide rag-ppt" id="s2540" aria-labelledby="s2540-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2540-original" title="课堂板书 42:20 · 学生抓住了横线上那段等待"><img src="assets/screen/mit-6824-17-t2540.webp" width="1704" height="951" alt="课堂板书 42:20：跨地域存储异步更新与右侧本地读取叠在同一张图中。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2540" title="从 42:20 打开原片（新标签页，原站可能有声音）" aria-label="从 42:20 打开原片（新标签页，原站可能有声音）"><time>42:20</time></a></div></header>
<div>
<h4 id="s2540-title">学生抓住了横线上那段等待</h4>
<p>底层的复制线旁标着 asynchronous。右侧的 get 却可以立刻开始。若它在本地 miss，下一跳到底能不能信任右下角的 Storage？这就是第三个竞争的伏笔。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2580" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2580" title="从 43:00 打开原片（新标签页，原站可能有声音）">43:00</a>–46:00 分片增加容量，复制解决热点

提升吞吐有两个基本方向。分片把不同键放在不同机器上，增加服务器就能增加可存储的数据量，并让不同键的访问并行进行。

但是，若一个极受欢迎的人发布动态，许多用户都访问同一个键，那么这个键所在服务器会成为瓶颈。给其他键增加服务器，并不会减少这台服务器上的热点请求。

复制则把同一个键放到多台机器，让客户端分散访问这些副本。它适合热点，但消耗额外内存，不会按副本数增加独立数据容量。西海岸和东海岸各有一份缓存就是一种复制：同一批内容可以并行服务两边用户，但不能把两份相同内容算作两倍独立容量。

<section class="lecture-slide rag-ppt" id="s2719" aria-labelledby="s2719-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2719-original" title="课堂板书 45:19 · 什么时候加机器还不够？"><img src="assets/screen/mit-6824-17-t2719.webp" width="1704" height="951" alt="课堂板书 45:19：两种扩展办法分别对应容量与并行、单个热键。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2719" title="从 45:19 打开原片（新标签页，原站可能有声音）" aria-label="从 45:19 打开原片（新标签页，原站可能有声音）"><time>45:19</time></a></div></header>
<div>
<h4 id="s2719-title">什么时候加机器还不够？</h4>
<p>partition/shard data 下列的是 capacity 与 parallelism；replicate data 下却是 hot key。把很多互不相同的键分开，不能把对同一个键的访问也分开。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2760" title="从 46:00 打开原片（新标签页，原站可能有声音）">46:00</a>–49:00 一个 region 内再划出多个 cluster

如果只在单一缓存集群里不断增加 memcached，前端就会联系越来越多的服务器，连接数和网络压力持续增加；对于单键热点，分片仍不能解决问题。

<section class="lecture-slide rag-ppt" id="s2836" aria-labelledby="s2836-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2836-original" title="课堂板书 47:16 · 一张页面同时触及多少台缓存？"><img src="assets/screen/mit-6824-17-t2836.webp" width="1704" height="951" alt="课堂板书 47:16：西侧一个 FE 与多台 mc 之间新增扇出箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2836" title="从 47:16 打开原片（新标签页，原站可能有声音）" aria-label="从 47:16 打开原片（新标签页，原站可能有声音）"><time>47:16</time></a></div></header>
<div>
<h4 id="s2836-title">一张页面同时触及多少台缓存？</h4>
<p>左边最上一排现在有一格向下扇出多根箭头，每根都指向缓存层。把这些请求反过来想：同一个前端会在很短时间内成为许多回复共同的目的地。</p>
</div>
</div>
</div>
</section>

Facebook 因而在同一 region 内复制整组“前端 + 缓存”，每组叫一个 frontend cluster。不同 cluster 共享 region 的数据库存储层，但各自拥有前端和缓存。用户请求分配到不同 cluster，热点键便可能在每个 cluster 中各缓存一份。

另一个收益是控制 incast：前端并行向许多缓存服务器取数据，回复可能在几乎同一时刻涌回，耗尽交换机或接收端队列，造成丢包。把交互范围控制在较小的 cluster，有助于限制这种汇聚压力。

<section class="lecture-slide rag-ppt" id="s2959" aria-labelledby="s2959-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2959-original" title="课堂板书 49:19 · 较小的 cluster 收拢了通信范围"><img src="assets/screen/mit-6824-17-t2959.webp" width="1704" height="951" alt="课堂板书 49:19：前端与缓存组成一个 cluster，共享存储在下方，右边写连接数和 incast。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2959" title="从 49:19 打开原片（新标签页，原站可能有声音）" aria-label="从 49:19 打开原片（新标签页，原站可能有声音）"><time>49:19</time></a></div></header>
<div>
<h4 id="s2959-title">较小的 cluster 收拢了通信范围</h4>
<p>左侧把 FE 和 MC 框在同一组里，底下 Storage 单独列出。右边 reduces # conn 连着 incast congestion，是限制扇出的动机，不表示较小集群从此不会拥塞。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2940" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=2940" title="从 49:00 打开原片（新标签页，原站可能有声音）">49:00</a>–52:00 网络边界与 regional pool

要让一个巨大的全互联缓存集群拥有足够横截面带宽很困难。多个较小 cluster 可以分别配置网络，不必让每个前端与 region 内所有缓存服务器都频繁通信。

但复制也有浪费：不热门的数据在多个 cluster 各存一份，占了内存，却没有带来相应的吞吐收益。于是增加 regional pool，让这些较少访问的对象由多个 cluster 共享，而不是每个 cluster 都保留副本。

**问：每个 cluster 都有自己的 memcache，所以才分散热点吗？** 是的，前端与缓存都按 cluster 分组，用户在这些组之间分配。

**问：复制仍然没有增加独立容量吧？** 单纯复制确实如此；regional pool 则能通过减少低热度对象的重复副本，腾出空间存其他键。它是利用率改进，不是复制凭空产生内存。

<section class="lecture-slide rag-ppt" id="s3139" aria-labelledby="s3139-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3139-original" title="课堂板书 52:19 · 多组前端之上还有一个共享池"><img src="assets/screen/mit-6824-17-t3139.webp" width="1704" height="951" alt="课堂板书 52:19：三个前端集群并列，右上增添区域池，底部共享存储。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3139" title="从 52:19 打开原片（新标签页，原站可能有声音）" aria-label="从 52:19 打开原片（新标签页，原站可能有声音）"><time>52:19</time></a></div></header>
<div>
<h4 id="s3139-title">多组前端之上还有一个共享池</h4>
<p>图中不同小框各有自己的前端和缓存，右上独立写了 regional pool，下边还是同一个 Storage。热门键可以复制，低热度大对象则有机会节省重复占用的内存。</p>
</div>
</div>
</div>
</section>

## 缓存冷启动和小范围故障

<span class="lecture-point" id="t3120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3120" title="从 52:00 打开原片（新标签页，原站可能有声音）">52:00</a>–55:00 冷集群为何可能把数据库压垮

学生确认：控制 incast 的含义是限制单个 cluster 的规模，而不是无限扩大其中的分片数。讲师随后把性能问题重新归结为保护数据库。

假设现有一个热缓存集群，再增加一个完全空的新集群，把一半用户转过去。若简单地让新集群每次 miss 都查询数据库，那么近一半请求会直达数据库；此前数据库承受的可能只是一小部分 miss，负载会突然放大很多倍。

因此“把新机器开机，等自然流量填满缓存”并不总是可接受。系统越依赖高命中率生存，启动、维护与故障恢复就越必须控制缓存预热的流量来源。

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）">55:00</a>–57:00 从热集群预热，再看惊群问题

**问：新集群从哪里取数据？** 有人先提到 Gutter，讲师区分后请另一名学生回答：从已有的热集群读，然后填入冷集群。

这是懒惰复制：新 cluster miss 时先借用旧 cluster 的缓存，而不是直接访问数据库。旧缓存集群的负载会增加，但通常比让数据库承受大量 miss 更合算。这个捷径也会带来新的陈旧数据竞争，稍后讨论。

<section class="lecture-slide rag-ppt" id="s3410" aria-labelledby="s3410-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3410-original" title="课堂板书 56:50 · 新集群起来，先向旧集群借"><img src="assets/screen/mit-6824-17-t3410.webp" width="1704" height="951" alt="课堂板书 56:50：保护数据库的第一项为从已有集群读取、向新集群填入；下方出现惊群。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3410" title="从 56:50 打开原片（新标签页，原站可能有声音）" aria-label="从 56:50 打开原片（新标签页，原站可能有声音）"><time>56:50</time></a></div></header>
<div>
<h4 id="s3410-title">新集群起来，先向旧集群借</h4>
<p>New cluster 旁边写 get from existing、set in new cluster。这是按需预热，不是一次全库复制。板上 set 是简写；如何拒绝过时的借入值，后面还要单独讨论。</p>
</div>
</div>
</div>
</section>

第二个问题是 thundering herd。学生举出读写频繁交错的情况；讲师把例子进一步简化：**只要一次写删除了一个非常热门的键，就足够了。** 紧随其后的大量读都会 miss，若它们都去查询数据库，就形成短时间的请求洪峰。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00 lease 的第一项职责：只让少数人负责回填

学生提出使用 lease，并把它理解成某种临时许可：一个人负责更新，其他人稍后再试。

讲师说明，get 未命中不再只有一种结果。第一个符合条件的客户端得到 lease，表示它负责从数据库取数据并回填；其他客户端得到“稍后重试”的提示，而不是都立即访问数据库。

<section class="lecture-slide rag-ppt" id="s3528" aria-labelledby="s3528-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3528-original" title="课堂板书 58:48 · 相同的 nil，分成两种处理"><img src="assets/screen/mit-6824-17-t3528.webp" width="1704" height="951" alt="课堂板书 58:48：同一次热点失效后的未命中分成 lease 和 retry。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3528" title="从 58:48 打开原片（新标签页，原站可能有声音）" aria-label="从 58:48 打开原片（新标签页，原站可能有声音）"><time>58:48</time></a></div></header>
<div>
<h4 id="s3528-title">相同的 nil，分成两种处理</h4>
<p>看 Thundering herd 这一行，get → nil 之后一条线通向 lease，另一条通向 retry。让所有读者各自查库不是唯一选项；有资格去刷新的只是一部分。</p>
</div>
</div>
</div>
</section>

通常回填只需要几毫秒。其他客户端稍后再 get，就有机会命中，不会一起制造数据库洪峰。讲师猜测重试间隔可能采用退避式安排，这不是此处已经核实的具体算法。

**问：lease 也用于避免 stale set 吧？** 是的，它有两个用途：这里讨论的是性能，后面还会用同一个机制处理回填旧值的竞争。学生所谓“像锁”是直觉类比，不代表持有 lease 的人阻止了数据库写者。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:04 少数缓存机器失败时，先转向 Gutter

考虑一台或少数 memcached 失败，而不是整个数据中心失效。get 无法返回后，最简单的处理是查数据库，但这会把失败机器上的负载突然转移给数据库。

系统保留一个较小的 Gutter 池，在故障机器修复或替换之前承接请求。客户端访问原机器失败，就先去 Gutter；Gutter 也 miss 时才查数据库并缓存结果。后来的请求便可能从 Gutter 命中。等原服务恢复，流量回到正常缓存，Gutter 留作下次故障时使用。

讲师强调，这是分钟级故障处置窗口里的缓冲机制。随后引出当天阅读题：为什么不给 Gutter 发送普通 delete 和失效消息？约 62:56 宣布分组，邀请同学讨论这个问题或其他设计细节。

<section class="lecture-slide rag-ppt" id="s3768" aria-labelledby="s3768-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3768-original" title="课堂板书 62:48 · get fail 与 get → nil 不是一回事"><img src="assets/screen/mit-6824-17-t3768.webp" width="1704" height="951" alt="课堂板书 62:48：数据库保护清单三行分别是冷启动、惊群与故障转向 Gutter。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3768" title="从 62:48 打开原片（新标签页，原站可能有声音）" aria-label="从 62:48 打开原片（新标签页，原站可能有声音）"><time>62:48</time></a></div></header>
<div>
<h4 id="s3768-title">get fail 与 get → nil 不是一回事</h4>
<p>最下方的服务器故障走弯箭头去 gutter pool，中间的正常未命中才分成 lease 和 retry。板上并没有画一条给 Gutter 同步每次失效的路径。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t3784" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=3784" title="从 63:04 打开原片（新标签页，原站可能有声音）">63:04</a>–69:03 分组切换期间没有可恢复的讨论文本

字幕在这一段只有两个孤立词：约 64:10.839 的 “next” 和 68:36.839 的 “this”，不足以形成技术陈述。不能据此编造学生的分组讨论，也不能把没有字幕等同于确认无声。

原始字幕区间之间存在 67 秒、263 秒和 23.360 秒的较大间隙。69:03.199 起出现询问大家是否已经返回的字幕，之后恢复课堂讨论。分组期间所见仍是写有 gutter pool 的性能问题清单；无法据此补出各组的发言。

<span class="lecture-point" id="t4143" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4143" title="从 69:03 打开原片（新标签页，原站可能有声音）">69:03</a>–71:00 返回后的回答：Gutter 小，额外失效流量很贵

讲师询问大家的猜测，并说明论文没有精确回答他提出的这一动机问题。学生认为 Gutter 机器很少，如果每次写都额外给它发请求，会产生相当大的压力；删除过于频繁还会让下一次访问再次查询数据库。

讲师赞同，并补充：原缓存池需要收 delete，Gutter 又收一份，失效流量也会增加。Gutter 的定位是让系统渡过少数缓存服务器故障与替换的过渡阶段，因此这个取舍是合理的。

> **论文补充：** 论文 §3.3 明确说 Gutter 条目很快过期，以避免专门向 Gutter 发失效；课堂给出的“额外流量”是动机推测。省掉失效不是得到更强一致性，而是以暂时陈旧换后端保护。

## 三种竞争，三种不一样的旧数据

<span class="lecture-point" id="t4260" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4260" title="从 71:00 打开原片（新标签页，原站可能有声音）">71:00</a>–74:00 第一种竞争：旧读的回填跑到 delete 后面

现在讨论三个竞争。第一个只需要一个 region、一个 cluster。C1 get(k) 未命中，取得 lease，从数据库读到旧值 v1，但迟迟没有回填。其间 C2 将数据库里的 k 改成 v2，并删除缓存键。之后 C1 才把 v1 放回缓存，旧值便可能长期留下。

<section class="lecture-slide rag-ppt" id="s4337" aria-labelledby="s4337-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4337-original" title="课堂板书 72:17 · 第一版时间线，注意右边尚未改正"><img src="assets/screen/mit-6824-17-t4337.webp" width="1704" height="951" alt="课堂板书 72:17：Race 1 初稿中 C2 写库后仍标 put(k,2)，C1 迟到回填 v1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4337" title="从 72:17 打开原片（新标签页，原站可能有声音）" aria-label="从 72:17 打开原片（新标签页，原站可能有声音）"><time>72:17</time></a></div></header>
<div>
<h4 id="s4337-title">第一版时间线，注意右边尚未改正</h4>
<p>左侧先 get(k) → nil，再从数据库取 v1，最下面才 put(k,v1)。右边此时确实写了 put(k,2)。这不是最终协议；先保留现场的错误，看看下一笔改在哪里。</p>
</div>
</div>
</div>
</section>

课堂最初把 C2 的动作写成了 `put(k,2)`。同学刚提到检查许可是否过期，讲师就停下来更正：这里采用的是失效方案，C2 修改数据库之后做的是 `delete(k)`，不是把 v2 写到缓存。

<section class="lecture-slide rag-ppt" id="s4398" aria-labelledby="s4398-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4398-original" title="课堂板书 73:18 · 绿色许可已经出现，右栏却还没改"><img src="assets/screen/mit-6824-17-t4398.webp" width="1704" height="951" alt="课堂板书 73:18：左栏领用与交回 lease 两处被标绿，右栏暂留旧的 put。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4398" title="从 73:18 打开原片（新标签页，原站可能有声音）" aria-label="从 73:18 打开原片（新标签页，原站可能有声音）"><time>73:18</time></a></div></header>
<div>
<h4 id="s4398-title">绿色许可已经出现，右栏却还没改</h4>
<p>左上 get 的结果后面添了绿色 lease，左下 put 旁也注明要带回它。右侧仍是 put(k,2)，所以还看不出谁会撤掉左边的许可。</p>
</div>
</div>
</div>
</section>

> **画面校注：** 73:30 左右的字幕先说 C2 不做 put，随后对 delete 一词附近的肯定、否定识别混乱。看右栏的改笔：原来的 `put(k,2)` 已擦去，换成 `delete k`；左栏带许可回填旧值的动作仍在。上文按更正后的路径译述。

<section class="lecture-slide rag-ppt" id="s4460" aria-labelledby="s4460-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4460-original" title="课堂板书 74:20 · 更正后的 C2 只删，不填"><img src="assets/screen/mit-6824-17-t4460.webp" width="1704" height="951" alt="课堂板书 74:20：更新 2 下方现为 delete k，绿色旁注说明撤销许可。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4460" title="从 74:20 打开原片（新标签页，原站可能有声音）" aria-label="从 74:20 打开原片（新标签页，原站可能有声音）"><time>74:20</time></a></div></header>
<div>
<h4 id="s4460-title">更正后的 C2 只删，不填</h4>
<p>右边数据库写 2 仍在，下面却换成了 delete k；旁边绿色批注指向许可失效。这个改动使 C1 的旧查询与 C2 的删除才真正成为一组竞争。</p>
</div>
</div>
</div>
</section>

修复的关键不是只检查过了多少秒，而是让 delete 同时撤销这个键已有的 lease。C1 回填时必须提交最初 get 获得的 token；如果中间发生过 delete，这张许可已经无效，缓存拒绝它。

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–76:00 问答：这里的坏处究竟是“倒退”还是长期看不到新值

讲师把 lease 的两个用途连起来：最初限制谁去查数据库，避免惊群；现在再让失效操作撤销许可，阻止旧结果覆盖失效边界。

<section class="lecture-slide rag-ppt" id="s4485" aria-labelledby="s4485-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4485-original" title="课堂板书 74:45 · 虚线以上领到，虚线以下用不成"><img src="assets/screen/mit-6824-17-t4485.webp" width="1704" height="951" alt="课堂板书 74:45：绿色虚线和 gets rejected 表示失效之后拒收先前取到的 v1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4485" title="从 74:45 打开原片（新标签页，原站可能有声音）" aria-label="从 74:45 打开原片（新标签页，原站可能有声音）"><time>74:45</time></a></div></header>
<div>
<h4 id="s4485-title">虚线以上领到，虚线以下用不成</h4>
<p>绿虚线横穿两个客户端。C1 的旧许可在这条线以上发放，带回填尝试却在线以下，因此箭头旁写 gets rejected。即使 C2 没往缓存填 2，拒绝旧的 1 仍有意义。</p>
</div>
</div>
</div>
</section>

**问：如果不撤销 lease，读到的仍是过去的一个合法值，难道不满足弱一致吗？** 讲师回答，这不仅影响写者看到自己的写，还可能使所有后续读者长期看不到 v2。

学生指出，在具体画出的历史里，客户端未必已经读过新值，所以严格说不一定发生“先新后旧”的倒退。讲师接受这个修正：用词可以不叫倒退，真正的问题是 v2 可能很久都不可见。系统接受短暂传播延迟，不希望一次竞争把旧值重新固定下来。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–79:00 第二种竞争：冷集群从热集群抄来旧数据

接着回到预热场景。k 原本是 v1。C1 在数据库中写成 v2，然后删除冷 cluster 的缓存键。C2 在冷 cluster get 未命中，按照预热规则去热 cluster 取值。

如果热 cluster 还没收到失效，它会返回 v1；C2 再把这个值填入冷 cluster。结果与第一种竞争相似：冷 cluster 的 delete 已经发生，但旧值仍在之后进入缓存，可能长期留下。

<section class="lecture-slide rag-ppt" id="s4695" aria-labelledby="s4695-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4695-original" title="课堂板书 78:15 · 这次先删除，后取到旧值"><img src="assets/screen/mit-6824-17-t4695.webp" width="1704" height="951" alt="课堂板书 78:15：Race 2 的冷集群读者在删除之后仍从其他集群拿到 v1。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4695" title="从 78:15 打开原片（新标签页，原站可能有声音）" aria-label="从 78:15 打开原片（新标签页，原站可能有声音）"><time>78:15</time></a></div></header>
<div>
<h4 id="s4695-title">这次先删除，后取到旧值</h4>
<p>看左侧 C1：数据库已经改成 v2，随后 delete(k)。右侧 C2 在这以后才 get in cold，再从另一集群取到 v1。旧结果来自另一个缓存，不是旧令牌在同一处漏检。</p>
</div>
</div>
</div>
</section>

讲师询问解决办法。有学生问两个客户端是否在同一个冷 cluster，讨论随后指出关键不在这两个前端的名字，而在“借来的热缓存副本还没有被删”。这一段包含等待回答的空隙，没有额外算法内容可从字幕补出。

<span class="lecture-point" id="t4740" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4740" title="从 79:00 打开原片（新标签页，原站可能有声音）">79:00</a>–81:00 两秒 hold-off 是预热期的工程缓冲

学生想起论文里的两秒 hold-off。讲师解释：在冷 cluster 的预热阶段，delete 后短时间内拒绝把这个键重新放进去，给其他地方的失效传播留出时间。

冷集群可能预热几小时；只有这段特殊时期启用这个技巧，命中率恢复稳定后就关闭。选择两秒，是认为多数失效能在此窗口内传播到热 cluster，不是一个由异步网络模型证明的绝对上界。

<section class="lecture-slide rag-ppt" id="s4849" aria-labelledby="s4849-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4849-original" title="课堂板书 80:49 · 两秒写在删除旁边"><img src="assets/screen/mit-6824-17-t4849.webp" width="1704" height="951" alt="课堂板书 80:49：在冷集群删除下加两秒 hold-off，借来的 v1 被拒。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4849" title="从 80:49 打开原片（新标签页，原站可能有声音）" aria-label="从 80:49 打开原片（新标签页，原站可能有声音）"><time>80:49</time></a></div></header>
<div>
<h4 id="s4849-title">两秒写在删除旁边</h4>
<p>绿色 2s hold-off 从 C1 的 delete(k) 引出；C2 迟到的旧值旁又添 rejected。窗口从冷端删除算起，不是从老集群上一次更新算起，更不是普通 lease 的有效期。</p>
</div>
</div>
</div>
</section>

> **接口与口述校注：** 课堂统称 set/put；论文 §4.3 具体使用带 hold-off 的 delete 和 `add`，add 失败后从数据库重新取。字幕尾部提到传播到“cold database”，这里真正需要等的是热缓存上的失效；同一 region 内多个前端 cluster 共享存储层。详见课程资料 §5。

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00 第三种竞争：本地数据库还没收到自己的跨地域写

第三种竞争就是先前学生指出的情况。客户端在副本 region，把写发送到主地域数据库；写完成后删本地缓存，再 get 时 miss。但如果随后查询的是本地副本数据库，更新可能还在复制途中，它仍返回旧值。

<section class="lecture-slide rag-ppt" id="s4966" aria-labelledby="s4966-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4966-original" title="课堂板书 82:46 · 第三幅只需一个客户端"><img src="assets/screen/mit-6824-17-t4966.webp" width="1704" height="951" alt="课堂板书 82:46：Race 3 标 primary/backup，一名客户端依次写主库、删本地、再读取。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=4966" title="从 82:46 打开原片（新标签页，原站可能有声音）" aria-label="从 82:46 打开原片（新标签页，原站可能有声音）"><time>82:46</time></a></div></header>
<div>
<h4 id="s4966-title">第三幅只需一个客户端</h4>
<p>左上 C1 旁的 B 指副本一侧，write to DB 的下标 P 指主库。沿唯一一根时间线读下去，delete(k) 之后立即 get(k)，不需要第二个用户就会遇到落后的副本。</p>
</div>
</div>
</div>
</section>

解决思路叫 remote marker：让本地系统知道这个键暂时不能相信本地数据库。读发现 remote 标记，就去主地域数据库取值，而不是从尚未追上的副本重新填入旧值。

**问：何时可以移除标记？** 答：当数据库复制把相应更新带到本地，能够安全地从本地数据库读取时，便清理标记。

<section class="lecture-slide rag-ppt" id="s5059" aria-labelledby="s5059-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5059-original" title="课堂板书 84:19 · remote 改的是未命中后往哪儿查"><img src="assets/screen/mit-6824-17-t5059.webp" width="1704" height="951" alt="课堂板书 84:19：第三种竞争中，遇到 remote 时跨地域去主库取值。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5059" title="从 84:19 打开原片（新标签页，原站可能有声音）" aria-label="从 84:19 打开原片（新标签页，原站可能有声音）"><time>84:19</time></a></div></header>
<div>
<h4 id="s5059-title">remote 改的是未命中后往哪儿查</h4>
<p>绿色 remote 引向 fetch from primary region。课堂把提示直接附在 delete 和 get 旁，便于表示改道；真正的标记键由谁先设置、何时清走，见下方协议校注。</p>
</div>
</div>
</div>
</section>

> **协议校注：** 课堂简化成“删除时把 k 标为 remote”。论文实际在写主数据库之前，先在 regional pool 设置独立键 rk，再让 SQL 携带 k、rk 的失效信息，最后删本地 k。并发写与 marker 被淘汰仍可能破坏这项保护，因此不是无条件 read-your-writes 保证，见课程资料 §6。

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–86:00 课堂总结：性能扩展改变了必须处理的竞争

总结三点。第一，缓存是维持巨大请求量的关键，不只是减少一两次延迟。第二，分片让不同数据并行处理，复制让热点数据由多台机器服务，系统需要两者结合。

第三，即使只追求相对弱的一致性，数据库与缓存之间仍会出现很棘手的竞争。旧值回填、跨 cluster 预热和跨 region 副本延迟，都需要各自的补救机制。

“不过是一个缓存，能有多难”这个直觉不可靠。讲师说仍有研究试图更好地整合数据库与缓存，同时维持这样的吞吐。正式讲授结束，需要离开的同学可以去下一场会议；讲师留下回答问题。

<section class="lecture-slide rag-ppt" id="s5176" aria-labelledby="s5176-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5176-original" title="课堂板书 86:16 · 先有性能路径，才有三场竞争"><img src="assets/screen/mit-6824-17-t5176.webp" width="1704" height="951" alt="课堂板书 86:16：总结写出缓存的重要性、分片、复制和数据库与缓存的一致性。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5176" title="从 86:16 打开原片（新标签页，原站可能有声音）" aria-label="从 86:16 打开原片（新标签页，原站可能有声音）"><time>86:16</time></a></div></header>
<div>
<h4 id="s5176-title">先有性能路径，才有三场竞争</h4>
<p>绿色 Summary 先写 Caching is vital，再列 Partitioning/Sharding 与 Replication。最末行单独把 DB 与 memcache 连在一起：扩容之后还要决定怎样让两个系统的结果配合。</p>
</div>
</div>
</div>
</section>

## 课后追问：网络、回填和残留数据

<span class="lecture-point" id="t5160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5160" title="从 86:00 打开原片（新标签页，原站可能有声音）">86:00</a>–89:00 课后问答：为什么特别在意 remote marker

**问：怎么判断 remote marker 值得增加复杂度，而不是直接接受旧数据？** 答：用户刚向时间线加一项，再刷新却看不到，会直接觉得自己的操作丢了。虽然论文没有把要求写得非常形式化，但这种可见的不一致是他们特别希望避免的。

<section class="lecture-slide rag-ppt" id="s5238" aria-labelledby="s5238-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5238-original" title="课堂板书 87:18 · 为何值得多走一次远路"><img src="assets/screen/mit-6824-17-t5238.webp" width="1704" height="951" alt="课堂板书 87:18：绿色箭头强调读己之写的要求。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5238" title="从 87:18 打开原片（新标签页，原站可能有声音）" aria-label="从 87:18 打开原片（新标签页，原站可能有声音）"><time>87:18</time></a></div></header>
<div>
<h4 id="s5238-title">为何值得多走一次远路</h4>
<p>翻回 Consistency 那一页，绿色粗箭头特意指向 clients read their own writes。读者关心的不是某个抽象的延迟均值，而是刚完成的操作在刷新后是否还在。</p>
</div>
</div>
</div>
</section>

**问：客户端与 mcsqueal 的失效分工是什么？** 讲师回到图上确认，客户端处理自己所在的局部缓存，日志驱动的机制负责更广的传播。这里“本地”在具体实现里是写者的 frontend cluster，不代表前端自行向整个 region 广播。

**问：同一 region 中前端是分配给某个 cluster 的吧？** 是，每个 cluster 都是“前端加缓存”的一组部署，前端属于其中一组。课堂以此解释为什么普通请求不会在多个 cluster 的缓存之间任意跳转。

<span class="lecture-point" id="t5340" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5340" title="从 89:00 打开原片（新标签页，原站可能有声音）">89:00</a>–92:00 课后问答：论文中的 marcher，以及缓存失败后的读取

学生问论文第 2 页 generic cache 段落中的 “existing marcher infrastructure” 指什么。讲师明确表示不知道，不在课堂上猜出一个系统定义。实际 PDF 确有这个词，本文也不把它擅自改成已知组件。

另一名学生回到之前的故障问题：前端刚写完，缓存服务器却崩溃；如果马上转到其他缓存，如何读到之前的写？讲师认为普通的 fallback 是去 Gutter，第一次可能 miss，再从数据库取，而不是自动访问另一个 frontend cluster 的缓存。

至于新机器加入后如何重分配键，讲师说论文并未充分描述，他推测与一致性哈希有关。这里保留推测身份，不把它补成一个已经核实的故障重配置协议。

<span class="lecture-point" id="t5520" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5520" title="从 92:00 打开原片（新标签页，原站可能有声音）">92:00</a>–95:00 课后问答：Gutter 的并发回填边界没有得到完整答案

学生进一步追问：如果不同地方同时故障，都去 Gutter，两个查询结果的回填可能倒序，如何处理？讲师先区分数据库写与缓存 set：数据库写由主存储排序，缓存回填则是读取之后的另一个动作。

学生把反例说得更具体：第一个客户端读到旧值，随后发生写，第二个客户端读到新值，两个 set 在故障转移后以不同顺序落入缓存。讲师承认论文没有描述所有边界情况，猜测 lease 可能有帮助：例如新服务器不认识旧服务器发出的 token，应拒绝相应回填。

**追问：Gutter 究竟怎样管理 lease？** 讲师回答不知道，需要坐下来进一步分析。本文保留这个未解决问题；不能把前面的推测当成 Gutter 已证明具有严格一致性，尤其它本来就不接收普通失效消息。

<span class="lecture-point" id="t5700" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5700" title="从 95:00 打开原片（新标签页，原站可能有声音）">95:00</a>–96:00 课后问答：为什么混用 UDP 与 TCP

学生觉得 get 使用 UDP、其他操作使用 TCP 很有意思，问这是否常见。讲师说，大家通常偏爱 TCP，因为它提供可靠、有序传输；但连接很多时，状态、CPU 和内存开销也会成为问题，因此转向 UDP 并不新奇。

有人会在 UDP 上重新实现需要的传输功能，学生以 QUIC 类比。讲师提醒，序号之外，还要考虑拥塞窗口、伸缩性等 TCP 原本承担的工作。不能把论文这个很具体的缓存取舍理解成“UDP 天生全面优于 TCP”。

<span class="lecture-point" id="t5760" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5760" title="从 96:00 打开原片（新标签页，原站可能有声音）">96:00</a>–98:00 课后问答：cluster 间并没有一套共识复制

学生问多个 frontend cluster 之间是不是没有正式复制协议。讲师先确认大家说的是同一 region 内的 cluster，而不是跨 region 的数据库。

在这里，各 cluster 共享存储层，缓存彼此独立，用户请求分配在不同 cluster；它们并不互相运行共识协议，把所有缓存状态同步成相同日志。数据库接受写、确定权威数据，再通过失效管道删除各 cluster 的缓存值。

<section class="lecture-slide rag-ppt" id="s5898" aria-labelledby="s5898-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5898-original" title="课堂板书 98:18 · 共用数据库，不是集群间互相复制 set"><img src="assets/screen/mit-6824-17-t5898.webp" width="1704" height="951" alt="课堂板书 98:18：集群图新增数据库写入与反向失效绿色箭头。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5898" title="从 98:18 打开原片（新标签页，原站可能有声音）" aria-label="从 98:18 打开原片（新标签页，原站可能有声音）"><time>98:18</time></a></div></header>
<div>
<h4 id="s5898-title">共用数据库，不是集群间互相复制 set</h4>
<p>左下新添绿色 write 指向 Storage；右侧绿色 invalidation 从 Storage 转回缓存。两条方向相反的路线中，都没有把各 cluster 的缓存状态排进同一份共识日志。</p>
</div>
</div>
</div>
</section>

lease 负责本缓存实例中的回填竞争；它不是让 cluster 之间就某个新值达成共识。这里的“复制”主要说同一数据被多处需求驱动地缓存，不是复制状态机意义下每台副本执行相同命令。

<span class="lecture-point" id="t5880" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=5880" title="从 98:00 打开原片（新标签页，原站可能有声音）">98:00</a>–100:00 课后问答：系统设计是不是不断添加一层

学生观察，系统似乎每遇到新负载就增加一个层次，复杂性也不断增长，问这是否是一般发展方式。

讲师认为这篇论文采取了很务实的做法：解决真实出现的瓶颈，用相对有限的额外机制把现成组件扩展到极高规模。这个结果值得肯定。

当然也有人会回头问，能否从整体上重新设计，获得更强一致性与更简单的缓存协作。但在当时，把相同规模的高性能、成本和一致性都做到，仍是研究问题。这个评价是 2021 课堂的历史语境，不是对 2026 所有产品与研究的最新调查。

<span class="lecture-point" id="t6000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=6000" title="从 100:00 打开原片（新标签页，原站可能有声音）">100:00</a>–102:00 课后问答：所有写集中到主地域之后怎么办

学生先确认，每个 region 内仍有多个 frontend cluster；随后问，如果写继续增长，不能再全发到一个主地域，下一步怎么设计。

讲师提到 Facebook 后续的 Wormhole 工作，讨论可扩展的更新传播；又推测可以把不同用户或分片分给不同主地域，而不是让所有数据共享一个地域主节点。他明确说这是自己的推测与设计方向，不是本论文已核实的部署事实。

学生问是否可在不同存储地域之间运行共识协议。讲师以 Spanner 为例，提醒跨广域网写事务的往返很昂贵，并口头回忆每秒十次或百次的数字。

> **量纲校注：** 这种量级至多可帮助理解单个串行请求流受到往返延迟限制，不能当成 Spanner 全系统的总吞吐。分片、客户端并发和批处理都会影响系统吞吐；前一讲资料已区分事务延迟与全局吞吐。

<span class="lecture-point" id="t6120" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=6120" title="从 102:00 打开原片（新标签页，原站可能有声音）">102:00</a>–104:15 最后的澄清：stale set 把短暂陈旧变成长期残留

最后一名学生说自己仍没看懂第一种竞争里的 v2。讲师重新指出：数据库已经被第二名客户端更新成 v2；delete 的目的，是让下一次读者重新从数据库获得这个值。

但是，先前读到 v1 的客户端在 delete 之后回填，就把旧值重新放进缓存。接下来的人看到的是 1 而不是 2，连刚写入 2 的客户端也可能如此。所谓“永久”要加引号，因为未来的淘汰或新写仍可能移走它；关键是这次更新对应的失效已经结束，不会自动再清理这次迟到回填。

<section class="lecture-slide rag-ppt" id="s6226" aria-labelledby="s6226-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s6226-original" title="课堂板书 103:46 · 最后一笔把 1 和 2 都写明了"><img src="assets/screen/mit-6824-17-t6226.webp" width="1704" height="944" alt="课堂板书 103:46：最终版 Race 1 圈出数据库写 2，标出迟到的缓存写 1，并给 permanent 加引号。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=eYZg0YJtFEE&amp;t=6226" title="从 103:46 打开原片（新标签页，原站可能有声音）" aria-label="从 103:46 打开原片（新标签页，原站可能有声音）"><time>103:46</time></a></div></header>
<div>
<h4 id="s6226-title">最后一笔把 1 和 2 都写明了</h4>
<p>蓝绿色圈住 C2 写给数据库的 k=2，又在 C1 回填处写出 put(k,1)。最下方 permanent 特地加上引号：这轮 delete 已经过了，若放进旧值，不会靠同一次删除自行纠正；未来淘汰或新写仍可清掉它。</p>
</div>
</div>
</div>
</section>

学生表示理解，并说开头的网站演进过程很有帮助。讲师回应致谢，录像结束。原始最后一条字幕起于 104:13.800、结束于 104:16.800，超过元数据片长；本段标题按 104:15 收束，归档保留原始时间。

## 引用与来源

- Frans Kaashoek，MIT 6.824 Spring 2021，L17；课堂依据为视频 `eYZg0YJtFEE` 的 `en-orig` 自动字幕。全部 2535 条已通过无损按分钟分组依次阅读；原件、白名单元数据、分段覆盖与间隙清单见 `sources/p6-lec17/`。
- 字幕的 cash/cache、right/write、scale/stale、squeal 等识别按上下文与指定论文校订；对原片可见的字样、箭头与改笔作了交叉校对，未核音；没有图证的否定词等仍可能识别有误。分组期间、Gutter 细节和 marcher 的未决处已保留。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-memcached.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/memcache-faq.txt)；课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。论文及视频不继承此许可。
- 原论文的实现细节、全部图表与测量边界见[课程资料](#/c/mit-6.824-2021/lec/lec17?v=materials)；不变量、自测与前序课程连接见[课程笔记](#/c/mit-6.824-2021/lec/lec17?v=notes)。本文按课堂顺序译述，原论文协议的补充与现场讲述分列。
- 图片与原片：[MIT 6.824: Distributed Systems · Spring 2021 · Lecture 17](https://www.youtube.com/watch?v=eYZg0YJtFEE)，Frans Kaashoek。课堂图取自该频道原片，裁去工具栏、侧栏及无关边框，遮去会议角标和姓名；原画面已经遮挡的笔迹不补画。图下时间可回到所取整秒，不是换页时刻。图题与读图说明为编者所加，不代替讲者原话。
- 录像页独立标注 Creative Commons Attribution（可重用），未标出具体版本；不从课程文字许可推定录像或所引材料的许可。读写三角图为课堂中展示的 Nishtala 等人 NSDI 2013 论文 Figure 1，手写批注为当堂所加。
