---
source: John Yang · Stanford CS329Z · Fall 2026 · Coding & Software Agents
video: Stanford Online · kx6314HoVPI · 1:22:31
license: 独立学习笔记；书架项目、七轮实验、候选与分帧为本站自拟。课件、原讲及论文各归原作者。
---

# 同一个模型，为什么一套工具能修好，另一套只能找到错？

书架上有 20 篇笔记，每页 10 篇。点进第 3 页，空的。你让两个智能体修复。它们用**同一个模型，甚至先后想到了同一个错误改法**。七轮后，一个交出了能通过检查的补丁，另一个刚发现自己的改法不对。你会给后者换模型，还是换一个搜索框？

**一分钟结论：** 编码智能体把“写出候选”变成“观察环境以后再决定”。模型选动作，接口决定这个动作有多大、能看见什么，运行时才改变文件。评测则另问：交出的结果在什么条件下算对？一个很小的接口差别，就可能用掉最后两次本来能拿来纠错的机会。[先看空回执造成的十轮误判](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=silent-output)

## 问题单：最后一页到底存不存在？

下面是一座**自拟的本地小仓库**。除了明说为课堂或论文数据的地方，所有路径、调用次数、回执与候选都只属于这个算例。

> 列表和导出共用页数函数。恰好装满最后一页时，两边都会多出一张空白页。修正页数；有零头时不能丢笔记，空书架仍为 0 页。不要改每页容量或页面样式。

输入 `n` 是非负整数，`size` 是正整数。界面只是最先暴露故障的地方。若把“下一页”按钮藏起来，导出仍会多出一张纸。反过来，如果第一次搜索只把界面代码发给模型，让它一次生成补丁，答错也可能是**输入里就没有公共实现**。[回看一次检索为何无法改口](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=one-shot)

先写下验收的理由，而不是只记 `20 → 2`。设每页放 `size` 篇，把 `n` 除成整商 `q` 和余数 `r`。

- 前 `q` 页都能装满。`r = 0`，到这里就结束，包括 `n = 0` 的情况。
- `0 < r < size`，最后还要一页，且只要一页。

因此可以写成 `q + (r > 0)`，在 Python 里也可以直接写 `(n + size - 1) // size`。后一个写法为什么行？把 `size - 1` 加到余数上：原来是 0，仍不足一整页；原来至少为 1，就恰好多进一位。这里假定使用 Python 整数，不需要先转浮点数。

| 篇数，每页 10 篇 | 整商 | 余数 | 应有页数 |
|---:|---:|---:|---:|
| 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 |
| 20 | 2 | 0 | 2 |
| 21 | 2 | 1 | 3 |

这是两种规格的区别。四行样例能排除不少错误；商和余数的论证则覆盖所约定的所有整数。只给第一条报错，不告诉你空书架和零头，根本不能唯一决定算法。[从倒序的两种规格看归纳和演绎](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p15) · [三对样例怎样筛选表达式](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p18)

## 花一轮得到什么？先把七轮逐笔记账

安排一次纸上对照。每轮允许发出**一个动作并收到它的回执**，搜索、翻一项、打开、编辑或运行一组本地检查各算一轮。预算用尽就提交现有差异，收集差异不另收费。两边都从同一份修前项目开始，只能在本地副本读写和运行检查。先固定策略，让工具差异可计算，不假装模型在真实运行中每次都会作出同样选择。

第 1 轮，两边都运行同一复现，看到 `page_count(20, 10)` 得到 3。第 2 轮，都用同一个名字 `page_count` 查询。结果按以下固定顺序排列：

| 序号 | 命中 | 它能告诉我什么？ |
|---:|---|---|
| 1 | `docs/shelf.txt` | 术语说明 |
| 2 | `shelf/listing.py` | 列表调用它 |
| 3 | `shelf/export.py` | 导出也调用它 |
| 4 | `shelf/paging.py` | 真正定义它的地方 |
| 5 | `tests/test_empty.py` | 空列表原来就有检查 |

**逐条接口**首次只给第 1 项和周围源码，之后每轮向后翻一项，读到定义就能直接改。**摘要接口**先给五行定位信息，再花一轮打开第 4 项。两边打开定义后都看到：

```python
def page_count(n, size):
    if n == 0:
        return 0
    return n // size + 1
```

模拟一个常见误判：两边都先删掉最后的 `+ 1`。都用 `0、20、21` 做检查，发现反例才肯改成向上取整，再跑同一组。先猜：**第一次出现新证据时，各剩几轮？**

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

<form class="rag-reel" id="paging-trace" tabindex="-1" aria-labelledby="paging-trace-title">
<div class="rag-toolbar">
<strong id="paging-trace-title">同一底模，七轮能不能交卷？</strong>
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
<figure class="diagram" id="paging-trace-full" title="自拟案例 · 一轮的去向"><img src="assets/diagrams/paging-trace.svg" width="432" height="484" alt="逐条查看第 7 轮才发现错误；摘要查看第 5 轮就发现，同样七轮足够修正并重测。" /></figure>
<p><strong>同是七轮，交出两种状态</strong>逐行横着看。两边都先犯了一个合理的错误，差别在于看到这个反例后还剩几次行动。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="paging-trace-1" title="1 / 5　确认故障"><img src="assets/diagrams/paging-trace-1.svg" width="432" height="484" alt="第一轮，二十条、每页十条，两边都错误地显示三页。" /></figure>
<p><strong>第 1 轮：模型没有执行代码</strong>它请求运行旧函数。运行时返回 3，和应有的 2 冲突。仅凭这一步还不知道错在调用处还是公共实现。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="paging-trace-2" title="2 / 5　找到定义"><img src="assets/diagrams/paging-trace-2.svg" width="432" height="484" alt="到第三轮，左边只看到第二处命中；右边已经打开第四处的函数定义。" /></figure>
<p><strong>第 3 轮：两边看见了不同的代码</strong>左边逐条读到了一个调用者；右边先拿到命中列表，再按路径打开定义。相同的查询，多了直接选择的机会。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="paging-trace-3" title="3 / 5　先修整数倍"><img src="assets/diagrams/paging-trace-3.svg" width="432" height="484" alt="第四轮右边试用整除，左边还在看调用；第五轮右边看到二十一条只算两页，左边刚找到定义。" /></figure>
<p><strong>第 5 轮：反例改变下一步</strong>右边的新测试证明“永远去掉加一”也不对。左边刚读到函数本身，还不知道这个改法会怎样。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="paging-trace-4" title="4 / 5　用掉最后两轮"><img src="assets/diagrams/paging-trace-4.svg" width="432" height="484" alt="右边第六轮改为向上取整，第七轮三项全过；左边到第七轮才发现整除少算最后一页。" /></figure>
<p><strong>第 7 轮：能否根据新证据改主意？</strong>右边对 0、20、21 条分别得到 0、2、3。左边也发现 21 条时漏了一页，却没有轮数再改、再测。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="paging-trace-5" title="5 / 5　核算差额"><img src="assets/diagrams/paging-trace-5.svg" width="432" height="484" alt="左边还要一次改动和一次重测，共九轮；右边用七轮完成。" /></figure>
<p><strong>差额是两次动作，不是两次推理错误</strong>同样两次修改、两次测试。定位用去四次动作和两次动作。若改成直达定义的查询，谁先读到就可能反过来。</p>
</div>
</div>
</form>

把“读到定义的名次”记作 `r`。复现花 1 轮，两次编辑和两次测试花 4 轮。逐条看定位花 `r` 轮，共 `5 + r`；摘要后打开固定花 2 轮，共 7 轮。本题 `r = 4`，所以是 9 对 7。第 5 轮与第 7 轮，两个系统先后收到**完全相同的反例**，却分别还剩 2 轮与 0 轮。

这个结论很容易被推翻。只要模型一开始就改搜函数定义而不是所有同名文本，让目标排第一，逐条看只需 6 轮，反而更快。若摘要里只有文件名，无法看出哪个是定义，右边也未必一次选对。动作少不意味着令牌少、时间短或账单低，五行摘要比一行命中更贵也完全可能。[课堂的 1/15 搜索案例](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p59)

## 一次编辑，实际发生了几件事？

沿着摘要那条路，把最后四个动作展开。**用后一个状态验证前一个动作**，不要用模型写得多自信来代替检查。

| 轮 | 模型提出 | 运行时做了什么，下一轮能看见什么 |
|---:|---|---|
| 4 | 先试 `n // size` | 只替换最后一行。静态检查通过，回显现行代码；这仅说明能写入 |
| 5 | 检查 0、20、21 | 实得 `0, 2, 2`。第三项应为 3，显示反例和差值 |
| 6 | 换成向上取整 | 仍只改返回式。回读确认当前文件是新版本，原有空值分支不动 |
| 7 | 重跑同组三项 | 实得 `0, 2, 3`。这三项已通过；没跑过的调用路径不能写成“已验证” |

最终差异只需一行。保留空值分支虽有冗余，但这次不必顺手重构。

```diff
-    return n // size + 1
+    return (n + size - 1) // size
```

若第 4 轮的修改根本没落地，后面就不该沿着这张表走。下面三类故障都可能被一句“工具没输出”盖住：

1. **动作被拒。** 例如行号范围多覆盖了一行，拟改结果无法解析。报出原片段、拟改片段和“未写回”，下一步重新定界。静态检查只拦得住部分错误；它抓不住算错页数。[看编辑器的两种回执](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p58)
2. **动作执行，标准输出为空。** 先看执行状态、再读目标位置。成功但安静与从未执行不是一回事。不要自动重复有副作用的动作。[看课堂怎样解释沉默](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=silent-output)
3. **文件已经改对，模型读的却是旧观察。** 日志里保留审计记录，送给模型时明确区分修前和现行版本，必要时折叠旧输出。删除整段失败历史也有代价：模型可能再忘掉 `21` 这个反例。[回看关于记忆的两种理由](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=history)

这样就能把常混用的词拆开。**底模**根据当前输入选动作；**ACI** 定义可用动作、参数和回执；**脚手架**还负责调度、限额和下一轮历史；**运行时**在给定权限内真正执行。老师把中间两层常合称为接口。用户眼前的按钮、插件、撤回与审阅视图，则又是一层。叫同一个产品名，不足以说明到底换了什么。[看 ACI 图](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p56) · [看 Claude Code 的口述边界](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=simpler)

## 要不要把“先搜、再改、再测”写死？

如果只有一次交互机会，尽量让第一次检索就包含定义和调用者。这是基线的优点：成本上界好算。缺点是第一批文件错了，就没有机会因为 `21 → 2` 再改主意。若允许反馈，接下来要选的是**把决定权放在哪里**。

| 从书架问题出发 | 哪个决定由谁做 | 仍可能在哪里失败 |
|---|---|---|
| [AutoCodeRover](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p66) | 外层规定先取上下文、再生成；两段各自能回头 | 判断材料已足够时，公共实现仍可能不在其中 |
| [Agentless](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p68) | 先缩到文件、函数、位置，再产候选和复现，按流程筛选 | 一开始排除 `paging.py`，后段只能在错处精修 |
| [SWE-agent](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p56) | 模型自己决定先看报错还是先搜，接口提供合适的读写动作 | 可以先做有效诊断，也能把预算全花在翻页上 |
| [OpenHands](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p67) | 决策器读事件流，运行时另接终端、浏览器等 | 看见“第 3 页”截图，不代表已查到导出路径 |
| [SWE-Search](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p69) | 保留“改界面”和“改公共函数”等分支，用新证据评估、回退 | 验证器若只看按钮，多分支只会更努力地找隐藏按钮的办法 |

这张表是把不同思想搬进同一仓库，不是几套产品在这里跑过的成绩。OpenHands 的平台层和规划策略甚至可以组合，不能当作互斥的五种模型。

有一条看似矛盾的趋势：早期要特意造查看器，现在 [mini-SWE-agent](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p70) 又回到很少的通用动作。模型如果已经会自己查定义、选片段，接口就不必替它安排每步。[Live-SWE-agent](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p71) 再走一步：若反复做同一组检查，可以在隔离副本内临时写个检查函数。把五步封成一步减少的是交互次数，底下的执行成本和权限要求并未消失。

## 成功地生成过，为什么还是交不出去？

书架问题还有一个陷阱：如果选择器只能看到用户报告的 `20 → 2`，花钱生成更多候选，会不会有用？比较下面四种**完整实现的行为**。B、C 是另两条假想分支，不是上面那条轨迹真的改过的代码。

| 候选 | 规则 | 会骗过哪种检查？ |
|---|---|---|
| A | 整商 `n // size` | 只测非负整数倍都对；遇到零头少一页 |
| B | 不管输入都给 2 | 恰好撞中用户给的例子 |
| C | 正确向上取整，但整个函数规定至少一页 | 所有非空例子都对，空书架不对 |
| D | 向上取整，空书架为 0 | 满足题设的整数输入约定 |

先从这四份里**等概率、不放回**地取两份。评测者有 `0、1、20、21` 四项，选择器只有 `20` 一项，同分挑字母在前的。谁知道得更多，谁才有资格说“那份是对的”？

<form class="rag-reel" id="patch-choice" tabindex="-1" aria-labelledby="patch-choice-title">
<div class="rag-toolbar">
<strong id="patch-choice-title">先算抽中，再看交中</strong>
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
<figure class="diagram" id="patch-choice-full" title="自拟案例 · 候选与选择"><img src="assets/diagrams/patch-choice.svg" width="432" height="557" alt="四份候选只有 D 通过所有测试，任取两份有三对含 D；若只能看二十条的结果并按字母优先，六对中没有一对会交 D。" /></figure>
<p><strong>库里有答案，交出去的却不是它</strong>每张小票是从四份中抽两份。先查右边“含 D”，再查“实际交谁”。两列问的是两个问题。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="patch-choice-1" title="1 / 4　同一条旧例"><img src="assets/diagrams/patch-choice-1.svg" width="432" height="557" alt="四份候选在二十条时都得到二页，不能仅凭这一项认出正确的 D。" /></figure>
<p><strong>只给 20 条，四份都对</strong>先猜哪份补丁可以放心交。四行结果完全一样，按列表顺序挑第一份，并没有获得新的功能证据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="patch-choice-2" title="2 / 4　补入分界两侧"><img src="assets/diagrams/patch-choice-2.svg" width="432" height="557" alt="增加零条、一条和二十一条后，A 漏尾页，B 固定两页，C 空列表也算一页；D 四项都通过。" /></figure>
<p><strong>把其余三项放回去</strong>A 是整除，B 总报 2，C 把页数下限设成 1，D 是向上取整。现在只有 D 四项全过。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="patch-choice-3" title="3 / 4　穷举抽样"><img src="assets/diagrams/patch-choice-3.svg" width="432" height="557" alt="六种二选组合中 AD、BD、CD 含有 D，另三种都不含。" /></figure>
<p><strong>六个无序对子，三个有解</strong>从四份里不放回地选两份。只要包含 D 就算命中，所以这道题的 pass@2 估计为 3/6。此时还没选交付物。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="patch-choice-4" title="4 / 4　模拟选择"><img src="assets/diagrams/patch-choice-4.svg" width="432" height="557" alt="只看二十条并优先选字母靠前者时，含 D 的三对分别交 A、B、C，均未通过全部测试。" /></figure>
<p><strong>打破平局的规则把 D 淘汰了</strong>把选择器限制为只看 20 条，同分取字母靠前者。每个含 D 的对子都交了另一个。六次可能的选择，交对零次。</p>
</div>
</div>
</form>

这里不是在估真实模型成功率，只是把 [HumanEval 的公式](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p33)缩成一题的有限样本计算。共有六个无序对子，其中 `AB、AC、BC` 全错。所以：

$$
\widehat{\mathrm{pass@2}}=1-\frac{3}{6}=\frac12.
$$

可选择器在 `AD、BD、CD` 上分别交 A、B、C。它在这六个对子上**交对零次**。不要把“抽中”的 1/2 当成“交对”的 1/2。若按原规则一次拿到四份，甚至必定有解、仍交错。这里有三种不同的用钱方式：

- **让一条轨迹多走几轮。** 把第 7 轮看见的 `21 → 2` 用来纠错。这依赖模型能从反馈中学到东西，曲线也可能走平。[比较 Bash 与 SQL 的轮数曲线](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p41)
- **多生成候选。** 提高候选池覆盖好解的机会。没有独立证据，更多样本不能替你完成选择。[看树搜索如何在分叉处回头](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=choose-candidate)
- **改进选择。** 用公开规则自造检查。补 `21` 排除 A 和 B，再补 `0` 排除 C，三个含 D 的对子就都能选到 D，不需要偷看隐藏测试。若裁判直接告诉模型“上次答错”，那是改变了可见信息，不只是多花计算。[老师对 Try Again 的自我质疑](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=retry-signal)

## 如何判断应该改界面，还是换模型？

先定一个可被推翻的解释：**逐条检索让晚出现的定义太迟进入上下文，留不出纠错轮数。** 这比“摘要更智能”具体得多。看真正的实验时，先按每一行到底改了什么来读。

| 固定 GPT-4 Turbo | 对比 | 结果能说明什么 |
|---|---|---|
| 完整 SWE-bench，2,294 题 | 一次 RAG 1.31%，SWE-agent 12.47% | 整套系统差 11.16 个百分点，不能归给搜索框 |
| Lite，300 题，只换搜索 | 逐条 12.0%，常规 Shell 搜索 15.7%，摘要 18.0% | 摘要比逐条高 6.0 个百分点；300 题上约相差 18 道的量级 |
| Lite，改查看窗口 | 30 行 14.3%，100 行 18.0%，整文件 12.7% | 同时存在信息不足和输入过多的风险，“多给一些”不是单调的 |

[全系统与费用](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p61) · [各部件的消融与论文表号](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p62) · [为何要重复主实验](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=qa-runs)

**不要把 18 当成新增解决的确定题数。** 两套系统可能各自有独胜。举个自拟小实验：同十道题，摘要解六道、逐条解四道，共同解三道。那摘要独胜三道，逐条独胜一道，还有三道都没解。净增两道，真正最值得对读的却是四对有分歧的轨迹。

要检验刚才的解释，可以这样安排：

1. **同一个仓库快照，同一批题。** 固定底模版本、采样规则、权限、预算和最终判分；把查询与命中顺序记录下来。只替换逐条或摘要呈现。若还要换模型，就做“两个模型各跑两种接口”的交叉比较。
2. **看首次分歧，不只看最后胜负。** 第几轮看到公共定义？第几轮得到能推翻初稿的反例？当时还剩多少动作、多少令牌和钱？按目标排位分组，抽查独胜和双败。只画成功者的动作分布会漏掉在搜索里耗尽的轨迹。[读左图与右图不同的分母](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=p63)
3. **故意让假说冒险。** 分类做两个对照：把定义提前到第一项；或把七轮放宽到九轮。按本例，第一种让逐条更快，第二种让逐条也能修完。若真实记录里两边同轮看见定义，差距仍大，先去查接下来的定位、编辑失败与错误恢复，别继续把原因归给翻页。
4. **把过程记录和奖励分开。** “建了一个文件”可能是在复现，不是乱逛；“写了很多说明”也可能只是凑行数。为了看懂失败而记录动作，并不要求每次动作都发分。[多轮奖励与客服数据库的问答](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=qa-reward)

这里和[第 16 讲](#/c/stanford-cs329z-2026/lec/lec16?v=notes)的分界很具体。第 16 讲追问一张判分单究竟保证了什么。这里**先把判分单钉住**，问两套系统为什么在收到完全相同的失败证据之后，只有一套还有机会利用它。再换判分规则，前面的胜负就未必还是同一场比较。

## 如果把题目再往外推一步

同一座书架，可以出四道彼此不同的题。把评测课里的请求、环境、停止条件、判分者四项填回来，会发现仅仅换一个名词根本不够。下面是编者对照，不是老师在屏幕上另列的一张四元组表。

| 改变的题目 | 在哪里做、什么时候交 | 最后看什么 |
|---|---|---|
| 补一个页数函数 | 给签名与需求，生成一次就交 | 在未见输入上执行，不能靠文本像参考解 |
| 修书架的问题单 | 给修前仓库，可观察和改动，七轮或主动结束 | 收集实际差异，在独立环境检查列表、导出与已有行为 |
| 做一份可打印目录 | 给笔记和版面要求，可运行排版程序，交成品即停 | 检验每篇出现一次、没有空白尾页、成品可读，不能只测函数 |
| 不给问题单，做一次维护巡检 | 给获准的副本、检查范围和时间，交候选问题与修订 | 独立复现，查误报和附带改动；不能要求它猜到未写明的产品偏好 |

从第三行开始，代码只是制作手段。如果打印程序另外插了一张空白页，`page_count` 完全正确也会交出错误成品。到第四行，挑哪件事值得做也成了任务的一部分；会诊断不等于获准自行上线。[代码通往作品](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=artifacts) · [撤掉问题单的前提](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=initiative)

**决策顺序：** 找不到定义，先看检索位置和每次回执；找到了但没改成，查编辑约定和运行时状态；有反例却没机会用，查预算；有好解却没交出去，查选择器。以上条件都相同，模型仍稳定地误解余数或拒绝调整，才有理由把换底模或训练列为主要对照。

## 迁移自测

<details><summary>把上限改为 8 轮，逐条接口第 8 轮刚写入向上取整。基准会不会通过？报告能写“已重测”吗？</summary>

本例耗尽就交现有差异，若写入成功、评测只查这里规定的行为，外部评分可以通过。不能声称智能体已重测；第 9 轮才有自己的重测回执。若规则改成必须显式提交才能评分，停止条件变了，结果也要重算。

</details>

<details><summary>搜索结果 51 条，工具没给名单。应该把查看窗口从 100 行改成 400 行吗？</summary>

按 SWE-agent v1 这不是查看窗口问题。超过 50 条命中要缩小查询，例如只找定义。打开文件以后，窗口大小才决定能看见多少行。若改用其他工具，先读它的返回约定，别猜空名单就等于零命中。

</details>

<details><summary>选择器在 20 之外只补测 21 条，同分仍取字母在前的。六种对子能交对几次？</summary>

A 给 2 页，B 也给 2，C 和 D 都给 3。AD、BD 会选 D，CD 选 C。没有 D 的另外三对不可能成功，所以交对 2/6。再补空书架，才能分开 C 和 D。

</details>

<details><summary>另一个模型用同一平台把题做对了，能证明事件流特别有效吗？</summary>

不能。底模也变了。固定模型，再换观察和历史组织方式；同时看关键反例何时进入上下文、是否过期。平台能接不同任务，是覆盖范围的证据，不是某个组件带来增益的对照。

</details>

## 全讲时间索引

以 Stanford Online 原讲为准，按讨论内容分段。分界用于定位发言，不等于精确翻页时刻。点问题可直接读对应课堂译述。

| 时间 | 回到课堂 |
|---|---|
| 00:00–07:22 | [定义与 ProgramBench：动作和观察怎样接起来？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=opening) |
| 07:22–13:40 | [规格与搜索：程序由谁补出？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=specification) |
| 13:40–19:58 | [从代码表示到写命令，为什么还不是智能体？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=naturalness) |
| 19:58–25:19 | [相似度为什么会选错阶乘实现？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=similarity) |
| 25:19–28:07 | [HumanEval：执行评分与 pass@k](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=human-eval) |
| 28:07–30:53 | [InterCode：把终端还给答题者](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=intercode) |
| 30:53–34:10 | [问答：结果奖励、过程奖励和客服订单](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=qa-reward) |
| 34:10–37:49 | [多轮的收益里有没有额外提示？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=retry-signal) |
| 37:49–43:17 | [面试之外：规模、定位和真实问题单](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=real-work) |
| 43:17–47:20 | [从固定检索到可设计的脚手架](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=recursive) |
| 47:20–53:51 | [空回执、编辑边界、检查与旧记忆](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=silent-output) |
| 53:51–56:25 | [主结果和接口消融的不同分母](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=ablation) |
| 56:25–58:09 | [问答：怎样区分改进与波动？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=qa-runs) |
| 58:09–1:00:19 | [先建文件还是先搜索？读轨迹](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=trace) |
| 1:00:19–1:04:52 | [谁排工序？AutoCodeRover 与 OpenHands](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=who-plans) |
| 1:04:52–1:07:44 | [Agentless 和多分支搜索如何选择](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=fixed-flow) |
| 1:07:44–1:13:58 | [模型吸收操作经验、极简循环与临时工具](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=simpler) |
| 1:13:58–1:15:31 | [模型卡时间线与后续 SWE-bench 变体](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=frontier) |
| 1:15:31–1:18:36 | [从终端修复走向数字作品](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=artifacts) |
| 1:18:36–1:20:04 | [模型研究与从零造仓库](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=research) |
| 1:20:04–1:20:48 | [怎样从防守角度读竞争性评测？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=safety) |
| 1:20:48–1:21:45 | [没有问题单，如何选要修的事？](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=initiative) |
| 1:21:45–1:22:31 | [研究机会与片尾](#/c/stanford-cs329z-2026/lec/lec18?v=draft&section=closing) |

## 引用与来源

- John Yang，[Stanford CS329Z · Fall 2026](https://cs329z.stanford.edu/)，11 月 30 日 Coding & Software Agents。[课件原页](https://web.stanford.edu/class/cs329z/slides/lecture18.pdf)第 5–11 页的交互，15–19 页的规格，29–41 页的评测，53–73 页的接口、系统与实验，75–84 页的新题型。本页以书架项目改写问题，未复制原图。
- John Yang、Carlos E. Jimenez、Alexander Wettig 等，[SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering](https://arxiv.org/abs/2405.15793v1)，2024，指定阅读 v1 §2–5，尤其是 §3 搜索及查看窗口、表 1 / 表 2 与图 4–5。论文中有分母和成本上限；七轮不是论文的配置。
- Xingyao Wang、Boxuan Li、Yufan Song 等，[OpenHands: An Open Platform for AI Software Developers as Generalist Agents](https://arxiv.org/abs/2407.16741v3)，ICLR 2025，指定阅读 v3 §2.1–2.2、§4 与 §4.1 表 2–3。两篇预印本标注 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)，这里对所列章节作中文解读，未复现实验。
- **编者自拟**：页数函数、小仓库、七轮对照、四候选组合、十题配对检验、迁移题和两组动态图。它们用于隔离决策与反馈，不是模型跑分或课堂原题。
