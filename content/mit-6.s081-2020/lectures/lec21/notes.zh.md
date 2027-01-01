---
source: LEC21 英文自动字幕与课堂画面、Networking 提纲、Mogul 与 Ramakrishnan 1996 论文
video: MIT 6.S081 Fall 2020 Lecture 21 Networking · 93:14
license: 自主学习笔记；视频与论文未确认全文翻译许可
status: 协议字段与课堂抓包对照；图为编者自绘，过载模型不是论文测量；未运行实验
---

# 第 21 讲 · 每秒多来 3750 个包，为什么反倒少发了 2500 个？

**路由器刚才能转发 5000 包／秒。把输入从 5000 提到 8750，出口不限速，会发出多少？** 如果你的答案还是 5000，先记下来。只要每个新包都能抢走 80 微秒，就可能只剩 2500。这个数字来自下文的单核算例；课堂和论文给的是另一组真实测量。

先跟一个包走到应用，认清哪一步才叫完成。想直接看吞吐为何坍塌，可从[课堂 69:00 的图 6-1](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t4140)和[精读 §5–8 的对照实验](#/c/mit-6.s081-2020/lec/lec21?v=materials)进入。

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

## 1. 路由器收到的帧，为什么里面不写路由器的 IP？

<form class="rag-reel" id="next-hop" tabindex="-1" aria-labelledby="next-hop-title">
<div class="rag-toolbar">
<strong id="next-hop-title">给远端 DNS 发包，先问谁的 MAC？</strong>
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
<figure class="diagram" id="next-hop-full" title="全图 · 两段以太网，一个 IP 终点"><img src="assets/diagrams/next-hop.svg" width="480" height="360" alt="编者设 H 经路由器 R 到 D。下面两条封装分别对应左右两跳；假设无地址转换且 R 直连目的网段。" /></figure>
<p><strong>两段以太网，一个 IP 终点</strong>编者设 H 经路由器 R 到 D。下面两条封装分别对应左右两跳；假设无地址转换且 R 直连目的网段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="next-hop-1" title="1 / 4　选路早于询问"><img src="assets/diagrams/next-hop-1.svg" width="480" height="360" alt="路由表告诉 H 下一跳是 R。缓存未命中时，在左侧 LAN 广播询问 R 面向本地的接口地址；广播不穿过这台路由器。" /></figure>
<p><strong>选路早于询问</strong>路由表告诉 H 下一跳是 R。缓存未命中时，在左侧 LAN 广播询问 R 面向本地的接口地址；广播不穿过这台路由器。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="next-hop-2" title="2 / 4　第一跳交给 R"><img src="assets/diagrams/next-hop-2.svg" width="480" height="360" alt="H 写入 R 左接口的 MAC。帧交给 R 处理，内层仍写着 D 的 IP 和服务端端口 53。" /></figure>
<p><strong>第一跳交给 R</strong>H 写入 R 左接口的 MAC。帧交给 R 处理，内层仍写着 D 的 IP 和服务端端口 53。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="next-hop-3" title="3 / 4　第二跳交给 D"><img src="assets/diagrams/next-hop-3.svg" width="480" height="360" alt="R 按 D 的地址查路由，在右侧链路重新封装。若没有缓存，它也得在右侧解析 D 的 MAC。" /></figure>
<p><strong>第二跳交给 D</strong>R 按 D 的地址查路由，在右侧链路重新封装。若没有缓存，它也得在右侧解析 D 的 MAC。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="next-hop-4" title="4 / 4　D 还要找到应用"><img src="assets/diagrams/next-hop-4.svg" width="480" height="360" alt="D 收到 IPv4 包，按协议号转给 UDP，再按端口等信息找 socket。只有进程用本地 fd 访问它。" /></figure>
<p><strong>D 还要找到应用</strong>D 收到 IPv4 包，按协议号转给 UDP，再按端口等信息找 socket。只有进程用本地 fd 访问它。</p>
</div>
</div>
</form>

| 信息 | 主要回答的问题 | 作用范围 |
|---|---|---|
| 以太网目的地址 | 当前链路上交给哪个接口？ | 当前一跳／LAN |
| IPv4 目的地址 | 最终要到哪个 IP 端点，下一跳怎么选？ | 跨网络路由 |
| UDP 目的端口 | 目的主机内应交给哪个协议端点？ | 本地主机的传输层分派 |
| 文件描述符 | 当前进程怎样访问自己的 socket？ | 当前进程 fd 表 |

ARP 连接的是“本地链路的 IP 下一跳”与“该下一跳的 MAC”，并不在整个互联网查找最终服务器的 MAC。

**推演一次远端 UDP 发送：** 先用路由信息选本地网关；取得网关的 MAC；外层以太网目的地址填网关，IP 目的地址仍填远端服务器；UDP 目的端口填远端服务端口。路由器逐跳更换链路封装，直到最终网络可以把包交给目的主机。

**从课堂抓包反查一个例外。** [21:00 的 ARP](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t1260)是 `10.0.2.2` 在问谁拥有 `10.0.2.15`；末字节 `0f` 是十进制 15。[30:00 的数据帧](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t1800)又看到 `ff:ff:ff:ff:ff:ff`。这是以太网广播，不是把 IP 目的 `10.0.2.2` 也变成广播。讲者当场未确定原因。另查 2020 `net` 起点的 `kernel/net.c`：`net_tx_eth` 明写因 ARP 支持不全而使用广播目的地址。这解释了**分支**的行为，不足以证明录像运行的恰是同一份树。对照[39:00 的一般路由规则](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t2340)。

## 2. 为什么抓包上有四个不同的长度？

<form class="rag-reel" id="peel-frame" tabindex="-1" aria-labelledby="peel-frame-title">
<div class="rag-toolbar">
<strong id="peel-frame-title">为什么 61、47、27、19 都是对的？</strong>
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
<figure class="diagram" id="peel-frame-full" title="全图 · 同一包，四把尺子"><img src="assets/diagrams/peel-frame.svg" width="480" height="360" alt="按课堂示例从以太网目的地址开始计数。不把前导码、帧间间隔和未显示的 FCS 塞进这 61 字节。" /></figure>
<p><strong>同一包，四把尺子</strong>按课堂示例从以太网目的地址开始计数。不把前导码、帧间间隔和未显示的 FCS 塞进这 61 字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="peel-frame-1" title="1 / 4　先看 14 字节"><img src="assets/diagrams/peel-frame-1.svg" width="480" height="360" alt="两个 6 字节 MAC 加 2 字节类型。此处值为 0x0800；若是 0x0806，应走 ARP，不能接着拆 IP。" /></figure>
<p><strong>先看 14 字节</strong>两个 6 字节 MAC 加 2 字节类型。此处值为 0x0800；若是 0x0806，应走 ARP，不能接着拆 IP。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="peel-frame-2" title="2 / 4　从偏移 14 读 IP"><img src="assets/diagrams/peel-frame-2.svg" width="480" height="360" alt="首字节 0x45 指 IPv4、头长 20。总长 0x002f 即 47，故 IP 包止于偏移 14 + 47 = 61 之前。" /></figure>
<p><strong>从偏移 14 读 IP</strong>首字节 0x45 指 IPv4、头长 20。总长 0x002f 即 47，故 IP 包止于偏移 14 + 47 = 61 之前。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="peel-frame-3" title="3 / 4　从偏移 34 读 UDP"><img src="assets/diagrams/peel-frame-3.svg" width="480" height="360" alt="两个端口、长度、校验和各 2 字节。UDP 长度 27 与 IP 总长减头长 47 − 20 相符。" /></figure>
<p><strong>从偏移 34 读 UDP</strong>两个端口、长度、校验和各 2 字节。UDP 长度 27 与 IP 总长减头长 47 − 20 相符。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="peel-frame-4" title="4 / 4　从偏移 42 读消息"><img src="assets/diagrams/peel-frame-4.svg" width="480" height="360" alt="最后的感叹号在 60，终点 61 不包含在内。网络工具打印 UDP, length 19 数的是应用数据。" /></figure>
<p><strong>从偏移 42 读消息</strong>最后的感叹号在 60，终点 61 不包含在内。网络工具打印 UDP, length 19 数的是应用数据。</p>
</div>
</div>
</form>

对于课堂那份没有 IP options 的包：

$$
\text{UDP 头起点}=14+20=34\text{ 字节},\qquad
\text{UDP 负载起点}=34+8=42\text{ 字节}.
$$

这是针对该包的计算，**20 字节不是所有 IPv4 头的固定长度**。实际解析要先检查足够的缓冲长度，并按协议字段判断头长与总长。

再看两个很容易混淆的数量：

- IP 协议号 `0x11 = 17`，说明后面是 UDP；不是“UDP 端口 17”。
- 示例 UDP 长度 `0x001b = 27` 包含八字节 UDP 头，所以应用负载为 19 字节；`tcpdump` 上的 `UDP, length 19` 并不与头里的 27 冲突。

接收时每层检查并剥离本层头，发送时反向添加。ARP 是以太网中的一种负载，IP 是另一种；不要画成所有包都按“以太网→ARP→IP”依次解析。

还可以从反方向验算。[课堂 36:00–39:00](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t2160)和官方示例的请求中，`07 d0` 为源端口 2000，`64 03` 为目的端口 25603。回复把两者调换，UDP 长度 `00 19` 为 **25**，扣去 8 只剩 17 字节，正是 `this is the host!`；请求的 `00 1b` 才是 27。此处 xv6 发出的 UDP 校验和为零，不能据此忽略 IPv4 头校验。端口值是例子，不是 DNS 端口或固定的实验要求。

**换一个首字节试试。** 假设无 VLAN、未分片且长度足够，把首字节换成 `0x46` 就表示 IP 头 24 字节，UDP 起点变成 38。若 IP 总长仍是 47，留给 UDP 的就只有 23；保留原来的 UDP 长度 27 会自相矛盾。这是解析器的反例，不是另一个课堂包。实验 `net_rx_ip` 只接受 `0x45`，甚至不会走到上述通用解析步骤。

## 3. 把队列扩大两倍，谁能多做多少工作？

协议分层解释“哪个模块懂哪些字节”。执行图解释“谁在什么时候运行”。同一个网络线程可以调用 IP、UDP、socket 入队函数；一个协议层也可能涉及中断、线程、定时器等多个上下文。**协议层数不等于线程数。**

课堂典型执行路径为：

```text
NIC → 接收处理 → 输入队列 → 网络线程 → 出口队列 → 发送处理
                              └→ socket 队列 → 用户应用
```

队列让各段可以分别调度，吸收短时突发，也让 CPU 与 NIC 的工作重叠。代价是需要确保消费者获得资源：队列只能延迟出现拥塞，不能从根本上弥补长期服务能力不足。

若输入平均速率为 $\lambda$、可完成速率为 $\mu$，且持续 $\lambda>\mu$，大小为 $B$ 的额外缓冲大致只增加

$$
\Delta t\approx\frac{B}{\lambda-\mu}
$$

的积压时间。这个编者简化模型假设速率恒定、每包大小不影响计数；它说明加缓冲主要应对暂时突发，不会把持续过载变成可持续无损状态。

<form class="rag-reel" id="burst-room" tabindex="-1" aria-labelledby="burst-room-title">
<div class="rag-toolbar">
<strong id="burst-room-title">六个空位能多撑几毫秒？</strong>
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
<figure class="diagram" id="burst-room-full" title="全图 · 队列只借到了时间"><img src="assets/diagrams/burst-room.svg" width="480" height="360" alt="编者把到达和服务视为均匀连续的流，按毫秒看净积压。蓝线是留在队里的包，红色虚线是超过容量的需求。" /></figure>
<p><strong>队列只借到了时间</strong>编者把到达和服务视为均匀连续的流，按毫秒看净积压。蓝线是留在队里的包，红色虚线是超过容量的需求。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="burst-room-1" title="1 / 4　突发开始"><img src="assets/diagrams/burst-room-1.svg" width="480" height="360" alt="每毫秒进五包，能完成三包。先假定没有接收活锁，服务速率不随负载掉下来。" /></figure>
<p><strong>突发开始</strong>每毫秒进五包，能完成三包。先假定没有接收活锁，服务速率不随负载掉下来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="burst-room-2" title="2 / 4　积压累加"><img src="assets/diagrams/burst-room-2.svg" width="480" height="360" alt="第二毫秒末，累计十包进来，六包完成，四包还在等。此时输入若消失，积压可以被消化。" /></figure>
<p><strong>积压累加</strong>第二毫秒末，累计十包进来，六包完成，四包还在等。此时输入若消失，积压可以被消化。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="burst-room-3" title="3 / 4　容量耗尽"><img src="assets/diagrams/burst-room-3.svg" width="480" height="360" alt="第三毫秒末共有十五包到来。九包完成，其余六包正好把所有空位用完。" /></figure>
<p><strong>容量耗尽</strong>第三毫秒末共有十五包到来。九包完成，其余六包正好把所有空位用完。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="burst-room-4" title="4 / 4　继续输入"><img src="assets/diagrams/burst-room-4.svg" width="480" height="360" alt="第四毫秒末累计来了二十包，完成十二，缓存六，另两包无处可去。吞吐仍是每毫秒三包，尚不是活锁。" /></figure>
<p><strong>继续输入</strong>第四毫秒末累计来了二十包，完成十二，缓存六，另两包无处可去。吞吐仍是每毫秒三包，尚不是活锁。</p>
</div>
</div>
</form>

图中的守恒式是**到达 = 完成 + 当前积压 + 丢弃**（起初为空，忽略在途工作）。把容量从 6 增至 12，填满时间从 3 ms 变成 6 ms，长期完成量仍是 3000 包／秒。如果过载只持续 4 ms，额外空间却恰好能救下 2 包。要区分“吸收突发”和“提高服务率”。

对照[48:00 的控制流](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t2880)、[54:00 的三个队列](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t3240)和[精读 §2 的中断优先级](#/c/mit-6.s081-2020/lec/lec21?v=materials)：若消费者本身拿不到 CPU，连算例里不变的服务率都不成立。

## 4. 一个最小模型解释“CPU 越忙，完成越少”

以下为编者建立的两阶段模型，不是论文原始拟合公式。假设单 CPU 每秒有 1 秒可用时间：

- 每个到来的包都必须先花 $a$ 秒做高优先级接收处理；
- 每个最终完成的包还需 $b$ 秒做后续处理；
- 输入速率为 $\lambda$，有效完成速率为 $T$。

轻载时可完成所有包，总需求为 $\lambda(a+b)$，容量约为 $1/(a+b)$。越过这一点后，若仍给每个新包绝对优先接收，留给后级的时间只有 $1-\lambda a$，因此：

$$
T\le\min\left(\lambda,\frac{\max(0,1-\lambda a)}{b}\right).
$$

<form class="rag-reel" id="rx-collapse" tabindex="-1" aria-labelledby="rx-collapse-title">
<div class="rag-toolbar">
<strong id="rx-collapse-title">同样一颗 CPU，为什么输入翻了几倍，输出却回到原点？</strong>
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
<figure class="diagram" id="rx-collapse-full" title="全图 · 先猜哪一段不正常"><img src="assets/diagrams/rx-collapse.svg" width="480" height="360" alt="横纵轴均为千包每秒。虚线是理想容量边界；红线是优先接收的后果。每个新包先耗 80 微秒，每个完成包再耗 120 微秒。" /></figure>
<p><strong>先猜哪一段不正常</strong>横纵轴均为千包每秒。虚线是理想容量边界；红线是优先接收的后果。每个新包先耗 80 微秒，每个完成包再耗 120 微秒。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rx-collapse-1" title="1 / 4　输入 2500 包／秒"><img src="assets/diagrams/rx-collapse-1.svg" width="480" height="360" alt="下方小条把一秒涂成接收、后级和空闲三部分。棕色接收占 20%，蓝色后级占 30%，还有一半空闲。" /></figure>
<p><strong>输入 2500 包／秒</strong>下方小条把一秒涂成接收、后级和空闲三部分。棕色接收占 20%，蓝色后级占 30%，还有一半空闲。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rx-collapse-2" title="2 / 4　输入 5000 包／秒"><img src="assets/diagrams/rx-collapse-2.svg" width="480" height="360" alt="接收用 0.4 秒，后级用 0.6 秒。两者恰好装满一秒；此时再添一个包，已无法全部完成。" /></figure>
<p><strong>输入 5000 包／秒</strong>接收用 0.4 秒，后级用 0.6 秒。两者恰好装满一秒；此时再添一个包，已无法全部完成。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rx-collapse-3" title="3 / 4　输入 8750 包／秒"><img src="assets/diagrams/rx-collapse-3.svg" width="480" height="360" alt="前段仍抢先服务每个包，0.7 秒花在接收。后级可用 0.3 秒，输出上界回到 2500，和第一步一样。" /></figure>
<p><strong>输入 8750 包／秒</strong>前段仍抢先服务每个包，0.7 秒花在接收。后级可用 0.3 秒，输出上界回到 2500，和第一步一样。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rx-collapse-4" title="4 / 4　输入 12500 包／秒"><img src="assets/diagrams/rx-collapse-4.svg" width="480" height="360" alt="仅接收就占整秒。即便出口畅通，后级也得不到 CPU。图示是模型极限，不是图 6-1 的实测点。" /></figure>
<p><strong>输入 12500 包／秒</strong>仅接收就占整秒。即便出口畅通，后级也得不到 CPU。图示是模型极限，不是图 6-1 的实测点。</p>
</div>
</div>
</form>

取 $a=80$ 微秒、$b=120$ 微秒。每秒 8750 个到达需要 $8750\times80=700000$ 微秒，剩余 300000 微秒最多完成 $300000/120=2500$ 包。于是稳态每秒约有 6250 包不能完成（取上界可达且积压不再增长）。其中每包的 80 微秒已经花了，总共白费 **0.5 秒**。反过来，若入口能以近乎零主机成本拒掉 3750 包，接纳的 5000 包正好用满一秒。这正是把丢弃点前移的价值。

**曲线哪里藏着调度策略？** 容量之前斜率是 1；越过容量、接收尚未占满时，上界斜率为 $-a/b=-2/3$。多来 3750，最多能完成的就少 2500。到 $1/a$ 以后，已经不能再假设所有到达都付完前段成本；式子里的截断表示前段本身就足以耗尽 CPU，积压或丢弃会发生得更早。

当 $\lambda$ 从容量继续上升，右边第二项反而下降；到 $\lambda\ge1/a$ 时，后级完全没有时间。**不是硬件容量会随负载自然下降，而是调度让越来越多资源花在最后会丢掉的工作上。**

真实系统还包含中断批处理、多个队列、变动的每包成本等，所以不能拿这条直线精确拟合论文散点。课堂的 5000 包／秒→200 微秒换算，也只有在主机每包处理成为瓶颈时才成立。见[72:00 的瓶颈估算](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t4320)、[75:00 的反常下降](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t4500)、[78:00 的活锁讨论](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t4680)和[精读 §5–6 的原图限制](#/c/mit-6.s081-2020/lec/lec21?v=materials)。编者另算线路上限：10 Mbit/s、最小以太网帧 64 字节（含 FCS），另计前导码及帧起始定界符 8 字节、间隔等效 12 字节，则 $10^7/[8(64+8+12)]\approx14881$ 包／秒。用 4 字节应用数据当作全部线路开销，会把这条上限算错。

## 5. 改成轮询，为什么出口还会饿死？

<form class="rag-reel" id="yield-batch" tabindex="-1" aria-labelledby="yield-batch-title">
<div class="rag-toolbar">
<strong id="yield-batch-title">怎样既不空转，又不让一个接口独占？</strong>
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
<figure class="diagram" id="yield-batch-full" title="全图 · 沿环看控制权"><img src="assets/diagrams/yield-batch.svg" width="480" height="360" alt="编者用三包、每轮至多两包说明调度；这不是实验参数。箭头表示轮询线程的控制流，不是一个包的路径。" /></figure>
<p><strong>沿环看控制权</strong>编者用三包、每轮至多两包说明调度；这不是实验参数。箭头表示轮询线程的控制流，不是一个包的路径。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="yield-batch-1" title="1 / 4　有包才醒"><img src="assets/diagrams/yield-batch-1.svg" width="480" height="360" alt="一个接口触发中断。登记需要服务，必要时唤醒线程，不再让同一设备的中断持续抢占。设线程开始前已有三包。" /></figure>
<p><strong>有包才醒</strong>一个接口触发中断。登记需要服务，必要时唤醒线程，不再让同一设备的中断持续抢占。设线程开始前已有三包。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="yield-batch-2" title="2 / 4　先服务两包"><img src="assets/diagrams/yield-batch-2.svg" width="480" height="360" alt="接收回调可以直接推进协议处理，达到配额就返回。还有一包，所以不能把线程送回睡眠。" /></figure>
<p><strong>先服务两包</strong>接收回调可以直接推进协议处理，达到配额就返回。还有一包，所以不能把线程送回睡眠。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="yield-batch-3" title="3 / 4　轮到其他工作"><img src="assets/diagrams/yield-batch-3.svg" width="480" height="360" alt="线程能调度发送完成和其他接口。等待回收的发送资源可重新投入使用，不用等接收端彻底空闲。" /></figure>
<p><strong>轮到其他工作</strong>线程能调度发送完成和其他接口。等待回收的发送资源可重新投入使用，不用等接收端彻底空闲。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="yield-batch-4" title="4 / 4　清空后重开通知"><img src="assets/diagrams/yield-batch-4.svg" width="480" height="360" alt="再轮转，取走最后一包并处理待办。没有工作时才恢复相应设备中断。真实实现还须处理从检查到休眠之间的新到达。" /></figure>
<p><strong>清空后重开通知</strong>再轮转，取走最后一包并处理待办。没有工作时才恢复相应设备中断。真实实现还须处理从检查到休眠之间的新到达。</p>
</div>
</div>
</form>

一个反例是把“取两包”改为“直到这块 NIC 变空”。如果新包来得比回调处理得快，循环永远到不了发送完成那一步。此时 IP 处理在工作，出口却没有可复用的描述符。把别的工作写在循环的后半段，不等于它一定有机会运行。

| 机制 | 控制什么 | 单独使用仍可能漏掉什么 |
|---|---|---|
| 忙时轮询、闲时中断 | 不让重复接收中断任意抢占协议处理 | 单个回调仍可能无限取包 |
| 每次回调的配额 | 让不同接口及发送完成获得机会 | 网络线程仍可能饿死应用 |
| 下游队列反馈 | 下游积压时暂停上游，让消费者追上 | 与网络无关的用户任务仍需 CPU |
| 网络 CPU 预算 | 为其他用户工作保留执行机会 | 网络丢包仍会影响远端交互 |

“把一个包处理到底”应读成尽可能完成已接受的有用工作，并给必要后级资源，不是要求在任何情况下无限阻塞直到远端应用收包。一个出口比入口慢、一个应用停止读取，都仍需要等待或丢弃策略。

判断优化有没有成功，可以按顺序问：**最终完成量是否保持？谁还会饿死？丢包在投入多少资源之后发生？轻载是否仍能迅速醒来？**

课堂[81:00 由中断转轮询](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t4860)，[84:00 追问多个接口](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t5040)。讲者对精确实现留有疑问；论文 §6.4 说明检查**所有已注册设备是否请求服务**，并非每轮都从所有接口读包。[90:00 最后的追问](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t5400)把终点从出口改成应用。把它与[精读 §6–8 的三次失败：无配额、无反馈、无 CPU 预算](#/c/mit-6.s081-2020/lec/lec21?v=materials)并排看。

## 6. 关掉中断，下一包还能进内存吗？

<form class="rag-reel" id="packet-home" tabindex="-1" aria-labelledby="packet-home-title">
<div class="rag-toolbar">
<strong id="packet-home-title">把“关通知”换成“关接收”，错在哪里？</strong>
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
<figure class="diagram" id="packet-home-full" title="全图 · 上下两行是两个模型"><img src="assets/diagrams/packet-home.svg" width="480" height="360" alt="上方是讲论文时的旧式 NIC 模型；下方是实验 E1000 的接收 DMA。A、B 是两次独立到达，不是一份包先后走两遍。" /></figure>
<p><strong>上下两行是两个模型</strong>上方是讲论文时的旧式 NIC 模型；下方是实验 E1000 的接收 DMA。A、B 是两次独立到达，不是一份包先后走两遍。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="packet-home-1" title="1 / 4　先看空间"><img src="assets/diagrams/packet-home-1.svg" width="480" height="360" alt="旧式接口有内部缓冲。DMA 路径要求驱动预先给设备可用的内存地址；图中两端各示一个包。" /></figure>
<p><strong>先看空间</strong>旧式接口有内部缓冲。DMA 路径要求驱动预先给设备可用的内存地址；图中两端各示一个包。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="packet-home-2" title="2 / 4　上路要主机搬"><img src="assets/diagrams/packet-home-2.svg" width="480" height="360" alt="旧式路径中，软件必须取出 A 并复制到主存。即便之后会丢 A，这段主机工作也已经发生。" /></figure>
<p><strong>上路要主机搬</strong>旧式路径中，软件必须取出 A 并复制到主存。即便之后会丢 A，这段主机工作也已经发生。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="packet-home-3" title="3 / 4　下路由设备搬"><img src="assets/diagrams/packet-home-3.svg" width="480" height="360" alt="设只抑制通知，接收与 DMA 仍开启，且描述符可用。设备把 B 写入主存，不必先等 CPU 响应中断。" /></figure>
<p><strong>下路由设备搬</strong>设只抑制通知，接收与 DMA 仍开启，且描述符可用。设备把 B 写入主存，不必先等 CPU 响应中断。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="packet-home-4" title="4 / 4　搬完仍需交接"><img src="assets/diagrams/packet-home-4.svg" width="480" height="360" alt="软件可轮询完成状态，按设备协议接管缓冲。没有空闲槽时仍会丢包；开关中断不能增加容量。" /></figure>
<p><strong>搬完仍需交接</strong>软件可轮询完成状态，按设备协议接管缓冲。没有空闲槽时仍会丢包；开关中断不能增加容量。</p>
</div>
</div>
</form>

DMA 解决“谁搬字节、搬到哪里”；中断解决“什么时候通知 CPU 有事件”。因此关掉 NIC 的中断不等于关闭 NIC 接收，也不等于停止 DMA。设备可以继续接收，并在自身队列或主存接收环中等待软件处理；可用空间耗尽后才出现相应丢弃。

课堂把 DMA ring 先画成缓冲指针数组，是理解地址交接的起点；实际描述符还包括状态等字段。驱动需要从这些状态知道硬件是否完成，以及何时能重用缓冲。缓冲还被硬件使用时就释放或改写，会破坏这份交接关系。

分开看[57:00 的旧 NIC](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t3420)、[60:00 的 E1000](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t3600)、[66:00 的地址与缓存问题](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t3960)以及[87:00 的停通知追问](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t5220)。讲者对 DMA 地址翻译的回答有明确不确定性；不应把它读成“设备地址一定就是进程虚拟地址”或“所有平台都自动缓存一致”。

网络动手任务统一去[net 实验说明](#/c/mit-6.s081-2020/lab/net?v=zh)与[实验指导](#/c/mit-6.s081-2020/lab/net?v=guide)。还可读[第 24 讲分支选读](#/c/mit-6.s081-2020/lec/lec24?v=materials)：为什么应用的 write 成功并不能替代发包证据。

## 7. 自测：把错误解释改成完整解释

<details><summary>1. 我给远方 DNS 服务器发包，ARP 请求里查询的应当永远是 DNS 服务器的 IP 吗？</summary>

不是。先看路由结果。远端通常经由本地网关，当前以太网帧需要的是网关的 MAC，所以查询本地下一跳；IP 目的地址仍保持为 DNS 服务器。

</details>

<details><summary>2. 输入超过容量时一定丢包，因此图中输出下降也合理，对吗？</summary>

持续过载下丢弃一部分合理，但已能完成的吞吐不应仅因额外输入继续增加就崩塌。理想目标是在容量附近保持平台；下降提示资源被无效前置工作或不公平调度吞掉。

</details>

<details><summary>3. 我删除了 IP 输入队列，直接从接收回调执行 IP，然后一直处理到 NIC 空，是否已经解决活锁？</summary>

没有。NIC 在持续高负载下可能永远不空，发送完成回调与其他接口得不到机会，输出队列继续满。论文无配额轮询正暴露这种问题；必须为每次服务设置边界，并轮转必要阶段。

</details>

<details><summary>4. 网络线程以满速转发，能否证明普通应用也有公平的 CPU 时间？</summary>

不能。网络内部进度与普通进程进度是不同要求。论文还要增加网络 CPU 预算；涉及包消费者时，也可通过消费者队列反馈暂停上游。

</details>

<details><summary>5. 两个包都被丢了，一个在 NIC 满时丢，另一个在执行完 IP 后丢，有区别吗？</summary>

有。后者已消耗主机复制、协议检查、队列等资源。持续过载时，这些浪费会挤掉本能完成的包。尽早丢弃的价值是保护有效处理能力，不是保证永远不丢包。

</details>

<details><summary>6. 图 7-1 的 threshold 25% 表示给用户程序 25% CPU 吗？</summary>

不是，它是网络处理预算。高负载下对应用户程序约 65% 可用 CPU，而非精确 75%；系统开销、发送处理与批次检查粒度等造成差别。见课程资料 §8。

</details>

<details><summary>7. 输入 7500 包／秒，沿用 80 + 120 微秒的模型，增加一千个队列位置能把输出恢复到 5000 吗？</summary>

接收占 0.6 秒，后级最多完成约 3333 包／秒。即使每次都达到上界，仍净增约 4167 包／秒，一千个位置约 240 ms 就用完。恢复 5000 要改变工作分配而非单加队列。对照[75:00 的反例](#/c/mit-6.s081-2020/lec/lec21?v=draft&section=t4500)。

</details>

<details><summary>8. 中断次数下降、CPU 仍满，能判断已经解决活锁吗？</summary>

不能。先数最终出口或应用实际交付，再分开看输入、协议处理、发送完成和应用有没有前进。批处理可能只让每次中断做更多无用功，甚至让发送完成更难被调度。对应[精读 §6.2 无配额实验](#/c/mit-6.s081-2020/lec/lec21?v=materials)。

</details>

## 来源、范围与核对状态

- V21：Robert Morris，*6.S081 Fall 2020 Lecture 21: Networking*，[课程视频](https://www.youtube.com/watch?v=Fcjychg4Tvk)，2020-11-30，93:14。按课堂字幕与画面整理，未逐句核听。
- P21：Mogul 与 Ramakrishnan，[Eliminating Receive Livelock in an Interrupt-driven Kernel](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf)，USENIX 1996。全文与七幅图的阅读、机制和实验边界见课程资料；本页公式明确为编者简化模型。
- O21：[官方 Networking 提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-net.txt)，课程网站标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。只作核对，不另译课堂提纲。它列出的磁盘／UART 对比、NAPI、复杂分支流水线等并未在视频中逐项讲完；论文中相关调度与反馈的完整论述已归课程资料，而 NAPI 不冒充 1996 论文内容。
- 视频及论文未确认允许全文翻译，采用自主译述与分析。固定 xv6 参考快照 `e23d53f27f6e187732a92a2b4705639d1c260f05` 不是录课工作树，也不是 net 实验分支；本讲的抓包与结构核对以原片为准。[2020 网络实验](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html)与 `xv6-labs-2020` 的 `net` 起点 `8c336ca9e340196025a8d80f9ac34fcc0230bdd5` 用于交叉核对；源码依树内 MIT 许可。本页自绘图用编者示例解释机制，未运行实验。
