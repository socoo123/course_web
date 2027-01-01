---
source: 本讲英文自动字幕与课堂演示、xv6 book rev1 §4.6、固定 2020 参考源码
video: Lecture 8: Page Faults · 82:08
license: 自主中文学习笔记；教材译文与 MIT 许可见课程资料，视频未核实到明确再许可
status: 提炼机制、不变量、代价与自测；字幕全读但未逐句听音；未运行 xv6 或实验
---

# 第 8 讲 · 缺页以后，应该重试、复制，还是终止进程？

**shell 只想执行 `echo hi`，屏幕却停在 `scause=0xf`、`sepc=0x12a4`、`stval=0x4008`。你会给 `0x1000` 还是 `0x4000` 这页分配内存？**

课堂刚改过 `sbrk`：新地址已经承诺，物理页还没准备好。把[21:00 第一次失败](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1260)和[24:00 反汇编中的那条 sw](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1440)并排读。若只拿到这三项数值，还不足以判定一定该分配；先假定它确实是合法的堆访问，再拆开两个地址。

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

<form class="rag-reel" id="fault-retry" tabindex="-1" aria-labelledby="fault-retry-title">
<div class="rag-toolbar">
<strong id="fault-retry-title">两串地址都很小，究竟该补哪一页？</strong>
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
<figure class="diagram" id="fault-retry-full" title="全图 · 先遮住其中一列"><img src="assets/diagrams/fault-retry.svg" width="480" height="388" alt="左列记录要重试的指令，右列定位这条指令需要的数据。只修改右侧的翻译，左侧原路返回。" /></figure>
<p><strong>先遮住其中一列</strong>左列记录要重试的指令，右列定位这条指令需要的数据。只修改右侧的翻译，左侧原路返回。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-retry-1" title="1 / 4　算实际写地址"><img src="assets/diagrams/fault-retry-1.svg" width="480" height="388" alt="课堂反汇编是 sw s6, 8(a0)。本次 a0 指向新块头部，写的是偏移 8 处的四字节 size，不是给 0x12a4 写数据。" /></figure>
<p><strong>算实际写地址</strong>课堂反汇编是 sw s6, 8(a0)。本次 a0 指向新块头部，写的是偏移 8 处的四字节 size，不是给 0x12a4 写数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-retry-2" title="2 / 4　读三份线索"><img src="assets/diagrams/fault-retry-2.svg" width="480" height="388" alt="scause 的异常码 15 指向 store 页故障，stval 给出失败地址，sepc 给出故障指令。用户 PC 还要存进进程自己的陷入帧。" /></figure>
<p><strong>读三份线索</strong>scause 的异常码 15 指向 store 页故障，stval 给出失败地址，sepc 给出故障指令。用户 PC 还要存进进程自己的陷入帧。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-retry-3" title="3 / 4　只补这一页"><img src="assets/diagrams/fault-retry-3.svg" width="480" height="388" alt="确认是合法的懒分配空洞后，给 0x4000 这页安排清零的物理页 P 与适当权限。若映射失败，不能假装修好了。" /></figure>
<p><strong>只补这一页</strong>确认是合法的懒分配空洞后，给 0x4000 这页安排清零的物理页 P 与适当权限。若映射失败，不能假装修好了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-retry-4" title="4 / 4　重试而非跳过"><img src="assets/diagrams/fault-retry-4.svg" width="480" height="388" alt="在更新的翻译可用之后，回到 0x12a4 重做这条 sw，目标变成 P+8。多加 4 会让块头少一次初始化。" /></figure>
<p><strong>重试而非跳过</strong>在更新的翻译可用之后，回到 0x12a4 重做这条 sw，目标变成 P+8。多加 4 会让块头少一次初始化。</p>
</div>
</div>
</form>

**缺页异常不一定是程序错误，也可能是内核主动保留的工作入口。** 但相同的异常号也可能来自向只读内存写入。以下每个例子，都先问“这一次访问本应成功吗”，再问“如果该成功，正确的数据从哪里来”。

## 1. 一个共同模型：逻辑承诺与当前映射

把每个虚拟区域分成两层理解：

1. **逻辑层：** 地址是否属于进程？内容应该是什么？允许读、写、执行中的哪些操作？
2. **驻留层：** 内容现在有没有物理页？与谁共享？PTE 是否允许本次访问？

只有驻留层准备好了，普通指令才能直接完成访问。若尚未准备好，缺页处理器应先检查逻辑层，再决定能不能修复。

| 逻辑用途 | 暂时的页表状态 | 合法的异常响应 |
|---|---|---|
| 已申请但未触及的堆 | 无有效映射 | 分配清零页并映射 |
| 初始全零区域 | 指向共享只读零页 | 第一次写时分配私有零页 |
| fork 后的可写私有数据 | 只读共享，带 COW 元数据 | 写时复制，或在独占时恢复写权限 |
| 文件支持的区域 | 尚未驻留／已换出 | 按元数据定位内容并读入 |
| 禁止访问区域或禁止的写入 | 缺映射或权限不足 | 拒绝访问，不能自动“修好” |

这里最容易犯的错误，是把“没有有效 PTE”直接等同于“可以分配”，或把“只读”直接等同于“需要 COW”。**PTE 状态不是完整的内存语义。** 参见[中文译稿](#/c/mit-6.s081-2020/lec/lec08?v=draft) [06:00–12:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t0360)、[51:00–60:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t3060)、[72:00–78:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t4320)。

把三类 RISC-V **同步**页故障与访问类型对上：12 是取指，13 是读，15 是写或 AMO。它们说明卡在哪类访问，不说明是没有 PTE、保护不许、内容已换出，还是有意延迟分配。例如 `V=1, W=0` 既能描述暂时共享的私有数据，也能描述始终不准写的只读内容。别在看到 15 的那一刻就授予写权限。

## 2. 重试为什么可行，为什么不能把 PC 加四？

三个地址／原因信息各司其职：

| 信息 | 含义 | 课堂演示值 |
|---|---|---|
| `scause` | 为什么进入异常处理 | `0xf = 15`，写缺页 |
| `stval` | 访问哪个虚拟地址失败 | `0x4008` |
| `sepc`，随后保存到 trapframe `epc` | 哪条指令失败 | `0x12a4` |

故障指令尚未成功完成所需写入。内核补好它需要的映射，恢复原来的用户寄存器与 PC，硬件再执行这条指令，就能把用户程序的操作做完。具体演示定位见中文译稿 [24:00–30:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1440)。

这与 `ecall` 不同：系统调用服务已在内核里完成，返回时应该越过 `ecall`；所以固定 2020 `trap.c` 在系统调用分支把 `epc` 加四。缺页修复若也加四，会跳过应用原本想执行的 load/store，程序即使不崩溃，结果也可能悄悄错误。

同样不能混淆页起点与故障地址：

$$
\operatorname{page}(0x4008)=0x4000,\qquad
\operatorname{offset}(0x4008)=8.
$$

`PGROUNDDOWN` 去掉低 12 位的页内偏移；新建映射按页起点进行，原指令继续使用含偏移的 `0x4008`。页大小 4096 是字节数，`sbrk(n)` 的 `n` 也是字节数。

还可以用访问宽度做交叉检查：这里的 `sw` 写四字节，覆盖 `0x4008` 到 `0x400b`，整段都在同一页。若误把 `0x4008` 当作整页的起点，长度仍取 4096，最后一字节会落在 `0x5007`，跨到下一页。这是为什么“补一页”必须先把页首和偏移拆开。反过来，做**范围判断**时不能先把错误地址向下取整再和 `sz` 比较；同页内可能既有合法字节也有越界字节。见 [§4.6 的非整页增长例](#/c/mit-6.s081-2020/lec/lec08?v=materials&section=fault-byte-limit)。

## 3. Lazy 改变的是整个地址空间的不变量

基础 xv6 大体假定：用户内存范围内的普通页已由增长或装载路径分配。Lazy 改为：**范围可能合法，但内部允许存在未兑现的空洞。**

<form class="rag-reel" id="fault-holes" tabindex="-1" aria-labelledby="fault-holes-title">
<div class="rag-toolbar">
<strong id="fault-holes-title">malloc 申请的 4096 个单位，为什么会覆盖 16 页？</strong>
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
<figure class="diagram" id="fault-holes-full" title="全图 · 把两次打印放回堆区"><img src="assets/diagrams/fault-holes.svg" width="480" height="387" alt="以课堂的故障地址和参考分配器构造一段可核算的区间，只计新增的数据页。两端变实，中间仍能是合法空洞。" /></figure>
<p><strong>把两次打印放回堆区</strong>以课堂的故障地址和参考分配器构造一段可核算的区间，只计新增的数据页。两端变实，中间仍能是合法空洞。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-holes-1" title="1 / 4　先保留地址"><img src="assets/diagrams/fault-holes-1.svg" width="480" height="387" alt="按 RV64 上 16 字节的 Header 计算，4096 个单位是 65536 字节。从 0x4000 起，新的排他上界是 0x14000。" /></figure>
<p><strong>先保留地址</strong>按 RV64 上 16 字节的 Header 计算，4096 个单位是 65536 字节。从 0x4000 起，新的排他上界是 0x14000。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-holes-2" title="2 / 4　第一次写在起点附近"><img src="assets/diagrams/fault-holes-2.svg" width="480" height="387" alt="0x4008 落在第一格，补页后该页可用。上界不随每次补页再增加一次。" /></figure>
<p><strong>第一次写在起点附近</strong>0x4008 落在第一格，补页后该页可用。上界不随每次补页再增加一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-holes-3" title="3 / 4　另一次写在末尾附近"><img src="assets/diagrams/fault-holes-3.svg" width="480" height="387" alt="0x13f48 落在最后一格。按两次触及的模型，两个数据页已经够用，不要求夹在中间的 14 页全都存在。" /></figure>
<p><strong>另一次写在末尾附近</strong>0x13f48 落在最后一格。按两次触及的模型，两个数据页已经够用，不要求夹在中间的 14 页全都存在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-holes-4" title="4 / 4　撤销整个区间"><img src="assets/diagrams/fault-holes-4.svg" width="480" height="387" alt="只为实有的数据页执行相应释放，空洞没有可释放的物理页。页表本身占的页另计，不能由上图直接得出。" /></figure>
<p><strong>撤销整个区间</strong>只为实有的数据页执行相应释放，空洞没有可释放的物理页。页表本身占的页另计，不能由上图直接得出。</p>
</div>
</div>
</form>

### 第二次故障怎么会离第一次那么远？

在教材核对树 `user/umalloc.c:9–18,47–58,75–81` 中，`Header` 含一个指针和一个 `uint`。按 RV64 的 8 字节对齐，结构及其所在联合体占 16 字节。`morecore` 的最小 `nu=4096` 是**头部单位数**，不是字节数：

$$
4096 \times 16 = 65536 = 16 \times 4096.
$$

从 `0x4000` 起算，新增范围为 `[0x4000,0x14000)`。`0x4008` 在首格；`0x13f48` 到上界只差 `0xb8=184` 字节。若从大空闲块的**尾端**切出 12 个 Header 单位，新块头在 `0x14000−12×16=0x13f40`，它的 `size` 正好在 `+8`。这与第二个打印地址相容，但仅凭打印不能断定具体调用栈或申请参数。前者是课堂反汇编可定位的写入，后者是编者按参考分配器做的逆算。

还有一处容易混淆：参考版 `kernel/kalloc.c:74–80` 给刚取出的页填的是调试字节 `0x05`；`kernel/vm.c:229–251` 的常规增长路径另行清零。故“拿到页”与“给用户提供一页初始零内容”不能当作一个动作。

### 空洞改变了哪些旧约定？

因此，变化不是给 `usertrap` 添一个分支就结束。解除映射时要认识合法空洞；复制地址空间时不能假设每页都存在；收缩时只释放真实拥有的页；系统调用读写用户缓冲区，也要正确面对尚未分配的地址。

最后一点尤其容易漏掉：固定快照的 `copyin/copyout` 使用 `walkaddr` 在软件中翻译地址，再通过内核映射访问物理页。它们不等于用户 CPU 正好执行一条使用用户页表的 load/store，所以不能想当然地认为“只改用户缺页分支就自动覆盖内核复制”。这是源码阅读得到的实现提醒，课堂没有逐项实现这些边界。

课堂 `echo hi` 的三个阶段是很好的诊断链，而不是完整实验答案：

- 只延迟 `sbrk`：用户分配器第一次写新内存时 fault。
- 增加补页：访问向前推进，但回收遇到未映射页，旧断言失败。
- 允许演示中的空洞：命令成功，但地址检查、负数收缩等仍待完成。

再看 `kernel/vm.c:174–194,309–334`。原 `uvmunmap` 分别处理找不到末级表、找到了槽但 `V=0`、遇到非叶等错误；`uvmcopy` 又假定逐页存在。只在已经有末级表的同一小片地址里观察空洞，无法检验整段下级页表都没分配的情形。反过来，“允许有洞”也不能解释所有非叶项、重复映射和权限不符。课堂只修到眼前示例，见 [30:00 回收时的旧断言](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1800)、[33:00 不变量与负增长](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1980)。

详细过程见中文译稿 [21:00–36:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1260)。完成实验时直接使用 [lazy 实验说明](#/c/mit-6.s081-2020/lab/lazy?v=zh)和[实验指导](#/c/mit-6.s081-2020/lab/lazy?v=guide)，本页不复制测试与任务清单。

### 补上的一定是一张全新的页吗？

对于本来应读出零的 BSS，另一种设计从一开始就提供有效只读映射，而不是留空洞。这样第一次读无需缺页，第一次写才异常。比较 [36:00 可执行文件为什么不存满零](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t2160) 和 [39:00 共享后分开](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t2340)。

<form class="rag-reel" id="fault-zero" tabindex="-1" aria-labelledby="fault-zero-title">
<div class="rag-toolbar">
<strong id="fault-zero-title">读三个零、改一个字节，为什么不能直接给零页开写？</strong>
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
<figure class="diagram" id="fault-zero-full" title="全图 · 把“全零”当成一种内容"><img src="assets/diagrams/fault-zero.svg" width="480" height="387" alt="三页起初可共享同一个只读物理页。第一次写 B 才需要让它拥有与 A、C 不同的物理内容。" /></figure>
<p><strong>把“全零”当成一种内容</strong>三页起初可共享同一个只读物理页。第一次写 B 才需要让它拥有与 A、C 不同的物理内容。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-zero-1" title="1 / 4　只读共享"><img src="assets/diagrams/fault-zero-1.svg" width="480" height="387" alt="即使虚拟页 A、B、C 不相邻，其中的任意同偏移字节仍可由 Z 提供。读不需要复制。" /></figure>
<p><strong>只读共享</strong>即使虚拟页 A、B、C 不相邻，其中的任意同偏移字节仍可由 Z 提供。读不需要复制。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-zero-2" title="2 / 4　写请求被截住"><img src="assets/diagrams/fault-zero-2.svg" width="480" height="387" alt="若绕过这一步在 Z 上直接写，三页的同一位置就全变了。只读 PTE 把原本合法的私有写入变成可处理的异常。" /></figure>
<p><strong>写请求被截住</strong>若绕过这一步在 Z 上直接写，三页的同一位置就全变了。只读 PTE 把原本合法的私有写入变成可处理的异常。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-zero-3" title="3 / 4　为 B 单独准备零页"><img src="assets/diagrams/fault-zero-3.svg" width="480" height="387" alt="新页 Y 在写入发生前必须与 Z 内容一致。这里只需置零，不必从磁盘读取一份初始内容。" /></figure>
<p><strong>为 B 单独准备零页</strong>新页 Y 在写入发生前必须与 Z 内容一致。这里只需置零，不必从磁盘读取一份初始内容。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-zero-4" title="4 / 4　重试写入 6"><img src="assets/diagrams/fault-zero-4.svg" width="480" height="387" alt="B 的第 8 字节变为 6，其余字节仍是零。A 和 C 不变；此后 B 页内其他普通合法写入不必每次都陷入。" /></figure>
<p><strong>重试写入 6</strong>B 的第 8 字节变为 6，其余字节仍是零。A 和 C 不变；此后 B 页内其他普通合法写入不必每次都陷入。</p>
</div>
</div>
</form>

## 4. COW 的两条正确性约束

**约束一：仍然共享的可写数据，任何一方都不能绕过复制直接修改。** 所以 fork 后父子双方都需要收回相应写权限；真正只读的页则保持原保护，不能因为发生写异常而开放写入。

**约束二：只要还有使用者，物理页就不能回到空闲链表。** 所以引用计数关联的是物理页，而不是某个进程是否还有孩子。

<form class="rag-reel" id="fault-cow" tabindex="-1" aria-labelledby="fault-cow-title">
<div class="rag-toolbar">
<strong id="fault-cow-title">孩子第一次写完，能马上给父进程恢复写权限吗？</strong>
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
<figure class="diagram" id="fault-cow-full" title="全图 · 给教材的父子图多添一个孩子"><img src="assets/diagrams/fault-cow.svg" width="480" height="405" alt="同一虚拟地址的三条映射起初指向 A。图中 C1 已取得 B，但 A 还被 P 和 C2 共同依赖。" /></figure>
<p><strong>给教材的父子图多添一个孩子</strong>同一虚拟地址的三条映射起初指向 A。图中 C1 已取得 B，但 A 还被 P 和 C2 共同依赖。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-cow-1" title="1 / 4　共享时先收回写权限"><img src="assets/diagrams/fault-cow-1.svg" width="480" height="405" alt="假定这是一张本来允许私有写入的数据页。三条 PTE 都不能直接写 A，同时保留可识别的 COW 语义。" /></figure>
<p><strong>共享时先收回写权限</strong>假定这是一张本来允许私有写入的数据页。三条 PTE 都不能直接写 A，同时保留可识别的 COW 语义。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-cow-2" title="2 / 4　C1 写 9"><img src="assets/diagrams/fault-cow-2.svg" width="480" height="405" alt="复制完整页给 B，C1 的映射转向 B 并重试写入。A 仍是 7，引用数从 3 变 2。此时让 P 直接写 A 会伤及 C2。" /></figure>
<p><strong>C1 写 9</strong>复制完整页给 B，C1 的映射转向 B 并重试写入。A 仍是 7，引用数从 3 变 2。此时让 P 直接写 A 会伤及 C2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-cow-3" title="3 / 4　C2 退出"><img src="assets/diagrams/fault-cow-3.svg" width="480" height="405" alt="撤销 C2 的引用后 A 的计数才到 1。它还属于 P，不能放回空闲链表，也不必远程修改 P 的页表。" /></figure>
<p><strong>C2 退出</strong>撤销 C2 的引用后 A 的计数才到 1。它还属于 P，不能放回空闲链表，也不必远程修改 P 的页表。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-cow-4" title="4 / 4　P 以后写 4"><img src="assets/diagrams/fault-cow-4.svg" width="480" height="405" alt="若能安全确认这是可写来源的 COW 映射且已独占，P 可复用 A、恢复写权限再重试。B 上的 9 不受影响。" /></figure>
<p><strong>P 以后写 4</strong>若能安全确认这是可写来源的 COW 映射且已独占，P 可复用 A、恢复写权限再重试。B 上的 9 不受影响。</p>
</div>
</div>
</form>

用三个进程的小例子检验理解：父 P 与两个孩子 C1、C2 都引用物理页 A，计数为 3。C1 第一次写入时得到副本 B，B 的计数为 1，A 的计数降为 2。此时不能把 P 的 A 映射直接恢复为可写，因为 C2 仍依赖 A。若随后 C2 退出，A 的计数降为 1，P 将来写入时就可以在确认独占后恢复写权限，无需再复制。

这也解释了为什么“复制后立即把父页设为可写”只适合教材和课堂的两使用者示意。一般实现可以只更新故障进程的映射，把其他映射留待其将来访问时处理。

RSW 中的一位可以标识 COW；引用计数则通常另有按物理页索引的元数据。两者回答的是不同问题：前者说**这项映射为什么只读**，后者说**这份物理内容还有多少使用者**。课堂问答见中文译稿 [48:00–60:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t2880)。

RSW 是 PTE 的第 8、9 位，不要与第 6、7 位的 A、D 混淆。即使把两位都拿来编码计数，也只有四种状态；而同一物理页可能经过多次 `fork` 产生更多引用。更重要的是，各条 PTE 记录的是各自映射，不能把其中某个局部副本自然当成全局计数。若系统还有通过内核别名写入用户缓冲区的路径，也要追问：那次写是否会触发同样的用户 store 异常？不受用户 PTE 约束的写入者同样必须维护隔离。

## 5. 按需策略何时赚，何时只是把成本后移？

下面是编者用于比较的简化模型，不是课堂测量。设申请了 $N$ 页，实际首次触及其中 $K$ 页；每页分配与初始化成本为 $A$，每次缺页额外成本为 $F$，先忽略共同的元数据成本：

$$
T_{\text{eager}}\approx NA,\qquad
T_{\text{lazy}}\approx K(A+F).
$$

Lazy 在这个模型下减少总工作，需要 $(N-K)A>KF$。如果最终每页都会使用，异常成本可能使总工作增加，但仍可能缩短 `sbrk` 或 `exec` 的前期停顿。**响应更快、总 CPU 工作更少、峰值内存更低，是三个不同指标。**

取 `N=16`，单位成本 `A=3`、`F=5`。访问两页时，立即方案付 48，惰性方案付 16；访问六页时两者都是 48；如果全触及，则惰性方案付 128。这个临界点只说明哪一侧的**总工作量**较小，没有预测一次交互的响应时间。

COW 同理，把立即复制的 $N$ 页，换成实际写入时才复制的若干页。fork 后马上 exec 时，未写的页可以直接解除共享，这正是常见收益来源。零页则进一步利用“初始内容完全相同”，让大量只读零内容只需一个物理副本。

以课堂四页 shell 为起点，沿 [§4.6 的两条 fork→exec 历史](#/c/mit-6.s081-2020/lec/lec08?v=materials&section=fault-old-image) 逐项数旧数据副本，注意不要把建立页表的成本也一并删掉。

代价问答见中文译稿 [42:00–45:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t2520)；fork/exec 动机见 [45:00–48:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t2700)。不要用课上口头的 trap 指令数量估计代替性能测试。

## 6. 物理内存不是无限的：装入、替换与后备内容

按需分配承诺的是地址空间，不是无限 RAM。物理内存不足时，简单实验可能终止进程；更完整系统可以选择牺牲页，把需要保留的内容保存到后备存储，再复用物理页。

换出是否便宜，要看该页内容能否从别处恢复。干净的文件页可以直接丢弃、将来重读；修改过的内容必须有保存安排。LRU 试图保留近期可能再次使用的页，但 PTE 的 A 位只是一条访问线索，必须配合清除、采样或 Clock 等策略才能近似“最近”。D 位描述修改，不直接描述访问冷热。

<form class="rag-reel" id="fault-sample" tabindex="-1" aria-labelledby="fault-sample-title">
<div class="rag-toolbar">
<strong id="fault-sample-title">哪一页最久没用过？把时间线压缩成两位再看</strong>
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
<figure class="diagram" id="fault-sample-full" title="全图 · 问 A、D 能回答什么"><img src="assets/diagrams/fault-sample.svg" width="480" height="396" alt="图中点表示访问，右边是观察到的位。甲读两次、乙写一次；只给你 A 位，你看不出它们的先后与频次。" /></figure>
<p><strong>问 A、D 能回答什么</strong>图中点表示访问，右边是观察到的位。甲读两次、乙写一次；只给你 A 位，你看不出它们的先后与频次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-sample-1" title="1 / 4　建立共同的起点"><img src="assets/diagrams/fault-sample-1.svg" width="480" height="396" alt="用课堂的简化采样模型，三页起初都干净。清 A 并完成所需的翻译同步，开始同一个观察窗口。" /></figure>
<p><strong>建立共同的起点</strong>用课堂的简化采样模型，三页起初都干净。清 A 并完成所需的翻译同步，开始同一个观察窗口。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-sample-2" title="2 / 4　观察前半段"><img src="assets/diagrams/fault-sample-2.svg" width="480" height="396" alt="20 ms 读甲，42 ms 写乙。两项的 A 都置一，乙另有 D=1。清 A 不是清除需要保留的脏内容。" /></figure>
<p><strong>观察前半段</strong>20 ms 读甲，42 ms 写乙。两项的 A 都置一，乙另有 D=1。清 A 不是清除需要保留的脏内容。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-sample-3" title="3 / 4　观察后半段"><img src="assets/diagrams/fault-sample-3.svg" width="480" height="396" alt="85 ms 又读了一次甲。窗口结束时，甲与乙的 A 都还是 1，位本身不记录最后一次访问的时间。" /></figure>
<p><strong>观察后半段</strong>85 ms 又读了一次甲。窗口结束时，甲与乙的 A 都还是 1，位本身不记录最后一次访问的时间。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-sample-4" title="4 / 4　比较候选页"><img src="assets/diagrams/fault-sample-4.svg" width="480" height="396" alt="丙在窗口内未见访问且干净。若能由可靠后备副本恢复，复用它的页框通常不用先写出；仅凭 A=0 不够作此判断。" /></figure>
<p><strong>比较候选页</strong>丙在窗口内未见访问且干净。若能由可靠后备副本恢复，复用它的页框通常不用先写出；仅凭 A=0 不够作此判断。</p>
</div>
</div>
</form>

这是假定硬件按课堂模型维护访问位的教学序列。若存在别名，还要问这一位属于哪条 PTE；一项为零不能直接证明同一物理页未曾经别处访问。换出与复用的先后见 [§4.6 的单页框示例](#/c/mit-6.s081-2020/lec/lec08?v=materials&section=fault-swap)，再回看 [66:00 干净与脏的选择](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t3960)、[69:00 采样窗口](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t4140)。

VMA 则回答另一类问题：这个合法虚拟范围对应何种后备对象、哪个文件偏移、什么权限？因此即使 PTE 尚未有效，内核仍有足够信息装入正确内容。相关讨论见中文译稿 [60:00–78:00](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t3600)；教材较短的概括见[课程资料 §4.6](#/c/mit-6.s081-2020/lec/lec08?v=materials)。

<form class="rag-reel" id="fault-vma" tabindex="-1" aria-labelledby="fault-vma-title">
<div class="rag-toolbar">
<strong id="fault-vma-title">访问 0x9123，为什么要从文件 0x3000 开始读？</strong>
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
<figure class="diagram" id="fault-vma-full" title="全图 · 先对齐页，再找文件"><img src="assets/diagrams/fault-vma.svg" width="480" height="398" alt="假设一个可读区域自 0x8000 起，映射文件从 0x2000 开始的三个完整页。两排是对应关系，不是 MMU 直接访问磁盘。" /></figure>
<p><strong>先对齐页，再找文件</strong>假设一个可读区域自 0x8000 起，映射文件从 0x2000 开始的三个完整页。两排是对应关系，不是 MMU 直接访问磁盘。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="fault-vma-1" title="1 / 4　找描述而非猜数据"><img src="assets/diagrams/fault-vma-1.svg" width="480" height="398" alt="0x9123 没有有效 PTE。查区域记录可知此处允许读且内容来自文件；不能像新申请的堆那样直接交一张零页。" /></figure>
<p><strong>找描述而非猜数据</strong>0x9123 没有有效 PTE。查区域记录可知此处允许读且内容来自文件；不能像新申请的堆那样直接交一张零页。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="fault-vma-2" title="2 / 4　算文件里的页首"><img src="assets/diagrams/fault-vma-2.svg" width="480" height="398" alt="虚拟页首为 0x9000，在区域内偏移 0x1000。将它加到文件起点 0x2000，得到应该装入的整页起点。" /></figure>
<p><strong>算文件里的页首</strong>虚拟页首为 0x9000，在区域内偏移 0x1000。将它加到文件起点 0x2000，得到应该装入的整页起点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="fault-vma-3" title="3 / 4　取得正确的初始内容"><img src="assets/diagrams/fault-vma-3.svg" width="480" height="398" alt="从文件 0x3000 处读入物理页框 P。本例假设文件足够长、读取成功，不把文件偏移当作物理地址。" /></figure>
<p><strong>取得正确的初始内容</strong>从文件 0x3000 处读入物理页框 P。本例假设文件足够长、读取成功，不把文件偏移当作物理地址。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="fault-vma-4" title="4 / 4　重试用户访问"><img src="assets/diagrams/fault-vma-4.svg" width="480" height="398" alt="把 0x9000 接到 P，权限服从区域描述。重试读 P+0x123，恰为文件中的 0x3123 那个字节。" /></figure>
<p><strong>重试用户访问</strong>把 0x9000 接到 P，权限服从区域描述。重试读 P+0x123，恰为文件中的 0x3123 那个字节。</p>
</div>
</div>
</form>

对齐映射的文件页首偏移是 `文件起点 + (故障虚拟页首 − 区域起点)`。图中 VMA 假设从 `0x8000` 到 `0xb000`，文件至少长到 `0x5000`，因此最后一页也完整。若第一次故障是可执行文件入口的**取指**，还需确认这一区域允许执行，入口取自 ELF 而非固定为零。课堂的地址 0 是示意，不是通用 ABI；见 [60:00 第一次取指](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t3600)、[72:00 映射文件的一段](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t4320)、[75:00 VMA 与共享的边界](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t4500)。

Mmap 还涉及 private/shared、同步和写回语义。课堂最后的相关问答有明确的不确定性，不应从中推导出“不同 fd 就不能共享”或“所有映射都回写”。本讲先掌握 VMA 与按需装入的关系，精确接口规则由后续实验定义。

## 7. 自测

<details><summary>scause=15、stval=0x4008、sepc=0x12a4，应在哪个地址建立映射？应返回到哪里？</summary>

若内核确认该访问合法，映射虚拟页起点 `0x4000`；恢复到故障指令 `0x12a4` 重试。不能映射 `0x12a4` 所在页来解决这次数据访问，也不能简单把 PC 加四。

</details>

<details><summary>低于 p->sz 的写缺页，都能靠 kalloc 解决吗？</summary>

不能。地址还可能落在 guard page 或真正只读区域；已映射但无写权限也不是“缺一页内存”。必须依据区域用途与本次访问权限判断。

</details>

<details><summary>父子共享一页，只把子进程改成只读是否足够？</summary>

不够。父进程仍能直接修改共享物理页，破坏子进程应该看到的 fork 快照。双方相关映射都必须受到 COW 写入控制。

</details>

<details><summary>父进程退出了，为什么“孩子还活着”不是引用计数的完整替代？</summary>

同一页可能被多个孩子、后代或其他合法映射引用；某个孩子也可能已经复制或解除该页。进程亲属关系不等于某个物理页的实际引用关系。

</details>

<details><summary>先读共享零页，随后写其中一个字节，应该复制几页？其他虚拟页的零内容会变吗？</summary>

读可以直接使用共享零页；首次写只需为目标虚拟页准备一个独立零页，再完成该写入。其他映射继续读原来的共享零页，不变。

</details>

<details><summary>申请 1000 页、最终全部写入，lazy 一定减少总执行时间吗？</summary>

不一定。没有省掉最终的物理分配，却增加了首次访问异常开销；它仍可能改变启动时延和各阶段内存使用，不能把这些收益混成“总工作必定更少”。

</details>

<details><summary>A 位一直是 1，能据此断定这页刚刚被使用吗？</summary>

不能。它可能很久前被设置后就没清过。需要知道观察窗口及清除策略，才有“近期是否访问”的意义；它也不直接给出精确访问次序。

</details>

<details><summary>为什么修改 panic 之前，先要说清楚内核的不变量？</summary>

因为有些 panic 对应真正损坏，有些只是新设计允许的状态。Lazy 使未触及的合法区域可以没有物理页，但并不使任意无效页表、错误权限或重复映射都变成合法状态。

</details>

<details><summary>9. 合法堆访问第一次缺页，分配失败，能否原样 sret 让它自己再试？</summary>

若映射和资源状况没有改变，原指令将再次故障，不能保证前进。课堂简化策略是终止；更完整的系统可能回收或换出别的页，取得资源后再恢复。见 [18:00 内存不足出现在哪一刻](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t1080)、[81:00 换页也能服务 lazy](#/c/mit-6.s081-2020/lec/lec08?v=draft&section=t4860)。

</details>

<details><summary>10. 怎样区分“从未兑现的零页”和“上次写入 7 后被换出的页”？</summary>

有效位可以同为零；区别须由区域描述、后备对象及相关元数据提供。前者可以给零，后者必须恢复 7。只盯着 PTE 就可能静默丢数据。

</details>

## 继续学习

先完成 [lazy 实验](#/c/mit-6.s081-2020/lab/lazy?v=zh)，重点解释自己每处修改如何适应“合法空洞”。COW 是后续实验主题；本讲先建立共享、写入与释放的约束，不把概念板书当成完整实现。

需要复习页表结构时看[第 4 讲笔记](#/c/mit-6.s081-2020/lec/lec04?v=notes)；需要复习进入内核与返回路径时看[第 6 讲笔记](#/c/mit-6.s081-2020/lec/lec06?v=notes)。公共工具链和教材介绍见[公共资料](#/c/mit-6.s081-2020)。

官方提纲末尾还列出分布式共享虚拟内存、TLB 的 global/ASID/大页管理，以及 Linux 的若干演变，但本片没有展开这些部分；不要把提纲项目当成已覆盖的课堂内容。教材第 4 章其余部分（包括 §4.7 与习题）由[第 6 讲课程资料](#/c/mit-6.s081-2020/lec/lec06?v=materials)承载。

## 引用与版本

- **V8：** Frans Kaashoek，*6.S081 Fall 2020 Lecture 8: Page Faults*，[本讲录像](https://youtu.be/KSYO-gTZo0A)，82:08。时间链接定位中文译稿的阅读窗口，不代表逐句核音。
- **B4.6：** Russ Cox、Frans Kaashoek、Robert Morris，[xv6 book rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，2020-08-31，§4.6，印刷页 46–47；已看第 48 页确认 §4.7 边界。MIT 许可与全节翻译在课程资料。
- **O8：**[官方提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-pgfaults.txt)，课程网站 CC BY 3.0 US 范围内用于核对；文本保留旧标题“6.828 2016”，历史 URL 的当前快照不保证与录课时相同。没有另行重复翻译提纲。
- **X2020：**[xv6-riscv 固定提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)。核对 `kernel/trap.c`、`kernel/vm.c`、`kernel/kalloc.c`、`kernel/sysproc.c`、`kernel/exec.c`、`kernel/riscv.h`、`user/umalloc.c` 的相关位置；是参考快照，不是视频工作树或实验分支。
- 图解、分配器尾部逆算、三进程推演、成本与文件区间例均为编者推导。演示地址属于课堂构建；未运行 xv6 或实验测试。录像没有已核实的再许可，教材 MIT 许可单独附在资料页。
