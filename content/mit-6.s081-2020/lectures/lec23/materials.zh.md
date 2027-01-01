---
source: McKenney、Boyd-Wickizer、Walpole《RCU Usage In the Linux Kernel: One Decade Later》课程指定 PDF；2020 RCU FAQ
license: 论文未核得全文翻译许可，采用自主译述；FAQ 署名 MIT 课程团队，按课程网站 CC BY 3.0 US 标注并自主整理
status: 论文正文 §1–8 与全部图表已核对原 PDF 12 页；FAQ 13 个实际问题已读。保留年份与图文数字差异
---

# 第 23 讲精读 · RCU 究竟替代了哪一种等待？

**如果 RCU 能代替引用计数，为什么图 9 查到进程后还要增加引用？** 一次查找所需的临时存在性和返回后跨调度持有的长期引用不是同一个问题。沿着这个矛盾读，图 4 的函数代码、图 6 的网络选项、§4.3 的整页类型，保护单位各不相同。

**先分版本。** [2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)写 2013，FAQ 文件头写 2012，所链 PDF 的图 1 标到 2014，图 10–11 已统计 Linux 3.16；另有 Adam Belay 的 **2018** 年旧课件。下文 P23 始终指这份 12 页 PDF，F23 为 FAQ，不用三个年份猜一个“唯一正确”的定版日期。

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

| 先翻到 | 两处对照 | 本页位置 |
|---|---|---|
| [P23 p.3–5](https://pdos.csail.mit.edu/6.S081/2020/readings/rcu-decade-later.pdf#page=3) | 图 2 的调度假设与图 3 的接口承诺；F23 第 2、3、4、11 问 | §2 |
| [P23 p.5–8](https://pdos.csail.mit.edu/6.S081/2020/readings/rcu-decade-later.pdf#page=5) | 图 4、6、7、9 与无图的类型安全内存；F23 第 5、7、8 问 | §3 |
| [P23 p.7–10](https://pdos.csail.mit.edu/6.S081/2020/readings/rcu-decade-later.pdf#page=7) | 图 8 与正文、§5 的语义修补、图 10 与图 11 的不同合计 | §4–6 |
| [F23 全文](https://pdos.csail.mit.edu/6.S081/2020/lec/rcu-faq.txt)与 [S23 旧课件](https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf) | 什么是课堂近似，什么是额外的可扩展性例子 | §8–9 |

下文为按问题重组的中文译述，图和标明“编者”的推演不属于论文原图或实测。

## §1 从“读者不加锁”到生产内核的要求

RCU 的目标不是单纯省掉几个函数调用，而是同时满足三类要求：更新过程中仍可并行读取；同步本身的时间与空间开销很低；读侧同步的执行可预测。论文 §1–2 用真实内核对象说明这些要求为什么重要。

**并行性。** 虚拟文件系统的目录项缓存保存 dentry。应用打开路径时要逐分量查找缓存，另一些线程却在装入新条目、驱逐旧条目。理想状态是读取者互不干扰，更新者也不必让所有读者停下来。把锁做细能够缓解竞争，但如果每次读取仍要改动共享同步状态，就可能在热点上形成新瓶颈。

**空间。** 论文举出的某台服务器缓存约八百万个 dentry。每个对象多几个字节，累计就相当可观。因此不能只说“一个锁只占一个整数，很小”，而要乘以对象总数。RCU 不要求每个读者为每个对象维护共享读计数，但旧版本与回调的延迟回收仍然消耗内存；它不是任何情况下都零额外空间。

**执行开销。** SELinux 的 access vector cache（AVC）可能在一次系统调用中被查多次。原文说，在不自旋、没有缓存未命中时，一次读取只有数百个周期；额外一次代价也是数百周期的缓存未命中，就可能把访问成本翻倍。因此短临界区尤其承受不起跨核同步开销。

**可预测性。** 非屏蔽中断与实时路径不能无限等待一个被打断的持锁者，也不希望因不断重试而没有可预测的结束时间。这里讨论的是 RCU 读侧进入、退出与适用算法的性质，不保证任意放进临界区的业务代码都具有固定执行时间。后面与序列锁组合后，读者也可能重试，不能把简单模型的性质不加区分地继承过去。

课堂已完整推演自旋锁、读写锁、CAS 与缓存行竞争，见[课堂 06:00 起的读写锁](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t0360)和[24:00 的共享写](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t1440)；这里继续研究论文独有的使用模式及测量依据。

## §2 准确的同步契约，以及教学模型的边界

论文 §3 的关键承诺是：`synchronize_rcu()` 返回时，**在它开始等待时已经存在的相关读侧临界区已经结束**。它不会禁止新读者开始，也不需要等到全系统某一刻完全没有读者。删除对象的调用方要先撤销共享结构中的可达入口，再等待宽限期，最后回收对象。

理解这个承诺，要区分三个层次：

| 层次 | 解决的问题 | 不能自动推出的结论 |
|---|---|---|
| 发布与取得指针 | 读者取得完整初始化的对象 | 对象此后永不改变、整个结构是同一时刻的快照 |
| 读侧临界区与宽限期 | 原有读者结束前不回收其对象 | 写者之间已经互斥、任意裸指针可永久保存 |
| 应用自己的写侧与语义协议 | 更新冲突、旧对象、跨字段一致性 | 调用一个 RCU API 就自动完成所有业务正确性证明 |

**图 3 的六个名字，分三对读（P23 p.5）。** `rcu_read_lock` 和 `rcu_read_unlock` 界定需要保护的区间；`rcu_assign_pointer` 和 `rcu_dereference` 管理入口的发布与取得；`synchronize_rcu` 和 `call_rcu` 则让后续动作等到相关的旧区间结束，前者由调用线程同步等，后者交给回调。图中的函数形参是论文的概括，不能据此推导实际内核的回调签名或宏实参层数。

### §2.1 非抢占教学模型，不是所有 RCU 变体

PDF p.3 图 2 使用每核 `preempt_disable` 计数；读侧进入加一，退出减一，支持嵌套。这个计数是 CPU 本地状态，并不是所有读者争抢的全局变量。简化的等待函数让当前线程在每个核上执行一次，以证明各核都经过调度切换。

在这个模型中，读者不能在保护范围内主动睡眠；禁止抢占的目的，是避免线程保留旧对象指针时被切走，使“每核已经切换”失去证明作用。**禁止抢占不等于禁止所有中断。** [课堂 60:00 窗口内的 61:32–61:59](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t3600) 明确说定时器中断仍可能发生，只是不因此切换线程；官方 `l-rcu.txt` 第 155 行的 “Disable timer interrupts” 是更粗的教学简写，不能据它把 API 解释成一律关闭中断。

论文 p.11 §7 还明确提到其他 RCU 实现：采用不同系统事件，有的支持读侧被抢占，有的允许睡眠，也存在用户态实现。这些属于不同规则和实现，不是把本课 `preempt_disable` 模型原封不动搬过去。使用实际 Linux 接口时必须明确对应 RCU flavor；本页不把 2020 课堂模型冒充所有年份、所有配置下的 Linux 行为。

### §2.2 批处理把通信摊薄，也延长回收等待

真正的实现不必让每一个调用者逐核迁移。论文说明，内核可记录每核经过静止状态的进展，等待所需报告到齐。每次读侧退出都立即向所有等待者发消息，会重新增加共享通信；利用调度事件批量汇报，则让大量读侧活动共享较少的通知。

论文 p.3 描述大约每个调度时钟 tick 报告一次每核状态，并引用一次批处理满足超过 1000 次 `synchronize_rcu` / `call_rcu` 请求的能力。这里的 **1000 是同批完成的请求数，不是每秒吞吐率**。它说明摊销方式，而不是保证任意负载都固定达到这个数字。

代价是延迟：某个对象的最后一位读者其实可能很早就结束，但实现为了便宜地收集证据，仍等到较晚的批次。异步回调把这段等待从调用者路径移走，却保留未释放对象；加急同步则以更高协调成本减少延迟。论文没有给出一个对所有负载成立的固定宽限期长度。

### §2.3 屏障接口不能简化成“总会发完整 fence”

`rcu_assign_pointer` 的作用，是按要求发布一个已经初始化的对象；`rcu_dereference` 则表达按 RCU 规则读取共享指针并使用其目标。论文 p.3–4 说明它们包含依架构而定的编译器约束与必要机器指令，并特别举出 DEC Alpha 的读侧屏障需求。

FAQ 用 `__sync_synchronize()` 加赋值的形式帮助理解“初始化先于发布、取得指针先于使用”的关系。这是**教学近似**，不是完整的现代 Linux 宏展开，更不能推出所有平台的 `rcu_dereference` 都执行全硬件内存屏障。真实实现还必须约束编译器对共享指针的重取、推断或重排；不能自行用普通指针读写、`volatile` 或一条看起来相似的 fence 替代正式接口。

课堂[46:21–48:00](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2700)、[48:00–48:18](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2880) 对“地址依赖已存在，为什么还需要读侧机制”的问答没有给出确定的硬件例子；本节给出论文的限定，不把讲者现场猜测写成已证事实。

## §3 五种使用模式：RCU 不只是替换一个读锁

### §3.1 等待已经开始的活动完成：NMI 处理器注销

论文 §4.1、p.5 图 4 的例子是动态注册与注销 NMI handler。NMI 是 non-maskable interrupt，可用于硬件故障、CPU 性能采样、看门狗等；普通屏蔽中断的办法不能把它挡住。

内核维护一个处理器链表。中断发生时，遍历链表并执行处理函数；注册、注销则改变链表。读者很多、配置修改少，符合 RCU 的访问模式。但这里不仅有性能动机，还有死锁问题：若普通代码持有链表锁时被 NMI 打断，而 NMI handler 又尝试取同一把锁，它会等待一个暂时根本无法继续执行的持锁者。

RCU 让中断路径在读侧保护范围内遍历，不争抢那把写者锁。注销按两个阶段进行：

1. 在写者互斥保护下，把 handler 从可发现的链表中摘除，然后释放写者锁。
2. 等宽限期，确保摘除前可能已经进入 handler 的执行都结束。

随后才可卸载模块并释放其代码内存。图 4 的 `unregister_nmi_handler` 只画到同步等待，**没有画出释放模块代码的调用**；不能把图里不存在的调用当作实际实现。

这个模式说明，RCU 的“读者”不必只是读取几个字段，也可以是需要等它完成的一段活动。确定性与低开销来自读侧不等待写者；注销操作本身仍需等待，而且同步等待应发生在允许阻塞的上下文，不是在 NMI 中任意调用。

<form class="rag-reel" id="nmi-unload" tabindex="-1" aria-labelledby="nmi-unload-title">
<div class="rag-toolbar">
<strong id="nmi-unload-title">图 4 的 handler 已经摘掉，为什么还不能卸载模块？</strong>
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
<figure class="diagram" id="nmi-unload-full" title="全图 · 保护的是一段执行"><img src="assets/diagrams/nmi-unload.svg" width="480" height="360" alt="H 表示待撤销的处理函数。后来遍历者直接到 G，但核 A 可能还在执行 H 的指令；核 B 仍须等待。" /></figure>
<p><strong>保护的是一段执行</strong>H 表示待撤销的处理函数。后来遍历者直接到 G，但核 A 可能还在执行 H 的指令；核 B 仍须等待。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="nmi-unload-1" title="1 / 4　反例：遍历也拿写锁"><img src="assets/diagrams/nmi-unload-1.svg" width="480" height="360" alt="若 NMI 打断了正持有 L 的代码，随后也等待 L，原持锁者无法继续到解锁处。多加一把普通读侧路径上的锁不一定更安全。" /></figure>
<p><strong>反例：遍历也拿写锁</strong>若 NMI 打断了正持有 L 的代码，随后也等待 L，原持锁者无法继续到解锁处。多加一把普通读侧路径上的锁不一定更安全。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="nmi-unload-2" title="2 / 4　图 4 的选择"><img src="assets/diagrams/nmi-unload-2.svg" width="480" height="360" alt="NMI 在读侧保护内遍历并调用 H。写者之间仍用链表锁，但处理 NMI 不必去抢那把锁。" /></figure>
<p><strong>图 4 的选择</strong>NMI 在读侧保护内遍历并调用 H。写者之间仍用链表锁，但处理 NMI 不必去抢那把锁。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="nmi-unload-3" title="3 / 4　先阻止后续查找"><img src="assets/diagrams/nmi-unload-3.svg" width="480" height="360" alt="核 B 摘掉 H，释放更新锁，随后调用同步等待。此后新遍历可以越过 H，已经进入 H 的旧执行不能被强行抹掉。" /></figure>
<p><strong>先阻止后续查找</strong>核 B 摘掉 H，释放更新锁，随后调用同步等待。此后新遍历可以越过 H，已经进入 H 的旧执行不能被强行抹掉。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="nmi-unload-4" title="4 / 4　再等旧调用完成"><img src="assets/diagrams/nmi-unload-4.svg" width="480" height="360" alt="当相关旧读侧区间都结束，且没有其他来源持有代码引用，才满足这里讨论的卸载条件。图 4 本身没有画出卸载实现。" /></figure>
<p><strong>再等旧调用完成</strong>当相关旧读侧区间都结束，且没有其他来源持有代码引用，才满足这里讨论的卸载条件。图 4 本身没有画出卸载实现。</p>
</div>
</div>
</form>

### §3.2 临时存在性保证：IP options 与长期引用

论文 §4.2 将一种用途称为 Reference Counting，但其中并没有对共享整数执行逐读者增减。它要达到的是引用计数常见的目的：**有人使用对象时，内存不能被回收。**

p.6 图 6 给出 socket 的 IP options。`udp_sendmsg` 在准备数据包时进入读侧临界区，通过 RCU 指针取得当前 options，若非空就把选项复制到包中，然后退出临界区，之后才把包排队发送。退出后使用的是包内副本，不再依赖旧 options 对象的寿命。

更新侧用完整的新选项对象替换 socket 指针，并通过 `call_rcu` 延后释放旧选项。发送线程若先取得旧版本，可以完成那次复制；之后取得新版本的线程则复制新选项。接口必须容许与设置操作重叠的发送采用旧配置，而不能要求修改时所有在途读取瞬间重启。

若调用者需要在睡眠后继续持有对象，短期读侧保护不够。论文提出与传统引用计数组合：在短读侧保护仍有效时取得长期引用，随后退出 RCU 临界区；回收必须同时满足长期引用消失和相关宽限期结束。FAQ 也指出，xv6 `struct file` 这样的长期引用不能仅靠本课 RCU 模型替代。

> 编者注：图 6 是省略许多上下文的伪代码，没有展示完整的写者序列化、参数分配和错误处理。它演示的重点是发布新选项与延后释放旧选项，不是一份可直接复制到 Linux 的函数实现。

### §3.3 保持类型，不一定保持对象身份

论文 §4.3 讨论更微妙的 type-safe memory。通常的存在性保证要求一个对象在读者使用期间不被回收复用；类型安全内存则允许某个位置被**同类型的新实例**复用，但不让它突然变成另一种布局。读者仍需要检查身份或版本，发现复用后放弃、回滚或重试。

Linux slab 分配器把页切成相同类型的对象。对象可以在 slab 内被释放与重用；整个 slab 页完全空闲后，才可能归还页分配器，继而分配给其他类型。论文使用当时的标志名 `SLAB_DESTROY_BY_RCU`：把“页可能转变为其他类型”的时机延后到宽限期之后。**这不等价于每一个槽位里的旧对象都保持原身份不变。**

例子是反向页映射。内核从物理页相关信息找到匿名虚拟内存映射对象 `anon_vma`，而另一线程可能正在取消映射并释放它。若在每个物理页描述符中增加锁，空间成本很高；直接把全部析构移到 RCU 回调也有问题，因为旧代码的释放路径可能需要 mutex，阻塞一个回调就可能拖住整批回调处理。

类型安全分配提供一个工程折中：在允许辨认对象复用的条件下，保住布局与检查所需信息，同时避免立刻重写所有依赖既有析构行为的代码。论文脚注还提醒，一个 `anon_vma` 通常对应多个物理页，不能把它误读成严格的一页一对象关系。

<form class="rag-reel" id="typed-slab" tabindex="-1" aria-labelledby="typed-slab-title">
<div class="rag-toolbar">
<strong id="typed-slab-title">同一个地址，宽限期内怎么已经不是原来的对象了？</strong>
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
<figure class="diagram" id="typed-slab-full" title="全图 · 这里改变了保护单位"><img src="assets/diagrams/typed-slab.svg" width="480" height="360" alt="图按历史论文的类型安全内存模型画，不是普通 RCU 节点的存在性保证。整页受保护；同一槽内的实例身份未必保持。" /></figure>
<p><strong>这里改变了保护单位</strong>图按历史论文的类型安全内存模型画，不是普通 RCU 节点的存在性保证。整页受保护；同一槽内的实例身份未必保持。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="typed-slab-1" title="1 / 4　先记住乙的地址"><img src="assets/diagrams/typed-slab-1.svg" width="480" height="360" alt="设一页由四个同类型对象组成。读者在保护区内得到第二槽地址。它需要的是乙，不是任意同类型对象。" /></figure>
<p><strong>先记住乙的地址</strong>设一页由四个同类型对象组成。读者在保护区内得到第二槽地址。它需要的是乙，不是任意同类型对象。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="typed-slab-2" title="2 / 4　原址换成戊"><img src="assets/diagrams/typed-slab-2.svg" width="480" height="360" alt="释放乙后可以在原槽构造同类型戊。布局没变，身份已经变化；读者协议必须能识别这种复用，需要时放弃或重试。" /></figure>
<p><strong>原址换成戊</strong>释放乙后可以在原槽构造同类型戊。布局没变，身份已经变化；读者协议必须能识别这种复用，需要时放弃或重试。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="typed-slab-3" title="3 / 4　即使整页都空了"><img src="assets/diagrams/typed-slab-3.svg" width="480" height="360" alt="假设其他对象也逐个释放。若此时归还页并立即给其他类型，旧读者连检查身份所需的布局都不再能依赖。" /></figure>
<p><strong>即使整页都空了</strong>假设其他对象也逐个释放。若此时归还页并立即给其他类型，旧读者连检查身份所需的布局都不再能依赖。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="typed-slab-4" title="4 / 4　等待后才能换布局"><img src="assets/diagrams/typed-slab-4.svg" width="480" height="360" alt="待有关的旧读者离开后，页才可交给另一种类型使用。大槽只是示意，不代表论文的实际对象尺寸。" /></figure>
<p><strong>等待后才能换布局</strong>待有关的旧读者离开后，页才可交给另一种类型使用。大槽只是示意，不代表论文的实际对象尺寸。</p>
</div>
</div>
</form>

**编者判断题。** 判断新旧实例时只比较“还是同一地址”够不够？不够。上面第二步甚至连类型都相同。必须有能在并发复用条件下可靠验证身份的协议，不能把“仍可按此布局检查”扩大成“任意读取并继续操作都安全”。图中的甲乙丙丁只用于区分实例，不是论文定义的版本字段。

### §3.4 发布—订阅：动态系统调用扩展表

论文 §4.4、p.7 图 7 用 PowerPC Cell 的系统调用扩展表说明 publish-subscribe：写者初始化整张扩展表，再发布其入口指针；读者取得指针并调用表中的函数。这个模式强调“通过一个受控入口，使准备好的整体可见”。

撤回时先把入口指针发布为 `NULL`，使之后的查找知道扩展表不可用；然后等待宽限期，确保先前取得该表并正在执行其中函数的读者已经结束，才释放表。发布与存在性保证在这里组合使用。

图 7 把进入、调用、退出都放进一个读侧区间，是面向所讨论模型的伪代码；不能据此推断任意会睡眠的系统调用都能直接放进这种不可抢占读区间。单纯管理表指针和管理被调用代码的生命周期，也必须按实际系统共同设计。

### §3.5 替代读写锁：PID 查找及其语义变化

论文 §4.5 的 PID 表使用读侧临界区查找，更新者用桶级锁管理修改；需要在查找返回后继续使用进程对象时，另取得引用。它兼顾热点查找与长期持有，不要求把整个调用过程都留在 RCU 临界区内。

然而，“用 RCU 替代读锁”并不保证原有读写锁的所有观察结果都保留。两个写者往不同桶加入 A、B；两个并发读者以相反次序查看它们，可能各自看到自己的第一个目标，却没看到第二个。论文用此说明，多个对象之间的观察次序与快照性质需要重新分析，不能只证明单个指针有效就结束。

> 原文伪代码问题：已查看 p.8 图 9。其 `pid_remove` 先通过 `p` 把槽位置空，再判断 `*p` 并把它传给回调，没有显式保存被摘除对象；照抄会丢失需要回收的旧指针。`pid_free` 的减引用返回值语义也未完整定义。这里解释模式，不把该图当可运行的正确实现。实际设计应在写锁保护下保存旧对象，并依据真实引用计数 API 判断何时释放。

**编者把图 6 与图 9 并排读。** 图 6 的临界区结束时，包里已有自己的选项字节；图 9 则希望把活的进程对象交出去，不能靠把地址复制到返回寄存器来延长寿命。前者把需要的数据搬过边界，后者把保护责任交给长期引用协议。若长期引用的获取可能与最后一次释放竞争，就要证明“在保护内取得可持续引用”这一交接真实成立。不能为了省一次原子操作而在退出之后才加计数。

还有一个文字陷阱：p.8 左栏在讲删除时写到向桶里添加进程，与删除语境及右栏置空操作不一致；不能据此把“增加进程”当成注销步骤。

## §4 性能结果：条件、单位、图文差异

论文 §4 的实验条件为：**16-CPU、3 GHz Intel x86 系统，Linux 2.6.23，测试写成内核模块**。这些是该论文历史测量条件，不是 2020 录像时的新测试，更不是本次制作页面运行出来的结果。

### §4.1 图 5：空读侧临界区与共享引用计数

每个 CPU 一个线程，循环执行一种同步动作：或者进入、退出一个空 RCU 读侧临界区，或者把同一个共享引用计数加一再减一。

- 横轴：参与的 CPU 数。
- 纵轴：一次完整同步动作的开销，单位 **nanoseconds（ns，纳秒）**，对数刻度。
- 比较对象是同步开销，不包括遍历对象、处理数据包或完整系统调用的业务工作。

| 测试项 | 1 CPU | 16 CPU | 原文定位 |
|---|---:|---:|---|
| 空 RCU 读侧区间 | 6 ns | 保持大致恒定，正文未另给精确端点 | p.4 §4.2；p.5 图 5 |
| 共享引用计数一增一减 | 66 ns | 2819 ns | p.4 §4.2；p.5 图 5 |

图 5 的 RCU 曲线接近水平，引用计数曲线随核数显著上升。原文用“超过 400 倍”形容十六核下该同步微基准的差距。**这不能改写成整个内核或所有应用快了 400 倍**：分配、复制、回收、真正的查找与其他瓶颈都未包含在这个空区间比较中。

### §4.2 图 8：读锁比较存在明显的图文不一致

论文 p.7 §4.5 的文字明确给出：

| 同步动作 | 1 CPU | 16 CPU |
|---|---:|---:|
| RCU 进入、退出 | 6 ns | 描述为相对恒定，未给精确值 |
| 读写锁的读锁获取、释放 | 89 ns | 6654 ns |

原文说明 x86 上该读锁路径涉及两条原子指令，单核就比空 RCU 区间昂贵，跨核竞争会进一步增加代价。

**图文差异必须保留。** 实际查看 p.8 图 8：纵轴标注仍是 `Overhead (nanoseconds)`，范围从 `1e-05` 到 `10000`；但 RCU 曲线画在约 `1e-4` 到 `1e-3` 附近，与前页正文的 6 ns 明显不一致。这里采用有明确文字依据的 6、89、6654 ns 进行说明，不猜测坐标应改成什么单位，也不按异常曲线计算加速倍数。图上 RCU 随 CPU 数上升略变的形状，也不能用来推算一个可信的精确端点。

**编者复算。** 单核空读区间与传统读锁这组正文数字给出 $89/6≈14.8$。设每次查找另有相同的 600 ns 纯业务时间，即使忽略写者、缓存变化与回收，整个查询之比也只剩 $(600+89)/(600+6)≈1.14$。600 ns 是假设，不是作者数据。另外，课程提纲将读写锁开销指向图 5 上线；按本 PDF 图注，那里比较的是共享**引用计数**，读锁应读图 8 及 p.7 正文。

### §4.3 这些测量没有回答什么

微基准说明“读者修改同一共享位置”可能非常昂贵，但它没有单独给出应用改造后的端到端吞吐量，也没有系统扫描读写比例、对象大小、复制成本、宽限期尾延迟与待回收内存的全部组合。

更不能把 Linux 2.6.23 的传统共享整数读写锁结果推广成所有现代读写锁实现。论文脚注本身就提到后来一些更可扩展的读写锁使用 RCU 或类似技术。本文没有复现实验，也不以“原文有图”替代对部署负载的实际测量。

## §5 三类算法改造：让应用容许并发读写

论文 §5 针对的不是内存安全一个问题，而是去掉读写互斥后，应用可能观察到不允许的状态。

### §5.1 增加一层间接访问，发布一致的对象版本

如果多个字段原先依靠写锁一次性对读者生效，机械去锁会让读者看见中间状态。把需要一致更新的字段放到同一个独立对象中，写者准备完整新版本，再发布一个入口指针，能把这些字段的一致性绑定到版本选择上。

这一原则在课堂链表与树的推导中已经展开，见[课堂 36:00 的链表](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2160)和[39:00 的提交写](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2340)。论文进一步强调，链表、哈希表和搜索树原本就常有间接访问，因此不一定需要为 RCU 引入全新的组织形式。

### §5.2 标记已失效对象，防止“内存还活着”被误当作“仍有业务资格”

完整旧版本不等于合法当前对象。System V 信号量被应用删除后，即使为了旧读者安全还没释放其内存，继续把它当作可用信号量也可能违反接口语义。

论文描述为每个信号量对象增加 obsolete 标志：删除时设置，查找者在 RCU 保护下找到对象后检查；若已失效，则按查找失败处理。这里解决的是逻辑删除后的资格问题，而不是对象内容半初始化的问题。

标志并非脱离上下文的一次普通检查就足够。原文给的是模式，实际仍要把检查、并发状态变化及后续操作纳入同一语义协议。本课没有展开具体 System V IPC 的全部实现，不能把这个小节当作可直接编译的补丁。

### §5.3 检测版本变化并重试，避免从不同时间拼出不存在的路径

有些时候，发现对象过期后不应直接失败，而应重新查找新版本。论文举出 RCU 与 sequence lock 的组合：写者开始修改时把序号从偶数推进为奇数，结束时再推进为偶数；读者只有在前后看到相同的偶数序号时，才能接受读取结果。

读者先读取序号；若正在写，则等待或重试。随后在 RCU 保护下访问对象，再检查序号是否改变；若改变，丢弃这一轮观察并重新执行。RCU 负责对象寿命，序号校验负责判断观察是否跨越了更新，职责不同。

VFS 路径查找的例子尤其直观：目录项可被并发重命名或移动，读者逐分量查找时，可能把不同时刻的片段拼成一条从来没完整存在过的路径。序号验证帮助识别这种不一致并重试。

这一改造带来代价：更新很多时，读者可能多次重来。RCU 本身的读侧进入/退出便宜，并不保证与重试协议组合后的整个操作仍有固定延迟。

<form class="rag-reel" id="retry-sequence" tabindex="-1" aria-labelledby="retry-sequence-title">
<div class="rag-toolbar">
<strong id="retry-sequence-title">图中读到的两次序号都是偶数，为什么仍要重试？</strong>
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
<figure class="diagram" id="retry-sequence-full" title="全图 · 序号要相等且为偶数"><img src="assets/diagrams/retry-sequence.svg" width="480" height="360" alt="用一份被同一序号覆盖的状态演示。真实路径查找还需验证相关目录项；不能用一个不相关的计数器代表整个 VFS。" /></figure>
<p><strong>序号要相等且为偶数</strong>用一份被同一序号覆盖的状态演示。真实路径查找还需验证相关目录项；不能用一个不相关的计数器代表整个 VFS。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="retry-sequence-1" title="1 / 4　读者从八开始"><img src="assets/diagrams/retry-sequence-1.svg" width="480" height="360" alt="先读到偶数 8，进入受保护区间。设读者已经复制一部分字段。退出前对象可安全访问，但不保证其他字段没变。" /></figure>
<p><strong>读者从八开始</strong>先读到偶数 8，进入受保护区间。设读者已经复制一部分字段。退出前对象可安全访问，但不保证其他字段没变。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="retry-sequence-2" title="2 / 4　写者开始更新"><img src="assets/diagrams/retry-sequence-2.svg" width="480" height="360" alt="序号变为奇数 9。新的读者若此时开始，不能把这一轮当作稳定状态；先前的读者还需在尾部复核。" /></figure>
<p><strong>写者开始更新</strong>序号变为奇数 9。新的读者若此时开始，不能把这一轮当作稳定状态；先前的读者还需在尾部复核。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="retry-sequence-3" title="3 / 4　写者结束，读者复核"><img src="assets/diagrams/retry-sequence-3.svg" width="480" height="360" alt="结束后序号为 10。虽然又是偶数，但不等于 8，故不能把刚才读到的片段拼成一次合法观察。" /></figure>
<p><strong>写者结束，读者复核</strong>结束后序号为 10。虽然又是偶数，但不等于 8，故不能把刚才读到的片段拼成一次合法观察。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="retry-sequence-4" title="4 / 4　重新执行整轮"><img src="assets/diagrams/retry-sequence-4.svg" width="480" height="360" alt="再次开始和结束都得到 10，所需字段按协议复制完毕，才接受这个结果。若写者持续更新，重试次数可能很高。" /></figure>
<p><strong>重新执行整轮</strong>再次开始和结束都得到 10，所需字段按协议复制完毕，才接受这个结果。若写者持续更新，重试次数可能很高。</p>
</div>
</div>
</form>

**编者给出具体的路径反例。** 起初有目录 `/a`，里面还没有 `x`。读者取到该目录对象；写者把 `/a` 移到 `/b`，随后在其中创建 `x`。读者若只沿旧地址继续查，就可能拼出从未成立的 `/a/x`。保留目录对象的内存不足以证明这个路径存在过。图中单一序号只用来说明重试判据，假设它覆盖被观察的变化、遵守次序要求且一轮中不会绕回。实际路径有多处需要验证。

## §6 使用统计：规模与密度是两个不同指标

论文 §6、图 1、图 10–11 展示源码中的 RCU 使用情况，不是运行时采样，也不是性能曲线。

图 1（p.2）横轴是年份，图注写 2002–2014；纵轴是 RCU API 使用处数量。引言仍提到 2013 年超过 6500 处，但当前图已经延伸到 2014。这是这份 PDF 带有后续内容的直接证据，不能把所有数据统称为“2013 年实测”。

图 10（p.10）按 **Linux 3.16 子系统**统计，列出调用处数、代码行数和每千行使用密度。计数不含通过包装函数或宏间接发生的使用，行数统计源树中的 `.c` 与 `.h`。

| 子系统 | 使用处数 | 代码行数 | 每千行使用数 |
|---|---:|---:|---:|
| ipc | 92 | 9094 | 10.12 |
| virt | 82 | 10037 | 8.17 |
| net | 4519 | 839441 | 5.38 |
| security | 289 | 73134 | 3.95 |
| kernel | 885 | 224471 | 3.94 |
| block | 76 | 37118 | 2.05 |
| mm | 204 | 103612 | 1.97 |
| lib | 75 | 94008 | 0.80 |
| fs | 792 | 1131589 | 0.70 |
| init | 2 | 3616 | 0.55 |
| include | 331 | 642722 | 0.51 |
| drivers | 1949 | 10375284 | 0.19 |
| crypto | 12 | 74794 | 0.16 |
| arch | 249 | 2494395 | 0.10 |
| tools | 2 | 144181 | 0.01 |
| 图 10 全部子系统合计 | **9559** | **16257496** | **0.59** |

编者将 15 行分别加总，得到 9559 处、16257496 行，与图内合计一致。网络子系统占 $4519/9559≈47.27\%$ 的使用处，但只占 $839441/16257496≈5.16\%$ 的代码量；配置与路由等读多写少数据能解释这种集中。IPC 的绝对数量不大，却有最高密度，约每百行一次。驱动的绝对数量高，密度则低。不能只用某一列断言哪个子系统“最依赖 RCU”。

图 11 同在 p.10，但按 **API 功能类别**统计：

| 类别 | 使用处数 |
|---|---:|
| 读侧临界区 | 4431 |
| 指针解引用 | 1365 |
| 同步等待/回调相关 | 855 |
| 链表遍历 | 813 |
| 链表更新 | 745 |
| 指针发布 | 454 |
| RCU 指针注解 | 393 |
| 初始化和清理 | 341 |
| lockdep 断言 | 37 |
| 图 11 合计 | **9434** |

编者按图后正文重组：解引用与遍历 $1365+813=2178$；同步、链表更新与发布 $855+745+454=2054$；其余辅助用途 $393+341+37=771$。再加 4431 个读侧区间，恰得 9434。两张表的分类维度不同，原文总数也确实不同：9559 与 9434。它们不能强行配平；论文没有在这里交代 125 处差额的具体原因，本页不把差额武断归因于某一项宏或注解。

论文还讨论架构相关代码为何密度很低：操作硬件寄存器等状态通常必须原地更新，无法总是构造“新硬件状态副本”给读者并存读取；另外有些配置路径不频繁，性能优化的收益本就有限。这些是作者对统计的解释，不是因果实验。

## §7 与其他回收方式的关系

论文 §7 把 RCU 放进更广泛的并发回收背景中。DYNIX/ptx、Tornado、K42 等系统有相近思想；不同方案选择不同的“所有旧使用者已经离开”证据。Hazard pointers 则让读者发布自己正在保护的引用，因此也能推迟回收，但读者需要写保护状态，某些架构上还需屏障。Epoch-based reclamation 以阶段推进组织类似的安全条件。

这些方法共享的核心问题是：**如何在不误回收的前提下，廉价地证明旧使用者已经结束？** 具体成本落在读者、回收者还是批次之间，各不相同。本文只整理指定论文对这些工作的定位，没有声称实际阅读了所有被引论文或复现其比较。

RCU 也不是完整垃圾收集器。程序员仍要指出哪些对象已经从结构中摘除、可以候选回收，并保证访问处在正确保护范围内；RCU 帮助决定这些候选对象何时可以安全回收，不会自动追踪任意 C 指针的可达性、找出所有垃圾。

论文 §8 的结论可归纳为：RCU 的成功来自一组可组合的模式——等待完成、临时引用、类型安全内存、发布订阅、替代读写锁——以及为了保住应用语义而进行的算法改造。它的普及不意味着普通锁已经无用，而是表明生产内核需要多种机制共同处理不同访问模式。

## §8 FAQ 阅读对照与补充

官方 FAQ 有 13 个实际问题；第 27 行把第三题答案误写为 `Q:`，不是第十四个独立问题。为避免重复课堂或论文解释，下面保留每题定位，并只展开新增边界。

| FAQ 问题（按原文顺序） | 回答要点与阅读位置 |
|---|---|
| 1. 等待可能几毫秒，为什么还能快？ | 看收益是否覆盖少量写者的额外成本。课堂 54:00–57:00、69:00–72:00；微基准边界见本页 §4。 |
| 2. `synchronize_rcu` 与 `call_rcu` 有何区别？ | 前者等完成再返回，后者登记回调并先返回；异步仍占着待回收内存。课堂 54:00–57:00，本页 §2.2。 |
| 3. `rcu_read_lock/unlock` 做什么？ | FAQ 说防止定时器引发抢占式切换，退出后恢复。应按本页 §2.1 的非抢占教学模型理解，不等于关闭全部中断。 |
| 4. 指针发布、解引用如何实现？ | FAQ 的全屏障伪代码解释顺序，不是跨架构真实实现；见本页 §2.3。 |
| 5. 谁保护写者之间的竞争？ | RCU 本身不保护，调用方另用锁等办法。课堂 60:00–66:00。 |
| 6. RCU 是否更容易出错？ | 规则与证明责任更多，FAQ 指向内核 RCU review checklist。这里保留这一工程判断，未把外链 checklist 当作已读材料。 |
| 7. 论文的“替代引用计数”指什么？ | 提供临时存在性保证，不是真的数引用；长期引用仍需其他机制。见本页 §3.2。 |
| 8. NMI 是什么？ | 非屏蔽中断；普通关中断不能挡住，锁使用尤其受限。见本页 §3.1。 |
| 9. 读者能看到被替换的旧数据吗？ | 能，重复查共享入口也可能看到不同版本。旧值是否允许取决于接口；见课堂 81:00–84:00、本页 §5。 |
| 10. 为什么 xv6 不使用 RCU？ | xv6 优先教授通用、易解释的自旋锁；QEMU 下也难用教学负载可靠判断这种优化收益。不能由此推论 RCU 对所有真实小机器都无用。 |
| 11. `synchronize_rcu` 怎样实现？ | FAQ 给出每核上下文切换计数的基本思路，并链接另一篇实现论文；本页 §2.2 依据已读指定论文解释批处理，未宣称读完此外链。 |
| 12. 不挡住写者，为什么还能有效？ | 大部分正确性来自写者遵守组织规则，而不只是读者调用一个名字带 lock 的函数；机制负责等待，应用负责正确发布和使用。 |
| 13. 哪些情况不适合？ | 写频繁、必须跨睡眠持裸指针、必须原地更新、不能形成合适提交结构、必须在不能阻塞的上下文同步等待；限制针对本课模型。见本页 §2、§5。 |

FAQ 对旧值窗口提及“纳秒或微秒”的经验尺度，但这不是 API 规定的固定上界；本片 75:00–78:00 也强调不能简单给出统一界限。尤其不要把它理解成“睡眠几微秒就可以释放”，回收需要实际宽限期证据。

对“读者不更新，所以不会丢增量”的解释，也要注意前提：读取计数再写回加一属于读改写，已经不是本讲的纯读路径，不能套用“读者无需协调”来维护共享计数。

## §9 单独翻看 2018 年课件：从单指针发布到接口选择

这 35 页是课表所链的另一份教学材料。以下按页解释 S23，不把它倒填进 2020 年的视频或 P23 的实验。

### §9.1 页 2–20：当心读者也在写

页 2–5 从大内核锁、细粒度锁谈到尽量不共享的系统，也点出分区后可能负载不均。页 6–13 的简化锁把共享计数写入放在入场和退场两端。页 11 问为什么先检查再做 CMPXCHG：**编者解释**，已知状态不合适时先做普通读取，可以少发起一部分争夺写权限的原子操作；最终仍要原子比较，检查本身不提供互斥。

页 14–20 再区分读区间、等待和发布。页 19 多列了 `rcu_dereference_protected`：它需要调用方具备另一份保护条件，例如持有相应更新锁，不能读作“区间外随便取指针”。页 20 点名 DEC Alpha，可与 P23 p.4 和[课堂的地址依赖追问](#/c/mit-6.s081-2020/lec/lec23?v=draft&section=t2700)互证。页 6 写 Linux 中有逾万处 RCU API 使用，不应拿这个课件概数改写更早 Linux 3.16 两表的原始合计。

### §9.2 页 21–25：购物价为什么也需要版本？

课件用价格减优惠额算应付金额。**编者设数**：老版本 `(100, 20)` 付 80，新版本 `(130, 40)` 付 90。若先从旧对象取 100，再重新取入口从新对象拿 40，结果是 60；两个版本各自全都正确，却没有哪个版本卖 60。页 22 在读区间里只取得一份对象指针，再从同一版本读两个字段。页 23 写者在锁内构造并发布，解锁后才等待，伪代码里的 `rcu_synchronize()` 应与页 18–19、P23 图 3 的 `synchronize_rcu()` 区分。复制结构也不等于深复制其中指针指向的名字。

### §9.3 页 26–31：每核计数怎样切回共享计数？

频繁的 `get` 和 `put` 写同一缓存行，课件把普通时期的计数分到各核。进入终止阶段后，用偏置保护共享计数、切换后续操作的模式、等过静止期，再把各核余额合入共享计数，最终减去偏置。关键是不能漏掉已经选择了旧模式、尚未完成本地操作的执行者。它与 P23 图 9 的长期引用结合并非同一段实现。

**编者设数。** 假设切换稳定后两核余额为 3 和 2，共享计数用 100 作示意偏置；汇总前又有一次新模式的 `put`，共享栏变成 99。合入 5 再减 100，真实余额为 4。偏置使汇总中的临时数值不被误判为最后一个引用离开。这里省略标志编码、溢出界限及最终持有者的约定，不能照这个数字实现计数器。课件强调：若大部分引用都在切回共享模式后才增减，分区的优势就小了。

### §9.4 页 32–35：独立文件上的两次 open 会交换吗？

课件用可扩展交换律引出接口本身的限制。假设同一进程的最小空闲 fd 是 3、4，A 和 B 各自打开不同文件。若规定总返回最小空闲编号，先后顺序决定谁拿 3。文件内容互不干扰，返回值仍让调用者辨出次序。放宽编号选择规则可能增加设计空间；课件的直观规则是充分方向，不应反推“不能交换就绝不可能扩展”。这里没有把课件所引的另一篇论文当作本讲指定阅读。

## §10 合上资料后的三个反例

<details><summary>图 4 若先等、再摘除 handler，为什么危险？</summary>

等待返回后、摘除前仍可能进入新的中断处理。它不在刚结束的等待所覆盖的旧活动集合中。先摘除才能阻止这种新进入。

</details>

<details><summary>图 9 的 PID 查找需要增加引用，是否推翻图 5 的结论？</summary>

没有。图 5 比较空读区间与共享计数的一增一减；图 9 的调用者需要跨区间继续持有进程。测量对象不同，后者还要支付长期引用的成本。

</details>

<details><summary>若新旧两个版本都可以合法读取，为什么还要序号？</summary>

允许读到一个旧版本，不表示允许把互不兼容的片段拼成从未存在的路径。寿命证明和整轮观察的有效性证明需要分别给出。

</details>

## 来源、版本映射与阅读记录

| ID | 来源与版本 | 本页实际用途 |
|---|---|---|
| P23 | Paul E. McKenney、Silas Boyd-Wickizer、Jonathan Walpole，[RCU Usage In the Linux Kernel: One Decade Later](https://pdos.csail.mit.edu/6.S081/2020/readings/rcu-decade-later.pdf) | 课表标 **RCU paper (2013)**；当前 12 页 PDF 含图 1 至 2014、Linux 3.16 统计和 2014 引文。保留课程标签，不称其为冻结的纯 2013 版。 |
| F23 | MIT 课程团队，[2020 RCU FAQ](https://pdos.csail.mit.edu/6.S081/2020/lec/rcu-faq.txt) | 文件头称论文 **2012**，与课表 2013 标签并存记录，不自行抹平。读完全部 140 行、13 个问题。 |
| O23 | Robert Morris / MIT，[2020 L23 提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-rcu.txt) | 核对术语及课堂未展开的 NMI、IP options；不把提纲另译一遍。 |
| S23 | Adam Belay，[Kernel Scalability · 2018 slides](https://pdos.csail.mit.edu/6.828/2018/lec/l-rcu.pdf) | 2020 课表指定的旧资料；35 页旧课件单列于 §9。2020 同名 PDF 链接曾返回 404，解析到此 2018 官方地址；不是 2020 录像画面。 |

论文文本已读取 p.1–12，包括 §1–8 与书目，并实际查看全部 12 页渲染图：图 1 在 p.2，图 2 在 p.3，图 3–5 在 p.5，图 6 在 p.6，图 7 在 p.7，图 8–9 在 p.8，图 10–11 在 p.10。正文保存图 8 数值异常与两张统计表合计差异；不重新传播大段论文原文或整页扫描。

2018 slides 的每核引用计数转换与 scalable commutativity rule 没有在 2020 录像中完整讲授；§9 是旧课件独立选读与编者例子，不是 2020 课堂实录。

共享来源抓取于 2026-11-06，服务器 Last-Modified 为 2025-09-05；历史网址不保证字节自课程开课起从未更新。逐文件 SHA-256、使用范围、版本关系见本讲 `sources/manifest.json`。论文授权没有因课程网站的许可而自动扩大；本页是自主中文阅读整理。FAQ 及课程提纲署名 MIT 课程团队，课程网站采用 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)，本页作了中文改写、交叉引用和技术限定。未执行 Linux 性能测试或 xv6 实验。
