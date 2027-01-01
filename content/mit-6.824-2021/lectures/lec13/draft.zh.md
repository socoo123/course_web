---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 13: Distributed Transactions；视频 B6btpukqHpM 的英文原语言自动字幕
video: Lecture 13: Distributed Transactions · 81:29 · MIT 6.824: Distributed Systems · 上传 2021-04-08
license: 本视频独立获取的元数据标注 Creative Commons Attribution license (reuse allowed)，具体版本未明；采用自主中文逐段整理译述。
status: 已按顺序完整阅读 1893 条字幕，含课后问答；据原片板书校订例子与消息方向；未回听音轨。首 0.560 秒无字幕，字幕区间并集有 136 处间隙，共 661.492 秒；其中分组安排之后 37:37.839–44:07.119 无字幕，不补造组内讨论。末条至 81:30.560，超出整数片长 1.560 秒。
---

# L13 中文译稿：分布式事务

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

读这堂课时可以在纸上画两条竖线：一条放转账，另一条放查账。后半段再换成协调者、A、B 三条线。前一张图问谁能看见谁，后一张问故障以后谁还有权反悔。图旁说明为编者读图，正文按讲述顺序译述。

## 一笔转账里的两类失败

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00 两个名字相似、职责不同的机制

讲师向不同时区的同学问好。今天的阅读是教程性质的教材，不是一个具体系统的论文。接下来的 Spanner、FaRM 都包含大量机制，并假设读者已经熟悉事务，因此这一讲先准备两个基本概念：**两阶段锁定（2PL）**与**两阶段提交（2PC）**。

它们名字里都有“两阶段”，却解决不同问题；不要因为缩写相近，就把它们当成同一协议。它们经常一起出现在事务系统中，但想法也可以用于其他场景。

<section class="lecture-slide rag-ppt" id="s0075" aria-labelledby="s0075-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0075-original" title="课堂板书 01:15 · 同名的「两阶段」先分两行"><img src="assets/screen/mit-6824-13-t0075.webp" width="1703" height="956" alt="课堂板书 01:15：Transactions 标题下并列 2-phase locking 和 2-phase commit。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=75" title="从 01:15 打开原片（新标签页，原站可能有声音）" aria-label="从 01:15 打开原片（新标签页，原站可能有声音）"><time>01:15</time></a></div></header>
<div>
<h4 id="s0075-title">同名的「两阶段」先分两行</h4>
<p>上面写 locking，下面写 commit。读这两行时先别给它们排先后：前者管别的事务能看见什么，后者管参与者能否一起完成。</p>
</div>
</div>
</div>
</section>

今天要处理的是跨机器的原子操作。假设键值服务经过分片，`x` 在第一台服务器，`y` 在第二台。客户端希望执行一个同时涉及两个键的操作，最典型的例子是转账。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–05:00 一次转账，两类原子性

客户端先把 `x` 减一，再把 `y` 加一，相当于从账户 `x` 向账户 `y` 转一美元。我们希望它对故障与并发都具有原子性。

对故障而言，即使服务器在操作中途失败，也应该是两个修改都发生，或者两个都不发生，而不是只扣款没有入账。对并发而言，另一个检查账户的客户端不能观察到“已经扣款、尚未入账”的中间结果。

<section class="lecture-slide rag-ppt" id="s0280" aria-labelledby="s0280-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0280-original" title="课堂板书 04:40 · 两条消息，两个失败方向"><img src="assets/screen/mit-6824-13-t0280.webp" width="1703" height="956" alt="课堂板书 04:40：跨机器原子操作的三列时序，向 x 减一、向 y 加一。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=280" title="从 04:40 打开原片（新标签页，原站可能有声音）" aria-label="从 04:40 打开原片（新标签页，原站可能有声音）"><time>04:40</time></a></div></header>
<div>
<h4 id="s0280-title">两条消息，两个失败方向</h4>
<p>左边 C 发起 transfer，中间 KV1 管 x，右边 KV2 管 y。沿第一条箭头走到第二条之前，既可以想象机器坏了，也可以让另一个读者插进来；底行把 failures 和 concurrency 都圈进目标。</p>
</div>
</div>
</div>
</section>

这样的跨分片操作在分布式系统中很常见。数据库领域给出的通用抽象是事务：把一组操作包装成一个单位，由系统负责隐藏内部步骤。

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=300" title="从 05:00 打开原片（新标签页，原站可能有声音）">05:00</a>–08:00 用事务边界表达意图

程序员写出开始事务、修改 `x`、修改 `y`、提交事务的边界。这里把转账称为 T1。再加入 T2：开始事务，分别读取 `x`、`y` 到两个临时变量，打印它们，然后结束事务。

有了两个事务，就能讨论哪些并发结果合法。程序员不必手工在每一步处理加锁和恢复；系统按照事务边界完成这些工作。这个抽象很强大，即使数据库只有一台多核机器，也需要它来协调并发与崩溃恢复。本课关注的是数据跨机器的版本。

<section class="lecture-slide rag-ppt" id="s0435" aria-labelledby="s0435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0435-original" title="课堂板书 07:15 · 左边转，右边查：一次操作到底包多大"><img src="assets/screen/mit-6824-13-t0435.webp" width="1703" height="956" alt="课堂板书 07:15：转账事务与打印两个余额的查询事务并排书写。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=435" title="从 07:15 打开原片（新标签页，原站可能有声音）" aria-label="从 07:15 打开原片（新标签页，原站可能有声音）"><time>07:15</time></a></div></header>
<div>
<h4 id="s0435-title">左边转，右边查：一次操作到底包多大</h4>
<p>T1 的括号包住 add(x,−1) 和 add(y,+1)；T2 的两次 get 及 print 也放在同一次 begin 与 commit 之间。若把右列拆成两笔，就换掉了要证明的性质。</p>
</div>
</div>
</div>
</section>

> **校注：** 视频示例是 `x−1, y+1`；2021 讲义代码写的是 `x+1, y−1`，方向相反。原片两页板书都能辨出这个方向，本页按录像保留前者，不把讲义的数值套进时间线。`print` 是课堂表达可观察结果的方式，不表示任意外部 I/O 都会自动回滚。

<span class="lecture-point" id="t0480" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=480" title="从 08:00 打开原片（新标签页，原站可能有声音）">08:00</a>–10:00 Abort 也是事务接口的一部分

除了 begin 和 commit，还需要 abort。比如 T1 检查余额，发现不足以转账，就可以主动撤销。即便此前已经做过若干写，撤销后的语义仍是这些修改没有发生，不能留下半笔交易。

系统也可能主动撤销事务。稍后会看到，两个事务形成死锁时，系统可以撤销其中一个，让另一个继续。被撤销事务的应用可以决定是否重试。

事务的常见语义概括为 ACID，接下来逐项解释。

<span class="lecture-point" id="t0600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=600" title="从 10:00 打开原片（新标签页，原站可能有声音）">10:00</a>–12:00 ACID：讲师当场修正 A 与 I

讲师起初把 A 解释成“另一个事务看不到部分修改”，随即纠正：这里 **Atomic** 主要指面对崩溃时的全有或全无。执行一半失败，不能只保留部分写入。

**Consistent** 指应用定义的约束，例如数据库的引用完整性。今天不展开这部分，它不是副本一致性的同义词。

**Isolated** 才是刚才关于并发可见性的意思：事务不应观察到另一个事务不完整的中间结果。

**Durable** 指事务提交后，效果能够在系统崩溃恢复后保留下来。稳定存储是课堂解释这一点的基础。

## 怎样证明并发执行像某个串行顺序？

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–16:00 可串行化：寻找一个等价串行顺序

<section class="lecture-slide rag-ppt" id="s0735" aria-labelledby="s0735-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0735-original" title="课堂板书 12:15 · 右上角补齐的 ACID"><img src="assets/screen/mit-6824-13-t0735.webp" width="1703" height="956" alt="课堂板书 12:15：原事务代码旁加上 ACID、四项缩写的展开与 Abort。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=735" title="从 12:15 打开原片（新标签页，原站可能有声音）" aria-label="从 12:15 打开原片（新标签页，原站可能有声音）"><time>12:15</time></a></div></header>
<div>
<h4 id="s0735-title">右上角补齐的 ACID</h4>
<p>同一页右下添了 Abort，上方列出 ACID 四项。第一项的末尾在原片里被会议角标挡住；对照第三项 Isolated 来分辨刚才更正的「失败后不留半笔」和「并发中看不见半笔」。</p>
</div>
</div>
</div>
</section>

本讲主要讨论 A 与 I，先从隔离开始。数据库领域常用的强隔离标准叫**可串行化**：许多事务可以并发执行，但它们产生的结果必须与某个一次只执行一个事务的顺序相同。

令 `x=y=10`。T1 转一美元，T2 打印两个余额：

| 串行顺序 | T2 的输出 | 两个事务结束后的余额 |
| --- | --- | --- |
| T1 然后 T2 | `9,11` | `9,11` |
| T2 然后 T1 | `10,10` | `9,11` |

讲师先口误说出 `9,10`，随后改为 `9,11`。两种串行次序都合法，系统不必固定选择其中一种。

<section class="lecture-slide rag-ppt" id="s0915" aria-labelledby="s0915-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0915-original" title="课堂板书 15:15 · 引号内才是审计输出"><img src="assets/screen/mit-6824-13-t0915.webp" width="1703" height="956" alt="课堂板书 15:15：可串行化页列出两个顺序以及各自的最终余额和输出。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=915" title="从 15:15 打开原片（新标签页，原站可能有声音）" aria-label="从 15:15 打开原片（新标签页，原站可能有声音）"><time>15:15</time></a></div></header>
<div>
<h4 id="s0915-title">引号内才是审计输出</h4>
<p>在 x=10、y=10 下面，两行最后的余额都是 9、11。右边带引号的第一行是 9、11，第二行是 10、10。只检查不带引号的一列就漏掉了一半条件。</p>
</div>
</div>
</div>
</section>

它让人想到线性一致性，但二者有一项重要区别：线性一致性要求尊重真实时间中已经确定的先后关系；通常所说的可串行化本身没有这个额外要求。对于整个事务，加入这种真实时间约束通常称为严格可串行化。

编程上的收益是，程序员可以按“事务一个接一个执行”的方式推理，不必枚举所有内部交错。

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=960" title="从 16:00 打开原片（新标签页，原站可能有声音）">16:00</a>–20:00 两种不能接受的交错

第一种情形：T2 先读 `x=10`，随后 T1 完成整个转账，T2 再读到 `y=11`。T2 输出 `10,11`。

<section class="lecture-slide rag-ppt" id="s1065" aria-labelledby="s1065-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1065-original" title="课堂板书 17:45 · 把完整转账塞进两次读之间"><img src="assets/screen/mit-6824-13-t1065.webp" width="1703" height="956" alt="课堂板书 17:45：Problem cases 第一例，T2 的两个 get 分居 T1 转账上下。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1065" title="从 17:45 打开原片（新标签页，原站可能有声音）" aria-label="从 17:45 打开原片（新标签页，原站可能有声音）"><time>17:45</time></a></div></header>
<div>
<h4 id="s1065-title">把完整转账塞进两次读之间</h4>
<p>右列上面读 x，下面读 y；左列的 transfer 正好落在两者中间。拿手指沿右列向下走一次，就会把旧 x 和新 y 抄在同一张纸上。</p>
</div>
</div>
</div>
</section>

**问：这可串行化吗？** 同学回答不可以。讲师指出，这不是刚才两个串行顺序中任何一个的结果，所以事务系统必须禁止这种执行。

第二种情形：T1 先把 `x` 改为 9；T2 完成两次读取；然后 T1 才把 `y` 改为 11。此时 T2 输出 `9,10`。

**问：这次应该允许吗？** 同学再次指出必须禁止。虽然每个单独读写都可能正确，两次读拼在一起仍观察到了半笔转账。

<section class="lecture-slide rag-ppt" id="s1178" aria-labelledby="s1178-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1178-original" title="课堂板书 19:38 · 左右各错一次，方向正好相反"><img src="assets/screen/mit-6824-13-t1178.webp" width="1703" height="956" alt="课堂板书 19:38：左侧结果被叉掉，右侧 put(x) 和 put(y) 之间插进两个 get。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1178" title="从 19:38 打开原片（新标签页，原站可能有声音）" aria-label="从 19:38 打开原片（新标签页，原站可能有声音）"><time>19:38</time></a></div></header>
<div>
<h4 id="s1178-title">左右各错一次，方向正好相反</h4>
<p>左半底下的叉否掉「库中 9、11，打印 10、11」。右半换成两个 put 夹住两次 get，板上只留了问号；按笔画顺序算，这次打印的是 9、10。</p>
</div>
</div>
</div>
</section>

因此，可串行化不是让所有程序随便交错，而是限制可出现的执行历史，从而给应用一个简单模型。

<span class="lecture-point" id="t1200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1200" title="从 20:00 打开原片（新标签页，原站可能有声音）">20:00</a>–24:00 悲观与乐观并发控制

限制执行历史的机制叫**并发控制**。悲观方法先取得必要的锁，确认可以安全使用数据后才做操作，并在适当时机释放锁。

乐观方法先执行，接近提交时再检查此前的读写能否属于一个合法串行历史。如果不能，就撤销，通常随后重试。讲师用“先征求许可”和“先做、冲突后再道歉”作类比。

FaRM 将展示乐观并发控制，本讲先研究悲观方法。两类方法各有大量变种；数据库也常提供多个隔离等级，通过较弱保证换取更多并发。这里继续使用可串行化这一目标。

<section class="lecture-slide rag-ppt" id="s1395" aria-labelledby="s1395-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1395-original" title="课堂板书 23:15 · 冲突的成本放在哪里"><img src="assets/screen/mit-6824-13-t1395.webp" width="1703" height="956" alt="课堂板书 23:15：两类并发控制并列，悲观侧写锁，乐观侧写发现冲突后撤销。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1395" title="从 23:15 打开原片（新标签页，原站可能有声音）" aria-label="从 23:15 打开原片（新标签页，原站可能有声音）"><time>23:15</time></a></div></header>
<div>
<h4 id="s1395-title">冲突的成本放在哪里</h4>
<p>箭头指向本讲选择的 pessimistic，旁边标 locks；下面把 FaRM 接到 optimistic，再指向不能串行化就 abort。这里的 no locks 是课堂速记，不能读作验证阶段绝不会拿锁。</p>
</div>
</div>
</div>
</section>

> **校注：** “乐观方法没有锁”是课堂概括，不能据此认定 OCC 实现从头到尾都不使用锁。官方 FAQ 明确提到，验证阶段常短暂持锁。

## 两阶段锁：防止交错，处理死锁

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00 本讲使用的 2PL 规则

给每条记录一把锁，本例就是 `x`、`y` 各一把。规则有两条：

1. 事务使用记录之前先取得其锁。
2. 已取得的锁保留到事务提交或撤销结束。

加锁、解锁由事务系统自动完成。T1 如果先锁住 `x`，稍后来读 `x` 的 T2 就必须等待，直到 T1 完成。

与教材的 simple locking 相比，区别在于何时取得锁：simple locking 在任何读写之前先获得全部所需锁；2PL 可以随执行逐步取得，不要求开始时就锁住所有可能访问的对象。

<section class="lecture-slide rag-ppt" id="s1575" aria-labelledby="s1575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1575-original" title="课堂板书 26:15 · 为什么右列只写了 wait"><img src="assets/screen/mit-6824-13-t1575.webp" width="1703" height="956" alt="课堂板书 26:15：每记录一把锁的两条规则，下方 T2 在 Lx 处等待。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1575" title="从 26:15 打开原片（新标签页，原站可能有声音）" aria-label="从 26:15 打开原片（新标签页，原站可能有声音）"><time>26:15</time></a></div></header>
<div>
<h4 id="s1575-title">为什么右列只写了 wait</h4>
<p>第一条规定先取得锁，第二条要求保留到 commit。左下 T1 的 Lx 还没有解除，右下 T2 申请同一把锁，因而只能停在这里。</p>
</div>
</div>
</div>
</section>

> **术语校注：** 本讲使用全部排他锁、全部持有到结束的 **strong strict 2PL**。字幕多次把 simple locking 口头称为 strict locking；这不是应当沿用的通用术语区分。一般 2PL 的“增长阶段／缩减阶段”定义及教材的读锁例外见课程资料 §4。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00 为什么不能“用完一个就释放一个”

假设 T1 改完 `x` 就释放 `x` 的锁，因为以后不再访问它。此时尚未修改 `y`，T2 就可能取得两把锁，完成两次读取并打印，然后才轮到 T1 更新 `y`。

**问：这次是否可串行化？** 同学说，这就是之前的反例。讲师确认：T2 再次插进两个写之间，读到了中间状态。

锁集合有交集的事务必须得到协调，不能让彼此随意穿插。更糟的是，如果别人已经读走 T1 的新值，T1 后来却撤销，这个读者就使用了一个最终不存在的修改。把锁保留到事务结束，可以避免这样的可见性问题。

<section class="lecture-slide rag-ppt" id="s1755" aria-labelledby="s1755-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1755-original" title="课堂板书 29:15 · 圈出的释放动作提前了"><img src="assets/screen/mit-6824-13-t1755.webp" width="1703" height="956" alt="课堂板书 29:15：Until commit 页左列圈出 Rx，右列读取两键并打印。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1755" title="从 29:15 打开原片（新标签页，原站可能有声音）" aria-label="从 29:15 打开原片（新标签页，原站可能有声音）"><time>29:15</time></a></div></header>
<div>
<h4 id="s1755-title">圈出的释放动作提前了</h4>
<p>T1 刚写完 x 就在圈出的 Rx 处释放。看它下面尚未执行的 put(y)：右列来得及把两次读和打印都做完，错误不是少拿了一把锁，而是放得太早。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00 逐步取锁会产生死锁

把 T2 改成先读 `y`、再读 `x`，记为 T2′。T1 仍先写 `x`、再写 `y`。

T1 先拿到 `x` 的锁；T2′ 同时拿到 `y` 的锁。T1 接下来等待 `y`，T2′ 接下来等待 `x`，两者互相等待。

<section class="lecture-slide rag-ppt" id="s1972" aria-labelledby="s1972-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1972-original" title="课堂板书 32:52 · 双方都在申请第二把锁"><img src="assets/screen/mit-6824-13-t1972.webp" width="1703" height="956" alt="课堂板书 32:52：Deadlock 页两列按相反顺序取得 x、y 的锁。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1972" title="从 32:52 打开原片（新标签页，原站可能有声音）" aria-label="从 32:52 打开原片（新标签页，原站可能有声音）"><time>32:52</time></a></div></header>
<div>
<h4 id="s1972-title">双方都在申请第二把锁</h4>
<p>左列先 Lx，右列先 Ly。把标着问号的 Ly 和通向 wait 的 Lx 连起来：每一方迈下一步，都需要另一方先退一步。</p>
</div>
</div>
</div>
</section>

事务抽象的好处是已经有 abort。系统检测到死锁后，可以撤销其中一个事务，恢复它的影响并释放锁；另一个事务就有机会继续。被撤销事务的应用可以稍后重试。

讲师说，悲观锁定也带有一点“遇到问题再恢复”的味道：不是保证永远没有死锁，而是有处理死锁的机制。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00 问答：怎样检测死锁，撤销后怎样继续

**问：怎么发现死锁？**

讲师介绍两类办法。简单办法是超时：事务很久没有进展，就撤销其中一个。更系统的方法是构造等待图，节点是事务，边 `T1→T2′` 表示 T1 正在等 T2′ 持有的锁。如果又出现 `T2′→T1`，就形成环。

系统可以随着加锁等待动态维护这张图，检测到环后选择一个事务撤销。

**问：撤销以后发生什么？**

例如撤销 T2′，系统先保证它的效果不再存在，再释放它对 `y` 的锁。T1 随后拿到锁，继续执行并提交；T2′ 的客户端收到撤销结果，自行决定是否重新运行。

<section class="lecture-slide rag-ppt" id="s2145" aria-labelledby="s2145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2145-original" title="课堂板书 35:45 · 把等待关系压缩成一张图"><img src="assets/screen/mit-6824-13-t2145.webp" width="1703" height="956" alt="课堂板书 35:45：下方 wait-for graph 形成环，T2 被绿色叉划掉。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=2145" title="从 35:45 打开原片（新标签页，原站可能有声音）" aria-label="从 35:45 打开原片（新标签页，原站可能有声音）"><time>35:45</time></a></div></header>
<div>
<h4 id="s2145-title">把等待关系压缩成一张图</h4>
<p>底部红色两条边首尾相接，标作 cycle；绿色叉落在 T2 上。这是一个可选的牺牲者，不是规定每逢等待都要撤销读事务。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–37:38 分组题：什么时候逐步取锁更有并发性

讲师回到课前问题：找出一个 simple locking 不允许、而 2PL 可以利用的并发机会。simple locking 需要事先声明所需锁集合，程序员未必容易做到；逐步取锁能避免一开始就占住整个集合。

讲师安排大约五分钟的 breakout room，让同学构造具体例子，随后说稍后见。

> **校注：** 讲师还把预先取得全部锁与避免后期死锁联系起来。仅仅“在读写前取齐所有锁”不足以证明无死锁；若取锁过程本身仍是无序地边持有边等待，也会形成环。原子地取得整组锁或统一取锁顺序是额外条件。

<span class="lecture-point" id="t2258" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=2258" title="从 37:38 打开原片（新标签页，原站可能有声音）">37:38</a>–44:07 分组期间的字幕缺口

最后一条分组前字幕结束于 **37:37.839**，下一条从 **44:07.119** 开始，间隔约 6 分 29 秒。现有字幕没有组内讨论内容。原片抽帧可见先留在死锁图，接着切到黑底会议姓名画面，返场后先是参会者镜头，稍后才恢复板书共享。这些画面没有提供组内讨论的文字依据，未回听音轨，也不能据此断言静音。

<span class="lecture-point" id="t2647" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=2647" title="从 44:07 打开原片（新标签页，原站可能有声音）">44:07</a>–47:00 返回主会场：锁点、读锁与条件分支

返回后，同学提醒讲师处于静音状态；讲师确认大家能听见后继续。

**问：lock point 总是 commit point 吗？能否在提交之前开始释放锁？**

讲师说，当前只用排他锁的例子中，这些点联系紧密；采用读写锁时，在一些限制下可以较早释放只读锁。

> **校注：** lock point 严格说是取得最后一把锁的时刻，commit point 是决定提交的时刻；即便 strong strict 2PL 也不要求二者是同一瞬间。课堂关于“相似”的回答不能当成相等定义。

接着收集分组题答案。一位同学提出，审计读完一个账户即可释放它的锁；讲师将其联系到读锁讨论，但没有完整展开满足可串行化的条件。另一位同学给出条件分支例子：只有某个很少成立的条件为真时，才会读取某条数据。逐步取锁只在实际走入该分支时取得锁，simple locking 则可能一开始就得锁住它。讲师认可这个例子。

> **校注：** 第一个回答不能直接用于本讲全部锁持有到结束的版本。随读随放并继续取得新锁，正是前面反例中的危险做法。

## 两阶段提交：说了 YES 以后还能撤回吗？

<span class="lecture-point" id="t2820" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=2820" title="从 47:00 打开原片（新标签页，原站可能有声音）">47:00</a>–50:00 2PC 的场景：协调者与参与者

同学提醒屏幕仍未共享，讲师恢复共享后开始讲两阶段提交。它有很多变种，今天选择最常见的基本版本。

客户端提交转账，由 **transaction coordinator（TC，事务协调者）**负责驱动。服务器 A 保存 `x`，服务器 B 保存 `y`。协调者先让双方暂时执行事务的操作：A 锁住 `x`，记录对 `x` 的拟议修改；B 锁住 `y`，记录对 `y` 的拟议修改。

这些写还没有作为已提交修改对外可见。讲师用日志说明：先把以后要安装的修改记下来，等事务能够提交时，再把记录中的值安装到数据库。这里借用了前面 Frangipani 的预写日志直觉。

<span class="lecture-point" id="t3000" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3000" title="从 50:00 打开原片（新标签页，原站可能有声音）">50:00</a>–53:00 无故障时的准备与提交

<section class="lecture-slide rag-ppt" id="s3015" aria-labelledby="s3015-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3015-original" title="课堂板书 50:15 · 两次 put 还没产生共同结果"><img src="assets/screen/mit-6824-13-t3015.webp" width="1703" height="956" alt="课堂板书 50:15：跨站两阶段提交的业务阶段，A、B 各记一份拟议写。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3015" title="从 50:15 打开原片（新标签页，原站可能有声音）" aria-label="从 50:15 打开原片（新标签页，原站可能有声音）"><time>50:15</time></a></div></header>
<div>
<h4 id="s3015-title">两次 put 还没产生共同结果</h4>
<p>这时先认三条竖线：Coordinator、A(x)、B(y)。两端写入各自的 log，锁和拟议更新已经出现，图的下半截还没有任何 commit。</p>
</div>
</div>
</div>
</section>

事务的业务操作执行完以后，协调者向 A、B 发出 `PREPARE`。每个事务有自己的唯一 TID，所有相关消息都带这个编号，以免多个并发事务混淆。

A、B 检查自己能否完成本事务：所需锁和修改都准备好了，就回复 YES，进入 prepared 状态。协调者只有在两者都答应后，才决定 commit，并向两者发送带 TID 的 `COMMIT`。

<section class="lecture-slide rag-ppt" id="s3099" aria-labelledby="s3099-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3099-original" title="课堂板书 51:39 · 两条 Y 是投票，不是两次提交"><img src="assets/screen/mit-6824-13-t3099.webp" width="1703" height="956" alt="课堂板书 51:39：协调者发两个 prepare，两个参与者分别返回 Y。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3099" title="从 51:39 打开原片（新标签页，原站可能有声音）" aria-label="从 51:39 打开原片（新标签页，原站可能有声音）"><time>51:39</time></a></div></header>
<div>
<h4 id="s3099-title">两条 Y 是投票，不是两次提交</h4>
<p>上面的业务写之后，prepare 分别指向 A、B。沿两条向左的 Y 回到协调者一列；这里集齐的是作决定的条件，还没有通知安装结果。</p>
</div>
</div>
</div>
</section>

参与者收到决定后，安装暂存的修改、释放本事务的锁，再回复完成确认。协调者收到全部确认，便不再需要为这些参与者保留待通知状态。

<section class="lecture-slide rag-ppt" id="s3165" aria-labelledby="s3165-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3165-original" title="课堂板书 52:45 · 从 commit 箭头读到最底下的 OK"><img src="assets/screen/mit-6824-13-t3165.webp" width="1703" height="956" alt="课堂板书 52:45：提交消息旁标有事务标识，A、B 安装更新并发回确认。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3165" title="从 52:45 打开原片（新标签页，原站可能有声音）" aria-label="从 52:45 打开原片（新标签页，原站可能有声音）"><time>52:45</time></a></div></header>
<div>
<h4 id="s3165-title">从 commit 箭头读到最底下的 OK</h4>
<p>协调者把同一事务号带回两站。安装、释放发生在参与者一侧，OK 则返回协调者。箭头长短不同，没有要求两台机器同一物理时刻行动。</p>
</div>
</div>
</div>
</section>

讲师此处说参与者还要把状态保留一段时间，直到后续交互；并未在本片给出完整的去重状态回收算法。重复消息与安全遗忘的细节，不能只靠“下一事务来了”概括。

<span class="lecture-point" id="t3180" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3180" title="从 53:00 打开原片（新标签页，原站可能有声音）">53:00</a>–55:00 有一个参与者说 NO，就不能提交

协调者为什么能够提交？因为每个参与者都同意完成自己那部分工作。

B 也可能答 NO：例如事务无法取得所需资源、日志空间不足、业务条件不成立，或在准备之前就遭遇了需要撤销的问题。若 A 说 YES 而 B 说 NO，协调者必须选择 abort，并通知双方放弃本事务。

<section class="lecture-slide rag-ppt" id="s3285" aria-labelledby="s3285-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3285-original" title="课堂板书 54:45 · 在原成功图上叠一条拒绝分支"><img src="assets/screen/mit-6824-13-t3285.webp" width="1703" height="956" alt="课堂板书 54:45：两阶段提交时序叠加绿色 N 与 Abort，底部保留双方同意的条件。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3285" title="从 54:45 打开原片（新标签页，原站可能有声音）" aria-label="从 54:45 打开原片（新标签页，原站可能有声音）"><time>54:45</time></a></div></header>
<div>
<h4 id="s3285-title">在原成功图上叠一条拒绝分支</h4>
<p>看 B 回票旁新添的绿色 N，再找左下角绿色 Abort。底下蓝色 commit 箭头仍是上一种走法；不能把同一张底图误读成 B 答 NO 后还提交。</p>
</div>
</div>
</div>
</section>

所以关键不是多数同意，而是涉及本事务的参与者**全部同意**。接下来逐个加入故障，检查这个结论怎样保持。

<span class="lecture-point" id="t3300" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3300" title="从 55:00 打开原片（新标签页，原站可能有声音）">55:00</a>–57:00 问答：说 YES 后还能改变主意吗

**问：B 回复 YES 以后，发现自己必须撤销怎么办？**

答：不能再单方面撤销。YES 不是“目前看起来没问题”，而是承诺自己已经具备完成事务的条件。它还没有立即提交，必须等协调者的最终决定，但不能自行退出。

**追问：那会不会所有人都 prepared，却陷入死锁，无法撤销？**

讲师回答，事务应在准备之前取得完成业务操作所需的锁。拿不到锁、存在锁等待的问题，要在承诺前发现；不能承诺完以后再去等待一把完成本事务所必需的新锁。

讲师复制刚才的协议图，开始分析 prepared 之后崩溃的情况。

## 参与者重启，协调者失联，谁还记得决定？

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00 参与者恢复时，必须恢复自己的承诺

B 刚回复 YES 就崩溃。讲师问怎么办，同学先提出撤销整个事务；讲师指出已经太晚，因为 B 已承诺，别处可能已经提交。

另一位同学提到日志。关键是 B 必须在崩溃后记住：自己为哪个 TID 进入了 prepared，准备安装什么修改，以及必须继续保护哪些记录。

B 重启时先恢复这些状态与 `y` 的锁，再处理其他会冲突的工作。此后如果协调者重发 COMMIT，B 就能安装原先承诺的更新并结束事务。因此，**持久化 prepared 状态与修改必须先于 YES**。

<section class="lecture-slide rag-ppt" id="s3495" aria-labelledby="s3495-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3495-original" title="课堂板书 58:15 · B 的红叉落在承诺之后"><img src="assets/screen/mit-6824-13-t3495.webp" width="1703" height="956" alt="课堂板书 58:15：B 线上的红色准备记录与故障叉位于投票后、安装前。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3495" title="从 58:15 打开原片（新标签页，原站可能有声音）" aria-label="从 58:15 打开原片（新标签页，原站可能有声音）"><time>58:15</time></a></div></header>
<div>
<h4 id="s3495-title">B 的红叉落在承诺之后</h4>
<p>右列写下红色 Prepared 和事务标识，下面的叉切断了正常路径。重启到这个位置时，除了记住曾答 YES，还得找回上方 log(y) 的内容和对 y 的保护。</p>
</div>
</div>
</div>
</section>

这也说明 2PC 的成本：不仅有多轮网络消息，还有稳定存储写入。讲师用一次落盘约 1 ms、串行处理约每秒一千次作量级说明。

> **校注：** 这不是所有 2PC 系统的吞吐上限；并发、流水线、批量落盘会改变系统吞吐。它表达的是简单串行路径中持久化等待的成本。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–62:00 协调者恢复时，必须重复同一个决定

现在换成协调者崩溃：它可能已经把 COMMIT 发给 A，却还没发给 B。

**问：协调者要持久保存什么？** 同学回答，需要保存已经承诺但尚未完成通知的命令。讲师把它落实为：**发送任何 COMMIT 之前，先持久记录该 TID 的提交决定**。

<section class="lecture-slide rag-ppt" id="s3670" aria-labelledby="s3670-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3670-original" title="课堂板书 61:10 · 同一张时序，这回故障移到了左列"><img src="assets/screen/mit-6824-13-t3670.webp" width="1703" height="956" alt="课堂板书 61:10：协调者列出现红叉及提交记录，右侧仍是两个参与者。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3670" title="从 61:10 打开原片（新标签页，原站可能有声音）" aria-label="从 61:10 打开原片（新标签页，原站可能有声音）"><time>61:10</time></a></div></header>
<div>
<h4 id="s3670-title">同一张时序，这回故障移到了左列</h4>
<p>红叉现在在协调者上，旁边添了红色 commit 和事务标识。顺着两条向右的通知看：若已通知一站才坏，恢复的依据只能是此前保存的共同决定。</p>
</div>
</div>
</div>
</section>

恢复后，协调者根据这条记录继续告诉 A、B 同一个结果。B 不能因为自己还没收到就撤销，因为 A 可能已经提交。A、B 在 prepared 状态下必须等待决定，不能自行猜测。

<span class="lecture-point" id="t3720" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3720" title="从 62:00 打开原片（新标签页，原站可能有声音）">62:00</a>–64:00 准备消息丢失与协调者超时

同学问，如果 PREPARE 没有得到 YES，协调者是不是可以直接撤销？讲师接着分析这个情况。

某条 PREPARE 没到达，或响应在回程丢了，协调者都收不到相应的 YES。只要协调者尚未决定提交，就可以超时后选择 abort，通知参与者释放资源。这里不必无限等待所有人恢复，才作出撤销决定。

<section class="lecture-slide rag-ppt" id="s3798" aria-labelledby="s3798-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3798-original" title="课堂板书 63:18 · 沿红线辨认「少一票」"><img src="assets/screen/mit-6824-13-t3798.webp" width="1703" height="956" alt="课堂板书 63:18：A 的回程 Y 上有红色波浪线，左侧标出中止分支。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3798" title="从 63:18 打开原片（新标签页，原站可能有声音）" aria-label="从 63:18 打开原片（新标签页，原站可能有声音）"><time>63:18</time></a></div></header>
<div>
<h4 id="s3798-title">沿红线辨认「少一票」</h4>
<p>红色波浪线压在从 A 回来的斜箭头上，曲线连向左侧 Abort。图示是回票没有抵达；提问还包括准备请求本身丢失。两者对尚未作决定的 TC 都表现为未收齐 YES。</p>
</div>
</div>
</div>
</section>

讲师还描述一种“没有提交记录就答已撤销”的恢复方式：参与者稍后询问时，协调者根据保存的状态给出结果。

**问：撤销消息也丢了，B 又崩溃重启怎么办？**

答：参与者通常知道协调者是谁；恢复到 prepared 后，可以主动询问协调者本事务的最终结果。

> **校注：** “无记录表示 abort”依赖该协议的记录创建、持久化与回收约定。不能和“提交后可以删记录”随意拼起来，进而把未知 TID 一律判为撤销。教材的 presumed commit 又采用相反的缺省含义，见课程资料 §5.5。

<span class="lecture-point" id="t3840" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3840" title="从 64:00 打开原片（新标签页，原站可能有声音）">64:00</a>–66:00 问答：锁究竟放在哪里

**问：B 从把 `y` 写入日志到真正安装 `y`，一直持有锁，对吗？这些锁是分布式锁吗？如果 `y` 只在 B 上，为什么需要跨机器的锁服务？**

讲师确认，本例按数据分片。A 管理它所保存记录的锁，B 管理它所保存记录的锁；每个账户当前只属于一个参与者。不要求另外设置一台全局锁服务器。

学生进一步提到一个记录有多个副本的情况。讲师说稍后会回到复制，当前先保持每条记录只有一个所属服务器的模型。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–68:00 Prepared 之后的等待，就是阻塞问题

再看协调者在提交附近崩溃的情形。B 已经答 YES，却不知道 A 是否收到 COMMIT。它不能撤销，也不能仅凭自己的 YES 就提交。

**问：还能做什么？** 同学回答等待。讲师确认，这正是基本 2PC 的不理想之处。

等待期间 B 还持有 `y` 的锁，因此其他涉及 `y` 的事务也无法继续。协调者长期不恢复，就可能把影响扩散到越来越多的事务。

<section class="lecture-slide rag-ppt" id="s4065" aria-labelledby="s4065-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4065-original" title="课堂板书 67:45 · B 等消息，其他事务等 B 的锁"><img src="assets/screen/mit-6824-13-t4065.webp" width="1703" height="956" alt="课堂板书 67:45：协调者发生故障，B 一侧用红色区间标出等待。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4065" title="从 67:45 打开原片（新标签页，原站可能有声音）" aria-label="从 67:45 打开原片（新标签页，原站可能有声音）"><time>67:45</time></a></div></header>
<div>
<h4 id="s4065-title">B 等消息，其他事务等 B 的锁</h4>
<p>左列红叉表示协调者故障。沿 B 的竖线看红色 wait 括号，上端已投票，下端原本应该安装并释放 y；整段空档都不能把 y 交给冲突者。</p>
</div>
</div>
</div>
</section>

讲师问，能否利用之前学过的技术，减少这种情形？

## 复制和原子提交能不能互相替代？

<span class="lecture-point" id="t4080" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4080" title="从 68:00 打开原片（新标签页，原站可能有声音）">68:00</a>–70:00 用复制提高每个角色的可用性

同学提出让协调者容错，再进一步提出使用 Raft。可以把协调者实现为复制状态机：不是依靠单机记住决定，而是由一个副本组共同保存状态。一台机器失败，其他副本仍可能继续服务。

同样可以复制每个参与者。因此系统中会有多个独立 Raft 组：一个提供协调者服务，其他组分别提供分片服务，组间再运行提交协议。

<section class="lecture-slide rag-ppt" id="s4185" aria-labelledby="s4185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4185-original" title="课堂板书 69:45 · 先把 C 做成可接替的角色"><img src="assets/screen/mit-6824-13-t4185.webp" width="1703" height="956" alt="课堂板书 69:45：Discussion 第一项是用 Raft 提高协调者可用性。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4185" title="从 69:45 打开原片（新标签页，原站可能有声音）" aria-label="从 69:45 打开原片（新标签页，原站可能有声音）"><time>69:45</time></a></div></header>
<div>
<h4 id="s4185-title">先把 C 做成可接替的角色</h4>
<p>板上这句 Use Raft to make C available 只处理协调者的可用性。回想刚才的等待括号：新主能找回决定，才有机会缩短那段等待。</p>
</div>
</div>
</div>
</section>

讲师把这个结构联系到当年可选的 Lab 4：分片管理器和分片服务器都使用 Raft，迁移中需要多方协调。

> **版本校注：** 这里是 **2021 Lab 4** 的课堂描述。本路线实验固定 **2026 Lab 5**，不能据此要求实现通用 2PC。**2PC 不是 2026 Lab 5 A–C 的要求**；新版控制器默认使用 Lab 2 KV 保存配置，也不能套用“控制器本身已是 Raft 组”的假设。

<span class="lecture-point" id="t4200" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4200" title="从 70:00 打开原片（新标签页，原站可能有声音）">70:00</a>–74:00 2PC 与 Raft 到底差在哪里

两者表面上都有一个主导角色和若干其他服务器。讲师让大家说出差别。

一位同学指出，Raft 的 leader 可以更换，而单机协调者是故障点。另一位指出，Raft 使用多数；2PC 要收到每一个参与者的响应。讲师认为这些都是协议层面的差别，再追问概念上是否在解决同一问题。

同学给出关键回答：Raft 复制同样的东西，2PC 则在数据分散到不同机器后协调不同工作。

讲师强调：Raft 副本执行同一个状态机，主要用来提高可用性；2PC 让不同参与者对不同数据执行各自部分，并保证共同提交或共同撤销。A 改 `x`，B 改 `y`，不能用“多数服务器改完了”替代缺失的那个业务部分。

<section class="lecture-slide rag-ppt" id="s4416" aria-labelledby="s4416-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4416-original" title="课堂板书 73:36 · 同样的工作，还是不同的数据"><img src="assets/screen/mit-6824-13-t4416.webp" width="1703" height="956" alt="课堂板书 73:36：Raft 与 2PC 的比较，分别标注相同状态机与不同数据上的原子操作。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4416" title="从 73:36 打开原片（新标签页，原站可能有声音）" aria-label="从 73:36 打开原片（新标签页，原站可能有声音）"><time>73:36</time></a></div></header>
<div>
<h4 id="s4416-title">同样的工作，还是不同的数据</h4>
<p>问号下面分出两条说明：一条写同一状态机 RSM 和 high availability，另一条写 different data 和跨服务器的原子操作。这就是为什么组内多数票不能替代另一个账户。</p>
</div>
</div>
</div>
</section>

二者可以组合，但并不互相替代。正式讲授到这里结束；后面 Google 的 Spanner 与 Microsoft Research 的 FaRM 都会把这些机制放进更复杂的事务系统，其中后者采用乐观并发控制。

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4440" title="从 74:00 打开原片（新标签页，原站可能有声音）">74:00</a>–76:00 课后问答：2PL 是单机的，2PC 是分布式的吗

**问：2PL 也在实现原子操作，只不过在一台服务器上，而 2PC 跨服务器？**

讲师解释，2PL 适用于多核单机事务系统，也能用于分布式事务。它处理的是记录访问的并发控制，是否分布式不是它的定义。

**追问：2PL 能成为 2PC 的一部分吗？**

讲师先说不太确定问题所指，随后结合本例说明：事务初始执行时，先锁 `x`、再锁 `y`，确实遵循 2PL；也可以采用预先取得全部锁的方式。2PC 关注的是在业务工作已暂时做好以后，各方如何同意共同完成。两个机制在同一系统里配合，但各自承担不同职责。

<span class="lecture-point" id="t4560" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4560" title="从 76:00 打开原片（新标签页，原站可能有声音）">76:00</a>–78:00 课后问答：只能用于分片数据库吗

**问：2PC 只适用于分片数据吗？**

讲师用跨组织预订说明更一般的动机：用户希望一次旅行中的交通和旅馆都订成功，否则都不订。不同网站负责不同部分，原则上可以用共同提交协议协调。

但这也是基本 2PC 名声不佳的原因之一。旅行网站会依赖旅馆网站的恢复，参与者又属于不同组织，彼此不愿意因对方故障而长期持有资源、无法前进。

在同一组织控制的数据中心、同一分片数据库内部，管理与故障恢复条件不同，因此这种用法仍很常见。讲师是在解释适用场景和依赖代价，并未给出跨组织交易的完整替代方案。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=B6btpukqHpM&amp;t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:29 课后问答：恢复后直接相信 COMMIT 不行吗

学生请讲师返回[B 答 prepared 后崩溃的图](#/c/mit-6.824-2021/lec/lec13?v=draft&section=s3495)。这次把重启后收到的 COMMIT 和到达之前的空档分开问。

**问：为什么 B 必须持久记录自己 prepared？重启后如果收到协调者的 COMMIT，直接推断自己之前准备好，不就可以了吗？**

讲师回答，需要记住此前做了什么，不能把恢复前不同状态混在一起；并提到存在 presumed commit 之类的变种，消息与缺省处理方式可以不同，但本讲没有展开那些协议。

**追问：如果 B 原先撤销了，它本来就不会收到 COMMIT；为什么这还能解释必须持久化？**

讲师回到恢复问题：B 重启时必须知道之前同意提交还是决定撤销，才能决定恢复动作。学生进一步指出，如果撤销响应没送到协调者，恢复后也需要重新给出相同响应。讲师确认，协调者追问某个 TID 时，参与者应该一致地回答此前的决定。

> **技术校注：** 这段问答没有形成一份完整的恢复状态表，尤其不能推导为“所有 2PC 变种都必须单独持久化每个 abort”。更直接的不变量是：**prepared 参与者在最终消息到达之前，就要恢复未决状态、拟议更新和冲突保护**。仅仅等待以后某条 COMMIT，不能防止重启后先把记录交给别的事务使用，也不能恢复已丢失的更新内容。采用“没有 prepared 记录就回答 NO”的设计，还需要明确未知 TID、迟到消息和记录回收规则。

讲师向同学道谢，约定下周再见。最后一个极短字幕延伸至 81:30.560；本页标题以元数据整数片长 81:29 收尾，原始字幕时间未被改写。

## 引用与来源

- Frans Kaashoek，MIT 6.824 Spring 2021，Lecture 13: Distributed Transactions。视频身份、频道、上传日、片长与许可标签均独立获取；视频 ID `B6btpukqHpM`。
- 本讲全部 1893 条 `en-orig` 自动字幕已逐条文本阅读，经无损按分钟拼接阅读；整理时删除口头重复并保留实质问答。已对照选取的原片板书，未核音，未独立核实提问者身份。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-2pc.txt)与 [FAQ](http://nil.csail.mit.edu/6.824/2021/papers/chapter9-faq.txt)用于术语核对。讲义里的其他例子没有伪装成录像讲授。
- 所有小间隙只按字幕时间结构登记，不自动视为静音。分组前后文本明确提到 breakout room；组内内容不可从现有字幕恢复。
- 课堂画面：MIT 6.824: Distributed Systems 频道，Spring 2021，Frans Kaashoek，[正片 B6btpukqHpM](https://www.youtube.com/watch?v=B6btpukqHpM)。按原片取样，裁去工具栏等无关边框并遮去会议角标；原录像已遮挡的笔迹不补画。图旁为取样秒数，可直接打开对应原片，不代表首次换页。录像元数据标示 CC Attribution，不推定具体版本或其中引用材料的许可。
