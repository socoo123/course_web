---
source: Experiences with a Distributed, Scalable, Methodological File System: AnalogicFS，全 7 页；MIT 6.824 2021 analogicfs-faq.txt
license: 论文全文翻译许可未确认，本页为自主批判精读；MIT 6.824 课程自有 FAQ 按课程首页 CC BY 3.0 US 署名译述，许可不外推到论文
status: PDF 全文及 32 条文末书目已读，实际查看第 1–7 页、全部五幅图与公式排版；FAQ 全文已读。没有核验书目指向的外部文献，没有运行或复现所谓系统。
---

# AnalogicFS：识别有论文外形、却没有可检验论证的文本

翻开 [PDF 第 4 页](http://nil.csail.mit.edu/6.824/2021/papers/katabi-analogicfs.pdf#page=4)，先遮住两张图里的曲线。只读轴：如果横轴叫时钟速度，标的却是 bytes；纵轴叫命中率，标的却是 Joules，**把曲线画得再平滑，能不能回答“缓存有没有变好”？**

这次只做纸面核对：从量纲查起，再用一行算术检查统计说法，最后翻到书目逐项对号。三组图都是检查方法，不是对原文声称数据的复现，也不替原文设计一个能运行的文件系统。

## 1. 首先确认这是什么

**AnalogicFS 不是本课推荐照着实现的可信文件系统。** 官方 FAQ 说，这篇材料是多年前一位 6.824 助教“写”的，并在这个带引号的词旁指向 SCIgen；布置它已成为课程传统，既为了有趣，也提醒读者谨慎判断自己阅读和相信的东西。

PDF 内部题名为 *Experiences with a Distributed, Scalable, Methodological File System: AnalogicFS*，署名 **Leopold Katabi、Rudy Rhea、Callib Nagaos**。这些是文件上出现的署名，不据此认定真实作者身份，也不把其中的姓与其他真实研究者强行对应。正文没有明确标示通常意义的发表年份或正式出版场所；服务器的 2021 年修改时间也不是论文发表年。

它有摘要、引言、设计、实现、实验、相关工作、结论和长书目，外形很完整。但这些结构不足以证明有一个实现存在，更不足以证明实验结果可信。本页按原文各部分检查“主张—定义—机制—证据”有没有连起来，而不是把每句术语重新包装成一个看似合理的设计。

这份阅读在 2021-05-20 的课表上与项目展示同日列出，**不属于展示录像的一个项目**。录像内容另见中文译稿。

## 2. 摘要与引言：研究对象不断更换（第 1–2 页）

摘要从后缀树谈到分区表、硬件体系结构，最后把 AnalogicFS 说成研究 8 位体系结构的新系统。引言又转向 DNS、电子商务、客户端—服务器范式、SCSI 磁盘、机器学习、位置与身份分离和 I/O 自动机。

术语彼此都可能在真实研究中出现，问题在于文章没有给出把它们连起来的任务：输入是什么，系统输出什么，操作由谁发起，什么情况算正确，改善了哪条路径？标题中的“文件系统”也没有落到命名、文件读写、数据布局或崩溃语义上。

第 2 页开头的文章结构介绍进一步切换到大型多人在线角色扮演游戏、IPv7、Scheme、IPv6 和真空管模拟对称加密。它不像一份有多个相关子问题的研究计划，因为缺少从主问题到子问题的依赖关系。

**批判读法：试着只用一个稳定名词填完“本系统接收___，在___条件下输出___”。** 如果必须不断替换研究对象，不能用“跨领域”自动解释过去。这里不能从熟悉的文件系统知识替作者补上缺失接口，否则读者自己的常识反而会替空洞文字提供合理性。

## 3. 设计：假设不能靠自问自答变成证明（第 2 页）

设计节用许多“我们相信”“我们假设”串起 lambda calculus、lookaside buffer、内核部署、DHCP、VoIP、擦除码、电子商务、信号量和数模转换器。不同假设之间没有导出系统操作，也没有给出验证这些假设的过程。

同页还出现直接冲突的表述：一段说几天的跟踪显示框架缺乏根据，另一段又说九天跟踪证明模型扎根现实。随后反复提出“是否满足这些假设”，用肯定语气回答。肯定语气不是一个证明步骤；即使所有假设都成立，仍须说明结论如何由它们推出。

### 图 1 不是可执行的算法描述

实际页图中的节点包含 `start`、`goto 6`、`goto 7`、`goto AnalogicFS`，以及 $M\ne V$、$D\ne F$、$Y>V$、$I>P$ 等判断，边标为 yes/no。图中变量没有定义，跳转目标与正文算法步骤没有可靠对应，也没有输入、输出或终止条件。

正文却把这张图称作对 A* 搜索的分析。图形上有菱形和箭头，并不说明它就是 A*，更不说明它能实现文件系统。这里应当报告“无法由图重建算法”，而不是尝试发明变量含义。

### 复杂度排版也需要实际看页

正文有一个运行时间片段，PDF 第 2 页实际显示的是类似 ` (n²) time` 的排版，缺少可辨认的标准渐近符号。文本提取也不能恢复一个明确的 $O(n^2)$ 或 $\Theta(n^2)$。

因此不能把它擅自校正为一个正式复杂度定理。更根本的是：$n$ 指什么、对应哪个可执行算法、采用什么成本模型，全都没有说明。即使补出一个大 O，论证也不会因此成立。

## 4. 实现：数字精确不代表对象可复现（第 3 页）

实现节宣称集中日志设施约有 9941 条 PHP 指令、shell scripts 集合约有 935 行 Fortran，并把 block size 上限写成 **676 nm**。

这几项存在不同层次的问题：

- 代码行数或指令数可以衡量规模，但不能说明算法、接口及正确性。
- “shell scripts”与“Fortran 行数”的混搭没有解释构建和调用关系。
- 文件系统块大小通常需要说明字节等存储量单位；这里使用纳米，却没有解释它测的是哪种物理长度，更没有把它连到文件操作。

不能仅凭“676”很具体就相信这是测出来的，也不能因为 PHP 或 Fortran 显得古怪就反过来判定任何用这些语言的系统不可信。真正缺失的是**可以跟随的实现说明**：组件边界、持久状态、并发路径、错误处理、构建方法，以及能对应主张的程序行为。

## 5. 实验目标：先问测量能否回答研究问题（第 3–4 页）

性能节宣称要验证三个命题：不同代 LISP 机器的预期寻道时间是否恒定、模型检查是否不再影响系统设计、强化学习是否不再影响 NVRAM 空间。这些既没有对应前面一个稳定的系统目标，也没有给出后两者可观测的定义。

硬件和软件设置继续堆砌操作：把退役 Nintendo Gameboy 的闪存吞吐量乘四，把十节点网络的 Internet QoS “流行程度”加倍，把人体受试者距离乘三；软件则使用一个特别改造的 EthOS 版本、JIT 编译 x86 汇编和“无线扩展”。数字与专名密集，却没有可重建的实验环境。

第 4 页列出四项实验，涉及用光纤替换“系统”、比较操作系统能量、测 WHOIS 与 Web 服务延迟，以及把 16 台 IBM PC Junior 部署到两节点网络。这些描述缺少工作负载、控制变量、样本数量、测量过程与数据归属。有的关系并非逻辑上绝对不可能，例如多台物理设备接入少量逻辑节点，但文章没有给出使之有意义的架构解释。

批判不是“逐个名词都不可能”，而是它们无法共同构成一组回答研究问题的可复现实验。

## 6. 五幅图逐一检查：曲线不能替代量纲和对应关系

以下是实际查看 PDF 页面后得到的图义检查；不转载原页图，也不把曲线当可信测量重绘。

| 图／实际页 | 图中标注 | 主要问题 |
|---|---|---|
| 图 1／第 2 页 | 未定义变量、goto 和 yes/no 分支 | 不能对应一个有输入输出的算法，详见 §3 |
| 图 2／第 3 页 | 横轴 `energy (percentile)`；纵轴 `hit ratio (connections/sec)`；两系列为 `superblocks`、`10-node` | 百分位需要交代是什么分布，命中率与连接速率不是同一量；正文后来又称其显示磁带吞吐量 |
| 图 3／第 4 页 | 横轴 `latency (dB)`；纵轴 `power (cylinders)`；图例含 `millenium` 与 `computationally reliable algorithms` | 没有给出 dB 与延迟的转换定义，“cylinders”也不是这里得到解释的功率单位；正文称其显示指令速率，与轴不对应 |
| 图 4／第 4 页 | 横轴 `clock speed (bytes)`；纵轴 `hit ratio (Joules)`；图例含 sensor-net、distributed theory、Planetlab 等 | 字节、焦耳与轴名称不匹配；有增长曲线也不能得出时钟或命中率结论 |
| 图 5／第 5 页 | 横轴 `bandwidth (dB)`；纵轴 `popularity of multicast algorithms (pages)` | 图注说校验和的平均“流行程度”，正文又用来讨论多种实验和信噪比；对象、量纲、结论无法闭合 |

需要谨慎区分“单位不常见”与“完全不可能”：如果作者明确定义了参考值，某些量的比值确实可用对数尺度表示。但这里没有这样的定义，也没有说明这些轴如何测得。读者不能自行为它补上合理解释后，再当作论文已经交代。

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
</style>

<form class="rag-reel" id="axis-audit" tabindex="-1" aria-labelledby="axis-audit-title">
<div class="rag-toolbar">
<strong id="axis-audit-title">如果只留坐标轴，知道取样时该记录什么吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="axis-audit-full" title="全图 · 看名词能否落到观测"><img src="assets/diagrams/axis-audit.svg" width="456" height="406" alt="时钟频率配 bytes，命中率配 Joules，均与常见测量定义不对应。" /></figure>
<p><strong>看名词能否落到观测</strong>图 4 的两组搭配无法表达通常定义的量。下面给出常见测法作对照，不是说原文实际上这样测过。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="axis-audit-1" title="1 / 3　照抄图上的配对"><img src="assets/diagrams/axis-audit-1.svg" width="456" height="406" alt="时钟频率指向 bytes，命中率指向 Joules。" /></figure>
<p><strong>照抄图上的配对</strong>把曲线暂时拿开。上排是横轴，下排是纵轴，名称与单位先一一抄出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="axis-audit-2" title="2 / 3　只问量纲"><img src="assets/diagrams/axis-audit-2.svg" width="456" height="406" alt="两行配对都标不符。" /></figure>
<p><strong>只问量纲</strong>字节度量数据量，焦耳度量能量。缺少映射时，二者不能分别直接充当频率与命中比例。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="axis-audit-3" title="3 / 3　反过来列仪器读数"><img src="assets/diagrams/axis-audit-3.svg" width="456" height="406" alt="补入周期数除时间、命中数除请求数的对照式。" /></figure>
<p><strong>反过来列仪器读数</strong>测频率通常数一定时间里的周期；测命中比例要有命中数和总请求数。原图没有据此给出可追踪的测量过程。</p>
</div>
</div>
</form>

### 统计解释也有直接问题

第 4 页说图 3 显示的是第 10 百分位、而不是第 10 百分位——两边是同一个词组，所谓区分没有内容。紧接着又称，大多数数据点在均值 60 个标准差以外，因此省略误差条。

如果说的是同一批数据、同一个均值和同一个有限且非零的标准差，这与方差的基本约束不相容。用总体形式的切比雪夫不等式作编者说明：

$$
\Pr\{|X-\mu|\geq60\sigma\}\leq\frac{1}{60^2}=\frac{1}{3600}.
$$

论文没有定义另类的统计口径；不能把这句话当作省略不确定性信息的合理理由。第 3、5 页的图形还可见误差条状的标记，进一步说明需要具体交代“哪些误差条被省略”，而不是泛泛用统计术语装饰结果。

这条不等式是本页解释错误的补充，不是原文公式，也不是对真实 AnalogicFS 测量所作的统计检验——本页没有可信原始样本可检验。

若不熟悉不等式，可直接算账。取 3 600 个观测，用同一批的总体式标准差标准化，$z_i=(x_i-\mu)/\sigma$。按定义，$\sum_i z_i^2=3600$。这是设定的样本规模，不是原文数据。若标准差为零，所有观测都相同，也不会有偏差严格超过零的观测。

<form class="rag-reel" id="variance-budget" tabindex="-1" aria-labelledby="variance-budget-title">
<div class="rag-toolbar">
<strong id="variance-budget-title">三千六百次观测中，能有两次偏离至少 60σ 吗？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="variance-budget-full" title="全图 · 只求一个上界"><img src="assets/diagrams/variance-budget.svg" width="456" height="406" alt="六格各600合计3600；两个偏离60个标准差的点至少要7200。" /></figure>
<p><strong>只求一个上界</strong>总预算 3 600，每个这种点至少花 3 600，故至多一个。这个粗上界已足够否定“大多数”，无需声称一个必能达到。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="variance-budget-1" title="1 / 3　从定义出发"><img src="assets/diagrams/variance-budget-1.svg" width="456" height="406" alt="蓝色六格显示预算3600。" /></figure>
<p><strong>从定义出发</strong>按总体式方差，标准化后的平方平均为 1。3 600 次观测的平方总和就是 3 600。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="variance-budget-2" title="2 / 3　只放一个极端点"><img src="assets/diagrams/variance-budget-2.svg" width="456" height="406" alt="六格全部变为橙色，表示至少占用全部平方预算。" /></figure>
<p><strong>只放一个极端点</strong>偏差绝对值达到 60 个标准差，平方就至少是 3 600；其他点的平方都非负。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="variance-budget-3" title="3 / 3　再放一个试试"><img src="assets/diagrams/variance-budget-3.svg" width="456" height="406" alt="新增红色比较7200大于3600。" /></figure>
<p><strong>再放一个试试</strong>两个合计至少 7 200，超过总额。若说的是严格超过 60 个标准差，一个点已超过这个例子的预算。</p>
</div>
</div>
</form>

## 7. 相关工作与结论：列出名字不等于建立证据链（第 5–7 页）

相关工作先谈人工智能和 4 位体系结构，接着分成“Atomic Theory”“Stable Algorithms”，混合 Smalltalk、多处理器、晶体管、布尔逻辑、千兆交换机、802.11b、真空管等主题。与摘要的 8 位体系结构也没有解释关系。它大量使用“我们更好”“已有工作不适用”“彼此正交”的句式，却没有固定比较维度。

结论继续声称电话技术、模拟退火、光栅化和若干形容词之间的结果，并说计划在网上发布系统；未提供实际代码地址。结论没有回到文件系统接口、故障模型或可测性能承诺。

文末共 32 条书目。本页已读完整列表，但**没有将其中任何一项当作已独立查证的真实论文**。无需追踪每一项，内部对照已能看出引用链断裂：

- 图 2 称结果来自 D. Martin 等的 [6]，而文末 [6] 列的是 G. Williams 的 *Deconstructing courseware*。
- 图 3 称来自 Bhabha 等的 [7]，而 [7] 的作者是 J. Wilkinson。
- 图 4 称来自 Williams 的 [8]，而 [8] 列的是 J. Kubiatowicz 与 J. Raman。

这些是对**同一 PDF 内部**的核对，不依赖猜测文献是否存在。书目看起来像正式引文，仍不能支持正文想借它们建立的结论。真实名人姓名、会议缩写或完整页码也不能替代来源对应关系。

<form class="rag-reel" id="citation-check" tabindex="-1" aria-labelledby="citation-check-title">
<div class="rag-toolbar">
<strong id="citation-check-title">不联网，能不能检查图的出处？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="citation-check-full" title="全图 · 同一编号，两组署名"><img src="assets/diagrams/citation-check.svg" width="456" height="406" alt="图2至4分别引6至8号，图注署名和书目署名三处不符。" /></figure>
<p><strong>同一编号，两组署名</strong>逐项查 PDF 内部即可确认三处不对应。这并不是外部文献不存在的证明，也不能靠把同姓作者串起来代替核查。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="citation-check-1" title="1 / 3　图 2 到第 6 条"><img src="assets/diagrams/citation-check-1.svg" width="456" height="406" alt="第6条连接 Martin 和 Williams。" /></figure>
<p><strong>图 2 到第 6 条</strong>图注写 Martin 等，文末第 6 条列 Williams。先记下不一致，不猜哪一边正确。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="citation-check-2" title="2 / 3　图 3 到第 7 条"><img src="assets/diagrams/citation-check-2.svg" width="456" height="406" alt="第7条连接 Bhabha 和 Wilkinson。" /></figure>
<p><strong>图 3 到第 7 条</strong>同样检查下一项，图注的 Bhabha 等并不对应书目 Wilkinson。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="citation-check-3" title="3 / 3　图 4 到第 8 条"><img src="assets/diagrams/citation-check-3.svg" width="456" height="406" alt="第三行的第8条把不同署名连在一起。" /></figure>
<p><strong>图 4 到第 8 条</strong>图注的 Williams 出现在了别处也没有用：此处第 8 条列的是 Kubiatowicz 与 Raman。</p>
</div>
</div>
</form>

## 8. 官方 FAQ 的中文译述

**问：为什么要读这篇论文？**

MIT 6.824 课程 FAQ 的回答是：因为它读起来有趣、耐人寻味。这篇材料是许多年前一位课程助教“写”的——原文在这里指向 SCIgen。把它布置为阅读已经成为课程传统，课程团队也喜欢看学生对所提问题的回答。这个安排还有一点严肃意味：**对读到并相信的东西保持审慎。**

这是课程 FAQ 的完整信息译述，保留了其幽默语气与教学意图。FAQ 没有列出真实作者姓名、具体制作日期或生成过程；本页不据外形补出这些历史细节，也没有为查看 SCIgen 链接而假装读过其站内内容。

## 9. 可迁移的阅读练习

不要把这次阅读简化成“看到荒唐词就识破了”。更难的情况是词语正常、表格漂亮，却仍没有证据支持结论。可以练习下列四步：

1. **写出主张。** 避开“高效、稳定、灵活”，改写成谁在什么条件下能得到什么。
2. **找到机制。** 哪些状态、消息与操作使主张成立？同名术语不算机制。
3. **找出反例条件。** 哪个假设一旦失效，承诺就不再成立？作者是否明示？
4. **对齐证据。** 图轴、单位、基线、负载、统计口径和结论是否真在讨论同一对象？

### 自测一：图看起来很规律，能证明什么？

<details><summary>答案</summary>
最多说明图片上某些点按某种方式排列。只有先知道量的定义、取得数据的方法、比较条件和不确定性，才可能用它支持性能结论。图 4 的上升曲线无法修复 clock speed 与 bytes、hit ratio 与 Joules 的不匹配。
</details>

### 自测二：既然 FAQ 已说明是趣味材料，还要读全文吗？

<details><summary>答案</summary>
FAQ 给出了身份与目的；全文练习则揭示具体哪里缺少推理：目标漂移、变量未定义、实现无法复原、图文不符、统计自相矛盾、引文错配。知道“它是假的”和会判断一篇不熟悉论文的证据质量，是不同能力。
</details>

### 自测三：能否把课上真实项目与 AnalogicFS 一并判为不可信？

<details><summary>答案</summary>
不能。二者来源与文体不同。学生项目明确展示了范围、原型和很多未完成项；本页分析的是 FAQ 已提示为趣味生成文本的独立阅读。批判应针对具体主张和实际证据，不能因同日安排或个别术语相似而移植结论。
</details>

### 自测四：把图 4 的纵轴改成百分数，论证就成立了吗？

<details><summary>先问还缺什么</summary>

不成立。必须知道分子、分母、观测窗口和基线各是什么，以及横轴怎样得到、负载是否一致。改标签不能创造一组已经进行过的测量。若进一步拿图去论证文件系统正确性，还缺能把测量和正确性主张联系起来的机制与证据。

</details>

## 引用与许可

- PDF：[Experiences with a Distributed, Scalable, Methodological File System: AnalogicFS](http://nil.csail.mit.edu/6.824/2021/papers/katabi-analogicfs.pdf)，文件署名 Leopold Katabi、Rudy Rhea、Callib Nagaos。全 7 页、正文全部章节、32 条书目均已读，实际查看全部 7 页以及图 1–5。没有确认公开全文翻译许可，本文采用自主批判改写和必要的短术语引述，不发布原页图。
- MIT 6.824 课程团队：[AnalogicFS FAQ](http://nil.csail.mit.edu/6.824/2021/papers/analogicfs-faq.txt)，全 8 行；未单列个人作者。§8 为中文译述并作排版整理；课程自有文本依据 [2021 课程首页](http://nil.csail.mit.edu/6.824/2021/) 明示的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名使用。该许可不自动覆盖论文、视频或被引书目。
- FAQ 指向的 SCIgen 地址为 `https://pdos.csail.mit.edu/archive/scigen/`；这里只记录 FAQ 的指向，未把该链接页面计入已阅读来源。
- [2021 官方课表](http://nil.csail.mit.edu/6.824/2021/schedule.html) 将 PDF 和 FAQ 列为 5 月 20 日 L21 的准备阅读；视频则标为 Project demos。本页没有把书面内容写成录像讲授。
- 量纲对照、方差预算与书目核对图由本站绘制；没有运行系统、复现图表或查证文末外部文献全文。
