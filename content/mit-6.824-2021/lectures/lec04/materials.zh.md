---
source: Daniel J. Scales、Mike Nelson、Ganesh Venkitachalam，The Design of a Practical System for Fault-Tolerant Virtual Machines；MIT 6.824 Spring 2021 指定 PDF 与 FAQ
license: 未确认论文公开全文翻译许可；本页为自主组织的中文精读、推导与少量术语引用，不是论文全文译本，不转载原图。
status: 完整阅读 PDF 1–10 页（印刷页 30–39），正文 §1–§7、致谢与 §8 参考目录；实际查看图 1–4 与表 1–2 所在页面。未运行 VMware、性能测试或课程实验。
---

# VMware FT 论文精读：已经记下所有输入，为什么还不够？

备机收到最后一份请求，此后主机只做确定性计算，发出结果并崩溃。如果日志里没有“主机走到了输出这一步”，备机能否一处理完请求的到达事件就直接切到真实时钟？

翻到 PDF 第 3 页图 2。先遮住从 output operation 发出的那根箭头，想象备机怎样判断可以接触现实世界；再读 §2.2。这个小改动足以让一台完全做好了输入记录的 VM 给出不相容的结果。

## 1. 论文的贡献不止是“再运行一遍”

假设已经有一套工具，可以录下 VM 的执行，再在另一台机器上精确重放。它很适合调试，却还不直接等于容错服务。要持续提供服务，还必须回答：

- 日志还没复制完成，主机能不能向外承诺结果？
- 备机何时能脱离重放，开始接收新的现实输入？
- 如何避免两台都独立接管？
- 幸存者只有一份时，如何在不中断业务的情况下补出新备机？
- 磁盘、网卡和管理操作中的异步行为怎样纳入复制？

论文 §1–§2 的定位是：在 VMware vSphere 4.0 的确定性重放基础上，补齐输出协议、故障响应和实际运维机制。支持的是单处理器 VM；默认部署中主备在不同物理服务器上，共享虚拟磁盘。

图 1（PDF 第 2 页）把 OS 和 App 都放在 VM 中，主备间有日志通道，两边都能访问共享磁盘。这里“都能访问”不表示正常运行时两份 VM 都把同一写请求发到共享盘；正常外部输出只由主机发出。

读图 1 到图 4 时，依次圈出四个位置：外部设备在哪里、什么时刻允许输出、两台机器各自在哪里排队，以及换成各自磁盘后哪一种 I/O 跨越了不同的边界。

## 2. §2.2：为什么还要记录“输出发生在哪里”

### 2.1 输出要求比“主备最后状态相同”更准确

论文的 Output Requirement 要求：备机接管后的执行必须与主机**已经对外产生的全部输出**相容。

这并不要求备机接管以后还沿着“假如主机没有死本会发生”的未来继续运行。接管后新的网络输入、时钟和中断自然可能不同；不能改变的是已经向外界承诺的历史。

例如客户端已经看到一次写成功，新主机不能在后续读取里表现得像该写从未发生。这里保护的是可观察事实，而不是无限期预测另一台机器的未来。

### 2.2 只确认最近输入，为什么还少一层

把最后一条输入日志的位置记为 $a$，随后实际输出发生在 $b$，且 $a<b$。即使备机拥有 $a$ 及其之前全部日志，它也只知道必须重放到 $a$。

如果主机已经执行并发送了 $b$ 的输出，然后崩溃，而备机在 $a$ 就切换为正常执行，那么一个新到来的真实中断可能在 $a$ 与 $b$ 之间改变执行路径。备机此后未必能重现那个已经暴露的输出。

因此，论文在**每一个输出操作处建立专用日志项**。主机等待备机收到并确认该项，再发送外部输出。输出日志既是接收进度的证据，也是“必须重放到这里”的边界。

即使主机从输入到输出之间没有收到任何事件，“没有事件一直到这里”本身也是备机需要的信息。

假定客户持临时许可请求把 10 加一。输入抵达位置记为 100，程序在 140 检查许可，在 160 回复 11。若在 130 插进定时器中断，许可就会过期，程序会改走拒绝分支。100 到 160 只是自拟的逻辑位置。

<style>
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

<form class="rag-reel" id="missing-marker" tabindex="-1" aria-labelledby="missing-marker-title">
<div class="rag-toolbar">
<strong id="missing-marker-title">为什么一段空白也需要证据？</strong>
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
<figure class="diagram" id="missing-marker-full" title="全图 · 两种接管点。"><img src="assets/diagrams/missing-marker.svg" width="456" height="406" alt="主机执行到一百六十，错误重放在一百三十被新事件带走，正确重放走到边界。" /></figure>
<p><strong>两种接管点。</strong>第 1 行是已发生的输出；第 2 行刻意删去输出项，第 3 行恢复论文规则。只有最后一行必须沿原执行走到 b。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="missing-marker-1" title="1 / 3　主机的历史。"><img src="assets/diagrams/missing-marker-1.svg" width="456" height="406" alt="从位置 a 到 b，P 完成输出。" /></figure>
<p><strong>主机的历史。</strong>主机从输入到输出没有中断，客户端已看见 11。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="missing-marker-2" title="2 / 3　过早放开。"><img src="assets/diagrams/missing-marker-2.svg" width="456" height="406" alt="新中断使错误的备机偏离原路径。" /></figure>
<p><strong>过早放开。</strong>B 若只知道位置 a，从此自由执行，本机在 130 的定时器可以改写分支。已发送的结果就无法再由这条新历史解释。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="missing-marker-3" title="3 / 3　规定重放下界。"><img src="assets/diagrams/missing-marker-3.svg" width="456" height="406" alt="正常备机按已有证据走到 b，保持输出相容。" /></figure>
<p><strong>规定重放下界。</strong>B 已记录 b。没有经过主机记录的真实中断不能插入该区间；重现到 b 才满足这次输出所需的边界。</p>
</div>
</div>
</form>

### 2.3 图 2 中，ACK 和执行不是一件事

PDF 第 3 页的图 2 展示主备两条时间轴。输入、异步事件和输出操作都产生日志箭头；外部输出在关联确认到来以后才放行。主机后续失败，备机完成已有日志的重放再接管。

备机发 ACK 时，只需日志已进入其接收缓冲，未必已运行到对应点。主机也不必因一个网络输出被暂缓而整体停止：guest OS 常使用异步 I/O，可以继续处理其他计算。

这里有一个重要优化原则：**延迟不可撤销的外部效果，不等于停止所有内部工作。** 但它有资源上限；缓冲区满了，主机仍会被迫暂停，见 §3。

### 2.4 故障切换没有自动得到恰好一次输出

论文紧接着指出，备机不能分辨主机是在最后一次发送之前还是之后崩溃，因此允许丢包和重复包交由已有网络机制处理。TCP 对相同连接中的重复数据有处理办法，并不意味着任意应用请求的新一轮重试都天然幂等。

接管流程还包含两个具体动作：向网络通告新主机的 MAC 地址，让交换机更新位置；对某些未完成磁盘 I/O 重新发起请求。两者说明“VM 内存一致”还不是完整的外部恢复过程。

## 3. §3.1–§3.3：重建、流量控制与管理面

### 3.1 FT VMotion 是克隆运行状态

普通 VMotion 把运行中的 VM 迁移到另一宿主机；FT VMotion 保留本地 VM，同时在远端建立精确副本。它还建立日志通道，让源进入主机记录模式、目标进入备机重放模式。

论文称典型中断小于一秒。这是**克隆过程中的暂停**，不是复制全部状态的总耗时。故障之后，集群管理服务根据资源和约束选择新宿主机，自动启动该流程，通常在数分钟内恢复冗余。

因此不能把课堂简图中的“停住、复制、再运行”理解成复制期间一直停止服务，也不能把论文的“自动恢复”改写为管理员必须逐次操作。

### 3.2 三种时间需要分别测量

| 时间 | 决定因素 | 论文中的说明 |
|---|---|---|
| 故障检测时间 | 心跳、日志流、确认流与超时 | §2.3：几秒量级 |
| 接管前追赶时间 | 已接收但尚未重放的日志 | §3.2：与故障发生时执行落后相关 |
| 恢复冗余时间 | 资源选择、状态克隆、建立新备机 | §3.1：通常数分钟；其中暂停通常小于一秒 |

这些都是论文给出的系统行为或经验描述，不是本页实测值。作者在摘要中称切换对客户端透明，也不应被读成严格的零延迟：故障检测和重放仍需要时间。

### 3.3 图 3：缓冲区把网络接收与客户机执行解耦

PDF 第 5 页图 3 展示两侧 hypervisor 各自的 log buffer。主机生成日志，尽快送出；备机收到日志，先进入缓冲并回 ACK，客户机随后消费。

- 备机需要下一条日志而缓冲为空：停止重放，等日志到来。
- 主机需要记录但缓冲已满：不能丢记录，只能暂停，等数据排出。
- 备机长时间慢于主机：即使网络很快，消费瓶颈也会向前传导，最终拖慢主机。

论文额外监测真实执行落后，典型小于 100 ms；当落后显著，例如超过一秒，逐步降低主机 CPU 配额。待备机追上，再逐步恢复主机配额。这比等到缓冲彻底撑满才突然卡住更平滑，也限制故障后的追赶时间。

假设备机的日志缓冲只能装 6 条，每轮有 3 条抵达，仅消化 1 条。第一轮先收再消费；后面两轮先消费一条旧记录再收，保证不瞬间越界。不计其他队列，看三轮后还能否保证下一批畅通。

<form class="rag-reel" id="replay-queue" tabindex="-1" aria-labelledby="replay-queue-title">
<div class="rag-toolbar">
<strong id="replay-queue-title">ACK 一直回来，为何主机仍会减速？</strong>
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
<figure class="diagram" id="replay-queue-full" title="全图 · 看未消费的序号。"><img src="assets/diagrams/replay-queue.svg" width="456" height="406" alt="三轮后依次积压二、四、六条，最后剩四至九。" /></figure>
<p><strong>看未消费的序号。</strong>每轮净增 2，三轮后 6 个槽位占满。主机缓冲和网络还可能吸收一点积压，但不能无限吸收。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="replay-queue-1" title="1 / 3　收到不等于消化。"><img src="assets/diagrams/replay-queue-1.svg" width="456" height="406" alt="槽中依次存放二、三。" /></figure>
<p><strong>收到不等于消化。</strong>1、2、3 都可以已确认，客户机只消费了 1；还欠 2、3。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="replay-queue-2" title="2 / 3　算一次净增量。"><img src="assets/diagrams/replay-queue-2.svg" width="456" height="406" alt="槽中存放三至六。" /></figure>
<p><strong>算一次净增量。</strong>取掉 2，再加入 4、5、6，排队的最早一项变成 3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="replay-queue-3" title="3 / 3　再来同样的一轮。"><img src="assets/diagrams/replay-queue-3.svg" width="456" height="406" alt="缓冲区满，最早待执行为四。" /></figure>
<p><strong>再来同样的一轮。</strong>消费 3 加入三条，六个槽已满。若产生速度不变，向上游施加的背压将持续增长。</p>
</div>
</div>
</form>

### 3.4 管理操作也会改变系统状态

用户有意关闭主机 VM，不能被备机误认为故障然后立即复活服务；CPU 资源份额变化等操作也需要作用到备机。论文用日志控制项复制这些管理意图。

VMotion 可以分别迁移主机或备机，但不能把两者迁到同一物理宿主机，否则一台物理机器故障就失去全部执行。迁移还需要在正确时刻重新连接日志通道。

备机迁移有一个特别细节：普通迁移希望在最后切换点没有未完成磁盘 I/O，可备机不能自由选择 I/O 完成时刻，它必须重放主机的完成事件。论文让备机请求主机暂时使 I/O 全部静止，备机随后通过重放自然到达同一个静止点。

## 4. §3.4：磁盘不只是“读写几个块”

### 4.1 两种 I/O 竞争

异步磁盘请求可以同时进行。如果访问同一磁盘位置，完成顺序可能影响结果；若 DMA 访问相同内存页，也可能形成不确定性。论文检测这类冲突，使相关请求以相同顺序串行执行。

还有一种不需要多个 CPU 的竞争：设备正在 DMA 写入客户机内存，而客户机指令同时读取这块内存。主机可能读到新字节，备机却读到旧字节。因而“只用一个 vCPU”并没有消除设备与 CPU 的并发。

### 4.2 bounce buffer 固定数据可见的时刻

一种方法是临时设置页保护，访问正在用于 I/O 的页就陷入，并暂停等待完成。但频繁修改 MMU 保护比较昂贵。

论文选择 bounce buffer：

1. **磁盘读**先把数据读到客户机不能直接访问的临时缓冲；
2. 到受控的 I/O 完成事件位置，再把数据复制到客户机内存；
3. **磁盘写**先把客户机数据复制到临时缓冲，再让设备从该缓冲写盘。

读路径控制“何时看见新数据”，写路径固定“设备到底取走哪些字节”。即使客户机之后修改原内存，也不会无意改变已经交给设备的写内容。

<form class="rag-reel" id="dma-visible" tabindex="-1" aria-labelledby="dma-visible-title">
<div class="rag-toolbar">
<strong id="dma-visible-title">设备收到 B 时，客户机还能读到 A 吗？</strong>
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
<figure class="diagram" id="dma-visible-full" title="全图 · 设备时间与客户机时间。"><img src="assets/diagrams/dma-visible.svg" width="456" height="406" alt="新字节先停留在私有缓冲，到规定位置后两边才看见新字节。" /></figure>
<p><strong>设备时间与客户机时间。</strong>图只画一次成功磁盘读。B 作为字节值，与通常用 B 表示备机无关。下方是客户程序真正能访问的地址。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dma-visible-1" title="1 / 3　先到主机。"><img src="assets/diagrams/dma-visible-1.svg" width="456" height="406" alt="主机私有缓冲有 B，客户机内存保留 A。" /></figure>
<p><strong>先到主机。</strong>设备把新字节写入临时空间，运行中的客户机仍只能读旧值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dma-visible-2" title="2 / 3　再送备机。"><img src="assets/diagrams/dma-visible-2.svg" width="456" height="406" alt="双方各自私有缓冲持有 B，用户可见仍为 A。" /></figure>
<p><strong>再送备机。</strong>经日志提供数据和交付位置。此处画的是两边分别进入交付点前的状态，不要求它们互相等到同一时刻。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dma-visible-3" title="3 / 3　受控复制。"><img src="assets/diagrams/dma-visible-3.svg" width="456" height="406" alt="同一指令位置以后，两台客户机均看到 B。" /></figure>
<p><strong>受控复制。</strong>在对应的完成事件处暂停相关客户机、复制，再恢复执行。客户机不观察中间复制过程。</p>
</div>
</div>
</form>

课程 FAQ 和讲义还用网络输入说明同一原则：先到 FT 私有缓冲，再在两份执行的相同位置使数据可见。关键不是两个物理设备同时完成 DMA，而是两个客户机从相同的逻辑位置起看见相同的数据。

### 4.3 为什么接管时可以重发某些 I/O

主机停止时，某个 I/O 可能实际已完成，但备机还没有对应完成事件；备机自己原来又没有把这个输出发到外部，因此不能指望设备自动给它一个完成通知。

如果全部返回错误，guest OS 可能启动磁盘重置或其他不理想恢复。论文选择重发那些待完成的 I/O。

能够这样做依赖具体边界：相关竞争已消除，访问的内存块、磁盘块和写入内容明确。重复写同一位置、同样数据，且没有破坏顺序的中间冲突，才具有这里需要的幂等性。

FAQ 用“有开始记录、无完成中断记录”解释待重发范围；这不是从系统启动以来重做所有写操作，更不是允许任意业务层的“追加一次”无条件重复。

## 5. §3.5：网络性能优化必须服从重放边界

普通虚拟网卡可能由 hypervisor 异步更新接收环，或异步取走发送队列里的包，以减少客户机陷入次数。但当 guest 正在执行时异步修改可见状态，会再次产生不可控的可见时刻。

FT 禁用或重构这类路径：使客户机陷入 hypervisor，在可记录的位置应用更新；发送也通过可控制的路径处理。代价是更多事件处理，以及输出规则引入的等待。

论文的两类优化并没有撤销这些规则：

- **合并事件**：一次陷入处理多个发送包，一次中断通知一组接收包；某些场景可在接收路径顺便发送，减少额外陷入。
- **缩短日志确认关键路径**：用 TCP 栈的延迟执行回调处理日志及 ACK，减少线程上下文切换；输出项入队后尽快触发日志 flush。

辨认传输协议时要分开看：§2.3 的 UDP 指心跳；日志通道的实现讨论明确涉及 TCP。不能因为两者都帮助检测故障，就认为它们是同一种通信机制。

## 6. §4：换一种存储布局，哪些规则也要跟着换

### 6.1 共享磁盘与各自磁盘

默认方案里，共享磁盘在复制 VM 的边界之外，写盘是对外通信，所以只由主机实际写，并受 Output Rule 限制。

图 4（PDF 第 7 页）给出各自磁盘的方案：主备各有一份已同步的虚拟盘，备机也实际执行写操作。此时磁盘是各副本的内部状态，因此本地写盘本身不再按“写共享外部存储”的方式等待输出确认；面向客户端的外部输出仍要满足规则。

新的成本是：初次启用 FT 需要同步磁盘，故障后重建备机还要重新同步磁盘状态。远距离部署不再依赖一套共享盘，可能更方便，但必须另外解决仲裁。

论文提出可用第三方服务，或在已有多节点集群中按多数派成员关系决定谁能继续。这只是替代方向，不是本文已经给出完整的多数派选举协议。

### 6.2 为什么默认备机不直接读盘

默认实现把磁盘读结果当输入，直接经日志传给备机。这样备机得到的就是主机当时看到的字节，不需要再处理两次独立读的差异。

允许备机自行读盘，可以省掉大量日志带宽，却新增三个问题：

1. 备机读得慢，到应交付完成事件的位置却没拿到数据，只能等。
2. 主机读成功、备机读失败，备机必须设法得到相同数据；反过来，主机读失败后留下的内存结果也不能由备机一次成功读随意替代。
3. 使用共享盘时，主机先读某块、很快又覆盖该块，若备机晚读，就会读到新版本。主机的覆盖必须等备机完成对应旧读。

<form class="rag-reel" id="shared-disk" tabindex="-1" aria-labelledby="shared-disk-title">
<div class="rag-toolbar">
<strong id="shared-disk-title">共享同一块盘，为何两台还会读出不同内容？</strong>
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
<figure class="diagram" id="shared-disk-full" title="全图 · 故意删掉等待。"><img src="assets/diagrams/shared-disk.svg" width="456" height="406" alt="主机读取 A 后覆盖为 B，滞后备机读到 B。" /></figure>
<p><strong>故意删掉等待。</strong>假定采用备机独立读盘的变体。紫色请求对应蓝色那笔旧读，不是来查最新值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shared-disk-1" title="1 / 3　主机先读。"><img src="assets/diagrams/shared-disk-1.svg" width="456" height="406" alt="同一磁盘位置最初返回 A。" /></figure>
<p><strong>主机先读。</strong>当前块保存 A。客户机接下来的运算可以依赖这个旧值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shared-disk-2" title="2 / 3　主机写得更快。"><img src="assets/diagrams/shared-disk-2.svg" width="456" height="406" alt="磁盘块已经变为 B。" /></figure>
<p><strong>主机写得更快。</strong>先不等备机，直接把同一块改成新值 B。设备本身完全没有出错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shared-disk-3" title="3 / 3　错误来自时刻。"><img src="assets/diagrams/shared-disk-3.svg" width="456" height="406" alt="两个读之间有一笔覆盖，使第二个读者得不到重放所需的旧字节。" /></figure>
<p><strong>错误来自时刻。</strong>备机得到当前正确内容 B，却不是该重放的 A。默认方案传送 A；若让备机自己读，主机就得推迟冲突覆盖。</p>
</div>
</div>
</form>

于是“少传数据”换来额外 I/O、依赖追踪和等待。作者测量 Oracle Swingbench 的日志带宽从 12 降到 3 Mbit/s，吞吐约低 4%；MS-SQL DVD Store 从 18 降到 8 Mbit/s，吞吐约低 1%。这些是权衡，而不是一种优化同时在所有维度获胜。

## 7. §5：怎样读两张性能表

### 7.1 先确定实验基线

实验使用相同的主备服务器，每台有八个 2.8 GHz Intel Xeon CPU、8 GB 内存；这描述的是**物理宿主机**，不推翻论文只支持单处理器 VM 的限制。共享盘由 EMC Clariion 经 4 Gbit/s Fibre Channel 提供。应用测试主备链路为 10 Gbit/s，驱动负载的客户端使用 1 Gbit/s 连接。

表 1 的比值是“VM 开启 FT / 同一 VM 未开启 FT”，不是“VM / 裸机”。数值越接近 1，新增 FT 开销越小。

| 工作负载 | FT / 非 FT 性能 | 平均日志带宽 |
|---|---:|---:|
| SPECJbb2005 | 0.98 | 1.5 Mbit/s |
| Linux 内核编译 | 0.95 | 3.0 Mbit/s |
| Oracle Swingbench | 0.99 | 12 Mbit/s |
| MS-SQL DVD Store | 0.94 | 18 Mbit/s |

以上数值经 PDF 第 8 页表 1 图像核对。最后一项是 **MS-SQL**，不是讲义口头式简称中的 MySQL。

SPECJbb2005 偏 CPU 与内存，外部 I/O 少；普通确定性计算不需要把每次内存变化传过去，所以日志带宽可以很低。其他工作负载有 I/O 等待，部分新增开销可能被原来的空闲时间吸收。不能仅由这些结果证明所有 I/O 密集场景都低开销。

### 7.2 网络接收和发送为什么不对称

表 2 的客户端链路始终是 1 Gbit/s，括号中的 1 Gb/10 Gb 指**主备日志链路**：

| 方向与日志链路 | 非 FT 吞吐 | FT 吞吐 | 日志带宽 |
|---|---:|---:|---:|
| 接收，1 Gb | 940 | 604 | 730 |
| 发送，1 Gb | 940 | 855 | 42 |
| 接收，10 Gb | 940 | 860 | 990 |
| 发送，10 Gb | 940 | 935 | 60 |

单位均为 Mbit/s；已查看 PDF 第 8 页表 2，并对照第 9 页说明。1 Gb 接收吞吐下降约 35.7%，发送约 9.0%，不能用一种方向的降幅概括整张表。

<form class="rag-reel" id="ft-throughput" tabindex="-1" aria-labelledby="ft-throughput-title">
<div class="rag-toolbar">
<strong id="ft-throughput-title">日志链路和客户端链路在搬同样的字节吗？</strong>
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
<figure class="diagram" id="ft-throughput-full" title="全图 · 按方向配对。"><img src="assets/diagrams/ft-throughput.svg" width="456" height="406" alt="四项开启 FT 后吞吐为 604、855、860、935，日志流量为 730、42、990、60。" /></figure>
<p><strong>按方向配对。</strong>按论文表 2 数据另绘。蓝色表示客户业务吞吐，紫色表示主备间日志流量；条长为同一量纲，各自使用不同链路。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ft-throughput-1" title="1 / 3　日志链路 1 Gb，接收。"><img src="assets/diagrams/ft-throughput-1.svg" width="456" height="406" alt="接收的业务吞吐 604，日志 730。" /></figure>
<p><strong>日志链路 1 Gb，接收。</strong>下降量为 940 减 604，即 336 Mbit/s，占 940 的 35.7%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ft-throughput-2" title="2 / 3　换成发送。"><img src="assets/diagrams/ft-throughput-2.svg" width="456" height="406" alt="发送业务吞吐 855，日志仅 42。" /></figure>
<p><strong>换成发送。</strong>业务吞吐更高，日志反而少很多。备机自己也能生成发送内容，不用把全部结果抄过去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ft-throughput-3" title="3 / 3　升级主备链路后再比。"><img src="assets/diagrams/ft-throughput-3.svg" width="456" height="406" alt="主备链路为十 Gb 时，接收 860，发送 935。" /></figure>
<p><strong>升级主备链路后再比。</strong>接收比原来多 256，发送多 80。接收时日志达到 990；外部客户机网络仍然是原来的速率。</p>
</div>
</div>
</form>

接收侧必须把外来的包内容送给备机，高输入率会直接推高日志流量。发送侧的数据大多可以由备机相同执行重建，不需要把全部输出 payload 再记一遍，但中断和输出边界仍要记录，输出还必须等确认。

10 Gb 日志网络同时具有更高带宽和更低延迟：论文给出的 hypervisor 间 ping 约从 150 μs 降到 90 μs。该对照不能被当作“只改变带宽而其他条件完全相同”的隔离实验。

### 7.3 长距离可行，不等于没有长距离代价

论文讨论 1–100 km 的非共享磁盘部署。对表 1 那样的低日志流量，100–1000 Mbit/s 光纤可能足够；但往返延迟会增加网络和磁盘输出等待，文中讨论的额外输出延迟可到约 20 ms。

这是由带宽和延迟估算得到的适用性讨论，并非本文已经展示了所有跨站点故障与真实灾难恢复测试。选部署方案时，低日志带宽与低请求延迟必须分开衡量。

## 8. §6–§7：相关路线与结论的边界

论文把自己的系统放在几种既有路线之间：

- 早期 hypervisor 容错已经说明复制 VM 执行可行；本文强调更低开销的事件重放、无需因每个输出整体停 VM，以及故障检测与自动重建。
- 操作系统级或 Java VM 级复制缩小了复制界面，但适用应用范围受那个运行环境约束；涉及并发时仍要约束共享内存顺序。
- Remus 代表频繁传送增量检查点的状态转移路线。它更自然地容纳多处理器 VM，但大量内存变化会消耗网络带宽，而且外部输出仍要等保护相关状态的检查点获得确认。

这些比较来自本文 §6 对其他工作的介绍，本页没有独立阅读并复现其引用文献。尤其不能把不同论文、不同负载下的 slowdown 数字直接当成公平的统一竞赛。

结论部分强调商业系统的完整性：不仅要“能够重放”，还要可管理、自动修复，能让用户在真实业务中持续使用。未来工作包括更高效的多处理器重放，以及处理不导致数据损坏的部分硬件故障，例如网络连接全部丢失或冗余电源失效。

相应边界也明确：不处理任意恶意 hypervisor，不自动修复相同软件 bug，不保证共享存储自身永不失效，不保证所有外部效果恰好一次，也没有把单 vCPU 方案扩展为任意规模复制协议。

## 9. 读完后怎样检查自己真的理解了论文

### 删掉输出项，能用每隔 100 条指令记录一次位置来补救吗？

<details><summary>展开推理</summary>

若仍在输出后立刻发送，不能。下一个定期标记到达前仍有空窗。若改为等到覆盖该输出、已经被确认的后续重放边界才放行，还需证明备机必会消费到该点，且等待不破坏推进；额外延迟也可能很大。论文选择直接记录输出操作，见 §2.2。

</details>

### 让备机直接读共享盘，主机为什么可能反而要等？

<details><summary>展开推理</summary>

主机的下一笔覆盖不能抹掉备机仍需读取的旧版本。省去给备机发送数据的流量，却增加了主机的依赖与等待，见 §6.2。

</details>

### 高速收包为什么比 CPU 计算更容易撑满日志链路？

<details><summary>展开推理</summary>

普通指令可在备机本地重算，外来的字节却要传输。表 2 中 1 Gb 接收测试仅 604 Mbit/s 业务吞吐，就伴随 730 Mbit/s 的日志带宽。应用吞吐和日志还含不同开销，不能直接相减认定某一项精确成本。

</details>

### 迁移：故障后发现一笔块写只有开始记录，另一笔已有完成记录，要把两笔都重发吗？

<details><summary>展开推理</summary>

不必。按 FAQ，缺少完成事件的前一笔才待处理。重新发它仍依赖同地址、同内容且没有改变语义的冲突交错。把对象换成银行转账，就不能拿块写的幂等性为它作担保。

</details>

## 引用与来源

- Daniel J. Scales、Mike Nelson、Ganesh Venkitachalam（VMware），[*The Design of a Practical System for Fault-Tolerant Virtual Machines*](http://nil.csail.mit.edu/6.824/2021/papers/vm-ft.pdf)。本页章节号前的 §2.2、§3.4 等为明确标出的论文定位；正文其他“见 §…”按本页编号解释。完整读取 PDF 第 1–10 页，印刷页 30–39；参考目录已读，但所列外部文献未逐篇读取。
- 图像核对：图 1 在 PDF 第 2 页、图 2 在第 3 页、图 3 在第 5 页、图 4 在第 7 页；表 1–2 在第 8 页，并查看第 9 页解释。本页教学用位置、字节和缓冲容量不代表真实运行参数；表 2 的图解按原文数字另绘。
- MIT 6.824 Spring 2021 [VMware FT FAQ](http://nil.csail.mit.edu/6.824/2021/papers/vm-ft-faq.txt)全文，以及 [讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-vm-ft.txt)全文。FAQ 的随机性、bounce buffer、仲裁、待完成 I/O 和信任模型用于交叉核对；FAQ 对作者怎样确保捕获全部非确定性的回答本身是推测，不当作论文给出的验证证明。
- 未确认论文可公开全文中译的授权，因此本页采用自主精读与有限数据摘录；课程网站的 CC 许可不自动延伸到外链论文。所有性能数字来自论文，未执行 VMware 或课程实验。
