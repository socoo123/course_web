---
source: MIT 6.5840 Spring 2026 L15，课表署名 Upamanyu Sharma；l-ironfleet.txt；IronFleet（SOSP 2015）
license: 编者自主讲解；课程自有文字的 CC BY 3.0 US 证据与论文权利声明分别列于页底。论文未获公开全文中译许可。
status: 讲义 160 行与论文全部 17 页已读，论文逐页视觉核对；仅书面专题，无课堂视频、时间轴或问答实录；未运行 Dafny、证明器或实验。
---

# 验证：锁已经交还，为什么旧包还能造出第二把？

A 把锁交给 B，网络复制了移交消息。第一份很快到了，B 用完又把锁还给 A。很久以后，**那份副本才到 B**。B 看看自己两手空空，又认领一次。A、B 现在都认为自己持锁。

试着在每一步结束时只记一个数：持锁的节点数。它会经过 `1 → 0 → 1 → 0 → 1 → 2`。最后一步之前，这个数从没超限。想在最后一步发生**之前**指出危险，除了数人头还得记什么？

2026 L15 的书面讲义从 Raft 测试问起。这里用编者构造的锁重放贯穿「规格写得够不够」「每一步能否维持它」「系统最终会不会前进」。它不是对论文已验证系统的漏洞报告。

## 1. 通过测试、读过证明，为什么仍可能写错 Raft？

假设一份 Raft 实现通过所有现有测试，作者还认真读过论文安全性证明。仍然有三条缝隙：

1. **测试没有覆盖的执行。** 某次迟到回复恰好与换任期、快照恢复交错，可能从未发生过。
2. **协议与实现之间。** 论文比较 `(lastLogTerm,lastLogIndex)`，程序却只比较长度；协议证明没有覆盖这个程序。
3. **规格与需求之间。** 即使证明了日志一致，如果规格没约束客户端回复，它也可能允许服务在命令提交前就回复成功。

形式化验证的目标是建立一条可检查的连接：**在明确假设下，所有允许的实现执行，其外部行为都符合规格。** 它不是把测试多跑几轮，也不是把论文里的“显然”换成数学符号。

先区分四个对象：

| 对象 | 作用 | 仍可能有什么问题 |
|---|---|---|
| 规格 specification | 定义允许的行为 | 漏掉真正需要的保证，或假设不符合部署环境 |
| 实现 implementation | 实际执行状态更新和 I/O | 可能不满足规格，需要证明 |
| 证明 proof | 说明实现为什么符合规格 | 人写的证明可能错，应交给工具检查 |
| 验证工具 verifier | 检查证明义务 | 工具本身的可靠性属于信任边界 |

“证明不受信任”不是不用证明，而是不必仅凭作者声誉相信它。规格则无法靠“证明满足自己”保证符合用户意图。

## 2. 先用排序理解局部契约，再看它缺什么

讲义附带的插入排序示例具有两条独立后置条件：

- 输出序列有序；
- 输出与输入拥有相同的多重集合，即每个值的出现次数不变。

只写第一条，程序把所有元素改成零也可能满足“有序”。第二条补上“排序不能凭空改数据”的要求。这是**规格过弱**，不是验证工具推理失误。

再加一道更隐蔽的题。输入 `[2,4,1,4]`，输出 `[1,2,2,4]`，长度一样，去重后都是 `{1,2,4}`，而且已经有序。它究竟违反哪条契约？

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

<form class="rag-reel" id="verify-sort" tabindex="-1" aria-labelledby="verify-sort-title">
<div class="rag-toolbar">
<strong id="verify-sort-title">集合一样还不够，究竟要数什么？</strong>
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
<figure class="diagram" id="verify-sort-full" title="全图 · 交换保留每一个元素的重数"><img src="assets/diagrams/verify-sort.svg" width="456" height="406" alt="正确过程 2414、2144、1244；错误结果 1224，少一个 4。" /></figure>
<p><strong>交换保留每一个元素的重数</strong>前三行是把 1 向左移动的同一次插入。最后一行故意造错，集合没变，2 和 4 的个数却变了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="verify-sort-1" title="1 / 4　把内层游标放在 2"><img src="assets/diagrams/verify-sort-1.svg" width="456" height="406" alt="待插入的 1 位于下标 2。" /></figure>
<p><strong>把内层游标放在 2</strong>下标从 0 开始，前两个数 2、4 已有序。第三个元素 1 要插进去，末尾 4 先不动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="verify-sort-2" title="2 / 4　交换一次"><img src="assets/diagrams/verify-sort-2.svg" width="456" height="406" alt="1 移到下标 1，原来的 4 右移一格。" /></figure>
<p><strong>交换一次</strong>4 大于 1，交换后左边是 2，右段是 1、4。两段各自有序，但整个前缀尚未排好。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="verify-sort-3" title="3 / 4　再交换一次"><img src="assets/diagrams/verify-sort-3.svg" width="456" height="406" alt="1 移到最左，形成 1、2、4、4。" /></figure>
<p><strong>再交换一次</strong>2 也大于 1。交换后游标到 0，前三个数已排好，每个数的出现次数都没动。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="verify-sort-4" title="4 / 4　试一个骗得过集合的输出"><img src="assets/diagrams/verify-sort-4.svg" width="456" height="406" alt="最后一行红格是额外的 2。" /></figure>
<p><strong>试一个骗得过集合的输出</strong>把一个 4 改成 2，仍然有序、等长、同集合。多重集合检查能排除这个错误。</p>
</div>
</div>
</form>

具体数一遍，原先 `次数(1,2,4) = (1,1,2)`，坏输出变成 `(1,2,1)`。即使给规格再加一条“输出长度不变”，它也照样过关。

循环不变量承担归纳作用。外层循环维护已处理前缀有序、全数组元素多重集合不变；内层把待插入元素往前移动，还要维护左右区段有序及两段之间的大小关系。`pivoted` 就是在表达跨越分界的关系。交换操作保持多重集合，因此可以把一次局部交换接到最终置换性质上。

在图的第二步，`i=2, j=1`。`sorted(a[..j])` 看 `[2]`，`sorted(a[j..i+1])` 看 `[1,4]`。讲义的 `pivoted(a[..i+1],j)` 把下标 **不大于 j** 的值同 **大于 j** 的值比，实际要核的是 `2 ≤ 4` 和 `1 ≤ 4`，不是错误地要求 `2 ≤ 1`。这样内层仍有工作可做，归纳假设又足以接到下一次交换。

讲义是一个可阅读的示例，不能因见到 `ensures` 就声称已经在当前工具版本验证成功。这里也不把它扩展为编程作业。

Hoare 风格的基本问题是：

$$
\{P\}\ C\ \{Q\}
$$

在前置条件 $P$ 下执行代码 $C$，能否保证后置条件 $Q$？分布式系统还多出一个问题：**别人能在我的代码执行过程中做什么？** 单个函数的后置条件不会自动解释网络里并发的整段历史。

## 3. 三层结构：把两种难点分开证明

IronFleet 将系统组织成三层：

| 层 | 保留的内容 | 主要证明任务 |
|---|---|---|
| 高层规格 | 一个逻辑上集中的服务及其可见行为 | 人能审阅：这是否就是所需服务 |
| 分布式协议 | 各节点状态、消息、原子协议步 | 在丢包、重复、乱序等模型下仍符合高层规格 |
| 可执行实现 | 数组、堆、定长整数、字节编码、事件处理 | 每次实现动作确实实现了相应协议动作 |

协议层可以用无限精度整数、不可变序列及结构化消息，从而集中处理多数、历史和并发。实现层必须重新处理溢出、内存别名、序列化等被抽象掉的事情。

**Refinement（精化）不是“两个结构长得很像”。** 它要求每条低层执行都能对应到一条合法高层执行，并保留规定的外部观察。一次实现内部动作可能不改变抽象服务，这称为停顿步（stuttering）；论文也允许一个低层步对应多个高层步。

例如，保存 follower 的暂定日志，不一定改变抽象的已决定命令序列；一次批量决定则可能对应多个抽象操作。没有这些弹性，就会把实现细节错误地写进服务契约。

精化具有传递性，但要真正完成两段证明。只证明“实现忠实执行协议”不能救一个错误协议；只证明“抽象协议安全”也不能排除实现写错。论文中映射与原子性衔接的技术细节见[论文精读中的事件重排](#/c/mit-6.824-2021/lec/update-verification?v=materials&section=iron-reduction)。

### 让一条回包穿过三层

想象一个只存非负整数的读接口。协议写 `Value(5)`，线上约定用两字节大端表示。先不管共识，把收到的 `00 05` 当十六进制字节，自己算两遍。这个编码是教学假设，不是 IronFleet 的报文格式。

<form class="rag-reel" id="verify-refine" tabindex="-1" aria-labelledby="verify-refine-title">
<div class="rag-toolbar">
<strong id="verify-refine-title">服务器内部都是 5，调用者为什么可能看到 1280？</strong>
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
<figure class="diagram" id="verify-refine-full" title="全图 · 同一串字节，两种解释"><img src="assets/diagrams/verify-refine.svg" width="456" height="406" alt="实现发送 00 05，协议与规格均为 5，错误字节序却得到 1280。" /></figure>
<p><strong>同一串字节，两种解释</strong>正确解码是 0 乘 256 加 5。若把首字节当低位，结果就是 5 乘 256 加 0，端到端观察不再相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="verify-refine-1" title="1 / 4　从实现开始"><img src="assets/diagrams/verify-refine-1.svg" width="456" height="406" alt="最上层只有两个十六进制字节。" /></figure>
<p><strong>从实现开始</strong>实际接口先交给网络两个字节。协议结构体里的整数并不会自动穿过网络。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="verify-refine-2" title="2 / 4　解释成协议消息"><img src="assets/diagrams/verify-refine-2.svg" width="456" height="406" alt="从字节下接数字 5 的协议回包。" /></figure>
<p><strong>解释成协议消息</strong>按大端读成 5，才能与声称发出的结构化回复对应。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="verify-refine-3" title="3 / 4　再解释业务观察"><img src="assets/diagrams/verify-refine-3.svg" width="456" height="406" alt="协议回包与规格允许的读相接。" /></figure>
<p><strong>再解释业务观察</strong>若此时抽象寄存器为 5，规格允许这次读返回 5。还要核对这个结果属于哪一次请求。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="verify-refine-4" title="4 / 4　改一项接口约定"><img src="assets/diagrams/verify-refine-4.svg" width="456" height="406" alt="红括号标出端到端差异，反例为 1280。" /></figure>
<p><strong>改一项接口约定</strong>另一端若颠倒高低位，看到的是 1280。协议内部的整数没有坏，坏的是观察之间的连接。</p>
</div>
</div>
</form>

这也说明为什么要把客户端是否在证明内单列出来。若错误发生在未验证的客户端解码器，服务端字节仍可能完全符合论文的接口契约。先检查定理到底量化到哪一端。

## 4. 不变量：为什么要证明一个比目标更强的事实？

设状态为 $s$，初始状态集合由 $Init$ 定义，合法一步由 $Next(s,s')$ 定义。想用不变量 $Inv$ 推出安全目标 $Safe$，通常要证明：

$$
Init(s)\Rightarrow Inv(s),
$$
$$
Inv(s)\land Next(s,s')\Rightarrow Inv(s'),
$$
$$
Inv(s)\Rightarrow Safe(s).
$$

第一条排除错误初始化，第二条覆盖每种合法动作，第三条把辅助事实接到用户关心的性质。只检查第二条，甚至可能“证明”一个永远无法初始化的系统。

### 锁移交：只数持锁者还不够

设 A 把锁交给 B。若只维护“至多一个节点持锁”，A 清除持有标记后，系统看起来安全，却没有解释未来 B 为什么有权接管，也没有解释延迟旧包为什么不能让 A 再次接管。

更有用的归纳描述是：**当前有效的持有权，要么在唯一节点手中，要么由唯一有效的移交授权承载；旧移交消息不能重新生成持有权。** 这里的“唯一”是逻辑授权，不是网络中只能有一个物理包——重复包是模型允许的。

epoch、接收条件和已消费状态，负责把“旧消息还存在”与“旧消息还有效”分开。必须逐项证明初始化、授予、接收、重复接收都保持这个描述；讲义给出的析取式是在提示这种证明方向，而不是替代完整协议。

**反例：** A 已把 epoch 1 的锁交给 B，B 又在 epoch 2 把它交回 A。此时 epoch 1 的旧 Transfer 到达 B。若 B 仅判断“自己现在不持锁”，就重新接受，A、B 可能同时持锁。网络没有违反假设，缺的是协议对旧授权的约束。

<form class="rag-reel" id="verify-token" tabindex="-1" aria-labelledby="verify-token-title">
<div class="rag-toolbar">
<strong id="verify-token-title">如果网络留着两份包，要把授权也算成两份吗？</strong>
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
<figure class="diagram" id="verify-token-full" title="全图 · 数的是仍能生效的授权"><img src="assets/diagrams/verify-token.svg" width="456" height="406" alt="第 2 轮 A 持锁，延迟的第 1 轮包不能让 B 重新获得锁。" /></figure>
<p><strong>数的是仍能生效的授权</strong>从 B 回到 A 后，1 号移交的副本还能到达，却不能再授予一次。状态必须足以判断这一点。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="verify-token-1" title="1 / 4　起点只有一个持有人"><img src="assets/diagrams/verify-token-1.svg" width="456" height="406" alt="A 持有，B 空手，未产生在途授权。" /></figure>
<p><strong>起点只有一个持有人</strong>A 持有。暂不考虑新锁的创建与销毁，纸面模型只跟踪这一份权利。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="verify-token-2" title="2 / 4　交出后先让两个节点都空手"><img src="assets/diagrams/verify-token-2.svg" width="456" height="406" alt="A、B 都空手，两份消息属于同一轮。" /></figure>
<p><strong>交出后先让两个节点都空手</strong>A 已清除标记，第 1 轮授权在途。网络复制报文，并没有创造第二份不同的合法授权。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="verify-token-3" title="3 / 4　B 接收第一份"><img src="assets/diagrams/verify-token-3.svg" width="456" height="406" alt="B 持锁，副本仍在网络中但不再有效。" /></figure>
<p><strong>B 接收第一份</strong>B 成为持有人，第一轮授权已被消费。姗姗来迟的另一份仍是同一轮。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="verify-token-4" title="4 / 4　B 又把锁还给 A"><img src="assets/diagrams/verify-token-4.svg" width="456" height="406" alt="A 重新持锁，第一轮旧包来到 B 时不能生效。" /></figure>
<p><strong>B 又把锁还给 A</strong>略去第二轮的在途瞬间。若 B 只做空手检查，就会再次接受第一轮；还必须拒绝已消费的授权。</p>
</div>
</div>
</form>

**为什么弱条件无法做归纳？** 想象一个候选前态：A 持有，B 空手，且网络里有一份按当前接收规则仍可使 B 获锁的旧消息。它满足「持锁者不超过一个」，但从它出发一步就能破坏结论。即使正确协议根本走不到这个前态，单凭弱条件也排除不了它。加强后的不变量需要把「A 已持有」与「不会再有能生效的移交」关联起来。

| 要证明的步 | 持有者数变化 | 有效在途授权数变化 | 还要解释什么 |
|---|---:|---:|---|
| 初始 | 1 | 0 | 初始授予唯一 |
| 合法交出 | −1 | +1 | 目标与轮次确定，原持有人放手 |
| 第一次接收 | +1 | −1 | 只消费同一份授权一次 |
| 重复或过期消息 | 0 | 0 | 到达不等于有效，接收证据不会倒退 |

这里的计数是假设授权交接可被追踪的简化模型。若真的允许丢包，不能只数此刻物理在线的报文，还得说明授权依据留在哪里、是否能重发。论文 IronKV 用[可靠传输和在途所有权](#/c/mit-6.824-2021/lec/update-verification?v=materials&section=iron-delegation)处理相似问题。

### 同任期唯一 leader 也只是中间事实

Raft 的“同一任期最多一位 leader”并不推出“已经提交的命令永不丢失”。不同任期各有一个 leader，仍可能由于错误的选举资格丢掉旧提交历史。

这正对应 [2021 第 7 讲对投票资格的追问](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t0120)：多数相交只保证存在交点，还需要交点记住承诺、执行日志新旧检查和提交规则。验证时应把这些事实写成相互支持的不变量，而不是把“多数”当作万能理由。

## 5. 用两个反例定位是哪一段精化失败

### 5.1 忘记候选者日志资格

三副本 A、B、C。A 在当前任期创建 X，并持久复制到 A、B，X 已达到该情境下的提交条件。随后 A 不可达，C 缺少 X，却从自己和 B 获得选票。若 B 不检查候选者日志资格，C 可能让 B 删除 X，并在同一位置决定另一个命令。

<form class="rag-reel" id="verify-election" tabindex="-1" aria-labelledby="verify-election-title">
<div class="rag-toolbar">
<strong id="verify-election-title">同一任期始终只有一个 leader，日志也能出错吗？</strong>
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
<figure class="diagram" id="verify-election-full" title="全图 · 逐项查找被破坏的规则"><img src="assets/diagrams/verify-election.svg" width="456" height="406" alt="A、B 已有 X，缺 X 的 C 错获 B 投票，再使 B、C 出现 Y。" /></figure>
<p><strong>逐项查找被破坏的规则</strong>第 6 任期只有 A，第 7 任期只有 C。若缺少选举资格检查，两个唯一的领导者仍可写出冲突历史。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="verify-election-1" title="1 / 4　先固定已提交前提"><img src="assets/diagrams/verify-election-1.svg" width="456" height="406" alt="A、B 的同一槽位是 X，C 少这一项。" /></figure>
<p><strong>先固定已提交前提</strong>第 6 任期 A 是领导者，X 属于本任期并已在 A、B 持久复制，A 已确认多数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="verify-election-2" title="2 / 4　让缺项者发起选举"><img src="assets/diagrams/verify-election-2.svg" width="456" height="406" alt="C 向 B 请求选票，A 被隔离。" /></figure>
<p><strong>让缺项者发起选举</strong>A 不可达。假设 C 与 B 此前的日志前缀相同，C 缺尾项且并无更高的最后日志任期。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="verify-election-3" title="3 / 4　只删一条检查"><img src="assets/diagrams/verify-election-3.svg" width="456" height="406" alt="B 的错误选票让 C 获得多数。" /></figure>
<p><strong>只删一条检查</strong>B 在新任期尚没投别的票，若省略日志资格检查就可能投给 C。C 连自己共两票。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="verify-election-4" title="4 / 4　在同一索引改写"><img src="assets/diagrams/verify-election-4.svg" width="456" height="406" alt="B 和 C 的同一位置变为 Y，冲突显现。" /></figure>
<p><strong>在同一索引改写</strong>C 现在能把另一条 Y 复制到 B。不能从任期内唯一性推出跨任期保留。</p>
</div>
</div>
</form>

- 抽象协议已经漏掉资格检查：实现可能完全符合这个坏协议，失败发生在**协议 → 服务规格**。
- 协议写对了，但代码漏了检查：失败发生在**实现 → 协议**。

这只是隔离遗漏规则的编者反例，完整 Raft 规则与旧任期提交区别见 [L5 课程资料 §4](#/c/mit-6.824-2021/lec/lec05?v=materials)。

### 5.2 复制完全正确，却把别人的结果交给请求者

旧 leader 上的请求 X 占了尚未提交的索引 41；换主后索引 41 被 Y 覆盖并提交。旧节点恢复后如果只按 index 唤醒等待者，就可能把 Y 的结果交给 X。

这不必破坏 Raft 的日志安全性，失败的是服务层的请求—结果关联。高层规格若只规定“存在一条共同日志”，却不规定回复属于哪个请求，验证也未必能阻止这个错误。

所以验证的范围应以**观察到的服务契约**为界。请求身份与等待者竞态已在 [RSM 桥接的结果误投例](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-waiter)展开，本页把它们用作规格检查问题。

## 6. 安全性不靠网络变好，活性却需要条件

安全性说“不发生坏事”，例如两个节点不在同一日志位置应用不同命令。活性说“最终发生好事”，例如持续重试的请求最终得到回复。

一个永远不回复的服务可能没有错误回复。因此，允许停顿步的安全精化不会单独排除永远停顿。

| 执行情境 | 安全性问题 | 活性问题 |
|---|---|---|
| 所有消息永久丢失 | 不得凭空决定冲突值 | 通常无法保证完成 |
| 重传逻辑从不被调度 | 不得因缺确认误报成功 | 请求可能永远等待 |
| 网络恢复，但主循环总处理其他动作 | 协议状态可能一直合法 | 重传或选举动作饥饿 |
| 为避免整数溢出而停止推进 | 可以保住安全性 | 需要额外条件才能继续保证进展 |

IronFleet 把许多动作写成“条件满足就做，否则空操作”，使动作总可调用，再用轮转调度证明每类动作得到机会。**每类动作得到机会，不等于每次调用都能推进。** 还要证明所需消息、资格和时间条件最终到位。

<form class="rag-reel" id="verify-rotation" tabindex="-1" aria-labelledby="verify-rotation-title">
<div class="rag-toolbar">
<strong id="verify-rotation-title">每秒轮转 12 次，能否承诺一秒内送达？</strong>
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
<figure class="diagram" id="verify-rotation-full" title="全图 · 调度机会与传输结果分列"><img src="assets/diagrams/verify-rotation.svg" width="456" height="406" alt="四排各三步，前三次重发丢失，第四次成功。" /></figure>
<p><strong>调度机会与传输结果分列</strong>主循环每秒走 12 步，三类动作依次执行。假定始终有未确认包，四次重发仍可能全丢。这里仅让第四次成功。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="verify-rotation-1" title="1 / 4　第一轮"><img src="assets/diagrams/verify-rotation-1.svg" width="456" height="406" alt="第一排重发一次，但包丢了。" /></figure>
<p><strong>第一轮</strong>收包、计时、重发各一次。右边红叉表示这次发出的包未送达。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="verify-rotation-2" title="2 / 4　第二轮"><img src="assets/diagrams/verify-rotation-2.svg" width="456" height="406" alt="第二排又一次丢包。" /></figure>
<p><strong>第二轮</strong>即使有工作等待，调度器也只负责给机会，无法强迫网络送到。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="verify-rotation-3" title="3 / 4　第三轮"><img src="assets/diagrams/verify-rotation-3.svg" width="456" height="406" alt="三排重发均丢包。" /></figure>
<p><strong>第三轮</strong>至此 9 个主循环步中有 3 次重发，全丢仍符合轮转规则。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="verify-rotation-4" title="4 / 4　第四轮"><img src="assets/diagrams/verify-rotation-4.svg" width="456" height="406" alt="四次重发中仅最后一次送达。" /></figure>
<p><strong>第四轮</strong>最后一个绿点是假设恰好送到。改成第四个红叉，次数仍然相同。</p>
</div>
</div>
</form>

这里是自拟的严格轮转，不是对生产请求延迟的测量。若只承诺“无限次重发最终会送达”，任意长**有限**前缀都可以全丢，因而连前三次、前三百次全丢也不能推翻它。要从「最终」前进到「多久以内」，要加时间界和输入条件。

IronRSL 的进展定理需要最终同步的可用多数，以及调度、消息输入速率、时钟误差、资源等条件。IronKV 则证明可靠传输组件在公平网络及节点继续运行条件下最终交付消息。两者不是一句“网络公平就什么都能完成”，精确条件见[论文的 WF1 推进链和系统假设](#/c/mit-6.824-2021/lec/update-verification?v=materials&section=iron-wf1)。

## 7. 哪些承诺仍在信任边界内？

可信计算基（TCB）是接受结论时仍必须相信的部分；它与网络假设、活性前提有关，但不是同一个清单。

| 边界 | IronFleet 本文中的含义 |
|---|---|
| 规格与顶层定理 | 人必须确认它们确实表达所需服务和覆盖范围 |
| 执行入口与 I/O 接口 | 信任顶层主循环、UDP／原生接口契约及其连接 |
| 验证与运行工具链 | 信任 Dafny 及其验证依赖、编译链、.NET 运行时、Windows、硬件 |
| 网络环境 | 可丢失、重复、延迟、乱序；假定消息不被篡改、源地址可信，不是拜占庭模型 |
| 并发化论证 | 实现满足 reduction 结构条件经过机器检查；这些条件足以支持重排的论证在本文仍是纸面证明 |

最容易漏读的是最后一项。论文不是在假定真实网络执行天然原子；它约束每轮处理的 I/O 形状，再论证真实交错可以对应到原子协议步。**局部代码单线程也不等于整个分布式系统没有并发。** 具体限制见课程资料 §2。

本文系统没有验证崩溃后从磁盘恢复，也没有验证客户端库。IronRSL 有断网后的状态追赶，不代表已经包含 [2021 第 7 讲的快照与重启路径](#/c/mit-6.824-2021/lec/lec07?v=draft&section=t3420)。这不是术语差别：内存未丢失与进程重启丢失内存，是不同状态转换。

## 8. 把验证思路带回已有 RSM 阅读

下面是对现有契约的归纳整理，不是新的实验任务：

| 已有不变量或契约 | 形式化时应问什么 |
|---|---|
| 相同已提交前缀产生相同业务状态 | `DoOp` 的确定性是否写入前提？ |
| 结果必须属于本次提交 | 精化关系是否连接请求身份、应用命令和回复？ |
| 快照状态对应准确的应用前缀 | 抽象映射如何把压缩前、压缩后表示映射到同一历史？ |
| 恢复不能重新应用已含前缀 | 模型有没有真正包含 crash/restart，而非仅暂停节点？ |
| versioned Put 的条件与返回值 | 规格有没有区分服务器结果和 Clerk 的 `ErrMaybe`？ |
| 迁移后至多一组可服务 | 移交中的状态、旧配置消息和重复安装怎样保持不变量？ |

不要把 IronRSL 的 MultiPaxos 或 IronKV 的传输协议直接搬进实验。已有的 [RSM／分片桥接](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes)及实验说明仍决定接口与要求。

验证也有实际成本：需要设计能审阅的规格、发现足够强的不变量、控制自动求解器的搜索空间，并让优化重新满足精化关系。它换来的不是“以后不必思考”，而是每次改动都必须继续兑现原有证明义务。论文的工程代价与性能证据见课程资料 §6–§8。

## 9. 自测：判断缺的是哪条连接

<details><summary>排序规格只要求输出有序，验证成功是否说明排序正确？</summary>

不够。还须表达元素及重数保持等需求。满足弱规格不等于满足真正的排序契约。

</details>

<details><summary>所有可达状态满足“同任期最多一个 leader”，能否推出已提交历史永不丢失？</summary>

不能。跨任期需要日志资格、提交条件和历史保留等不变量。唯一 leader 是辅助事实，不是完整服务规格。

</details>

<details><summary>协议中用无限整数，代码用 uint64，是不是只改了性能？</summary>

不是。溢出可能改变序关系和身份，必须在实现精化中处理。停止推进可以避免溢出导致的安全问题，却会产生新的活性前提。

</details>

<details><summary>丢包时永远等待是否推翻安全性证明？</summary>

不一定。要看是否产生违规可见行为。等待可能符合安全性，却不满足活性；若该执行不满足活性定理的公平性／同步前提，也不能用它反驳有条件的进展结论。

</details>

<details><summary>IronRSL 能给落后副本传状态，是否可据此证明实验的快照重启正确？</summary>

不能。论文未覆盖崩溃恢复，状态追赶不等于磁盘保存、内存清空及重新初始化。实验还需保住状态与应用边界的一致性。

</details>

<details><summary>工具未能自动证明一个断言，是否已经找到程序反例？</summary>

未必。可能是程序或规格错误，也可能缺少辅助不变量、量词实例、必要的定义展开，或求解超时。未证明不能直接改写为已反驳。

</details>

<details>
<summary>模型允许永远丢弃全部移交包。归纳证明从未同时持锁，能否宣布锁服务可用？</summary>

不能。只证明互斥，连第一轮交接最终完成都得另证。即便允许重发，还要给网络和节点调度附加条件。[回看四次重发](#/c/mit-6.824-2021/lec/update-verification?v=notes&section=verify-rotation)。

</details>

<details>
<summary>如果在重启时把“已消费轮次”清成零，原来的证明要补在哪里？</summary>

先把重启加入合法动作，再证明这个动作不会放活旧授权。若旧消息能延迟到重启后，清零可能使归纳保持项直接失败；这不是把测试多跑几轮能替代的。[沿授权走一遍](#/c/mit-6.824-2021/lec/update-verification?v=notes&section=verify-token)。

</details>

## 引用与来源

- MIT 6.5840 Spring 2026 [课表](https://pdos.csail.mit.edu/6.824/schedule.html)：4 月 9 日 L15，署名 **Upamanyu Sharma**，标题 *Verification of distributed systems*；仅列[讲义](https://pdos.csail.mit.edu/6.824/notes/l-ironfleet.txt)、[IronFleet 论文](https://pdos.csail.mit.edu/6.824/papers/ironfleet.pdf)与课前 Question，未列 FAQ 或视频。本页自测是编者设计，不是课堂问答。
- 讲义首行是 `6.5840 2026 Lecture 15: Verification: IronFleet`，全文 160 行，包括末尾 `sort.dfy` 示例；讲义自身未另署作者，讲师归属取自课表。复用 2026-11-08 抓取快照，服务器 Last-Modified 为 2026-05-08，晚于课表日期，不能视为未经修改的上课当天原稿。
- 课程自有文字许可证据是 [2026 首页](https://pdos.csail.mit.edu/6.824/index.html)的 `rel="license"`，指向 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。本页重组、推导与反例由编者制作；该许可不延伸至论文。
- Chris Hawblitzel、Jon Howell、Manos Kapritsos、Jacob R. Lorch、Bryan Parno、Michael L. Roberts、Srinath Setty、Brian Zill，*IronFleet: Proving Practical Distributed Systems Correct*，SOSP 2015，[DOI](https://doi.org/10.1145/2815400.2815428)。全文及图表精读见[课程资料](#/c/mit-6.824-2021/lec/update-verification?v=materials)；本文 §3–§7 对照论文 §2–§5、§8。论文首页的个人／课堂复制条款不是公开全文中译授权，本页为自主学习讲解。
- 锁重放、字节序和调度数字均为编者的纸面反例。Raft 与 RSM 只用于比较证明责任；未重新审计实验源码或运行证明器。
