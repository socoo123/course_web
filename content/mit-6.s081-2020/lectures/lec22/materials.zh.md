---
source: Moritz Lipp 等，Meltdown Reading Kernel Memory from User Space，2018；MIT 2020 课表指定的18页PDF快照
license: Lipp 等作者保留原有权利；按个人非商业学习范围自主精读，图表释义和推演为编者整理
status: 已读PDF第1–18页抽取文本，实际查看12页原页；分开讨论图 1–5、表 1、正文与附录的证据。着重隔离与防御，不是复现实验步骤。
---

# Meltdown（2018）· 课程资料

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

## §1 论文究竟证明了什么

一个用户程序最终因权限错误而崩溃，并不足以证明它什么秘密也没有获得。Meltdown 的贡献在于展示一条完整的信息路径：**秘密短暂参与计算 → 改变微架构状态 → 普通、可提交的测量恢复秘密。** 这个过程不要求内核包含常见的缓冲区溢出或漏检查问题。

论文的威胁模型是攻击者能够在目标系统上执行任意普通用户代码，但没有物理接触机器，也没有内核权限。作者甚至假定操作系统软件没有可利用漏洞，并启用 ASLR、KASLR、SMAP、SMEP、NX、PXN 等当时常见保护。这里的“任意普通用户代码”是重要能力前提，不能直接换成“只向一台服务器发送一个网络包”。

“与操作系统无关”指漏洞根源在受影响处理器如何执行指令，而非某个 OS 特有软件错误；**实际可泄漏范围仍取决于映射、硬件型号和补丁状态**。没有当前地址空间中的相应映射，就不能从抽象意义上的“任意物理地址”凭空拿到数据。论文的广泛影响来自许多系统当时恰好把大量物理内存映射进内核区域。

作者还把它与 Spectre 区分：Meltdown 在攻击者自己的指令流中暂态使用无权限数据；Spectre 则诱使受害代码用它本来有权访问的秘密产生可观察效果，通常更依赖受害程序的具体结构。KAISER 对前一种映射前提有用，不是对两类攻击的统一修复。

**阅读边界：** 这里讨论的是课程指定历史论文与其中的实验。文中有关 Intel、AMD、ARM、Windows、Linux、Android 的陈述均按该快照理解，不据此判断 今天某台机器的漏洞状况。

## §2 背景图怎样把“执行”与“提交”分开

### §2.1 图1：乱序不是不遵守数据依赖

PDF 第 3 页图 1 是一个简化的 Skylake 核心。前端取出 x86 指令并解码为微操作 `µOP`，这些操作进入分配队列和执行引擎。调度器把准备好的微操作送到不同执行单元，包含算术、分支、加载、存储和地址生成单元；数据缓存与地址转换结构位于内存子系统。

图中应沿两条线阅读：

- **执行线：** 操作数到位、执行单元空闲，就可能先执行；结果还可以通过内部数据通路供其他依赖操作使用。
- **提交线：** 最终结果要满足指令顺序所规定的架构状态，处理器不能因为较晚指令先算完，就先越过较早的异常。

寄存器重命名解决的是复用寄存器名字造成的假依赖；真正需要前一条 load 结果的操作仍需等结果可用。Meltdown 也不违背这条依赖：秘密先暂时到达，后面的编码才利用它。

<form class="rag-reel" id="true-dependence" tabindex="-1" aria-labelledby="true-dependence-title">
<div class="rag-toolbar">
<strong id="true-dependence-title">伴读图 1 · 两次写 x，中间那次读该等谁？</strong>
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
<figure class="diagram" id="true-dependence-full" title="全图 · P5、P6 是虚构的物理寄存器号"><img src="assets/diagrams/true-dependence.svg" width="480" height="369" alt="图中的箭头沿数据方向走。分配给丙的新版本不能覆盖乙尚未读取的旧版本；按序提交是另一个问题。" /></figure>
<p><strong>P5、P6 是虚构的物理寄存器号</strong>图中的箭头沿数据方向走。分配给丙的新版本不能覆盖乙尚未读取的旧版本；按序提交是另一个问题。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="true-dependence-1" title="1 / 4　先把指令按原序排好"><img src="assets/diagrams/true-dependence-1.svg" width="480" height="369" alt="甲的结果可能很晚才到。乙要它的值，丙只想让之后读到的 x 变成 7。两个写操作用的是同一个架构名字。" /></figure>
<p><strong>先把指令按原序排好</strong>甲的结果可能很晚才到。乙要它的值，丙只想让之后读到的 x 变成 7。两个写操作用的是同一个架构名字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="true-dependence-2" title="2 / 4　绑定乙的操作数"><img src="assets/diagrams/true-dependence-2.svg" width="480" height="369" alt="乙读 x 时，把它要等的来源记为甲分到的 P5。甲没有产生结果以前，乙不能凭空算出正确答案。" /></figure>
<p><strong>绑定乙的操作数</strong>乙读 x 时，把它要等的来源记为甲分到的 P5。甲没有产生结果以前，乙不能凭空算出正确答案。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="true-dependence-3" title="3 / 4　丙使用另一个版本"><img src="assets/diagrams/true-dependence-3.svg" width="480" height="369" alt="丙得到新的物理位置 P6。只要执行资源允许，丙的结果可以先就绪，并不会破坏 P5 向乙提供的值。" /></figure>
<p><strong>丙使用另一个版本</strong>丙得到新的物理位置 P6。只要执行资源允许，丙的结果可以先就绪，并不会破坏 P5 向乙提供的值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="true-dependence-4" title="4 / 4　等到旧版本到达"><img src="assets/diagrams/true-dependence-4.svg" width="480" height="369" alt="假定甲最终产生 40，乙应当得到 41 而不是 8。最终架构 x 仍是 7。早算完不意味着越过前面的异常先提交。" /></figure>
<p><strong>等到旧版本到达</strong>假定甲最终产生 40，乙应当得到 41 而不是 8。最终架构 x 仍是 7。早算完不意味着越过前面的异常先提交。</p>
</div>
</div>
</form>

论文特别约定术语：这里的 speculative execution 较窄地指分支之后的推测路径，而 out-of-order execution 更广泛地指前面结果未提交时就先执行后续操作。课堂用“推测执行”统称了一些暂态行为；理解论文时，不能因此认定每个 Meltdown 序列必须包含一次分支预测错误。

### §2.2 图2：同一物理页的两个入口

PDF 第 4 页图 2 上方是物理内存，下方是用户／内核虚拟地址区域。一块物理页既可能通过某个用户映射访问，也可能通过内核 direct map 中的另一地址访问。图中不是复制出两份数据，而是**两个虚拟地址指向同一份物理内容**。

**知道一个虚拟地址的数值与读出那个地址的内容是两回事。** 图 2 要说明的是别名关系：若两个入口确实落到同一物理页，那么设计隔离时就不能只检查其中一个虚拟地址。不同系统实际建立的映射不同。

论文对 Linux／OS X 的 direct map 和 Windows 的 pools、system cache 作了区别。后者不是把全部物理内存统一线性映射进去，因此不能把“Linux 上可扫描的物理范围”原样移植成 Windows 上的承诺。

### §2.3 侧信道与隐蔽通道的区别

普通缓存侧信道中，观察者利用别人运算无意留下的时间差来推断信息。论文将 Meltdown 的缓存传输视作一个 covert channel：攻击者同时控制暂态“发送方”和正常执行的“接收方”，刻意让秘密决定缓存状态，再把它解码出来。

发送方和接收方甚至不必是同一个线程。它们跨越的关键边界，是无法直接保留的暂态状态与可以正常使用的架构状态。论文选择 Flush+Reload，是因为它便于实现且信噪比较好，不是说只有这一种微架构通道才可能泄漏。

<span id="fig34" tabindex="-1"></span>

## §3 玩具实验：图 3 与图 4 证明了哪一步

PDF 第 5 页把两种图放在一起。图 3 中，普通控制流转向异常处理器，阴影区域的工作不应成为正式结果。阴影只是“最后被取消”的标记，不是把一切物理活动从历史上抹去。Listing 1 配套的例子用一个已知输入来区分这两件事。

图 4 则把这种改变测出来：

| 图中项目 | 正确读法 |
|---|---|
| 横轴 `Page` | 探测数组的页编号，覆盖 256 个候选值；轴刻度标到约 250 |
| 纵轴 `Access time [cycles]` | 再读取的耗时，单位是周期，不是纳秒或吞吐率 |
| 设定的数据值 | `data=84`，由紧接图的正文明确给出 |
| 主要曲线 | 大多数候选页约在 400 多周期附近 |
| 明显向下的谷值 | 页 84 附近读取更快，约落到 200 多周期；这是看图的近似值，不是原始数据表 |

读横轴时要注意，Page 是试验编号所对应的页，不是物理页框号。读纵轴时要找的是**向下**的谷而不是向上的峰。即便用肉眼就能辨认最突出的差值，也不能由这张插图恢复每个数据点的原始精度。

这个实验只证明“被取消的指令仍可留下可测缓存效果”。若 `data` 本来就是合法可读的输入，它还没有独立证明可以越过用户／内核权限。完整攻击还要补上：如何让无权限秘密真的进入这段暂态依赖链。

> 编者说明：图 4 的周期数来自特定测量路径，不能把课堂口头所说的“L1 几周期”拿来要求这个图一定降到几周期。计时序列、序列化和实验设置都有额外成本。

## §4 图 5：哪两种“恢复”不能混为一谈？

把图注遮住，先看两条时间线。程序恢复控制，说的是异常之后仍有一个符合架构语义的执行位置；状态恢复原状，则要求内部发生过的工作不再影响随后可见的现象。第一条是功能正确性，第二条要另拿证据。

### §4.1 操作系统看见什么

异常交付时，架构现场必须可解释。此前成功执行的工作可以留下；出错指令不能把受保护值作为一次合法读取交给用户。异常处理改变控制流，不负责替处理器逆转此前所有缓存、队列和共享资源的变化。

### §4.2 事务的承诺又是什么

论文另讨论事务中止。在事务语义下，外部不应看见一笔已经提交的事务写集。这个约束仍然没有逐项承诺共享资源的等待时间。把没有提交、没有交付同一种异常、没有任何可观察差别写成同一命题，会误读实验。

### §4.3 为什么结论不只关乎缓存

同一处理器上的执行资源也会产生竞争。论文将其作为理解其他潜在观察面的例子，实际的定量结论仍来自文中给出的实验条件。不能因为作者讨论了一种可能性，就把它列为另一项已经验证的泄漏结果。

<details><summary>读图题：若图 4 存在明显差异，而图 5 涉及的特权数据始终被隔离，这两份证据冲突吗？</summary>

不冲突。取消的合法计算也可能留下时间差。要把这个现象提升为越权结论，还需证明差异与本不该提供给用户的数据有关。论文后面“某些核心上玩具实验成立而完整结论未复现”的观察正好检验这一区分。

</details>

## §5 读懂负结果与误差

### §5.1 异常在何时出现，数据在何时被允许使用

论文用翻译、权限与数据路径中可能存在的重叠解释差异。图中的先后依赖不等于公开的芯片布线图。至少分开记三件事：何时得知权限、何时允许后续操作使用数据、何时把错误正式交给程序。课堂用退休解释最后一个时刻，不能拿它代替前两个。

### §5.2 零值偏置与失败不能混为一谈

作者观察到恢复结果偏向零，提出两种可能解释：失败权限检查把 load 结果屏蔽为零，或者数据尚未就绪时存在相关内部行为。论文把具体内部原因保留为推断。

这会带来二义性：一次测得零，可能是真秘密为零，也可能是本轮没有得到真实秘密。论文在暂态序列中加入零值重试，并在外层通过多次尝试降低错误率。重试上限在性能与可靠性之间折中，不是“只要多读几次一定正确”。

PDF 第 10 页给出的示例也要带上上下文：i5-6200U 使用异常处理的未优化版本，读到零的平均比例为 5.25%（标准差 4.15），简单重试后为 0.67%（标准差 1.47）；i7-8700K 的对应报告为 1.78%（标准差 3.07），使用 TSX 后降到 0.008%。这组“零值偏置”观察不应直接替代后面 §6.2 的端到端字节错误率。

### §5.3 一次传的信息量与端到端速率

前者是表达能力，后者还取决于完成一次观察要做多少工作、有多少样本不确定、是否需要重做。只报一次事件能区分几种情况，无法推出每秒能够可靠确认多少字节。尤其要分清没有答案、给出了错误答案和碰巧答对这三类情况。

### §5.4 地址随机化不是权限检查

正文的直接映射与附录里的特定内核位置不是同一随机变量，不能把两个示例的位数相加或互换。位置不确定让确认对象变难；访问控制要求即便位置已知，不该看到的内容仍受保护。一个合理的防御论证不能只靠对方缺少布局知识。

## §6 评测：把“可以泄漏”与“多快、多准”分开读

### §6.1 表1与测试范围

PDF 第 11 页表 1 列出实验室、云端和手机共 12 项配置。实验室包含 Celeron G540、多代 Core i5／i7、Xeon E5-1630 v3；云端列出 Xeon E5-2676 v3 与 E5-2650 v4；手机为 Exynos 8890。云环境涉及 Amazon EC2 与 DigitalOcean。作者说明没有读取不属于其控制范围的其他租户内存。

表头 `Cores` 下，i7-8700K 写为 12，Xeon E5-1630 v3 写为 8。原页确实如此，但本表没有把物理核心与逻辑处理器计数分清，不能直接拿这一列断言芯片物理核心数量；本页因此保留型号与环境，不据它再作核数推导。

| 系统或场景 | 论文测试／讨论的边界 |
|---|---|
| Linux | 2.6.32–4.13.0 的未引入 KAISER 补丁配置；当内核与 direct map 映射在当前地址空间中，可泄漏相应范围 |
| Linux + KAISER | 测试中阻止了通常的内核／物理内存泄漏；少量必须保留的过渡映射另作限制分析 |
| Windows 10 | Meltdown 补丁推出前的更新状态；通过内核调试器核对地址与泄漏结果；受 pools、system cache 等实际映射限制 |
| Android 手机 | Galaxy S7，LineageOS 14.1、Linux 3.18.14、Exynos 8890；成功的是 Exynos M1 自定义核心，Cortex-A53 未成功 |
| 容器 | Docker、LXC、OpenVZ 共享同一内核；作者在自己控制的不同用户容器间验证了泄漏 |
| 虚拟机 | 影响取决于隔离方式与映射；论文强调半虚拟化及共享内核情形，不能推成所有全虚拟化 VM 都能互读宿主任意页 |

原文写“LineageOS Android 14.1”容易误读：14.1 是这里记录的 LineageOS 版本，不应写成后来发布的 Android 14.1。论文的实验时间也决定了不能作这种跨年代解释。

<form class="rag-reel" id="which-kernel" tabindex="-1" aria-labelledby="which-kernel-title">
<div class="rag-toolbar">
<strong id="which-kernel-title">伴读表 1 · 同一台机器，为什么不能把容器结果直接写成 VM 结论？</strong>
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
<figure class="diagram" id="which-kernel-full" title="全图 · 先把软件边界补上"><img src="assets/diagrams/which-kernel.svg" width="480" height="394" alt="示意图只画两种典型配置。具体实现还会有不同的地址转换和共享机制，论文又单独讨论了半虚拟化。" /></figure>
<p><strong>先把软件边界补上</strong>示意图只画两种典型配置。具体实现还会有不同的地址转换和共享机制，论文又单独讨论了半虚拟化。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="which-kernel-1" title="1 / 4　只知共用硬件"><img src="assets/diagrams/which-kernel-1.svg" width="480" height="394" alt="仅凭两份应用都在同一台机器上，无法推出系统调用进入的是同一个内核，更不能直接确定任一地址空间的映射范围。" /></figure>
<p><strong>只知共用硬件</strong>仅凭两份应用都在同一台机器上，无法推出系统调用进入的是同一个内核，更不能直接确定任一地址空间的映射范围。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="which-kernel-2" title="2 / 4　在一种部署里"><img src="assets/diagrams/which-kernel-2.svg" width="480" height="394" alt="两个容器里的进程都调用宿主内核。命名空间等隔离并不等于每个容器都启动了一份内核。作者在自己控制的环境中做了这类实验。" /></figure>
<p><strong>在一种部署里</strong>两个容器里的进程都调用宿主内核。命名空间等隔离并不等于每个容器都启动了一份内核。作者在自己控制的环境中做了这类实验。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="which-kernel-3" title="3 / 4　换一种部署重新画"><img src="assets/diagrams/which-kernel-3.svg" width="480" height="394" alt="若两边各运行一台完整虚拟机，应用访问的是各自的客户内核。再下面还有虚拟机监控器和宿主资源的管理层。" /></figure>
<p><strong>换一种部署重新画</strong>若两边各运行一台完整虚拟机，应用访问的是各自的客户内核。再下面还有虚拟机监控器和宿主资源的管理层。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="which-kernel-4" title="4 / 4　检验外推是否越界"><img src="assets/diagrams/which-kernel-4.svg" width="480" height="394" alt="观察到本客户内部的现象，不自动证明可以跨过客户与宿主的边界。读表时必须同时保留机器、运行模式、实际观测对象三个限定。" /></figure>
<p><strong>检验外推是否越界</strong>观察到本客户内部的现象，不自动证明可以跨过客户与宿主的边界。读表时必须同时保留机器、运行模式、实际观测对象三个限定。</p>
</div>
</div>
</form>

### §6.2 没在本核 L1、未缓存、不可缓存是三种情况

PDF 第 12 页 §6.1.6 专门验证“目标必须在攻击者 L1”是否成立。作者用跨物理核对照说明，即使目标不在本核的 L1，仍观察到较低速率下的结果。因此“L1 命中有利”不能改写成“L1 命中是必要条件”。

**Uncached** 指当时没有缓存副本；**uncacheable** 指内存区域的缓存策略。瞬时状态与页面属性并不等价。原文报告了一种附带额外前提的不可缓存页现象，提出 line fill buffer 可能参与，明确把原因留作后续研究。没有足够证据把这一猜想改写成已验证的电路设计。

论文还限定，这一观察不意味着 memory-mapped I/O 区域也可同样操作；原文在第 13 页说明该方式不适用于其所述 MMIO 区域。不能把“普通未缓存 DRAM”“设置内存类型的不可缓存页”“设备寄存器”合成一个类别。

<span id="paired-results" tabindex="-1"></span>

### §6.3 吞吐与错误率：要保留配对条件

§6.2 使用已知内核数据，才能同时计算恢复速度与字节错误率。该节说明使用 Flush+Reload 通道和 Intel TSX 异常抑制；i7-8700K 的描述明确给出 10 次、每次 10 秒的运行。下面按原文保留 **KB/s、B/s** 写法；它没有在此澄清 KB 的十进制或二进制口径，不能擅自换成 KiB/s。

| 条件 | 读取速率 | 错误率与统计限定 |
|---|---|---|
| i7-8700K，目标靠近核心／L1 情形，TSX | 报告最高 582 KB/s；均值 552.4、标准差 10.2 KB/s | 最低 0.003%；均值 0.009%、标准差 0.014 个百分点 |
| i7-6700K，同段的近核心情形，TSX | 报告 569 KB/s；均值 515.5、标准差 5.99 KB/s | 最低 0.002%；均值 0.003%、标准差 0.001 个百分点 |
| Xeon E5-1630，较快配置 | 报告 491 KB/s；均值 466.3、标准差 16.75 KB/s | 最低 10.7%；均值 11.59%、标准差 0.62 个百分点 |
| Xeon 段落随后描述的较慢版本 | 平均 137 KB/s | 该次评测观察到错误率降为 0；不等于所有未来读取都无错误 |
| i7-6700K，目标在 L3、不在 L1，TSX | 平均 12.4 KB/s | 最低 0.02% |
| 未缓存目标，多数受测系统，未加所述优化 | 低于 10 B/s | 竞争窗口难以赶上；不是 10 KB/s |
| 未缓存目标，结合并行线程与预取相关优化 | 提高到 3.2 KB/s | 是优化后的特定结果，不是所有未缓存数据的保证 |

“最高速度”与“最低错误率”不一定来自同一轮；表中没有将两者包装成一个可同时保证的配置。尤其不能拿 582 KB/s 去描述冷内存扫描，也不能忽略 Xeon 快版本超过 10% 的错误率。

<form class="rag-reel" id="keep-pairs" tabindex="-1" aria-labelledby="keep-pairs-title">
<div class="rag-toolbar">
<strong id="keep-pairs-title">伴读 §6.2 · 两个都真实的极值，能拼成一台机器的表现吗？</strong>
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
<figure class="diagram" id="keep-pairs-full" title="全图 · 编者反例，与论文机型无关"><img src="assets/diagrams/keep-pairs.svg" width="480" height="365" alt="蓝条单位是每秒完成的任务数，红条单位是百分比。两种颜色各有自己的刻度，只在同色之间比较。" /></figure>
<p><strong>编者反例，与论文机型无关</strong>蓝条单位是每秒完成的任务数，红条单位是百分比。两种颜色各有自己的刻度，只在同色之间比较。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="keep-pairs-1" title="1 / 4　先读一个指标"><img src="assets/diagrams/keep-pairs-1.svg" width="480" height="365" alt="甲完成 80 项，乙完成 40 项。若只摘录最高吞吐，会抄下甲的数据。" /></figure>
<p><strong>先读一个指标</strong>甲完成 80 项，乙完成 40 项。若只摘录最高吞吐，会抄下甲的数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="keep-pairs-2" title="2 / 4　加上每轮的错误率"><img src="assets/diagrams/keep-pairs-2.svg" width="480" height="365" alt="甲有 8% 的错误，乙只有 1%。最低错误率来自另一轮。" /></figure>
<p><strong>加上每轮的错误率</strong>甲有 8% 的错误，乙只有 1%。最低错误率来自另一轮。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="keep-pairs-3" title="3 / 4　试着拼在一起"><img src="assets/diagrams/keep-pairs-3.svg" width="480" height="365" alt="写成“每秒 80 项且错误率仅 1%”就虚构出了一次更好的测量。分别达成两个极值不能推出同时达成。" /></figure>
<p><strong>试着拼在一起</strong>写成“每秒 80 项且错误率仅 1%”就虚构出了一次更好的测量。分别达成两个极值不能推出同时达成。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="keep-pairs-4" title="4 / 4　保留每次观测的配对"><img src="assets/diagrams/keep-pairs-4.svg" width="480" height="365" alt="有每轮配对才可以讨论联合表现；只有分列统计，就按原文分别报告。在论文中还必须连同机型、缓存层次和单位一起保留。" /></figure>
<p><strong>保留每次观测的配对</strong>有每轮配对才可以讨论联合表现；只有分列统计，就按原文分别报告。在论文中还必须连同机型、缓存层次和单位一起保留。</p>
</div>
</div>
</form>

该 PDF 的导言和结论仍写 3.2–503 KB/s／最高 503 KB/s，而 §6.2 出现最高 582 KB/s。这是**同一快照内部的口径不一致**，不是本页测量得出的修正。引用性能时应定位到具体小节与条件，不能悄悄统一成一个“论文速度”。

### §6.4 未复现的机器说明什么

作者未在所测试 AMD 和若干其他 ARM 核心上复现论文的内核读取攻击；Exynos M1 则成功。对于 Cortex-A75，论文引用当时厂商报告，说明未持有设备做本文测试，因此它不应被算入作者亲自验证的成功清单。

PDF 第 13 页存在一句 AMD 描述的双重否定笔误。结合前后明确的“未能在 AMD 上复现”和“实现差异可能阻断数据”讨论，应理解为转述 AMD 当时声明其处理器不受这项 Meltdown 影响，而不是反向读成所有 AMD 都受影响。

还要区分两种实验：无权限内核读取失败，不代表所有乱序执行的缓存副作用都消失。作者说明第 3 节玩具实验在这些平台上仍可工作。这再次证明“有暂态痕迹”与“能读取受保护秘密”需要分开验证。

<span id="mitigation" tabindex="-1"></span>

## §7 防御：撤映射、阻传播，以及残余边界

### §7.1 软件防御解决哪个前提

KAISER 原本为妨碍针对 KASLR 的侧信道而提出：用户态页表尽量不保留内核映射。它意外地也破坏了 Meltdown 的关键前提。没有到秘密页的转换，处理器就不能沿同一条虚拟地址访问路径暂态取得秘密。

第 14 页还讨论残余映射：x86 的进入／退出机制需要用户页表保留少量过渡代码或数据。这些区域即使不放密码，也可能含指针；若泄漏指针指向随机化内核位置，仍会削弱 KASLR。作者提出更严格安排 trampoline 与其随机化偏移，避免把整个内核的偏移暴露出来，但把具体性能／安全权衡留给后续工作。

因此，“KAISER 阻止了实验中的广泛内核泄漏”与“任何保留页都绝对安全”不是同一命题。软件修复是缩小可寻址范围，并不是把受影响硬件本身改成没有暂态泄漏能力。

### §7.2 论文的方案与已经部署的机制

论文列出 Linux KAISER 后续改名 KPTI，并提到 PCID 等优化；Windows 采用 KVA Shadow；Apple 使用 Double Map。各实现目标和细节不完全相同，例如论文指出 KVA Shadow 并不同时提供其讨论的 KASLR 侧信道保护。

文中还指出，旧 macOS `-no-shared-cr3` 选项在内核态取消用户映射，方向与“用户态取消内核映射”不同，所以它本身不能按同一逻辑阻断 Meltdown。防御不是只看“有没有两张页表”这个标签，必须追问**不可信代码运行时能翻译哪些地址**。

### §7.3 硬件方案不要混成一条已验证结论

作者认为完全关闭乱序执行代价太大；把每次读取彻底串行化为“权限全部查完后再取数据”也可能延迟正常路径。论文另提出可选的用户／内核地址空间硬划分，由地址位快速识别边界，预期能减少开销。这个 hard-split 是设计建议，不是本文已经实现并实测的防御芯片。

课堂后来讨论“不给无权限暂态操作提供真实数据”，属于理解修复目标的另一种抽象说法。无论具体如何实现，重要的是在秘密影响可观察微架构状态以前阻止传播，同时保留正确的异常语义。

<details><summary>读图题：一份补丁仅在内核运行时去掉用户映射，能据此判定它等价于 KPTI 吗？</summary>

不能。先在时间线上圈出不可信代码运行的区间，只检查该区间的活动页表根。若那时广泛的内核映射仍在，这份补丁就没有移除文章讨论的映射前提。还得单独检查必须保留的过渡代码和数据，而非只数有几张表。可对照[拆表前后的两列图](#/c/mit-6.s081-2020/lec/lec22?v=notes&section=remove-mapping)。

</details>

## §8 附录：能恢复部分字节与能定位目标不是一回事

附录 A.1 在 PDF 第 17–18 页说明两份转储：Ubuntu 16.10、Linux 4.8.0、i7-6700K 上的 HTTP 数据，以及同机 Firefox 56 密码管理器相关内容。第 18 页 Listing 3／4 的右侧是可读字符，左侧是恢复的字节；`XX` 表示本轮通道没有给出结果。它不是零字节，也不是原始数据的掩码格式。

这些转储展示了部分敏感信息足以产生实际影响，也暴露了读取不连续、需要重试的局限。单凭几段可读文字，不能推导整块内存已被无误转储。

附录 A.2 对特定内核构建又作了一组端到端演示。它使用的额外布局知识本身就是证据条件。即便在受控实验中可以辨认一些字节，也不能因此宣称在未知版本上能够自动辨认它们属于哪个对象。

研究人员在受控条件下证明了可用性，不等于论文记录了真实恶意攻击事件；课堂的泛化猜测也不能代替事件证据。

## §9 读完后应怎样评估一个结论

论文最终改变的是观察模型：以前认为回滚后“结果没有变化”就够了，现在还要问被回滚的计算是否改变了时间、缓存、共享执行资源等后续可测状态。只在软件里避免分支、避免数组越界，并不能自动修复底层把无权限数据送进暂态路径的问题。

阅读这种论文时，至少分清四层证据：

1. **机制证据：** 图 3／4 说明被取消执行能够留下痕迹。
2. **越权证据：** 完整攻击恢复了受权限保护的已知数据。
3. **实用性证据：** 在明确硬件、缓存位置、恢复方式下测了吞吐与错误率。
4. **外推边界：** 某个配置成功，不能保证所有处理器、所有虚拟化方式、所有缓存状态都一样。

课堂的推测、退休与异常见[12:00 起的普通条件例子](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=t0720)，硬件修复见[70:45 的权限批注](#/c/mit-6.s081-2020/lec/lec22?v=draft&section=s4245)；如何从这些证据提炼隔离不变量，见[课程笔记](#/c/mit-6.s081-2020/lec/lec22?v=notes)。

## 来源、许可与原页核对

- **P22**：Moritz Lipp、Michael Schwarz、Daniel Gruss、Thomas Prescher、Werner Haas、Anders Fogh、Jann Horn、Stefan Mangard、Paul Kocher、Daniel Genkin、Yuval Yarom、Mike Hamburg，*Meltdown: Reading Kernel Memory from User Space*（2018），[MIT 2020 课表指定 PDF](https://pdos.csail.mit.edu/6.S081/2020/readings/meltdown.pdf)。共享快照共 18 页，SHA-256 `2a7dde491fadee7e3de85ee7dbac8e224fdcec22ce678a131a3f85a60bc62519`；按 PDF 页序定位。
- 已读第 1–18 页抽取文本，包含 §1–9、附录 A 和参考文献表；参考文献条目的原论文未逐一读取，不能据此称为一手核对。
- 实际查看第 1、3、4、5、6、8、10、11、12、13、14、18 页图像，共 12 页。核对图 1–5、表 1、Listing 1–4、计量单位、零值偏置、Android 条件、缓存层次、统计数字与残余映射；页图仅存于本讲 `sources/` 作审阅证据，没有整页复制进网页。
- 第 1 页未标明可全文翻译授权；课程网站的许可不自动覆盖外链论文。本页使用自主重组讲解和事实性数据摘录，不声称官方译文或逐字全文翻译。
- 共享下载记录为 2026-11-06，HTTP Last-Modified 为 2025-09-05；该历史 URL 的当前文件不保证与 2020 录课所用 PDF 字节一致。快照包含正文最高 582 KB/s 与导言／结论 503 KB/s 的内部差异，已保留。
- 官方 [l-meltdown.txt](https://pdos.csail.mit.edu/6.S081/2020/lec/l-meltdown.txt) 只作课堂核对，不在本页重复翻译。论文实验、补丁性能、漏洞程序均未在本次内容生产中运行。
