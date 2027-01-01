---
source: MIT 6.824 Spring 2021，Frans Kaashoek，Lecture 7: Fault Tolerance: Raft (2)；视频 ID h3JiQ_lnkE8，英文原语言自动字幕
video: Lecture 7: Fault Tolerance: Raft (2) · 108:46 · 上传日期 2021-03-11 · MIT 6.824: Distributed Systems
license: 本视频独立查询的元数据标注 Creative Commons Attribution license (reuse allowed)，具体 CC 版本未知；本页为中文逐段整理译述，技术校注另列。
status: 全部 2732 条字幕已顺序阅读，整理为 40 个连续时间段，含课后问答；结合官方原片抽帧校订，未核音。00:00–00:06 无字幕，不能推断静音；61:16–69:32 仅有分组会务及零散字幕，无小组讨论内容；末条至 108:47.440，比整数片长多 1.440 秒。图号、选举及 matchIndex 等疑点已校注，原始 ASR 未改动。
---

# L7 中文译稿：Raft（2）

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

以下按课堂顺序译述。小节时间标讲述区间，41 幅课堂原图标实际取帧时刻；板书可能在相邻一段才写完。图旁的读图提示与技术校注均为编者说明。

## 选举能淘汰哪些候选人？

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### 00:00–02:00 今天把 Raft 接到可恢复的服务上

讲师先检查大家是否能听到，向不同时区的同学问好。今天继续讨论 Raft，重点是与实验相关的几件事：日志为什么会分歧，落后的 follower 怎样追赶，哪些状态需要持久化，以及日志快照。最后还要介绍 linearizability，借此更精确地讨论服务怎样使用 Raft、什么结果才算正确。

<section class="lecture-slide rag-ppt" id="s0105" aria-labelledby="s0105-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0105-original" title="课堂板书 01:45 · 上次停在分歧，这次还要走到服务"><img src="assets/screen/mit-6824-07-t0105.webp" width="1701" height="953" alt="课堂板书 01:45：五项议程：分歧、追赶、持久化、快照、线性一致性" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=105" title="从 01:45 打开原片（新标签页，原站可能有声音）" aria-label="从 01:45 打开原片（新标签页，原站可能有声音）"><time>01:45</time></a></div></header>
<div>
<h4 id="s0105-title">上次停在分歧，这次还要走到服务</h4>
<p>More Raft 下的五行从 log divergence、log catchup 写到 persistence、snapshots，最后才是 linearizability。前四项是机制，最后一项用来判断服务对外的结果。</p>
</div>
</div>
</div>
</section>

上一次课结束时，大家围绕一张日志分歧图还有未完成的讨论，这次先接着讲。过程中可以随时提问，不必等到最后。

> **版本校注：** 课堂的 Lab 2B/2C/2D 是 2021 年 Raft 实验；本路线对应 **2026 Lab 3B/3C/3D**。课堂的 Lab 3 是当年的复制 KV 服务，对应本路线后续 2026 Lab 4 的主题，接口并不相同。开头六秒无字幕，本段不补写该区间内容。

<span class="lecture-point" id="t0120" tabindex="-1"></span>

### 02:00–05:00 多数票还不够：候选人的日志也必须合格

leader 的工作是把自己的日志复制给 follower。但经过崩溃、重新选举，再经过更多崩溃，各台机器可能留下很不一样的日志。论文中的图就是把这些情况摆在一起，提醒我们：选新 leader 不能只看它是否获得多数票，还得限制谁有资格拿到这些票。

多数派的作用是避免脑裂。任意两个多数集合至少有一台共同的服务器，因此不能把两次决策看成完全互不相干的事情。不过，这个交点还需要遵守正确的规则、保留正确的信息；“两个多数相交”不是全部答案。

一个看似自然的办法是选日志最长的服务器，因为它好像拥有最多信息。但这不正确。Raft 比较的是最后一条日志的任期；最后任期相同时，再比较日志长度。投票者只支持日志至少与自己一样新的候选者。

<section class="lecture-slide rag-ppt" id="s0255" aria-labelledby="s0255-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0255-original" title="课堂投影与板书 04:15 · 选举规则分成两支"><img src="assets/screen/mit-6824-07-t0255.webp" width="1701" height="953" alt="课堂投影与板书 04:15：Figure 7 与底部两项选举约束" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=255" title="从 04:15 打开原片（新标签页，原站可能有声音）" aria-label="从 04:15 打开原片（新标签页，原站可能有声音）"><time>04:15</time></a></div></header>
<div>
<h4 id="s0255-title">选举规则分成两支</h4>
<p>Figure 7 下方写 majority 和 at-least-up-to-date。多数是候选人要拿到的票数，日志够新则是逐个投票人检查的条件；后者没有要求候选人排全局第一。</p>
</div>
</div>
</div>
</section>

> **图号校注：** 口头及 ASR 开始说 Figure 6，随后改说 Figure 7；这里讨论 a–f 六种分歧日志，实际对应论文 **Figure 7**。完整比较规则见 [L5 课程资料 §3.3](#/c/mit-6.824-2021/lec/lec05?v=materials)。

<span class="lecture-point" id="t0300" tabindex="-1"></span>

### 05:00–07:00 a、c、d 都有可能当选，但情境不同

课前问题是假设图最上面的 leader 不再参与，下面哪些服务器能够成为新 leader。上次已经排除了若干候选者，留下 a、c、d；这三个都存在能够当选的情境。

以 a 为例：如果 c、d 都宕机，a 可以与 b、e、f 组成多数。这个课堂假设把原 leader 和 a–f 看作七台服务器，因而需要四票，包含 a 自己的一票。虽然 f 的日志更长，但它末条目的任期更旧，所以不会因为日志长就阻止 a。

<section class="lecture-slide rag-ppt" id="s0345" aria-labelledby="s0345-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0345-original" title="课堂投影与板书 05:45 · 把顶行排除出这轮竞选"><img src="assets/screen/mit-6824-07-t0345.webp" width="1701" height="953" alt="课堂投影与板书 05:45：顶行打叉，箭头分别选出 a、c、d" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=345" title="从 05:45 打开原片（新标签页，原站可能有声音）" aria-label="从 05:45 打开原片（新标签页，原站可能有声音）"><time>05:45</time></a></div></header>
<div>
<h4 id="s0345-title">把顶行排除出这轮竞选</h4>
<p>上方被划掉的是第 8 任期的主，左侧三支箭头指向 a、c、d。试从 a 行末尾向上找索引 9，再数它能争取的 b、e、f 三张外票。</p>
</div>
</div>
</div>
</section>

接着的问题更细：c、d 一定要离线，a 才有机会吗？如果它们在线、能收到请求、也参加协议，a 是否仍可能当选？这需要看图里没有画出的信息，特别是各节点当前已经见到的任期。

<span class="lecture-point" id="t0420" tabindex="-1"></span>

### 07:00–09:00 日志里的任期，不等于服务器的 currentTerm

讲师先设想 a 发起某一任期的选举，然后考虑 d 的反应。即使 a 能从其他服务器凑够票，d 也可能已经见过更高任期：例如它之前发起过一次未成功的选举，`currentTerm` 已增加，但没有产生新日志项。

此时 d 的拒绝回复会携带更高任期。a 收到以后，不能继续以原来的任期竞选，而必须更新任期并退回 follower。以后计时器再次到期，才可能开始另一轮。因此，只看日志格子，无法确定这一轮消息交换的具体结果。

课堂希望强调的是：a、c、d 都可能在不同的消息与故障安排下当选；不能仅从日志图断言某个在线节点一定会让谁胜出。

<section class="lecture-slide rag-ppt" id="s0525" aria-labelledby="s0525-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0525-original" title="课堂投影与板书 08:45 · 在线不等于有一票否决权"><img src="assets/screen/mit-6824-07-t0525.webp" width="1701" height="953" alt="课堂投影与板书 08:45：右侧列 c 与 d 在线的情形和暂设的 term 7" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=525" title="从 08:45 打开原片（新标签页，原站可能有声音）" aria-label="从 08:45 打开原片（新标签页，原站可能有声音）"><time>08:45</time></a></div></header>
<div>
<h4 id="s0525-title">在线不等于有一票否决权</h4>
<p>右上把 c、d 不可用与仍在线两种情形放在一起。右边另写的 term 7 是课堂试设的竞选任期，不是对 a 那行补写的日志；这正是同学随后质疑的数字。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 本段字幕还出现“c 会接受 a，因为 a 至少一样新”的表述；按 Figure 7 原图，c 与 a 的末日志任期都是 6，但 c 更长，**c 不应给 a 投票**。a 可能依靠 a、b、e、f 的四票当选，并不需要 c、d 的票。拒票中的更高 `currentTerm` 又是另一个独立条件。不能把“接受合法新 leader 的日志”与“愿意投票选它”混为一谈。

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### 09:00–11:00 同学指出：不能在已经选过 leader 的任期再选一次

**问：刚才说 a 可能在任期 7 当选，但 d 已经有任期 7 的条目，不就说明任期 7 已经有 leader、也已经取得过多数票了吗？即使 d 现在不在线，a 也不能再在同一任期当选吧？**

讲师认可这个观察：确实已有一些服务器进入了那个任期，而且图没有把各台机器的当前任期画出来。于是把例子改成 a 在任期 8 竞选；相应地，d 也可能已经进入任期 9，再用更高任期让 a 退下。

这次修正没有改变主要结论：a 在 c、d 不参与的适当情境下可以取得多数，c、d 也各自可能当选。需要修正的是具体选举任期，不能只凭候选人日志的最后一个数字就直接定下来。

> **编者校注：** 这里保留课堂从“7”改成“8”的真实过程。若把论文原图上方标出的 **term 8 leader 已经当选**也纳入完整历史，则下一位不同 leader 的成功选举还必须在更高任期。课堂数字是局部示例，不是从原图能够确定的一轮完整执行。

## 怎样让冲突的日志重新对齐？

<span class="lecture-point" id="t0660" tabindex="-1"></span>

### 11:00–13:00 用三台机器观察日志追赶

既然日志可以分歧，协议就必须把它们修复成一致的历史。课堂用三台机器举例，只画从索引 10 开始的部分；更早的共同前缀暂时省略。

| 服务器 | 索引 10 | 索引 11 | 索引 12 |
|---|---|---|---|
| S1 | 任期 3 | 缺失 | 缺失 |
| S2 | 任期 3 | 任期 3 | 任期 5 |
| S3 | 任期 3 | 任期 3 | 任期 4 |

<section class="lecture-slide rag-ppt" id="s0765" aria-labelledby="s0765-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0765-original" title="课堂板书 12:45 · 这一次任期 5 在中间"><img src="assets/screen/mit-6824-07-t0765.webp" width="1701" height="953" alt="课堂板书 12:45：三台服务器从索引 10 到 13 的初始状态" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=765" title="从 12:45 打开原片（新标签页，原站可能有声音）" aria-label="从 12:45 打开原片（新标签页，原站可能有声音）"><time>12:45</time></a></div></header>
<div>
<h4 id="s0765-title">这一次任期 5 在中间</h4>
<p>S1 只有第 10 格；S2、S3 的 10、11 均为 3。最右的 S3 在 12 写了 4，中间 S2 写了 5。图上索引 13 虽已标出，格内还是空白。</p>
</div>
</div>
</div>
</section>

假设 S2 当选，因为它最后一项的任期最高、日志最新。S1 的问题是缺少条目，S3 的问题是索引 12 有一条与 S2 不同的历史。Raft 不要求另开一个复杂的“恢复阶段”，而是在通常的 AppendEntries 处理过程中完成追赶。

> **编者校注：** 讲义的相似例子把任期 5 放在 S3；这里沿用课堂的 **S2 为 leader**，避免把两套机器编号拼起来。格子内的 3、4、5 都是任期，不是客户写入的值。

<span class="lecture-point" id="t0780" tabindex="-1"></span>

### 13:00–16:00 先乐观试探，再寻找共同前缀

leader 当选后先发心跳。心跳可以看成不带新条目的 AppendEntries，但仍带有两个关键字段：前一条日志的索引与任期。

S2 先假定 S3 已经追上，因此给 S3 的 `nextIndex` 初始化为 13。这次空 AppendEntries 指明 `prevLogIndex=12`、`prevLogTerm=5`。S3 查看自己的索引 12，那里是任期 4，不是 5，于是回复失败。它活着，也收到了消息，但不能证明自己的前缀与 leader 相同。

<section class="lecture-slide rag-ppt" id="s0855" aria-labelledby="s0855-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0855-original" title="课堂板书 14:15 · 空消息也可能得到 No"><img src="assets/screen/mit-6824-07-t0855.webp" width="1701" height="953" alt="课堂板书 14:15：S2 空心跳指定前驱 12、5，S3 回 No" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=855" title="从 14:15 打开原片（新标签页，原站可能有声音）" aria-label="从 14:15 打开原片（新标签页，原站可能有声音）"><time>14:15</time></a></div></header>
<div>
<h4 id="s0855-title">空消息也可能得到 No</h4>
<p>第一支向右箭头带空方括号，前驱任期写 5、索引写 12。对照右上方 S3 的 4，回来的 No 拒绝的是前缀声明，不是这届主的身份。</p>
</div>
</div>
</div>
</section>

未优化的处理方法是让 `nextIndex` 减一，从 13 变为 12。下一次发送从索引 12 开始的条目，也就是任期 5 的那条；新的前驱是索引 11、任期 3。

<section class="lecture-slide rag-ppt" id="s0945" aria-labelledby="s0945-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0945-original" title="课堂板书 15:45 · 回退的是发送位置"><img src="assets/screen/mit-6824-07-t0945.webp" width="1701" height="953" alt="课堂板书 15:45：nextIndex 从 13 调到 12，第二条箭头带新项" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=945" title="从 15:45 打开原片（新标签页，原站可能有声音）" aria-label="从 15:45 打开原片（新标签页，原站可能有声音）"><time>15:45</time></a></div></header>
<div>
<h4 id="s0945-title">回退的是发送位置</h4>
<p>右下 optimistic 旁边的 13 被划掉，下方换成 12。发出的第二条消息已经带方括号里的 5，前驱换到第 11 格的任期 3。</p>
</div>
</div>
</div>
</section>

这次 S3 能匹配前驱。它删除索引 12 上与新条目冲突的任期 4 记录，换成 leader 的任期 5 记录，并回复成功。日志于是接到了 leader 的正确前缀上。

<section class="lecture-slide rag-ppt" id="s0975" aria-labelledby="s0975-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0975-original" title="课堂板书 16:15 · 先有匹配的前驱，才有替换"><img src="assets/screen/mit-6824-07-t0975.webp" width="1701" height="953" alt="课堂板书 16:15：S3 第 12 格的 4 被改成 5，第二次回信 OK" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=975" title="从 16:15 打开原片（新标签页，原站可能有声音）" aria-label="从 16:15 打开原片（新标签页，原站可能有声音）"><time>16:15</time></a></div></header>
<div>
<h4 id="s0975-title">先有匹配的前驱，才有替换</h4>
<p>S3 的 4 上画斜线，在它上方补了 5；回来的 OK 对应第二次请求。第 13 格仍是空的，不要把列标题当成内容。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0960" tabindex="-1"></span>

### 16:00–19:00 nextIndex 是猜测，matchIndex 是已经确认的进度

`nextIndex` 可以先乐观猜测，因为猜错以后可以通过拒绝回复修正。另一个变量 `matchIndex` 的用途不同：leader 用它记住自己已经确认某个 follower 拥有哪些日志。

刚当选时，leader 对 follower 的已匹配进度采取保守态度，初始化为 0。这里不是说 follower 真的是空的，而是说新 leader 还没有取得本轮复制的确认。成功的 AppendEntries 回复回来以后，才能推进这个下界。

<section class="lecture-slide rag-ppt" id="s1095" aria-labelledby="s1095-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1095-original" title="课堂板书 18:15 · 乐观的是猜测，保守的是证据"><img src="assets/screen/mit-6824-07-t1095.webp" width="1701" height="953" alt="课堂板书 18:15：下方并列两种进度，右侧写有 0、12、13" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1095" title="从 18:15 打开原片（新标签页，原站可能有声音）" aria-label="从 18:15 打开原片（新标签页，原站可能有声音）"><time>18:15</time></a></div></header>
<div>
<h4 id="s1095-title">乐观的是猜测，保守的是证据</h4>
<p>下方把 NextIndex 配给 optimistic，把 MatchIndex 配给 pessimistic；右侧从 0 附近引出一个 13。不过上面这次回信只覆盖第 12 格，13 是下个发送位置。</p>
</div>
</div>
</div>
</section>

现在 S2 知道任期 5 的那条日志至少在自己和 S3 上都有了。三台机器中有两份，看起来似乎可以宣布提交并交给应用。但事情还有一个细节：这条日志可能来自旧任期，而当前 leader 正处于另一个任期。仅数副本，不总能得到安全的提交结论。

回头想想，刚才 S2 直接抹掉了 S3 的任期 4 条目。既然协议允许这样删日志，我们必须解释：究竟哪些记录可以删，哪些已经对客户端作出的承诺绝对不能撤回？这就是 Figure 8 要说明的问题。

> **编者校注：** 本段字幕把匹配进度说成 13，并混用了“下一格”。按前面只发送到索引 12 的例子及 Figure 2 定义，应是 **`matchIndex=12`、`nextIndex=13`**。`matchIndex` 不表示 follower 已经应用到哪里。课后 97:00–99:30 又出现同一混淆，那里保留追问并再次说明。

## 图 8：旧条目到了多数节点就安全了吗？

<span class="lecture-point" id="t1140" tabindex="-1"></span>

### 19:00–22:00 Figure 8：旧条目来到多数节点，仍可能不安全

讲师调出 Figure 8，逐步看其中的执行。最开始，索引 1 的记录已经提交。S1 在任期 2 成为 leader，往索引 2 放入一个任期 2 条目，但还没有复制到多数，因此没有提交。

之后 S1 出问题，S5 在任期 3 当选。S5 在自己的索引 2 写入任期 3 条目，也没有复制到多数。再后来 S5 不可达，S1 回来，在任期 4 成为 leader。

S1 继续复制自己原来任期 2 的条目。现在 S1、S2、S3 都有它，也就是说它已经有三份。问题是：任期 4 的 S1 能否仅据此把那条旧记录交给状态机？

<section class="lecture-slide rag-ppt" id="s1305" aria-labelledby="s1305-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1305-original" title="课堂投影与板书 21:45 · Figure 8：停在中间的 (c)"><img src="assets/screen/mit-6824-07-t1305.webp" width="1701" height="953" alt="课堂投影与板书 21:45：投影上并列 Figure 8 的五个日志阶段" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1305" title="从 21:45 打开原片（新标签页，原站可能有声音）" aria-label="从 21:45 打开原片（新标签页，原站可能有声音）"><time>21:45</time></a></div></header>
<div>
<h4 id="s1305-title">Figure 8：停在中间的 (c)</h4>
<p>共同的第 1 格都是 1。只看 (c) 的第二列，三个黄色 2 已经纵向排齐；但第 3 格里红色 4 还只在 S1。左右分支的差别要从这里读。</p>
</div>
</div>
</div>
</section>

答案是否定的。Raft 的提交规则还有当前任期条件。一个新 leader 需要先让自己当前任期的一条记录达到可提交条件，才能把前面的旧记录一并确认为提交。

<span class="lecture-point" id="t1320" tabindex="-1"></span>

### 22:00–25:00 为什么当前任期条目能保护整个旧前缀

如果 S1 在上面的状态立刻崩溃，S5 仍可能在之后的任期赢得选举。虽然 S2、S3 有任期 2 的条目，S5 的最后日志任期却是 3，日志新旧比较会允许它得到足够的票。

S5 当选后，就会按照刚才的日志修复机制，让别人采用自己的日志。索引 2 的任期 2 条目会被任期 3 条目覆盖。这说明：一个旧条目即使暂时有多数副本，也可能尚未获得 Raft 所定义的提交保障。

<section class="lecture-slide rag-ppt" id="s1455" aria-labelledby="s1455-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1455-original" title="课堂投影与板书 24:15 · (d) 与 (e) 不是连续发生的两步"><img src="assets/screen/mit-6824-07-t1455.webp" width="1701" height="953" alt="课堂投影与板书 24:15：手写箭头指向分支 e 的任期 4 条目，底部强调本届提交" /></figure>
<div><span>课堂投影与板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1455" title="从 24:15 打开原片（新标签页，原站可能有声音）" aria-label="从 24:15 打开原片（新标签页，原站可能有声音）"><time>24:15</time></a></div></header>
<div>
<h4 id="s1455-title">(d) 与 (e) 不是连续发生的两步</h4>
<p>从 (c) 出发，(d) 里蓝色 3 向上覆盖；走另一支，讲师箭头点着 (e) 的 4，它向下传到多数。底部说的 own term 必须落实到达到多数的那个索引。</p>
</div>
</div>
</div>
</section>

另一个分支是，S1 成功把任期 4 的新条目复制到多数。此时，只有任期 3 尾部的 S5 再也无法绕过这个多数当选；当前任期的新条目安全了，它前面的整个前缀也随之安全，包括那条任期 2 的记录。

讲师说，这是 Raft 设计上的一个选择。可以设想别的协议采用不同办法处理旧条目，作者选择了这条相对统一的规则。实验会出现这样的边界情形，所以不能把提交判定简单写成“多数机器有就可以”。

> **编者校注：** 精确条件是选择满足多数 `matchIndex ≥ N` 且 `log[N].term == currentTerm` 的位置 N 来推进提交；不是只要本任期曾提交过一条，就可以以后随意提交任意位置。Figure 8 两个分支及安全证明见 [L5 课程资料 §4](#/c/mit-6.824-2021/lec/lec05?v=materials)。

<span class="lecture-point" id="t1500" tabindex="-1"></span>

### 25:00–28:00 每次只退一格，为什么可能非常慢

再回到 S1、S2、S3 的例子。S2 想让 S1 追上，也先从索引 13 试起，要求匹配索引 12、任期 5。S1 只到索引 10，自然拒绝。退到 12 再试，要求匹配索引 11，也不存在；继续退到 11，才能用双方已有的索引 10 作为连接点。

<section class="lecture-slide rag-ppt" id="s1545" aria-labelledby="s1545-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1545-original" title="课堂板书 25:45 · 这回向左试探 S1"><img src="assets/screen/mit-6824-07-t1545.webp" width="1701" height="953" alt="课堂板书 25:45：左边绿色请求被缺少第 12 格的 S1 拒绝" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1545" title="从 25:45 打开原片（新标签页，原站可能有声音）" aria-label="从 25:45 打开原片（新标签页，原站可能有声音）"><time>25:45</time></a></div></header>
<div>
<h4 id="s1545-title">这回向左试探 S1</h4>
<p>绿色箭头从 S2 向左，第一封仍要在 12 找到任期 5；S1 在第 10 格就停了。与右边蓝箭头的情形对照，一个是缺格，一个是该格任期不同。</p>
</div>
</div>
</div>
</section>

在这个小例子里，只是多一两次往返；如果 follower 落后很多，每退一格都要一个 RPC，成本就会很高。

<section class="lecture-slide rag-ppt" id="s1605" aria-labelledby="s1605-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1605-original" title="课堂板书 26:45 · 绿色的第二声 No"><img src="assets/screen/mit-6824-07-t1605.webp" width="1701" height="953" alt="课堂板书 26:45：连续两次绿色 No，左侧试探位置从 13 退到 11" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1605" title="从 26:45 打开原片（新标签页，原站可能有声音）" aria-label="从 26:45 打开原片（新标签页，原站可能有声音）"><time>26:45</time></a></div></header>
<div>
<h4 id="s1605-title">绿色的第二声 No</h4>
<p>从 13 退到 12 还不够。第二条绿色箭头带着第 12 项，却把 11 当作前驱，S1 连这个前驱也没有。再退一格才轮到共同的 10。</p>
</div>
</div>
</div>
</section>

**问：follower 真会落后很远吗？**

同学举了新机器加入集群的例子。另一位同学说，机器可能崩溃，过了几个任期才重新上线。讲师补充：也可能离线了一整天。因此不能假定所有追赶都只差几个条目。

`nextIndex` 本来就是试探值，并不要求每次只改一。可以一次跨过整个冲突任期，减少失败的往返次数。论文提到了这个优化，但没有像 Figure 2 那样写出所有实现细节。

<span class="lecture-point" id="t1680" tabindex="-1"></span>

### 28:00–32:00 拒绝回复多带一点信息，就能跨任期回退

课堂换成两个可见节点 S1、S2，并说明还有第三台机器配合形成多数，只是没有画出。S1 的日志开头是任期 4，后面是一段任期 5；S2 的开头同为任期 4，后面是一段任期 6。它们只有最开始的那一项相同。

<section class="lecture-slide rag-ppt" id="s1755" aria-labelledby="s1755-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1755-original" title="课堂板书 29:15 · 先数后缀，不要急着发消息"><img src="assets/screen/mit-6824-07-t1755.webp" width="1701" height="953" alt="课堂板书 29:15：S1 和 S2 从第 2 格起分别连续写入 5 和 6" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1755" title="从 29:15 打开原片（新标签页，原站可能有声音）" aria-label="从 29:15 打开原片（新标签页，原站可能有声音）"><time>29:15</time></a></div></header>
<div>
<h4 id="s1755-title">先数后缀，不要急着发消息</h4>
<p>右上两行从索引 1 的 4 开始分叉：S1 有四个 5，S2 有四个 6。若冲突的同一任期再长十倍，逐格失败也会多十倍。</p>
</div>
</div>
</div>
</section>

假设 S2 在任期 7 当选，先向 S1 发送心跳，要求前驱为索引 5、任期 6。S1 在相应位置看到的是任期 5，于是拒绝；但这次不只回一个“否”，还带回两条信息：

<section class="lecture-slide rag-ppt" id="s1875" aria-labelledby="s1875-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1875-original" title="课堂板书 31:15 · 两条拒绝信息一起读"><img src="assets/screen/mit-6824-07-t1875.webp" width="1701" height="953" alt="课堂板书 31:15：冲突报告为 5 和 2，S2 当选于 7" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1875" title="从 31:15 打开原片（新标签页，原站可能有声音）" aria-label="从 31:15 打开原片（新标签页，原站可能有声音）"><time>31:15</time></a></div></header>
<div>
<h4 id="s1875-title">两条拒绝信息一起读</h4>
<p>左边 Rejection 下面填了 X-term 5、X-index 2。5 是 S1 在冲突点看到的任期，2 是这个任期段的起点；右侧 S2 旁的 7 才是这届的任期。</p>
</div>
</div>
</div>
</section>

- 冲突位置的本地任期是 5；
- 自己日志中任期 5 第一次出现的位置是索引 2。

S2 可以据此把下一次尝试的位置直接从 6 退到 2，而不用依次试 5、4、3。下一次 RPC 从索引 2 开始带上 leader 的后续条目，并以索引 1、任期 4 为连接点。S1 匹配成功以后，一次替换掉那段不一致的历史。

<section class="lecture-slide rag-ppt" id="s1935" aria-labelledby="s1935-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1935-original" title="课堂板书 32:15 · 位置退对了，内容却写反了"><img src="assets/screen/mit-6824-07-t1935.webp" width="1701" height="953" alt="课堂板书 32:15：下方向左发出的批量补项原写成 5，右侧标 6 到 2" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=1935" title="从 32:15 打开原片（新标签页，原站可能有声音）" aria-label="从 32:15 打开原片（新标签页，原站可能有声音）"><time>32:15</time></a></div></header>
<div>
<h4 id="s1935-title">位置退对了，内容却写反了</h4>
<p>右边的 nextIndex 确实从 6 跳到 2；底下向左补发的方括号里此时却写了几个 5。把它与右上 S2 的四个 6 对照，稍后可看到现场改笔。</p>
</div>
</div>
</div>
</section>

这样，失败探测的数量可以从“每条冲突记录一次”降到“每段冲突任期一次”。课堂同时提醒，具体字段和边界处理需要实现者补全，不能假定论文给出了唯一代码写法。

> **课堂更正预告：** 这里讲师一度把发给 S1 的新条目说／画成了 5；35 分钟处同学指出后，明确改为 **6**。同步方向是 follower 采用 leader 的日志，不是反过来。本文按更正后的含义整理。

<span class="lecture-point" id="t1920" tabindex="-1"></span>

### 32:00–35:00 问答：为什么不直接发整个日志

**问：一次把许多条目都发过去，会不会超过带宽、让消息太大？**

讲师说，这正好指出另一种可能的设计：干脆不猜 `nextIndex`，每次把 leader 的整个日志都发过去，让 follower 自己挑需要的部分。从正确性思路看，可以构造这样的同步办法；不喜欢它的原因是日志可能非常大。

Raft 的常见情况是假设各副本相距不远，因此先乐观地从尾部试起；确实不一致时，再适当回退。跨任期回退比逐条探测快，又不像每次发送完整日志那样浪费。不过一个任期也可能积累很多数据，后面要讲的快照会帮助控制日志体积。

聊天中有人问，2021 Lab 2C 是否需要这类优化。讲师回答，至少自己的经验是没有某种优化就很难通过测试。

**问：我让拒绝回复携带最后的 `commitIndex`，然后从那里重发，是否差很多？**

答：可能遇到问题。测试会统计发送的字节数并给出预算；从提交位置回退可能传输比需要更多的数据。这里不仅要减少失败 RPC 次数，也要注意重传的总数据量。

## 重启时，哪些承诺不能忘？

<span class="lecture-point" id="t2100" tabindex="-1"></span>

### 35:00–37:00 修正图中的数字，再转向持久化

聊天中的同学指出了刚才的错误。讲师确认：发过去的应是 6、6、6，而不是 5；不能让 follower 的旧内容覆盖 leader 的日志，并感谢同学发现。

<section class="lecture-slide rag-ppt" id="s2145" aria-labelledby="s2145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2145-original" title="课堂板书 35:45 · 把方括号中的 5 改成 6"><img src="assets/screen/mit-6824-07-t2145.webp" width="1701" height="953" alt="课堂板书 35:45：补发条目改成 6，拒绝信息保持原样" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=2145" title="从 35:45 打开原片（新标签页，原站可能有声音）" aria-label="从 35:45 打开原片（新标签页，原站可能有声音）"><time>35:45</time></a></div></header>
<div>
<h4 id="s2145-title">把方括号中的 5 改成 6</h4>
<p>下方原来的 5 上覆写了 6，方向仍是 S2 到 S1。左侧的 X-term 仍应为 5，它描述被替换的旧段；不能跟着一起改。</p>
</div>
</div>
</div>
</section>

**问：拒绝回复为什么既要给冲突索引，又要给冲突任期？**

讲师没有给出一套完整的分支推导，而是说这取决于 leader 维护什么状态、如何选择回退位置；并提醒，回复可能延迟很久，必须判断它是否还属于相关的任期，不能利用已经过时的信息。这是一个有意保留实现空间的回答。

> **编者校注：** “冲突条目的任期”和“RPC 回复携带的当前任期”用途不同，不能合并成一个字段理解。前者帮助定位日志任期段，后者帮助识别过期 leader／请求上下文。FAQ 也说明快速回退只给出了设计方向，不是完整实现规格。

接着进入持久化。上一讲已经说过，一个节点在同一任期只能投给一个候选者；因此崩溃以后必须记得自己投过谁，也必须知道那是哪个任期。

<span class="lecture-point" id="t2220" tabindex="-1"></span>

### 37:00–40:00 重启的节点，是全新成员还是原成员恢复

一台服务器崩溃以后回来，可以设想两种处理策略。第一种是把它当成一个完全新的节点：忘掉原来的一切，再从其他副本取得完整日志并重新执行。即使它只停了一小会儿，只要整个系统已经运行很久，重新复制和重放全部历史也会很昂贵。

第二种是让它带着原有持久状态回来。如果只是短暂重启，而其他节点只前进了一小段，它已有的大部分日志仍然有用，只需补上缺少的部分。

第二种策略要求我们回答：哪些东西必须跨重启保留？Raft 列出的主要持久字段是 `votedFor`、`log[]` 和 `currentTerm`。每当它们改变，都涉及写稳定存储；例如追加日志、提高任期、更新投票对象。

<section class="lecture-slide rag-ppt" id="s2385" aria-labelledby="s2385-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2385-original" title="课堂板书 39:45 · 重启时想带回什么"><img src="assets/screen/mit-6824-07-t2385.webp" width="1701" height="953" alt="课堂板书 39:45：重启的两种策略与三项持久字段" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=2385" title="从 39:45 打开原片（新标签页，原站可能有声音）" aria-label="从 39:45 打开原片（新标签页，原站可能有声音）"><time>39:45</time></a></div></header>
<div>
<h4 id="s2385-title">重启时想带回什么</h4>
<p>第一条路 re-joins 后要 replay log；第二条路从 persistent state 接起。底部列出 votedFor、log[]、current term，都是 Figure 2 中跨重启的状态。</p>
</div>
</div>
</div>
</section>

稳定存储比内存操作贵，甚至可能成为整个服务的性能瓶颈，所以应当理解每个字段为何必须保存，而不是把所有变量无差别地写进文件。

> **编者校注：** 这里的“作为新节点加入”只是恢复策略的概念对比，不是在讲成员变更协议；固定成员集的多数门槛不会因为一台机器宕机就自动缩小。本课程指定阅读跳过论文 §6。

<span class="lecture-point" id="t2400" tabindex="-1"></span>

### 40:00–43:00 为什么日志和当前任期都不能忘

讲师先问：如果日志不写到稳定存储，会破坏什么？聊天里有人回答，会失去已经提交记录的多数副本。

具体过程是：leader 把操作复制到多数节点，收到确认，认为可以提交；操作沿 apply channel 交给服务，服务执行后回复客户端成功。此时外界已经观察到这个操作。

如果提供确认的 follower 其实只把日志留在内存，重启就把它忘了，那么后来系统可能无法保留这个已确认的操作。客户端先看到操作成功，过一会儿却发现它似乎从未发生。这个结果不能接受。向 leader 作出的复制确认，是一个崩溃后也必须守住的承诺。

再问 `currentTerm`。同学指出，投票是按任期区分的；只记得“投给谁”，却不知道是哪一任期，不能正确限制重复投票。讲师补充，任期只能往前走，不能因为重启回到过去；节点还要靠它识别旧 leader、旧 candidate 发来的 RPC。

<section class="lecture-slide rag-ppt" id="s2625" aria-labelledby="s2625-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2625-original" title="课堂板书 43:45 · 日志和当前任期各自保住一件事"><img src="assets/screen/mit-6824-07-t2625.webp" width="1701" height="953" alt="课堂板书 43:45：持久字段旁补写向主承诺与任期单调的原因" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=2625" title="从 43:45 打开原片（新标签页，原站可能有声音）" aria-label="从 43:45 打开原片（新标签页，原站可能有声音）"><time>43:45</time></a></div></header>
<div>
<h4 id="s2625-title">日志和当前任期各自保住一件事</h4>
<p>右下从日志引出的注记指向给主的承诺；current term 旁写 monotonically increasing 的意思。前者关系到主已经算过的多数，后者阻止重启后重新认领过期任期。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2580" tabindex="-1"></span>

### 43:00–46:00 问答：保存 Raft 日志，是否已经保存了应用状态

**问：刚才说从持久状态恢复，是否还假定已经有状态机的快照？**

讲师回答，快照还没讲，马上就会讲。刚才先区分的是节点身份和恢复方式：它可以被当成一个全新节点，由其他机器重新传给它全部历史；也可以作为原来的成员，利用自己保存的信息恢复参与。

讲师用七台机器中一台暂时离线再回来的情境解释。恢复时已有状态越多，需要重新从别人那里取得的信息就可能越少。如果离线时间很短，追赶可以非常快。

同学继续追问：但除了日志，还有已经应用这些操作得到的状态机本身吧？讲师认可，这正是接下来“服务恢复”要解决的问题。**Raft 的持久状态**与**服务的数据结构**是相互关联但不同的东西；恢复前者并不自动把业务内存也恢复出来。

<span class="lecture-point" id="t2760" tabindex="-1"></span>

### 46:00–49:00 什么时候保存，以及为什么必须先保存再确认

**问：服务器究竟在什么时候持久化？每次相关变量变化都写一次，会不会非常贵？**

讲师说，最直接的答案确实是每次这些持久字段发生变化就保存。在课堂实验里，是写给 persister 模块；例如 leader 接受 `Start` 提交的命令、追加到自己的日志时，就需要保存这次变化。

**问：这是增量追加，还是每次把整个状态重写？**

真实系统通常会追加写日志文件，这也是日志这种结构方便的原因之一：不必为新增一项重写整份历史。课堂当年的实验则模拟了持久化和崩溃，persister 对象由测试框架在模拟重启之间保存，不是要求实现一个真实磁盘文件系统。

讲师特别强调顺序。follower 收到 AppendEntries，必须先把接受的日志可靠保存，再回复成功。否则它可能先发送确认、后在写入前崩溃；leader 已把这份记录算进多数，重启后的 follower 却拿不出来，最终可能遗失已提交历史。

> **版本校注：** 上面关于模拟节点停止与 persister 的描述属于 **2021 课堂环境**。本路线 2026 固定代码的持久化接口为 `Persister.Save(raftstate, snapshot)`，节点生命周期也由新版测试框架处理，具体见 [Lab 3 指导 §2、§6](#/c/mit-6.824-2021/lab/raft?v=guide)。

<span class="lecture-point" id="t2940" tabindex="-1"></span>

### 49:00–51:00 服务恢复：为什么重放能够重建 KV 表

服务也维护自己的状态。例如键值服务器在内存里有一个从 key 映射到 value 的表。它崩溃以后，光有 Raft 的日志还不够，必须重新得到这张表。

一个直接办法是从初始空状态出发，按照日志顺序重新执行操作。复制状态机之所以可行，就是因为相同初始状态、相同操作顺序会得到相同结果。因此，重放可以重建服务状态。

然而如果服务运行了几年，从第一条记录开始重放，启动时间会很长。于是需要周期性快照：一方面缩短服务恢复时间，另一方面使 Raft 可以删除很早的日志前缀，避免日志无界增长。

<section class="lecture-slide rag-ppt" id="s3045" aria-labelledby="s3045-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3045-original" title="课堂板书 50:45 · 重放的产物是服务状态"><img src="assets/screen/mit-6824-07-t3045.webp" width="1701" height="953" alt="课堂板书 50:45：回放日志指向重建状态" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=3045" title="从 50:45 打开原片（新标签页，原站可能有声音）" aria-label="从 50:45 打开原片（新标签页，原站可能有声音）"><time>50:45</time></a></div></header>
<div>
<h4 id="s3045-title">重放的产物是服务状态</h4>
<p>上面的箭头从 Replay log 指向 recreate state。重启不能只把日志文件读回内存就停下：服务还要按已决定的操作重建自己的那张表。</p>
</div>
</div>
</div>
</section>

> **编者校注：** 重放指按确定性状态机语义恢复安全的已提交历史，不是把持久日志中尚未提交的尾部也直接执行。课堂“没有副作用”的说法，应理解为不任意重做不可控的外部副作用；不能据此把向外部系统扣款等操作无条件重放。

## 截断日志以后，怎样恢复同一段历史？

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### 51:00–53:00 状态与操作历史，是同一前缀的两种表示

假设应用已经执行了前一千条或前一百万条操作，记这个位置为 i。当前应用状态已经包含这些操作的效果。保存这份状态，再从 i 之后继续执行，可以得到与从头重放相同的结果。

这体现了一种对应关系：可以保存产生状态的操作历史，也可以保存执行这些操作后的状态。只要快照确实对应执行到 i 的状态，并已经写入稳定存储，Raft 就不必永远保留到 i 为止的完整操作序列。

通常由服务告诉 Raft：“我已经得到一个覆盖到 i 的快照。”Raft 因而能够裁掉这个前缀。重启时，节点读取持久化的 Raft 状态，服务加载快照，再通过后续日志追赶。

<section class="lecture-slide rag-ppt" id="s3165" aria-labelledby="s3165-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3165-original" title="课堂板书 52:45 · 两个 through i 必须指同一个位置"><img src="assets/screen/mit-6824-07-t3165.webp" width="1701" height="953" alt="课堂板书 52:45：状态包含到 i 的操作，日志裁到同一 i，并指向稳定存储" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=3165" title="从 52:45 打开原片（新标签页，原站可能有声音）" aria-label="从 52:45 打开原片（新标签页，原站可能有声音）"><time>52:45</time></a></div></header>
<div>
<h4 id="s3165-title">两个 through i 必须指同一个位置</h4>
<p>快照那行说状态包含一直到 i 的操作效果，下一行才说 cut the log through i。旁边指向 stable storage 的箭头提醒先有可靠替代，才能裁剪。</p>
</div>
</div>
</div>
</section>

快照因此不只是节省磁盘的一份备份，而是恢复协议的一部分；它和保留下来的日志尾部必须接得上。

<span class="lecture-point" id="t3180" tabindex="-1"></span>

### 53:00–57:00 问答：快照是否打破了服务与 Raft 的抽象边界

**问：以前 Raft 只负责把命令交给外面的状态机，现在有了快照，难道 Raft 必须理解状态机怎样执行命令？这是不是破坏抽象？**

讲师说，确实需要服务与 Raft 合作。如果服务错误地声称已经执行到某个位置，就会造成不一致；我们不假设服务恶意说谎，但接口需要准确传达执行进度。否则 Raft 根本不知道什么时候可以删除日志。

在当年的 2A、2B、2C 中，这个接口很小：服务向下调用 `Start`，Raft 把确定的命令沿 apply channel 向上交付。到了 2D，要增加快照相关接口，双方的协作更明显。

论文并没有规定这个库接口该长什么样，因此存在多种设计。讲师介绍当年选择的一种方式，提到 conditional install 操作，用它协调 Raft 状态与服务状态的原子改变，并尽量限制双方越过抽象边界的程度。不是只有这一个接口设计才可能正确。

> **版本校注：** 这里说的是 2021 的 `CondInstallSnapshot` 一类设计。**2026 Lab 3 的公开接口没有要求提供它。** 快照仍是服务解释的字节；Raft 管理其索引／任期边界及交付顺序。新版具体恢复契约见 [Lab 3 指导 §7.3](#/c/mit-6.824-2021/lab/raft?v=guide)，不要把旧接口补进新版骨架。

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### 57:00–60:00 三种快照情境：本地生成、重启恢复、帮助落后者

**问：能再说一次，快照过程中 Raft 和服务什么时候通信吗？**

答：正常运行时，服务驱动快照。服务周期性地告诉 Raft：“这是我的快照，它包含到 i 为止所有操作的效果。”Raft 保存快照以及相应持久状态，裁剪日志前缀。

第二种情境是重启。服务要从持久快照恢复 KV 状态，再衔接余下的日志。这部分真正恢复 KV 表的工作，在当年的后续 KV 实验里完成，而不是基础 Raft 实验自己解释 key/value 数据。

<section class="lecture-slide rag-ppt" id="s3555" aria-labelledby="s3555-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3555-original" title="课堂板书 59:15 · 裁掉前缀后，追赶从哪里接起"><img src="assets/screen/mit-6824-07-t3555.webp" width="1701" height="953" alt="课堂板书 59:15：底部区间从含 0 的日志变为以 i 为边界的后缀" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=3555" title="从 59:15 打开原片（新标签页，原站可能有声音）" aria-label="从 59:15 打开原片（新标签页，原站可能有声音）"><time>59:15</time></a></div></header>
<div>
<h4 id="s3555-title">裁掉前缀后，追赶从哪里接起</h4>
<p>底部把从 0 到 n 的整段改画成从 i 到 n。保留 i 的位置和任期作为接点，不表示又执行一次第 i 项；若从机连这个接点都没有，就需要传快照。</p>
</div>
</div>
</div>
</section>

第三种情境是 follower 落后太远。leader 已经裁掉到 i 为止的日志，但 follower 还没有走到 i，甚至是一个缺少历史的新节点。leader 不能再用已经不存在的日志条目把它补齐，只能把快照传给它，让它从快照边界继续。

这需要额外的 `InstallSnapshot` RPC，论文给出了它的框架。这也是当年 2D 要处理的内容。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### 60:00–61:16 课前问题：旧快照会不会让状态机倒退

讲师展示快照 RPC 的规则表，说它相当于针对快照版的 Figure 2。随后提出今天的课前问题：Raft 有没有可能让状态机回到过去？如果不允许，靠什么避免？

例如，一份旧快照延迟到达 follower，而 follower 的服务实际上已经执行得更远。如果现在无条件安装这份旧快照，状态机就会失去已经产生的效果。这显然可疑，但需要结合协议说明该怎样处理。

<section class="lecture-slide rag-ppt" id="s3675" aria-labelledby="s3675-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3675-original" title="课堂投影 61:15 · 把 Figure 13 的第 6、7 步连读"><img src="assets/screen/mit-6824-07-t3675.webp" width="664" height="842" alt="课堂投影 61:15：投影为包含八步接收规则的 InstallSnapshot 表" /></figure>
<div><span>课堂投影</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=3675" title="从 61:15 打开原片（新标签页，原站可能有声音）" aria-label="从 61:15 打开原片（新标签页，原站可能有声音）"><time>61:15</time></a></div></header>
<div>
<h4 id="s3675-title">把 Figure 13 的第 6、7 步连读</h4>
<p>这张表标题为 InstallSnapshot RPC。第 6 步在同索引同任期时留下后续条目并返回，第 7 步才是丢弃整份日志的另一支。状态机是否已走得更远，仍需单独判断。</p>
</div>
</div>
</div>
</section>

讲师安排约五分钟的分组讨论，让同学们讨论这个问题，之后再一起回来看快照。

<span class="lecture-point" id="t3676" tabindex="-1"></span>

### 61:16–69:32 分组活动与返回课堂

可辨认字幕先是安排主持权限，由助教开启分组；62 分钟附近确认设置完成。之后只有很零散的识别结果，包括 66:31.839 的单独一个 “you”，不足以恢复任何技术讨论。

68:06 附近开始把主持权限交还给讲师，随后恢复屏幕共享，确认大家回到课堂。讲师提到有同学在分组时意外掉出 Zoom，开玩笑说容错课遇到这种情况有点遗憾。

**现有字幕没有小组内部讨论。** 本段不把空白补成静音，不编造学生答案，分镜里能看到共享暂停后切到摄像头、黑底会议名牌，以及返回后缩小的快照表；这些画面不含可读的小组解答。69:32 后恢复对快照问题的讲解。

<span class="lecture-point" id="t4172" tabindex="-1"></span>

### 69:32–72:20 拒绝过时快照，但不要误删仍有效的后缀

讲师总结：不能安装一份会让服务退回过去的旧快照。服务可能已经通过更新的状态向客户端确认某个操作成功；安装旧快照后又把这个事实忘掉，客户端就会观察到状态倒退。

另一方面，如果快照只是 follower 当前日志的一个前缀，那么快照之后仍然有效的日志不能一并丢弃。那些条目可能已经向 leader 确认接收，不能因为收到了一份前缀快照就随意撤回。

**问：论文说“删除被快照覆盖的前缀、保留剩余部分”，这种情况下状态机是否不应该被覆盖？**

讲师把问题转向快照怎样到达服务：在当年的 KV 实验中，快照通过 apply channel 交给状态机，服务必须按照相应接口做正确处理。另一位同学继续问 Figure 13 第 6 步，但说自己可能读错了，打算再想一下；讲师表示可以在课后继续讨论。

> **编者校注：** “保留后缀”需要快照边界的**索引与任期都匹配**，不是日志比较长就全部保留。Figure 13 没有把所有过时快照与应用进度检查展开，FAQ 也明确提醒实际实现必须拒绝旧快照。完整分叉见 [L5 课程资料 §6.2](#/c/mit-6.824-2021/lec/lec05?v=materials)。

## 从共识到客户端观察到的先后

<span class="lecture-point" id="t4340" tabindex="-1"></span>

### 72:20–74:00 从客户端请求走到状态机执行

讲师回到如何使用 Raft 构建复制键值服务。每个副本分成服务层和 Raft 库两部分，客户端直接交互的是服务，而不是 Raft。

客户端发来 Put 或 Get。服务收到后调用 `Start`，把操作交给 Raft。随后各个 Raft 实例互相通信，经过复制、提交，确定这条命令可以执行，再沿 apply channel 交给上面的服务。

<section class="lecture-slide rag-ppt" id="s4425" aria-labelledby="s4425-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4425-original" title="课堂板书 73:45 · 客户面对服务，服务面对复制库"><img src="assets/screen/mit-6824-07-t4425.webp" width="1701" height="953" alt="课堂板书 73:45：客户、服务、Raft 与 applyCh 的连接" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=4425" title="从 73:45 打开原片（新标签页，原站可能有声音）" aria-label="从 73:45 打开原片（新标签页，原站可能有声音）"><time>73:45</time></a></div></header>
<div>
<h4 id="s4425-title">客户面对服务，服务面对复制库</h4>
<p>左侧的客户箭头终点在 Service，不在底下的 Raft。中间上弯的 applyCh 是反方向：复制库把已决定的命令交回上层。</p>
</div>
</div>
</div>
</section>

服务真正执行 Put 或 Get，得到结果以后，才回复客户端：Put 已完成，或某个 key 的 Get 返回这个值。底层接收了提议，与上层向客户端确认成功，是不同的时刻。

<section class="lecture-slide rag-ppt" id="s4455" aria-labelledby="s4455-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4455-original" title="课堂板书 74:15 · 成功结果沿上边的弧线回去"><img src="assets/screen/mit-6824-07-t4455.webp" width="1701" height="953" alt="课堂板书 74:15：左侧 get、put 进入服务，value 或 ok 沿上方返回" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=4455" title="从 74:15 打开原片（新标签页，原站可能有声音）" aria-label="从 74:15 打开原片（新标签页，原站可能有声音）"><time>74:15</time></a></div></header>
<div>
<h4 id="s4455-title">成功结果沿上边的弧线回去</h4>
<p>客户向右发 get、put，下面的多条弧线是副本间通信，上边写 value/ok 的弧线才回到客户。Start 的局部返回没有跨出进程。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t4440" tabindex="-1"></span>

### 74:00–77:00 Clerk 负责重试，而重试又带来重复请求

客户端的 RPC 可能丢失，也可能在等待期间 leader 已经换了。所以客户端一侧需要一点了解复制服务的代码：记住集群有哪些节点、当前认为谁是 leader，失败后尝试其他节点。

还有一种更棘手的情况：请求已经被服务收到，经过 Raft 提交并执行，但客户端没有收到回复。客户端重发以后，同一个逻辑操作可能再次进入 Raft、再次从 apply channel 出来。仅有一致日志，并不会自动认出这是重复的业务请求。

因此，课堂的客户协议给 Put/Get 带上请求身份。客户端记住正在尝试完成的是哪个请求，重发时继续使用它；服务端据此做重复检测。

<section class="lecture-slide rag-ppt" id="s4605" aria-labelledby="s4605-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4605-original" title="课堂板书 76:45 · 给重试保留同一个 ID"><img src="assets/screen/mit-6824-07-t4605.webp" width="1701" height="953" alt="课堂板书 76:45：箭头附 ID，客户侧补出 Clerk 和主从线索" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=4605" title="从 76:45 打开原片（新标签页，原站可能有声音）" aria-label="从 76:45 打开原片（新标签页，原站可能有声音）"><time>76:45</time></a></div></header>
<div>
<h4 id="s4605-title">给重试保留同一个 ID</h4>
<p>从客户出去的箭头上多出 ID；左下角另画一个客户及 Clerk。Clerk 知道该尝试哪些服务器，服务端则要靠身份区分新调用和旧调用的重试。</p>
</div>
</div>
</div>
</section>

这一小层客户端代码通常称作 Clerk，可以是一个供应用链接的 Go 包。应用只调用 Put/Get，Clerk 在内部维护 leader 线索、重试逻辑和请求 ID。多个客户端各有自己的 Clerk。

最后还要问：Clerk 与服务器共同向应用承诺什么？“像一台机器”是很好的直觉，但当多个客户端并发操作时，这句话还不够精确。

> **版本校注：** 这里的 ID 去重是 2021 课堂及论文的客户协议，不是 2026 `Put(key,value,version)` 的接口规格。两者的区别见 [L5 课程资料 §8.2](#/c/mit-6.824-2021/lec/lec05?v=materials)；本页不据此改变新版实验要求。

<span class="lecture-point" id="t4620" tabindex="-1"></span>

### 77:00–80:00 用线性一致性精确定义“像单机”

线性一致性是一份外部行为规格：它规定 Put/Get 可以产生什么结果，而不要求内部必须采用某一种实现。观察一组操作，即使它们真实执行时彼此重叠，也应该能找到一个满足条件的全序。

这个顺序需要满足三点：第一，所有操作都能排进同一个顺序；第二，尊重非重叠操作的真实时间先后；第三，读返回在这个顺序里最近一次写入的值。

所谓真实时间约束，是指一个操作已经返回、另一个操作才开始，那么第一个必须排在第二个前面，即使它们来自不同机器。对于重叠操作，规格允许服务选择适当顺序。

<section class="lecture-slide rag-ppt" id="s4815" aria-labelledby="s4815-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4815-original" title="课堂板书 80:15 · 像单机，具体是哪三条要求"><img src="assets/screen/mit-6824-07-t4815.webp" width="1701" height="953" alt="课堂板书 80:15：线性一致性的三个判据" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=4815" title="从 80:15 打开原片（新标签页，原站可能有声音）" aria-label="从 80:15 打开原片（新标签页，原站可能有声音）"><time>80:15</time></a></div></header>
<div>
<h4 id="s4815-title">像单机，具体是哪三条要求</h4>
<p>依次读 total order、match real-time 和最后一次写。第一条要求大家共用同一张顺序表，第二条限制先后，第三条才用来验返回值。</p>
</div>
</div>
</div>
</section>

课堂用 KV 表来解释最后一点：Get 应该看见全序中它前面的最近一次 Put。注意，讨论的是构造出来的合法顺序，不是简单地按每条 RPC 的发出时间排序。

接下来用 history，也就是记录调用开始、完成与返回值的执行历史，检查这样的顺序是否存在。

<span class="lecture-point" id="t4800" tabindex="-1"></span>

### 80:00–83:00 第一个历史：较早开始的读可以较晚生效

有三个客户端。C1 先写 `x=1`，完成以后再写 `x=2`。C2 发出一个与写重叠的读，最后得到 2；C3 也发出一个读，得到 1。两次读彼此重叠。

讲师用区间表示操作：左端是调用开始，右端是客户端拿到返回结果。问题不是服务器内部某条语句在哪里执行，而是这个外部可见历史是否可能对应一台正确的单机。

<section class="lecture-slide rag-ppt" id="s4965" aria-labelledby="s4965-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4965-original" title="课堂板书 82:45 · C2 的读开始更早，返回却更晚"><img src="assets/screen/mit-6824-07-t4965.webp" width="1701" height="953" alt="课堂板书 82:45：C1 两次写分离，C2、C3 的读区间重叠" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=4965" title="从 82:45 打开原片（新标签页，原站可能有声音）" aria-label="从 82:45 打开原片（新标签页，原站可能有声音）"><time>82:45</time></a></div></header>
<div>
<h4 id="s4965-title">C2 的读开始更早，返回却更晚</h4>
<p>横线端点标出调用区间。C2 的 Rx2 左端早于 C3 的 Rx1，右端又在它后面。两条读横线有公共区间，不能只按开始顺序排。</p>
</div>
</div>
</div>
</section>

**问：写操作为什么会“持续很长时间”？**

讲师解释，从客户端发送请求，到服务器收到、交给 Raft、完成内部通信、沿 apply channel 执行，再到客户端收到回复，中间可以发生很多事情。历史只记录这一整个调用区间，不要求操作物理上瞬间完成。

> **识别边界：** 82 分钟附近关于画线终点的口头描述有“starts or ends”等自我修正，按 82:45 已画完的区间，C2 的两端分别在 C3 两端的外侧，两读确实重叠；这与随后给出的合法顺序相符。横线并非精确计时数据。

<span class="lecture-point" id="t4980" tabindex="-1"></span>

### 83:00–86:00 构造一个合法全序，比猜“读写谁先”更可靠

有同学怀疑这在单机上不可能，因为写 2 完成得比读开始晚，似乎读不应该看到 2。讲师请大家先真正构造一个全序，再判断哪里违反了条件。

一个合法顺序是：

`写 x=1 → 读 x 得 1 → 写 x=2 → 读 x 得 2`。

<section class="lecture-slide rag-ppt" id="s5115" aria-labelledby="s5115-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5115-original" title="课堂板书 85:15 · 把可行顺序写在图下"><img src="assets/screen/mit-6824-07-t5115.webp" width="1701" height="953" alt="课堂板书 85:15：首个历史下方写出一个合法全序" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5115" title="从 85:15 打开原片（新标签页，原站可能有声音）" aria-label="从 85:15 打开原片（新标签页，原站可能有声音）"><time>85:15</time></a></div></header>
<div>
<h4 id="s5115-title">把可行顺序写在图下</h4>
<p>下方依次写 Wx1、Rx1、Wx2、Rx2。先把两次写放好，再把 C3 插到两次写之间、C2 插到第二次写之后，所有读值都有来源。</p>
</div>
</div>
</div>
</section>

这个顺序尊重 C1 两次非重叠写的先后。读到 1 的操作放在写 1 之后、写 2 之前；读到 2 的操作放在写 2 之后。由于相关读写在实际调用区间上有重叠，我们有空间选择这样的顺序。

所以，读开始得早，不等于它必须在线性化顺序里早于后来开始、但与它重叠的写。这个历史是合法的：一台机器完全可以先处理写 1，再读出 1，然后处理写 2，再读出 2，即使客户端观察到的请求和回复时间交错。

<section class="lecture-slide rag-ppt" id="s5145" aria-labelledby="s5145-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5145-original" title="课堂板书 85:45 · 红线把三行连成同一段历史"><img src="assets/screen/mit-6824-07-t5145.webp" width="1701" height="953" alt="课堂板书 85:45：红色轨迹穿过三行调用，底部保留合法顺序" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5145" title="从 85:45 打开原片（新标签页，原站可能有声音）" aria-label="从 85:45 打开原片（新标签页，原站可能有声音）"><time>85:45</time></a></div></header>
<div>
<h4 id="s5145-title">红线把三行连成同一段历史</h4>
<p>沿红色弯线对照底下四项次序。只要能各自在调用与返回之间选出合适位置，就不要求底下顺序等于三行左端点的排序。</p>
</div>
</div>
</div>
</section>

要检查的是有没有符合全部约束的顺序，而不是把操作区间的某一个端点当成必须的执行点。

<span class="lecture-point" id="t5160" tabindex="-1"></span>

### 86:00–89:00 第二个历史：已经读到新值，后来却退回旧值

第二个例子仍然是 C1 先写 1，再写 2。不同之处是，读到 2 的操作已经完成，另一个读到 1 的操作才开始。

<section class="lecture-slide rag-ppt" id="s5265" aria-labelledby="s5265-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5265-original" title="课堂板书 87:45 · 只挪动后一次读的起点"><img src="assets/screen/mit-6824-07-t5265.webp" width="1701" height="953" alt="课堂板书 87:45：History 2 中两个读取区间不再重叠" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5265" title="从 87:45 打开原片（新标签页，原站可能有声音）" aria-label="从 87:45 打开原片（新标签页，原站可能有声音）"><time>87:45</time></a></div></header>
<div>
<h4 id="s5265-title">只挪动后一次读的起点</h4>
<p>第二幅图的 C2 已经读到 2 并结束，C3 才开始读。两条读之间露出的空白加了一条不可反转的实时边。</p>
</div>
</div>
</div>
</section>

这一次无法排出合法全序。读到 2，要求写 2 在它之前；后来开始的读 1，又必须排在读 2 之后。因此读 1 也必然排在写 2 之后。在没有新的写 1 的情况下，它就不能再返回 1。

换个角度说，这里返回的是不允许的陈旧值。不是所有返回旧值的读都违法——上一例中的并发允许读到 1——而是这个历史的真实时间关系与返回值合在一起，已经排除了任何合法解释。

<section class="lecture-slide rag-ppt" id="s5385" aria-labelledby="s5385-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5385-original" title="课堂板书 89:45 · 为什么这个 1 被圈成 stale value"><img src="assets/screen/mit-6824-07-t5385.webp" width="1701" height="953" alt="课堂板书 89:45：第二个历史标出陈旧值与不满足线性一致的结论" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5385" title="从 89:45 打开原片（新标签页，原站可能有声音）" aria-label="从 89:45 打开原片（新标签页，原站可能有声音）"><time>89:45</time></a></div></header>
<div>
<h4 id="s5385-title">为什么这个 1 被圈成 stale value</h4>
<p>红圈落在最后一行 Rx1 上。C2 返回 2 把写 2 放在自己之前；C3 不能再插回写 2 之前。下方标出 Not linearizable execution。</p>
</div>
</div>
</div>
</section>

讲师说，后面讲 ZooKeeper 时还会继续讨论这个定义和陈旧读取。因为时间已经接近结束，这次先留下这两个例子。

## 答疑：过期领导者、匹配进度与快照

<span class="lecture-point" id="t5340" tabindex="-1"></span>

### 89:00–91:00 课后问答：线性一致性是不是强一致性

讲师表示有其他课程的同学可以先离开，继续留下来回答问题。

**问：这是哪一种一致性？算强一致性吗？**

答：通常把它视为强一致性的一种精确定义。“复制系统像一台未复制的机器”是直觉，linearizability 则把这个直觉写成可以检查的技术条件。

**问：为什么选择这个性质？**

<section class="lecture-slide rag-ppt" id="s5475" aria-labelledby="s5475-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5475-original" title="课堂板书 91:15 · “强”要落实到明确的时间约束"><img src="assets/screen/mit-6824-07-t5475.webp" width="1701" height="953" alt="课堂板书 91:15：红色标注强调单机直觉和真实时间先后" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5475" title="从 91:15 打开原片（新标签页，原站可能有声音）" aria-label="从 91:15 打开原片（新标签页，原站可能有声音）"><time>91:15</time></a></div></header>
<div>
<h4 id="s5475-title">“强”要落实到明确的时间约束</h4>
<p>红字 strong consistency 写在线性一致性上方；左边红箭头特别点到第 2 条 match real-time。讨论不同一致性时要先说明操作单位和真实时间要求。</p>
</div>
</div>
</div>
</section>

讲师说，因为它很自然地对应希望系统隐藏复制细节的目标：只允许一个正确单机也可能产生的执行结果。数据库领域还有 serializability 等术语，后面的课程也会出现；课堂用“是否要求真实时间顺序”来帮助比较这些概念。

> **编者校注：** 这里是课堂的入门对比。严格说，serializability 通常讨论**事务**的等价串行执行，linearizability 通常讨论**对象操作**；不能脱离操作粒度，声称两者普遍只差一条约束。课堂主旨是提醒读者：并非所有“强一致性”的叫法都明确包含实时顺序。

<span class="lecture-point" id="t5460" tabindex="-1"></span>

### 91:00–94:00 旧 leader 被隔离以后，客户端为什么拿不到成功

**问：如果 leader 与少数 follower 留在一个分区里，另一边多数选出了新 leader，旧 leader 会知道自己过期吗？客户端一直找它怎么办？**

讲师回到服务与 Raft 的分层图。客户端联系旧 leader 所在的服务，但它没有足够副本，无法提交新的操作。没有提交，操作就不会沿 apply channel 到达服务执行，因此服务不能回复操作成功。

客户端会超时并重试。只要 Clerk 还能尝试其他节点，就可能找到新 leader；也可以等网络恢复后重新推进。不能因为某个节点还自认为 leader，就把它本地接受请求当成服务完成。

**追问：leader 不会立即回复“我已经收到请求”吗？**

答：当年的 KV 实验里，成功响应要等请求实际执行完，也就是经过 Raft、从 apply channel 出来并由服务处理。仅仅收到请求，不是该 RPC 的成功结果。

同学据此总结：客户端可以在等待过久后换节点，最终联系到新 leader 或能引导它找到新 leader 的节点。讲师说，这正是 Clerk 要做的工作。

> **编者校注：** 提问中把完全隔离的 leader 描述为“最终自己超时”，不应当作 Figure 2 的保证。基础 Raft 可以让旧 leader 暂时保留旧角色；关键是它无法形成新的有效提交，而不是必须在固定时限内自知过期。

<span class="lecture-point" id="t5640" tabindex="-1"></span>

### 94:00–95:30 再解释 Clerk，以及请求 ID 的生成

**问：能再解释一下 Clerk 吗？**

<section class="lecture-slide rag-ppt" id="s5655" aria-labelledby="s5655-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5655-original" title="课堂板书 94:15 · Clerk 在主从线索旁，不在服务里面"><img src="assets/screen/mit-6824-07-t5655.webp" width="1701" height="953" alt="课堂板书 94:15：客户侧 Clerk 和主从线索被圈起" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5655" title="从 94:15 打开原片（新标签页，原站可能有声音）" aria-label="从 94:15 打开原片（新标签页，原站可能有声音）"><time>94:15</time></a></div></header>
<div>
<h4 id="s5655-title">Clerk 在主从线索旁，不在服务里面</h4>
<p>红框框住客户这边的 Clerk，红圈围住主从线索；服务下新写的 L 是讲师讨论的旧主。一个过期地址只决定先去哪儿尝试，不能决定这次请求一定成功。</p>
</div>
</div>
</div>
</section>

答：它是客户端链接的小库或 stub。应用调用 Put/Get，Clerk 把请求发给自己认为的 leader；如果对方说自己不是 leader，或者请求失败，就尝试别的节点并更新线索。它也会给操作附上唯一身份，让服务能识别重复请求。

当年的基础 Raft 实验没有真正的 Clerk，测试器直接放在 Raft 接口上方；到了复制 KV 服务实验，才通过学生实现的 Clerk 与服务交互。

**问：多个客户端怎样生成不冲突的 ID？**

讲师建议使用足够大的随机数。有人追问，这不是严格保证，而是希望不发生碰撞吗？讲师又提到可把 IP 地址与随机数组合。这里没有继续给出一个数学上绝不重复的分配协议。

> **编者校注：** 大随机空间是把碰撞概率压低，不是确定性唯一性的证明；IP 加随机数也不能普遍提供这样的证明。课堂建议不应扩写为新版实验必须采用的 ID 方案。

<span class="lecture-point" id="t5730" tabindex="-1"></span>

### 95:30–97:00 日志可以删除未提交尾部，状态机却不能撤销已执行历史

**问：我看论文第 12 页说，如果有冲突，follower 会丢弃整个日志、由快照替代。这样不是仍然可能回到过去吗？**

讲师请同学定位原句，随后强调区分日志与状态机。日志尾部可以退回，因为那里可能是未提交记录；这正是前面讨论的冲突后缀删除。状态机则只能执行已经提交的命令，不能把已经对外生效的历史撤销掉。

同学确认：原来允许退的是未提交日志，而不是已提交操作。讲师再次强调，不会因为换 leader 或安装快照就抹掉已提交的效果。

快照替代日志，也不必表示丢掉这些日志的效果；它恰恰可以把效果保存在另一种表示里。把日志格子变少与业务状态回滚混成一件事，是这里的主要误解。

<span class="lecture-point" id="t5820" tabindex="-1"></span>

### 97:00–99:30 课后追问 matchIndex：课堂数值存在混用

**问：能再走一遍最初 S2 与 S3 通信时，右边的 `matchIndex` 怎样变化吗？**

讲师说，一开始它是 0；收到拒绝时仍是 0，因为没有得到新的匹配证据。收到成功以后，leader 才知道 follower 已经追赶到这次确认的位置。

<section class="lecture-slide rag-ppt" id="s5895" aria-labelledby="s5895-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5895-original" title="课堂板书 98:15 · 先停在第 13 格仍空着的时刻"><img src="assets/screen/mit-6824-07-t5895.webp" width="1701" height="955" alt="课堂板书 98:15：S2 第 13 格为空，红色匹配进度从零开始" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5895" title="从 98:15 打开原片（新标签页，原站可能有声音）" aria-label="从 98:15 打开原片（新标签页，原站可能有声音）"><time>98:15</time></a></div></header>
<div>
<h4 id="s5895-title">先停在第 13 格仍空着的时刻</h4>
<p>S2 的蓝色 13 下面还没有内容，红色 m 从 0 起。上一次失败的 No 没有给 S2 新的匹配证据，下一次箭头里仍只画了方括号中的 5。</p>
</div>
</div>
</div>
</section>

接下来，课堂围绕“到底匹配到 12 还是 13”来回确认。讲师在回答中说匹配到 13，又把下一次位置、空的下一格和 `matchIndex` 联系起来，并口头认可两个数都写成 13。同学接受了这个解释，随后又问前缀匹配的问题。

<section class="lecture-slide rag-ppt" id="s5985" aria-labelledby="s5985-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5985-original" title="课堂板书 99:45 · 红叉出现了，但已回复的请求并没变长"><img src="assets/screen/mit-6824-07-t5985.webp" width="1701" height="955" alt="课堂板书 99:45：S2 的 13 下新增红色标记，右下两处写 13，原请求仍只带一项" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=5985" title="从 99:45 打开原片（新标签页，原站可能有声音）" aria-label="从 99:45 打开原片（新标签页，原站可能有声音）"><time>99:45</time></a></div></header>
<div>
<h4 id="s5985-title">红叉出现了，但已回复的请求并没变长</h4>
<p>现在 S2 的第 13 格多了一个红色叉形标记，右下也有两个红色的 13。沿第二支蓝箭头重算：前驱 11，方括号里只有一个 5；图上没画另一趟带第 13 项并获确认的复制。</p>
</div>
</div>
</div>
</section>

> **重要校注：** 本段保留提问和回答的实际演变，但这组数值**不能作为 Figure 2 的字段定义**。论文定义 `matchIndex` 为已确认复制的最后一条日志索引，`nextIndex` 为下一条待发送索引。若本次确认到 12，则是 12 与 13；若真的追加并确认到 13，则是 13 与 14。对照 98:15 与 99:45 两帧，S2 的第 13 格确实后来添了一个红色叉形笔记；但没有画出把第 13 项发给 S3 并得到成功回复的过程。即使把它视为主机的本地新项，也不能扩大原成功回信的证明范围。“两者在成功后都表示下一空格”与论文定义不符。

<span class="lecture-point" id="t5970" tabindex="-1"></span>

### 99:30–101:00 为什么匹配索引 11 就能推出前面的日志一致

**问：刚才只检查索引 11，怎么知道它之前的所有记录也一致？**

讲师确认同学指的是带 `prevLogIndex=11`、`prevLogTerm=3` 的那条消息。follower 只有在自己的索引 11 也是任期 3 时，才能通过这个前缀检查。

<section class="lecture-slide rag-ppt" id="s6015" aria-labelledby="s6015-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s6015-original" title="课堂板书 100:15 · 红圈里的两个前驱字段"><img src="assets/screen/mit-6824-07-t6015.webp" width="1701" height="955" alt="课堂板书 100:15：红圈围住前驱 11、3 和单个新条目 5" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6015" title="从 100:15 打开原片（新标签页，原站可能有声音）" aria-label="从 100:15 打开原片（新标签页，原站可能有声音）"><time>100:15</time></a></div></header>
<div>
<h4 id="s6015-title">红圈里的两个前驱字段</h4>
<p>这次圈住的是向右补发的一项 5，以及旁边的前驱任期 3、前驱索引 11。成立的是同一位置上同一创建任期，不是日志里随便找到另一个 3。</p>
</div>
</div>
</div>
</section>

这个判断成立，依赖 Raft 一直维持的 Log Matching 性质：如果两份日志在相同索引上有相同任期，那么此前的整个前缀也一致。不是任意两份数组“碰巧一格数字相同”就有这种性质，而是协议创建与追加日志的规则逐步建立了它。

同学随后问到另一件事：论文说用 copy-on-write 制作快照，到底复制的是什么？是页表，还是存放应用数据的内存？讲师转向解释这个操作系统机制。

<span class="lecture-point" id="t6060" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6060" title="从 101:00 打开原片（新标签页，原站可能有声音）">101:00</a>–104:00 用写时复制保住快照时刻的内存

如果 KV 表有一 GB，要把这一 GB 写到磁盘，需要明显的时间。最简单的方法是在整个写入期间停止处理新请求，但这样服务会长时间停顿。

课堂解释论文提到的一种办法：服务需要 checkpoint 时调用 `fork`，创建一个子进程。操作系统不立即复制全部物理内存，而是先为子进程建立相应页表，让父子暂时共享原来的物理页面。

子进程负责把它看到的 KV 状态写成快照；父进程继续处理新的 Get/Put。如果父进程要修改一个共享页面，触发写时复制：操作系统复制该页，让父进程在自己的副本上修改，子进程仍看到分叉时的旧内容。

这样，子进程看到的是同一个时刻的一致地址空间，父进程却能继续推进。复制页表和随后按需复制数据页面，是两个不同步骤。

<section class="lecture-slide rag-ppt" id="s6225" aria-labelledby="s6225-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s6225-original" title="课堂板书 103:45 · 分叉时共享，写时才分离"><img src="assets/screen/mit-6824-07-t6225.webp" width="1701" height="953" alt="课堂板书 103:45：服务图上以红笔加入 fork、快照和写时复制" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6225" title="从 103:45 打开原片（新标签页，原站可能有声音）" aria-label="从 103:45 打开原片（新标签页，原站可能有声音）"><time>103:45</time></a></div></header>
<div>
<h4 id="s6225-title">分叉时共享，写时才分离</h4>
<p>服务往下引到 fork()，右下红色两圈下方写 OS 和 COW。对着右边 copy、snapshot 两个词读：继续处理更新的一边写新页，另一边仍能把旧视图写出。</p>
</div>
</div>
</div>
</section>

同学确认理解：最终要保护的是存放 KV 表的内存页。讲师确认后继续接受提问。

> **编者校注：** 这是论文实现思路的解释，不是要求在课程 Go 实验中直接调用 `fork`。关键要求是快照内容来自一致的执行边界；具体办法见 [L5 课程资料 §6.3](#/c/mit-6.824-2021/lec/lec05?v=materials)。

<span class="lecture-point" id="t6240" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6240" title="从 104:00 打开原片（新标签页，原站可能有声音）">104:00</a>–107:00 做完快照以后，日志索引绝不能从零重来

**问：如果一直处于同一任期，有些副本掉线，其他副本做了快照并压缩日志；后来又写入一些记录，再把前面十条删掉，数组里只剩五条。旧副本回来时也在“索引 5”，而且任期相同，会不会把两个不同位置认成同一条？**

讲师尝试按同学的情境画例子：一个节点做到索引 10 的快照，随后日志继续到 15；另一个节点还只到 10，而且这些条目可能都来自同一任期。

<section class="lecture-slide rag-ppt" id="s6405" aria-labelledby="s6405-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s6405-original" title="课堂板书 106:45 · 两行红格共用同一把索引尺"><img src="assets/screen/mit-6824-07-t6405.webp" width="1701" height="953" alt="课堂板书 106:45：红色 S1、S2 两行日志和 10、15 两个逻辑位置" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6405" title="从 106:45 打开原片（新标签页，原站可能有声音）" aria-label="从 106:45 打开原片（新标签页，原站可能有声音）"><time>106:45</time></a></div></header>
<div>
<h4 id="s6405-title">两行红格共用同一把索引尺</h4>
<p>上行从 10 引出快照，下面一行右端标了 15。数格子只是示意，关键是 10 和 15 这两个逻辑位置并不因压缩改变。</p>
</div>
</div>
</div>
</section>

同学发现关键问题，直接问：做快照之后，索引是否重置？讲师回答：**继续计数，不重置。**

同学说，原先把日志想成数组，所以以为切掉前面以后索引会倒退，造成同一任期、同一索引对应两条不同命令。讲师确认，这正是不允许发生的。快照边界仍然是原来的索引 10，后续是 11、12、13……，不会因为内存数组缩短就重新编号。

<section class="lecture-slide rag-ppt" id="s6435" aria-labelledby="s6435-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s6435-original" title="课堂板书 107:15 · 括号截断数组，箭头保留坐标"><img src="assets/screen/mit-6824-07-t6435.webp" width="1701" height="953" alt="课堂板书 107:15：下行红括号圈出要裁掉的前缀，底部箭头仍指 10" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6435" title="从 107:15 打开原片（新标签页，原站可能有声音）" aria-label="从 107:15 打开原片（新标签页，原站可能有声音）"><time>107:15</time></a></div></header>
<div>
<h4 id="s6435-title">括号截断数组，箭头保留坐标</h4>
<p>下行左侧多出一对括号，接点下重新标 10。删去前面的物理表示，仍得知道接点叫 10，后面第一条叫 11。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t6420" tabindex="-1"></span>

### <a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6420" title="从 107:00 打开原片（新标签页，原站可能有声音）">107:00</a>–108:46 最后一个误解：Start 返回给服务，不是回复客户端

压缩日志以后，数组起点可能对应逻辑索引 10，而不是逻辑索引 0。实现时必须维护偏移，并让各种访问使用一致的换算。课堂说这会使快照实验稍微麻烦一些；同学也确认需要 offset。

随后同学指出，自己先前误解了另一处注释：当年的代码说 `Start` 应立即返回，于是以为服务器也会立即回复客户端。

讲师回到分层图解释：服务收到客户操作后调用 `Start`。`Start` 的立即返回，是**返回给调用它的服务层**，不是向远程客户端确认操作已经成功。服务仍然需要等到命令提交、从 apply channel 出来并执行。

<section class="lecture-slide rag-ppt" id="s6525" aria-labelledby="s6525-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s6525-original" title="课堂板书 108:45 · 最后一条绿线只跨过库接口"><img src="assets/screen/mit-6824-07-t6525.webp" width="1701" height="953" alt="课堂板书 108:45：服务与复制库的绿色短线区别于客户响应" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://www.youtube.com/watch?v=h3JiQ_lnkE8&amp;t=6525" title="从 108:45 打开原片（新标签页，原站可能有声音）" aria-label="从 108:45 打开原片（新标签页，原站可能有声音）"><time>108:45</time></a></div></header>
<div>
<h4 id="s6525-title">最后一条绿线只跨过库接口</h4>
<p>回到 Using Raft 那张图，绿色短线落在 Service 和 Raft 之间。与上方回到 C1 的 value/ok 弧线相比，它解释了为何 Start 可以先返回，客户却仍要等结果。</p>
</div>
</div>
</div>
</section>

同学表示之前把所有“返回”都理解成了客户端回复，现在明白两者的区别。讲师说，到了复制 KV 服务实验，这种层次关系会更清楚。双方致谢道别，讲师祝同学实验顺利。

> **末尾边界：** 最后的道别字幕结束于 108:47.440；视频元数据时长为 108:46。本页时间标题止于视频时长，原始字幕时间未裁改，最后字幕中的可辨认道别已纳入本段。

## 引用与来源

- Frans Kaashoek，MIT 6.824 Spring 2021，*Lecture 7: Fault Tolerance: Raft (2)*；频道 MIT 6.824: Distributed Systems，视频 ID `h3JiQ_lnkE8`，上传日期 2021-03-11。完整读取 2732 条英文原语言自动字幕，通过保留全部 cue 文本的分钟阅读稿顺序阅读，并定点检查逐条时间文本。
- 2021 课表链接的 [l-raft2.txt](http://nil.csail.mit.edu/6.824/2021/notes/l-raft2.txt) 与 [raft2-faq.txt](http://nil.csail.mit.edu/6.824/2021/papers/raft2-faq.txt)，均完整读取。讲义首行仍写“6.824 2020 Lecture 7”，此为原文件遗留标题，不把它冒充 2020 视频或另改课程年份。
- Diego Ongaro、John Ousterhout，*In Search of an Understandable Consensus Algorithm (Extended Version)*，2014；具体协议校订使用 Figure 2、Figure 7/8、Figure 12/13、§5.3–§5.4 与 §7–§8。共享正文见 [L5 课程资料](#/c/mit-6.824-2021/lec/lec05?v=materials)；L7 指定的 §7 至末在那里统一提供精读，不在本页补成课堂没讲过的内容。
- 课程自有讲义按[课程网站](http://nil.csail.mit.edu/6.824/2021/)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)署名；视频的 CC Attribution 标签来自本视频的独立元数据查询，具体版本未知，不沿用网站许可替代视频或论文许可。
- 中文为整理译述；合并口头重复，保留主要推演、当场更正、师生问答与课后讨论。图注根据课堂实际画面整理，未核音。

- **课堂画面：** [MIT 6.824: Distributed Systems · Spring 2021 原片](https://www.youtube.com/watch?v=h3JiQ_lnkE8)，Frans Kaashoek。按板书变化选取画面，裁去桌面、工具栏等无关区域，遮去会议头像、姓名及覆盖窗口；原片中已被遮挡的笔迹不补画。时间链接定位采样秒，不是换页时刻。现场投影的论文图表归各论文作者；视频标注 CC Attribution，不推定具体版本。
