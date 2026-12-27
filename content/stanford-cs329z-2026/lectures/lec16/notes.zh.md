---
source: Stanford CS329Z · 2026 秋 · SWE-bench 团队炉边谈话与指定论文 v3
video: How SWE-bench Was Built · John Yang、Carlos E. Jimenez、Alexander Wettig · 1:22:20
license: 独立笔记、预约案例、审计数据与图均为编者自作；所引论文 v3 采用 CC BY 4.0。
---

# 一份补丁通过了所有测试，能交给读者用了吗？

图书馆有三个名额，登记顺序是 `A B A C`。同一个读者只能占一席。系统给出 `A B A`，C 却没排上。工程师递来一份报告：**本题三条测试全绿，基准也判了解决。** 你会先查模型，还是先查判题器？

**一分钟结论：** 真实 issue 告诉你当时哪里不对；历史 PR 提供一种被人接受的做法。把其中的测试和实现拆开，才有机会公平地判另一种写法。SWE-bench 的“解决”有精确边界：补丁能用，规定要修好的都修了，规定要保住的也都保住了。它不承诺规定本身完备。下面用同一个漏洞先让一份不完整的修复拿满分，再看这种错判能否颠倒两个系统的排名。

## 先把出题人的桌子和答题人的桌子分开

这是**自拟案例**，不是 SWE-bench 的原题。图书馆公开了这条问题单：

> 候补名单按登记顺序取前 $k$ 人。同一读者不论登记几次，只占一个位置；按第一次登记的顺序继续向后补足。不够就取实际人数。没有名额时仍返回空名单。

约定读者编号已经规范化，$k$ 是非负整数。旧实现直接取前 $k$ 条记录。后来维护者合并了一份 PR，里面有两样东西：产品代码改成**先按第一次出现的次序去重，再截取**；测试文件里多了“连续重复也能补足”这个例子。

| 手里的东西 | 能回答什么 | 不能据此断言什么 |
|---|---|---|
| issue 与修前仓库 | 要改变什么，旧行为是什么 | 哪个文件就是答案 |
| 人工修复 | 至少一种做法在当时被接受 | 其他写法都算错 |
| 测试改动和相关旧测试 | 哪些结果可以自动比对 | 用户只会遇到这些输入 |
| 业务规则 | 读者能否公平入选 | 现有测试已经覆盖了规则 |

做题时给问题单和修前仓库。**既不要把参考修复带进起点，也不要把 PR 新增的判题用例当成必给提示。** 评分者另有一份干净副本。两份副本都钉在同一历史提交，否则你可能在“最新主分支”上得到一张早被别人修好的满分卷。[课堂：为什么 issue 能与 PR 配对](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=issue-pr) · [画面：白板上怎样把题目接到环境](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=screen-board)

## 跑两次，先验题，再验答卷

先别让模型进来。把测试改动放进修前仓库，保留对应测试文件中的旧检查，同一环境只切换人工修复。每行的期望都由规则决定。

| 检查与名额 | 期望 | 修前实得 | 人工修后 |
|---|---|---|---|
| F：`A A B`，2 | `A B` | `A A` | `A B` |
| P：`C A B`，2 | `C A` | `C A` | `C A` |
| Z：`B A`，0 | 空 | 空 | 空 |

**F 是 FAIL_TO_PASS**：同一项检查修前失败、人工修后通过。它证明这套测试至少能看见一处改变。**P、Z 是 PASS_TO_PASS**：前后都应通过，用来防止修好一处、破坏另一处。这两个集合根据**参考实现**的两次运行预先确定，不能等看过候选结果，再临时决定漏了哪项可以不算。[两块白板为什么要并排看](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=screen-states)

现在回到没有人工修复的干净副本，放入同样的测试，换成模型提交的补丁。按指定论文附录 A.4，补丁在允许的格式修整后仍无法应用，或无法正常执行测试，记该题未解；日志中应有的测试缺失，也不能当作通过。正常执行时，这道题相当于一个与门：

$$
s=I_{\rm apply}\,I_F\,I_P\,I_Z
$$

这里每个 $I$ 只能取 0 或 1，分别表示补丁可用、对应检查有记录且通过。$I_P$ 只指本例中名叫 P 的那条。三条里过两条，不得三分之二分。跨题才算**解决率**：用解决的任务数除以规定的任务总数。[对照草图、成图和论文计分](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=screen-tests)

有个容易混淆的先后次序。**造题时**若环境缺了包，连断言都走不到，就没证明 F 能从失败变成功；先修环境或剔除坏题。**评卷时**不能看见模型弄坏了运行就把该题移出分母。若怀疑评测服务本身故障，单独记录，回放已知对照后按预定规则处理。不能只重跑自己喜欢的失败。[旧依赖和“未定义”](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=environments) · [名字太长还是路径太长？](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=screen-conda)

## 哪两份补丁会一起拿满分？

对同一道题独立交四份改动，假设都能应用，测试也都实际执行。先盖住表的后两列，自己算。

| 候选做法 | F 实得 | P 实得 | Z | 题分 |
|---|---|---|---|---|
| 甲：先截取再去重 | `A` | `C A` | 空 | 0 |
| 乙：编号排序去重再截取 | `A B` | `A B` | 空 | 0 |
| 丙：只合并相邻重复再截取 | `A B` | `C A` | 空 | 1 |
| 丁：只收没见过的人，满额即停 | `A B` | `C A` | 空 | 1 |

甲删掉重复，却没补位；乙补了位，却悄悄按编号重新排了队。丁一开始先处理 $k=0$，其余时候从左到右扫，遇到新编号才发号，不必像参考实现那样先建完整名单。评分接纳丁，恰好说明**测试行为比对照代码文本更宽容**。

问题在丙。现有三条检查里，重复的编号总是挨在一起。把一个 B 插在两次 A 中间，拿回开头的 `A B A C`，令 $k=3$。这条新检查叫 H，先不加进旧基准。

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
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="queue-trace" tabindex="-1" aria-labelledby="queue-trace-title">
<div class="rag-toolbar">
<strong id="queue-trace-title">第三席给谁？两种去重办法</strong>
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
<figure class="diagram" id="queue-trace-full" title="候补名单 · 自拟反例"><img src="assets/diagrams/queue-trace.svg" width="432" height="440" alt="同样的四次登记，谁占了第三席？。只看相邻记录的丙把第三席又发给了 A。丁记得已经入选的人，跳过第二个 A，把位置留给 C。" /></figure>
<p><strong>同样的四次登记，谁占了第三席？</strong>只看相邻记录的丙把第三席又发给了 A。丁记得已经入选的人，跳过第二个 A，把位置留给 C。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="queue-trace-1" title="1 / 4　第一条 A"><img src="assets/diagrams/queue-trace-1.svg" width="432" height="440" alt="第一席给 A。两种方法都发号。丙只记上一条是 A；丁把 A 加进入选集合。" /></figure>
<p><strong>第一席给 A</strong>两种方法都发号。丙只记上一条是 A；丁把 A 加进入选集合。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="queue-trace-2" title="2 / 4　第二条 B"><img src="assets/diagrams/queue-trace-2.svg" width="432" height="440" alt="第二席给 B。B 和上一条不同，入选集合里也没有 B。两边都还剩一个位置。" /></figure>
<p><strong>第二席给 B</strong>B 和上一条不同，入选集合里也没有 B。两边都还剩一个位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="queue-trace-3" title="3 / 4　第三条 A"><img src="assets/diagrams/queue-trace-3.svg" width="432" height="440" alt="上一个是 B，但 A 已经来过。丙只和 B 比，错误地发完最后一个号。丁查到 A 已入选，不发号，保留一个空位。" /></figure>
<p><strong>上一个是 B，但 A 已经来过</strong>丙只和 B 比，错误地发完最后一个号。丁查到 A 已入选，不发号，保留一个空位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="queue-trace-4" title="4 / 4　第四条 C"><img src="assets/diagrams/queue-trace-4.svg" width="432" height="440" alt="同一席位的两种结果。丙的名单已满，C 无法入选。丁把最后一席给了 C。用 H 才能分开这两份旧测试的满分卷。" /></figure>
<p><strong>同一席位的两种结果</strong>丙的名单已满，C 无法入选。丁把最后一席给了 C。用 H 才能分开这两份旧测试的满分卷。</p>
</div>
</div>
</form>

分歧不在 C，是**第三条记录到来时**。丙只保存上一个编号，B 与 A 不同，就误以为又来了一个新人。丁保存已经入选的编号集合，知道 A 已经占位，等到 C 才发第三个号。于是旧判题器的两份满分卷，一份满足需求，一份不满足。

丁为什么能提前停？读完任意前缀，名单都恰好是这个前缀里按首次出现排序的前 $k$ 个不同编号。新编号只可能排在已有编号后面，所以一满就不会再变。若输入有 $n$ 条，以集合平均常数时间查重，最多扫描 $n$ 条，额外保存至多 $\min(n,k)$ 个编号。用更多记忆换来跨间隔查重；只存上一条虽然省空间，却丢掉了关键事实。

**增加 H 前再走一遍验题。** 修前取前三条得 `A B A`，人工修后得 `A B C`，H 是新增的 F 类。丙现在得 0，丁仍得 1。如果反过来强制要求“必须调用参考补丁里的内部函数”，又会错杀丁。一个检查太宽，另一个太窄。测试多一条并不天然更好。[课堂：天然测试与专门出题的取舍](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=verification)

## 即使每次都打出同一个分，排名也可能颠倒

把图书馆的四个独立 issue 组成一轮**自拟的小评测**。同一套环境、每题一次提交，X 和 Y 都答全部四题。先锁住所有提交，不再让模型重做。基准列是原测试判定；复核时请维护者只按预先约定的业务规则检查输出，并说明反例。

| 题目 | X 的输出 | Y 的输出 | 原判 X / Y |
|---|---|---|---|
| 1 候补去重 | 丙，只查相邻 | 丁，查所有已入选者 | 1 / 1 |
| 2 到点即失效 | 到点拒绝 | 到点仍允许 | 1 / 0 |
| 3 无人预约时返回空名单 | 空名单 | 空名单 | 1 / 1 |
| 4 按借阅数降序，平票任意 | 丢了一个并列项 | 全保留，同票按登记顺序 | 0 / 0 |

题 4 的原测试把同票顺序也锁死为按名称升序。举例，B、A 各借 5 次，B 先登记。题目允许 `A B` 和 `B A`，测试却只接受 `A B`。X 只交了 `B`，确实错；Y 交了 `B A`，不该错。先想想，如果我们只抽查红色的格子，会漏掉哪种问题？

<form class="rag-reel" id="verdict-flip" tabindex="-1" aria-labelledby="verdict-flip-title">
<div class="rag-toolbar">
<strong id="verdict-flip-title">不改一份提交，名次怎么换了？</strong>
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
<figure class="diagram" id="verdict-flip-full" title="复核四道题 · 自拟数据"><img src="assets/diagrams/verdict-flip.svg" width="432" height="458" alt="合计分数没变，赢家换了。旧规则把 X 的题 1 判对，又把 Y 的题 4 判错。两个系统合计仍是 5 分，但第一名从 X 变成了 Y。" /></figure>
<p><strong>合计分数没变，赢家换了</strong>旧规则把 X 的题 1 判对，又把 Y 的题 4 判错。两个系统合计仍是 5 分，但第一名从 X 变成了 Y。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="verdict-flip-1" title="1 / 4　冻结两组提交"><img src="assets/diagrams/verdict-flip-1.svg" width="432" height="458" alt="先按旧规则打分。X 在前三题得分，Y 在题 1 和题 3 得分。每列分母都是四个任务，不是每题的测试条数。" /></figure>
<p><strong>先按旧规则打分</strong>X 在前三题得分，Y 在题 1 和题 3 得分。每列分母都是四个任务，不是每题的测试条数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="verdict-flip-2" title="2 / 4　检查旧判的通过者"><img src="assets/diagrams/verdict-flip-2.svg" width="432" height="458" alt="题 1：找出一个假通过。给 X 的丙方案补测非相邻重复，原来的 1 改为 0。Y 的丁方案仍然通过，此时双方各得 2 分。" /></figure>
<p><strong>题 1：找出一个假通过</strong>给 X 的丙方案补测非相邻重复，原来的 1 改为 0。Y 的丁方案仍然通过，此时双方各得 2 分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="verdict-flip-3" title="3 / 4　检查旧判的失败者"><img src="assets/diagrams/verdict-flip-3.svg" width="432" height="458" alt="题 4：还给 Y 一分。保留完整名单、仅改变同票顺序，是题目允许的。Y 从 0 变成 1。X 少了一人，仍然是 0。" /></figure>
<p><strong>题 4：还给 Y 一分</strong>保留完整名单、仅改变同票顺序，是题目允许的。Y 从 0 变成 1。X 少了一人，仍然是 0。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="verdict-flip-4" title="4 / 4　同一批输出重新汇总"><img src="assets/diagrams/verdict-flip-4.svg" width="432" height="458" alt="两处相反的错误，互相抵消了吗？。总通过数确实仍是 5，但 X 从 3 降到 2，Y 从 2 升到 3。只比较总通过数看不出名次反转。" /></figure>
<p><strong>两处相反的错误，互相抵消了吗？</strong>总通过数确实仍是 5，但 X 从 3 降到 2，Y 从 2 升到 3。只比较总通过数看不出名次反转。</p>
</div>
</div>
</form>

原判 X 是 $3/4=75\%$，Y 是 $2/4=50\%$。复核时题 1 拿掉 X 的一分，题 4 还给 Y 一分。按业务规则，X 为 50%，Y 为 75%。**没有一个系统改动过一行代码。** 原判的总通过数和复核后的总通过数甚至都等于 5。只看总量，恰好把两种方向相反的错误抵消了。

八个判定里，原判与人工一致的有 6 个。若只看原判的 5 个通过，4 个真符合要求；只看 3 个未过，2 个真不符合要求。必须**两边都抽**。这是小例子的逐项核算，不是 SWE-bench 的错判率，也不足以推断总体排名。修订验收规则要另记版本，冻结补丁后对所有系统统一重判，不能挑个喜欢的赢家再改规则。[Carlos：90% 对谁有意义？](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=human-check) · [John：Verified 为什么是对齐工作？](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=verified)

### 一个检验稳定性，一个检验我们在测什么

- **稳定性**：固定候选、仓库和规则，对相同提交重跑，比较不同环境的判定翻转率。例如 20 份提交各跑两次，有 2 份前后不一致，是 $2/20=10\%$，不是 2 除以 40。重复生成新补丁会把生成波动混进来。
- **有效性**：挑选正反例，隐去系统名，请了解业务的人按问题单独立判断，再看分歧落在题意、测试、环境还是实现。即使刚才那套旧规则每次都给相同结果，两个误判也一个都不会自己消失。

[课堂把“降低方差”和“人认同结果”分开讨论](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-verifier)。如果两位维护者连平票时能否任意排都无法达成一致，先澄清需求，别让测例抢先替人做决定。若偏好本来就因人而异，则保留不同人的判断，另测能否随反馈修正。[最后一问：多轮互动与主观偏好不是一回事](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=last-interactive)

## 原始基准用什么证明这道题值得做？

**先看分母。** 真实并不等于没有筛选。指定论文附录 A.3 表 10 从 93,139 份 PR 过滤到 11,407 份候选，再留下 2,294 题。后一步约留下五分之一。没有配套测试、关联记录不清、历史环境无法复原的工作会被排除。库也不是等权，光 Django 就有 850 题。拿这套结果估计你团队处理所有工单的成功率，先要说明两边的任务分布为什么相近。[为什么不让三名研究者自己出完这些题？](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=verification)

**再看评测能不能响应一次有方向的干预。** 发布时约 2% 不足以说明题好，也好过完全找不到成功案例。最有启发的是固定模型，把“找哪些文件”先替它做了。指定论文中 Claude 2 在下面几种输入下的结果是：

| 输入给模型的文件 | 人工改过的文件全部被取到的题占比 | 解决率 |
|---|---:|---:|
| BM25，13k 上限 | 26.09% | 1.96% |
| BM25，27k 上限 | 39.83% | 1.87% |
| BM25，50k 上限 | 45.90% | 1.22% |
| 直接按人工补丁选文件 | 按定义选取 | 4.80% |

前三行读论文表 2 与表 3 的 **All** 行，最后一行读表 18。13k 到 50k，找全比例增加 19.81 个百分点，解决率反而降低 0.74 个百分点。多给上下文和更有针对性地选材是两件事。直接指对文件后，比 13k 高 2.84 个百分点。这不等于所有损失都来自检索：内容、长度一起变了，人工没改的调用方也可能提供必要信息。[课堂怎样解释这组对照](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=oracle) · [为何不要把表 5 和首发口径混报](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=two-percent)

**最后问：模型真的学会了，还是看过答案？** 初期分低只能反驳“所有模型都能直接背出来”，不能证明每道题都干净。若能确定训练截止点，就另取其后才出现、难度和仓库尽量匹配的题；检查是否有更早的等价修复，分开报告新旧题型。还得记录模型、可见文件、工具权限、每题费用和尝试次数。换了更大的预算或给了正确文件，就已经换了比较条件。[Alex 当年为什么担心数据太公开](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=memorization) · [发布帖里的三个百分数](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=screen-devin)

## 哪一环该用智能体，哪一环该留下人？

回到候补题。让一个智能体搭环境，另一个汇总失败日志，都可以节省劳动。可如果同一个系统看到题 1 红了，就把非相邻重复的检查拿掉，它交回来的绿灯恰好掩盖了你想测的东西。**环境修复与改写验收条件必须分开审阅。**

1. **第一题自己走通。** 记录起点、测试版本、修前和参考修后的日志。刻意送入甲、乙、丙这样的坏解，确认验证器知道怎么拒绝。只跑参考解，甚至识别不出一个永远说“通过”的裁判。[手工搭环境与 SWE-smith](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=automation)
2. **放大规模时保留回查路径。** 看板上不仅显示绿灯，还要能打开一题，查它到底装了什么、哪些检查真的跑了、哪些异常被“修掉”了。按错误类型抽样，别只看总进度。建环境、接工具、维护可复现的运行入口，往往比最初提出想法更花时间。[现场追问：Alex 会怎样做看板](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-workflow) · [排行榜背后的一年](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=maintenance)
3. **先隔离瓶颈，再改脚手架。** 找不到文件，给一次正确文件对照；给对文件还不会改，再看推理。改完却反复做同一动作，先查界面有没有把执行状态说清。换强模型后重新做有无这层工具的比较，同时记录调用次数、费用和失败类型，别把某一代聊天模型需要的提示永久保留。[为什么初版很重](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=harness) · [空输出引起的误会](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=silent)
4. **用户体验的问题要回到用户那里。** 若读者抱怨“总排不上”，要先查是重复占位、通知太晚，还是规则本身没有照顾到某类人。把反馈变成可重复的指标，是产品和研究角色共同的工作，不是模型生成一份评分细则就完成了。[同学纠正了 TPM 问题的落点](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=tpm) · [能合成哪些东西？](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-build)

Carlos 当年问超长窗口能让什么工作成为可能，结果做出的是今天很少被叫作“长上下文评测”的东西。换成图书馆，下一步也未必是把名单从四项扩成四万项。若读者在确认之前可以改变偏好，智能体是否会先澄清、允许撤销、按最新意愿处理？保留不可违背的规则，再单独观察多轮反馈。把用户的一次最终点击当成全程满意，仍然是在用一个方便取得的标签替代需求。[三人怎样把 2023 的问题带到 2026](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-2026) · [个性化和控制权](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=personalization) · [终端之外的评测](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=explore)

## 做决定前，先找最小的反例

- 参考补丁都不能稳定地让旧错消失，先修题。
- 候选修复和参考补丁长得不同，但行为符合约定，别拿文本差异判错。
- 通过者里有丙，补能区分相邻与非相邻重复的 H；失败者里有合法的并列排序，放宽无关约束。
- 规则和执行条件都可信，才比较模型、工具和成本。报告里写清分母与版本，别把一次通过许诺成上线可靠性。

## 自测：换一个地方，还认得出同一个问题吗？

<details><summary>1．F 和 P 都通过，Z 那一行根本没有出现。能不能给 1 分？如果 Z 一直在，是不是就证明不再漏人？</summary>

不能。Z 是预先确定的回归检查，缺记录不等于通过。即使三条齐全且全绿，仍可能是丙。加一条隔开重复的输入，例如三个名额、`A B B A C`，丙输出 `A B A`，正确结果为 `A B C`。

</details>

<details><summary>2．把去重集合改成只记最后两位读者。开头的 H 还抓得住吗？</summary>

抓不住。处理 `A B A C` 的第二个 A 时，它还记得 A。改成四个名额、`A B C A D`，第二个 A 到来时只记得 B 和 C，于是错误地发出第四个名额。能通过新增反例，仍不等于掌握了普遍规则。

</details>

<details><summary>3．四题实验里只修复平票检查，不加 H。排名怎样？如果只加 H 呢？</summary>

只修平票，Y 取回题 4，双方都是 3/4。只加 H，X 丢掉题 1，双方都是 2/4。两处一起改，Y 才反超。这个检验能分清两项改动各自做了什么。

</details>

<details><summary>4．模型在新题上掉分，已经证明它背过旧题了吗？</summary>

没有。可能换了语言、仓库、难度或依赖环境。先按这些条件配对，保持模型、工具和预算一致，检验旧题与训练材料是否重合。性能差是调查线索，不是记忆证据本身。

</details>

## 按问题回到课堂

下表沿官方录像的问答次序分段，时间取英语面板起点，片尾按播放器时长。末问原声不完整，可直接读[主持人复述](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=last-restatement)。

| 原片区间 | 课堂证据 |
|---|---|
| 00:00–02:34 | [开场与嘉宾分工](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=welcome) |
| 02:34–05:36 | [长窗口能把哪种真实工作带进来](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=context) |
| 05:36–07:48 | [问题单与专家改动为何成对](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=issue-pr) |
| 07:48–11:50 | [公开题、背题风险与后续分支](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=memorization) |
| 11:50–15:36 | [低分有没有信息，如何做文件对照](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=two-percent) |
| 15:36–19:58 | [办公室、规划笔记、白板与动手的起点](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=day-one) |
| 19:58–23:58 | [旧环境、未定义结果与自动安装](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=environments) |
| 23:58–24:47 | [手稿和成图之间，哪些判定变清楚了](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=sketch) |
| 24:47–28:10 | [采用现有测试还是找专家另写](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=verification) |
| 28:10–30:16 | [路径长度与八格终端](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=conda) |
| 30:16–33:54 | [从初次发布到 Devin 引发关注](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=release) |
| 33:54–37:48 | [社区维护与后续基线](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=maintenance) |
| 37:48–42:19 | [怎样从检索基线走到终端交互](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=harness) |
| 42:19–44:32 | [空输出与工具设计](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=silent) |
| 44:32–47:59 | [研究习惯和规划文档回翻](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=research) |
| 47:59–53:35 | [比加难度更值得测的能力](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=beyond) |
| 53:35–57:24 | [现场：哪些工作可由模型代劳](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-build) |
| 57:24–1:00:09 | [追问：批量监督与逐条复查](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-workflow) |
| 1:00:09–1:04:03 | [现场：哪些合作者有价值](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-roles) |
| 1:04:03–1:06:25 | [主持补充：Verified 的标注与对齐](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=verified) |
| 1:06:25–1:12:10 | [现场：验证裁判、稳定性和考试的类比](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-verifier) |
| 1:12:10–1:17:23 | [现场：2026 年的新问题、定制与电脑操作](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-2026) |
| 1:17:23–1:20:24 | [末问：开放、多轮的任务如何验](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=qa-open) |
| 1:20:24–1:22:20 | [主观性与个性化、致谢与片尾](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=subjective) |

## 引用与来源

- [Stanford CS329Z · Fall 2026](https://cs329z.stanford.edu/#schedule)，11 月 16 日嘉宾对谈。John Yang 主持，Carlos E. Jimenez 与 Alexander Wettig 参加。上表均指官方原片对应的中文译稿；[看发布方截图和解读边界](#/c/stanford-cs329z-2026/lec/lec16?v=draft&section=screen-devin)。
- 课表指定：Carlos E. Jimenez、John Yang、Alexander Wettig、Shunyu Yao、Kexin Pei、Ofir Press、Karthik Narasimhan，[*SWE-bench: Can Language Models Resolve Real-World GitHub Issues?*](https://arxiv.org/abs/2310.06770v3)，ICLR 2024。按 v3 [§2.1–2.3、图 2、表 1](https://arxiv.org/html/2310.06770v3#S2)、[§4.1–4.3、表 2–3](https://arxiv.org/html/2310.06770v3#S4)、[§5、表 5](https://arxiv.org/html/2310.06770v3#S5)、[附录 A.3–A.4、表 10、图 8](https://arxiv.org/html/2310.06770v3#A1.SS3) 与[表 18](https://arxiv.org/html/2310.06770v3#A3.T18) 选取数据，重组对照并计算差值。[论文许可 CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。
- 编者补充：图书馆业务、四份修复、四题双系统审计、重跑次数、所有图与分帧均为自拟教学示例，不代表发布方实验或真实用户数据。
