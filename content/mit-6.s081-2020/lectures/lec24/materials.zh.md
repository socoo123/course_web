---
source: 编者选读；MIT xv6-labs-2020 的 net 与 mmap 起点、原始用户测试、分支评分脚本及实验网页
license: 源码依各分支 MIT 许可；课程网页 CC BY 3.0 US；本页为编者自绘与中文分析
status: LEC 24 课表无指定阅读；按源码静态推演，未运行 QEMU、网络请求或评分脚本
---

# 第 24 讲选读 · 从两个原始测试看清“成功”到底证明了什么

**`write` 返回 19，能证明 19 个字节已经上网吗？`test mmap dirty: OK`，能证明内核检查了页表脏位吗？** 两个答案都是否。顺着分支代码读下去，会发现调用者等待的东西和检查结果的人，经常不在同一层。

这是**编者选读**，不是 MIT 为最后一次答疑指定的论文或章节。课表这一讲只有 Q&A。下文只读原始起点已经给出的程序及其可观察约束，不把课堂展示的解答当成分支自带代码，也不提供驱动或映射实现。需要原题和排查步骤时，分别前往 [net 原题](#/c/mit-6.s081-2020/lab/net?v=zh)／[实验指导](#/c/mit-6.s081-2020/lab/net?v=guide) 和 [mmap 原题](#/c/mit-6.s081-2020/lab/mmap?v=zh)／[实验指导](#/c/mit-6.s081-2020/lab/mmap?v=guide)。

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

| 只在这一棵树内读 | 先找用户程序，再看谁判定通过 | 需要对照的内核入口 |
|---|---|---|
| `net` · `8c336ca9` · 2020-11-16 | `user/nettests.c`、`server.py`、`grade-lab-net` | `kernel/sysfile.c`、`file.c`、`sysnet.c`、`net.c`、`e1000.c`、`trap.c` |
| `mmap` · `82bc3d5e` · 2020-10-28 | `user/mmaptest.c`、`grade-lab-mmap` | `kernel/fcntl.h`、`file.c`、`fs.c`、`kalloc.c`、`vm.c`、`proc.c`、`trap.c` |

下面以分支名和函数名定位，完整提交号在页底。两棵树各有自己的 `kernel/file.c`；不要把 `net` 的 socket 路径当作 `mmap` 的文件路径，也不要用教材快照补齐原始作业的空白。

## 1. net：一次名叫 ping 的测试，实际等待什么？

先看 `user/nettests.c` 的 `ping(sport, dport, attempts)`。它不是对外部机器发 ICMP Echo。它调用 `connect` 按目的 IP、本地端口和远端端口建立 UDP socket，然后发送 `a message from xv6!`。消息 19 字节，不发送 C 字符串结尾的零字节。虽然形参叫 `attempts`，循环只是连续写若干份，随后才读一次；`main` 在下面三组调用里每次传的都是 1。不能把它读成“超时就自动重传”。

| `main` 的顺序 | 实际的输入与检查 | 不能据此断言 |
|---|---|---|
| `testing ping` | 从本地 2000 发往 `10.0.2.2` 的测试端口；读一次、关闭，再比较完整字符串 `this is the host!` | 写操作本身已经保证回复会到 |
| `single-process pings` | 循环 100 次，每次新建 socket、写、读、关闭，仍用 2000 | 等于 100 个同时未完成的请求 |
| `multi-process pings` | 建立 10 个子进程，使用 2001 至 2010；父进程等待并检查退出状态 | 10 份回复必然同一时刻到达，或每包触发一次接收调用 |
| `testing DNS` | 本地 10000 经 UDP 向 `8.8.8.8:53` 查询 `pdos.csail.mit.edu.` | 这一步只依赖本机回包服务器 |

**端口的两个公式。** `Makefile` 以 `SERVERPORT = (uid mod 5000) + 25099` 生成服务端口，同时编入 `NET_TESTS_PORT` 并传给 `server.py`。官网抓包中的 25603 只是示例，反推余数为 504。另一个 `FWDPORT = (uid mod 5000) + 25999` 是宿主向客机端口 2000 的 UDP 转发配置，同一余数下是 26503，不是这次 `ping` 要发往的服务端口。QEMU 用户网络把 `10.0.2.2` 表示成宿主侧，客机地址是 `10.0.2.15`。

宿主的 `server.py` 绑定 `localhost` 和传入端口；它收到非空数据就向 `recvfrom` 给出的来源发固定的 17 字节回复，**不会原样回显 19 字节请求，也没有逐字节验证请求内容**。因此用户端比对正确回复，能说明这次看到了预期字符串，不能单凭这一个断言证明请求负载每一字节都正确。官方抓包示例与[课堂 12:00 的设备调试问题](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t0720)可以交叉使用。

## 2. net：找到一条返回成功而没有发送的路径

按现有代码逐层读，不假设空函数已经补好：

1. `kernel/sysfile.c` 的 `sys_connect` 调 `sockalloc`，再由 `fdalloc` 把 `struct file` 放入当前进程空闲 fd 槽。`sysnet.c` 的 `sockalloc` 将文件类型设为 `FD_SOCK`，登记远端地址、本地端口、远端端口。这里没有等待 TCP 握手。
2. `kernel/file.c` 的 `filewrite` 对 `FD_SOCK` 分派到 `sockwrite`。在新建 mbuf 和从用户复制都成功后，`sockwrite` 调用 `net_tx_udp`，然后返回请求长度 `n`。
3. `kernel/net.c` 的 `net_tx_udp`、`net_tx_ip`、`net_tx_eth` 在现有 mbuf 前依次加头。以首包为例，19 变 27、47、61。`net_tx_eth` 总是写广播目的 MAC，注释解释了简化的 ARP 支持；不能把实验现象推广成 IP 单播都该用广播 MAC。
4. `net_tx_eth` 遇到 `e1000_transmit` 返回非零时释放 mbuf，但并不把失败一路传回 `sockwrite`。更直接的是，**未填写的** `kernel/e1000.c` 中 `e1000_transmit` 直接返回 0，没有提交描述符。于是只要前面的分配与复制成功，`write` 仍可返回 19。`ping` 随后的 `read` 却没有由这个空实现制造回复的理由。

这不是说 UDP 的 `write` 应承诺对端收妥，而是指出：**连本地硬件是否已取得描述符，都不能从这份分支的返回值单独推出。** 对应[课堂 54:00 的发送代码](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3240)与[57:00 的屏障](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3420)。录像里演示的实现和起点代码有意不同。

### 再读一次初始化，不把寄存器和软件记录混成一份

`kernel/e1000_dev.h` 的两种描述符都占 16 字节。以 TX 为例，`addr` 为 8，`length` 为 2，`cso`、`cmd`、`status`、`css` 各 1，`special` 为 2，总计 16。每个环 16 项，长度 256 字节，满足 `e1000_init` 检查的 128 字节倍数。**这是环的字节数，不是可装 256 包。** `tx_mbufs` 和 `rx_mbufs` 是另外两组软件指针，不包含在这 256 字节里。

初始 TX 状态均有 DD，而软件 mbuf 记录为零，所以“看到 DD 必定有一个旧包可释放”在第一次使用时就不成立。RX 初始槽有 `mbufalloc(0)` 提供的缓冲地址，`RDH = 0`、`RDT = 15`，接收状态由清零开始。双方共享的是描述符约定，不能把 TX 初始完成位移植到 RX 来解释。

### 同一张网卡可以先要求接收，再要求发送

官方首包样例在两个 UDP 包之间出现 ARP 请求和应答。`net_rx` 根据以太网类型把 ARP 与 IP 分开，`net_rx_arp` 检查请求和目标 IP，可能调用 `net_tx_arp`。所以初次收到的帧完全可能不是那 17 字节回复。`net_tx_arp` 创建另一份缓冲装应答，收到的那份仍走原来的释放路径。对照[课堂 30:00 的折返](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1800)和[33:00 的自锁](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t1980)，这里揭示的是调用关系，不是另起了一个发送进程。

## 3. net：包进了 RAM，为什么还没找到读者？

<form class="rag-reel" id="udp-demux" tabindex="-1" aria-labelledby="udp-demux-title">
<div class="rag-toolbar">
<strong id="udp-demux-title">同一个服务端，两份相同的回复怎么分给不同进程？</strong>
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
<figure class="diagram" id="udp-demux-full" title="全图 · 只取十个子进程中的两个"><img src="assets/diagrams/udp-demux.svg" width="480" height="360" alt="假定远端地址、端口相同，甲乙本地端口分别为 2001、2002。A、B 是图上标识，原测试的两份负载完全相同。" /></figure>
<p><strong>只取十个子进程中的两个</strong>假定远端地址、端口相同，甲乙本地端口分别为 2001、2002。A、B 是图上标识，原测试的两份负载完全相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="udp-demux-1" title="1 / 4　各等各的队列"><img src="assets/diagrams/udp-demux-1.svg" width="480" height="360" alt="两边都已经建好 socket。若队列空，读取者睡在自己那条队列上；两个进程里的 fd 数字即便相同也无妨。" /></figure>
<p><strong>各等各的队列</strong>两边都已经建好 socket。若队列空，读取者睡在自己那条队列上；两个进程里的 fd 数字即便相同也无妨。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="udp-demux-2" title="2 / 4　第二个请求先被回复"><img src="assets/diagrams/udp-demux-2.svg" width="480" height="360" alt="B 到达，UDP 目的端口 2002 成了匹配时的本地端口。它排到乙的队尾并唤醒相关等待者，没有交给先发请求的甲。" /></figure>
<p><strong>第二个请求先被回复</strong>B 到达，UDP 目的端口 2002 成了匹配时的本地端口。它排到乙的队尾并唤醒相关等待者，没有交给先发请求的甲。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="udp-demux-3" title="3 / 4　插入反例包"><img src="assets/diagrams/udp-demux-3.svg" width="480" height="360" alt="编者额外插入一个找不到匹配 socket 的包。假设没有其他监听者，代码遍历完表后释放它，不会用它唤醒仍在等的甲。" /></figure>
<p><strong>插入反例包</strong>编者额外插入一个找不到匹配 socket 的包。假设没有其他监听者，代码遍历完表后释放它，不会用它唤醒仍在等的甲。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="udp-demux-4" title="4 / 4　另一个回复稍后到达"><img src="assets/diagrams/udp-demux-4.svg" width="480" height="360" alt="乙已读走 B。A 这时来到 2001，进入甲的队列。先后顺序改变，socket 归属不变。" /></figure>
<p><strong>另一个回复稍后到达</strong>乙已读走 B。A 这时来到 2001，进入甲的队列。先后顺序改变，socket 归属不变。</p>
</div>
</div>
</form>

`kernel/net.c` 的 `net_rx_ip` 只接受本例的 IPv4 格式、正确的 IP 头校验和、零 `ip_off` 字段、本地目的地址和 UDP。检查整个 `ip_off` 为零甚至比“拒绝发生分片的报文”更严格。`net_rx_udp` 比较 UDP 长度与 IP 留下的长度，检查实际余量，再裁掉可能的多余尾部。这里没有完整的 UDP 校验和验证。**设备完成只说明有数据可检查，协议层仍然可以拒绝。**

再注意末尾调用 `sockrecvudp(m, sip, dport, sport)` 的后两项顺序。收到的 `dport` 是本机目标端口，收到的 `sport` 才是原先登记的远端端口。`kernel/sysnet.c` 同时匹配远端地址、**本地**端口、**远端**端口。表锁保护查找，匹配后再用相应 socket 的锁操作 `rxq`；无匹配则释放。`sockread` 在队列为空且进程未被杀时睡眠，被唤醒要重查条件，弹出一个 mbuf 后按 `min(m->len, n)` 复制给用户，再释放该 mbuf。

**编者反例。** 若拿容量 8 的用户缓冲读 17 字节回复，最多复制 8 字节，剩下 9 字节不会变成下一次读取的数据；队首 mbuf 已被消费。原程序给 `read` 预留 127 字节，再另补字符串结束符，不能说原测覆盖了短缓冲行为。这里是这个 socket 实现的语义，不能移植到普通文件的顺序读取。

**中断的三处证据。** `kernel/e1000.c` 中 RX 延迟寄存器配置为 0、IMS 开启 RXDW；`e1000_intr` 先写 ICR 再调用接收；`kernel/trap.c` 的 `devintr` 在 `plic_claim` 和 `plic_complete` 之间分派设备，`kernel/plic.c` 中两者分别对应读认领寄存器与写回 IRQ。都没有给出“这次可读几个包”的计数。对照[63:00 的接收循环](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t3780)、[最后一次确认中断的问答](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4860)。

### 哪些结果依赖外部环境？

`dns_req` 构造 ID 为 6828 的 A 记录查询。`dns_rep` 检查应答标记、返回码、记录类型与长度、解析后消费的字节数，且把可接受的 IPv4 地址写死为 **128.52.129.126**。ID 不同时该版本打印提示，单是那一行并不直接 `exit`；反之，A 记录地址不同会退出失败。历史地址、外网可达性和这份简化解析器都影响结果，不能将失败自动等同于 DMA 错误，也不能把今天可能不同的结果冒充原测试通过。

`grade-lab-net` 启动 `make server` 后在 QEMU 里运行一轮 `nettests`，运行限时参数为 30 秒。四个评分匹配点分别是 ping、单进程、多进程和 `DNS OK`，另有时间文件检查。它没有核实“每个包对应一个独立中断”，也不比较吞吐性能；这些都不是最后那行 `all tests passed.` 能证明的。

## 4. mmap：文件真的写过半页零吗？

切换到 **`mmap` 起点**，从 `user/mmaptest.c` 的 `makefile` 开始。`kernel/riscv.h` 的 `PGSIZE = 4096`，`kernel/fs.h` 的 `BSIZE = 1024`，每页四块。循环次数 `n + n/2` 就是 6；每次写满一块 `A`，文件初值只有 **6144 字节 A**。注释中提及的后半页零并不是这个循环实际写进去的内容。

`_v1(p)` 却遍历两整页：`[0, 6144)` 必须是 A，`[6144, 8192)` 必须是零。看 `kernel/fs.c` 的 `readi`：从文件偏移 4096 请求 4096 字节，若文件仍长 6144，读量会被裁为 2048；`readi` 不会替调用者再写入 2048 个零。再看 `kernel/kalloc.c`，分配出的页会用字节值 5 填充以暴露错误。**因此从旧分配内容、文件实际字节和测试要看见的映射字节中，得出的是三份不同的数列。**

<form class="rag-reel" id="mapped-prefix" tabindex="-1" aria-labelledby="mapped-prefix-title">
<div class="rag-toolbar">
<strong id="mapped-prefix-title">写了 8192 个 Z，为什么循环只检查 6144 个？</strong>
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
<figure class="diagram" id="mapped-prefix-full" title="全图 · 从原测试数循环上界"><img src="assets/diagrams/mapped-prefix.svg" width="480" height="360" alt="第一行是文件初值，第二行是撤销前的映射，第三行是重新打开后的断言。后三格没画重读结果，是因为测试没有读它们。" /></figure>
<p><strong>从原测试数循环上界</strong>第一行是文件初值，第二行是撤销前的映射，第三行是重新打开后的断言。后三格没画重读结果，是因为测试没有读它们。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mapped-prefix-1" title="1 / 4　建立三页映射"><img src="assets/diagrams/mapped-prefix-1.svg" width="480" height="360" alt="共享可写用例请求三页。文件数据仅一页半。映射建立后先关闭 fd，此时还未通过 p 读取任何数据。" /></figure>
<p><strong>建立三页映射</strong>共享可写用例请求三页。文件数据仅一页半。映射建立后先关闭 fd，此时还未通过 p 读取任何数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mapped-prefix-2" title="2 / 4　执行 _v1"><img src="assets/diagrams/mapped-prefix-2.svg" width="480" height="360" alt="函数扫描两页。前三格必须是 A，第四格必须是零。最后一页根本不在这个检查循环里。" /></figure>
<p><strong>执行 _v1</strong>函数扫描两页。前三格必须是 A，第四格必须是零。最后一页根本不在这个检查循环里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mapped-prefix-3" title="3 / 4　改前两页"><img src="assets/diagrams/mapped-prefix-3.svg" width="480" height="360" alt="循环写 8192 次 Z，接着只撤销前两页。第三页保留在映射范围中；按题目的惰性要求，它不需要已经有驻留页。" /></figure>
<p><strong>改前两页</strong>循环写 8192 次 Z，接着只撤销前两页。第三页保留在映射范围中；按题目的惰性要求，它不需要已经有驻留页。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mapped-prefix-4" title="4 / 4　另开文件读回"><img src="assets/diagrams/mapped-prefix-4.svg" width="480" height="360" alt="dirty 阶段重新打开文件，逐字节检查原长范围内全为 Z。随后再撤销先前没碰过的第三页；没有在此断言最终文件长度。" /></figure>
<p><strong>另开文件读回</strong>dirty 阶段重新打开文件，逐字节检查原长范围内全为 Z。随后再撤销先前没碰过的第三页；没有在此断言最终文件长度。</p>
</div>
</div>
</form>

**不要倒推题目没有规定的语义。** `test mmap dirty` 重新打开文件，只读原始 6144 字节并检查 Z，没有读第 6145 个字节，没有通过 `fstat` 断言写回后的长度，也没统计磁盘写操作。官方提示还明确说明测试不检查是否跳过未改写的页。于是不能凭 `dirty: OK` 证明使用了 PTE 的 D 位、写回最小化、文件长度未变，更不能推出真实 Unix 在文件末尾之外的所有访问行为。

## 5. mmap：同一个只读 fd，为什么一次可写、一次失败？

| 原始检查 | 关键组合与动作 | 这一处实际观察的结果 |
|---|---|---|
| `mmap f` | 只读打开，私有只读，两页 | `_v1` 与整段撤销成功 |
| `mmap private` | 继续用只读 fd，私有读写，两页；先关闭 fd 再读写 | 旧内容正确，能改成 Z，能撤销；后面的共享读取又应看到原内容 |
| `mmap read-only` | 只读打开，请求共享读写，三页 | 返回 `MAP_FAILED`，即 `(char *) -1`；不是一次写保护 fault 测试 |
| `mmap read/write` | 读写打开，共享读写，三页；关闭 fd，读改前两页并仅撤销它们 | 关闭 fd 不使随后 `_v1` 失效，前缀可撤销 |
| `mmap dirty` | 另开文件逐字节读原长 | 观察到共享写回的 Z，并不直接测脏位算法 |
| `not-mapped unmap` | 撤销 `p + 8192` 起的最后一页 | 仍在原映射范围、但一直没被触及的部分可撤销；不是随便给个无效地址也必须成功 |
| `mmap two files` | 两文件内容分别为 `12345` 与 `67890`，各映射一页后关闭并去掉文件名 | 比较两个前缀；请求撤销第一段后仍能读第二段 |

**关键变量不是内存页面能不能写，而是修改应由谁承担。** `MAP_PRIVATE` 给本进程的改动不要求写回原文件；共享可写则涉及修改文件。原程序第一次私有读写时 `close(fd)` 在 `_v1` 之前；随后那个共享读写用例又要求 `_v1` 看到原来的 A 和零。这比只看一行 `private: OK` 更能约束行为。`kernel/fcntl.h` 里虽然还定义 `PROT_EXEC` 等位，本题只要求实验网页所列子集。

**给 `not-mapped` 正名。** 原程序映射三页，只碰前两页，先撤两页，再撤第三页。第三页可以从未形成有效叶 PTE，却一直属于可撤销的逻辑区间。起点 `kernel/vm.c` 中普通的 `uvmunmap` 假定目标页表路径和叶映射已存在，否则会报 `walk` 或 `not mapped`。这是原函数与新场景的前提差异，不能把“没建 PTE”和“没登记映射”合并为一种状态。

## 6. mmap：关闭、删除名字和撤销映射，哪一个决定寿命？

`mmap two files` 的两个普通 `write` 各写 5 字节。按 `kernel/file.c` 的 `filewrite`，当前文件偏移已到 5；两次 `mmap` 的起始文件偏移却都明确传 0，第一次比较仍从 `1` 和 `6` 开始。**文件游标并不是这次映射的起点。** 这为[课堂 75:00 的 read/write 偏移反例](#/c/mit-6.s081-2020/lec/lec24?v=draft&section=t4500)提供了一个独立对照。

`close` 撤的是进程 fd 表的一项，`unlink` 去掉的是目录中的名字，`munmap` 针对的是进程虚拟地址范围。`filedup` 增加现有打开文件对象的引用，`fileclose` 在最后一个引用消失时才进入底层清理。题目要求映射保有自己的文件引用，因而关闭 fd 后仍要能按映射读，哪怕原来的 fd 数字已被别的文件复用。若仅记了裸 fd 号，两个文件先后占用同一个 fd 数字就会失去身份区分。

这个反例还揭示了测试边界：两文件用例末尾的两次 `munmap` 没有像第一组那样显式检查返回值；它比较的是撤销请求之后第二段的前五个字节。不能据此证明第一段已经变得不可访问、所有引用都已回收，或大范围映射无泄漏。

## 7. mmap：fork 前没访问过的页面，子进程继承什么？

<form class="rag-reel" id="fork-maps" tabindex="-1" aria-labelledby="fork-maps-title">
<div class="rag-toolbar">
<strong id="fork-maps-title">子进程撤掉一页，父进程为什么仍要读到原来的 A？</strong>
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
<figure class="diagram" id="fork-maps-full" title="全图 · 格子表示测试操作，不表示物理页号"><img src="assets/diagrams/fork-maps.svg" width="480" height="360" alt="同一个已打开文件被映射两次。父子各有一张地址空间图。蓝色标出父先前访问过的页，红格是子进程请求撤掉的范围。" /></figure>
<p><strong>格子表示测试操作，不表示物理页号</strong>同一个已打开文件被映射两次。父子各有一张地址空间图。蓝色标出父先前访问过的页，红格是子进程请求撤掉的范围。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fork-maps-1" title="1 / 4　仅触及一个位置"><img src="assets/diagrams/fork-maps-1.svg" width="480" height="360" alt="父在 fork 之前只读取 p1 加一个页长的位置，要求是 A。没有预先把 p1 第一页或 p2 的两页全读一遍。" /></figure>
<p><strong>仅触及一个位置</strong>父在 fork 之前只读取 p1 加一个页长的位置，要求是 A。没有预先把 p1 第一页或 p2 的两页全读一遍。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fork-maps-2" title="2 / 4　继承的是地址范围"><img src="assets/diagrams/fork-maps-2.svg" width="480" height="360" alt="子进程起初还没执行测试读取。它必须能使用继承来的区间；这并不要求两边此刻有相同的物理页号。" /></figure>
<p><strong>继承的是地址范围</strong>子进程起初还没执行测试读取。它必须能使用继承来的区间；这并不要求两边此刻有相同的物理页号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fork-maps-3" title="3 / 4　子检查并局部撤销"><img src="assets/diagrams/fork-maps-3.svg" width="480" height="360" alt="子执行 _v1(p1)，再请求撤 p1 第一页，随后退出。图画的是请求范围；测试并没有再访该页去证明它已不可访问。" /></figure>
<p><strong>子检查并局部撤销</strong>子执行 _v1(p1)，再请求撤 p1 第一页，随后退出。图画的是请求范围；测试并没有再访该页去证明它已不可访问。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fork-maps-4" title="4 / 4　父等待后再核对"><img src="assets/diagrams/fork-maps-4.svg" width="480" height="360" alt="子正常退出后，父仍须通过两次 _v1。若子局部操作破坏父的映射，重读会暴露问题。这里没有并发修改文件内容。" /></figure>
<p><strong>父等待后再核对</strong>子正常退出后，父仍须通过两次 _v1。若子局部操作破坏父的映射，重读会暴露问题。这里没有并发修改文件内容。</p>
</div>
</div>
</form>

`fork_test` 先重新建文件，不沿用上一个用例留下的 Z；以只读方式打开后先 `unlink`，再对同一 fd 做两次两页的 共享只读映射（`prot` 是 `PROT_READ`，`flags` 是 `MAP_SHARED`，分属不同参数）。父进程仅访问 `p1 + PGSIZE`，就调用 `fork`。子检查整段 `p1`，请求撤销它的第一页后 `exit(0)`；父检查等待状态，再分别验证 `p1`、`p2`。子并不验证 `p2`，也没有检查那次 `munmap` 的返回值。

**编者把引用画成账本。** 忽略其他引用，假设每个 fd、每段完整或剩余映射各持一个打开文件引用。父打开并映射两次是 $1+2=3$；子继承 fd 与两段后共 6。只撤子 `p1` 的第一页时，后半段仍需要文件，不能据“少一页”就推断“少一段文件引用”。子退出并释放自己的三份后，父仍有三份。这个账本解释题目所要求的寿命，**测试没有直接读取 `ref`**。起点 `kernel/proc.c` 的 `fork` 已复制 fd 引用，`uvmcopy` 则针对既有地址范围内的用户页；这两件事都不能独自表达一项尚未访问的文件映射约定。

官方题目允许同一文件的共享映射不共享物理页，也允许子进程缺页时取得新页。`fork_test` 全程只读，不能从中推出父子对并发写的可见性或页框身份相同。题目也只要求撤销整个区域、前缀或后缀，不要求中间打洞。`kernel/trap.c` 起点的 `usertrap` 尚把未被识别的用户异常记为错误；`user/user.h` 和 `Makefile` 的 `UPROGS` 也没有完整接入本题新调用与用户程序。读到一个测试文件不等于原始内核已经实现了它。

`grade-lab-mmap` 用一次 `mmaptest` 运行匹配上表七行及 `fork_test OK`，另运行 `usertests` 匹配 `ALL TESTS PASSED`，并检查时间文件。前一轮与 `usertests` 的超时参数分别是 180、300 秒。这些是当前分支评分脚本的检查点，不是本页的实测记录。

## 8. 把“通过”改写成一句可证伪的话

<details><summary>两份 UDP 回复内容完全相同，是不是先来就交给先睡的进程？</summary>

不是。这个分支按远端 IPv4、本地端口、远端端口查表，再操作匹配 socket 的队列。内容一致恰好使只看字符串的观察者难以判断分派依据。

</details>

<details><summary>只见到一条 UDP 请求和一条 ARP 请求，能断言接收过 UDP 回复吗？</summary>

不能。ARP 请求可能只是宿主准备回包的前提。还要区分 ARP 应答、UDP 回复本身、设备写入、协议检查、目标 socket 入队和用户读完这些事件。

</details>

<details><summary>映射长度 12288，撤前两页后，最后一页没有 PTE。它属于什么状态？</summary>

仍是原先登记的映射尾段，但按惰性策略可以没有实际驻留页。`not-mapped unmap` 讨论的是这个特例，不能偷换成任意未映射地址的错误约定。

</details>

<details><summary>测试能证明同一文件被映射两次时共享页框、或崩溃后数据必然持久吗？</summary>

都不能。原题允许重复映射使用不同页框；测试核对的是可见字节和部分调用结果。普通重新打开读回没有制造掉电、日志回放或恢复后的校验条件。

</details>

## 来源与许可

- [MIT 6.S081 Fall 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html) LEC 24，Final Q&A；[课堂视频](https://www.youtube.com/watch?v=W9m6m0OGNB8)。课表未列指定阅读。本页并非讲者逐字稿，课堂定位见[中文译稿](#/c/mit-6.s081-2020/lec/lec24?v=draft)，概念复习见[笔记](#/c/mit-6.s081-2020/lec/lec24?v=notes)。
- 课程组的 [Lab: networking](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html) 与 [Lab: mmap](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html) 用于核对题目边界及示例。课程网页按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名；不据此扩展到视频和其他外部材料。
- MIT 原始仓库 `git://g.csail.mit.edu/xv6-labs-2020`，`net`：`8c336ca9e340196025a8d80f9ac34fcc0230bdd5`；`mmap`：`82bc3d5ee6564de79889bdd146c580399bdf04e6`。定位以这些提交内的路径、函数及测试名为准。不是教材核对树 `e23d53f`，亦未断言与讲者录课工作树一致。
- xv6 软件署名 © 2006–2019 Frans Kaashoek、Robert Morris、Russ Cox、Massachusetts Institute of Technology，依各分支 `LICENSE` 的 MIT 条款；个别外来代码按原文件署名。本页为独立分析与自绘示意，未复制完整源码，未运行实验、测量网络或重新验证历史 DNS 记录。
