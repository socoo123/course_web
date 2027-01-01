---
source: Jeffrey Dean、Sanjay Ghemawat，MapReduce: Simplified Data Processing on Large Clusters，OSDI 2004，pp. 137–149
status: 已阅读 PDF 全部 13 页；自主中文精读覆盖 §1–§8 与附录 A，核对 Figure 1–4 和 Table 1；非全文译文。
license: 论文未核实到允许全文翻译的明确许可；本页为自主讲解和阅读定位，不沿用 MIT 课程网站 CC 许可。
---

# MapReduce 论文中文精读

**先看论文图 3 的两列：关掉备份，作业多跑了 392 秒；中途杀掉 200 个 worker 进程，却只多跑 42 秒。** 后一种故障听上去更严重。读到实验时，试着解释：为什么只剩几项工作的时候，空闲机器再多也不一定有用？

## 1. 阅读地图与核心问题（§1，PDF 第 1 页）

很多大数据任务本身并不复杂：统计词频、提取链接、构建倒排索引。难点在于输入过大，必须把计算分配到许多机器；而分区、调度、数据移动和故障处理会淹没原本简单的应用逻辑。

论文的主要贡献是把两件事结合起来：**受限但有用的编程模型**，以及能在大量普通机器上运行的**自动并行与容错实现**。阅读时不要只记住 Map、Reduce 的函数名，还要看接口限制如何帮助运行时恢复故障。

| 原文章节 | 本页关注点 | 阅读优先级 |
|---|---|---|
| §2 | 编程接口与能表达的任务 | 必读 |
| §3.1–§3.3 | 数据路径、调度状态、故障语义 | Lab 1 核心 |
| §3.4–§3.6 | 局部性、任务粒度、长尾 | 必读 |
| §4 | 分区、局部合并、副作用与可观测性 | 理解能力边界 |
| §5 | 性能实验及其比较条件 | 学习怎样评价系统 |
| §6–§8、附录 A | 使用经验、设计位置与接口串联 | 扩展阅读 |

页码以本项目保存的 13 页 PDF 为准；印刷页码为 137–149。图下的数字和标注区分论文实测与编者例子。排序、地址表、抽颜色和平均数均是用来检验论文条件的微例。

## 2. 编程模型：把同键数据聚在一起（§2，PDF 第 2–3 页）

应用先提供 Map，把一条输入映射成零个或多个中间键值对。运行时将所有相同中间键对应的值归组，然后调用 Reduce，生成输出值。论文的抽象类型是：

$$
\begin{aligned}
\operatorname{map}(k_1,v_1)&\to\operatorname{list}(k_2,v_2),\\
\operatorname{reduce}(k_2,\operatorname{list}(v_2))&\to\operatorname{list}(v_2).
\end{aligned}
$$

论文允许一次 Reduce 产生零个或多个值，并通过迭代器读取输入值，以免要求所有值同时驻留内存。2026 Go 实验接口更简单：`reducef(key, values)` 返回一个字符串，`values` 是字符串切片。二者主题相同，API 不相同。

词频例子及应用函数的讲解见[三个文件的板书](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s3195)和[现场画出两个函数的边界](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s3585)。阅读论文时要抓住接口边界：应用的 Reduce 只看一个键的值，不负责去其他 worker 搜索遗漏数据；**把完整输入交给它，是运行时的责任**。

### 任务、分区与函数调用

设有 $M$ 个输入 split、$R$ 个 Reduce 分区：

- 一个 Map 任务处理一个 split，通常产生许多键值对。
- 每个中间键按分区函数送入一个 Reduce 分区；默认可用 `hash(key) mod R`。
- 一个 Reduce **任务**负责一个分区，它可能对许多不同键分别调用 Reduce **函数**。

不同键可以落到同一分区；相同键必须落到同一分区。分区解决“发给谁”，分区内排序/归组解决“哪些值属于同一个键”，两者不能互相替代。

### 模型能表达什么

§2.3 给出的例子包括：匹配行筛选、URL 访问计数、反向链接图、主机词向量、倒排索引和分布式排序。可以用“选什么作为中间键”来理解它们：倒排索引用词作键、文档 ID 作值；反向链接图用被链接页面作键、来源页面作值。

排序尤其容易误读。每个分区内部有序，不保证把各分区按编号拼接后全局有序。论文的全局排序使用按键范围划分的分区；哈希分区不能直接提供这个保证。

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

<form class="rag-reel" id="range-sort" tabindex="-1" aria-labelledby="range-sort-title">
<div class="rag-toolbar">
<strong id="range-sort-title">两个文件各自有序，接起来为什么倒退了？</strong>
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
<figure class="diagram" id="range-sort-full" title="全图 · 切口处再比一次"><img src="assets/diagrams/range-sort.svg" width="456" height="406" alt="两边各自有序，最左桶的最大键四大于第二桶的最小键一。" /></figure>
<p><strong>切口处再比一次</strong>输入是 4、1、3、2。我们打算先读分区 0 的文件，再读分区 1 的文件。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="range-sort-1" title="1 / 4　取余分区"><img src="assets/diagrams/range-sort-1.svg" width="456" height="406" alt="四个数字按奇偶送往两边。" /></figure>
<p><strong>取余分区</strong>把对 2 取余作为分区号。偶数进 0 号文件，奇数进 1 号文件，相同数字一定在一起。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="range-sort-2" title="2 / 4　各自排序"><img src="assets/diagrams/range-sort-2.svg" width="456" height="406" alt="两个分区内部都已排序。" /></figure>
<p><strong>各自排序</strong>两边输出分别是 2、4 和 1、3。分区内部没有一对相邻数字违反升序。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="range-sort-3" title="3 / 4　拼起来再读"><img src="assets/diagrams/range-sort-3.svg" width="456" height="406" alt="红色标出跨文件的逆序四到一。" /></figure>
<p><strong>拼起来再读</strong>读完第一个文件最后的 4，下个文件的第一个数却是 1。归组正确不代表拼接有序。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="range-sort-4" title="4 / 4　改成范围分区"><img src="assets/diagrams/range-sort-4.svg" width="456" height="406" alt="范围切在二和三之间，拼接得到一二三四。" /></figure>
<p><strong>改成范围分区</strong>小于等于 2 的键全给左边，其余给右边。局部排序后，所有左键都不大于任何右键。可见关键还在边界的选法。</p>
</div>
</div>
</form>

这只证明**有序**，还没有保证**均衡**。若大部分样本都落在一个很窄的范围，等宽的区间会让一台机器独自承担长尾；论文的排序实验先采样键，再据此选分界。

## 3. 一次作业的数据路径（§3.1–§3.2，Figure 1，PDF 第 3–4 页）

论文把管理者称为 master；2026 实验称为 coordinator。以下用“协调器”描述角色，但不把两套实现混为一谈。

Figure 1 的基本流程已在[课堂对 Figure 1 的逐笔解释](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s3645)中随课堂解释；这里补足论文中的精确定义：库将输入拆成 split，中间结果划分为 $R$ 个区域并报告位置与大小；Reduce 数据放不进内存时用外部排序。每个 Reduce 分区生成一个最终文件，作业完成后库调用返回。后续作业可直接使用这 $R$ 个文件，不必合并成单个大文件。

**协调器主要传元数据，不中转全部中间数据。** 若所有数据都先汇聚到协调器，它就会成为网络与内存瓶颈。

协调器为每个任务维护空闲、进行中、已完成的状态，以及非空闲任务的 worker 身份；对完成的 Map 还维护各 Reduce 分区的数据位置。由于 Map 与 Reduce 之间存在多对多关系，论文实现的中间位置状态规模为 $O(MR)$，调度决策数量为 $O(M+R)$。

<form class="rag-reel" id="mr-directory" tabindex="-1" aria-labelledby="mr-directory-title">
<div class="rag-toolbar">
<strong id="mr-directory-title">明明只有五个任务，为什么要六个位置？</strong>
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
<figure class="diagram" id="mr-directory-full" title="全图 · 一格是一个去向"><img src="assets/diagrams/mr-directory.svg" width="456" height="406" alt="三行是 Map，左右列分别为 R0、R1。右列三个地址一起交给 R1。" /></figure>
<p><strong>一格是一个去向</strong>下表只记逻辑位置，不代表必须创建六个独立的磁盘文件。三个 Map、两个 Reduce，每个 Map 都可能给两个分区提供输入。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mr-directory-1" title="1 / 4　登记一行"><img src="assets/diagrams/mr-directory-1.svg" width="456" height="406" alt="A 的两个分区位置亮起。" /></figure>
<p><strong>登记一行</strong>A 做完 M0，报告两块数据的地点与大小。A : 1 表示 A 上给 R1 的那一段，不是计数值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mr-directory-2" title="2 / 4　再来两个"><img src="assets/diagrams/mr-directory-2.svg" width="456" height="406" alt="B 的两个位置加入表中。" /></figure>
<p><strong>再来两个</strong>B 完成后也要分别告诉管理者，谁能到 B 的什么位置读取哪一段。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mr-directory-3" title="3 / 4　六个潜在位置"><img src="assets/diagrams/mr-directory-3.svg" width="456" height="406" alt="C 补上最后两格，三行两列齐备。" /></figure>
<p><strong>六个潜在位置</strong>第三行补全。任务总数 3 + 2 = 5，潜在数据交接点却是 3 × 2 = 6。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mr-directory-4" title="4 / 4　按列派发地址"><img src="assets/diagrams/mr-directory-4.svg" width="456" height="406" alt="框出三个分区一的地址，箭头指给 R1。" /></figure>
<p><strong>按列派发地址</strong>R1 要的是右列三个位置，随后自己去读。这里专看元数据，不画三份实际搬运的数据量。</p>
</div>
</div>
</form>

按下文的典型规模，20 万乘 5 千是 **10 亿个潜在交接点**。论文 §3.5 对这一项的实现估计约为每对任务 1 字节，也就是约 1 GB（十进制）；并非每一格都另存一条完整路径。

Figure 1 展示逻辑数据流，而不是要求“所有 Map 完成后才开始任何网络读取”。§5.3 明确说明 shuffle 从首个 Map 完成后即可开始。2026 实验选择等 Map 阶段整体完成再发 Reduce，是适合练习的简化。

## 4. 故障恢复与它真正保证的语义（§3.3，PDF 第 4–5 页）

### 4.1 不同输出位置决定重做范围

协调器通过周期性探测发现 worker 不响应，然后重派任务。论文需要区分三种状态：

| 丢失的工作 | 恢复动作 | 原因 |
|---|---|---|
| 进行中的 Map 或 Reduce | 重新调度 | 没有可依赖的完整结果 |
| 失败机器上已经完成的 Map | 重新调度，并通知 Reduce 新位置 | 中间数据仅在该机器本地，变得不可访问 |
| 已完成的 Reduce | 不必因此重做 | 最终输出已保存到全局文件系统 |

正在 Reduce 的 worker 若还未取到某个 Map 的旧输出，改从重新执行后的 worker 获取。论文的关键不是“失败就清空一切”，而是根据仍可用的数据重建必要部分。

<form class="rag-reel" id="move-location" tabindex="-1" aria-labelledby="move-location-title">
<div class="rag-toolbar">
<strong id="move-location-title">A 上两块数据，一块已经取走，另一块还没有</strong>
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
<figure class="diagram" id="move-location-full" title="全图 · 只切换还没读到的路径"><img src="assets/diagrams/move-location.svg" width="456" height="406" alt="R0 先从 A 读取，R1 改从 B 取得缺失部分。" /></figure>
<p><strong>只切换还没读到的路径</strong>左边是同一个 Map 的两次执行，右边是两个不同的 Reduce。虚线代表失联前已经完成的传递。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="move-location-1" title="1 / 4　先让 R0 读完"><img src="assets/diagrams/move-location-1.svg" width="456" height="406" alt="A 到 R0 的路径完成，R1 路径尚待执行。" /></figure>
<p><strong>先让 R0 读完</strong>A 向两个分区提供结果。R0 已经拿到了自己的那份，R1 还没来取。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="move-location-2" title="2 / 4　让 A 失联"><img src="assets/diagrams/move-location-2.svg" width="456" height="406" alt="通向 R1 的旧路径断开，R0 仍有一份结果。" /></figure>
<p><strong>让 A 失联</strong>管理者不能再把 A 的位置当作可用地址。R0 已拿走的数据不在 A 的故障范围内。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="move-location-3" title="3 / 4　另找机器重算"><img src="assets/diagrams/move-location-3.svg" width="456" height="406" alt="输入绕开 A 到达 B，得到新地址。" /></figure>
<p><strong>另找机器重算</strong>新 worker B 从仍可读的原始输入重做 M0，报告一组新位置。不是从一台失联的机器复制文件。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="move-location-4" title="4 / 4　通知 R1 去 B 取"><img src="assets/diagrams/move-location-4.svg" width="456" height="406" alt="R1 从 B 取回新分区，R0 已经取得的结果不变。" /></figure>
<p><strong>通知 R1 去 B 取</strong>未读部分改走新路径。确定性让新旧尝试给出相同内容；R0 不必因为 M0 重算就倒退。</p>
</div>
</div>
</form>

### 4.2 多次执行怎样只贡献一次结果

论文通过输出的原子提交约束实现结果语义：

- 每个执行尝试写私有临时文件。
- Map 完成后向协调器报告 $R$ 个临时文件名。若逻辑任务尚未完成，协调器记录这些名字；若已完成，则忽略后来的完成消息。
- Reduce 完成后，把临时输出原子重命名为最终文件。多个尝试可能都执行 rename，底层文件系统保证最终可见的是某一次完整执行的文件，而非交错写出的混合内容。

这里没有声称 CPU 只运行一次。**重做计算是故障恢复手段；选择和发布结果才决定外部看到什么。** 文件系统的原子操作是论证所依赖的基础，不能省略。

### 4.3 确定性与非确定性的区别

当 Map 和 Reduce 对输入是确定性函数时，论文保证分布式执行的输出与整个程序某次无故障顺序执行相同。重新执行某个 Map 时，即使不同 Reduce 读取了不同尝试的结果，只要这些结果相同，整体结果仍一致。

论文没有简单宣布“非确定函数完全不能运行”，而是给出较弱语义：单个 Reduce 任务的输出可对应某次顺序执行，但不同 Reduce 的输出未必共同对应同一次顺序执行。

举例：一个 Map 每次随机选择颜色，同时向两个不同分区输出这个颜色。一次执行全是红色，另一次全是蓝色；两个 Reduce 分别读取不同尝试后，组合输出可能一红一蓝。每个分区单独看都合理，整体却不对应任一次只执行该 Map 一遍的结果。这是编者用于解释 §3.3 的例子。

<form class="rag-reel" id="two-colors" tabindex="-1" aria-labelledby="two-colors-title">
<div class="rag-toolbar">
<strong id="two-colors-title">如果每次执行都换颜色，还能只看各个分区吗？</strong>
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
<figure class="diagram" id="two-colors-full" title="全图 · 问一个整体验收问题"><img src="assets/diagrams/two-colors.svg" width="456" height="406" alt="红、蓝两次尝试各自颜色一致，两个可见结果却不同。" /></figure>
<p><strong>问一个整体验收问题</strong>同一次 Map 给两个分区写相同的颜色。若最终一个分区红、一个分区蓝，可能来自同一次顺序运行吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-colors-1" title="1 / 4　第一次抽红"><img src="assets/diagrams/two-colors-1.svg" width="456" height="406" alt="A 产生两个红点。" /></figure>
<p><strong>第一次抽红</strong>两块的颜色都由一次抽签决定；不要把它误解成每个分区各抽一次。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-colors-2" title="2 / 4　R0 已读"><img src="assets/diagrams/two-colors-2.svg" width="456" height="406" alt="R0 保留红色，R1 等待。" /></figure>
<p><strong>R0 已读</strong>R0 取到红色，R1 尚未取，A 失联。这个前提使两个分区有机会取到不同尝试。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-colors-3" title="3 / 4　重算抽到蓝"><img src="assets/diagrams/two-colors-3.svg" width="456" height="406" alt="第二行出现两个蓝点。" /></figure>
<p><strong>重算抽到蓝</strong>B 这次同时写出两块蓝色数据。A、B 各自都遵守了同一份任务定义。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-colors-4" title="4 / 4　分开看成立，合起来不成立"><img src="assets/diagrams/two-colors-4.svg" width="456" height="406" alt="R0 红、R1 蓝，无法对应上方任一行完整结果。" /></figure>
<p><strong>分开看成立，合起来不成立</strong>R1 从 B 取蓝色。红、蓝分别能找到一个合法的单次执行解释它们，但没有同一次执行能同时解释两个输出。</p>
</div>
</div>
</form>

### 4.4 协调器失败

论文说可以给协调器状态做检查点，但当时实现遇到 master 失败会中止作业，由调用者决定重试。不能把一种可行改进写成论文已经具备的高可用能力。复制协调器属于后续课程的问题。

## 5. 为什么能扩展，又为什么仍有长尾（§3.4–§3.6，PDF 第 5–6 页）

### 局部性：移动计算比移动大输入便宜

输入放在 GFS，块通常有多份副本。协调器尽量让 Map 在拥有输入副本的机器上运行；不行时尽量靠近，例如同一交换机下。这样大量输入读走本地磁盘，而不是跨共享网络。

Map 中间数据直接写本地磁盘，再由 Reduce 拉取，避免把每份可重算的中间结果也交给 GFS 做复制。最终输出则使用全局文件系统以保留成果。其权衡是：减少网络和复制成本，接受机器失败后的重算成本。

### 粒度：更多任务让快机器多干一些

如果每台机器预先分到固定的一大块数据，最慢机器决定尾部时间。把工作切成比 worker 数更多的小任务，做完就继续领任务，可自动把更多工作交给快机器；失败机器的任务也能被其他机器分摊重做。

任务不是越小越好。更多任务意味着更多调度和元数据；$R$ 还决定最终文件数量。论文的典型配置提到 $M=200{,}000$、$R=5{,}000$、约 2,000 个 worker，这是当时的实践值，不是通用推荐常数。

### 备份任务：避免最后几项拖垮全局

接近作业结束时，系统可以为剩余慢任务启动备份执行，任一尝试完成就推进逻辑完成状态。慢机器可能来自磁盘错误重试、其他作业争用或机器配置异常，而不只是输入大。

备份执行以额外资源换更短尾部时间；它不是复制全部任务。2026 实验尤其要求避免无故障情况下无谓重派，超时阈值使用 10 秒。

## 6. 接口之外的重要细节（§4，PDF 第 6–8 页）

### 6.1 自定义分区与有序输出（§4.1–§4.2）

用户可以改变分区函数，例如按 URL 的主机名分组，让同一主机的记录进入同一个分区。分区内按中间键有序，但不同分区之间的顺序要由分区规则提供。

### 6.2 Combiner：减少发送，不改变含义（§4.3）

对词频来说，一个 Map 发出一千条 `(the,1)`，可在本地先合并成 `(the,1000)`。这能显著减少网络数据，但要求局部合并后的值仍能被后续归约正确处理。

论文讨论的是具有交换、结合性质的归约。编者提醒：平均值不能简单“先求各分片平均，再平均一次”，因为分片大小可能不同；传递 `(sum,count)` 才能继续组合。不能机械地把任意 Reduce 当成 Combiner，也不能假设每条数据一定经过固定次数的局部合并。Lab 1 不要求实现 Combiner。

<form class="rag-reel" id="weighted-mean" tabindex="-1" aria-labelledby="weighted-mean-title">
<div class="rag-toolbar">
<strong id="weighted-mean-title">一条记录和三条记录，为什么不能各算一票？</strong>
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
<figure class="diagram" id="weighted-mean-full" title="全图 · 把平均数再平均"><img src="assets/diagrams/weighted-mean.svg" width="456" height="406" alt="两个局部均值九和一，再平均得到错误的五。" /></figure>
<p><strong>把平均数再平均</strong>原始样本是 9、0、0、3。先猜：两台机器各交一个平均数，下游能否只用这两个数还原全局平均？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="weighted-mean-1" title="1 / 4　每片内部都没有算错"><img src="assets/diagrams/weighted-mean-1.svg" width="456" height="406" alt="两片分别只有一项和三项，算出九与一。" /></figure>
<p><strong>每片内部都没有算错</strong>左片的均值为 9；右片三个数之和为 3，均值为 1。两个均值各自都正确。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="weighted-mean-2" title="2 / 4　丢掉的量是人数"><img src="assets/diagrams/weighted-mean-2.svg" width="456" height="406" alt="两片等权得到五。" /></figure>
<p><strong>丢掉的量是人数</strong>把 9 和 1 各算一票就得到 5。这等于让左片的单条观测，和右片的三条观测合起来权重相同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="weighted-mean-3" title="3 / 4　改传可继续合并的量"><img src="assets/diagrams/weighted-mean-3.svg" width="456" height="406" alt="左片返回九与一，右片返回三与三。" /></figure>
<p><strong>改传可继续合并的量</strong>每条记录先看成一对数：观测值与 1。任意分组后，把和与样本数分别相加，仍是同一种输入。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="weighted-mean-4" title="4 / 4　最后才除"><img src="assets/diagrams/weighted-mean-4.svg" width="456" height="406" alt="十二除以四等于三。" /></figure>
<p><strong>最后才除</strong>总和为 12，总数为 4，均值是 3。即便局部合并没有发生，单条记录的二元组也能直接参与最终计算。</p>
</div>
</div>
</form>

### 6.3 输入输出扩展与副作用（§4.4–§4.5）

输入不仅能来自文本文件，也能通过 reader 接口来自数据库等结构。文本读取器要在记录边界划分，不能任意截断一行。

若用户函数额外写辅助文件，原子性与幂等性由应用负责。论文不提供一个任务多个输出文件的原子两阶段提交。向外部系统扣款、发送通知等效果，不能因为框架会重试就获得安全语义。

### 6.4 坏记录与本地调试（§4.6–§4.7）

某条输入若稳定触发应用崩溃，重试同一任务可能永远无法推进。论文提供可选的坏记录跳过模式，通过崩溃前上报的位置识别反复出错的记录。但跳过会改变计算内容，前提是业务允许；它不是默认正确性修复。

本地顺序执行模式让开发者先调试 Map/Reduce 的纯计算逻辑，再处理分布式运行。实验中的 `mrsequential.go` 也能充当输出对照。

### 6.5 进度与计数器（§4.8–§4.9）

协调器状态页展示任务进度、读写字节、速率和失败记录。计数器可以检查诸如输入条数与输出条数是否匹配。

重试同样影响可观测性：如果把每次尝试的计数都相加，成功逻辑任务会重复贡献。论文聚合成功任务的计数并消除重复执行影响。调试统计也必须有清楚的计数对象。

## 7. 怎样读性能实验（§5，Figure 2–3，PDF 第 8–10 页）

实验使用约 1,800 台机器：每台双 2GHz Xeon、4GB 内存、两块 160GB IDE 磁盘和千兆网络；根部聚合带宽约 100–200Gbps。测量期间大部分资源空闲。下面的数值描述这套环境，不是今日性能承诺。

### 7.1 Grep 与 Sort 刻意制造不同压力

- **Grep** 扫描约 1TB 输入，只输出很少的匹配记录。输入速率峰值超过 30GB/s，总耗时约 150 秒，其中启动开销约一分钟。
- **Sort** 同样处理约 1TB，但中间数据很大，需要 shuffle，最终输出还要写两份 GFS 副本。正常运行约 891 秒。

因此不能只按“输入都是 1TB”比较两项任务。中间与输出规模不同，瓶颈也不同。

Figure 2 的横轴是秒、纵轴是输入 MB/s；曲线先上升后下降，体现 worker 陆续启动与 Map 任务陆续结束。峰值吞吐不是全作业平均吞吐，不能用 1TB 除以峰值来代替实际完成时间。

### 7.2 对照实验说明了什么

| Sort 条件 | 完成时间 | 可得结论 |
|---|---:|---|
| 正常执行 | 891 秒 | 比较基线 |
| 禁用备份任务 | 1,283 秒 | 约慢 44%；最后少量任务形成长尾 |
| 杀死 1,746 个 worker 中的 200 个进程 | 933 秒 | 本次故障实验约慢 5%；重调度可恢复大部分进度 |

Figure 3 每列是一种条件，三行依次表示输入、shuffle 和输出速率。禁用备份任务那一列并不是始终很慢，而是多数工作结束后尾部拖长。故障列的输入进度出现负值，是因为已完成但变得不可用的 Map 工作被撤销记账，不是磁盘在“负速率读取”。

<form class="rag-reel" id="sort-stopwatch" tabindex="-1" aria-labelledby="sort-stopwatch-title">
<div class="rag-toolbar">
<strong id="sort-stopwatch-title">同一套机器，为什么关掉备份比杀掉 200 个进程更慢？</strong>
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
<figure class="diagram" id="sort-stopwatch-full" title="全图 · 用同一起点读三条时间线"><img src="assets/diagrams/sort-stopwatch.svg" width="456" height="406" alt="891、1283 和 933 秒按相同比例绘制。" /></figure>
<p><strong>用同一起点读三条时间线</strong>这里重绘的是论文 §5.3–§5.5 的总耗时，不是每秒吞吐曲线。条越长，完成越晚。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sort-stopwatch-1" title="1 / 4　先定分母"><img src="assets/diagrams/sort-stopwatch-1.svg" width="456" height="406" alt="第一行实测八百九十一秒。" /></figure>
<p><strong>先定分母</strong>基线 891 秒包含启动时间。后面两列都除以同一个 891，不要把不同实验的差额相互作分母。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sort-stopwatch-2" title="2 / 4　关闭备份"><img src="assets/diagrams/sort-stopwatch-2.svg" width="456" height="406" alt="第二行越过基准线三百九十二秒。" /></figure>
<p><strong>关闭备份</strong>1283 − 891 = 392 秒，增加约 44.0%。大量机器完成后，最后少数几项仍要等原来的机器做完。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sort-stopwatch-3" title="3 / 4　杀进程，随即补位"><img src="assets/diagrams/sort-stopwatch-3.svg" width="456" height="406" alt="故障实验比正常执行多四十二秒。" /></figure>
<p><strong>杀进程，随即补位</strong>933 − 891 = 42 秒，增加约 4.7%。进程被替换，许多任务能同时重做。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sort-stopwatch-4" title="4 / 4　比较实验条件"><img src="assets/diagrams/sort-stopwatch-4.svg" width="456" height="406" alt="强调第三次运行是可重启的进程故障。" /></figure>
<p><strong>比较实验条件</strong>一个实验改的是调度策略，一个注入的是可恢复故障。不能据此说杀任意机器比慢任务安全，也不能说从此只用付 5% 的容错代价。</p>
</div>
</div>
</form>

故障实验杀的是进程，底层集群调度器立即重启它们；它不能证明任意比例的机器永久失联也只增加 5% 时间。读系统论文时必须同时读故障注入方式和恢复条件。

## 8. 实际使用与设计位置（§6–§8、附录 A，PDF 第 10–13 页）

论文展示了 MapReduce 在索引、日志分析、机器学习与图计算中的应用。Figure 4 记录源码树中 MapReduce 程序数量的增长；Table 1 统计 2004 年 8 月的一组作业，例如 29,423 个作业、平均每作业 157 个 worker、平均 1.2 次 worker 死亡。这些说明了采用规模与容错需求，不是严格控制变量的性能实验。

索引系统把处理过程拆为五到十次 MapReduce 调用。某个阶段的应用代码从约 3,800 行 C++ 减到约 700 行。价值不只是“跑得快”，还包括把容错代码收进框架，允许业务逻辑保持简单、便于修改。

§7 将系统与并行编程、集群排序、数据流等工作比较。区别不在于 MapReduce 发明了所有调度思想，而在于它利用受限接口，把自动分发、重执行、局部性和负载平衡组合成可用的基础设施。

附录 A 展示一个完整 C++ 词频应用如何连接 Map、Reduce、可选 Combiner、输入输出配置与运行入口。阅读重点是应用与框架的职责边界；它不是 Go 实验答案，不必照抄 API。

最终结论可以压缩为：**以表达能力的限制，换取运行时更容易自动处理并行、数据移动和失败。** 判断这个权衡是否合适，要看你的任务是否适合批处理、是否能安全重算，以及中间数据物化的成本。

### 合上论文，再判断一个变体

把十个 Map 和十个 Reduce 同时放到一个集群里。某台 worker 在汇报完成后断网，它曾经完成两个 Map 和一个 Reduce。**假设那份 Reduce 文件已经在全局文件系统发布，其余节点还能访问。作业要把三个任务都重跑吗？**

<details><summary>先找出失效的地址，再看结论</summary>

协调器重新安排那两个 Map，让尚未读完的 Reduce 改用新的位置。已经发布到全局文件系统的 Reduce 输出仍可用，不因这台 worker 断网而撤销。若此时坏的是唯一的 master，则不能套用这条判断；那是 §4.4 的另一个故障模型。

</details>

## 9. 从论文走向 2026 Lab 1

| 方面 | 论文系统 | 2026 实验 |
|---|---|---|
| 运行位置 | 多台集群机器 | 同一机器上的多个进程 |
| 调度通信 | 集群环境中的 RPC | 显式 socket 参数、Unix socket RPC |
| 中间结果 | Map 所在机器的本地磁盘 | worker 共享的当前目录 |
| 数据获取 | Reduce 通过网络读 Map 输出 | Reduce 读取共享中间文件 |
| 故障判断 | 周期探测 worker | 任务等待超过 10 秒后可重派 |
| 最终结果 | 全局文件系统中的分区文件 | `mr-out-X` |
| 协调器失败 | 当时实现中止作业 | 不要求协调器容错 |

这些差异决定哪些设计需要实现、哪些只需理解。具体硬性要求见[实验说明](#/c/mit-6.824-2021/lab/mr?v=zh)，阶段拆解见[实验指导](#/c/mit-6.824-2021/lab/mr?v=guide)。

## 引用与来源

- Jeffrey Dean、Sanjay Ghemawat，Google，*MapReduce: Simplified Data Processing on Large Clusters*，OSDI 2004，pp. 137–149。[2021 课程指定 PDF](http://nil.csail.mit.edu/6.824/2021/papers/mapreduce.pdf)。当年链接的 PDF 与此前保存的 13 页会议版逐字节一致，不混入后来的期刊改写版。
- 已阅读 §1–§8、附录 A，并对照 Figure 1–4、Table 1 的页面图像。引用文献目录只作定位，不表示逐篇阅读了其中论文。
- 原始快照 `sources/mapreduce-2004.pdf`；来源 ID `lec01-reading-3-2020`，抓取日期 2026-11-08，页码与哈希见 `sources/manifest.json`。
- 本页是自主中文精读；未发现可据以发布全文译文的明确许可，不复制论文全文或图版。图解为编者自绘；Sort 条长以原文报告的三次耗时为据，其他推演用自拟输入。
