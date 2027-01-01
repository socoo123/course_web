---
source: MIT 6.S081 Fall 2020 Lecture 21 英文自动字幕与实录画面；课堂所用实验讲义、抓包及论文图表
video: Lecture 21 Networking · 93:14 · Robert Morris
license: MIT 6.S081 Fall 2020 课程团队与原讲者；录像画面按授权仅供个人非商业学习，保留原权利归属。译述与读图说明为中文整理。
status: 据英文自动字幕按原序整理 31 个时段，保留演示、提问与校注。原片时码标识取样秒，不是首次出现时间；未逐句听音。
---

# 第 21 讲 · 网络：从包头到接收活锁

一条 `a message from xv6!` 是怎样穿过网卡、到达对方程序的？Robert Morris 先在纸上拆解实验抓包，再把同一条收包路径画两遍：一遍看每层认识哪些字节，一遍看谁在占用 CPU。最后再问一个看似矛盾的问题：如果接收代码忙得一刻不停，为什么反而可能没有一个包能送出去？

<style>
main > .max-w-prose:has(.rag-ppt) {max-width:54rem}
.reading .rag-ppt {border:0; border-radius:0; background:none; color:rgb(var(--ink-2))}
.rag-ppt .slide-copy {padding:0; font-size:.9em; line-height:1.75}
.rag-pair header {line-height:1.45; color:rgb(var(--ink)); overflow-wrap:anywhere}
.rag-pair header > div {display:flex; align-items:center; flex-wrap:wrap; gap:0 .9rem; min-height:2.5rem; font-size:14px; color:rgb(var(--ink-2))}
.reading .rag-pair .study-figure {margin:0}
.reading .rag-pair .figure-open img {width:100%; height:auto; max-height:none; border:1px solid rgb(var(--line)); border-radius:6px}
.rag-pair .figure-open:focus-visible {outline:2px solid rgb(var(--course)); outline-offset:3px}
.rag-pair .figure-canvas {min-height:min(92dvh, 42rem)}
.rag-pair .figure-canvas [aria-live="polite"] {max-height:min(18dvh, 10rem); overflow-y:auto; overscroll-behavior:contain}
.rag-pair .figure-open > span, .rag-pair header:has(.figure-open) > span {display:none}
.rag-pair header:has(.figure-open) > div::after {content:"点图放大"; margin-left:auto; color:rgb(var(--course))}
.reading .rag-pair > div,
.reading .rag-ppt .slide-copy > :not(.rag-pair) {margin-block:0; padding:.45em 1em; border-inline-start:3px solid rgb(var(--course) / .6); background:rgb(var(--course) / .05)}
.reading .rag-pair > div {padding-top:.75em}
.reading .rag-pair h4 {color:rgb(var(--ink)); font-size:1.04em; text-wrap:pretty}
.reading .rag-pair :is(p,ul):last-child {margin-bottom:0}
.reading .rag-ppt .text-sm {line-height:1.7}
.reading .rag-ppt, .reading .lecture-point {scroll-margin-top:4.5rem}
.reading .lecture-point {display:block; height:0}
.reading .rag-pair .figure-open {display:block; width:100%}
.reading .rag-pair header:has(img[src^="assets/screen.local/"],img[src^="assets/slides.local/"]) .study-figure {display:none}
.reading .rag-pair header:has(img[src^="assets/screen.local/"],img[src^="assets/slides.local/"]) > div::after {content:""}
.reading .rag-pair header > div a {min-height:2.5rem;display:inline-flex;align-items:center}
.reading .rag-pair code {overflow-wrap:anywhere}
.reading .rag-pair > div p {margin-top:.4em}
.reading .rag-pair summary {cursor:pointer;color:rgb(var(--course))}
</style>

## 从同一张局域网走向下一跳

<span class="lecture-point" id="t0000" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=0" title="从 00:00 打开原片（新标签页，原站可能有声音）">00:00</a>–03:00　局域网把主机连接起来

感恩节后恢复上课，Morris 确认声音正常，说明本讲分成三个部分：网络协议与包格式、操作系统中的网络软件结构，以及指定论文揭示的活锁问题。前两部分也为最后的网络实验作准备；实验的核心是编写网卡驱动，而不是从头实现所有网络协议。

板书首先画出连接多台主机的一张网。主机可能是笔记本、服务器，也可能是路由器；连接它们的底层设施可能是共享电缆、以太网交换机，或者 Wi-Fi 无线网络。网络软件尽量在较低层隐藏这些差异，使浏览器与 HTTP 服务器等应用可以通过比较一致的接口通信。

<section class="lecture-slide rag-ppt" id="s0171" aria-labelledby="s0171-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0171-original" title="课堂板书 02:51 · 先让浏览器和服务器在同一张网上相遇"><img src="assets/screen.local/s081-21-s0171.webp" width="1217" height="522" alt="课堂板书 02:51：左上角的 BR 和右上角的 HTTP 标在两台主机旁。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=171" title="从 02:51 打开原片（新标签页，原站可能有声音）" aria-label="从 02:51 打开原片（新标签页，原站可能有声音）"><time>02:51</time></a></div></header>
<div>
<h4 id="s0171-title">先让浏览器和服务器在同一张网上相遇</h4>
<p>左上角的 <code>BR</code> 和右上角的 <code>HTTP</code> 标在两台主机旁。把中间的 <code>ETH</code> 看成提供本地传输的网络：应用并不在这块设备里运行。整张小图都在一个 LAN 的范围内。</p>
</div>
</div>
</div>
</section>

这里先考虑局域网 LAN。它不是整个互联网，而是一组能够在本地网络中相互通信的主机。讲者用广播来说明它的尺度：有些协议需要把消息送给本地所有主机，这在较小范围内可行，但不能把整个互联网都做成一个广播范围。接下来要解决的，就是如何把多个这样的局部网络连起来。

<span class="lecture-point" id="t0180" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=180" title="从 03:00 打开原片（新标签页，原站可能有声音）">03:00</a>–06:00　跨网络通信为什么需要路由

Morris 用几十到几百台主机的例子说明广播范围不断扩大的成本；这些数字是课堂的直观尺度，并非 LAN 的协议硬上限。随后板书把 MIT、Harvard 与 Stanford 的本地网络通过路由器连起来，路由器之间还可以有远距离链路，构成互联网骨干。

MIT 的一台主机要给 Stanford 的主机发包，包不能只在本地广播。发送者需要一种能够命名远端主机的地址，沿途路由器则要根据地址判断下一跳：是朝 Harvard、Stanford，还是其他地方走。**寻址与逐跳转发**共同把局域网扩展成互联网。

<section class="lecture-slide rag-ppt" id="s0344" aria-labelledby="s0344-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0344-original" title="课堂板书 05:44 · 从 H1 到 H2，在哪儿选路？"><img src="assets/screen.local/s081-21-s0344.webp" width="1346" height="998" alt="课堂板书 05:44：从左下的 H1 出发，沿着 LAN 找到圈出的路由器 R。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=344" title="从 05:44 打开原片（新标签页，原站可能有声音）" aria-label="从 05:44 打开原片（新标签页，原站可能有声音）"><time>05:44</time></a></div></header>
<div>
<h4 id="s0344-title">从 H1 到 H2，在哪儿选路？</h4>
<p>从左下的 H1 出发，沿着 LAN 找到圈出的路由器 <code>R</code>。它既接中间的 LAN，又有通向右边另一个 <code>R</code> 的链路；到标着 <code>STAN</code> 的网络应走后者。目的地不在本地时，光把帧广播给左边的邻居是不够的。</p>
</div>
</div>
</div>
</section>

课堂把两类职责分开：以太网协议处理本地链路上的通信；IP 协议叠在其上，提供跨网络的寻址与路由。接下来不是先讨论复杂的路由算法，而是观察实际传输的字节：包里究竟有哪些字段，主机与路由器的软件如何读这些字段，并据此决定下一步操作。

<span class="lecture-point" id="t0360" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=360" title="从 06:00 打开原片（新标签页，原站可能有声音）">06:00</a>–09:00　以太网帧与软件看见的头部

同一 LAN 上的主机发送一串字节，以太网把这个传输单位称作帧。帧头提供足够的信息，让接收端辨认“发给谁、来自谁、里面是什么协议”。课堂以无 VLAN 标签的帧为例，关注的三个字段依次是目的以太网地址、源以太网地址与类型：两项地址各 48 位，类型 16 位，后面才是负载。

48 位地址标识网络接口。类型字段不解释应用数据，而是告诉接收软件应该把后续字节交给哪个上层协议。例如，收到帧后到底调用 ARP 处理代码，还是 IP 处理代码，不能靠猜负载的内容来决定。

讲者还用“开始／结束标志”概括底层硬件如何辨认帧边界。这些线路上的信号细节通常不交给驱动作为普通包字节处理。驱动看到的主要是帧头与负载。

随后他展示实验提供的 `kernel/net.h`：里面用 C 结构体描述各类包头。软件不只是把它当说明文档，还据此拆解收到的字节、填写待发送的字段。因此结构布局必须与线上格式对应。

<section class="lecture-slide rag-ppt" id="s0524" aria-labelledby="s0524-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0524-original" title="包头讲义 08:44 · 帧头在图的右端，结构体从上往下读"><img src="assets/screen.local/s081-21-s0524.webp" width="1275" height="673" alt="包头讲义 08:44：H1 把帧送往右边的 H2，先到的是 D，接着是 S、T，最后才是 PAYLOAD。" /></figure>
<div><span>包头讲义</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=524" title="从 08:44 打开原片（新标签页，原站可能有声音）" aria-label="从 08:44 打开原片（新标签页，原站可能有声音）"><time>08:44</time></a></div></header>
<div>
<h4 id="s0524-title">帧头在图的右端，结构体从上往下读</h4>
<p>H1 把帧送往右边的 H2，先到的是 <code>D</code>，接着是 <code>S</code>、<code>T</code>，最后才是 <code>PAYLOAD</code>。对照上方 <code>struct eth</code>，两个数组各占 6 字节，<code>uint16 type</code> 再占 2 字节，合计 14 字节。两端的斜线块不在这个结构里。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t0540" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=540" title="从 09:00 打开原片（新标签页，原站可能有声音）">09:00</a>–12:00　EOP 不是线路边界信号

**学生问：** 这里硬件使用的包起止标记，是否就是实验中的 EOP（end of packet）？

**Morris 澄清：** 不是。实验的 EOP 是驱动与 NIC 之间传递信息的一种机制；刚才讲的是线路编码如何表达包边界，是另一层问题。他用一种历史编码思路举例：如果一组信号能表达四种符号，可以让其中两种表示数据位 0、1，另两种表示边界。这个例子用于说明“边界不必是普通数据字节”，并明确表示自己不知道现代以太网具体采用的全部细节。

**实验对照。** 2020 年 `net` 分支的 `kernel/e1000_dev.h` 把发送端的 `E1000_TXD_CMD_EOP` 列在描述符命令里，把接收端的 `E1000_RXD_STAT_EOP` 列在描述符状态里。前者由驱动告诉网卡“这个包到此为止”，后者由网卡告诉驱动“这个包到此收完”。它们都不是 `struct eth` 里的字段。

话题回到地址。采用 48 位是为了给大量网卡分配不同的标识。课堂介绍传统的厂家分配方式：前 24 位对应厂家，后 24 位由厂家给不同网卡分配。因此同一厂家的一批网卡可能高位相同、低位不同，甚至连续。

这里要区分两个问题：地址能够区别不同接口，并不意味着它能告诉路由器接口位于世界上的哪里。以太网地址在本地网络中很好用，但其厂家编号不是网络地理位置或路由前缀。

## 在十六进制里读一次 ARP 问答

<span class="lecture-point" id="t0720" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=720" title="从 12:00 打开原片（新标签页，原站可能有声音）">12:00</a>–15:00　用 tcpdump 对照以太网头

如果目标与自己处于同一个 LAN，以太网地址可以让目标接口识别发给它的帧；如果目标在远方，单靠这个地址就缺少路由线索。这为后面的 IP 地址作铺垫。

<section class="lecture-slide rag-ppt" id="s0759" aria-labelledby="s0759-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0759-original" title="课堂板书 12:39 · 目的地址只帮你找到这一跳"><img src="assets/screen.local/s081-21-s0759.webp" width="1278" height="224" alt="课堂板书 12:39：红笔加重的是 D，不是旁边带斜线的边界。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=759" title="从 12:39 打开原片（新标签页，原站可能有声音）" aria-label="从 12:39 打开原片（新标签页，原站可能有声音）"><time>12:39</time></a></div></header>
<div>
<h4 id="s0759-title">目的地址只帮你找到这一跳</h4>
<p>红笔加重的是 <code>D</code>，不是旁边带斜线的边界。H2 能把这个字段和自己的接口地址比较，但无法由厂家编号判断一台异地主机接在哪个网络上。下面的抓包把最先到达的字段印在最左边，方向与手绘图相反。</p>
</div>
</div>
</div>
</section>

Morris 换上一张印有网络实验 `tcpdump` 输出的纸。第一部分为捕获时间，其后是工具解析出的可读说明；下面还有原始十六进制字节。Morris 按帧头顺序拆解：最前面的六个字节全是 `ff`，表示以太网广播；再往后的六个字节是发送接口地址；再后面两个字节是 `0806`，说明负载属于 ARP。

<section class="lecture-slide rag-ppt" id="s0888" aria-labelledby="s0888-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0888-original" title="抓包读数 14:48 · 在第一行数出 6、6、2 个字节"><img src="assets/screen.local/s081-21-s0888.webp" width="1008" height="537" alt="抓包读数 14:48：从 0x0000: 后开始，不要把偏移量算进去。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=888" title="从 14:48 打开原片（新标签页，原站可能有声音）" aria-label="从 14:48 打开原片（新标签页，原站可能有声音）"><time>14:48</time></a></div></header>
<div>
<h4 id="s0888-title">在第一行数出 6、6、2 个字节</h4>
<p>从 <code>0x0000:</code> 后开始，不要把偏移量算进去。前三组 <code>ffff</code> 是广播目的地址，<code>5255 0a00 0202</code> 是发问一方的 MAC；接着的 <code>0806</code> 和上方画线的 <code>ETHTYPE_ARP</code> 相符。最后那组 <code>0001</code> 已经属于 ARP。</p>
</div>
</div>
</div>
</section>

这份流量取自 QEMU 模拟的以太网，通信双方是宿主侧和运行在 QEMU 里的 xv6，没有经过真实网卡。虚拟环境会配置自己的地址，不能简单根据发送地址的高位推断硬件厂家。**注意方向：** 这一个广播请求是宿主侧发给本地网络的，不是 xv6 发出的；xv6 是接下来回答它的一方。余下的字节需要按 ARP 格式解释。

讲者鼓励学生在自己的电脑上尝试 `tcpdump`，因为实验调试也会用到这种方法：先识别工具已经解释出的信息，再回到十六进制字节核对字段位置，而不是把一整行输出当作不可理解的字符串。

<span class="lecture-point" id="t0900" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=900" title="从 15:00 打开原片（新标签页，原站可能有声音）">15:00</a>–18:00　ARP：把本地 IP 地址对应到以太网地址

IP 地址与以太网地址承担不同职责。本讲使用 IPv4 的 32 位地址；讲者把其高位直观地解释为网络编号、低位解释为网络内部的主机编号，并提醒实际组织更复杂。路由器可根据网络部分选择下一跳，而以太网地址本身没有这种结构。

但包最终要在某一段本地以太网上交付。已知目标 IPv4 地址，如何知道该填哪个 48 位以太网地址？ARP（地址解析协议）通过请求与应答动态建立这个对应关系：发送者在 LAN 中广播询问谁拥有某个 IP 地址；拥有该地址且在线的主机返回自己的以太网地址。

<section class="lecture-slide rag-ppt" id="s0988" aria-labelledby="s0988-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s0988-original" title="包头讲义 16:28 · ARP 要把哪两种地址配成一对？"><img src="assets/screen.local/s081-21-s0988.webp" width="897" height="623" alt="包头讲义 16:28：先读 hrd/pro 和 hln/pln：前两项说是哪种地址，后两项说各占多少字节。" /></figure>
<div><span>包头讲义</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=988" title="从 16:28 打开原片（新标签页，原站可能有声音）" aria-label="从 16:28 打开原片（新标签页，原站可能有声音）"><time>16:28</time></a></div></header>
<div>
<h4 id="s0988-title">ARP 要把哪两种地址配成一对？</h4>
<p>先读 <code>hrd/pro</code> 和 <code>hln/pln</code>：前两项说是哪种地址，后两项说各占多少字节。下面 <code>sha/sip</code> 保存发送者的硬件地址和 IP，<code>tha/tip</code> 保存目标的那一对。这里硬件地址占 6 字节，IPv4 地址占 4 字节。</p>
</div>
</div>
</div>
</section>

ARP 包本身装在以太网帧里面。因此线上先出现目的地址、源地址、类型三个以太网头字段，随后才是 ARP 头。接收端看到类型 `0x0806`，便知道下一段字节应该交给 ARP 代码。

<section class="lecture-slide rag-ppt" id="s1073" aria-labelledby="s1073-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1073-original" title="包头讲义 17:53 · 一次分派看类型，下一次看操作码"><img src="assets/screen.local/s081-21-s1073.webp" width="1033" height="348" alt="包头讲义 17:53：下图右边括起的 ETH 里，圈出的 T 决定接下来按 ARP 还是 IP 解释。" /></figure>
<div><span>包头讲义</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1073" title="从 17:53 打开原片（新标签页，原站可能有声音）" aria-label="从 17:53 打开原片（新标签页，原站可能有声音）"><time>17:53</time></a></div></header>
<div>
<h4 id="s1073-title">一次分派看类型，下一次看操作码</h4>
<p>下图右边括起的 <code>ETH</code> 里，圈出的 <code>T</code> 决定接下来按 ARP 还是 IP 解释。若是 ARP，再看上面枚举里的 <code>REQUEST = 1</code> 和 <code>REPLY = 2</code>。以太网类型相同的两帧，仍然可以一问一答。</p>
</div>
</div>
</div>
</section>

ARP 头也携带地址类型、长度、操作类型以及发送者和目标的地址。它既要表达“这是一个解析请求还是应答”，也要说明正在建立哪一对 IP／以太网地址的关系；主机可据此维护动态映射表。

<span class="lecture-point" id="t1080" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1080" title="从 18:00 打开原片（新标签页，原站可能有声音）">18:00</a>–21:00　ARP 请求、应答与十六进制字段

课堂继续展示实验中的 ARP 交换。QEMU 模拟出一个以太网环境，xv6 与宿主侧网络通过它通信。示例中宿主侧知道 xv6 的 IP 地址，希望取得其以太网地址，于是发送请求；xv6 收到后发现目标 IP 正是自己，返回应答。这部分应答代码由实验提供。

<section class="lecture-slide rag-ppt" id="s1161" aria-labelledby="s1161-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1161-original" title="抓包读数 19:21 · 谁在问，谁在答？"><img src="assets/screen.local/s081-21-s1161.webp" width="1027" height="343" alt="抓包读数 19:21：上半的 who-has 10.0.2.15 tell 10.0.2.2 是宿主侧发问：谁有 .15，请告诉 .2。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1161" title="从 19:21 打开原片（新标签页，原站可能有声音）" aria-label="从 19:21 打开原片（新标签页，原站可能有声音）"><time>19:21</time></a></div></header>
<div>
<h4 id="s1161-title">谁在问，谁在答？</h4>
<p>上半的 <code>who-has 10.0.2.15 tell 10.0.2.2</code> 是宿主侧发问：谁有 <code>.15</code>，请告诉 <code>.2</code>。下半的 <code>is-at</code> 才给出 xv6 的 <code>52:54:00:12:34:56</code>。两处 <code>length 28</code> 都只数 ARP 内容，不含外面的 14 字节。</p>
</div>
</div>
</div>
</section>

`tcpdump` 已经把请求概括成“谁拥有这个 IP，请告诉发送者”，把应答概括成“这个 IP 位于这个以太网地址”。Morris 再把这些说明对应到原始字节：前 14 字节仍然是以太网头，类型仍为 `0806`；ARP 头末端的 `tip` 是要查询的目标 IP，前面还有目标硬件地址、发送者 IP 与发送者硬件地址。

他一边指字段一边修正“发送者／目标”的口头指认。请求不知道目标硬件地址，所以相关字段并不能提供有效的目标 MAC；应答才补上这个信息。读输出的关键不是记住画面上的一串数，而是把每个字段放回它在请求或应答中承担的角色。具体地址与字节的核对见下一窗口的原片画面。

<span class="lecture-point" id="t1260" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1260" title="从 21:00 打开原片（新标签页，原站可能有声音）">21:00</a>–24:00　ARP 地址校对与两个学生问题

Morris 从目标 IP 开始倒着拆字段。**编者校订：** 画面中的目标地址字节是 `0a 00 02 0f`，对应十进制 `10.0.2.15`；ASR 把口述数字和“hex”混在一起，不能照字面写成 `10 00 02 15` 的十六进制字节。发送者 IP 是 `10.0.2.2`。

<section class="lecture-slide rag-ppt" id="s1309" aria-labelledby="s1309-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1309-original" title="抓包读数 21:49 · 从请求末尾倒数，别把全零和全一读反"><img src="assets/screen.local/s081-21-s1309.webp" width="1044" height="733" alt="抓包读数 21:49：请求最后的 0a00 020f 是 tip。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1309" title="从 21:49 打开原片（新标签页，原站可能有声音）" aria-label="从 21:49 打开原片（新标签页，原站可能有声音）"><time>21:49</time></a></div></header>
<div>
<h4 id="s1309-title">从请求末尾倒数，别把全零和全一读反</h4>
<p>请求最后的 <code>0a00 020f</code> 是 <code>tip</code>。往前的六个零字节是未知的 <code>tha</code>，再往前是 <code>sip</code> 和 <code>sha</code>。最开头的六个 <code>ff</code> 属于外层帧头：正因为不知道目标硬件地址，才要向整个 LAN 发问。</p><p>下方应答的 ARP 内容已经写明双方地址，但这次抓到的外层目的 MAC 仍是广播地址。稍后讲者在 IP 包里也会注意到这一点。</p>
</div>
</div>
</div>
</section>

**学生问：** 已有以太网地址就能回复，ARP 为什么还要带发送者 IP？讲者先表示自己不能确定所有字段的历史理由，随后提出一种解释：ARP 被设计为可适配不止以太网，因而倾向于自包含，甚至重复携带外层以太网头已有的硬件地址。这里的回答是探索性的，并未严格逐项证明发送者 IP 字段为何必要。

**编者对照。** 就实验代码而言，`net_rx_arp` 从请求中同时取出 `sha` 和 `sip`，交给 `net_tx_arp`。这两项会成为应答的 `tha` 和 `tip`。这说明这份实现怎样用发送者 IP，并不能替协议设计者回答当年的全部取舍。

**另一位学生问：** 右边的一列字符是什么？那是同一批字节的 ASCII 解释，不可打印的字节用点表示。当前多是二进制字段，所以不太直观；稍后包里有真正的文本负载时，这一列就有用了。

<section class="lecture-slide rag-ppt" id="s1421" aria-labelledby="s1421-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1421-original" title="抓包读数 23:41 · 右框不是另附的一份数据"><img src="assets/screen.local/s081-21-s1421.webp" width="1056" height="175" alt="抓包读数 23:41：第一行十六进制里的 52 55 在右栏恰好能显示成 RU。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1421" title="从 23:41 打开原片（新标签页，原站可能有声音）" aria-label="从 23:41 打开原片（新标签页，原站可能有声音）"><time>23:41</time></a></div></header>
<div>
<h4 id="s1421-title">右框不是另附的一份数据</h4>
<p>第一行十六进制里的 <code>52 55</code> 在右栏恰好能显示成 <code>RU</code>。开头的 <code>ff</code> 却只能显示成点。每个位置都和左边的一个字节对应，所以看到两个字母，并不说明这是发给用户的文本。</p>
</div>
</div>
</div>
</section>

## 逐层拆包：从目的主机找到应用

<span class="lecture-point" id="t1440" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1440" title="从 24:00 打开原片（新标签页，原站可能有声音）">24:00</a>–27:00　嵌套包头对应逐层处理

Morris 特别停下来强调协议嵌套。刚才看到的是以太网头后接 ARP；更一般的包可能是以太网包含 IP，IP 包含 UDP，UDP 又包含 DNS 消息。上一层眼中的完整包，在下一层只是负载。

发送时，DNS 软件先构造消息，再让 UDP 添加 UDP 头；UDP 需要 IP 的传送服务，于是 IP 再添加 IP 头；最后加上以太网头交给本地链路。于是一个应用消息外面逐步包上了不同层负责的元数据。

接收时方向相反。软件知道包来自以太网接口，先检查以太网头，根据类型找到下一层，去掉当前头，再由下一层检查并解释新的头部。IP 的协议字段也起到类似的分派作用。各层可以检验格式，不合要求便丢弃；检验通过才继续往上交。

<section class="lecture-slide rag-ppt" id="s1586" aria-labelledby="s1586-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1586-original" title="课堂板书 26:26 · 发送从 DNS 开始，接收从 ETH 开始"><img src="assets/screen.local/s081-21-s1586.webp" width="1275" height="356" alt="课堂板书 26:26：把右端当作包头所在的一端。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1586" title="从 26:26 打开原片（新标签页，原站可能有声音）" aria-label="从 26:26 打开原片（新标签页，原站可能有声音）"><time>26:26</time></a></div></header>
<div>
<h4 id="s1586-title">发送从 DNS 开始，接收从 ETH 开始</h4>
<p>把右端当作包头所在的一端。发送时从左边的 DNS 消息起步，依次在它前面添上 UDP、IP、ETH。接收时反过来：先按 <code>T</code> 找到 IP，再按 <code>P</code> 找到 UDP。这里 DNS 是嵌套关系的例子，稍后抓到的 UDP 负载是另一段文本。</p>
</div>
</div>
</div>
</section>

这个“发送向前加头、接收从前拆头”的过程，也预示了内核软件的结构。以太网只解决本地交付；即使本地可以用 ARP 找到目标，IP 仍是承担更一般互联网寻址的层。

<span class="lecture-point" id="t1620" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1620" title="从 27:00 打开原片（新标签页，原站可能有声音）">27:00</a>–30:00　IP 的地址具有跨跳意义

实验 `net.h` 也定义 IP 头。以太网类型为 `0x0800` 时，后面按 IPv4 包解释。不同于只在一段 LAN 上使用的以太网头，IP 头表达从原始发送主机到最终目标主机的通信。包离开当前以太网后，外层链路头可以被去掉并换成下一段链路需要的头；源、目的 IP 则具有贯穿端到端路径的意义。

<section class="lecture-slide rag-ppt" id="s1681" aria-labelledby="s1681-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1681-original" title="包头讲义 28:01 · 换一跳就得重新考虑最外面的三格"><img src="assets/screen.local/s081-21-s1681.webp" width="1108" height="758" alt="包头讲义 28:01：下方从右往左是目的 MAC、源 MAC、T = 0800、IP 头和负载。" /></figure>
<div><span>包头讲义</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1681" title="从 28:01 打开原片（新标签页，原站可能有声音）" aria-label="从 28:01 打开原片（新标签页，原站可能有声音）"><time>28:01</time></a></div></header>
<div>
<h4 id="s1681-title">换一跳就得重新考虑最外面的三格</h4>
<p>下方从右往左是目的 MAC、源 MAC、<code>T = 0800</code>、IP 头和负载。路由器接收后要为下一段链路重新封装。上面 <code>ip_src</code> 和 <code>ip_dst</code> 写的却是这次 IP 通信的两个端点，不是刚经过的两个网卡。</p>
</div>
</div>
</div>
</section>

课堂主要关注源 IP、目的 IP 和协议号。路由器根据目的 IP 的网络部分选择转发方向，目的主机根据协议号决定交给 UDP 还是 TCP 等处理代码。讲者以历史上 MIT 的 `18.*` 地址作直观例子：世界各地的路由表可以把这个前缀映射到朝 MIT 更近的一跳；同时提醒近几年情况已有变化。

<section class="lecture-slide rag-ppt" id="s1766" aria-labelledby="s1766-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1766-original" title="包头讲义 29:26 · 18 和 17 回答两个不同的问题"><img src="assets/screen.local/s081-21-s1766.webp" width="876" height="493" alt="包头讲义 29:26：手写的 18 接在地址旁，是讲者举的 MIT 旧地址前缀。" /></figure>
<div><span>包头讲义</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1766" title="从 29:26 打开原片（新标签页，原站可能有声音）" aria-label="从 29:26 打开原片（新标签页，原站可能有声音）"><time>29:26</time></a></div></header>
<div>
<h4 id="s1766-title">18 和 17 回答两个不同的问题</h4>
<p>手写的 <code>18</code> 接在地址旁，是讲者举的 MIT 旧地址前缀。下面印着的 <code>IPPROTO_UDP 17</code> 对应另一行 <code>ip_p</code>。路由器靠目的地址选下一跳，接收主机靠协议号选下一层代码。</p>
</div>
</div>
</div>
</section>

随后他切回抓包，准备按以太网头、IP 头的顺序解析。这里的“IP 头基本保持相同”是课堂的概括，并不表示每一个字段逐跳不变；例如 TTL 与相关校验和需要随转发更新。

<span class="lecture-point" id="t1800" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1800" title="从 30:00 打开原片（新标签页，原站可能有声音）">30:00</a>–33:00　现场发现广播地址异常，解析 IPv4 与 UDP 协议号

看抓包时 Morris 发现一个值得保留的异常：示例本是两个特定主机之间的通信，但以太网目的地址却全为 `ff`。真实网络中通常不该这样发送单播业务。他没有给出确定原因，只说可能与自己的实验解法或 QEMU 有关，随后继续分析其余字段。

<section class="lecture-slide rag-ppt" id="s1857" aria-labelledby="s1857-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1857-original" title="抓包读数 30:57 · 一对明确的 IP，外面为什么却是广播？"><img src="assets/screen.local/s081-21-s1857.webp" width="1023" height="215" alt="抓包读数 30:57：摘要写的是从 10.0.2.15 到 10.0.2.2。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1857" title="从 30:57 打开原片（新标签页，原站可能有声音）" aria-label="从 30:57 打开原片（新标签页，原站可能有声音）"><time>30:57</time></a></div></header>
<div>
<h4 id="s1857-title">一对明确的 IP，外面为什么却是广播？</h4>
<p>摘要写的是从 <code>10.0.2.15</code> 到 <code>10.0.2.2</code>。下面第一行却仍以 <code>ffff ffff ffff</code> 起头，后面才是 xv6 的源 MAC <code>5254 0012 3456</code>。再往右看 <code>0800</code>：这次封装的是 IPv4，不是刚才用广播寻址的 ARP 请求。</p>
</div>
</div>
</div>
</section>

**编者查证｜只针对 2020 年实验起点。** `net` 分支 `8c336ca` 的 `kernel/net.c` 中，`net_tx_eth` 明确把 `broadcast_mac` 复制到 `dhost`。旁边的注释解释，教学栈只实现了部分 ARP，发包时没有用 ARP 学到的对端地址。这个版本能解释画面里的广播 MAC，包括前面的 ARP 应答；它不是录课工作树的鉴定结果，也不能据此把广播归因于 QEMU。

以太网类型 `0800` 后是此处长度为 20 字节的 IP 头。源地址为 xv6 的 `10.0.2.15`，目的地址是模拟网络宿主侧的 `10.0.2.2`。这两个地址定位的是通信两端，不要拿前面的广播 MAC 把它们也解释成 IP 广播。

讲者从 IP 头末端向前查找重要字段，指出 16 位头部校验和，途中修正一次字段边界。校验用于发现头部损坏；若检查失败，软件应丢弃该包。紧邻的协议号是十六进制 `11`，即十进制 17，对应 UDP。

<section class="lecture-slide rag-ppt" id="s1965" aria-labelledby="s1965-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s1965-original" title="抓包读数 32:45 · 把 6411 拆开，校验和才对得上"><img src="assets/screen.local/s081-21-s1965.webp" width="1052" height="690" alt="抓包读数 32:45：抓包每四个十六进制字符分一组，并不按字段断开。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1965" title="从 32:45 打开原片（新标签页，原站可能有声音）" aria-label="从 32:45 打开原片（新标签页，原站可能有声音）"><time>32:45</time></a></div></header>
<div>
<h4 id="s1965-title">把 6411 拆开，校验和才对得上</h4>
<p>抓包每四个十六进制字符分一组，并不按字段断开。<code>64</code> 是 TTL，<code>11</code> 才是圈出的 <code>ip_p</code>，换成十进制就是上面的 17。紧接的 <code>3eae</code> 是两个字节的 IP 头校验和。</p><p>再往后是 <code>0a00 020f</code> 和跨行的 <code>0a00 0202</code>。IP 头开头的 <code>45</code> 给出版本 4、头长 5 个四字节字；从这里数 20 字节，下一组 <code>07d0</code> 已是 UDP 源端口。</p>
</div>
</div>
</div>
</section>

因此接收端得到明确的下一步：去掉 IP 头之后，由 UDP 软件解释后续字节。课堂暂不逐项展开所有 IP 字段，只指出其中还包括长度等信息。

<span class="lecture-point" id="t1980" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=1980" title="从 33:00 打开原片（新标签页，原站可能有声音）">33:00</a>–36:00　从目标主机继续找到目标应用

到达正确主机还不够。一台主机同时运行许多使用网络的应用，IP 地址不能独自说明包应该交给哪一个。UDP 和 TCP 用端口号参与这个分派。

Morris 先比较二者：TCP 除了定位通信端点，还维护序列号、发现丢失并重传，向应用提供按序且无缺口的数据；UDP 简单得多，提供尽力而为的数据报交付，不负责实现 TCP 那套可靠传送机制。本讲与实验重点是 UDP。

UDP 头中的源端口和目的端口各为 16 位。应用通过 Unix 的 socket API 表达自己希望接收发往某个端口的数据，内核建立相应状态并提供文件描述符。收到匹配的数据时，应用便能从自己的 socket 读取。

有些服务使用约定俗成的端口，例如 DNS 常用 53。请求 DNS 服务时，目的端口可以预先知道；而发起请求的客户端也需要一个本地端口，以便之后把回复交给正确的应用。这引出下一段源、目的端口的配对关系。

<section class="lecture-slide rag-ppt" id="s2146" aria-labelledby="s2146-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2146-original" title="包头讲义 35:46 · 53 是服务端口，不是文件描述符"><img src="assets/screen.local/s081-21-s2146.webp" width="1060" height="480" alt="包头讲义 35:46：先看纸上 sport、dport 两行，再看手写的 53 – DNS。" /></figure>
<div><span>包头讲义</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2146" title="从 35:46 打开原片（新标签页，原站可能有声音）" aria-label="从 35:46 打开原片（新标签页，原站可能有声音）"><time>35:46</time></a></div></header>
<div>
<h4 id="s2146-title">53 是服务端口，不是文件描述符</h4>
<p>先看纸上 <code>sport</code>、<code>dport</code> 两行，再看手写的 <code>53 – DNS</code>。客户端在这个例子里把 53 写进目的端口；接收方用端口等信息找到 socket。进程经 <code>SOCKETS API</code> 拿到的 fd 并不写进数据报。</p>
</div>
</div>
</div>
</section>

<span class="lecture-point" id="t2160" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2160" title="从 36:00 打开原片（新标签页，原站可能有声音）">36:00</a>–39:00　UDP 抓包：长度、校验和与可读负载

客户端给 DNS 服务器发请求时，目的端口是 53，源端口则取自本机为客户端分配的端口。服务器回复时把请求的源端口作为回复的目的端口，客户端内核据此找到等待回复的 socket。端口不是主机地址，而是主机内进一步分派通信的线索。

课堂继续沿着 14 字节以太网头、20 字节 IP 头向后走。协议号仍是 `0x11`，其后八字节是 UDP 头。讲者指出这两个端口只是实验选择的值，没有特别的标准服务含义；他把长度 `1b` 估作二十几。**按图换算：**`0x001b` 是 27 字节，包含八字节 UDP 头及 19 字节负载。示例 xv6 发出的 UDP 校验和字段为零，讲者说明提供的软件未填写它。这里说的是 IPv4 里的 UDP 校验和，不是刚看到的 IPv4 头校验和。

<section class="lecture-slide rag-ppt" id="s2300" aria-labelledby="s2300-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2300-original" title="抓包读数 38:20 · 从 07d0 数到 0000，正好八字节"><img src="assets/screen.local/s081-21-s2300.webp" width="1022" height="485" alt="抓包读数 38:20：在 0x0020 这行跳过结尾仍属 IP 地址的 0202。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2300" title="从 38:20 打开原片（新标签页，原站可能有声音）" aria-label="从 38:20 打开原片（新标签页，原站可能有声音）"><time>38:20</time></a></div></header>
<div>
<h4 id="s2300-title">从 07d0 数到 0000，正好八字节</h4>
<p>在 <code>0x0020</code> 这行跳过结尾仍属 IP 地址的 <code>0202</code>。接下来的 <code>07d0 6403 001b 0000</code> 依次对应源端口 2000、目的端口 25603、UDP 长度 27 和未提供的校验和。负载从 <code>61</code> 开始，所以摘要说的 <code>length 19</code> 没有矛盾。</p>
</div>
</div>
</div>
</section>

这次负载是真正的 ASCII 文本，所以右侧字符列有了直观意义。一条消息被放在 UDP 内，再放在 IP 内，再放进以太网帧。窗口末学生开始询问：不知道远端 MAC 时，是不是先交给路由器？

<span class="lecture-point" id="t2340" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2340" title="从 39:00 打开原片（新标签页，原站可能有声音）">39:00</a>–42:00　本地交付、远端下一跳与包长限制

**关于远端 MAC 的回答：** 主机先根据目的 IP 判断是否在本地网络。若在本地，用 ARP 获得该目标的以太网地址并直接发送；若目标位于远端，就把包交给本地路由器。在以太网上，需要解析的是这个下一跳接口的 MAC，IP 目的地址仍填远端主机。路由器检查目的 IP，选下一个路由器，沿途一跳一跳接近目的地。发送者不需要解析远方主机在远方 LAN 上的 MAC。

**聊天区问：** 包的长度有没有上限？有，而且不同层有不同限制。Morris 以传统以太网的 1500 字节和一些现代网络支持的约 9000 至 10000 字节大帧为例。编者说明：1500 通常指以太网负载／IP MTU，而非把全部链路头尾都算进去的帧总长度；大帧也不是所有链路都默认支持。

为什么不把一个包做得无限大？讲者给出两个考虑。第一，线路可能受到噪声影响，有限长度的校验码对不同长度消息的检错能力存在设计约束；第二，所有可能接收该包的主机与路由器都要准备足够缓冲区。极大且变化范围悬殊的包会使缓冲管理更困难、更昂贵。这里是设计动机的概述，并非一个适用于所有编码的统一误码概率公式。

## 从协议分层图换到执行与排队图

<span class="lecture-point" id="t2520" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2520" title="从 42:00 打开原片（新标签页，原站可能有声音）">42:00</a>–45:00　从包格式转向内核协议栈

除了链路限制，IPv4 头的 16 位总长度字段本身也给出了接近 64 KiB 的上限，准确说是含 IP 头在内最多 65535 字节。讲者结束包格式部分，说明完成网络实验后会看到类似的 xv6 发包及宿主回复；实验提供的软件还会向 Google 的 DNS 服务器发查询并打印回应，学生实现的是底层网卡交互部分。

<section class="lecture-slide rag-ppt" id="s2565" aria-labelledby="s2565-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2565-original" title="抓包读数 42:45 · 用回包核对端口和应用消息"><img src="assets/screen.local/s081-21-s2565.webp" width="1016" height="411" alt="抓包读数 42:45：对照两行摘要，发出时是 10.0.2.15:2000 → 10.0.2.2:25603，回来时两端互换；下方的十六进制也从 07d0 6403 变为 6403 07d0。" /></figure>
<div><span>抓包读数</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2565" title="从 42:45 打开原片（新标签页，原站可能有声音）" aria-label="从 42:45 打开原片（新标签页，原站可能有声音）"><time>42:45</time></a></div></header>
<div>
<h4 id="s2565-title">用回包核对端口和应用消息</h4>
<p>对照两行摘要，发出时是 <code>10.0.2.15:2000 → 10.0.2.2:25603</code>，回来时两端互换；下方的十六进制也从 <code>07d0 6403</code> 变为 <code>6403 07d0</code>。把右栏跨行的文字接起来，分别是 <code>a message from xv6!</code> 和 <code>this is the host!</code>。这两条不是 DNS 查询与应答。</p>
</div>
</div>
</div>
</section>

**编者对照｜把抓包按时钟重新排一次。** 这几行都在 `15:27:40`。按小数部分排序，先是 xv6 发 UDP（`.861988`），再是宿主侧发 ARP 请求（`.862370`）、xv6 答复（`.862844`），最后宿主侧回 UDP（`.863036`）。课堂先讲 ARP 是为了说明地址解析，并不是说每次 xv6 发 UDP 前都先发了这条 ARP 请求。

实验起点 `user/nettests.c` 把这段文本往返称为 `ping`，实际用的是 UDP，不是 ICMP。第一次调用的源端口是 2000，目的端口由 `NET_TESTS_PORT` 给出，录像里的 25603 只是那次取值。后面的 `dns()` 另用本地端口 10000，向 `8.8.8.8:53` 查询 `pdos.csail.mit.edu.`。

接下来画的是一种典型的内核网络软件组织，Morris 明确提醒实际系统还有很多其他安排。最上面是浏览器、DNS 服务器等应用；应用通过 socket API 创建或配置端点，获得读写用的文件描述符。

内核的 sockets 层维护端点状态，使端口等协议信息能对应到供应用访问的 socket 对象；每个 socket 通常还有收到数据、等待应用来读的队列。课堂把这种关系简化为端口与 fd 的表，目的在于说明协议数据最终怎样进入进程接口，并不是说真实实现只需一张全局“端口→整数 fd”表。

<section class="lecture-slide rag-ppt" id="s2697" aria-labelledby="s2697-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2697-original" title="课堂板书 44:57 · 哪些东西在应用之下？"><img src="assets/screen.local/s081-21-s2697.webp" width="1079" height="486" alt="课堂板书 44:57：上面的 BROWSER 和 DNS 都有线接到横线下的 SOCKETS。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2697" title="从 44:57 打开原片（新标签页，原站可能有声音）" aria-label="从 44:57 打开原片（新标签页，原站可能有声音）"><time>44:57</time></a></div></header>
<div>
<h4 id="s2697-title">哪些东西在应用之下？</h4>
<p>上面的 <code>BROWSER</code> 和 <code>DNS</code> 都有线接到横线下的 <code>SOCKETS</code>。框底画出的两个小队列表示不同端点可以各自等待读取。即便包同时到达，两个程序也不必同时运行。</p>
</div>
</div>
</div>
</section>

实验提供的 sockets 层非常精简。理解它时应先看接口与数据的流向，再看下一层究竟需要保存多少协议状态。**源码对照：** 在实验起点的 `kernel/sysnet.c` 中，`sockrecvudp` 同时匹配远端 IP、本地端口和远端端口。匹配成功，才把包挂到这个 socket 的 `rxq`，再唤醒等待读取的进程。

<span class="lecture-point" id="t2700" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2700" title="从 45:00 打开原片（新标签页，原站可能有声音）">45:00</a>–48:00　UDP、TCP、IP、ARP 与驱动的分工

sockets 之下是 UDP／TCP。UDP 的处理相对简单：从收到的头中取出目的端口，将负载交给相应 socket 的输入队列。TCP 则要为连接保存大量状态，如序列号、尚未确认的数据以及需要重传的内容；这些集中在协议控制块等结构中。实验给了简单 UDP，没有 TCP。

<section class="lecture-slide rag-ppt" id="s2758" aria-labelledby="s2758-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2758-original" title="课堂板书 45:58 · 同一类接口下，传输层可以不同"><img src="assets/screen.local/s081-21-s2758.webp" width="724" height="345" alt="课堂板书 45:58：UDP 和 TCP 分别画在 sockets 下面，彼此并列。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2758" title="从 45:58 打开原片（新标签页，原站可能有声音）" aria-label="从 45:58 打开原片（新标签页，原站可能有声音）"><time>45:58</time></a></div></header>
<div>
<h4 id="s2758-title">同一类接口下，传输层可以不同</h4>
<p><code>UDP</code> 和 <code>TCP</code> 分别画在 sockets 下面，彼此并列。交付一个 UDP 数据报和维护 TCP 字节流需要的状态不同；画了两个框也不代表实验同时实现了两种协议。</p>
</div>
</div>
</div>
</section>

再下面是 IP 与 ARP；ARP 在图中与 IP 相邻，但不是“所有 IP 包都必须再封装成 ARP”。最底下是一个或多个 NIC 驱动，驱动与真正的网卡硬件交互，硬件连接 LAN。以太网相关处理常与驱动结合，并不一定在软件中另有一个独立、统一的层。

包到来时，NIC 接收字节，驱动把数据交给上层。各层检查本层头，去掉它，再交给下一层：例如 IP 检查后交给 UDP，UDP 找到 socket 并排队。应用发送时方向相反，数据向下流动，各层逐个加头，最后交给 NIC 发送。

<section class="lecture-slide rag-ppt" id="s2858" aria-labelledby="s2858-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2858-original" title="课堂板书 47:38 · 沿 NIC 到 socket 走一次收包路线"><img src="assets/screen.local/s081-21-s2858.webp" width="1360" height="1010" alt="课堂板书 47:38：左下角 LAN 连到硬件 NIC，双向箭头跨到主机内的驱动。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2858" title="从 47:38 打开原片（新标签页，原站可能有声音）" aria-label="从 47:38 打开原片（新标签页，原站可能有声音）"><time>47:38</time></a></div></header>
<div>
<h4 id="s2858-title">沿 NIC 到 socket 走一次收包路线</h4>
<p>左下角 LAN 连到硬件 <code>NIC</code>，双向箭头跨到主机内的驱动。若帧内是发给本机的 IPv4/UDP 包，就从驱动往上读 IP、UDP、sockets。旁边的 <code>ARP</code> 接另一类以太网帧，不在每个 UDP 包的必经路线上。</p>
</div>
</div>
</div>
</section>

因此，协议在包内的嵌套，确实在很大程度上影响软件的模块划分。但这张图还没有回答一个对论文至关重要的问题：**这些代码到底由谁、在什么时机运行？**

<span class="lecture-point" id="t2880" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2880" title="从 48:00 打开原片（新标签页，原站可能有声音）">48:00</a>–51:00　mbuf 与接收中断的第一段工作

Morris 补上贯穿协议栈的包缓冲区。各层并不是只传抽象消息，实际操作的是保存字节的 buffer；等待应用处理的队列可以是这些 buffer 组成的链表。实验使用 `mbuf`，并有相应分配机制。它不是协议栈中的新一层，而是各层共用的数据表示与存储工具。

<section class="lecture-slide rag-ppt" id="s2938" aria-labelledby="s2938-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s2938-original" title="课堂板书 48:58 · 为什么把 MBUF 补在栈的旁边？"><img src="assets/screen.local/s081-21-s2938.webp" width="1102" height="481" alt="课堂板书 48:58：新框 MBUF 在 UDP 左侧，不在 UDP 与 IP 之间。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=2938" title="从 48:58 打开原片（新标签页，原站可能有声音）" aria-label="从 48:58 打开原片（新标签页，原站可能有声音）"><time>48:58</time></a></div></header>
<div>
<h4 id="s2938-title">为什么把 MBUF 补在栈的旁边？</h4>
<p>新框 <code>MBUF</code> 在 UDP 左侧，不在 UDP 与 IP 之间。把包交给上一层时，可以移动缓冲区里指向有效数据开头的指针，让下一层直接面对自己的头。图里的端点队列也可以串接这样的缓冲区。</p>
</div>
</div>
</div>
</section>

随后从分层图切换到控制流图。一个网络栈常有多个独立执行实体：各自接收输入、处理、产生输出，通过队列解耦。因此“属于哪个协议层”与“在哪个执行上下文里运行”不是一回事。

传统安排中，NIC 收到包后触发中断。中断处理程序把包从 NIC 取出来，放入软件输入队列，留给后续代码处理，然后返回。它希望只完成必须立即完成的工作，不在中断里做全部协议计算。

<section class="lecture-slide rag-ppt" id="s3037" aria-labelledby="s3037-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3037-original" title="课堂板书 50:37 · 接收中断返回时，包到哪了？"><img src="assets/screen.local/s081-21-s3037.webp" width="787" height="500" alt="课堂板书 50:37：从左向右看 NIC → INTR，再顺着向上的短箭头走到斜放的格子。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3037" title="从 50:37 打开原片（新标签页，原站可能有声音）" aria-label="从 50:37 打开原片（新标签页，原站可能有声音）"><time>50:37</time></a></div></header>
<div>
<h4 id="s3037-title">接收中断返回时，包到哪了？</h4>
<p>从左向右看 <code>NIC → INTR</code>，再顺着向上的短箭头走到斜放的格子。这是软件输入队列，中断例程把包留在这里就可以返回。此时既没有查路由，也没有让用户进程读到数据。</p>
</div>
</div>
</div>
</section>

这样做的历史理由是网卡缓冲少，突发数据可能很快塞满它，而主存空间相对充裕。尽快把包搬到主存，看起来能减少网卡丢包。但如果后续处理一直拿不到 CPU，单纯把包搬进软件队列就未必是好事。

<span class="lecture-point" id="t3060" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3060" title="从 51:00 打开原片（新标签页，原站可能有声音）">51:00</a>–54:00　转发线程、发送完成与应用是不同参与者

软件输入队列后面可以有一个网络／IP 处理线程，也可能是其他形式的执行实体。它取出包后有两种主要去向：若交付本机应用，调用 UDP 等上层函数，最后排进 socket 队列；若本机充当路由器，便查询目的地址，把包排入相应出口的发送队列。

<section class="lecture-slide rag-ppt" id="s3135" aria-labelledby="s3135-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3135-original" title="课堂板书 52:15 · 往上走：本机的应用在等"><img src="assets/screen.local/s081-21-s3135.webp" width="1203" height="950" alt="课堂板书 52:15：斜队列的另一头接上了 IP THREAD。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3135" title="从 52:15 打开原片（新标签页，原站可能有声音）" aria-label="从 52:15 打开原片（新标签页，原站可能有声音）"><time>52:15</time></a></div></header>
<div>
<h4 id="s3135-title">往上走：本机的应用在等</h4>
<p>斜队列的另一头接上了 <code>IP THREAD</code>。往上经 UDP 到第二个小队列，才是等应用来读的位置。中间的 UDP 处理可以是这个线程里的一次函数调用，协议分层不等于每层各起一个线程。</p>
</div>
</div>
</div>
</section>

Morris 指出，普通操作系统完全可以承担路由工作，家用 Wi-Fi 设备或路由盒内部常运行 Linux。论文研究的也正是这种主机式路由器，而不是必须使用特殊路由硬件。

出口还存在发送完成处理。NIC 发完先前的包、可以接收后续任务时，需要软件回收完成资源并推进发送队列。于是控制图中不只有接收中断与 IP 线程，还包括发送侧处理，以及最终读取 socket 的用户应用。

<section class="lecture-slide rag-ppt" id="s3227" aria-labelledby="s3227-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3227-original" title="课堂板书 53:47 · 往右走：转发还要等出口"><img src="assets/screen.local/s081-21-s3227.webp" width="1332" height="668" alt="课堂板书 53:47：在 IP THREAD 下方找左右两支。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3227" title="从 53:47 打开原片（新标签页，原站可能有声音）" aria-label="从 53:47 打开原片（新标签页，原站可能有声音）"><time>53:47</time></a></div></header>
<div>
<h4 id="s3227-title">往右走：转发还要等出口</h4>
<p>在 <code>IP THREAD</code> 下方找左右两支。左边从 <code>RX INTR</code> 经队列上来；右边把要转发的包交给出口队列。<code>TX INTR</code> 处理的是已发送工作的完成通知，只有这一侧也能推进，入口收下的包才真正出得去。</p>
</div>
</div>
</div>
</section>

这些实体的调度方式不同。NIC 事件触发中断，内核线程由某种线程调度机制运行，应用又参与进程调度。论文的单处理器环境下，中断处理与网络线程不能同时执行，而且中断有绝对优先权；多核可能提供更多并行，但不会自动消除所有资源竞争。

<span class="lecture-point" id="t3240" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3240" title="从 54:00 打开原片（新标签页，原站可能有声音）">54:00</a>–57:00　三个队列的用途与双向网卡问题

队列至少有三个用途。第一，吸收暂时突发：NIC 可能短时间比 IP 线程产生得更快，可以先放一会儿。第二，保持发送硬件忙碌：软件预备好多个待发包，让 NIC 发送当前包时还有后续工作。第三，使不同执行实体不必同步运行；网络线程不用知道应用或每个中断具体何时被调度。

<section class="lecture-slide rag-ppt" id="s3290" aria-labelledby="s3290-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3290-original" title="课堂板书 54:50 · 三个圈，三处可能积压的地方"><img src="assets/screen.local/s081-21-s3290.webp" width="1307" height="1045" alt="课堂板书 54:50：左圈等 IP 线程，右圈等出口发送，上圈等应用读取。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3290" title="从 54:50 打开原片（新标签页，原站可能有声音）" aria-label="从 54:50 打开原片（新标签页，原站可能有声音）"><time>54:50</time></a></div></header>
<div>
<h4 id="s3290-title">三个圈，三处可能积压的地方</h4>
<p>左圈等 IP 线程，右圈等出口发送，上圈等应用读取。自左下走到中间后，要么向上交给本机，要么向右转发；不要把三个圈读成每个包必须依次经过的三道关。每个圈的两头都可能以不同速度工作。</p>
</div>
</div>
</div>
</section>

这种解耦很方便，但论文会说明各阶段完全不了解彼此进度也有代价。至少在过载时，前级需要知道后级是否还能消费。

**学生问：** 同一个 NIC 不能同时负责收发吗，为什么图上画两张？当然可以。讲者的笔记本通常就是同一个 Wi-Fi 接口收发。画两个接口是为了表示路由器把一个网络收到的包转发到另一个网络，而不是说接收与发送天生需要两张网卡。

## 网卡和主机怎样交接一批包

<span class="lecture-point" id="t3420" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3420" title="从 57:00 打开原片（新标签页，原站可能有声音）">57:00</a>–60:00　多接口与旧式 NIC 缓冲

接着上一问，Morris 用家庭路由器作例子：一侧连接 cable modem／外部互联网，另一侧是 Wi-Fi 网络，两者是不同接口。服务器也可能用一张接口对外服务，另一张连接独立的内部数据库网络。多接口的关键是连接不同网络，并不是区分收与发。

<section class="lecture-slide rag-ppt" id="s3464" aria-labelledby="s3464-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3464-original" title="课堂板书 57:44 · 两处下划线表示两个网络接口"><img src="assets/screen.local/s081-21-s3464.webp" width="1346" height="672" alt="课堂板书 57:44：板书特意把两边的 NIC 都划了线。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3464" title="从 57:44 打开原片（新标签页，原站可能有声音）" aria-label="从 57:44 打开原片（新标签页，原站可能有声音）"><time>57:44</time></a></div></header>
<div>
<h4 id="s3464-title">两处下划线表示两个网络接口</h4>
<p>板书特意把两边的 <code>NIC</code> 都划了线。路由器要把一个网络收到的包送进另一个网络，因此这一程只画左收右发。返回流量可以反向走，普通主机也可以只用同一接口收和发。</p>
</div>
</div>
</div>
</section>

随后单独讨论包怎样从 NIC 到达主存。讲者对论文中网卡采用的模型是：NIC 从线路接收并解码字节，将包排进自己的内部内存，然后通知主机。驱动查询网卡是否有待收数据，再由 CPU 执行复制循环，把包逐字节或逐字搬到主存的包缓冲区。

因此，网卡有自己的待收队列，主机也可能有另一条软件队列，中间的复制工作消耗 CPU。这个历史方案便于理解论文中接收处理为何昂贵。这里的“先存在卡上、再由 CPU 复制”按讲者对这台机器的解释来读；论文本身也讨论能自动执行 DMA 的网卡，不能把这个模型推广到论文讨论的所有设备。

但从现代处理器的角度看，CPU 反复访问外设总线是相对缓慢的操作；即便设备就在同一台机器内，这个往返也远慢于许多本地计算。因此高性能接口倾向于避免让 CPU 用大量细粒度读写来搬完整包。

<span class="lecture-point" id="t3600" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3600" title="从 60:00 打开原片（新标签页，原站可能有声音）">60:00</a>–63:00　E1000 用 DMA ring 指定包的落点

<section class="lecture-slide rag-ppt" id="s3612" aria-labelledby="s3612-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3612-original" title="课堂板书 60:12 · 旧办法：主机从网卡里把包复制出来"><img src="assets/screen.local/s081-21-s3612.webp" width="1370" height="593" alt="课堂板书 60:12：左侧 NIC 内的一排格子存着刚收到的包，右侧 DRIVER 上方的小方块才代表主机内存里的缓冲区。" /></figure>
<div><span>课堂板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3612" title="从 60:12 打开原片（新标签页，原站可能有声音）" aria-label="从 60:12 打开原片（新标签页，原站可能有声音）"><time>60:12</time></a></div></header>
<div>
<h4 id="s3612-title">旧办法：主机从网卡里把包复制出来</h4>
<p>左侧 <code>NIC</code> 内的一排格子存着刚收到的包，右侧 <code>DRIVER</code> 上方的小方块才代表主机内存里的缓冲区。双向箭头表示驱动与外设交互：CPU 得反复通过总线读出数据，再写进主存。下一张板书改成事先告诉设备可以写到哪里。</p>
</div>
</div>
</div>
</section>

实验模拟的 E1000 使用另一种安排：NIC 通过 DMA 把包直接放入主存。驱动处理时，包字节已经在主存里，不必再从 NIC 内部逐字节复制。问题随之变为：NIC 怎么知道应写到哪些地址？

驱动初始化时分配一批包缓冲区，再构造一个环形描述结构。课堂先把它简化为一组指向包缓冲的指针，例如 16 个、每个约 1500 字节的缓冲区；驱动把环在主存中的地址告诉 NIC。硬件记录下一个应使用的条目，收包时读取该条目里的缓冲地址，把字节 DMA 到那里，然后推进索引。走到数组末端就绕回开头，所以称为 ring。

<section class="lecture-slide rag-ppt" id="s3750" aria-labelledby="s3750-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3750-original" title="E1000 板书 62:30 · 环的地址和包的地址不能混用"><img src="assets/screen.local/s081-21-s3750.webp" width="1365" height="895" alt="E1000 板书 62:30：竖线左边是网卡，右边是主存。" /></figure>
<div><span>E1000 板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3750" title="从 62:30 打开原片（新标签页，原站可能有声音）" aria-label="从 62:30 打开原片（新标签页，原站可能有声音）"><time>62:30</time></a></div></header>
<div>
<h4 id="s3750-title">环的地址和包的地址不能混用</h4>
<p>竖线左边是网卡，右边是主存。先顺着弧线看一排 <code>RING</code> 条目，再顺着从格子伸出的箭头找上面各自的包缓冲区。硬件要知道环在哪里，还要从当前描述符中读出本包的落点。</p>
</div>
</div>
</div>
</section>

这是接收 RX ring。发送方向也有类似结构：驱动把希望 NIC 发送的数据放在缓冲区中，并通过发送 TX ring 告诉硬件。环的管理正是实验驱动需要完成的工作。

**编者对照｜图画的是关系，不是数据结构的原样。** 实验起点 `kernel/e1000.c` 中两个环各有 16 个描述符，初始化时接收缓冲区按 2048 字节配置。`rx_ring[i].addr` 指向 `rx_mbufs[i]->head`，而不是 `mbuf` 结构体开头。`kernel/e1000_dev.h` 里的接收描述符还有长度、状态等字段，设备可以据此报告这一次写了多少数据。

<span class="lecture-point" id="t3780" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3780" title="从 63:00 打开原片（新标签页，原站可能有声音）">63:00</a>–66:00　E1000 与现代网卡、实验网络栈的边界

<section class="lecture-slide rag-ppt" id="s3795" aria-labelledby="s3795-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s3795-original" title="E1000 板书 63:15 · 同一块网卡，两条方向相反的环"><img src="assets/screen.local/s081-21-s3795.webp" width="1371" height="847" alt="E1000 板书 63:15：上面 RX 的一个槽被圈起来，它指向的缓冲区已经涂上了数据。" /></figure>
<div><span>E1000 板书</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3795" title="从 63:15 打开原片（新标签页，原站可能有声音）" aria-label="从 63:15 打开原片（新标签页，原站可能有声音）"><time>63:15</time></a></div></header>
<div>
<h4 id="s3795-title">同一块网卡，两条方向相反的环</h4>
<p>上面 <code>RX</code> 的一个槽被圈起来，它指向的缓冲区已经涂上了数据。设备把包写入主存后推进位置。下面另添的 <code>TX RING</code> 由驱动提交待发包，设备按描述符去读；不是收发双方抢同一排槽。</p>
</div>
</div>
</div>
</section>

**学生问：** E1000 与高性能生产环境网卡相比怎么样？Morris 说，E1000 推出时曾是严肃生产环境使用的先进网卡。现代网卡聪明得多，但 DMA 与环形缓冲描述符的核心组织方式仍然常见。

改进之一是多队列。课堂举例可以配置 32 个接收队列，让硬件根据包中的字段决定 DMA 到哪一个环。这样在运行多个客户虚拟机的主机上，就有机会把不同流量直接导向相应虚拟机的队列。另一个改进是卸载某些协议工作，例如在网卡上做校验和计算，减少 CPU 负担。

**另一位学生问：** 实验的驱动与 IP 层之间似乎没有那个输入队列？讲者确认：实验网络栈被精简到很小的规模，比真实系统简单得多。学生接着问这样是否性能更差，Morris 没有给出未经测量的结论；他说明自己没有在真实环境测试这个栈，而且设计实验时基本没考虑性能。

**编者对照｜少的是哪条队列？** 实验起点的 `e1000_intr` 调用 `e1000_recv`。后者留给学生完成，注释要求把每个包交给 `net_rx`。对于通过检查、交给本机的 UDP 包，已有的路径是 `net_rx → net_rx_ip → net_rx_udp → sockrecvudp`。中间没有板书中等待 IP 线程取包的队列，末端却仍有 socket 的 `rxq`。这首先是功能和结构的取舍，不能由调用路径短就断定快慢。

<span class="lecture-point" id="t3960" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=3960" title="从 66:00 打开原片（新标签页，原站可能有声音）">66:00</a>–69:00　DMA 涉及地址翻译与缓存一致性

实验网络栈缺少大量真实系统功能，例如 TCP 和多 NIC 支持；“没有某个队列”不能独自代表总体实现质量。

**学生问：** 让 NIC 直接访问内存，需要整体硬件作什么改变？此前是否一切都必须经由 CPU？Morris 先重申，前一张旧式模型图里的 NIC 并不直接访问主存，而由 CPU 复制。他对所有历史硬件细节没有把握，随后提出两个关键问题。

其一是 DMA 地址如何解释。NIC 使用的地址是否经过翻译？讲者推测现代设备总线与 DRAM 之间的硬件可以配置翻译表，使设备使用的地址映射到实际内存，并说明这种能力在某些情形下很有价值。这里保留其不确定性，不把这段回答扩写成完整 IOMMU 实现讲解。

其二是缓存一致性。CPU 刚写好待发包时，最新字节可能仍在 write-back cache 中，主存里还是旧版本；NIC DMA 读取时必须得到最新数据。讲者指出 Intel 等平台有相应机制协调缓存与 DMA，某些系统还可利用设备写入与缓存的配合，让 CPU 更快取得收到的数据。看似简单的“设备读写 RAM”，在真实硬件里其实涉及不少协作。

## 读图 6-1：到达上限后，为什么还会倒退？

<span class="lecture-point" id="t4140" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4140" title="从 69:00 打开原片（新标签页，原站可能有声音）">69:00</a>–72:00　从吞吐量曲线开始读论文

Morris 转到 Mogul 和 Ramakrishnan 的 1996 年论文，决定直接用图推动讨论。首先看图 6-1：被测主机是一个双接口路由器，一侧收到包，另一侧转发出去。横轴是输入速率，纵轴是实际观察到的输出速率，单位都是包／秒；此时重点看不经过 `screend` 的实心圆曲线。

<section class="lecture-slide rag-ppt" id="s4185" aria-labelledby="s4185-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4185-original" title="论文图表批注 69:45 · 图 6-1：先读轴，再选一组点"><img src="assets/screen.local/s081-21-s4185.webp" width="1276" height="607" alt="论文图表批注 69:45：图注写的是未修改的内核。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4185" title="从 69:45 打开原片（新标签页，原站可能有声音）" aria-label="从 69:45 打开原片（新标签页，原站可能有声音）"><time>69:45</time></a></div></header>
<div>
<h4 id="s4185-title">图 6-1：先读轴，再选一组点</h4>
<p>图注写的是未修改的内核。横轴数每秒送进来的包，纵轴数每秒真正转发出去的包；一个点代表一次试验，不是同一次运行中先后发生的事件。实心圆是纯内核转发，空心方块还要经过用户程序 <code>screend</code>。</p>
</div>
</div>
</div>
</section>

**论文实验条件。** 这不是对 xv6 或 E1000 实验的测速。按论文 §6.1–6.2，路由器是运行 Digital UNIX V3.2 的 DECstation 3000/300。每轮送入一万个各带 4 字节数据的 UDP 包，统计出口实际发出的包数；另一组测试还让用户态筛选程序 `screend` 逐包参与，规则设为全部放行。因此它的曲线更低，不能解释成防火墙主动拦截了一批包。

他让学生先不依赖作者解释，提出最基本的问题：为什么曲线上升？为什么停止上升？为什么之后反而下降？峰值位置和下降速度分别受什么限制？这是一种读性能图的方法——先分清坐标与工作负载，再问曲线形状需要什么机制解释。

<section class="lecture-slide rag-ppt" id="s4234" aria-labelledby="s4234-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4234-original" title="论文图表批注 70:34 · 沿实心圆追三个问题"><img src="assets/screen.local/s081-21-s4234.webp" width="1264" height="617" alt="论文图表批注 70:34：讲者先沿左边的上升段画线，在最高点附近画圈，再向右下方画箭头。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4234" title="从 70:34 打开原片（新标签页，原站可能有声音）" aria-label="从 70:34 打开原片（新标签页，原站可能有声音）"><time>70:34</time></a></div></header>
<div>
<h4 id="s4234-title">沿实心圆追三个问题</h4>
<p>讲者先沿左边的上升段画线，在最高点附近画圈，再向右下方画箭头。左边要解释为什么输入和输出能相等；圈里要问哪项资源先用完；右边的问题更尖锐：已经能做完的工作怎么反而少了？</p>
</div>
</div>
</div>
</section>

**学生答上升原因：** 未饱和前还能处理更多输入，因此输出也增加。讲者确认：如果每个到来的包都能转发，那么每秒到 2000 个就会发出 2000 个，曲线自然是 $y=x$。

另一位学生用“中断来不及处理”解释停止上升，讲者暂时将其放到后一个问题：即使系统设计完全正确，也不可能无限增加吞吐量；必须先区分正常的容量上限与不正常的过载崩塌。

<span class="lecture-point" id="t4320" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4320" title="从 72:00 打开原片（新标签页，原站可能有声音）">72:00</a>–75:00　容量上限与每包 200 微秒的估算

**Morris 追问：** 假如换成我们设计的系统，完全没犯论文所说的错误，这条线就会一直往上走吗？学生认为仍然会碰到瓶颈。讲者接着解释，CPU 每秒只能执行有限指令。每个包都要检查头部、计算或检查校验和、查路由表并推进发送，因此即使没有设计错误，吞吐量也会在某处封顶。

Morris 将图上的峰值近似读作每秒 5000 包，据此估算每包消耗约 $1/5000$ 秒，即 200 微秒。这个换算是一个瓶颈假设下的量级推断，并非直接测量出的每个函数耗时。优化也许能把每包成本降到 150 微秒，把容量提高一些，但任何有限硬件仍然有上限。

<section class="lecture-slide rag-ppt" id="s4419" aria-labelledby="s4419-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4419-original" title="论文图表批注 73:39 · 圈里的峰值能推出每包花了多久吗？"><img src="assets/screen.local/s081-21-s4419.webp" width="793" height="396" alt="论文图表批注 73:39：红线把上升趋势延伸到图框外，黑点却留在每秒 5000 包那条刻度以下。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4419" title="从 73:39 打开原片（新标签页，原站可能有声音）" aria-label="从 73:39 打开原片（新标签页，原站可能有声音）"><time>73:39</time></a></div></header>
<div>
<h4 id="s4419-title">圈里的峰值能推出每包花了多久吗？</h4>
<p>红线把上升趋势延伸到图框外，黑点却留在每秒 5000 包那条刻度以下。假设一个 CPU 已经忙满，拿一秒除以约 5000，才得到平均每包约 200 微秒。论文正文报出的原系统峰值是每秒 4700 包；图里没有直接测 CPU 用时。</p>
</div>
</div>
</div>
</section>

也不能只看峰值就自动认定 CPU 是瓶颈。另一个候选是网络速率：论文使用的是 10 Mbit/s 的以太网，线路无论如何都不能每秒承载超过其额定比特数。讲者于是追问，约 5000 包／秒会不会已经触及线路限制？

这里必须同时考虑包大小。小包在线路上可以达到大约每秒一万到一万五千包，因此后续会据此判断，观测到的峰值更可能受 CPU、内存等主机处理能力约束，而不是线路已经塞满。**编者注：** 论文在图 6-1 下给出的以太网最大包率约为每秒 14880 包；这不等于作者测出了 CPU 和内存各自花费的时间。

<span class="lecture-point" id="t4500" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4500" title="从 75:00 打开原片（新标签页，原站可能有声音）">75:00</a>–78:00　为什么额外输入会夺走已接收包的处理机会

在这些小包条件下，10 Mbit/s 以太网允许的包率明显高于图中的峰值。理想的有限容量路由器，应当先沿 $y=x$ 增长，到容量后维持平台，例如稳定转发约 5000 包／秒，将剩余输入丢弃。

实际曲线却在输入继续增加时往下掉。讲者给出作者定位的原因：额外输入仍使高优先级接收路径不断工作。这个旧式路径还要把包从 NIC 复制到主存，成本不小；而接收处理优先于真正执行 IP 转发的线程。

<section class="lecture-slide rag-ppt" id="s4591" aria-labelledby="s4591-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4591-original" title="论文图表批注 76:31 · 横箭头是愿望，黑点才是观测"><img src="assets/screen.local/s081-21-s4591.webp" width="1277" height="712" alt="论文图表批注 76:31：想象输入已经来到每秒一万包：上方水平箭头期望仍能转发约五千包，实心圆却只在约两千附近。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4591" title="从 76:31 打开原片（新标签页，原站可能有声音）" aria-label="从 76:31 打开原片（新标签页，原站可能有声音）"><time>76:31</time></a></div></header>
<div>
<h4 id="s4591-title">横箭头是愿望，黑点才是观测</h4>
<p>想象输入已经来到每秒一万包：上方水平箭头期望仍能转发约五千包，实心圆却只在约两千附近。右下红线延伸到横轴是讲者在解释趋势，不能据此声称论文在每秒一万二千包处测到了零。</p>
</div>
</div>
</div>
</section>

假设每秒输入 10000 包，主机最多完成 5000 包，另 5000 包必然要丢。问题不在“有丢包”，而在丢掉这些额外包之前仍花掉大量 CPU。每多来一个包，就又占用一段接收处理时间，使网络线程更难获得执行机会，反过来让能完成的包更少。

极端情况下，CPU 全部用于输入端处理，转发线程完全不运行。这就解释了为何曲线不是在容量处变平，而是向零滑落。论文还讨论中断批处理，因此这里“包触发中断”的课堂直观说法，不应理解为每个包严格对应一次独立硬件中断入口。

<span class="lecture-point" id="t4680" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4680" title="从 78:00 打开原片（新标签页，原站可能有声音）">78:00</a>–81:00　活锁、浪费的前置工作与丢包位置

Morris 将这种“输入越多、有效吞吐越低”的现象称作 interrupt livelock，并把它推广到多阶段系统：前级与后级需要相同资源，而调度总优先喂入新工作，后级就可能被饿死。

竞争对象也不一定只有 CPU。比如另一个设计中的 DMA 可能大量占用内存带宽，即使 CPU 还有执行能力，主机处理包所需的内存访问也可能受影响。这是课堂的机制类比，不是论文在其测试机上测得的另一条曲线。

接着定位旧设计的具体丢包点：NIC 后面是接收处理程序，它把包复制进软件输入队列；网络线程应从该队列取包。过载后线程得不到 CPU，队列达到长度限制；接收处理程序仍取出新包，却发现无法入队，只能丢弃。然后下一批到来，又复制、又丢。

<section class="lecture-slide rag-ppt" id="s4852" aria-labelledby="s4852-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4852-original" title="论文图表批注 80:52 · 丢包点藏在曲线左上方的小草图里"><img src="assets/screen.local/s081-21-s4852.webp" width="1267" height="781" alt="论文图表批注 80:52：沿纸上新增的 NIC → INTR 找到被圈住的队列入口，斜上方才是负责取包的 NET TH。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4852" title="从 80:52 打开原片（新标签页，原站可能有声音）" aria-label="从 80:52 打开原片（新标签页，原站可能有声音）"><time>80:52</time></a></div></header>
<div>
<h4 id="s4852-title">丢包点藏在曲线左上方的小草图里</h4>
<p>沿纸上新增的 <code>NIC → INTR</code> 找到被圈住的队列入口，斜上方才是负责取包的 <code>NET TH</code>。当后者得不到 CPU，入口就会堵住。中断例程还在反复从网卡搬包，搬完却只能丢掉；下方标作 <code>LIVELOCK</code> 的斜线描述的就是这种后果。</p>
</div>
</div>
</div>
</section>

CPU 不是停止工作，而是在反复做不能产出结果的前半段工作。课堂将下降区间也称为活锁现象；论文严格区分吞吐退化与最终趋近零的 receive livelock。无论用哪一种口语范围，核心都是不能只统计“接收代码忙不忙”，必须统计最终完成了多少工作。

## 轮询留出发送机会，反馈留出应用时间

<span class="lecture-point" id="t4860" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4860" title="从 81:00 打开原片（新标签页，原站可能有声音）">81:00</a>–84:00　中断唤醒，忙时轮询，空闲再睡眠

讲者说明正式时间基本用完，准备压缩讲解解决方案。他换上同一篇论文的图 6-3，先看修改后、开启轮询且设了配额的那组数据：输出增长到约 5000 包／秒后保持平台，不再因输入继续增大而崩塌。

<section class="lecture-slide rag-ppt" id="s4899" aria-labelledby="s4899-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s4899-original" title="论文图表批注 81:39 · 图 6-3：这次被圈起来的是空心方块"><img src="assets/screen.local/s081-21-s4899.webp" width="1159" height="609" alt="论文图表批注 81:39：别沿用上一图的图例。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=4899" title="从 81:39 打开原片（新标签页，原站可能有声音）" aria-label="从 81:39 打开原片（新标签页，原站可能有声音）"><time>81:39</time></a></div></header>
<div>
<h4 id="s4899-title">图 6-3：这次被圈起来的是空心方块</h4>
<p>别沿用上一图的图例。这里所有试验都不经 <code>screend</code>，方块改指 <code>Polling (quota = 5)</code>。讲者圈出的是它在约每秒五千包处的平台。实心圆仍是原内核，空心圆是改过的内核关闭轮询时的对照。</p>
</div>
</div>
</div>
</section>

新结构仍有网络线程与中断处理程序，但分工变了。NIC 第一次发出中断后，中断处理程序只唤醒网络线程，并让该 NIC 的中断保持关闭；它不再把包从 NIC 搬到软件输入队列。这里关的是这个接口的中断通知，不是关掉整个 CPU 的所有中断。中断返回后，网络线程自己检查 NIC，取出少量包并完成协议处理，再继续检查。

如果还有包，就继续轮询；如果没有待处理工作，重新允许 NIC 中断，然后睡眠。之后到达的包又会通过中断唤醒线程。高负载时始终有工作，因而主要靠循环轮询；低负载时无需持续空转，也能在新包到来后迅速响应。

<section class="lecture-slide rag-ppt" id="s5032" aria-labelledby="s5032-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5032-original" title="轮询伪代码 83:52 · 先读 PULL、PROCESS，再看 IF NONE"><img src="assets/screen.local/s081-21-s5032.webp" width="893" height="286" alt="轮询伪代码 83:52：上方的弧线把网络线程带回 LOOP：有包就取一小批、处理，再检查。" /></figure>
<div><span>轮询伪代码</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5032" title="从 83:52 打开原片（新标签页，原站可能有声音）" aria-label="从 83:52 打开原片（新标签页，原站可能有声音）"><time>83:52</time></a></div></header>
<div>
<h4 id="s5032-title">先读 PULL、PROCESS，再看 IF NONE</h4>
<p>上方的弧线把网络线程带回 <code>LOOP</code>：有包就取一小批、处理，再检查。只有 <code>IF NONE</code> 这支才重新允许中断并 <code>SLEEP</code>。写在图上方的步骤是 Morris 的课堂概括，不是论文实现的逐行源码。</p>
</div>
</div>
</div>
</section>

关键不只是少做几次中断入口，而是输入端不能再不断抢占正在推进包处理的线程。课堂这里举的每轮少量包为五包，来自所示实验配置；它不是对所有网卡都适用的常量。窗口末学生追问：多 NIC 时这个循环究竟检查哪几个接口？

<span class="lecture-point" id="t5040" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5040" title="从 84:00 打开原片（新标签页，原站可能有声音）">84:00</a>–87:00　轮询范围、配额与 NIC 内部队列

**学生问：** 轮询检查所有设备，还是只检查发出中断的那一个？Morris 明确说自己不确定论文循环的精确实现。他讨论一个合理设计：为每个 NIC 记录中断／轮询状态，循环检查接口并从有包的接口取一些数据；没有待处理工作时再开中断睡眠。这是课堂推理。**论文 §6.4 的具体做法**是：接口驱动先注册回调；轮询线程检查所有已注册设备，看谁请求了服务，再调用相应的回调。某接口的待办工作处理完后，才调用它的重开中断回调。检查哪些设备和实际从哪些设备取包，是两个问题。详见[课程资料 §4](#/c/mit-6.s081-2020/lec/lec21?v=materials)。

**学生再问：** 既然中断不搬包，循环运行时包从哪来，难道每次只有最初一个？答案是包首先排在 NIC 自己的内部内存里。网络线程向硬件询问有无待收包，分配主存缓冲，把字节复制出来，然后处理；当然可以连续取得多个。

为什么不把某个 NIC 里的全部包一口气处理完？讲者解释配额的用途：即使一个接口堆着一百包，每次只处理少量，也能让其他输入接口和发送侧获得服务，避免被单个持续繁忙的接收源独占。

<section class="lecture-slide rag-ppt" id="s5194" aria-labelledby="s5194-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5194-original" title="论文图表批注 86:34 · 无限额轮询为什么反而最差？"><img src="assets/screen.local/s081-21-s5194.webp" width="1265" height="777" alt="论文图表批注 86:34：再看同图的灰菱形。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5194" title="从 86:34 打开原片（新标签页，原站可能有声音）" aria-label="从 86:34 打开原片（新标签页，原站可能有声音）"><time>86:34</time></a></div></header>
<div>
<h4 id="s5194-title">无限额轮询为什么反而最差？</h4>
<p>再看同图的灰菱形。输入超过约每秒六千包后，它们挤到横轴附近，远低于上面的方块。论文 §6.6 解释：接收回调若不肯返回，发送完成回调就不能及时回收描述符，出口队列也会满。配额限制的是一次回调的工作量，不是网卡的缓存容量。</p>
</div>
</div>
</div>
</section>

学生进一步担心这要求 NIC 增加内存。讲者没有声称论文确实升级了硬件，而是把问题拆成轻载与过载：轻载时中断唤醒后很快会取包；持续过载时，本来就有一部分输入必须丢弃。

<span class="lecture-point" id="t5220" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5220" title="从 87:00 打开原片（新标签页，原站可能有声音）">87:00</a>–90:00　关中断不会让网卡停止接收

关于是否需要更大缓冲，Morris 指出，在队列不再净增长的持续过载下，输入与输出速率之差就是持续丢弃的量。在持续过载中，再加很多缓冲只能暂存更多终究来不及处理的包；缓冲真正有价值的用途，是吸收短暂突发，等软件赶上来。课堂用五包配额讨论小缓冲的直觉，并未给出保证无损接收所需容量的严密下界。

<section class="lecture-slide rag-ppt" id="s5302" aria-labelledby="s5302-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5302-original" title="论文图表批注 88:22 · 从平台上的一点估算要丢多少包"><img src="assets/screen.local/s081-21-s5302.webp" width="741" height="337" alt="论文图表批注 88:22：讲者顺着上升段往上延长，再用竖箭头指回方块所在的平台。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5302" title="从 88:22 打开原片（新标签页，原站可能有声音）" aria-label="从 88:22 打开原片（新标签页，原站可能有声音）"><time>88:22</time></a></div></header>
<div>
<h4 id="s5302-title">从平台上的一点估算要丢多少包</h4>
<p>讲者顺着上升段往上延长，再用竖箭头指回方块所在的平台。对照上一幅图的坐标轴：例如每秒输入八千包，只转发约五千包。在持续过载、积压不再增长时，平均每秒还得丢约三千包。多加几格缓冲只能推迟填满的时刻。</p>
</div>
</div>
</div>
</section>

**另一位学生确认：** 禁用中断时 NIC 还能把新包放入自己的队列吗？能。中断通知与网卡接收是两件事。NIC 仍独立接收线路数据，仍向自身缓冲区排队；禁用的是向 CPU 请求这类中断的机制，并不是停掉接收硬件。

<section class="lecture-slide rag-ppt" id="s5366" aria-labelledby="s5366-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5366-original" title="中断伪代码 89:26 · 关掉通知，网卡仍在收包"><img src="assets/screen.local/s081-21-s5366.webp" width="566" height="228" alt="中断伪代码 89:26：左侧 INTR 下新添的是 DISABLE INTR 和 WAKE UP。" /></figure>
<div><span>中断伪代码</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5366" title="从 89:26 打开原片（新标签页，原站可能有声音）" aria-label="从 89:26 打开原片（新标签页，原站可能有声音）"><time>89:26</time></a></div></header>
<div>
<h4 id="s5366-title">关掉通知，网卡仍在收包</h4>
<p>左侧 <code>INTR</code> 下新添的是 <code>DISABLE INTR</code> 和 <code>WAKE UP</code>。关掉本接口的中断通知、唤醒线程，中断处理程序就可以返回。<code>NIC</code> 仍有自己的缓冲区；没有新的中断入口，不代表设备里没有新包。</p>
</div>
</div>
</div>
</section>

讲者再次限定此处使用的模型：论文课堂讨论的 NIC 先把包留在自己的内存里，由主机来取，不是前面 E1000 的 DMA ring 模型。不同 NIC 的数据搬运方式不能混在一起。

这个区分消除了一个常见误会：中断处理程序不搬数据，不代表数据凭空消失；数据先在设备队列中等待。队列满时才由设备丢弃多余输入，网络线程负责取出其有能力继续处理的一部分。

<span class="lecture-point" id="t5400" tabindex="-1"></span>

### <a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5400" title="从 90:00 打开原片（新标签页，原站可能有声音）">90:00</a>–93:14　尽早丢包仍不等于所有下游都能前进

上一个问题的关键结果是：新设计在过载时主要由 NIC 缓冲区满而丢弃多余包，不必先花主 CPU 时间复制再丢。把无效工作挡在更早的位置，保住主机处理已接收包的能力，是理解它避免活锁的一条路径。

**最后一位学生问：** 轮询线程已经取出几个包，但软件内部其他队列全满了，会怎样？Morris 回答，这完全可能。比如数据需要交给本机应用，而应用没有足够快地读 socket，那么 socket 缓冲会满，网络线程仍可能在后面丢包。

更严重的是，网络线程可能用掉 100% CPU，导致应用没有机会读取。此时虽然不再由接收中断饿死网络线程，却变成网络线程饿死应用；已经做过协议处理的包最后仍被丢弃。这可以称为网络处理活锁，说明换掉一层中断机制不是整个系统完成进度的证明。

Morris 借这个本地 socket 的例子解释论文里的队列反馈：当交给应用的队列积压过多，就暂停从 NIC 继续取包，并保持相应输入通知受抑制；让应用得到 CPU，把队列消费到较低水平，再恢复输入。这样资源才从“接新包”转向“完成旧包”。

<section class="lecture-slide rag-ppt" id="s5575" aria-labelledby="s5575-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="s5575-original" title="论文图表批注 92:55 · 框住网络线程：它也可能占满 CPU"><img src="assets/screen.local/s081-21-s5575.webp" width="1273" height="794" alt="论文图表批注 92:55：左上角加框的是 NET TH，右上是它反复取包、处理的循环。" /></figure>
<div><span>论文图表批注</span><a class="recording-time" href="https://youtu.be/Fcjychg4Tvk?t=5575" title="从 92:55 打开原片（新标签页，原站可能有声音）" aria-label="从 92:55 打开原片（新标签页，原站可能有声音）"><time>92:55</time></a></div></header>
<div>
<h4 id="s5575-title">框住网络线程：它也可能占满 CPU</h4>
<p>左上角加框的是 <code>NET TH</code>，右上是它反复取包、处理的循环。如果它一直有事做，等在 socket 另一端的程序什么时候才能读？这正是最后一问改变的条件。</p><p>图下仍印着 <code>Figure 6-3</code> 和 <code>without using screend</code>。本图的方块不能证明应用拿到了 CPU，也不是论文测量队列反馈的图 6-4。</p>
</div>
</div>
</div>
</section>

**编者对照｜配额和反馈是两次不同的试验。** 课堂用“应用来不及读 socket”解释后级饥饿；1996 年论文 §6.6.1 实测的是交给用户态 `screend` 的筛选队列。图 6-3 中的每次 5 包，是为了让别的接口和发送回调也有机会工作。测反馈的[图 6-4（PDF 第 10 页下图）](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf#page=10) 则设每次 10 包，筛选队列容量 32 包，积到 24 包就暂停输入，降到 8 包再恢复；另设约 1 毫秒超时，防止程序挂住使其他流量永远进不来。

这些参数是论文的实验选择，不是这堂课为普通 socket 指定的常量。两种控制回答的也不是同一个问题：**这次该不该把轮次让给另一个回调？整个输入端是不是该先停下来，让应用有机会运行？**

讲者以“多阶段处理的任何阶段都可能出现类似活锁”收尾，学生致谢。93:01 之后仅有致谢与回应，最后一条字幕结束于 93:09.840；到视频 93:14 之间没有字幕，不补写额外讲授。

## 来源、校订与覆盖说明

- V21：Robert Morris，*6.S081 Fall 2020 Lecture 21: Networking*，课程官方课表链接视频，David Morejon 频道，2020-11-30 发布，93:14。按原语言自动字幕译述，结合实录画面校订，未逐句听音。开头 6.160 秒和末尾约 4.160 秒无字幕。
- 2429 条英文字幕的原始 ASR 为 `sources/video.en-orig.json3`，原始时间与文本提取见 `sources/captions.normalized.json`；31 个窗口的主题、演示、问答和证据范围见 `sources/coverage.json`。去掉口头重复，疑问与教师不确定的回答均保留其性质。
- O21：MIT 2020 [Networking 提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-net.txt) 仅作术语与范围核对。提纲中的磁盘／UART 对比、完整 `screend` 图解、NAPI、复杂流水线反馈等，并未全在本视频展开，不能当作已讲内容补入时间线。
- P21：Jeffrey C. Mogul、K. K. Ramakrishnan，[*Eliminating Receive Livelock in an Interrupt-driven Kernel*](https://pdos.csail.mit.edu/6.S081/2020/readings/mogul96usenix.pdf)，USENIX 1996。实录里展示的是论文图 6-1 和图 6-3 的纸质打印件，红色线条和伪代码是 2020 年的课堂批注。精确评测条件与论文机制见[课程资料](#/c/mit-6.s081-2020/lec/lec21?v=materials)，提炼与自测见[课程笔记](#/c/mit-6.s081-2020/lec/lec21?v=notes)。
- 实验源码对照采用 MIT `xv6-labs-2020` 的 `net` 起点 `8c336ca`（2020-11-16），不是教材核对快照 `e23d53f`。课上纸页和抓包属于录课环境；未把任何一份仓库当作讲者的工作树，也未运行实验或复测论文数据。实验内容统一见[net 实验页](#/c/mit-6.s081-2020/lab/net?v=zh)。


- **画面与定位**：MIT 6.S081 Fall 2020，[第 21 讲实录](https://youtu.be/Fcjychg4Tvk)，取自 2020 [官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)。画面按讲解需要裁切或遮去会议窗口等无关信息；图下的时间只指这一次取样。中文读图说明是编者解说，不是补造的课堂发言。
