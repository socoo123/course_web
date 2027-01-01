---
source: 2020 net 官方要求；官方 net 分支 8c336ca9e340196025a8d80f9ac34fcc0230bdd5；Intel 8254x 手册指定范围
license: 编者自主指导；官方要求 CC BY 3.0 US；代码与 Intel 文档各按自身声明
status: 机制、阶段目标、所有权和排错骨架已核对；未实现或运行实验
---

# 网络实验指导：把描述符环当作所有权交接协议

**`write` 返回 19，服务器却一行消息也没有。能排除发送驱动吗？** 不能。起点的 `e1000_transmit` 甚至还没交出任何描述符就返回 0。再往上看，`net_tx_eth` 失败时会释放包，`sockwrite` 却不会把这个提交失败传回用户。要分别查“写入内核、发布给设备、链路可见、应用读到”四件事。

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

先读[实验说明](#/c/mit-6.s081-2020/lab/net?v=zh)。下文是编者的机制解释与实施骨架，不是额外评分要求，也不提供可直接替换空函数的答案。

## 1. 先画清楚五种对象

| 对象 | 在哪里 | 主要作用 | 谁会使用 |
|---|---|---|---|
| `regs` 指向的控制寄存器 | 设备的 MMIO 地址区域 | 配置设备、发布 tail、确认中断 | CPU 访问、设备响应 |
| `tx_ring` / `rx_ring` | RAM | 按硬件格式描述缓冲地址、长度、命令与状态 | CPU 与设备 |
| `tx_mbufs` / `rx_mbufs` | RAM | 记录每个槽对应哪个软件对象 | 驱动；设备不理解这两个指针数组 |
| `struct mbuf` | 内核分配的内存 | 保存包字节及其当前有效视图 | 驱动、网络栈、socket 队列 |
| socket 的 `rxq` | 内核软件队列 | 让已收包等待用户读取 | 网络栈、读取进程 |

在已核对的分支中，两种描述符都为 16 字节，两个环都含 16 项；环内存为 256 字节，满足初始化代码检查的 128 字节倍数要求。`regs` 是 `volatile uint32 *`，头文件把寄存器的字节偏移除以 4 后定义成下标；**不要对已有宏再除一次 4**。[C20: `e1000.c`、`e1000_dev.h`]

mbuf 不是只有一个指针：`buf[2048]` 是实际存储，`head` 指向当前有效数据的起点，`len` 是有效长度，`next` 用于软件队列。发送时网络栈会逐层向前添加头部；接收时会逐层移动 `head`、减少 `len`。因此，设备应看到 `m->head` 指向的数据，而不是 mbuf 结构体头地址。

`mbufalloc(0)` 为接收准备从缓冲起点写入的空间。发送方向使用的默认 headroom 是 128 字节，为各层加头留位置；不要把默认发送 headroom 机械搬到 2048 字节接收缓冲配置里。

### 三条路径先读通

```text
发送：用户 write → sockwrite → net_tx_udp → net_tx_ip → net_tx_eth → 驱动 → NIC
接收：NIC → 中断 → 驱动 → net_rx → IP/UDP → sockrecvudp → rxq → sockread
ARP： 接收 → net_rx_arp → net_tx_arp → net_tx_eth → 再次进入发送驱动
```

这些路径来自该分支的 `net.c`、`sysnet.c`、`trap.c`。第三条路径会决定锁能放在哪里。

### 一个地址到底给谁看？

在这个 QEMU `virt` 配置里，`pci.c:pci_init` 从 `0x30000000` 的配置空间寻找标识 `0x100e8086`，把网卡寄存器映射到 `0x40000000`，`vm.c:kvmmake` 同时安排这两个映射。例如 `E1000_TDT` 宏已是 `0x3818 / 4`，`regs[E1000_TDT]` 访问 **`0x40003818`**，并不是取 RAM 中编号 `0x3818` 的描述符。`TDLEN`、`RDLEN` 则以字节表示环大小，这里各为 $16\times16=256$，不是填 16。

`tx_ring`、`rx_ring` 和包数据处在客户机 RAM。该内核直接映射相关的 RAM 区间，所以初始化代码能把这里的地址写入设备。不能把任意用户虚拟地址、宿主机指针或控制寄存器的地址交给设备作包缓冲。也不能由此推出真实机器上的 IOMMU、缓存同步、DMA 地址宽度都不需处理。对照[第 24 讲 15:00，MMIO](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0900)和[第 21 讲 66:00，DMA 地址与一致性](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t3960)。

<form class="rag-reel" id="packet-headroom" tabindex="-1" aria-labelledby="packet-headroom-title">
<div class="rag-toolbar">
<strong id="packet-headroom-title">用户写了 19 字节，TX 描述符为什么要交出 61 字节？</strong>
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
<figure class="diagram" id="packet-headroom-full" title="全图 · 放大缓冲区的一段"><img src="assets/diagrams/packet-headroom.svg" width="500" height="350" alt="图上是相对 buf 起点的偏移，不是 mbuf 结构体偏移。最右 147 是第一个未使用位置；箭头始终指向当前包头。" /></figure>
<p><strong>放大缓冲区的一段</strong>图上是相对 buf 起点的偏移，不是 mbuf 结构体偏移。最右 147 是第一个未使用位置；箭头始终指向当前包头。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="packet-headroom-1" title="1 / 4　先留 128 字节"><img src="assets/diagrams/packet-headroom-1.svg" width="500" height="350" alt="sockwrite 从默认 headroom 后面放入消息。实际负载只有 19 字节；没有把 C 字符串结尾的零一起发出。" /></figure>
<p><strong>先留 128 字节</strong>sockwrite 从默认 headroom 后面放入消息。实际负载只有 19 字节；没有把 C 字符串结尾的零一起发出。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="packet-headroom-2" title="2 / 4　加 UDP 头"><img src="assets/diagrams/packet-headroom-2.svg" width="500" height="350" alt="起点左移 8 字节，长度变成 27。抓包中的 UDP 长度字段 0x001b 包含头，tcpdump 摘要却只显示 19。" /></figure>
<p><strong>加 UDP 头</strong>起点左移 8 字节，长度变成 27。抓包中的 UDP 长度字段 0x001b 包含头，tcpdump 摘要却只显示 19。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="packet-headroom-3" title="3 / 4　加 IPv4 头"><img src="assets/diagrams/packet-headroom-3.svg" width="500" height="350" alt="起点再左移 20 字节。IP 总长度字段应是 47，即 0x002f，不含以太网头。" /></figure>
<p><strong>加 IPv4 头</strong>起点再左移 20 字节。IP 总长度字段应是 47，即 0x002f，不含以太网头。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="packet-headroom-4" title="4 / 4　交给驱动的是整帧"><img src="assets/diagrams/packet-headroom-4.svg" width="500" height="350" alt="再前移 14 字节。TX 所需范围是从 head 开始的 61 字节，不能从结构体开头或 buf 的偏移 0 开始。" /></figure>
<p><strong>交给驱动的是整帧</strong>再前移 14 字节。TX 所需范围是从 head 开始的 61 字节，不能从结构体开头或 buf 的偏移 0 开始。</p>
</div>
</div>
</form>

把第一份出站 UDP 当作尺子：原页抓包的 `07d0` 是源端口 2000，`6403` 是示例目的端口 25603，`001b` 是 UDP 的 27 字节，`002f` 是 IP 的 47 字节。宿主机服务器返回的负载只有 17 字节。不要用请求的 61 字节或某个固定帧长覆盖接收描述符的 `length`；`net_rx_udp` 还会按协议长度去掉可能的尾部填充。[第 21 讲 36:00](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t2160)演示怎样按层读长度。

## 2. 发送：成功返回意味着接管，不意味着发送完毕

发送接口的所有权约定是整个实验的第一条不变量：

| `e1000_transmit(m)` 结果 | 谁持有新包 m | 接下来谁释放 |
|---|---|---|
| `0`：成功提交 | 驱动／正在使用它的设备 | 驱动在确认设备完成后回收 |
| `-1`：无法提交 | 调用者仍持有 | `net_tx_eth()` 的失败分支调用 `mbuffree(m)` |

所以发送失败时，驱动不能既释放新包，又返回 `-1`；否则调用者还会释放一次。也不能已经让设备看到它，却返回失败让调用者释放。这不是抽象建议，`net.c` 的 `net_tx_eth()` 已明确写出失败回收路径。

### 用四个状态推导 TX 槽位

<form class="rag-reel" id="tx-reuse" tabindex="-1" aria-labelledby="tx-reuse-title">
<div class="rag-toolbar">
<strong id="tx-reuse-title">TDT 从 15 回到 0，能立即释放槽 15 的包吗？</strong>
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
<figure class="diagram" id="tx-reuse-full" title="全图 · 进度与完成是两件事"><img src="assets/diagrams/tx-reuse.svg" width="500" height="368" alt="横向画出环末端和开头。指针已经指到 0，网卡仍可能在读槽 15 的 Q。这里只画延迟回收的一次复用。" /></figure>
<p><strong>进度与完成是两件事</strong>横向画出环末端和开头。指针已经指到 0，网卡仍可能在读槽 15 的 Q。这里只画延迟回收的一次复用。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tx-reuse-1" title="1 / 4　上次用完了没有"><img src="assets/diagrams/tx-reuse-1.svg" width="500" height="368" alt="TDT 还在 15。这里假设旧包 P 已报告完成。若 DD 未置位，本次失败，不能改槽或释放 P，新包也未交给驱动。" /></figure>
<p><strong>上次用完了没有</strong>TDT 还在 15。这里假设旧包 P 已报告完成。若 DD 未置位，本次失败，不能改槽或释放 P，新包也未交给驱动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tx-reuse-2" title="2 / 4　下一代描述符"><img src="assets/diagrams/tx-reuse-2.svg" width="500" height="368" alt="软件完成旧包回收，把槽改为描述 Q。新包要有自己的完成记录，不能把 P 留下的 DD 当成 Q 的完成证明。" /></figure>
<p><strong>下一代描述符</strong>软件完成旧包回收，把槽改为描述 Q。新包要有自己的完成记录，不能把 P 留下的 DD 当成 Q 的完成证明。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tx-reuse-3" title="3 / 4　发布尾指针"><img src="assets/diagrams/tx-reuse-3.svg" width="500" height="368" alt="设备可以取走槽 15 的内容了。驱动可以返回，但 DMA 读取尚未必结束；释放 Q 可能让设备读到别人的内存。" /></figure>
<p><strong>发布尾指针</strong>设备可以取走槽 15 的内容了。驱动可以返回，但 DMA 读取尚未必结束；释放 Q 可能让设备读到别人的内存。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tx-reuse-4" title="4 / 4　设备写回状态"><img src="assets/diagrams/tx-reuse-4.svg" width="500" height="368" alt="本轮 DD 允许未来回收 Q。它证明的不是宿主进程已经读到 Q，更不是回复已经送回 xv6。" /></figure>
<p><strong>设备写回状态</strong>本轮 DD 允许未来回收 Q。它证明的不是宿主进程已经读到 Q，更不是回复已经送回 xv6。</p>
</div>
</div>
</form>

1. **可复用**：当前目标槽的 DD 表示先前任务已经结束。初始化代码把 TX 描述符的 DD 置位，但 `tx_mbufs` 为空，这表示“从未提交过”，无需释放旧对象。
2. **软件准备中**：如果有旧 mbuf，确认 DD 后才能回收；随后准备新地址、长度、命令与软件对象记录。新一轮使用不能沿用旧的完成状态。
3. **已发布给设备**：更新 TDT 后，设备可以异步获取描述符和包。即使函数返回，mbuf 仍必须存活。
4. **设备已完成**：设备写回 DD，此槽可以在后续复用时回收旧 mbuf。官方提示采用这种延迟回收方式；没有新发送时，尾部少量完成 mbuf 可暂时保留在有限槽位中，不等于必须添加 TX 中断来通过基础任务。

**核心不变量：** 已提交、尚未报告完成的描述符和 mbuf 都不能被软件重写或释放。软件锁只协调软件，设备不会来获取这把锁。

**最小反例：同一槽的第 1 次和第 2 次提交。** 记录前 17 次进入发送路径时的 `TDT`、该槽旧 `status`、旧 mbuf 地址、此次是否提交以及发布后的 `TDT`。若从 0 开始每次都成功，第 17 次会再遇 0；按**所有发送帧**编号，ARP 应答也占一个槽，并非第 17 次用户 ping 才绕回。第一次看见 `DD=1` 而旧对象为空完全正常。第二次复用时若旧 `DD=0`，先区分设备还没完成、上一轮没请求写回、记录的是错误槽。该失败路径不应移动尾指针，也不能误释放仍在使用的旧包。

### DD、EOP、RS 各回答一个问题

| 字段 | 本实验里要理解的含义 | 常见误读 |
|---|---|---|
| TX `status.DD` | 设备完成了这个描述符的处理，可按协议回收缓冲 | 等同对端收到／应用处理完 |
| TX `cmd.EOP` | 这个描述符结束一个包；一个包一般可以由多个描述符组成 | 它是“发送完成”位 |
| TX `cmd.RS` | 请求设备写回状态，软件才有 DD 可检查 | 它就是 CPU 的中断使能 |
| RX `status.DD` | 这个接收描述符已经完成 | 一定是完整包，不用区分 EOP |
| RX `status.EOP` | 本描述符是接收包的最后一段 | 与 TX 同一个字段、由软件设来发送 |

已核对的头文件给出 `E1000_TXD_CMD_EOP`、`E1000_TXD_CMD_RS`、TX/RX 的 DD 及 RX EOP。手册 §3.3.3.1 明确：只有请求 RS 的发送描述符才会报告 DD。忘记请求状态，可能首次发送正常、绕环后却再也无法复用。

手册对 RS 的完成含义是设备处理描述符、取入数据后的状态，不是端到端送达证明；82544 特有的 RPS 语义不能套到本实验的 82540EM。§3.4 还解释了为什么检查内存中的 DD 比直接拿 TDH 推进来推断回收更稳妥：I/O 写缓冲可能使观测到的寄存器与内存写回次序不同。

基础实验用一个 mbuf 表示一帧，提供的 RX 配置是 2048 字节缓冲且未启用长帧。原页提示只要求检查 DD，并未要求你实现任意多描述符接收包的拼接。理解 EOP 的意义即可；如果扩展到跨描述符包，必须另设计拼接或完整丢弃策略，不能把片段直接当完整帧交给 `net_rx()`。

## 3. 环索引：TX 的当前槽与 RX 的下一槽不同

按官方提示的实现约定：

| 操作 | 从哪里开始 | 处理后发布什么 |
|---|---|---|
| TX 提交 | `TDT` 指向的当前槽 | 下一个位置，即当前索引加一取模 |
| RX 检查 | `(RDT + 1) % RX_RING_SIZE` | 最后一个已处理并补好缓冲的索引 |

例如初始化后 TX 的 TDT 是 0，首个发送槽是 0；RX 的 RDT 是 15，首个接收检查位置也是 0。处理到 15 后，两边都要能绕回 0。

但两者不能简单理解成同一个“队尾”算法。手册里 RX 的 RDT 是硬件可用区间的**排他边界**；初始化 `RDH=0, RDT=15`，不意味着硬件同时可任意消费全部 16 项。驱动把处理后的索引写回 RDT，是沿环推进这条边界；不应声称“写 RDT=i 就立即授权设备使用 i 本身”。下一次软件检查 `(RDT+1)%N` 是本实验使用 RDT 兼作消费进度标记的约定。[I8254X: §3.2.6、§13.4.29]

真正决定有没有可消费数据的是相应槽的 DD。取模只保证不越界，不能代替所有权检查。也不要把[第 24 讲 66:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3960)讨论的“每次扫描整环”当作已验证替代解法。

<form class="rag-reel" id="rx-tail" tabindex="-1" aria-labelledby="rx-tail-title">
<div class="rag-toolbar">
<strong id="rx-tail-title">RX 碰到数组末端，怎样知道还要不要继续？</strong>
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
<figure class="diagram" id="rx-tail-full" title="全图 · 跟着软件检查位置走"><img src="assets/diagrams/rx-tail.svg" width="500" height="388" alt="示例中断到来时，14、15、0 都已完成。橙色箭头表示 RDT，下一检查位置在它的顺时针后一格。" /></figure>
<p><strong>跟着软件检查位置走</strong>示例中断到来时，14、15、0 都已完成。橙色箭头表示 RDT，下一检查位置在它的顺时针后一格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rx-tail-1" title="1 / 4　先看 14"><img src="assets/diagrams/rx-tail-1.svg" width="500" height="388" alt="一次中断没有告诉驱动包数。先从 13 的后一格看 DD，准备交接这个描述符指向的旧包。" /></figure>
<p><strong>先看 14</strong>一次中断没有告诉驱动包数。先从 13 的后一格看 DD，准备交接这个描述符指向的旧包。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rx-tail-2" title="2 / 4　移开旧包，补好新缓冲"><img src="assets/diagrams/rx-tail-2.svg" width="500" height="388" alt="交给网络栈的旧包 14 已不属于驱动。图中蓝色表示槽已补好并清了状态，不表示硬件现在即可使用尾边界本身。" /></figure>
<p><strong>移开旧包，补好新缓冲</strong>交给网络栈的旧包 14 已不属于驱动。图中蓝色表示槽已补好并清了状态，不表示硬件现在即可使用尾边界本身。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rx-tail-3" title="3 / 4　越过 15"><img src="assets/diagrams/rx-tail-3.svg" width="500" height="388" alt="同样交接旧包 15，推进 RDT 到 15。取模之后还要看 0，数组的末端不是此次工作的末端。" /></figure>
<p><strong>越过 15</strong>同样交接旧包 15，推进 RDT 到 15。取模之后还要看 0，数组的末端不是此次工作的末端。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rx-tail-4" title="4 / 4　下一项未完成才停"><img src="assets/diagrams/rx-tail-4.svg" width="500" height="388" alt="交接 0，推进 RDT 到 0。示例里 1 的 DD 未置位，才有理由停止。三个旧包的寿命由上层分别决定。" /></figure>
<p><strong>下一项未完成才停</strong>交接 0，推进 RDT 到 0。示例里 1 的 DD 未置位，才有理由停止。三个旧包的寿命由上层分别决定。</p>
</div>
</div>
</form>

把初始状态另算一遍：`RDH=0, RDT=15`，设备可消费的区间按环理解为 `[0,15)`。假设设备只收了一帧，顺次推进到 `RDH=1`，对应槽 0 完成，驱动补好槽 0 并写 `RDT=0`；在此期间若没有别的包，新的设备区间是 `[1,0)`，即 1 至 15。**这次新放进去的是槽 15，不是槽 0**；软件下一次又恰好要查槽 1。想清这个例子，就能把排他尾边界与软件的消费进度分开。

## 4. 接收：旧对象交出去，新对象才能交给设备

接收流程中有两种“回收”，必须分开：

- **回收描述符槽位**：把它补成下一轮设备可用的接收位置。
- **释放旧 mbuf**：由网络栈或最终消费者完成，不一定发生在驱动函数返回前。

静态阅读 `net.c` 和 `sysnet.c` 可以看到：ARP、未知协议、格式错误等路径可能立即释放旧 mbuf；合法 UDP 则可能排入 socket 的 `rxq`，由 `sockread()` 拷贝到用户空间后释放，或在 socket 关闭时清理。

因此，调用 `net_rx(old)` 是一次**所有权转移**。函数返回后，不要再读取 `old->head` 来重置描述符，更不能再释放 old；它可能已经被释放，也可能仍在等待用户。

### 需要你落实的顺序约束

官方提示的顺序是：检查 DD → 设置旧 mbuf 长度 → 交给网络栈 → 分配并安装替代 mbuf → 清状态 → 推进 RDT。

把这串步骤理解为三个必须成立的条件：

1. **读取条件**：设备报告完成后，才能信任该接收项的数据和长度；给上层的长度是描述符报告值，不是缓冲容量。初始配置剥离 Ethernet CRC，不应再无条件减去一次 CRC 长度。
2. **替换条件**：环中软件记录和描述符地址应共同指向新的、仍有效的 mbuf。旧 mbuf 交给上层后，绝不能同时作为下一轮 DMA 的目标。
3. **发布条件**：新缓冲、状态清理和软件进度均安排好之后，才能向设备推进 RDT。不能先交还边界，再分配缓冲。

**编者建议：** 可先取得替代缓冲，再做不可撤销的旧对象交接，这样分配失败时仍掌握旧对象。若采用这一局部重排，要保持对上层交接、环内状态和发布次序的完整说明；它不是把 RDT 提前更新。

`mbufalloc()` 可能返回空指针，初始化代码采取 panic。运行中的补充缓冲失败如何处理，原页没有指定唯一方案，至少不能把空指针放进环后继续运行。一个可分析的本地策略是丢弃当前包、保留并重新准备原缓冲；另一种是停止并明确报错。若选择暂留完成项等待以后重试，必须说明谁会触发重试，否则可能永远没有下次进展。不要在中断上下文里等待一个需要睡眠才能获得的资源。

### 一次中断不等于一个包

假设 CPU 开始处理时，槽 0、1、2 都已经有完成项。如果只处理槽 0 就返回，槽 1、2 可能再也没有新通知来驱动处理。正确退出依据应是“按协议检查的下一槽没有 DD”，而不是“已经处理过一个”。循环中每交接一个包，都要补充缓冲、推进相应进度，然后再检查下一个位置。

最小排查只需两项：在一次 `e1000_intr` 内记录入口 RDT、按序发现的两个 `status`、两次长度与退出 RDT；假设入口为 15，0、1 均完成，2 未完成，则退出应停在 1，而不是 0。`DD` 是位，不是整个状态字。完整单帧可能同时有 `DD` 与 `EOP`，若把整个 `status` 与 `0x01` 作相等比较，会把 `0x03` 当成“没收到”。这些记录不要在 `net_rx` 返回之后再从旧对象取。[第 24 讲 63:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3780)讨论这一批量接收问题。

这也不能反向推导成“无限高负载下永远清到空最好”。基础实验的批量处理保证已到达工作不被遗漏；高负载的预算、公平性和 receive livelock 属于选做，见[第 21 讲课程资料](#/c/mit-6.s081-2020/lec/lec21?v=materials)。

## 5. 锁、发布顺序与中断确认是三件事

### 先保护软件共享状态

两个发送进程可能都读到同一个 TDT，然后分别把自己的 mbuf 填入同一槽。保护范围必须覆盖“选槽、判断能否复用、回收旧对象、登记新对象、发布新进度”这整个状态变化，不能只锁最后一次寄存器赋值。所有失败出口也必须释放已取得的锁。

xv6 的自旋锁还会管理本核中断状态，但关本核中断不能排除另一核。反过来，只说“接收在中断里”也不足以证明 RX 永远不会并发；需要结合实际入口、PLIC claim/complete 和是否新增其他调用者判断。本实验起始代码仅由 `e1000_intr()` 调用静态 `e1000_recv()`，但不要把这个局部前提推广为所有网卡驱动都不需要 RX 同步。

### 不要带着发送锁调用 net_rx

下面的依赖是该分支中真实存在的：

```text
持有 e1000 发送锁
  → net_rx
    → net_rx_arp
      → net_tx_arp
        → net_tx_eth
          → e1000_transmit
            → 再次申请同一把锁
```

xv6 自旋锁不是递归锁，这条链会导致重复获取错误／自锁等待。设计时把 RX 与 TX 的保护对象分清；如果接收侧需要锁，先完成受保护的交接，再在合适的无锁边界调用网络栈，并保证不会有另一个接收者重复消费同一描述符。不能只为消除 panic 随意删掉并发保护。

对比[第 24 讲 30:00，接收回到发送](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1800)与[33:00，同一调用链重复取锁](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1980)。只来一条面向本机的 ARP 请求就足以暴露这个错误，并不需要第二个线程或嵌套接收中断。相反，两个用户进程提交同一 TX 槽的竞争即使没有任何 ARP 也会发生。

### 发布前的数据次序

更新 TDT/RDT 相当于告诉设备“可以继续工作”。因此，设备不能先看到新 tail，却看到旧的地址、长度、状态或尚未准备好的数据。

`volatile` 不能自动建立所有普通内存写入与 MMIO 之间所需的顺序；锁也不代表设备会参与互斥。应分别审视编译器次序、处理器／I/O 次序以及平台的 DMA 一致性约定。分支初始化中已有 `__sync_synchronize()`；[第 24 讲 57:00](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3420)讨论了发布前的屏障，但**普通屏障不等于任意真实机器上的 DMA cache clean/invalidate**。这里没有验证跨平台移植，也不要求为了基础实验加入一套新的 DMA 框架。

### 三层中断状态别混在一起

1. 设备侧：`e1000_intr()` 在调用接收函数前写 `E1000_ICR = 0xffffffff`，清除设备的中断原因。手册 §13.4.17 说明 ICR 可读清，也可写 1 清相应位。
2. 平台侧：`devintr()` 在驱动处理后调用 `plic_complete(irq)`，结束这次 claim 的服务。
3. CPU 侧：RISC-V 的中断使能由相应状态位及 trap 返回路径控制。

所以 ICR 确认不等于打开 CPU 中断，PLIC complete 也不等于释放 mbuf。基础任务无需重写已提供的确认路径。

另一个阅读细节：分支初始化把 IMS 位 7 的注释写为 `RXDW`，手册对应名称为 **RXT0（Receiver Timer Interrupt）**；RDTR 为 0 时每个收到的包可触发这类事件。不要把源码这句注释扩写成新的硬件寄存器定义。[C20: `e1000.c:89–92`；I8254X: §3.2.7.1.1、§13.4.17]

## 6. 分阶段完成，每阶段只验证一个新事实

在宿主机的两个终端分别运行 `make server`、`make qemu`；进入后者的 xv6 shell 再运行 `nettests`。宿主机在实验目录用 `tcpdump -XXnr packets.pcap` 读这轮记录。重复试验前先确认读取的是同一次 QEMU 写出的文件，不要把服务器终端、客户机日志和旧抓包拼成一次往返。

<form class="rag-reel" id="arp-turn" tabindex="-1" aria-labelledby="arp-turn-title">
<div class="rag-toolbar">
<strong id="arp-turn-title">有请求无回复：在哪一道边界停住了？</strong>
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
<figure class="diagram" id="arp-turn-full" title="全图 · 一轮 UDP，四条帧记录"><img src="assets/diagrams/arp-turn.svg" width="500" height="365" alt="这是示例中的冷启动次序。左边是模拟链路，右边是 QEMU 与宿主应用的交互示意，不是第二份抓包，也不要求每次都出现 ARP。" /></figure>
<p><strong>一轮 UDP，四条帧记录</strong>这是示例中的冷启动次序。左边是模拟链路，右边是 QEMU 与宿主应用的交互示意，不是第二份抓包，也不要求每次都出现 ARP。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="arp-turn-1" title="1 / 4　先证明发出去"><img src="assets/diagrams/arp-turn-1.svg" width="500" height="365" alt="xv6 发往 10.0.2.2 上的服务端口。抓包可见 19 字节请求；服务器打印消息才进一步说明应用拿到了它。" /></figure>
<p><strong>先证明发出去</strong>xv6 发往 10.0.2.2 上的服务端口。抓包可见 19 字节请求；服务器打印消息才进一步说明应用拿到了它。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="arp-turn-2" title="2 / 4　回复可能先等 ARP"><img src="assets/diagrams/arp-turn-2.svg" width="500" height="365" alt="宿主程序交回 UDP 回复，模拟网络还要知道 10.0.2.15 对应的 MAC。发 ARP 请求的不是 Python 服务器本身。" /></figure>
<p><strong>回复可能先等 ARP</strong>宿主程序交回 UDP 回复，模拟网络还要知道 10.0.2.15 对应的 MAC。发 ARP 请求的不是 Python 服务器本身。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="arp-turn-3" title="3 / 4　接收触发发送"><img src="assets/diagrams/arp-turn-3.svg" width="500" height="365" alt="网络栈识别 ARP 后会再发一帧。如果此处出现重复加锁错误，沿 net_rx_arp 到发送驱动检查锁依赖。" /></figure>
<p><strong>接收触发发送</strong>网络栈识别 ARP 后会再发一帧。如果此处出现重复加锁错误，沿 net_rx_arp 到发送驱动检查锁依赖。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="arp-turn-4" title="4 / 4　17 字节返回"><img src="assets/diagrams/arp-turn-4.svg" width="500" height="365" alt="pcap 看到 UDP 回复只说明帧到了这个观察点。还要核对长度、端口和队列，最终由用户 read 取回约定内容。" /></figure>
<p><strong>17 字节返回</strong>pcap 看到 UDP 回复只说明帧到了这个观察点。还要核对长度、端口和队列，最终由用户 read 取回约定内容。</p>
</div>
</div>
</form>

`server.py` 监听宿主机 `localhost` 的 UDP `SERVERPORT`，它打印收到的消息，对非空数据发送固定的 `this is the host!`，并不是原样回显。`Makefile` 把 `25099 + uid % 5000` 同时传给服务器和编译时的 `NET_TESTS_PORT`；`25999 + uid % 5000` 是另一个 `FWDPORT`，用于宿主机主动转发到客户机 2000。拿自拟余数 504 演算，分别是 25603 和 26503，别把后者填到 `nettests` 的目的端口。服务端进程、QEMU 用户模式网络栈与 xv6 的 `net.c` 是三个参与者。

| 阶段 | 写代码前应能解释 | 最小观察目标 |
|---|---|---|
| A：读通框架 | 寄存器、描述符、mbuf、socket 队列的区别 | 打印确认 nettests 进入发送函数 |
| B：打通 TX | 成功／失败所有权、DD/EOP/RS、发布次序 | pcap 出现第一份 UDP，服务器看到消息 |
| C：打通 RX 与 ARP | 旧对象交接、新对象补充、回调可再发送 | 看到 ARP 请求及回复，`testing ping: OK` |
| D：稳定复用 | 取模、状态清理、多包循环、并发发送 | 单进程多次往返与多进程测试通过 |
| E：完整验收 | 外网 DNS 与评分器的条件 | nettests 所有项目及 `make grade` 均通过 |

B 阶段只有请求包不说明接收已正确；C 阶段一次 ping 不说明环绕回和并发正确。`user/nettests.c:ping` 调用的是 UDP `connect/write/read` 而非 ICMP。每次测试只发一次消息，再用 `strcmp` 比较回复。`sockread` 在队列空且进程未被杀时会睡眠，所以当发送失败没有传回上层时，症状可能是卡在接收。

`grade-lab-net` 先启动自己的 `make server`，用**同一次** QEMU 调用运行整组 `nettests`，`timeout=30` 不是每个子项各有 30 秒。结束手工调试后先停止自己的服务器和 QEMU，再在宿主机执行 `make grade`。匹配项目如下：

| 评分行 | 工作量和观察点 | 分值 |
|---|---|---:|
| `testing ping: OK` | 客户机源端口 2000，一次往返，核对回复内容 | 40 |
| `testing single-process pings: OK` | 同一进程再用源端口 2000 连续做 100 次往返，不是同一时刻排进 100 个包 | 20 |
| `testing multi-process pings: OK` | fork 10 个子进程，各用 2001–2010 中的不同端口做一次；父进程收退出状态 | 20 |
| `DNS OK` | 从 10000 发往 `8.8.8.8:53`，查询 `pdos.csail.mit.edu.`，由 2020 年测试解析并校验 | 19 |
| `time.txt` | 独立的整数小时数文件检查 | 1 |

在前面都成功且不计 ARP 的前提下，DNS 前应有 $1+100+10=111$ 次用户 UDP 请求。测试还会打印 `all tests passed.`，脚本并非只查这一句。该分支的答案文件检查已注释掉。DNS 解析器除要求 A 记录为 `128.52.129.126`，还要求处理字节数等于收到的长度；有 DNS 回复不代表这个旧解析器一定接受。不要改地址、删循环或打印成功行来替代验收。

## 7. 按证据定位，不盲改网络栈

| 现象 | 优先检查 | 能据此确认什么 |
|---|---|---|
| 发送函数没有被调用 | 是否进入正确分支、是否在 xv6 运行 nettests | 只能定位到驱动之前 |
| 发送已调用，但 pcap 没有请求 | TDT、描述符数据地址／长度／命令、发布次序 | 软件调用不等于硬件已取走包 |
| 宿主机收到请求，只有 ARP 请求没有回复 | RX 的 DD、长度、交接、ARP 回调锁重入 | TX 部分可用，不能断言完整收发可用 |
| 第一轮成功，约绕环后卡住 | 未清旧 DD、未请求 RS、mbuf 未替换、索引错误 | 常见于生命周期与复用协议 |
| 串行成功，并发卡住 | TX 临界区、RX 是否一轮只取一个包 | 暂不能仅凭现象认定是协议错误 |
| 内核出现 double free／内存损坏 | TX 失败回收、net_rx 后再次用旧对象、提前释放 DMA 缓冲 | 需要逐一追踪对象的最终所有者 |
| pcap 有宿主机回复，但 read 不返回 | 驱动是否交上层、长度是否正确、上层协议与端口匹配 | 抓到包不等于交到 socket |
| 只卡在 DNS 或显示 wrong ip address | `8.8.8.8:53` 可达性、实际 DNS 回答、2020 测试硬编码 | 不应直接归因于驱动，也不能自动豁免为通过 |

调试打印以“槽位、原状态、操作、下一索引”即可，避免在中断路径持续打印整包掩盖时序。需要看包字节时优先用 pcap。

若最后一个可见证据是返回 UDP 帧，把观察点从 `net_rx` 移到 `net_rx_ip` 的 IP 版本、头长、校验和、分片字段及目的 IP 检查，再移到 `net_rx_udp` 的长度检查。最后看 `sysnet.c:sockrecvudp` 的三个比较量：**源 IP 作为远端地址、目的端口作为本地端口、源端口作为远端端口**。以示例回复为例，应找 `(10.0.2.2, 2000, 25603)`。没有匹配的 socket 时上层会释放此包，驱动不能再释放一次。这个排查顺序用于定位，不要求改写已有网络栈。

另外，抓包中请求的目的 MAC 为广播不一定是你的驱动写坏：这个分支的 `net_tx_eth()` 明确因 ARP 支持不完整而统一使用广播目的 MAC。这是**已核对的实验分支事实**，不是替第 21 讲当时没有解释清楚的录课工作树补一个确定结论。

## 自测：动手前把不变量说完整

<details><summary>已经看到用户 write 返回 19，为什么还要看 TDT 和 pcap？</summary>

`net_tx_udp` 不把设备提交结果返回给 `sockwrite`。这条写路径可以在下层丢弃包时仍返回请求长度。TDT 是发布进度，抓包才是另一个边界的证据。

</details>

<details><summary>当前 RDT 为 15，槽 0 的 status 为 0x03。应该从槽 15 等待，还是从槽 0 检查？</summary>

从槽 0 检查；0x03 同时包含 DD 和 EOP。接收边界不是完成标志，判断 DD 也不要求其他状态位全为零。

</details>

<details><summary>TX 返回 -1 前已经释放新 mbuf，会怎样？</summary>

调用者 `net_tx_eth()` 还会释放同一对象，造成重复释放。失败表示驱动没有接管新包；成功表示已接管，但不能据此立即回收。

</details>

<details><summary>设备完成接收后，把旧 mbuf 给 net_rx，再让描述符继续指它，为什么不行？</summary>

旧对象可能马上被释放，也可能留在 socket 队列中等待读取。下一次 DMA 会写入已回收内存或覆盖尚未读完的包。描述符槽可以复用，包对象的生命周期不能因此提前结束。

</details>

<details><summary>只给 TDT 的写操作加锁，能阻止两个发送者选择同一槽吗？</summary>

不能。冲突从读取当前索引及判断可用时就已开始。临界区需要覆盖整个共享状态转换，包括软件 mbuf 记录。

</details>

<details><summary>一个中断到来时有三个完成项，为什么不能只交付第一个？</summary>

通知并不与包一一对应。剩余完成项可能没有后续通知，应根据下一个描述符是否完成决定何时退出。

</details>

<details><summary>清 ICR 后是不是就能安全复用所有 TX/RX 缓冲？</summary>

不是。ICR 是事件原因，描述符 DD 与缓冲交接是数据生命周期；确认中断不会替你证明设备已完成所有 DMA，更不会证明上层已用完包。

</details>

<details><summary>数据已经写入设备 FIFO，就能说宿主机应用收到了吗？</summary>

不能。描述符完成、本机发出、对端收包、应用读取是不同事实。应分别用 DD、抓包、服务器与 nettests 输出作为相应证据。

</details>

## 来源与核对范围

- **N20**：MIT 6.S081 课程团队，[2020 网络实验](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html)，[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。官方任务与完整提示只在[实验说明](#/c/mit-6.s081-2020/lab/net?v=zh)展开。
- **C20**：官方 `git://g.csail.mit.edu/xv6-labs-2020` 的 `net` 分支，提交 `8c336ca9e340196025a8d80f9ac34fcc0230bdd5`（2020-11-16）。全文静态读取 `e1000.c`、`e1000_dev.h`、`net.c/h`、`sysnet.c`、`pci.c`、`plic.c`、`trap.c`、`user/nettests.c`、`grade-lab-net`、Makefile、`server.py` 和 LICENSE。仓库顶层为 MIT 许可；`net.c` 的校验和函数另保留 UC/FreeBSD 署名，本页没有复制该实现。未把共享教材快照当实验分支。
- **I8254X**：Intel，[8254x 软件开发手册 Revision 4.0](https://pdos.csail.mit.edu/6.S081/2020/readings/8254x_GBe_SDM.pdf)，© 2009。重点阅读 §3.2.2–3.2.7 的相关页、§3.3.1–3.3.3、§3.4、§4.1 导言、§13.4.17/29/40、§14.4–14.5；完整页码和实看图页在 `sources/manifest.json`。本页为自主解释，不是手册全文译文，未套用课程 CC。PDF 共 410 页，未全本阅读。
- 本页四组自绘动画与算例为编者推导。地址映射另对照 `kernel/vm.c:kvmmake`、`kernel/pci.c:pci_init`。课堂关联：[第 21 讲笔记](#/c/mit-6.s081-2020/lec/lec21?v=notes)、[第 24 讲资料](#/c/mit-6.s081-2020/lec/lec24?v=materials)。课堂探索性回答不提升为实验要求；扫描整 RX 环的替代方案仍未验证。
- 本次只做来源与文档检查，**未运行 xv6、QEMU、nettests、make grade、硬件性能测试或选做扩展**；历史提交服务未验证。
