---
source: MIT 6.824 Spring 2021 L4，Frans Kaashoek；完整英文自动字幕、l-vm-ft.txt、vm-ft-faq.txt 与 VMware FT 指定论文
license: 课程自有讲义沿用课程网站 CC BY 3.0 US；本页为自主组织的中文学习笔记，外链论文不据此取得全文翻译许可。
status: 按原片板书、全部英文字幕与指定论文整理。图解为手推示例，未核音或复现论文实验。
---

# L4：主机已经算出 11，为什么不准发？

一个只会加一的服务，初值 10。你按一次，收到 11。主机断电，备机很快接管。你再按一次，**又收到 11**。这是同一条回复在网络上重传，还是第二个请求真的把 10 加成了 11？

先假定你能辨认请求编号，两个回复确实对应两次先后完成的请求，没有别人写这个计数器。这样，第二个 11 就是一份故障证据。等读到[拿掉日志箭头的板书](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s4596)时，试着指出第一台机器本应拦住哪条消息。

## 1. “两台机器都在算”离容错还差什么

在本讲的模型里，P、B 是不同宿主机上的主、备虚拟机。计算正常直到某一方停止；网络可能中断，失联者也可能仍活着。虚拟机监控器遵守协议，默认共享存储能提供可靠的原子仲裁。两机同时因同一个软件错误崩溃、整座机房断电或一方故意伪造消息，不能靠这对副本兜底。先分开三类风险：

| 边界 | 必须回答的问题 | VMware FT 的主要工具 |
|---|---|---|
| 输入进入计算 | 两边是否会做出相同状态变化？ | 相同起始状态、确定性重放、控制非确定性 |
| 结果离开计算 | 外界看到结果后，剩余副本能否解释这个结果？ | Output Rule 与输出日志边界 |
| 服务权发生转移 | 是否有两个实例同时自由对外服务？ | 共享存储上的原子仲裁、失败者停止 |

这三件事互不替代。完美重放不能阻止两个失联副本各自接新请求；唯一主机也不保证它具有已确认的状态；备机收到了一些日志，也不保证原主机已经把回复送到客户端。

从[两种复制路线](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s0917)开始做个选择：把十亿个数清零，可以传更新后的整块内存，也可以告诉另一台机器“用相同边界执行清零”。前者传状态，后者传操作。但若任务改成接收十亿个外部测量值，那些数据本身不能靠重算省掉。VMware FT 在机器层采取后一条路：Linux 和应用都运行两遍，正常时[只有左边发出真实回复](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s1968)。

## 2. 把“相同状态”写成可证明的命题

设状态转移函数为：

$$
S_{i+1}=F(S_i,e_i).
$$

如果 $F$ 确定，且 $S_0^P=S_0^B$，两边看到相同的有序事件序列，就可以用归纳证明：

$$
\forall i,\quad S_i^P=S_i^B.
$$

这里的 $i$ 是**同一逻辑执行点**，不是同一墙上时钟时刻。备机可以稍晚到达这个点，不能要求两边在任意物理时刻的内存都相同。

VMware FT 把 guest 的 CPU、内存和虚拟设备执行看作状态机。普通加法、分支等确定性步骤由备机重新执行；需要记录的是不能由旧状态唯一推导的输入、事件、结果，以及协议需要的控制边界。它并不把每条 x86 指令逐条发送。

### 同样的事件顺序仍可能不够

例如客户机维护一个租约计时器。续约消息与定时器中断相邻到达：

- 主机先处理续约，再处理到期中断，认为旧持有者仍有效；
- 备机先处理到期，再处理续约，可能认为租约已失效。

两边都“收到了续约和中断”，仍可能进入不同状态。更微妙的是，即使事件顺序一样，注入到不同指令位置也可能改变中断处理时读到的内存。因而机器级复制需要控制**事件相对于指令流的位置**。

先把中断处理程序缩到只做一件事：记下当前 x。两边执行同一段先加后减的程序，中断也都收到一次。

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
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

<form class="rag-reel" id="irq-gap" tabindex="-1" aria-labelledby="irq-gap-title">
<div class="rag-toolbar">
<strong id="irq-gap-title">最后都回到 10，中途会留下不同证据吗？</strong>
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
<figure class="diagram" id="irq-gap-full" title="全图 · 加减抵消不了观察。"><img src="assets/diagrams/irq-gap.svg" width="456" height="406" alt="中断先后差一条指令，最终变量相同但记录不同。" /></figure>
<p><strong>加减抵消不了观察。</strong>左列在递增和递减之间递交中断；右列故意晚递交一次。右列是一条错误重放路径。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="irq-gap-1" title="1 / 3　先加一。"><img src="assets/diagrams/irq-gap-1.svg" width="456" height="406" alt="两列先从十变为十一。" /></figure>
<p><strong>先加一。</strong>相同初值、相同运算，两个寄存器都得到 11。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="irq-gap-2" title="2 / 3　在这里插进一次观察。"><img src="assets/diagrams/irq-gap-2.svg" width="456" height="406" alt="左边记下十一，右边已经减为十。" /></figure>
<p><strong>在这里插进一次观察。</strong>主机读取到 11，备机越过了本应暂停的位置，先做了减法。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="irq-gap-3" title="3 / 3　核对整个状态。"><img src="assets/diagrams/irq-gap-3.svg" width="456" height="406" alt="两个最终记录分别是十一和十。" /></figure>
<p><strong>核对整个状态。</strong>备机的处理程序读取 10。两边最后 x 确实相同，但保存的观察值不同，下一条分支就可能分叉。</p>
</div>
</div>
</form>

续约与到期的例子来自 2021 课表所链讲义，课堂未完整展开；DMA 导致的另一类输入可见性竞争见[课程资料 §4](#/c/mit-6.824-2021/lec/lec04?v=materials)。

加减与中断是编者拆解。回到现场：[第一条记录写有 100、I、data](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s3888)，[下一条把位置换成 200](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s3979)。备机要知道可以安全重放到哪里，而不是努力和主机跑得一样快。

<form class="rag-reel" id="lag-fence" tabindex="-1" aria-labelledby="lag-fence-title">
<div class="rag-toolbar">
<strong id="lag-fence-title">备机快一倍，能先冲过 100 吗？</strong>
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
<figure class="diagram" id="lag-fence-full" title="全图 · 盯住第二根尺。"><img src="assets/diagrams/lag-fence.svg" width="456" height="406" alt="主机、备机接收边界与执行进度分列，备机按已知边界逐段推进。" /></figure>
<p><strong>盯住第二根尺。</strong>横轴只代表逻辑位置。自拟一刻：主机已运行到 200，第二个边界消息正在路上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lag-fence-1" title="1 / 3　收到第一条。"><img src="assets/diagrams/lag-fence-1.svg" width="456" height="406" alt="主机到二百，备机只知第一个中断，执行到八十。" /></figure>
<p><strong>收到第一条。</strong>B 执行到 80，知道应在 100 注入 I1。再快也不能无视后续消息，从 100 直接跑向未知区域。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lag-fence-2" title="2 / 3　下一条抵达。"><img src="assets/diagrams/lag-fence-2.svg" width="456" height="406" alt="接收边界为二百，已执行到一百。" /></figure>
<p><strong>下一条抵达。</strong>B 的客户机刚推进到 100，接收端已知道位置 200 应注入 I2。接收和执行不必同时完成。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lag-fence-3" title="3 / 3　按点交付。"><img src="assets/diagrams/lag-fence-3.svg" width="456" height="406" alt="两边在相同逻辑位置处理了相同中断。" /></figure>
<p><strong>按点交付。</strong>B 运行确定性区间，再在指定位置处理 I2。日志暂时空了，就等下一个边界。</p>
</div>
</div>
</form>

另一种输入藏在一条指令里。若主机读时钟得 221，备机到了同一位置，应该[直接填入 221](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s4219)，而非再读自己的时钟猜一个结果。

### 单 vCPU 不是单线程

单处理器 VM 仍能运行多线程操作系统。关键是任意时刻只有一个客户机指令流运行，线程切换也属于可重放的执行。多 vCPU 下，即使每个线程都正确加锁，谁先拿到锁仍可能不同；“没有数据竞争”不等于“两次执行完全确定”。

## 3. 对外回复是一项不能随便撤回的承诺

定义 $K(o)$ 为：为了重现输出 $o$ 之前的状态与执行边界，备机必须拥有的完整日志前缀。

一个简洁的不变量是：

$$
\text{已对外发出 }o\ \Rightarrow\ \text{备机已确认 } K(o).
$$

这里的前缀必须包括论文要求的**输出操作日志项**，不能只到最近一个输入。它告诉备机不能过早离开重放模式；详细原因见课程资料 §2。

可以把三个进度分开理解：

1. **主机已执行到哪里**：主机本地计算可能领先。
2. **备机已收到哪里**：日志已经进入备机缓冲区，可以确认。
3. **备机已重放到哪里**：客户机执行可能还落后于接收进度。

Output Rule 约束的是外部输出与第 2 项之间的关系；备机接管前再把第 3 项推进到所需边界。它不是“主机每执行一条指令都等备机”，也不是“备机必须先算完回复”。

<form class="rag-reel" id="release-reply" tabindex="-1" aria-labelledby="release-reply-title">
<div class="rag-toolbar">
<strong id="release-reply-title">日志到了、回复获准、客户看到，是同一刻吗？</strong>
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
<figure class="diagram" id="release-reply-full" title="全图 · 沿折线找放行条件。"><img src="assets/diagrams/release-reply.svg" width="456" height="406" alt="P 接收请求后把日志送给 B，等确认回到 P 再发送十一。" /></figure>
<p><strong>沿折线找放行条件。</strong>FT 暂缓的是实际网络输出。图中把必要日志压成一支箭头，包含外部输入、相关事件和输出项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="release-reply-1" title="1 / 4　计算可以领先。"><img src="assets/diagrams/release-reply-1.svg" width="456" height="406" alt="主机局部结果为十一，外部路径封闭。" /></figure>
<p><strong>计算可以领先。</strong>P 已算出 11，先把业务回复留在虚拟设备这一侧。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="release-reply-2" title="2 / 4　日志进入 B。"><img src="assets/diagrams/release-reply-2.svg" width="456" height="406" alt="备机缓冲收到日志，主机未收到确认。" /></figure>
<p><strong>日志进入 B。</strong>备机监控器现在已经有重放所需信息。P 还没听到确认，不能单靠猜测解除限制。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="release-reply-3" title="3 / 4　确认返回。"><img src="assets/diagrams/release-reply-3.svg" width="456" height="406" alt="确认箭头从 B 回到 P，P 可以放行。" /></figure>
<p><strong>确认返回。</strong>ACK 表示完整前缀已收到。B 可尚未执行到该位置，确认也不证明客户端看到了任何东西。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="release-reply-4" title="4 / 4　最后才是发送。"><img src="assets/diagrams/release-reply-4.svg" width="456" height="406" alt="放行十一时，B 的执行状态可能仍是十。" /></figure>
<p><strong>最后才是发送。</strong>即使刚发完 P 就失效，B 在获准接管并完成重放后也能解释第一次的 11；新请求才从 11 加到 12。</p>
</div>
</div>
</form>

[对照板书里两根方向相反的线](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s4725)：横着回来的是副本 ACK，向下穿过主机 FT 的才是发给客户的输出。ACK 是主机解除限制的依据，不是客户的回执。

### 用最小故障例检验规则

初值 10，客户端请求加一：

| 主机故障位置 | 客户端可能已看到 11 吗？ | 备机可以是什么状态？ |
|---|---|---|
| 必要日志尚未收到或确认 | 按规则不可以 | 可能还不知道请求，或已收到但确认未返回 |
| 确认已返回，输出尚未发出 | 没有看到该次输出 | 已具备重放到输出点的信息，执行本身可能落后 |
| 输出已离开主机 | 可能看到 | 必须仍能重建与 11 相容的执行 |

错误方案是“先回复，再异步复制”：客户端已经看到 11，备机接管却只剩 10。以后再加一得到 11，历史倒退就暴露了。

推理默认当前备机仍存活且日志仍在；两台 VM 同时丢失内存，不在这个双机内存日志机制的单故障保证内。这里的日志不是自动等价于两份落盘日志。

## 4. 能重建结果，不等于知道结果送达了几次

考虑两个从备机视角不可区分的执行：

- 主机获得确认，**发送前**崩溃；
- 主机获得确认，**发送后**崩溃。

备机拥有相同日志，却不知道客户端是否已经收到最后一个输出。Output Rule 解决状态不能遗忘，不能消除这个最后时刻的信息缺口。

<form class="rag-reel" id="same-evidence" tabindex="-1" aria-labelledby="same-evidence-title">
<div class="rag-toolbar">
<strong id="same-evidence-title">备机知道自己发了 ACK，还缺哪一位信息？</strong>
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
<figure class="diagram" id="same-evidence-full" title="全图 · 两个故障点只差一次发送。"><img src="assets/diagrams/same-evidence.svg" width="456" height="406" alt="P 在发送前后分别故障，B 观察到的日志相同。" /></figure>
<p><strong>两个故障点只差一次发送。</strong>假定没有新日志告诉 B 发送结果。两条历史在 B 留下的证据完全相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="same-evidence-1" title="1 / 3　历史甲。"><img src="assets/diagrams/same-evidence-1.svg" width="456" height="406" alt="确认后尚未发送。" /></figure>
<p><strong>历史甲。</strong>必要日志已经确认，P 还没发出 11 就崩溃，客户此刻看不到结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="same-evidence-2" title="2 / 3　历史乙。"><img src="assets/diagrams/same-evidence-2.svg" width="456" height="406" alt="确认后发出网络包才崩溃。" /></figure>
<p><strong>历史乙。</strong>P 把 11 送到外面，接着崩溃；可能已经有人收到这次回复。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="same-evidence-3" title="3 / 3　只能根据手里的证据行动。"><img src="assets/diagrams/same-evidence-3.svg" width="456" height="406" alt="两种历史在 B 合流，缺少一次送达与否的证明。" /></figure>
<p><strong>只能根据手里的证据行动。</strong>不补发可能漏掉甲，补发可能重复乙。输出规则保证恢复状态，不负责让任意接收者只看一次。</p>
</div>
</div>
</form>

因此需要把三层“重复”分开：

- **网络包重复**：同一 TCP 连接中的重复序号数据可被 TCP 去重。
- **设备 I/O 重发**：论文对特定未完成块 I/O 保证重复执行相容，见课程资料 §4。
- **业务请求重发**：客户端新发一次“账户扣款”，是否与前一次同一逻辑请求，由业务协议决定；不能靠 TCP 自动证明恰好一次业务效果。

对照[确认丢失](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t4800)与[重复回复和旧主复活](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t5280)两组问答。开头如果根本无法区分回复属于哪一个请求，看到两个 11 就不再足以证明状态倒退。

## 5. 超时是怀疑，仲裁才授予独立服务权

超时只产生怀疑：没有消息可能因为崩溃，也可能因为网络慢或分区。FT 因此不把“怀疑对方”直接等同于“我可以独立服务”。

对**同一轮、两个合法参与者**的仲裁，原子 test-and-set 的作用可抽象为：

$$
\#\{\text{成功获得 go-live 资格的参与者}\}\le 1.
$$

注意这个不变量依赖几个前提：仲裁服务本身提供可靠的原子语义；双方都遵守胜负结果；不能在旧实例仍可能回来争夺时随意清零标志。

### 为什么单独做“读 0，然后写 1”不行

P 读到 0，B 也读到 0；P 写 1，B 也写 1。双方都会以为自己先取得资格。需要原子化的是“判断并占有”，不是仅保证一次读或一次写完整。它与 [L2 的检查并领取](#/c/mit-6.824-2021/lec/lec02?v=notes) 是同一种推理形状，只是仲裁位置换到了共享服务。

<form class="rag-reel" id="flag-once" tabindex="-1" aria-labelledby="flag-once-title">
<div class="rag-toolbar">
<strong id="flag-once-title">原来的主机也要参加竞选吗？</strong>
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
<figure class="diagram" id="flag-once-full" title="全图 · 把“判断再置位”看成一次操作。"><img src="assets/diagrams/flag-once.svg" width="456" height="406" alt="日志通道中断，备机原子置位成功，原主机停止。" /></figure>
<p><strong>把“判断再置位”看成一次操作。</strong>两边均能到达同一共享服务。为与课堂原主胜出的图形成对照，这里让备机先到。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="flag-once-1" title="1 / 3　都只是怀疑。"><img src="assets/diagrams/flag-once-1.svg" width="456" height="406" alt="主备失联，标志仍为零。" /></figure>
<p><strong>都只是怀疑。</strong>日志通道断开，P 想停止记录、B 想停止重放。两者都没有自动获得独立服务资格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="flag-once-2" title="2 / 3　B 先到。"><img src="assets/diagrams/flag-once-2.svg" width="456" height="406" alt="标志变一，B 取得独立服务资格。" /></figure>
<p><strong>B 先到。</strong>仲裁器在同一个不可分割的步骤中观察到旧值 0 并写入 1。资格给 B，还不能省去日志重放。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="flag-once-3" title="3 / 3　P 后到。"><img src="assets/diagrams/flag-once-3.svg" width="456" height="406" alt="原主发现标志已置位，不能继续独立服务。" /></figure>
<p><strong>P 后到。</strong>原主只能观察到已占用，必须停止。若 P 先到，结局正好相反。</p>
</div>
</div>
</form>

看[课堂的 flag 从 0 到 1](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s2240)。若连共享存储也联系不上，不允许把无回复当胜出；这时是牺牲可用性来守住唯一性。

### 可用性不是凭空增加的

| 情形 | 协议必须如何处理 |
|---|---|
| 一方崩溃，另一方能访问仲裁 | 幸存者可取得资格，完成必要接管流程 |
| 两方存活但互相失联，均可访问仲裁 | 只能有一个胜者，失败者停止 |
| 无法访问仲裁 | 不能未经授权 go live，等待恢复 |
| 仲裁结果迟到 | 迟到不能被解释成“默认胜出” |

默认设计原本就依赖同一共享存储来访问虚拟磁盘，所以作者认为使用它仲裁没有增加新的存储依赖。但这不证明共享存储不会故障，也不等于已经给出了一个无单点的完整存储系统。

## 6. 恢复服务，与恢复冗余，是两次完成

故障后的幸存者可以先继续服务，此时却只有一份活的执行。新的故障可能造成全部执行丢失，因此还要创建新备机。

重建需要：选择合适宿主机 → 得到一致运行状态 → 建立日志通道和主备角色 → 恢复受控复制。原实例的清理也属于生命周期正确性，不能只操作一个标志位。

<form class="rag-reel" id="again-two" tabindex="-1" aria-labelledby="again-two-title">
<div class="rag-toolbar">
<strong id="again-two-title">第一次成功切换后，什么时候才不怕再坏一台？</strong>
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
<figure class="diagram" id="again-two-full" title="全图 · 两次完成，两个时刻。"><img src="assets/diagrams/again-two.svg" width="456" height="406" alt="故障前两份，切换后一份，补出新备机才有两份。" /></figure>
<p><strong>两次完成，两个时刻。</strong>让刚才的 B 胜出。不同横行是不同时刻，只统计承担服务和复制的 VM，不画已经退出的实例。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="again-two-1" title="1 / 3　两份执行。"><img src="assets/diagrams/again-two-1.svg" width="456" height="406" alt="P 到 B 的日志流正常。" /></figure>
<p><strong>两份执行。</strong>原 P 服务，原 B 收日志并重放；可以承受其中一台宿主机停止。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="again-two-2" title="2 / 3　客户又能访问。"><img src="assets/diagrams/again-two-2.svg" width="456" height="406" alt="只有一个幸存 VM。" /></figure>
<p><strong>客户又能访问。</strong>B 在处理完必要历史后独立服务。如果它也停止，尚无第三份运行状态接手。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="again-two-3" title="3 / 3　再次受保护。"><img src="assets/diagrams/again-two-3.svg" width="456" height="406" alt="原来的 B 给新备机送日志。" /></figure>
<p><strong>再次受保护。</strong>克隆一致状态、建立日志通道、处理旧实例，才有一对新的合法参与者。</p>
</div>
</div>
</form>

和[课堂按相反胜负结果重画的修复图](#/c/mit-6.824-2021/lec/lec04?v=draft&section=s3227)比较：谁赢可以不同，先有一份、再补到两份的风险窗口却相同。

状态转移和复制状态机由此自然结合：启动时复制状态，稳态传送事件和必要结果。故障检测、日志追赶、克隆暂停与冗余重建是不同的耗时，不应该合并为一个“切换时间”。论文中的具体数值与机制见课程资料 §3。

**资源约束也会进入正确性之后的可用性分析。** 备机太慢，接收缓冲最终会满；主机不得无限丢弃复制信息，只能减速或停止。大量日志积压还会延长接管前的重放时间。备机的计算资源不是免费的闲置摆设。

## 7. 从 VM-FT 带走什么，进入 Raft 时又要补什么

VM-FT 的优势是透明：不必改应用和客户机 OS。代价是必须处理整个机器界面的细节，理解网络、磁盘、时钟、中断，且论文中的 VM 只能单 vCPU。

应用层 RSM 把边界缩小，例如只复制键值操作和必要状态。它通常更容易控制确定性，也不用重放全部内核执行；但应用必须参与协议。两种路线没有统一的“永远更快”，取决于状态大小、输入量、重放成本和副本间延迟。

接下来的 Raft 会把这里外包给共享仲裁的主机选择问题，转向多副本、任期与多数派；还需要处理日志新旧、故障后持久化状态等问题。**不要把 VMware 的一个标志位直接泛化为任意数量副本的选举算法。** 2021 课堂提到的 Lab 2/3/4 编号属于当年课程，本学习路线采用独立的 2026 实验版本。

## 8. 自测

### 备机收到日志就回 ACK，此时尚未执行。主机放行输出是否一定错？

<details><summary>展开答案</summary>

不一定。在论文模型中，只要备机已拥有完整必要日志，包含输出边界，并且接管前完成相应重放，就能满足输出一致性。若 ACK 只表示收到了不完整输入，或接管时直接跳过待重放日志，则不成立。

</details>

### 备机运行得更快，提前执行到未知事件之后，能否等主机消息到来再补中断？

<details><summary>展开答案</summary>

不能。晚交付中断可能已经改变程序行为。正常重放不能越过尚未确定的事件边界；“落后”首先是逻辑执行约束，不只是希望两台机器速度相似。

</details>

### 主备都失联但都能访问仲裁，是否选原来的主机更安全？

<details><summary>展开答案</summary>

本协议不靠原角色猜测谁应该赢，而依靠原子仲裁。原主机与备机都必须遵守同一规则。备机若胜出，还需完成日志重放；原主机若失去资格，必须停止。

</details>

### 清零仲裁位以后旧主机恢复，为什么可能出错？

<details><summary>展开答案</summary>

一个旧实例可能把新一轮的空闲标志当成自己取得资格的机会。单次 test-and-set 的互斥证明没有覆盖跨轮次身份和生命周期。课堂要求确保旧实例真正终止清理；更一般系统需要明确处理旧领导者与过期授权。

</details>

### 所有线程都加锁，为什么仍不自动得到多核确定性重放？

<details><summary>展开答案</summary>

正确加锁只限制允许的交错，不保证每次都是同一种交错。两个合法执行可以让不同线程先取得锁，再产生不同后续状态。必须复制足够的并发顺序，或换一种复制状态的方式。

</details>

### “应用性能只下降不到 10%”能否推导“任意网络服务都只下降不到 10%”？

<details><summary>展开答案</summary>

不能。表 1 是特定应用与基线下的测量；表 2 的高输入吞吐测试受到日志链路明显影响，且副本间往返会进入输出延迟。要同时看吞吐、延迟、日志带宽、执行落后和重建时间。

</details>

### 迁移：P 已经发出 11，B 收到的输出项之后还有一条定时器记录。能重放到 11 就丢掉下一条吗？

<details><summary>展开推理</summary>

不能。输出项说明至少要到哪里，论文的接管步骤是消费完已收到的日志，再退出重放模式。也不能把收到的定时器改用本地时钟随意重放。若定时器关联新输出，每一条外部输出在正常复制时都有自己的确认门槛。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–12:00 | [主机消失了，还是心跳没到？](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t0000) |
| 12:00–29:00 | [把状态搬过去，还是把执行重演一遍？](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t0720) |
| 29:00–54:00 | [主备能同时接管吗？](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t1740) |
| 54:00–74:00 | [执行中断、时钟与非确定性](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t3240) |
| 74:00–82:00 | [回复发出去之前，备机要走到哪里？](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t4440) |
| 82:00–93:00 | [性能数据与课后故障追问](#/c/mit-6.824-2021/lec/lec04?v=draft&section=t4920) |

## 引用与来源

- MIT 6.824 Spring 2021 L4 [讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-vm-ft.txt)与 [FAQ](http://nil.csail.mit.edu/6.824/2021/papers/vm-ft-faq.txt)，均完整读取。讲义首行保留“2020 Lecture 4”，其 2021 课表链接和 Last-Modified 单独存档；不以文件标题替换当前学期。
- Daniel J. Scales、Mike Nelson、Ganesh Venkitachalam，[*The Design of a Practical System for Fault-Tolerant Virtual Machines*](http://nil.csail.mit.edu/6.824/2021/papers/vm-ft.pdf)。完整阅读 PDF 1–10 页、正文 §1–§7 及 §8 参考目录；图 1–4、表 1–2 已查看对应 PDF 页面。引用该文的设计和测量，不代表独立复现实验。
- Frans Kaashoek，*Lecture 4: Primary-Backup Replication*，2021-02-25，视频 ID `gXiDmq1zDq4`，全部 2484 条英文自动字幕；按课堂顺序的讲解与问答见[中文译稿](#/c/mit-6.824-2021/lec/lec04?v=draft)。原片画面与字幕对读，未核音。
- [课程网站](http://nil.csail.mit.edu/6.824/2021/)的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)适用于课程自有内容；外链论文未确认全文再利用授权，本讲课程资料采用自主精读。图解为编者独立绘制。
