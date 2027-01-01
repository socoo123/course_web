---
source: Jeffrey C. Mogul、K. K. Ramakrishnan，Eliminating Receive Livelock in an Interrupt-driven Kernel，USENIX 1996
license: 已核对本地 14 页论文与封面，未发现明确允许全文翻译的许可；以下为自主中文译述与评测解读
status: 已阅读摘要、§1–9、致谢及文献目录；已查看图 6-1–6-6、7-1 原页；未复现实验；页码均为包含封面的 PDF 页序
---

# 第 21 讲精读 · 把丢包点从 IP 队列移走，就赢了吗？

图 6-3 的两个轮询配置都去掉了 IP 输入队列。为什么一个在约 5000 包／秒维持平台，另一个跌到接近零？读 Mogul 与 Ramakrishnan 时，给每次改动标三件事：**最终数什么、谁可以停止输入、谁负责重新启动**。第二次实验把最终处理者换成用户进程，第三次干脆让用户进程与包无关；答案也跟着变了。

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

| 读到这里先停 | 对照的原页（含封面） | 该问的问题 |
|---|---|---|
| §1–4 的要求与故障 | [PDF p.3–5](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf#page=3) | 队列越短，总延迟就一定越低吗？ |
| §5 与 §6.3–6.4 的实现 | [PDF p.6–9](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf#page=6) | 由谁取得 CPU，哪次返回才使轮转成为可能？ |
| §6.5–6.6 的三组对照 | [PDF p.9–12](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf#page=9) | 回调配额和队列反馈能否互相替代？ |
| §7–9 的进度与局限 | [PDF p.11–14](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf#page=11) | 最后一张图为什么不再数包？ |

下文按问题重组原文。标明图号的数值来自作者正文或图上近似读数；三组自绘图均为编者推演，不是原始采样。

## 1. 问题定义：吞吐量要数完成的包

“收到了多少包”不能独自说明网络系统工作得好不好。路由器只有把包送出出口，才完成一次转发；端系统只有把包交给需要它的消费者，网络处理才产生应用价值。如果 CPU 不停响应输入，后续协议或应用却没有机会运行，机器可以极忙而有效吞吐量趋近零。

论文把这种状态称为 **receive livelock（接收活锁）**。它区别于死锁：外部输入下降后，系统通常可以重新前进，不需要打破循环等待；过载期间停滞的原因是资源持续被输入侧占用。

### 1.1 为什么原有中断设计会失效

中断有很好的轻载性质：没有事件时不用反复检查设备，事件发生后又能迅速响应。早期操作系统面对的磁盘等设备，事件频率相对低，而且磁盘完成中断通常对应操作系统先前发出的请求；系统能通过控制请求量影响完成事件量。

网络接收不同。别人可以主动向本机发送数据，广播、组播甚至会把不感兴趣的流量送到本机。RPC、实时媒体等业务也未必采用能约束输入的端到端流控。输入事件率提高后，固定高优先级的接收处理就可能占满系统。只提高硬件速度可以推迟饱和点，不能消除“任何有限容量都可能遇到过载”的问题。

### 1.2 应用与设计要求

作者从三类实际应用中遇到问题：通用操作系统构建的路由器／防火墙、混杂模式的被动网络监测，以及 NFS 等网络文件服务。论文的测量重点选在主机式路由器，因为其最终完成量容易数清楚。

目标不只是提高峰值，还包括：

- **过载仍能保持吞吐。** 输入低于最大无损接收率 MLFRR（Maximum Loss Free Receive Rate）时应基本都能完成；高于它时可以丢包，但完成速率不应向零坍塌。
- **控制延迟与抖动。** 不应为了处理后来的一大串输入，把先到且已处理一部分的包长期搁置。
- **让必要参与者都前进。** 接收、发送、协议处理、其他 I/O、系统维护和用户进程都需要资源。
- **避免把局部过载传播到网络。** 路由控制消息被大量丢弃或延迟，可能让其他节点误判链路失效，触发更多控制流量，形成不稳定反馈。

这些是设计目标；后面的实验直接测得的是转发速率与用户进程可用 CPU，并没有逐一测量上述所有指标。

## 2. 三种病态行为与优先级根源

### 2.1 接收路径的“优先级下降”

4.2BSD 风格的输入路径可以概括为：

```text
接收设备中断 → 驱动取包／链路处理 → ipintrq
                                     ↓
                               IP 协议处理
                                     ↓
                              出口发送队列 → 发送完成处理
```

驱动运行在设备中断优先级 `SPLIMP`；IP 软件中断运行在较低的 `SPLNET`。Digital UNIX 的相近结构则将 IP 处理放在线程中，IPL 为 0。普通进程调度器并不能把设备中断当作普通线程来公平分时。

各阶段间的有界队列可吸收突发，但满了就只能丢包。原设计尽快把数据从小容量 NIC 缓冲搬到主存，避免设备溢出，这个局部目标合理；问题是它被赋予了压倒后续处理的优先权。队列并没有创造 CPU 时间，也没有保证消费者能运行。

**图 6-2，PDF p.9：** 原图纵向箭头表示中断优先级递增，不是时间轴。接收处理高于 IP 转发，发送处理也有自己的执行位置；图中的 `ipintrq` 与输出 `ifqueue` 是两条不同队列。看图时应问各队列的消费者是否真能获得运行机会，而不只是顺着箭头读数据流。

### 2.2 Receive livelock

输入高到驱动始终有工作后，较低优先级的 IP 处理不再运行。`ipintrq` 满了，但驱动仍花时间取包，最后发现无法入队而丢弃。已投资的 CPU 工作全部变成浪费。

中断批处理可以摊薄每次进入中断的固定开销，提高 MLFRR；然而如果批处理本身无限占用高优先级执行，仍会饿死后级。因此“每包少一次中断”与“保证后级前进”不是同一个结论。

### 2.3 延迟放大

一个突发中的首包已经到达，系统却先对整个突发做高优先级链路处理，再处理首包的高层协议。首包的有效交付时间因此被后来的包推迟。以多条 NFS RPC 请求为例，本可开始磁盘工作的请求被挡在前面，磁盘却还闲着。

论文用这个机制说明中断并非在所有负载下都保证低延迟；本篇没有给出覆盖所有修改方案的独立延迟分布曲线。

**编者推演｜只追第一包。** 假设八包同时到达，链路处理每包 10 微秒、交到下游还要 20 微秒，不计切换。先做完八次前段再交第一包，要等 $8\times10+20=100$ 微秒；按包推进，第一包 30 微秒即可交付。总工作仍是 240 微秒。只报每秒包数，会把这 70 微秒的差别完全藏起来。这不是文中测得的 NFS 时间。

### 2.4 发送饥饿

完成发送不只是把包塞进队列。还要把包交给接口、获知发送完成、回收描述符或缓冲，并给硬件提供后续数据。若接收优先级总高于这些操作，就可能发生出口有待发包而发送器空闲。

即使收发中断等级相同，驱动若总先处理接收、永不返回发送处理，也会出现同样问题。后文的“无配额轮询”正说明去掉硬件中断抢占以后，协作式代码内部仍可能把发送饿死。

## 3. 作者提出的调度工具

### 3.1 限制输入活动，而不是无限优先抢救新包

系统可以从队列满、上层无进展、CPU 占用等信号推断过载，并暂时抑制输入中断或输入处理。已经在内部队列中的包代表投入过的工作；与其继续接新包、再在内部丢弃，不如先完成旧包。

恢复输入也需要条件：内部缓冲腾出空间，或定时器到期。只有“关掉”没有“何时重新开启”，会把减载机制变成永久停收。

如果有细粒度时钟，可以累计网络处理消耗的 CPU 周期；没有时，也能用时钟中断采样等粗略办法估计。但这些是机制选项，不是论文主实验里每一种都同时使用。

### 3.2 中断与轮询混合

纯定期轮询有一个两难：轮询太频繁会浪费 CPU，太稀疏又增加事件响应延迟。因此作者采用混合模式：没有待处理工作时允许中断；中断只启动轮询；轮询期间抑制相应设备的后续中断；待处理工作全部完成后再恢复中断。

高负载下，输入本来就几乎总是存在，轮询有用且可以显式分配处理机会；轻载下，睡眠加中断保留快速唤醒的优势。轮询在这里更重要的作用，是为公平调度提供一个可控位置，而非单纯“忙等更快”。

### 3.3 避免前级任意抢占后级

论文讨论两条一般路线：

1. 把几乎全部包处理放在高 IPL，尽量把一个包处理到底，不让下一次输入抢占；但仍需另加办法保证用户进程前进。
2. 在高 IPL 几乎不做工作，只设置需要服务的状态并调度线程；主要包处理在线程中完成。

作者实现采用第二条。两种路线都可以省掉驱动到 IP 之间的排队与软件中断开销，但不能消灭所有队列：等待用户进程读取、等待 IP 分片重组、等待出口发送，都仍有需要排队的理由。

## 4. Digital UNIX 实现：回调、配额与尽早丢弃

系统启动时，修改后的驱动向轮询系统注册接收、发送以及重新使能中断的回调。中断处理只登记某个接口需要服务，并在必要时调度轮询线程，随后保持该设备中断未重新使能。

线程检查已注册设备中哪些需要服务，再调用对应回调。接收回调直接调用 IP 输入处理，而不是把包放进 `ipintrq` 等待另一段处理。这使一个获准从 NIC 进入软件的包，尽可能连续走到下一处真正必须等待的位置，例如出口队列或用户进程输入队列。

每次回调都有**包数配额**，用完就必须返回轮询循环。循环于是可以在多个接口以及接收／发送之间轮转。某接口没有剩余待处理事件后，才调用它的中断使能回调。

如果软件跟不上，接口缓冲先承受短时积压，超出的包在接口端丢弃。这样主机不会已经花费协议处理成本，才发现内部队列根本不能接收。

这里有两个不能省略的条件：

- **直接调用 IP 不等于无限吞吐。** CPU 与出口都有上限；目标是保住可达到的完成速率。
- **轮询不等于公平。** 如果单个接收回调不受限，它可能永远不返回，其他回调仍无法运行。配额负责把公平从口号变成实际控制流。

## 5. 实验条件：哪些数是在什么机器上测得的

论文 §6.1 的配置如下，不能把结果直接当成现代 NIC 的容量指标。

| 项目 | 具体条件 |
|---|---|
| 被测路由器 | DECstation 3000/300，Alpha，Digital UNIX V3.2，SPECint92 为 66.2；刻意使用手边较慢的 Alpha 主机以显露过载 |
| 发包主机 | DECstation 3000/400，SPECint92 为 74.7；内核略作修改以提高生成流量的能力 |
| 网络 | 路由器连接两段除此以外无负载的以太网；本文测量讨论的是当时 10 Mbit/s 以太网 |
| 输入包 | 每次试验发送 10000 个 UDP 包，每包应用数据仅 4 字节，属于小包压力；不是 10000 包／秒固定发包 |
| 目标 | 没有真实目标主机，用静态的虚构 ARP 项让路由器照常转发 |
| 输入速率 | 几秒尺度的平均值，发包器不能精确定步长，短时速率会偏离均值 |
| 输出计数 | 在每次试验前后读取 `netstat` 的出口 `Opkts`，以差值除时间；另用网络分析仪验证计数确实对应实际发出的包 |
| `screend` | 用户态防火墙筛选程序，测试配置允许所有包通过；每包包含一次系统调用，使路径同时经过内核和用户态 |

因此图上的点是一次次试验的结果，不是连续仿真曲线，也没有展示误差条。微小点间差别不宜被解释成某个稳定的精确百分比。

## 6. 图 6-1–6-4：逐步修复，也逐步暴露下游瓶颈

### 6.1 图 6-1：原系统确实出现过载退化

**定位：PDF p.8。** 横轴输入速率，0–12000 包／秒；纵轴输出速率，0–5000 包／秒。实心圆是不经 `screend` 的内核转发，空心方块是经过 `screend` 的路径。

论文文字报告：纯内核转发峰值约 4700 包／秒，随后随输入上升明显下降；若继续增大输入，作者推测会在低于以太网约 14880 包／秒极限的位置达到完全活锁。图中实测最高输入附近仍有非零输出，**不能说图已经实测到该曲线归零**。

`screend` 路径在约 2000 包／秒后就出现明显退化，作者将约 6000 包／秒附近描述为完全活锁。散点在高负载区仍有很小的非零值，因此读图时更准确地说“接近零”，不应把“约 6000”当成精密阈值。

课堂把峰值约读成 5000，用来估算每包 200 微秒；这与论文正文报告 4700 的差别来自量级估算，不能把前者当成重新测量的精确结果。

### 6.2 图 6-3：有配额的轮询与无配额的轮询

**定位：PDF p.10 上图。** 横轴 0–12000 包／秒，纵轴 0–6000 包／秒；全部是不使用 `screend` 的配置。

| 标记／配置 | 观察与解释 |
|---|---|
| 实心圆 `Unmodified` | 原系统，过载后下降 |
| 空心圆 `No polling` | 修改后的代码配置成不轮询；略差于真正原系统，作者不能确定原因，提出路径长度、编译器、指令缓存冲突等可能性 |
| 空心方块 `Polling (quota = 5)` | 到约 5000–5200 包／秒后保持平台；具体点有波动，属于读图近似 |
| 灰色菱形 `Polling (no quota)` | 饱和后骤降至很低输出；并非“改成轮询就都解决了” |

无配额时，接收回调可能不断取包并执行 IP，然后把它们放到输出队列；却一直不返回调度发送完成回调，导致发送描述符不能及时回收。于是原来在 IP 输入队列的丢弃，迁移到输出队列。丢之前做的工作更多，甚至比原系统更坏。

输出队列也不能简单删除，因为出口未必与入口一样快。解决方法是调度必要的发送服务，而不是假设所有包都能同步离开机器。

<form class="rag-reel" id="tx-starves" tabindex="-1" aria-labelledby="tx-starves-title">
<div class="rag-toolbar">
<strong id="tx-starves-title">图 6-3 的菱形为什么会比原系统更差？</strong>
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
<figure class="diagram" id="tx-starves-full" title="全图 · 改掉一条队列，留下另一条"><img src="assets/diagrams/tx-starves.svg" width="480" height="360" alt="从接收回调直接进 IP，原来的输入队列消失了。红色虚线表示接收回调若一直不返回，线程就调不到发送完成回调。" /></figure>
<p><strong>改掉一条队列，留下另一条</strong>从接收回调直接进 IP，原来的输入队列消失了。红色虚线表示接收回调若一直不返回，线程就调不到发送完成回调。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tx-starves-1" title="1 / 4　设出口只能在途一包"><img src="assets/diagrams/tx-starves-1.svg" width="480" height="360" alt="编者把资源缩成一个发送描述符、三个排队位置。A 占用描述符，B、C 已完成协议处理，在出口等。" /></figure>
<p><strong>设出口只能在途一包</strong>编者把资源缩成一个发送描述符、三个排队位置。A 占用描述符，B、C 已完成协议处理，在出口等。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tx-starves-2" title="2 / 4　新包抢在回收前"><img src="assets/diagrams/tx-starves-2.svg" width="480" height="360" alt="A 虽已发出，软件还没有处理完成事件。D 被放在 B、C 后。接收回调看到更多新包，仍没有返回。" /></figure>
<p><strong>新包抢在回收前</strong>A 虽已发出，软件还没有处理完成事件。D 被放在 B、C 后。接收回调看到更多新包，仍没有返回。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tx-starves-3" title="3 / 4　出口满后丢掉 E"><img src="assets/diagrams/tx-starves-3.svg" width="480" height="360" alt="E 已通过 IP 才发现排不进去。每个被丢的包比在入口丢花更多 CPU，而 B、C、D 根本没有获得可用的发送描述符。" /></figure>
<p><strong>出口满后丢掉 E</strong>E 已通过 IP 才发现排不进去。每个被丢的包比在入口丢花更多 CPU，而 B、C、D 根本没有获得可用的发送描述符。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tx-starves-4" title="4 / 4　反事实：强制返回"><img src="assets/diagrams/tx-starves-4.svg" width="480" height="360" alt="若接收配额让线程转到发送侧，软件可以回收 A 占用的资源，把 B 送出。配额不能使慢出口变快，却能阻止饿死它。" /></figure>
<p><strong>反事实：强制返回</strong>若接收配额让线程转到发送侧，软件可以回收 A 占用的资源，把 B 送出。配额不能使慢出口变快，却能阻止饿死它。</p>
</div>
</div>
</form>

**对照的边界。** 图 6-3 中，先比同一修改版的空心方块和灰菱形，才能专门追问“返回轮询循环的频率有什么用”。若把原版实心圆与有配额方块的全部差额都算成“轮询红利”，就漏了直接调用 IP、少一次排队等同时发生的变化。更不能把“无配额时的出口队列”写成已被删除的 `ipintrq`。对照[课堂 84:00 的服务顺序问题](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t5040)。

### 6.3 图 6-4：本地应用需要队列反馈

**定位：PDF p.10 下图。** 横轴 0–12000 包／秒，纵轴 0–3000 包／秒。三种配置均使用 `screend`。原系统与“轮询但无反馈”在高输入下仍会下降；“轮询加反馈”能维持约 2800–3000 包／秒的平台。

原因是 `screend` 的队列仍然存在，而且它是一个用户进程。轮询线程即使公平服务各个网卡，也可能让应用没有 CPU。队列满时继续接新包，只会把活锁往后移动一段。

作者据筛选队列状态暂停输入：

- 本组试验包数配额为 10，筛选队列容量 32 包。
- 队列达到约 75% 满时抑制输入处理和输入中断。
- 队列降至约 25% 满时重新允许输入，形成高低水位滞回。
- 另设约一个时钟 tick、即 1 ms 的超时，避免 `screend` 挂住后永远阻塞其他消费者的输入。

水位是作者任意选择的实验参数，可能还能调优；不是普适最优值。作者指出，同样思想可以用于出口、抓包过滤器等队列，但复杂路径上更难判断某条队列满是否确实由于输入负载饿死其消费者。`screend` 通常是该机唯一应用，所以这里的反馈信号格外直接。

<form class="rag-reel" id="screend-levels" tabindex="-1" aria-labelledby="screend-levels-title">
<div class="rag-toolbar">
<strong id="screend-levels-title">为什么已经腾出十六格，输入还要等？</strong>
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
<figure class="diagram" id="screend-levels-full" title="全图 · 走一次高低水位回路"><img src="assets/diagrams/screend-levels.svg" width="480" height="360" alt="用论文的容量与阈值构造一段轨迹，假设没有提前超时。沿横向看先后，不表示各段时长相等。" /></figure>
<p><strong>走一次高低水位回路</strong>用论文的容量与阈值构造一段轨迹，假设没有提前超时。沿横向看先后，不表示各段时长相等。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="screend-levels-1" title="1 / 4　从十四包开始"><img src="assets/diagrams/screend-levels-1.svg" width="480" height="360" alt="设当前允许输入，筛选队列已有十四包。图中每排八格，绿线在八格后，红线在二十四格后。" /></figure>
<p><strong>从十四包开始</strong>设当前允许输入，筛选队列已有十四包。图中每排八格，绿线在八格后，红线在二十四格后。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="screend-levels-2" title="2 / 4　再放十包"><img src="assets/diagrams/screend-levels-2.svg" width="480" height="360" alt="一次接收配额恰好用完，十四加十等于二十四。高水位触发暂停；这时还有八个空位置。" /></figure>
<p><strong>再放十包</strong>一次接收配额恰好用完，十四加十等于二十四。高水位触发暂停；这时还有八个空位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="screend-levels-3" title="3 / 4　消费八包"><img src="assets/diagrams/screend-levels-3.svg" width="480" height="360" alt="应用消化到十六包，已低于高水位，却尚未低至恢复阈值。滞回让系统不必每腾一格就来回切换。" /></figure>
<p><strong>消费八包</strong>应用消化到十六包，已低于高水位，却尚未低至恢复阈值。滞回让系统不必每腾一格就来回切换。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="screend-levels-4" title="4 / 4　再消费八包"><img src="assets/diagrams/screend-levels-4.svg" width="480" height="360" alt="余八包，恢复输入。若应用卡住，论文另用约 1 ms 超时重开，避免其他消费者永久断流。" /></figure>
<p><strong>再消费八包</strong>余八包，恢复输入。若应用卡住，论文另用约 1 ms 超时重开，避免其他消费者永久断流。</p>
</div>
</div>
</form>

**编者反问。** 当前深度都是 16，怎么知道收不收？从 14 升到 16、从 24 降到 16，状态不同；只看深度快照不能重建控制决策。还要看上次越过的是哪条水位、是否触发超时。若筛选队列和另一条畅通的本地业务共用输入开关，长期停收会连累后者；超时是给旁路保留机会，不是让挂住的 `screend` 恢复。连接[课堂末尾的应用饥饿问题](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t5400)。

## 7. 图 6-5–6-6：配额不是越大越高效

两图均位于 **PDF p.12**，比较 5、10、20、100、无限配额。

### 7.1 不经过 screend：大批次可能再次饿死发送

图 6-5 横轴 0–12000 包／秒，纵轴 0–6000 包／秒。五包配额在过载区约维持 5100 包／秒，十包约 4400；二十包在高负载区约降到 2200–2500；一百包与无限配额更低。这些是原图可读出的量级，非提取自原始测量表。

这说明“降低每次回调调度开销”不是唯一目标。批次越大，其他方向等待越久，越容易发生发送饥饿。即使较大的有限配额比无限循环更好，也不代表它保持了峰值转发能力。

### 7.2 经过 screend 并有反馈：较大配额的风险被反馈限制

图 6-6 横轴仍为 0–12000 包／秒，纵轴改为 0–3000 包／秒。不同配额在高负载下大多稳定于约 2700–2900 包／秒。论文认为较小配额可能使最大吞吐略低，量级约 5%，因为回调固定开销摊销较差；但增加配额也可能增加最坏单包等待时间。

配额一旦大到足以一次把筛选队列推到高水位，队列反馈就接管了限制，继续增大配额的作用趋于有限。

作者综合两组试验提出“约 10–20 包”作为该硬件上的可调经验范围，但这一总结不能掩盖图 6-5 中二十包配置的明显过载损失，更不能照搬为所有平台的最优值。配额与队列反馈必须结合目标负载、吞吐和延迟要求来理解。

## 8. 图 7-1：网络完成进度不等于用户进程公平

解决网络路径内部的活锁以后，作者又运行一个纯计算用户进程，同时向路由器灌入最小包。路由器仍能以完整速率转发，用户进程却几乎没有可测进展。也就是说，“包能出去”还不是通用操作系统的全部目标。

### 8.1 CPU 周期预算

Alpha 提供低开销周期计数器。实现每约 10 ms 开一个统计周期，累计轮询循环花在输入与输出处理上的 CPU 周期；每轮进入、退出时读计数器并求差。累计值超过给网络处理配置的预算，就抑制进一步输入处理；周期结束时由定时器恢复。空闲线程运行也可清空累计量并恢复输入中断。

预算检查不是每条指令都发生，而是在一小批处理之后，所以包数配额仍有作用：它限制一次检查间隔里的工作量。实验直接修改内核全局变量控制网络预算百分比，未实现公开的配置接口。

<form class="rag-reel" id="cycle-budget" tabindex="-1" aria-labelledby="cycle-budget-title">
<div class="rag-toolbar">
<strong id="cycle-budget-title">图 7-1：网络阈值 25%，为什么不保证用户拿到 75%？</strong>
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
<figure class="diagram" id="cycle-budget-full" title="全图 · 把百分比换成刻度"><img src="assets/diagrams/cycle-budget.svg" width="480" height="360" alt="以 10 ms 为窗口，假设每轮正好花 1 ms 处理五包。蓝格是已记账时间，空格只表示不在这几批中，未必全归用户。" /></figure>
<p><strong>把百分比换成刻度</strong>以 10 ms 为窗口，假设每轮正好花 1 ms 处理五包。蓝格是已记账时间，空格只表示不在这几批中，未必全归用户。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cycle-budget-1" title="1 / 4　第一次结账"><img src="assets/diagrams/cycle-budget-1.svg" width="480" height="360" alt="按每秒约五千包换算，五包约需一毫秒。这个近似仅用来说明一次检查的粒度。" /></figure>
<p><strong>第一次结账</strong>按每秒约五千包换算，五包约需一毫秒。这个近似仅用来说明一次检查的粒度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cycle-budget-2" title="2 / 4　尚未超过阈值"><img src="assets/diagrams/cycle-budget-2.svg" width="480" height="360" alt="两批后累计两毫秒。尽管余量放不下另一个完整的等长批次，系统是在每轮之后才检查。" /></figure>
<p><strong>尚未超过阈值</strong>两批后累计两毫秒。尽管余量放不下另一个完整的等长批次，系统是在每轮之后才检查。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cycle-budget-3" title="3 / 4　批末发现超额"><img src="assets/diagrams/cycle-budget-3.svg" width="480" height="360" alt="第三批结束才停输入，已经比 2.5 ms 多出 0.5 ms。即使不再收包，出口与其他内核工作仍然会占 CPU。" /></figure>
<p><strong>批末发现超额</strong>第三批结束才停输入，已经比 2.5 ms 多出 0.5 ms。即使不再收包，出口与其他内核工作仍然会占 CPU。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cycle-budget-4" title="4 / 4　开新窗口"><img src="assets/diagrams/cycle-budget-4.svg" width="480" height="360" alt="定时器清空计数，恢复输入。空闲线程也可以提前重置。不能用这段假想轨迹倒推出图 7-1 的每个点。" /></figure>
<p><strong>开新窗口</strong>定时器清空计数，恢复输入。空闲线程也可以提前重置。不能用这段假想轨迹倒推出图 7-1 的每个点。</p>
</div>
</div>
</form>

### 8.2 图的单位与结果

**图 7-1，PDF p.12 下图。** 横轴是输入包率，范围 0–10000 包／秒；纵轴为用户进程可获得的 CPU 时间百分比，图面范围 0–80%。图例 25%、50%、75%、100% 指的是**网络处理预算阈值**，不是用户进程所获得的份额。

高输入区的读图近似如下：

| 网络预算阈值 | 用户进程可用 CPU |
|---|---|
| 25% | 约 65% |
| 50% | 约 43%–44% |
| 75% | 约 15%–17% |
| 100% | 接近 0 |

结果并不精确等于 `100% − 阈值`。论文给出几类原因：系统本来就有开销，无输入时用户进程也只有约 94%；达到预算后暂停的是输入而非所有发送处理；还有未计入预算的中断成本，以及每批之后才检查造成的超额。

本组测试配额为五包。在约 5000 包／秒的处理速度下，五包可耗约 1 ms，已经占 10 ms 预算窗口的约 10%，因此控制粒度不容忽略。低到中等输入区的短暂下探，作者推测与尚未批处理、逐次中断的额外开销有关。

作者报告本地交互主观上明显改善；但 Telnet 这样的网络交互仍可能因大量丢包而差。给用户进程保留 CPU，并不等于保证它的网络请求一定送达。

## 9. 证据边界、相关工作与结论

### 9.1 本篇没有完成什么测量

作者尚未把修改移植到能充分测出端系统差别的高速网络接口，如 FDDI。测试机已经能塞满所用以太网，因而测 TCP 吞吐未显出差异；论文关于减少排队、锁开销和改善内核间交互延迟的论述有机制依据，但不能冒充本篇提供了完整的 TCP／NFS 性能数据。

硬件、单处理器调度条件、小包流量、空闲测试网络及 `screend` 全部放行，都限制结果的外推。本文没有用这些旧数字预测现代多核、多队列 NIC 的容量，也未复现任何实验。

### 9.2 与早期轮询工作的区别

早期轮询常以减少中断开销为目标；本文更强调公平和完成进度。周期性“clocked interrupts”同样面临频率过高浪费、过低增加延迟的问题；4.3BSD 的多端口终端接收曾在输入较高时转用轮询，也可从避免输入压倒系统的角度理解。

论文没有改变“挑哪个包丢”的尾丢弃策略，改变的是**在何时、投入多少工作后丢弃**。其他丢包选择策略可能有额外收益，但不属于本篇已实现的结论。

### 9.3 最值得迁移的设计判断

不要只让每个局部阶段看起来都很勤奋。必须明确整个请求完成需要哪些阶段、这些阶段争夺什么资源，以及过载时谁应当主动停下来。

本篇的组合是：中断触发轮询、轮询配额分配机会、队列状态反馈保护下游、CPU 周期预算保护其他用户工作、过载时尽量早丢包。它们针对不同失衡，不能互相替代。优化常规路径可以提高饱和点，显式调度与反馈则决定越过饱和点后系统是否还能做成事情。

## 10. 合上论文再判断三次

<details><summary>输入一万包／秒，路由器的 Opkts 也增长一万。能声称对端应用每秒收一万吗？</summary>

不能。§6.1 甚至没有真实目的主机；网络分析仪核实的是出口发送。还要保证比较的是同一时间间隔内的差分，不是读取一次累计计数。

</details>

<details><summary>图 6-5 的 20 包配额明显退化，图 6-6 却没有，哪组无效？</summary>

都可成立。第二组要经过 `screend`，有一个能在高水位叫停输入的额外机制。单次回调的名义上限不再单独决定占用时间。两图纵轴也不同，不能按画在纸上的高度比较绝对吞吐。

</details>

<details><summary>网络预算能让本地命令及时执行，能否据此预测远程终端也流畅？</summary>

远程输入还要先挤进网络，可能早已被丢。图 7-1 是计算型用户进程的可用 CPU，不是 Telnet 的响应时间分位数。

</details>

## 阅读定位、来源与许可

- P21：Jeffrey C. Mogul（DEC Western Research Laboratory）、K. K. Ramakrishnan（AT&T Bell Laboratories），[Eliminating Receive Livelock in an Interrupt-driven Kernel](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf)，USENIX 1996 Annual Technical Conference，San Diego，January 1996。官方课表称 *Receive Livelock (1996)*。
- 使用课程已保存的同一 PDF，SHA-256 为 `c75e77f1c3ca3c718683b4b6d23f6769f8917855c013f2d481420a3990534858`。共 14 页，第一页为 USENIX 封面；所有本页定位均按 PDF 页序，不是推测出的会议印刷页码。
- 已读全文：摘要与 §1（p.2–3）、§2（p.3）、§3（p.3–4）、§4（p.4–5）、§5（p.5–7）、§6（p.7–12）、§7（p.11–13）、§8–9 和致谢（p.13–14 的跨页内容）、文献目录与作者简介（p.14）。双栏文本抽取有交错，图文结合按原节号复核。
- 实际查看图 6-1（p.8）、图 6-2（p.9）、图 6-3／6-4（p.10）、图 6-5／6-6／7-1（p.12）。原页渲染仅保存到本讲 `sources/` 作核对，本页采用自主解释与近似读数，不把旧图重新包装成新测量。
- 本地 PDF 封面、正文及末页未见明确的 CC 或其他全文翻译授权；公开可下载不代表取得全文翻译权。本页为机制与评测的自主中文译述，不是论文逐段全文译文。课程网站的 CC BY 3.0 US 不自动覆盖这篇外部作者论文。
- 官方课堂提纲仅用于核对，不另作译文。课堂按时间的讲解与问答见[中文译稿](#/c/mit-6.s081-2020/lec/lec21?v=draft)；用于复习的模型和自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec21?v=notes)。
