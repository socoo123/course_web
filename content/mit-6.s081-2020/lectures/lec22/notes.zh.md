---
source: MIT 6.S081 Fall 2020 LEC22；Lipp 等 Meltdown（2018）
video: Lecture 22 Meltdown · 90:47
license: 自主学习笔记；示意图为编者重绘
status: 机制提炼、推导与自测；课堂细节见中文译稿，论文评测见课程资料；未运行实验
---

# 第 22 讲 · 隔离必须约束信息流

**Meltdown 揭示的缺口是：处理器可以拒绝一次访问的最终结果，却已经让被拒绝的数据影响了后续可测状态。** 理解本讲的目标，是解释这两件事为什么不矛盾，并指出软件和硬件修复各切断哪一步。

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
.reading :not(pre) > code {overflow-wrap:anywhere}
.rag-reel {margin:1.45em 0; padding:1.2em 0; border-block:1px solid rgb(var(--line)); scroll-margin-top:4.5rem; container-type:inline-size}
.rag-toolbar {display:flex; align-items:center; flex-wrap:wrap; gap:.65rem; margin-bottom:1rem}
.rag-toolbar strong {flex:1 1 12rem; text-wrap:balance}
.rag-toolbar button[type=reset] {min-height:44px}
.rag-controls,.rag-frames {display:grid; min-width:0}
.rag-reel .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:4px}
.rag-frames .study-figure > button > span {font-size:13px; line-height:1.5}
.rag-frames .study-figure > button > span > span:first-child {overflow-wrap:anywhere}
.rag-reel .rag-frames p {line-height:1.8; text-wrap:pretty}
.rag-reel .rag-frames figure img {border-radius:10px}
.rag-frames > div > p {align-self:center}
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
.rag-reel:has([value$="-6"]:checked) {--from:25s}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys) {animation:var(--take,rag-run) 5s step-end calc(var(--at) - var(--from,0s)) var(--state,running)}
.rag-reel:has(:checked) :is(.rag-step,.rag-keys):last-child {animation-fill-mode:forwards}
.rag-reel:has(dialog[open]) :is(.rag-step,.rag-keys) {animation-play-state:paused}
@media (prefers-reduced-motion:no-preference) {
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:mit-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes mit-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
.reading .rag-reel :is(.rag-frames,.rag-controls,.rag-toolbar) {overflow-wrap:anywhere}
.rag-frames img {display:block;width:100%;height:auto}
</style>

## 1. 把隔离从“结果”推进到“观察”

此前的页表直觉是：用户没有权限，load 产生异常，秘密不会进入用户程序。这个推理默认只检查架构结果——寄存器、已提交的内存写入、异常控制流。

现在加入另一种观察：**相同的合法读取，耗时会不会依赖某个秘密？** 如果会，攻击者即使从未在架构层面完成非法 load，也可能逐步推断秘密。

<form class="rag-reel" id="same-answer" tabindex="-1" aria-labelledby="same-answer-title">
<div class="rag-toolbar">
<strong id="same-answer-title">两组请求被拒绝的平均耗时相同，能证明隔离成功吗？</strong>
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
<figure class="diagram" id="same-answer-full" title="全图 · 先看什么被平均掉了"><img src="assets/diagrams/same-answer.svg" width="480" height="366" alt="柱子的高度是该耗时出现的次数。两组各有四次，横轴都是耗时 1、2、3 格。这不是论文数据。" /></figure>
<p><strong>先看什么被平均掉了</strong>柱子的高度是该耗时出现的次数。两组各有四次，横轴都是耗时 1、2、3 格。这不是论文数据。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="same-answer-1" title="1 / 4　只给出架构结果"><img src="assets/diagrams/same-answer-1.svg" width="480" height="366" alt="两次都返回相同的错误，公开寄存器相同。若观察者只能看这些，就还没有发现差别。" /></figure>
<p><strong>只给出架构结果</strong>两次都返回相同的错误，公开寄存器相同。若观察者只能看这些，就还没有发现差别。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="same-answer-2" title="2 / 4　现在把耗时也算进去"><img src="assets/diagrams/same-answer-2.svg" width="480" height="366" alt="假设只有一个私有条件不同。甲耗时依次为 1、2、2、3 格，乙为 1、1、3、3 格。先在纸上各求一次平均。" /></figure>
<p><strong>现在把耗时也算进去</strong>假设只有一个私有条件不同。甲耗时依次为 1、2、2、3 格，乙为 1、1、3、3 格。先在纸上各求一次平均。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="same-answer-3" title="3 / 4　两组都得到 2"><img src="assets/diagrams/same-answer-3.svg" width="480" height="366" alt="把每组压成一个均值会丢失信息。即便精确知道均值相等，也不代表观察者无法区分两种分布。" /></figure>
<p><strong>两组都得到 2</strong>把每组压成一个均值会丢失信息。即便精确知道均值相等，也不代表观察者无法区分两种分布。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="same-answer-4" title="4 / 4　换一个问题就看见了"><img src="assets/diagrams/same-answer-4.svg" width="480" height="366" alt="图中的甲有一半样本恰好 2 格，乙一个也没有。这里是在构造反例；四次真实测量不足以认定差别稳定，更不能单凭差别认定原因。" /></figure>
<p><strong>换一个问题就看见了</strong>图中的甲有一半样本恰好 2 格，乙一个也没有。这里是在构造反例；四次真实测量不足以认定差别稳定，更不能单凭差别认定原因。</p>
</div>
</div>
</form>

<details><summary>把两个观察面放进同一张图</summary>

![架构回滚与缓存痕迹的信息流示意](assets/isolation-boundary.svg)

*编者概念图。上支路遵守异常与回滚语义，下支路仍可能把秘密带入正常测量结果；不是实际芯片结构。*

</details>

用编者自己的形式化表达：对两个只在秘密 $S$ 上不同的执行，如果公开输出相同，但攻击者能测的时间 $T$ 分布明显不同，就不能仅凭“寄存器结果一样”断言隔离成立。我们要关注的是信息能否流出，而不只是非法指令是否最终提交。

这不意味着处理器要在错误路径一发现异常就立刻报告。错误预测路径上的异常根本不该成为程序异常。真正需要的区分是：**异常交付可以延迟，秘密传播却不能因此毫无限制。**

换成更精确的检查：固定公开输入和初态，取两个不同的私有值 $s_0,s_1$。若希望耗时 $T$ 不额外传递有关它们的信息，则对任何一组可观察的耗时 $A$，两者落入 $A$ 的概率都应相同。图中只取 $A=\{2\}$ 就能推翻“均值相等必然够用”。这是理想化的隔离目标，不是在给特定处理器作认证。

## 2. 异常可以迟交，为什么保护不能跟着迟到？

<form class="rag-reel" id="precise-trap" tabindex="-1" aria-labelledby="precise-trap-title">
<div class="rag-toolbar">
<strong id="precise-trap-title">发现地址无效，为什么还不能马上把异常交给操作系统？</strong>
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
<figure class="diagram" id="precise-trap-full" title="全图 · 先固定一个坏地址"><img src="assets/diagrams/precise-trap.svg" width="480" height="374" alt="假设没有更早的异常。只有 valid 为真时，程序才应该读那个对象。两行是相互排斥的结局，不是同一次运行先后发生两次异常。" /></figure>
<p><strong>先固定一个坏地址</strong>假设没有更早的异常。只有 valid 为真时，程序才应该读那个对象。两行是相互排斥的结局，不是同一次运行先后发生两次异常。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="precise-trap-1" title="1 / 4　条件值来得慢"><img src="assets/diagrams/precise-trap-1.svg" width="480" height="374" alt="地址已经在手里，但 valid 尚未返回。预测器可以先猜条件为真，这不代表它改写了程序的语义。" /></figure>
<p><strong>条件值来得慢</strong>地址已经在手里，但 valid 尚未返回。预测器可以先猜条件为真，这不代表它改写了程序的语义。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="precise-trap-2" title="2 / 4　推测访问遇到错误"><img src="assets/diagrams/precise-trap-2.svg" width="480" height="374" alt="处理器可以先记住这条读取有问题。若此刻不加判断地报告错误，稍后条件为假时就来不及补救。" /></figure>
<p><strong>推测访问遇到错误</strong>处理器可以先记住这条读取有问题。若此刻不加判断地报告错误，稍后条件为假时就来不及补救。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="precise-trap-3" title="3 / 4　第一种结局：条件为假"><img src="assets/diagrams/precise-trap-3.svg" width="480" height="374" alt="撤销错误路径上的读取和它的待决异常。继续执行正确路径，程序不应该知道这个不存在于实际路径上的 fault。" /></figure>
<p><strong>第一种结局：条件为假</strong>撤销错误路径上的读取和它的待决异常。继续执行正确路径，程序不应该知道这个不存在于实际路径上的 fault。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="precise-trap-4" title="4 / 4　另一种结局：条件为真"><img src="assets/diagrams/precise-trap-4.svg" width="480" height="374" alt="确认这条读取确实应执行，前面的工作已经完成后，把精确异常交给系统。这不等于让出错的读取成功提交。" /></figure>
<p><strong>另一种结局：条件为真</strong>确认这条读取确实应执行，前面的工作已经完成后，把精确异常交给系统。这不等于让出错的读取成功提交。</p>
</div>
</div>
</form>

在课堂的普通条件例子里，`valid` 决定读取是否真的属于当前执行路径。故障若出在错误路径上，必须随之取消；若出在正确路径上，交付异常时应能给出一个与指令顺序一致的现场。**正确报告错误**是一条程序语义要求，**不让受保护的数据影响不可信方**是另一条安全要求。不能拿前者的实现时刻当作后者的生效时刻。对照[21:00 的精确异常讨论](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=t1260)和[27:00 的硬件追问](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=t1620)。

### 回到论文，逐项检查论证前提

| 环节 | 在本讲攻击中的角色 | 少了它会怎样 |
|---|---|---|
| 可寻址但无权限的映射 | CPU 能把目标虚拟地址翻译到秘密所在物理页 | 没有相应转换，不能沿原路径得到秘密 |
| 暂态数据传播 | 受影响 CPU 把秘密提供给后续依赖操作 | 只产生异常而不传出真实数据，后续计算就不能用这个值 |
| 可观察的持久副作用 | 后续可观察的共享状态与秘密有关 | 全部可观察状态都与秘密无关，观察者无从区分 |

前两个环节解释越权从哪里来，第三个解释为什么最终回滚仍然不够。只有缓存时序差，没有无权限秘密进入依赖链，不能自动得到 Meltdown；只有暂态秘密而没有能保留下来的可观察编码，也无法恢复它。

只证明某段被取消的工作能影响耗时，还缺一次关键的论证：参与计算的数据是本来允许读取的，还是跨过了特权边界？看[论文图 3 与图 4 的证据范围](#/c/mit-6.s081-2020/lec/lec22?v=materials&section=fig34)。

## 3. L1 命中、TLB 命中与访问获准

<form class="rag-reel" id="two-lookups" tabindex="-1" aria-labelledby="two-lookups-title">
<div class="rag-toolbar">
<strong id="two-lookups-title">翻译命中和数据命中，哪一个能代替权限检查？</strong>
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
<figure class="diagram" id="two-lookups-full" title="全图 · 把课堂的串行图拆成两条线"><img src="assets/diagrams/two-lookups.svg" width="480" height="377" alt="以一种虚拟索引、物理标记的一级缓存为例。省略页表遍历和较低缓存层，图只解释两项判断的关系。" /></figure>
<p><strong>把课堂的串行图拆成两条线</strong>以一种虚拟索引、物理标记的一级缓存为例。省略页表遍历和较低缓存层，图只解释两项判断的关系。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-lookups-1" title="1 / 4　先看能同时知道什么"><img src="assets/diagrams/two-lookups-1.svg" width="480" height="377" alt="页内偏移这部分位不因翻译而改变。合适的组织可以据此开始找候选组，不必等完整物理地址出来才开始所有工作。" /></figure>
<p><strong>先看能同时知道什么</strong>页内偏移这部分位不因翻译而改变。合适的组织可以据此开始找候选组，不必等完整物理地址出来才开始所有工作。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-lookups-2" title="2 / 4　两路准备不同的答案"><img src="assets/diagrams/two-lookups-2.svg" width="480" height="377" alt="左侧准备地址转换和访问权限；右侧在缓存中找可能的候选行。TLB 中没有整页用户数据，L1 中的候选也不等于已经获准访问。" /></figure>
<p><strong>两路准备不同的答案</strong>左侧准备地址转换和访问权限；右侧在缓存中找可能的候选行。TLB 中没有整页用户数据，L1 中的候选也不等于已经获准访问。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-lookups-3" title="3 / 4　会合后再核实"><img src="assets/diagrams/two-lookups-3.svg" width="480" height="377" alt="物理标记解决是不是这一份数据的问题；权限决定该不该给这次访问。两件事都要做，先后和并行方式依实现而异。" /></figure>
<p><strong>会合后再核实</strong>物理标记解决是不是这一份数据的问题；权限决定该不该给这次访问。两件事都要做，先后和并行方式依实现而异。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-lookups-4" title="4 / 4　看一个防御性反例"><img src="assets/diagrams/two-lookups-4.svg" width="480" height="377" alt="假设两路都命中，但当前访问不被允许。仅看最后的异常还不够，设计还必须避免把受保护值交给不应使用它的计算。" /></figure>
<p><strong>看一个防御性反例</strong>假设两路都命中，但当前访问不被允许。仅看最后的异常还不够，设计还必须避免把受保护值交给不应使用它的计算。</p>
</div>
</div>
</form>

一条 cache line 是一段数据，TLB 条目是地址翻译及其属性，PTE 则是页表在内存里的条目。三者可能同时在芯片中出现，描述的却不是同一件事。重读[课堂第一次画出的缓存层次](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=s2205)和[课后补上的 TLB](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=s5115)，会看到第二张图补上了第一张图没有表达清楚的并行性。

**反例一：** TLB 未命中，物理页和有效 PTE 却都在内存里。硬件可能查到页表后继续工作，不需要操作系统来分配新页。**反例二：** TLB 可直接给出一个权限不足的转换。命中了也不意味着允许这次访问。**反例三：** 数据刚被内核读过，离核心很近。距离改变延迟，不改变用户的访问资格。

<details><summary>为什么普通数据缓存也能保存页表的一部分？</summary>

PTE 是内存中的字节。页表遍历需要取这些字节，具体处理器可以缓存它们，也可以有专门的遍历缓存。TLB 的工作是直接复用地址转换的结果。清理某项转换与清掉所有数据缓存不是同一个操作，不能从前者推出后者。

</details>

## 4. 为什么撤映射比再清一次权限位有效

软件原本已经正确设置“用户不可访问”。把同一权限位再清一次，不会改变受影响处理器的暂态数据传播。

KPTI 改的是更早的前提：用户态页表不再包含大部分内核秘密的映射。于是目标地址不再有当前可用的物理指向。少量系统调用／中断过渡映射仍须精心安排，因此不应把它概括成“用户页表里绝不能有任何内核页”。

<form class="rag-reel" id="remove-mapping" tabindex="-1" aria-labelledby="remove-mapping-title">
<div class="rag-toolbar">
<strong id="remove-mapping-title">本来就不许用户读，KPTI 究竟多做了什么？</strong>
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
<figure class="diagram" id="remove-mapping-full" title="全图 · 只看不可信代码运行时的根"><img src="assets/diagrams/remove-mapping.svg" width="480" height="369" alt="左侧是共用页表的简化模型，右侧是拆表后的用户侧。两列的“特权”都表示普通用户不可直接读写。" /></figure>
<p><strong>只看不可信代码运行时的根</strong>左侧是共用页表的简化模型，右侧是拆表后的用户侧。两列的“特权”都表示普通用户不可直接读写。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="remove-mapping-1" title="1 / 4　构造一对相同的起点"><img src="assets/diagrams/remove-mapping-1.svg" width="480" height="369" alt="设两边都有用户页、必要的过渡区和广泛的内核映射。此时右边还没有实施精简。" /></figure>
<p><strong>构造一对相同的起点</strong>设两边都有用户页、必要的过渡区和广泛的内核映射。此时右边还没有实施精简。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="remove-mapping-2" title="2 / 4　再设置一次权限，不改变布局"><img src="assets/diagrams/remove-mapping-2.svg" width="480" height="369" alt="原来就拒绝用户对内核页的访问。只要映射还在，地址翻译路径的前提并没有被拿掉。" /></figure>
<p><strong>再设置一次权限，不改变布局</strong>原来就拒绝用户对内核页的访问。只要映射还在，地址翻译路径的前提并没有被拿掉。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="remove-mapping-3" title="3 / 4　去掉对应的转换"><img src="assets/diagrams/remove-mapping-3.svg" width="480" height="369" alt="精简根中不再有那份内核数据的映射。物理页并未释放，内核仍可在自己的根下使用它。" /></figure>
<p><strong>去掉对应的转换</strong>精简根中不再有那份内核数据的映射。物理页并未释放，内核仍可在自己的根下使用它。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="remove-mapping-4" title="4 / 4　检查残余边界"><img src="assets/diagrams/remove-mapping-4.svg" width="480" height="369" alt="过渡区域不能因为有特权标记就不审查。除必要入口外尽量少留内容，连指向其他位置的指针也值得单独分析。" /></figure>
<p><strong>检查残余边界</strong>过渡区域不能因为有特权标记就不审查。除必要入口外尽量少留内容，连指向其他位置的指针也值得单独分析。</p>
</div>
</div>
</form>

硬件修复则可以保留映射，但阻止无权限真实数据流向依赖计算。它与“每次访存都彻底关闭乱序”不同：合法访问仍可优化，精确异常仍按正确时刻交付。

本课程 RISC-V xv6 使用不同用户／内核页表，可以帮助理解这个设计。共享代码快照固定于 `e23d53f27f6e187732a92a2b4705639d1c260f05`，只是 2020 参考树，**不是录课工作树**；页表结构类比也不构成对任意 RISC-V 实现的硬件安全证明。入口机制可回看[第6讲](#/c/mit-6.s081-2020/lec/lec06?v=notes)。

### 用 2020 年 xv6 检验“过渡映射”的含义

<form class="rag-reel" id="bridge-page" tabindex="-1" aria-labelledby="bridge-page-title">
<div class="rag-toolbar">
<strong id="bridge-page-title">切完页表，凭什么还能取到下一条指令？</strong>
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
<figure class="diagram" id="bridge-page-full" title="全图 · 两个紫框其实是同一页"><img src="assets/diagrams/bridge-page.svg" width="480" height="382" alt="图中两列只挑出讨论所需的条目，不是从高到低的完整虚拟地址表。TRAMPOLINE 在两边落到同一物理代码页。" /></figure>
<p><strong>两个紫框其实是同一页</strong>图中两列只挑出讨论所需的条目，不是从高到低的完整虚拟地址表。TRAMPOLINE 在两边落到同一物理代码页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bridge-page-1" title="1 / 4　陷入时先改变特权"><img src="assets/diagrams/bridge-page-1.svg" width="480" height="382" alt="控制转到 uservec，当前已是 S 态。硬件并没有替 xv6 把 satp 换成内核页表根。" /></figure>
<p><strong>陷入时先改变特权</strong>控制转到 uservec，当前已是 S 态。硬件并没有替 xv6 把 satp 换成内核页表根。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bridge-page-2" title="2 / 4　使用过渡页"><img src="assets/diagrams/bridge-page-2.svg" width="480" height="382" alt="在旧根下执行 trampoline 代码，利用 TRAPFRAME 映射保存现场，取出内核栈、内核根和入口地址。两页均未设置 PTE_U。" /></figure>
<p><strong>使用过渡页</strong>在旧根下执行 trampoline 代码，利用 TRAPFRAME 映射保存现场，取出内核栈、内核根和入口地址。两页均未设置 PTE_U。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bridge-page-3" title="3 / 4　写入 satp"><img src="assets/diagrams/bridge-page-3.svg" width="480" height="382" alt="入口汇编换根并执行 sfence.vma。过渡代码在两边同址，所以此处换根不会使下一条指令突然失去落点。" /></figure>
<p><strong>写入 satp</strong>入口汇编换根并执行 sfence.vma。过渡代码在两边同址，所以此处换根不会使下一条指令突然失去落点。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="bridge-page-4" title="4 / 4　转入常规内核代码"><img src="assets/diagrams/bridge-page-4.svg" width="480" height="382" alt="现在可以使用内核自己的地址，跳往 usertrap。原先的 TRAPFRAME 特殊虚拟地址已不再按旧表解释；不能把切根前的地址盲目留用。" /></figure>
<p><strong>转入常规内核代码</strong>现在可以使用内核自己的地址，跳往 usertrap。原先的 TRAPFRAME 特殊虚拟地址已不再按旧表解释；不能把切根前的地址盲目留用。</p>
</div>
</div>
</form>

打开 `kernel/proc.c:proc_pagetable`，一项是 `PTE_R | PTE_X`，一项是 `PTE_R | PTE_W`，两项都没有 `PTE_U`。再看 `kernel/trap.c:usertrapret` 为下一次进入填好哪些字段。读到 `kernel/trampoline.S` 的 `csrw satp, t1` 时用手挡住左列：**新页表还能解释这个 PC 吗？旧的 a0 还能这样用吗？** 前者靠两边映射同一过渡页；后者不行，内核要用自己的地址访问保存区。这是结构类比，不是声称 xv6 为这篇论文专门实现了 Linux 的补丁。

## 5. 两次切换，代价由什么放大？

### 5.1 同一补丁，不同负载

<form class="rag-reel" id="switch-cost" tabindex="-1" aria-labelledby="switch-cost-title">
<div class="rag-toolbar">
<strong id="switch-cost-title">课堂里说的“约 5%”能直接用来估你的程序吗？</strong>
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
<figure class="diagram" id="switch-cost-full" title="全图 · 先说明假设"><img src="assets/diagrams/switch-cost.svg" width="480" height="359" alt="两个程序原来都用两百万周期。为隔离变量，把每次进入和返回的额外切换代价各设为五百周期，假定其他工作完全不变。条长只比较增加的周期。" /></figure>
<p><strong>先说明假设</strong>两个程序原来都用两百万周期。为隔离变量，把每次进入和返回的额外切换代价各设为五百周期，假定其他工作完全不变。条长只比较增加的周期。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="switch-cost-1" title="1 / 4　一进一出"><img src="assets/diagrams/switch-cost-1.svg" width="480" height="359" alt="一次系统调用的完整往返计两次切换。中间原来就要做的内核工作已经算在基线里，不能再计一次。" /></figure>
<p><strong>一进一出</strong>一次系统调用的完整往返计两次切换。中间原来就要做的内核工作已经算在基线里，不能再计一次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="switch-cost-2" title="2 / 4　低频程序"><img src="assets/diagrams/switch-cost-2.svg" width="480" height="359" alt="十次往返增加一万周期。相对原用时，额外部分只占千分之五。" /></figure>
<p><strong>低频程序</strong>十次往返增加一万周期。相对原用时，额外部分只占千分之五。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="switch-cost-3" title="3 / 4　高频程序"><img src="assets/diagrams/switch-cost-3.svg" width="480" height="359" alt="只把往返次数变成一百，附加部分就增至十万周期。这里没有假定每次都清空全部缓存。" /></figure>
<p><strong>高频程序</strong>只把往返次数变成一百，附加部分就增至十万周期。这里没有假定每次都清空全部缓存。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="switch-cost-4" title="4 / 4　比较相对开销"><img src="assets/diagrams/switch-cost-4.svg" width="480" height="359" alt="同一个单次代价得出两种百分比。课堂的百分数是说明工作负载差异的粗估，不是对这些数字的实测或由它们反推的参数。" /></figure>
<p><strong>比较相对开销</strong>同一个单次代价得出两种百分比。课堂的百分数是说明工作负载差异的粗估，不是对这些数字的实测或由它们反推的参数。</p>
</div>
</div>
</form>

设原用时为 $C$ 个周期，往返 $N$ 次，每次往返多花 $d$ 个周期，忽略相互重叠和其他变化。新用时是 $C+Nd$，相对原用时的增加为 $Nd/C$。若 $C=2{,}000{,}000$、$N=100$、$d=1{,}000$，多用 $5\%$ 的时间。对相同工作量，吞吐则变为原来的 $1/1.05$，下降约 $4.76\%$，两种百分数的分母不同。

真实的 $d$ 还受地址空间标签、TLB 失效及工作集影响。PCID 能使一些旧转换在重新切回时仍有用，不表示所有共享状态自动隔离，更不表示切换代价为零。见[66:00 的软件防御](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=t3960)和[69:00 的性能讨论](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=t4140)。

### 5.2 为什么报告上限时要同时保留实验条件

最高吞吐、平均吞吐和最低错误率是不同统计量。若报告没有逐轮配对，就不能假定它们能同时达到。论文中 582 KB/s 与 12.4 KB/s 对应的条件不同，另有小于 10 **B/s** 的结果；切勿只列数字。具体的机型、单位和 503／582 的文字差异见[课程资料 §6.3](#/c/mit-6.s081-2020/lec/lec22?v=materials&section=paired-results)。

## 6. 容易形成的错误结论

| 误解 | 更准确的判断 |
|---|---|
| 最终 page fault，就一定没有泄漏 | 异常只约束架构提交，不能自动消除全部微架构痕迹 |
| Meltdown 一定要先训练分支预测器 | 课堂核心是无权限 load 的暂态依赖链，显式 `if` 不是必要条件 |
| 缓存中有内核数据就说明用户可以读它 | 需要分别证明访问资格、数据传播与可观察差异，三者不能混为一谈 |
| 权限异常延迟，说明权限检查一定也延迟到退休才启动 | 检查可更早或并行完成；核心在于失败未及时阻断数据传播 |
| L1 没有目标数据，就不可能成功 | 论文分别讨论了不在本核 L1、未缓存和不可缓存的场景，条件不同 |
| 换页表必定清空L1和所有数据缓存 | TLB、地址空间标签、物理标记等机制要分开；课堂图是简化 |
| KPTI 修好 Meltdown，也就修好 Spectre | 两者越界方式不同，需要分别分析 |
| AMD／ARM 是一个永远安全或永远不安全的整体 | 只能引用论文实际测试与当时报告的具体范围 |
| 云上运行成功意味着任意 VM 可读宿主任意内存 | 映射和虚拟化方式决定边界，不能用容器结论替换全虚拟化结论 |

## 7. 自测：能否分清证据与推断

<details><summary>1. 若错误路径上的非法 load一执行就立即触发程序异常，会出什么问题？</summary>

分支预测可能错误。正常控制流根本不应访问该地址时，立即异常会让合法程序因处理器猜错而崩溃。因此精确异常需要等到确认该指令应当生效；但这不要求先把无权限秘密交给暂态指令。

</details>

<details><summary>2. 已把 PTE的用户访问权限关掉，为什么 KPTI还要去掉映射？</summary>

原攻击本来就假设权限位正确。去掉映射改变“CPU能不能在当前地址空间找到秘密”的前提，不是重复做同一种权限标记。对应软件修复见课程资料 §7。

</details>

<details><summary>3. 只清除暂态寄存器，不恢复缓存，什么时候会有问题？</summary>

暂态操作使用了秘密，而且秘密改变了攻击者后来能区分的缓存状态时。若缓存变化与秘密无关，这次变化本身不携带该秘密；不能只看到“有缓存副作用”就认定完成越权攻击。

</details>

<details><summary>4. 已知两组观察的平均值都是 2，标准差也相等。现在能认定分布相同了吗？</summary>

不能。举一个只用非负整数的例子。甲的六个值是 1、1、1、3、3、3；乙是 1、1、2、2、2、4。总和都为 12，离均差平方和都是 6，均值和方差相同。甲却没有一个 2，乙有三个。这仍是数学反例，并非硬件实测。

</details>

<details><summary>5. 一次往返多用 1,000 周期，两个程序各调用 10 次，哪个损失比例更大？</summary>

缺少原来的用时。分子同为 10,000 周期，分母越小，附加成本占比越高。必须先说明指标是总耗时、请求延迟还是单位时间完成量。

</details>

<details><summary>6. 如果硬件修复不让无权限值进入依赖计算，是否还需要正确退休与异常处理？</summary>

需要。阻断秘密传播解决信息流问题；顺序退休与精确异常解决程序语义问题。两套要求不是互相替代。

</details>

<details><summary>7. 论文在某个 AMD处理器上跑通玩具缓存实验，但读不出内核秘密，矛盾吗？</summary>

不矛盾。玩具实验只需要暂态指令留下缓存痕迹；完整的 Meltdown 还要求受保护数据流进那条暂态链。前者成立不推出后者成立。

</details>

## 回看课堂与论文

- 一条指令能先算完又被取消吗？看[两行红字：推测与退休](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=s1425)，再对照[图 1 的重命名例子](#/c/mit-6.s081-2020/lec/lec22?v=materials&section=true-dependence)。
- 哪一处印刷结论被学生当场纠正？对比[改动前](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=s3225)和[54:20 的红笔改动](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=s3260)。
- 哪一层隔离得到验证？查看[表 1 与虚拟化边界](#/c/mit-6.s081-2020/lec/lec22?v=materials&section=which-kernel)、[软件防御的残余映射](#/c/mit-6.s081-2020/lec/lec22?v=materials&section=mitigation)、[课后问答](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=t4860)。

## 来源与范围

- **V22**：Robert Morris，MIT 6.S081 Fall 2020 Lecture 22，课程官方课表所链视频，David Morejon 频道，2020-12-02，90:47。全部原语言自动字幕已阅读，课堂细节仅在中文译稿展开；未全片听音。
- **O22**：[MIT 2020 官方课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-meltdown.txt)，用于校对术语与课堂结构，不单独当作课外阅读重译。
- **P22**：Lipp 等，[Meltdown: Reading Kernel Memory from User Space](https://pdos.csail.mit.edu/6.S081/2020/readings/meltdown.pdf)，2018，课程指定18页快照。全文抽取文本已读，关键原页、图表和数字的核对范围见课程资料与 `sources/coverage.json`。
- **X22**：MIT PDOS，[xv6-riscv 2020-08-28 快照](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，`kernel/proc.c`、`kernel/trap.c`、`kernel/trampoline.S`。
- 本页的观察模型、成本公式、信息流图和自测为编者提炼，不是论文逐字翻译。未运行攻击、补丁评测或任何课程实验。
