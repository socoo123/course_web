---
source: MIT 6.S081 2020 LEC19 字幕与官方提纲；Belay 等 Dune（2012）
video: Virtual Machines · 97:28
license: 自主学习笔记；视频与论文未确认开放翻译许可
status: 课堂机制与编者推演；时段按英文字幕定位，未逐句核听，未复现实验
---

# 第 19 讲 · 让应用自己改页表，谁来守住机器？

**应用在 `0x4034` 放了一个接收缓冲区。它自己读写都正常，请 Linux 往同一地址写入数据，却可能改了另一个对象。哪张页表错了？**

先别判错。一个数字可能分别交给两套翻译机制。看完前半讲，用页号 4、2、9 算出 CPU 读的物理字节；到了 Dune，再换到 Linux 的视角看这个参数。两张表都正确，并不保证它们给这个数字同一个含义。

## 1. 让一份不改代码的内核以为自己掌握机器

要让两套客体内核共享同一台主机，最直接的办法是把寄存器、特权模式、内存和设备都做成软件状态，一条一条解释指令。保存这份状态有助于调试、检查点和迁移；但普通加法也要经过解释器，代价太大。课堂先在 RISC-V 上问：能否让加法直接跑，**只把需要监管的事情交给监控器（VMM）**？

[09:00 兼容与隔离目标](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t0540) · [12:00 完全解释](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t0720) · [18:00 谁安装真实入口](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t1080)

### 不变量一：普通操作可以直接跑，敏感操作必须受控

逐条解释所有指令很容易理解，但成本高。trap-and-emulate 让 guest 的普通指令直接执行，只在敏感操作上拿回控制权。这依赖 ISA 的行为：如果一个影响系统语义的操作在低权限下悄悄产生不同结果，VMM 就未必有机会修正。

在课堂的软件方案中，guest 内核和 guest 用户代码都运行在真实用户态；VMM 在真实 supervisor mode。客体既不能覆盖真实 `stvec`，也不能把自己的页表根原封不动塞进真实 `satp`。VMM 要按虚拟 CPU 分开保存模式和控制寄存器；客体的虚拟 hart 号也不必等于这次运行它的真实 hart。见 [21:00 的虚拟寄存器](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t1260) 与 [30:00 的 hart 问答](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t1800)。

### 不变量二：虚拟状态必须解释 guest 世界

假设 guest 用户程序执行了 `ecall`，其内核稍后要读 `scause`。读寄存器这件事本身也可能触发一次真实的“非法指令”异常。此时真实 `scause` 解释 **为什么刚进 VMM**，虚拟 `scause` 保留的是 **为什么先前进入 guest 内核**。若把前者抄给后者，guest 连原系统调用都会认错。

理解这点后，可以自己推导两次转移：

| guest 动作 | VMM 修改什么 | 真实返回后执行哪里 |
|---|---|---|
| guest 内核 `sret` | 虚拟模式变 user；使用虚拟 sepc 作目标 | guest 用户程序 |
| guest 用户 `ecall` | 记录虚拟 sepc/scause；虚拟模式变 supervisor | guest 的 stvec 入口 |

**VMM 的 trap return，可以对应 guest 的 trap entry。** 把这句话想清楚，比背两组寄存器赋值更有价值。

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

<form class="rag-reel" id="virtual-trap" tabindex="-1" aria-labelledby="virtual-trap-title">
<div class="rag-toolbar">
<strong id="virtual-trap-title">VMM 的返回，怎么会是 guest 的进入？</strong>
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
<figure class="diagram" id="virtual-trap-full" title="全图 · 上半图一直是真实用户态"><img src="assets/diagrams/virtual-trap.svg" width="480" height="388" alt="蓝色内核和绿色应用是 guest 的两个角色。两者之间没有直接的真实提权路径，底部 VMM 决定下一次返回地址。" /></figure>
<p><strong>上半图一直是真实用户态</strong>蓝色内核和绿色应用是 guest 的两个角色。两者之间没有直接的真实提权路径，底部 VMM 决定下一次返回地址。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="virtual-trap-1" title="1 / 4　guest 内核执行 sret"><img src="assets/diagrams/virtual-trap-1.svg" width="480" height="388" alt="假定虚拟返回目标是用户态 0x4000。真实 CPU 在 U 态遇到特权指令，先陷入 VMM，而不是直接到应用。" /></figure>
<p><strong>guest 内核执行 sret</strong>假定虚拟返回目标是用户态 0x4000。真实 CPU 在 U 态遇到特权指令，先陷入 VMM，而不是直接到应用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="virtual-trap-2" title="2 / 4　替客体完成返回"><img src="assets/diagrams/virtual-trap-2.svg" width="480" height="388" alt="VMM 检查虚拟权限与返回状态，设虚拟模式为 U，准备相应页权限，让真实返回落到 0x4000。" /></figure>
<p><strong>替客体完成返回</strong>VMM 检查虚拟权限与返回状态，设虚拟模式为 U，准备相应页权限，让真实返回落到 0x4000。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="virtual-trap-3" title="3 / 4　应用在 0x4000 执行 ecall"><img src="assets/diagrams/virtual-trap-3.svg" width="480" height="388" alt="这次是真实用户环境调用。VMM 把该指令地址记进虚拟 sepc，记好虚拟原因，切回虚拟 S。" /></figure>
<p><strong>应用在 0x4000 执行 ecall</strong>这次是真实用户环境调用。VMM 把该指令地址记进虚拟 sepc，记好虚拟原因，切回虚拟 S。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="virtual-trap-4" title="4 / 4　把入口当作返回目的地"><img src="assets/diagrams/virtual-trap-4.svg" width="480" height="388" alt="真实 sepc 指向虚拟 stvec 给出的 0x8000。CPU 回真实 U 态，guest 却认为自己刚进入内核。" /></figure>
<p><strong>把入口当作返回目的地</strong>真实 sepc 指向虚拟 stvec 给出的 0x8000。CPU 回真实 U 态，guest 却认为自己刚进入内核。</p>
</div>
</div>
</form>

**分两次算 PC。** 在图里的 `ecall` 入口，先保留触发指令的地址 `0x4000`。以后该由 guest 的系统调用处理程序按语义安排返回，例如跳到下一条 `0x4004`；若 VMM 和 guest 都替它加 4，就会漏执行一条。另一次陷入若只是为了替虚拟 S 态模拟 `csrr a0, scause`，则由 VMM 把虚拟原因写到保存的 `a0`，跨过这条 4 字节的 CSR 指令。两次加法属于不同指令，不能混账。

课堂 [24:00 的 CSR 示例](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t1440) 用示意写法，按读取操作理解；接着看 [27:00 的两种原因](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t1620) 与 [33:00 的返回路径](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t1980)。这是教学用的软件虚拟化模型，省略了完整的 `sstatus` 更新、中断和多 hart 协议，不是硬件 H 扩展的实现说明。

### 不变量三：第一层映射不能扩大第二层授权

令 guest 页表为 $G$，VMM 的内存授权映射为 $H$，真实访问结果是：

$$
\mathrm{HPA}=H(G(\mathrm{GVA})).
$$

无论 guest 怎样改变 $G$，最终能访问的地址都必须落在 $H$ 授权的集合中。安全性不能依赖 guest 自觉只填“合法”的物理地址。

影子页表由软件预先合成 $H\circ G$，CPU 使用合成结果；EPT 让硬件直接执行两阶段转换。二者解决同一隔离问题，**组合映射的位置和维护成本不同**。影子表见 [39:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t2340)；硬件 EPT 见 [69:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4140)。

<form class="rag-reel" id="shadow-sync" tabindex="-1" aria-labelledby="shadow-sync-title">
<div class="rag-toolbar">
<strong id="shadow-sync-title">客体改了一项，真实 CPU 在用哪张表？</strong>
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
<figure class="diagram" id="shadow-sync-full" title="全图 · 认清两种“物理”页号"><img src="assets/diagrams/shadow-sync.svg" width="480" height="390" alt="旧路径是 4 到 2 到 9；新路径是 4 到 3 到 12。真实页表里只有合成结果，不让 guest 自己填宿主页号。" /></figure>
<p><strong>认清两种“物理”页号</strong>旧路径是 4 到 2 到 9；新路径是 4 到 3 到 12。真实页表里只有合成结果，不让 guest 自己填宿主页号。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="shadow-sync-1" title="1 / 4　从 0x4034 出发"><img src="assets/diagrams/shadow-sync-1.svg" width="480" height="390" alt="客体虚拟页 4 翻到客体物理页 2，后者被 VMM 安排在宿主页 9，最终字节地址是 0x9034。" /></figure>
<p><strong>从 0x4034 出发</strong>客体虚拟页 4 翻到客体物理页 2，后者被 VMM 安排在宿主页 9，最终字节地址是 0x9034。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="shadow-sync-2" title="2 / 4　把两跳合成一跳"><img src="assets/diagrams/shadow-sync-2.svg" width="480" height="390" alt="软件准备页 4 到页 9 的影子项，CPU 使用这张表。客体权限与宿主授权都要满足。" /></figure>
<p><strong>把两跳合成一跳</strong>软件准备页 4 到页 9 的影子项，CPU 使用这张表。客体权限与宿主授权都要满足。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="shadow-sync-3" title="3 / 4　先改了客体的表"><img src="assets/diagrams/shadow-sync-3.svg" width="480" height="390" alt="客体把页 4 指向页 3。此处画的是软件还没更新影子项的一种中间状态，不是假定所有机器都只能看到旧值。" /></figure>
<p><strong>先改了客体的表</strong>客体把页 4 指向页 3。此处画的是软件还没更新影子项的一种中间状态，不是假定所有机器都只能看到旧值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="shadow-sync-4" title="4 / 4　让同步覆盖这次修改"><img src="assets/diagrams/shadow-sync-4.svg" width="480" height="390" alt="VMM 维护影子映射并处理相关旧翻译。对这个已同步的访问，页 4 现在到页 12，字节地址为 0xC034。" /></figure>
<p><strong>让同步覆盖这次修改</strong>VMM 维护影子映射并处理相关旧翻译。对这个已同步的访问，页 4 现在到页 12，字节地址为 0xC034。</p>
</div>
</div>
</form>

按 4 KiB 页算，`0x4034 = 4 × 0x1000 + 0x34`。客体表将页 4 指到页 2，VMM 只允许页 2 落在宿主页 9，结果是 `0x9034`。若下层只读而上层允许写，写入仍然不合法；若下层压根没有这条授权，就不能拿 GPA 直接充当 HPA。

**为什么不能只在写 `satp` 时合成一次？** 改当前 PTE 可以只是一条普通内存写，根本没换页表根。课堂把 `sfence.vma` 当作软件维护影子的同步机会。它要求在规定范围内建立地址翻译顺序，不承诺在它之前一定看不见新项，也不替其他 hart 自动完成失效。实现可以增量修正或缓存影子，但必须处理旧翻译。对照 [42:00 修改 PTE](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t2520)、[45:00 同步条件](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t2700) 和 [93:00 增量维护](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t5580)。

## 2. 两条权限轴，不要画成一条高低阶梯

| 执行位置 | 谁运行 | 谁约束它 |
|---|---|---|
| VMX root，ring 0 | Linux 与 Dune 内核模块 | 底层可信系统 |
| VMX root，ring 3 | 普通 Linux 进程 | Linux 页表与权限 |
| VMX non-root，ring 0 | Dune 进程的可信 runtime | VMX 控制与 EPT |
| VMX non-root，ring 3 | Dune 内部不可信代码 | runtime 的页表／入口，以及外层 EPT |

<form class="rag-reel" id="vmx-rings" tabindex="-1" aria-labelledby="vmx-rings-title">
<div class="rag-toolbar">
<strong id="vmx-rings-title">从 Linux 到插件，一共跨了哪两种边界？</strong>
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
<figure class="diagram" id="vmx-rings-full" title="全图 · 读横轴，再读纵轴"><img src="assets/diagrams/vmx-rings.svg" width="480" height="373" alt="左右区分 VMX 执行环境，上下区分处理器权限环。图中进入插件的最后一步只改变环。" /></figure>
<p><strong>读横轴，再读纵轴</strong>左右区分 VMX 执行环境，上下区分处理器权限环。图中进入插件的最后一步只改变环。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vmx-rings-1" title="1 / 4　先发起普通系统调用"><img src="assets/diagrams/vmx-rings-1.svg" width="480" height="373" alt="进程通过设备 ioctl 请求开启 Dune。这一步没有让用户代码变成 Linux 内核代码。" /></figure>
<p><strong>先发起普通系统调用</strong>进程通过设备 ioctl 请求开启 Dune。这一步没有让用户代码变成 Linux 内核代码。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vmx-rings-2" title="2 / 4　从 root 转入 non-root"><img src="assets/diagrams/vmx-rings-2.svg" width="480" height="373" alt="模块装好 VMCS、第二阶段映射等条件，交给进程内 runtime。两边都写 ring 0，能管的资源却不同。" /></figure>
<p><strong>从 root 转入 non-root</strong>模块装好 VMCS、第二阶段映射等条件，交给进程内 runtime。两边都写 ring 0，能管的资源却不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vmx-rings-3" title="3 / 4　在进程内降低权限"><img src="assets/diagrams/vmx-rings-3.svg" width="480" height="373" alt="runtime 安排页和异常入口，再把控制交给 ring 3 的插件。Linux 并不替插件做每一个本地权限决定。" /></figure>
<p><strong>在进程内降低权限</strong>runtime 安排页和异常入口，再把控制交给 ring 3 的插件。Linux 并不替插件做每一个本地权限决定。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="vmx-rings-4" title="4 / 4　按请求决定是否出域"><img src="assets/diagrams/vmx-rings-4.svg" width="480" height="373" alt="插件发起 SYSCALL 先到本地入口；获准并确实需要 host 的请求，再由 runtime 通过 VMCALL 转交。" /></figure>
<p><strong>按请求决定是否出域</strong>插件发起 SYSCALL 先到本地入口；获准并确实需要 host 的请求，再由 runtime 通过 VMCALL 转交。</p>
</div>
</div>
</form>

`VMCS` 保存硬件定义的一部分 guest/host 状态，并提供退出控制。它不是自动保存所有通用寄存器的完整进程快照。`VMLAUNCH`／`VMRESUME` 进入 non-root，`VMCALL` 可主动退出；某些指令是否导致退出取决于控制设置。宿主仍能利用定时器等事件取回 CPU。前半讲的 `sret` 是 RISC-V 例子，不是这里要执行的 x86 指令。

[60:00 从模拟换到 VT-x](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t3600) · [63:00 两轴与 VMCS](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t3780) · [72:00 从机器到进程的转折](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4320)

non-root ring 0 不是 host ring 0；它能够管理自己的子域，却不能管理整个 host。Dune 的创新是把原本服务于 guest OS 的这组能力，交给仍保留 Linux 进程身份的应用。

这个思想也解释了为什么一个 sandbox 插件不能顺手获得任意 `%cr3` 控制权：限制它的正是内部 ring 3 边界。要给它更多能力，就要重新设计受控接口，不能一边宣称沙箱隔离，一边无条件放开页表。

## 3. 让插件写缓冲区，谁核对地址？

EPT 保证 Linux 不被 Dune 进程越界访问；它并不自动保护 Dune 进程内部的浏览器免受插件伤害。后者需要 runtime 正确安排页权限、异常入口、加载过程和系统调用策略。

把开头的地址拿回来。若 guest 内部的 `0x4034` 指向 A，Linux 却在 `0x8034` 才能看到 A，直接把 `0x4034` 原封不动转给 `read` 并不等于让 Linux 使用客体页表。**HVA 是宿主进程的虚拟地址，不是 HPA。** 前一节算出的 `0x9034` 是 CPU 实际访存落点，也不能拿来充当系统调用的指针。

<form class="rag-reel" id="two-views" tabindex="-1" aria-labelledby="two-views-title">
<div class="rag-toolbar">
<strong id="two-views-title">传给 read 的地址，Linux 会替谁解释？</strong>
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
<figure class="diagram" id="two-views-full" title="全图 · 同一对象可能有两个页号"><img src="assets/diagrams/two-views.svg" width="480" height="385" alt="左边是重排后的应用视图，右边是宿主视图。应用要把结果放进 A；红叉指出直接照抄页号会选错对象。" /></figure>
<p><strong>同一对象可能有两个页号</strong>左边是重排后的应用视图，右边是宿主视图。应用要把结果放进 A；红叉指出直接照抄页号会选错对象。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-views-1" title="1 / 4　先看布局重合的情况"><img src="assets/diagrams/two-views-1.svg" width="480" height="385" alt="若两种视图下页 4 都对应 A，同一数字可以指向预期缓冲区。这里只画了一个页内片段。" /></figure>
<p><strong>先看布局重合的情况</strong>若两种视图下页 4 都对应 A，同一数字可以指向预期缓冲区。这里只画了一个页内片段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-views-2" title="2 / 4　让两种视图分开"><img src="assets/diagrams/two-views-2.svg" width="480" height="385" alt="另一种合法布局下，应用经两阶段翻译仍用页 4 访问 A，Linux 的页 8 才对应 A。" /></figure>
<p><strong>让两种视图分开</strong>另一种合法布局下，应用经两阶段翻译仍用页 4 访问 A，Linux 的页 8 才对应 A。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-views-3" title="3 / 4　检查直接转发的后果"><img src="assets/diagrams/two-views-3.svg" width="480" height="385" alt="Linux 按 HVA 理解页 4，它对应 B。即使内核没有越过进程权限，进程内部的隔离策略也可能已被破坏。" /></figure>
<p><strong>检查直接转发的后果</strong>Linux 按 HVA 理解页 4，它对应 B。即使内核没有越过进程权限，进程内部的隔离策略也可能已被破坏。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-views-4" title="4 / 4　核对后再交付"><img src="assets/diagrams/two-views-4.svg" width="480" height="385" alt="本例需选 HVA 页 8 加原偏移。跨页时还要检查整个范围，不能只查首页，也不能把图中的加四当作通用算法。" /></figure>
<p><strong>核对后再交付</strong>本例需选 HVA 页 8 加原偏移。跨页时还要检查整个范围，不能只查首页，也不能把图中的加四当作通用算法。</p>
</div>
</div>
</form>

还要问权限：就算被选中的内存确实属于这个 Linux 进程，插件也未必有权让内核改它。要区分三个检查：外层有没有授权、内层是否允许插件使用、交付给 Linux 的范围是否对应同一份合法缓冲。这个地址差是编者构造的反例；Dune 会尽量在启动时维持普通程序的地址布局，[图 2 精读](#/c/mit-6.s081-2020/lec/lec19?v=materials&section=gpa-pack)解释为何中间的 GPA 反而需要压缩。

以 fork 为例，问题不是“Dune fork 的子进程不在 Dune 模式，所以硬件隔离失效”，而是：**谁允许了 fork？子进程重新运行不可信代码前，谁建立其保护环境？** 对照 [75:00 内部两层](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4500) 与 [87:00 子进程问答](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t5220)。论文说子进程最初不在 Dune 模式，不等于给插件一个绕开父进程拦截器自行创建子进程的入口。

论文还补充了课堂未展开的工程细节：恶意 ELF 头可能攻击可信 loader；合法系统调用也可能用指针参数破坏 runtime。见[课程资料](#/c/mit-6.s081-2020/lec/lec19?v=materials) §5.1。

### 在设备路径上也数清谁代办了什么

| 方案 | 软件边界在哪里 | 保留了什么，换掉了什么 |
|---|---|---|
| [48:00 模仿真实设备](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t2880) | 将控制寄存器所在页设为不可直接访问，VMM 接住相关访问 | 旧驱动还认得接口；模仿寄存器和设备状态的成本在宿主侧 |
| [51:00 专用虚拟设备](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t3060) | guest 驱动把多个描述符放进共享队列，再通知另一方 | 可以摊薄同步交互；virtio 仍有初始化与通知等 MMIO，不是完全没有寄存器访问 |
| [54:00 设备直通](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t3240) | 把设备或其可隔离部分直接交给 guest | 取决于硬件分配、DMA 隔离与中断安排。CPU 的两阶段页表本身不能替设备约束 DMA |

Dune 读 socket 是第四个问题：它调用原 Linux 服务，此处没有必要为了这一个进程再提供一块虚拟网卡。别把完整 VM 的三种设备策略说成论文原型已经实现的三种网卡。

## 4. 性能判断：先区分路径，再谈倍数

一个简化成本账本是：

$$
\Delta T\approx N_{exit}\,\Delta C_{exit}
+N_{walk}\,\Delta C_{walk}
-\text{省去的内核中介工作}.
$$

这是编者用于组织思考的模型，不是论文拟合公式。它提醒我们同时数“新增加的工作”和“被消除的工作”。

这里按相同工作量比较，把每一项统一成周期；同一笔开销不能在 exit 与 walk 中重复计入。按论文表 2，在那台机器的微基准中，短 `getpid` 多 757 个周期，高失效率下每次 walk 的估计多 50.6 周期。**编者例子**：若一批请求有 10 次前一种操作，另有 100 次不重叠的后一种操作，新增量约 $10\times757 + 100\times50.6 = 12630$ 周期。要赢回这笔成本，最好找到原本就很贵、现在能被删掉的路径。

### 被扫描过的 A，又指向了 C

<form class="rag-reel" id="dirty-edge" tabindex="-1" aria-labelledby="dirty-edge-title">
<div class="rag-toolbar">
<strong id="dirty-edge-title">扫描完 A 之后，指向 C 的边才出现怎么办？</strong>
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
<figure class="diagram" id="dirty-edge-full" title="全图 · 把被修改的页送回扫描器"><img src="assets/diagrams/dirty-edge.svg" width="480" height="383" alt="根仍指向 A，A 的字段却从 B 改指 C。写入发生在页 P 上，不一定发生在 C 所在页。" /></figure>
<p><strong>把被修改的页送回扫描器</strong>根仍指向 A，A 的字段却从 B 改指 C。写入发生在页 P 上，不一定发生在 C 所在页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="dirty-edge-1" title="1 / 4　扫描当前指针"><img src="assets/diagrams/dirty-edge-1.svg" width="480" height="383" alt="观察窗口开始时已正确建立写跟踪。扫描器沿 A 的旧字段标记 B，尚未沿这条路径见到 C。" /></figure>
<p><strong>扫描当前指针</strong>观察窗口开始时已正确建立写跟踪。扫描器沿 A 的旧字段标记 B，尚未沿这条路径见到 C。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="dirty-edge-2" title="2 / 4　应用刚好在后面写"><img src="assets/diagrams/dirty-edge-2.svg" width="480" height="383" alt="假设应用把手中暂存的 C 发布给 A，随后丢掉暂存引用。此前扫过 A 的事实不再足够。" /></figure>
<p><strong>应用刚好在后面写</strong>假设应用把手中暂存的 C 发布给 A，随后丢掉暂存引用。此前扫过 A 的事实不再足够。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="dirty-edge-3" title="3 / 4　由页找回对象"><img src="assets/diagrams/dirty-edge-3.svg" width="480" height="383" alt="读到页 P 的 D 位后，把该页纳入重新检查的集合。即便写的不是指针，也可能产生这样的候选页。" /></figure>
<p><strong>由页找回对象</strong>读到页 P 的 D 位后，把该页纳入重新检查的集合。即便写的不是指针，也可能产生这样的候选页。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="dirty-edge-4" title="4 / 4　在稳定窗口收尾"><img src="assets/diagrams/dirty-edge-4.svg" width="480" height="383" alt="按课堂模型，短暂停住其他线程，把变化的引用追踪完。脏位帮助找候选，最终仍需追踪可达对象。" /></figure>
<p><strong>在稳定窗口收尾</strong>按课堂模型，短暂停住其他线程，把变化的引用追踪完。脏位帮助找候选，最终仍需追踪可达对象。</p>
</div>
</div>
</form>

D 位得与一次观察窗口对应。若只查看所有历史写入，候选集可能越来越大；若清位时没有按架构要求同步旧翻译或协调并发写，又可能漏掉更新。即使候选页找对了，还要识别页中的指针、继续追踪新对象，最后取得一个能结束的稳定状态。听 [81:00 的重扫](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4860) 和 [96:00 的最后追问](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t5760)，再看[表 6 的两种负载](#/c/mit-6.s081-2020/lec/lec19?v=materials&section=gc-contrast)。

直接访问 dirty bit，可能省掉用来模拟写跟踪的权限修改、signal 和大量 TLB 失效；但应用仍承担 EPT 的 page-walk 成本。如果应用几乎不产生可回收垃圾，前者收益很少，后者仍然存在。论文的 XML 单文件负载就是反例，见课程资料 §6.6。

同样，论文的两种 page-fault 数字不能互相替换：

- 内核为应用补映射：需要跨到 Linux，可能更贵。
- 把保护异常交给进程内 handler：可以不经过 Linux signal，更便宜。

图表阅读还要检查单位：表 2–3 是 cycles，表 4 是 requests/s，表 5 是 μs，表 6 的运行时间是 ms。没有测试条件的“快 25 倍”或“慢不到 2%”并不是完整结论。

## 5. 容易误读的五句话

1. **“guest 内核运行在用户态。”** 这是前半课软件陷入模拟的方案；VT-x 中 guest 可在 non-root ring 0 执行。
2. **“直接修改页表，所以能访问任何内存。”** 忽略了第二阶段授权；Dune 只能重排自己获准使用的资源。
3. **“sfence 之前新 PTE 完全不可能生效。”** 不准确。正确理解是需要相应同步，才能依赖规定的地址翻译效果。
4. **“Dune 兼容 Linux，所以任何指针都能原样传给 syscall。”** 系统调用仍按 HVA 解释参数；自己重排 GVA 后需处理视图差异，见课程资料 §4。
5. **“并发 GC 不需要暂停。”** 课堂最后一问明确说明，这里在主要扫描后暂停其他线程，完成 dirty-page 重扫与收尾。

## 6. 自测：用反例验证理解

<details><summary>guest 用户程序执行 csrr a0, scause，VMM 能否直接返回虚拟 scause？</summary>

不能一概模拟成功。VMM 必须查虚拟模式；guest user 本来无权执行该操作，应向 guest 内核表现权限异常。否则会破坏 guest 内核与用户程序的隔离。

</details>

<details><summary>guest 的直接映射 GVA=GPA 是否要求 GVA=HPA？</summary>

不要求。第二阶段 H 可以把 GPA 放到任意被授权的 HPA。guest 所见的恒等关系仍成立，真实物理布局可以不同。

</details>

<details><summary>有了 EPT，切换 guest 页表是否还必须由 VMM 合成一张影子表？</summary>

课堂讨论的硬件方案不需要这一软件合成步骤。guest 管第一阶段，硬件结合 EPT 翻译。VMM 仍需维护 EPT、处理有关退出与上下文，不能说监控器从此没有内存管理工作。

</details>

<details><summary>把所有系统调用都放行，为什么还不一定是安全的 null sandbox policy？</summary>

即使允许调用种类，也要检查参数不能使 Linux 替不可信代码访问或修改 runtime 的内存。论文的 null policy 仍做这项检查。

</details>

<details><summary>GC 发现某页 D=1，是否知道具体哪个对象、哪条指针被写了？</summary>

不知道。dirty bit 是页粒度的写入证据，只能缩小需要重新检查的范围，不能取代对象级可达性分析。并发结束条件也需另外保证。

</details>

<details><summary>某微操作从 81μs 变为 2μs，整个请求是否就快约 40 倍？</summary>

不是。请求中还有其他工作。论文相应端到端 HTTP request 从 454μs 降到 362μs，时间减少约 20%。这是局部优化与总成本的差别。

</details>

<details><summary>只改应用页表，让页 4 指向另一个 GPA，是否必然触发 VM exit？</summary>

不必然。若页表页本身可写，目标又有合法 EPT 映射，Dune 可直接使用硬件完成很多第一阶段操作。若新访问需要一个尚未存在的 EPT 项，模块才需要按 Linux 映射与权限处理这类退出。不能把 guest 内缺页和 EPT 缺项一律统计为同一条路径。

</details>

<details><summary>页 P 被标脏，重扫结果却没有新指针。哪一步出错了？</summary>

可能没有错误。改整数、设置状态位或者短暂写入后又覆盖，都可能让页变脏。D 位只说明这里有值得检查的写入，不保证检查会发现新边。见[扫描例子](#/c/mit-6.s081-2020/lec/lec19?v=notes&section=dirty-edge)。

</details>

## 7. 按问题回到课堂与论文

| 想回答的问题 | 中文译稿 | 课程资料 |
|---|---|---|
| guest 与真实 trap 如何对应 | [21:00–36:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t1260) | §2（硬件对照） |
| shadow 与 EPT 的差别 | [36:00–48:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t2160)、[69:00–72:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4140) | [§3.3](#/c/mit-6.s081-2020/lec/lec19?v=materials&section=gpa-pack) |
| 为什么保留进程环境而非启动一个 guest OS | [72:00–78:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4320) | §1、§3.2、§4 |
| 沙箱和 fork 的责任边界 | [84:00–90:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t5040) | §3.1、§5.1 |
| dirty bit 为什么有帮助，何时无收益 | [78:00–84:00](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t4680)、[96:00–97:28](#/c/mit-6.s081-2020/lec/lec19?v=draft&section=t5760) | §5.3、[§6.6](#/c/mit-6.s081-2020/lec/lec19?v=materials&section=gc-contrast) |

## 来源、版本与许可

- V19：Robert Morris，*Virtual Machines*，2020-11-16，课程所链视频 `R8obXHAIPY0`，97:28。时段按课程英文自动字幕定位，未逐句核听。分步图、页号与成本练习为编者推演。
- S19：MIT 6.S081 2020 [官方课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-vmm.txt)，课程网站标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。提纲的实验结果部分本片未展开，见课程资料 §6；不另做一份提纲译文。
- P19：Adam Belay 等，*Dune: Safe User-level Access to Privileged CPU Features*（OSDI 2012），本讲指定阅读。完整来源、版本和图表定位见课程资料页底；未确认论文与视频开放翻译许可，本文为自主提炼。
- xv6 的固定参考快照不是录课树，也不是 Dune 的实现版本；本讲未运行实验、未做性能复测。
