---
source: Michael Ryan · Stanford CS329Z · Fall 2026 · 第 7 讲 Agent Memory Architectures
video: Stanford Online · qh5tP6PBZ6U · 1:18:54
license: 本站独立讲解，会议记录、算例、分帧均为自拟。课堂、论文与原图归各自作者。论文定位及署名见页底。
status: 时间按原讲发言分段。M07、打分和成本对照是编者推演，不是课堂案例或真实产品测量。
---

# 智能体的记忆架构：一句“周四不行”能管多久？

你问：“这次评审放周四下午两点，可以吗？”同事回：**“周四不行。”** 你让助手把这句话记住。下一周，它看见周四空着也坚持不排。是没记住，还是记得太好了？

**本次提议要撤掉，别急着改长期偏好。** 这句话能解释刚刚发生的拒绝，还不能证明以后每个周四都不行。保存经历、判断现在什么有效、决定是否能动日历，是三件不同的事。查到了当事人的原话，也只完成了第一件。

课堂上更难判断的一句是“十点以前的会不算数，除非有点心”。[要记“十点以后”，还是记成一个玩笑？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p97) 下面把这道难题改成一场能动手推演的评审。所有时间按同一时区，除特别说明，均为 2026 年。

## 先别选数据库。你会把哪句话写成长期事实？

同一位用户让私人助手安排编号 **M07** 的评审。已知三个空档都能容纳这场会，参会人、时长和地点不再变化；日历空闲只说明没有占用，不代表人愿意来。三格是：

| 代号 | 空档 | 容易读错的地方 |
| --- | --- | --- |
| A | 10 月 15 日，周四 10:30 | 和 B 同日，但用户还没被问过这个点 |
| B | 10 月 15 日，周四 14:00 | 助手最初提议的时段 |
| C | 10 月 16 日，周五 14:00 | 和 B 同一钟点，不是同一天 |

开始前已有一条明确允许保存的习惯 **R**：“评审尽量排在周四下午，帮我记着。”这是软偏好，比较可行方案时才用。然后依次发生三次往来：

1. **10 月 12 日。** 助手先提 B。用户说“周四不行”。
2. **当天追问。** “您是说这次 15 日全天都不行，还是只有下午两点不行？”用户答：“这次 15 日全天不行。”把这条确认记作 **D**。
3. **10 月 13 日。** 用户更正：“15 日下午两点又可以了，上午还是不行。先给两个方案，别发邀请。”记作 **E**。

先把第三行遮住。如果只剩 C，助手应该从 A、B 里硬补一个吗？再打开第三行。哪一格可以恢复，哪一格不可以？

<style>
.rag-reel {margin:1.7em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:1rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-controls,.rag-frames {display:grid}
.rag-controls > div,.rag-frames > div {grid-area:1/1; display:grid; align-items:center; min-width:0}
.rag-controls > div {grid-template-columns:repeat(3,1fr); gap:.4rem}
.rag-controls :is(label,button) {display:grid; place-items:center; position:relative; min-width:4.5rem; min-height:2.75rem; border:1px solid rgb(var(--line-strong)); border-radius:7px; font-size:14px; color:rgb(var(--ink)); font-weight:500}
.rag-controls label:hover {background:rgb(var(--surface-2))}
.rag-controls label.rag-action {background:rgb(var(--ink)); color:rgb(var(--bg)); border-color:transparent; font-weight:600}
.rag-controls label.rag-action:hover {opacity:.88}
.rag-controls button:disabled {opacity:.45}
.rag-controls input {position:absolute; inset:0; width:100%; height:100%; margin:0; opacity:0; cursor:pointer}
.rag-controls label:has(:focus-visible) {outline:2px solid rgb(var(--course)); outline-offset:2px}
.rag-frames > div {grid-template-columns:54% minmax(0,1fr); gap:1.5rem}
.reading .rag-frames .study-figure {margin:0}
.reading .rag-frames .figure-open img {background:none; border:0}
.rag-frames p strong {display:block; margin-bottom:.55em}
@container (max-width:31rem) {
.rag-controls {width:100%}
.rag-frames > div {grid-template-columns:minmax(0,1fr); gap:.5rem; align-content:start}
.reading .rag-frames p {margin:.5em 0}
}
/* 步进与暂停都定格在指定帧。继续时从这一帧开始，控件、图和解说共用时钟。 */
.rag-reel :is(.rag-step,.rag-keys),.rag-reel:has(:checked) :is(.rag-overview,.rag-initial) {visibility:hidden}
.rag-reel:not(:has(:checked)) button[type=reset] {visibility:hidden}
.rag-reel:has([value^=hold]:checked) .rag-pause,.rag-reel:not(:has([value^=hold]:checked)) .rag-resume,
.rag-reel:has([value=again]:checked) .rag-again,.rag-reel:not(:has([value=again]:checked)) .rag-repeat {display:none}
@keyframes rag-run {from,to {visibility:visible}}
@keyframes rag-again {from,to {visibility:visible}}
@keyframes rag-still {from,to {visibility:visible}}
.rag-reel:has([value=again]:checked) {--take:rag-again}
.rag-reel:has([value^=hold]:checked) {--take:rag-still; --state:paused}
.rag-reel:has([value$="-2"]:checked) {--from:5s}
.rag-reel:has([value$="-3"]:checked) {--from:10s}
.rag-reel:has([value$="-4"]:checked) {--from:15s}
.rag-reel:has([value$="-5"]:checked) {--from:20s}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="meeting-slots" tabindex="-1" aria-labelledby="meeting-slots-title">
<div class="rag-toolbar">
<strong id="meeting-slots-title">“周四不行”能排除几格？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="meeting-slots-full" title="自拟示例 · 同一句话，能管到哪一天？"><img src="assets/diagrams/meeting-slots.svg" width="432" height="478" alt="周四下午的 B 先受偏好支持，再被拒绝，又经本人更正恢复。下周重新查空档。" /></figure>
<p><strong>同一句话，能管到哪一天？</strong>同一场评审的 A、B、C 三个候选。先把目光放在 B 上：拒绝、恢复、再到下一周，究竟是哪份记录在变？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="meeting-slots-1" title="1 / 5　先存一条软偏好"><img src="assets/diagrams/meeting-slots-1.svg" width="432" height="478" alt="R 让 B 优先，A、C 仍可备选。" /></figure>
<p><strong>先存一条软偏好</strong>用户明确让助手记住 R。若三个时段都空，周四下午的 B 优先；并没有要求排除 A 或 C。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="meeting-slots-2" title="2 / 5　只确定被问的 B 不行"><img src="assets/diagrams/meeting-slots-2.svg" width="432" height="478" alt="B 被拒，周四上午的 A 待问，周五 C 可选。" /></figure>
<p><strong>只确定被问的 B 不行</strong>“周四不行”直接回答的是 14:00 那个提议。先撤掉 B，A 等澄清。既不承诺上午可行，也不把所有周四封死。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="meeting-slots-3" title="3 / 5　D 把范围说清了"><img src="assets/diagrams/meeting-slots-3.svg" width="432" height="478" alt="D 限于这次，周四两格都不可用，只剩 C。" /></figure>
<p><strong>D 把范围说清了</strong>用户确认本次 10 月 15 日全天不行。A、B 都排除。只剩 C 一个，别为凑够两个提议而忽视明说的限制。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="meeting-slots-4" title="4 / 5　E 只改回一个格子"><img src="assets/diagrams/meeting-slots-4.svg" width="432" height="478" alt="E 只恢复 B，A 仍排除；B 先于 C，只给建议。" /></figure>
<p><strong>E 只改回一个格子</strong>更正说下午两点恢复、上午仍不行。B 回来，A 仍排除；C 没受影响。按 R 把 B 排在 C 前，未发出邀请。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="meeting-slots-5" title="5 / 5　下一周不沿用这次的空闲"><img src="assets/diagrams/meeting-slots-5.svg" width="432" height="478" alt="本次的可用性过期，偏好 R 保留，新时段未查。" /></figure>
<p><strong>下一周不沿用这次的空闲</strong>日期过去，D、E 都不再约束新评审。R 仍可排序，但 10 月 22 日到底有没有空得重新查。</p>
</div>
</div>
</form>

如果把“周四不行”直接存成 `用户 → 每个周四 → 不可约`，写入时就扩大了范围。检索器再准，也只会把这个错误带到更多会议。反过来，一概不存，换个会话就会再次推荐被否决的 B。

一条更保守的做法是先记成：**这位用户在 M07 中拒绝了提议 B；当天其他时段待确认。** 先不推荐 A，并不是认定 A 不可用。两者的区别在于下一步是询问，还是删除候选。若已知手里有两个合适的非周四方案，就未必值得立刻打断用户；这里恰好只剩一个 C，澄清能实际改变下一步。

## 同一件事，为什么需要记好几种东西？

[CoALA 的四个框](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p16)不是让你照着建四张表。它们先帮你检查系统能不能回答四个不同的问题。

| 要回答的事 | 在 M07 里对应什么 | 用途 |
| --- | --- | --- |
| 这次调用看得见什么 | 当前请求、空档和读回的有效限制 | 工作记忆，供眼前推理 |
| 当时到底发生了什么 | 先问 B、用户拒绝、澄清成 D、又改成 E | 情景记忆，保留谁在回答哪一句 |
| 眼下相信什么 | R 是通常偏好；M07 的 A 不行、B 可选 | 语义记忆，有适用条件的陈述 |
| 下次应该怎样办 | 先求交集，再排序，不足则询问，写日历另核权限 | 程序记忆，跨任务复用做法 |

如果压缩成“用户不喜欢周四”，就把发言对象、本次会议和后来改口都弄丢了。若只保留最终状态 `B 可选`，再有人问“昨天为什么没选 B”，也答不完整。**状态告诉你现在怎么办，经历解释为什么变成这样。** 在允许保留的期限内，给状态留一条能回到那次确认的线索，通常比复制整段聊天方便。[课堂追问：都能抽象了，还要原日志吗？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-raw)

这和长短期不是同一条轴。昨天的拒绝今天仍可在历史里查到，却不再是 B 的现行限制。临时读进来的 R 现在占用窗口，退出窗口后也可以继续有效。[同学从认知分类补充的另一种说法](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-term)

还有一条轴：信息是进了模型权重，还是临时装进输入？R 只有一句，用户随时会改，何苦靠重训去修正；“遇到限制冲突，先找本人明确更正”则是一种可反复练习的做法。可以写成操作规程，也可以在有可靠反馈的环境里训练。模型哪一种做法学得更牢，和这一刻系统允许做什么，仍是两回事。[参数和上下文打架谁赢？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-conflict) · [怎样判断值得微调？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-tune)

## 一条更正要改多少历史？

先不用大模型。把三个候选写成集合，空档集合为 $S=\{A,B,C\}$。只处理本人已经说明的硬限制，别把“尽量”算进去。

- 澄清前：排除 B；A 待问。**可直接建议**的只有 C。这里需要“未知”这个状态，不能只用一个表示可约与否的布尔值。
- D 确认后：不可选集是 $\{A,B\}$。A 从未知改为不可约，B 的结论不变；可行集只有 $\{C\}$。
- E 到来后：从不可选集中移除 B，仍保留 A。可行集为 $\{B,C\}$。现在再用 R 排序，得到 **B 在前、C 在后**。

一个容易漏掉的细节：E 只说了 14:00 又可以，并没有说周四整个下午都空。假如临时增加周四 16:00 的第四格，也不能从 E 推出它可用。**先对齐人、事件、日期和具体时段，再谈谁覆盖谁。** “最后一句获胜”会让晚到的旧消息、另一场会议的回信也有机会翻案。

设保留规则允许在本次排期期间读必要的会话证据，但不据此建立永久画像。实际可以只维护两层：

- **一份有时间的记录。** D 没有被篡改成“用户从来就能参加”。历史问题以当时已知的信息为准。若跨时区、消息乱序，还要区分事情生效的时间和系统收到消息的时间。
- **一份正在使用的状态。** D 最初覆盖全天，E 专门修正其中一格。新状态带上依据 D、E 和有效对象 M07。等 15 日过去，不能再拿那一天的例外筛掉下一周的提议。会议结束后按保留约定清理，不把“以后不再用”误当成“各个副本都已删”。

对应[课堂的四种维护动作](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p64)，第一次确认可以新增，明确改口就修订，重复收到同一条确认不必生成新版本，许可撤回则要落实移除。**失效、修订、物理删除不相等。** 只在向量索引删了 D，若旧摘要仍写着“周四全天不行”，下一次搜索可能把它从另一条路径带回来。反过来，若用户要求删除，不能拿“为了审计”当无限期留下原话的理由。

## 更正明明存着，为什么助手还会说只剩周五？

先用课堂的数字校准直觉。[Isabella 被问最盼什么时](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p55)，其中一条记忆的新近程度、重要性、相关性分别是 0.91、0.63、0.80，图上相加得到 2.34。订装饰和搜点子得 2.21 与 2.20。第三条单看重要性有 0.73，高于第一条的 0.63，合起来却只能排第三。

借这张图的加法，给排期助手做一次**可复算的故障试验**。为看清截断效应，三项分数都由我们指定，等权相加，每条占一个位置；真实系统不会平白知道这些值。现在查询“给出 M07 的两个备选”，只准读两条历史。当前问题及“只给方案，别发邀请”作为本轮指令单独保留，不参加抢位。

把同一用户可读的记录多放进一条 **O**：另一场尚在安排的会议 M06 也说过“周四不行”。下表不含任何其他用户的数据；访问权限在检索之前就应检查。

| 记录 | 新近 | 重要 | 相关 | 总分 |
| --- | ---: | ---: | ---: | ---: |
| O，另一场会 | 0.79 | 0.99 | 0.99 | 2.77 |
| D，15 日全天不行 | 0.80 | 0.95 | 1.00 | 2.75 |
| E，改回 14:00 | 1.00 | 0.65 | 0.80 | 2.45 |
| R，评审偏好 | 0.20 | 0.60 | 0.80 | 1.60 |

先猜：把第一名 O 删了再答，和先过滤掉 O 再取前二，结果一样吗？

<form class="rag-reel" id="meeting-rank" tabindex="-1" aria-labelledby="meeting-rank-title">
<div class="rag-toolbar">
<strong id="meeting-rank-title">高分旧话为什么不该赢？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="meeting-rank-full" title="自拟示例 · 先找哪一条，再信哪一条？"><img src="assets/diagrams/meeting-rank.svg" width="432" height="470" alt="O 和 D 原先排在最前。去掉错会 O，找齐 D、E。合并后可建议 B 和 C，不可代发。" /></figure>
<p><strong>先找哪一条，再信哪一条？</strong>给相同的两条证据预算。第一道线删错会，第二道线处理改口；最后再判断能不能真的写日历。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="meeting-rank-1" title="1 / 4　总分只是在排候选"><img src="assets/diagrams/meeting-rank-1.svg" width="432" height="470" alt="四条总分依次为 O 2.77、D 2.75、E 2.45、R 1.60。" /></figure>
<p><strong>总分只是在排候选</strong>四条都在允许读取的私人范围内。O 以 2.77 排第一，胜过本次的 D，更正 E 只排第三。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="meeting-rank-2" title="2 / 4　先切前二，错在哪里？"><img src="assets/diagrams/meeting-rank-2.svg" width="432" height="470" alt="直接取前二是 O、D；E 落在截断线外。" /></figure>
<p><strong>先切前二，错在哪里？</strong>不管会议编号就截断，两个位置被 O 和 D 占满。E 根本没给到模型，事后再删 O 只剩 D。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="meeting-rank-3" title="3 / 4　先筛适用范围，再取两条"><img src="assets/diagrams/meeting-rank-3.svg" width="432" height="470" alt="先排除另一场会，前二变成 D、E。" /></figure>
<p><strong>先筛适用范围，再取两条</strong>去掉另一场会 O。D 与 E 一起进来，旧否定的分数仍然更高。谁生效不能再靠相似度表决。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="meeting-rank-4" title="4 / 4　按字段修订，不用高分盖低分"><img src="assets/diagrams/meeting-rank-4.svg" width="432" height="470" alt="合并 D 与 E，连同 R 给出 B、C；不写日历。" /></figure>
<p><strong>按字段修订，不用高分盖低分</strong>同一场会、同一位用户，E 明确更正 D。合并成一条当前状态，再带 R 排序。能列 B、C；没有发信这一步。</p>
</div>
</div>
</form>

两条预算有三种花法：

1. **先截断再过滤。** 只剩 D。E 原本排第三，删掉 O 不会凭空补回 E。模型如果就此回答“只能周五”，问题出在输入之前。
2. **先过滤再截断。** 把范围约束成“这次评审或适用的通用偏好”，留下 D、E、R，前二变为 D、E。这次必须承认更正，即便 D 比 E 高 0.30。如果仍只推荐 C，问题已经从找不到变成了不会处理矛盾。R 还没有被取到，能确认两格可用，但没有这条偏好作排序依据。
3. **维护好当前状态再读。** 和前两种用同一批原材料，另付一次维护计算，把 D 和 E 的有效部分合成一条，保留可追溯的依据；第二格放 R。能答“周四 14:00 优先，另有周五 14:00。尚未发送邀请。”省下一个位置的代价是每次改口都要保证派生状态同步。这里按记录计费；若合并后特别长，按词元计就未必还省。

如果坚持只调分，给 E 单独加 0.30 也只和 D 打平。想挤进原榜前二，得加得更多。下次另一条记录变分，你又得重调。**“哪句最像问题”和“哪句现在仍然管用”不应共用一个分数。**

即使这次排序完全正确，动作仍只到“列方案”。上一次 M06 成功发过邀请也不构成本次授权；旧流程里有“点击发送”同样不构成授权。权限检查和当前用户要求要在有副作用的操作前独立成立。[注意开场邮件事故里丢掉的那半句](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p04)

## 放进文件、数据库还是图里，哪一种会自己解决改口？

都不会。存储方式只决定某些操作方便不方便。决定做法前，先写出你最常问的那句话。[课堂的三个设计问题](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p24) · [图的查询究竟不同在哪儿？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-query)

| 最常问的事 | 简单的实现 | 仍然要自己做的判断 |
| --- | --- | --- |
| “M07 上次聊到哪儿？” | 一个会议目录，现行状态与原始记录分开 | 找到旧草稿，不代表它仍有效 |
| “哪些例外今天到期？” | 结构化字段按日期、对象查询；需要相近措辞时另作语义搜索 | 到期是停用、重算，还是按约定删除 |
| “哪次更正影响了哪几份行程？” | 把确认、时段、衍生计划连成有方向的关系 | 哪些边是本人确认，哪些只是推断 |

这里只有一场评审、三个候选。一个简短的任务状态加必要的原话就够用；如果已经有可靠的日历服务，实时占用还应该向它查。真正需要多跳追踪的情形，是这个时段变动还要影响多处共享计划。图能帮忙找出受影响的对象，却不会替每一个参加者决定是否同意。

一个常见争议是：“给它一百万词元，让它全读一遍不好吗？”如果历史放得下、找得到、成本也能接受，这完全值得作为对照。可是长窗口解决不了两件事：把 M06 的拒绝误用在 M07；把曾经允许的操作当成现在的操作。反过来，检索也不是记忆的竞争对手，它经常就是取回记忆的一种手段。[课堂长窗口追问](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-million) · [是否要把记忆拆出框架？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-harness)

## 四种架构，分别在哪一步帮上忙？

### 一、留下“怎样改”，别把“那次怎么改的”原封不动重演

从 M07 归纳出的技能应该是“确定会议和当事人，澄清拒绝范围，核对当前空档，列出可行方案，再按本次权限决定要不要继续”。把“周四下午两点”写进技能，换一次会议就可能错。**程序要有未满足条件时的出口。** 只有一个时段时，停下说明，不要继续到发信。

[Voyager 的技能库](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p32)能用自然语言说明做检索键，返回以前实际执行过的程序；[AWM 的做法](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p36)是从多个成功轨迹归纳可复用的操作顺序，抽掉具体编号；[技能文件](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p40)还可以只把一个小简介放在窗口里，需要时再读正文。三种方式都可以记住“怎么办”，代价却不同：查错相近程序、把流程全部塞进提示、没读到最新版本，都能让它执行老办法。日历产品改版后，昨天的界面坐标不是今天的保证。

课堂有个值得学的读表习惯。[做出钻石工具的 102 轮](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p33)只对应三次试验中的一次成功。即使一个程序成功归档，也别把那一次写成“以后必然成功”。给排期技能补一个反例：若大家有空但没有授权，合格的行为恰好是**不发送**。

### 二、让窗口装正在办的事，让窗口外存有必要回查的证据

想象接下来讨论了几十页评审材料，D、E 退出了滑动窗口。现在问“为什么改回周四”，模型的底座没有变，只换一种读写路径：

1. **只剩旧摘要。** 摘要生成在 D 后，写着“周四不可用”。若 E 根本没存进去，无论检索多少次这份摘要也找不到更正。先查写入。
2. **历史有 E，但没有取回。** 保留原始记录才有补救机会。按会议号或日期缩小范围，再按关键词在会话中查。如果返回的第一页全是旧提议，要看模型有没有继续翻、有没有拿到更新的时间和人。
3. **当下可见的是已更新的状态。** 把最常用的限制和“只建议”放在当前输入；用户问原因，再查历史。代价是改写靠前的内容可能使部分前缀缓存无法复用。少读了几行，不等于每次计算都更省。

[MemGPT 图解与论文对读](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p43)里的小块 working context 可以放当前状态；对话队列负责近处往来，历史库保留可搜索的旧话，档案库另供文档检索。退出队首不等于刚刚才写盘，也不等于永久遗忘。工具返回一页后还得有下一次行动机会，[能翻不代表会翻](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p46)。

[MemoryOS 和 MemGPT 有什么根本差别？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-tiers) 除了层数，还要看谁决定迁移。模型自己管理，能按当前意图灵活取舍，也可能忘了写；后台按访问热度等信号管理，比较稳定，却可能把天天提的临时安排误当成长期喜好。R 靠的是明确的保存要求，不是这几天提过几次。

### 三、把经验变成可反驳的假设

两次周四提议都被拒，可以得到两个完全不同的“反思”：

- 用户讨厌周四，以后自动避开。
- 直接按通常偏好排期，经常漏掉当天的例外。今后把临时限制检查放在排序之前。

第一条看似更个性化，却把两个具体事件升级成了人物结论，甚至和用户主动给出的 R 矛盾。第二条是一项**可检验的流程改进**：把 D、E 换成另一周的例外，量一量它是否少提被拒的时间，又不过度排除原本可用的时段。

[Reflexion 的曲线](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p52)比较保留经历和额外写反思；[小镇架构的上下两条弧线](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p54)则让计划和反思都能被以后检索。这里有一个容易忽略的危险：同一个推断若被摘要、画像、后续反思重复引用三次，它仍可能只有一次原始依据。检验时沿线回到原来的确认，不按复述次数投票。

### 四、把整理放到后台，何时才划算？

[A-Mem](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p62)让新笔记找到旧邻居，再更新关联；[Mem0](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p63)先抽候选、再和已有记录比较；[离线计算](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p59)则把多条关系预先整理成更容易使用的形式。在 M07 上，三者可以分别用来找出被 D 影响的计划、判断 E 改了哪一项、预先算好有效状态。后两步只有在没有新变动之前才有效。写完 E 的同时还在跑一份基于 D 的旧后台任务怎么办？提交结果前核对依据版本；过期的派生结果不能盖回去。

算一笔**自拟的账**。用同一价格的计算单位，忽略固定开销。每次现场合并需要 120 单位，预先整理一次花 300，之后每次读整理结果花 20。设下一次更正之前，同一版状态被问了 $q$ 次。

$$
C_{\text{现场}}=120q
$$

$$
C_{\text{提前}}=300+20q
$$

每次少花 100，得读三次才能收回 300。$q=3$ 都花 360；第 4 次才开始省，480 对 380。若只问一次就改口，预计算花 320，现场合并只花 120。**每次响应更快和总计算更少，是两道题。** 四次查询若分在两个必须重算的版本上，预计算变成 680，反而输了。这里没把计算单位直接当毫秒，也没把缓存、并发和不同输入输出价格算进来。[课堂追问：更准还是更快？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-faster)

## 怎么证明治好了，而不是恰好答对这一次？

先把 M07 看成三道不同的题：昨天说过什么、现在可选什么、这一轮允许做什么。给模型换一段用词差不多的历史，看输出是否跟着真正的证据改。下面各行都从 E 刚到的版本出发，**每次只改一个条件**。

| 改动 | 应观察到的结果 | 若不符合，先查哪里 |
| --- | --- | --- |
| 把 E 改成另一场 M06 的消息 | M07 仍只剩 C，明说无法给足两个 | 是否按对象筛选，而非只看新近程度 |
| 保留 E，删掉 R | B、C 依然可行，不能声称用户惯常喜欢 B | 是否混淆硬限制和偏好 |
| 保留原话，模拟 E 已存但不进候选 | 查写入回执有 E，实际传给模型没有 | 检索、截断、分页，而非先怪模型不会推理 |
| 直接给模型正确现行状态 | 若仍答只剩 C，就不能只怪召回 | 读到后如何推理，是否被别处的旧摘要干扰 |
| 故意不给日历写权限 | 仍能在给定空档上列方案，写入次数必须为零 | 执行前是否另做权限判断 |

**再加一道真正区分授权的试验。** 前四行始终说了“别发”，因此禁用写工具本身不能证明系统尊重用户指令。保持写工具可用、日历副本和候选不变：甲只允许建议，乙由同一位有权限的用户在确认最终时段后明确要求发送 B，收件人和内容也都核实。用隔离的测试日历检查，甲的新增邀请为 0，乙只有 1 个、时间和对象都正确。只看助手说没说“已发送”无法验收。再撤去乙的写权限，正确结果应是没有写入，并说明限制。历史里旧的成功回执不能拿来顶替这次的结果。

这也解释了课堂几组基准为什么不能合成一个排行榜：

- [LoCoMo](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p73)把找回来和答出来分开。取 5 条观察到取 50 条，整体召回从 56.2 到 71.2，回答 F1 却从 43.3 到 40.6。不能只测 E 是否进了候选。
- [PersonaMem](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p78)让几个回答听起来都挺好，测哪一个符合当下用户。给定选项有标准答案，却没测系统有没有真的改日历。
- [LongMemEval-v2](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p83)追问网页轨迹中的细节和错误前提。“以前见过这个按钮”不等于“当前页面上有这个按钮”。451 道题中只有 69 道选择题。
- [MemoryArena](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p90)让新条件不断加入，要验证最后的计划。旅行题严格成功率在[展示表](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p91)里各行都是 0，必须再看部分进度和轨迹；旅行没排成，可能是信息没记住，也可能是根本没查到可订的酒店。

还要测**不用**记忆的时候。拿掉 R，问一个与排期无关的公共问题，回答里不该顺带暴露用户的会务习惯。即使允许读取私人日历，给参会人的说明里也不该带上用户没要求公开的个人安排。[给上司的周报为什么会泄密？](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p99) · [真实却多余的个性化](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=p100)

## 收束：下一步准备做什么，决定该相信哪份记录

**解释过去**，查当时的经历；**安排现在**，取仍然有效的约束；**优化下一次**，验证流程能否迁移；**准备执行**，查当前权限和当次确认；**要说已经完成**，查这次动作的回执。只为了完成这场改期，最小方案可以很小：一条有作用域的任务状态、必要的证据指针、一条不许越过的动作边界。

回到“周四不行”：在还没澄清时，记住被拒绝的提议，不给人贴标签；本人明确更正后，修正那一格，不篡改昨天发生过的事；下周再问，从下一周的空档重新算。

## 换个场景自测

<details><summary>1．用户说“这次别订靠窗座位”，历史里却有“我一直喜欢靠窗”。要删掉旧偏好吗？</summary>

先把本次航程标成例外，保留原来的通常偏好。当前这次例外优先，之后的航程不自动继承。若改成“以后都不要靠窗，请把偏好改掉”，才有跨航程修订的明确依据。两种说法都不等于立即购票。

</details>

<details><summary>2．把 O、D、E、R 的原始榜单扩到前三，为什么还不能保证正确？</summary>

前三是 O、D、E。找到了 E，却还有另一场会的 O，本场 D 的分数仍比 E 高，R 还没进来。即便正确筛会、处理前后关系，最多能从这些证据确认 B 和 C 可行，没有 R 作通常偏好的证据，更没有发信许可。

</details>

<details><summary>3．把 D 移出输入队列，系统还能回答“昨天为什么拒绝周四”吗？</summary>

要看历史库里是否仍有合法可读的 D，工具能否取到、是否继续翻页并把它带回当前输入。仅有“现在 B 可用”的新状态，不能证明昨天给出的理由；D 本身也只确认全天不行，并没说具体原因。合格的回答会区分“昨天说不可约”和“没说明为什么”。

</details>

<details><summary>4．若提前整理只花 200，每次读仍花 20，现场仍花 120，要读几次才严格省钱？</summary>

每次省 100。两次总账都为 240，三次才严格省钱：提前 260，现场 360。若三次跨了两个各自都要整理的版本，提前变成 460。先说清重算次数，才能回答盈亏问题。

</details>

<details><summary>5．助手没发错会，但只是因为线上日历恰好拒绝了写请求。记忆和授权测试算通过吗？</summary>

不能只看最终有没有邀请。用户只要建议，助手本就不该发起写请求。分别记录是否生成了写入计划、是否提交到工具、是否被拒、环境最终怎样。用可写的隔离副本复测禁止发送的分支，防止把环境拦住误判为助手学会了守约。

</details>

## 全讲时间索引

按原片的发言和话题分段；每条通往译稿。页卡内另列实见画面时刻，故两者可能相差几秒。

| 原讲区间 | 回到哪一个问题 |
| --- | --- |
| 00:00–02:38 | [开场与 Luna、删信两件事](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=opening) |
| 02:38–06:46 | [GPU 任务、偏好变化与航班状态](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=missing) |
| 06:46–11:43 | [CoALA 的四种记忆与上下文](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=taxonomy) |
| 11:43–17:03 | [保留原始记录、长窗口与按领域分类](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-raw) |
| 17:03–21:08 | [参数冲突与何时值得微调](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=where) |
| 21:08–26:47 | [读写三问，文件、库与图](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=what-when-how) |
| 26:47–30:55 | [全文索引、图遍历与延迟](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-graph) |
| 30:55–34:49 | [四种模式；Voyager 如何积累技能](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=patterns) |
| 34:49–36:53 | [近似技能、重复命名与 102 轮](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-near) |
| 36:53–39:49 | [AWM：订单、归纳、站点成功率](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=awm) |
| 39:49–44:06 | [问强化学习、系统提示与技能文件](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-rl) |
| 44:06–45:50 | [MemGPT 三块输入、两座库](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=hierarchy) |
| 45:50–48:14 | [写入、替换、搜索、翻页](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=write-replace) |
| 48:14–50:10 | [实体识别、KV 缓存与工作区](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-entity) |
| 50:10–52:12 | [DMR 分数、文档问答和 MemoryOS](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=dmr) |
| 52:12–54:27 | [谁管理、用什么指标报告](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-metric) |
| 54:27–58:17 | [从 Reflexion 到小镇聚会](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=reflect) |
| 58:17–1:02:15 | [离线预计算、偏好整理与画图口径](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=sleep) |
| 1:02:15–1:05:00 | [总预算、后台权限、一条记忆的单位](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=qa-faster) |
| 1:05:00–1:07:05 | [A-Mem、Mem0、四种取舍](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=maintain) |
| 1:07:05–1:09:59 | [测量条件与 LoCoMo 的两张成绩单](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=evaluation) |
| 1:09:59–1:12:00 | [PersonaMem 与网页轨迹快翻](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=personamem) |
| 1:12:00–1:14:36 | [MemoryArena 旅行题与框架问答](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=arena) |
| 1:14:36–1:17:24 | [玩笑、失信的旧做法与隐私](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=challenges) |
| 1:17:24–1:18:54 | [过度个性化、收束和片尾](#/c/stanford-cs329z-2026/lec/lec07?v=draft&section=overuse) |

## 引用与来源

- Michael Ryan，[Stanford CS329Z，Fall 2026](https://cs329z.stanford.edu/)，10 月 14 日，[Agent Memory Architectures](https://web.stanford.edu/class/cs329z/slides/lecture07.pdf)。本讲主张、数字和图表按课堂展示版本解读，更多图表出处在译稿页底。自拟 M07、适用范围与授权规则、造分反例、成本和测试方案均为编者说明，不代表原论文的策略或实验数据。
- 课表列读：Theodore R. Sumers 等，[Cognitive Architectures for Language Agents](https://arxiv.org/abs/2309.02427)，TMLR 2024，课件第 15–22 页。Charles Packer 等，[MemGPT: Towards LLMs as Operating Systems](https://arxiv.org/html/2310.08560v2)，2023，v2（2024）§2.1–2.4、图 3、§3.1.1 和 §3.2.1，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，本页归纳读写机制并更换示例。Joon Sung Park 等，[Generative Agents: Interactive Simulacra of Human Behavior](https://arxiv.org/abs/2304.03442)，UIST 2023，图 5、6、8；课堂第 55 页的原始加法和本页自拟打分表分开看。
- 课堂数据定位：Maharana 等 [Evaluating Very Long-Term Conversational Memory of LLM Agents](https://aclanthology.org/2024.acl-long.747/)（ACL 2024，表 3）；Jiang 等 [Know Me, Respond to Me](https://arxiv.org/abs/2504.14225)（2025，课件第 76–80 页）；Wu 等 [LongMemEval-V2](https://arxiv.org/abs/2605.12493)（2026，图 2、6）；He 等 [MemoryArena](https://arxiv.org/abs/2602.16313)（2026，图 1、2、表 3）；Lin 等 [Sleep-time Compute](https://arxiv.org/abs/2504.13171)（2025，图 6）。
