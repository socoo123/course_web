---
title: 位置编码与长上下文：同一列里的两个「问」
lectureId: ext03
kind: 编者专题，非官方讲次
source: Stanford CS336 Spring 2026 · L03 与 A1 v26.0.3；Su 等，RoFormer v5；Vaswani 等，Attention Is All You Need v7
license: 独立分析、自拟算例和原创图。RoFormer 固定版为 CC BY-NC-ND 4.0，不转载或翻译改编；第一方讲义与论文许可分列于页底。
status: 坐标与标量例可直接复算；长度实验是设计，不是模型成绩。跨讲时间按对应译稿的字幕段落定位，不是翻页时刻。
---

# 位置编码与长上下文：同一列里的两个「问」

两位读者同时送来一个「问」。程序只收到一列，给这一列填了两个位置号 **0**。结果，单独从头读能答对，接着上次的记录读却不对。该先换位置编码，还是先查这两个零？

把每个字当成一个词元（token）。「甲 蓝」表示甲拿了蓝牌，「乙 红」表示乙拿了红牌。「问」是约定好的指令：**甲拿的是什么颜色？** 答案放在下一格，不在输入里。位置从 0 数，问题本身也占一格。

| 样本 | 已经读过 | 这次送入 | 答案 |
| --- | --- | --- | --- |
| 短 | 甲　蓝 | 问 | 蓝 |
| 长 | 甲　蓝　乙　红 | 问 | 蓝 |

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
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:cs336-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes cs336-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="slot-map" tabindex="-1" aria-labelledby="slot-map-title">
<div class="rag-toolbar">
<strong id="slot-map-title">同批只送一列，两个「问」各填几号？</strong>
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
<figure class="diagram" id="slot-map-full" title="局部槽和记录里的位置"><img src="assets/position-index-contract.svg" width="468" height="414" alt="短前缀甲蓝，长前缀甲蓝乙红。新块都只有槽 0，接回记录则分别占位置 2、4。" /></figure>
<p><strong>先找各自的队尾</strong>紫色是同一条指令。沿箭头把它接回两行，别把当前输入有几列当成已经读了几格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slot-map-1" title="1 / 4　先数前缀"><img src="assets/position-index-contract-1.svg" width="468" height="414" alt="短行已有 0、1；长行已有 0、1、2、3。" /></figure>
<p><strong>只数真读过的字</strong>虚线框圈出已经处理的部分。「蓝」在两条记录里都占位置 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slot-map-2" title="2 / 4　同时收到一列"><img src="assets/position-index-contract-2.svg" width="468" height="414" alt="两枚问都在当前输入的槽 0，尚未接到前缀。" /></figure>
<p><strong>局部编号相同</strong>只看这个小张量，确实只能找到第 0 列。问题是它没有告诉你，前面各有多少格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slot-map-3" title="3 / 4　先接短行"><img src="assets/position-index-contract-3.svg" width="468" height="414" alt="短行的问接在蓝后，位置为 2；长行还未接入。" /></figure>
<p><strong>短行接到 2</strong>短行已经处理 2 格。若用整批最宽的前缀长度 4，它和「蓝」之间就会凭空多两步。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slot-map-4" title="4 / 4　再接长行"><img src="assets/position-index-contract-4.svg" width="468" height="414" alt="长行的问接在红后，位置为 4；蓝可另存缓存槽 6。" /></figure>
<p><strong>长行接到 4</strong>现在「问」在 4，「蓝」在 1。即使把「蓝」的键值放到编号为 6 的缓存槽，两个逻辑位置也不变。</p>
</div>
</div>
</form>

## 1. 这一步只来一列，为什么要填两个位置？

**当前张量的槽位**回答「从这次输入的哪儿取」；**逻辑位置**回答「从这条记录的开头数，它排在哪儿」；**缓存槽位**回答「去哪里找以前存的键和值」。键 K 用来比较，值 V 用来取回信息。搬过一次数据，三个编号就可能全不一样。

本例按每条记录的有效词元连续编号。若先前已处理 $P$ 个，追加一块 $C$ 个有效词元，块内下标 $i$ 对应 $P+i$，即 $P$ 到 $P+C-1$。这次两行的 $P$ 分别为 2 和 4，不是同一个数。处理了 2048 个位置再送一个，当前宽度仍是 1，位置却是 2048。这里的 $P$ 是从约定起点累计的数量，不是缓存还剩多少行。

这条规则对**连续、不重置**的记录成立。显式编号、分段重置或其他位置规则要照各自约定取坐标。A1 推荐接口把 `token_positions` 单独交给位置变换，正是因为张量形状不够用；这里的缓存错例是额外的思考题，不是 [A1 的提交要求](#/c/stanford-cs336-2026/lab/a1-basics?v=guide)。

### 把短记录补成四列，读哪一列的预测？

补齐长度的空格叫 padding。两种排法里，短记录都只有两个有效词元。先别往后加「问」：如果从前缀里取最后一个有效词元的输出，写死取第 3 列，哪种排法会读错？

<form class="rag-reel" id="pad-read" tabindex="-1" aria-labelledby="pad-read-title">
<div class="rag-toolbar">
<strong id="pad-read-title">都取最后一列，哪一行会出错？</strong>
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
<figure class="diagram" id="pad-read-full" title="左补与右补"><img src="assets/pad-read.svg" width="468" height="414" alt="前缀宽四列。左补取槽 3，右补取槽 1；两个蓝的逻辑位置都是 1。" /></figure>
<p><strong>要取的是最后一个字</strong>绿框是要对齐的输出。空格占了纸面，却没有成为记录中的字。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pad-read-1" title="1 / 4　短行没有补齐"><img src="assets/pad-read-1.svg" width="468" height="414" alt="长行四格，短行只有甲蓝两格。" /></figure>
<p><strong>先找参照</strong>单独处理短记录，最后一个有效字是「蓝」。下面给它补两格，看这份输出跟着谁走。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pad-read-2" title="2 / 4　在左边补齐"><img src="assets/pad-read-2.svg" width="468" height="414" alt="左补两个空格后，甲蓝在槽 2、3，位置号是 0、1。" /></figure>
<p><strong>左补恰好读对</strong>此时长短行都能取槽 3。但两行词元的位置号分别是 3、1，不能一起填成 3。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pad-read-3" title="3 / 4　在右边补齐"><img src="assets/pad-read-3.svg" width="468" height="414" alt="短记录换成右补，槽 3 是空格。仍取槽 3 的位置被打叉。" /></figure>
<p><strong>同一行代码现在错了</strong>右补没有改变文字。原来找最后一列的办法却选中了一个不该参与预测的补位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pad-read-4" title="4 / 4　跟着有效字走"><img src="assets/pad-read-4.svg" width="468" height="414" alt="右补的选择从槽 3 移到槽 1，和左补的蓝对齐。" /></figure>
<p><strong>从补位退回「蓝」</strong>位置号都为 1，且两边只准它读「甲、蓝」。现在才可以比较两份输出。</p>
</div>
</div>
</form>

**取哪一列**和**这一列能读谁**是两道检查。左补时「蓝」在槽 3，右补时在槽 1；在本例的两条路径中它的位置号都是 1。比较两边有效输出时按词元对齐，不能按矩阵的同一列硬比。

<details>
<summary>实现检查：补位应该从哪些计算中排除？</summary>

- 有效查询只读同一条记录中被允许的有效键。把补位向量填成零不够：零分仍会在 softmax 的分母里占一份。
- 不用补位当训练目标，也别让补位行预测第一个真实词元而意外计入损失；要看右移后的输入和标签两侧。明确起始符、结束符是否计分。
- 忽略补位的输出，不等于全遮一行再做普通 softmax 就安全。所有分数都为负无穷时没有可归一化的质量；跳过这种行或核对算子的明确定义，别让非有限值传到有效位置。见 [专题 1：归一化与掩码](#/c/stanford-cs336-2026/lec/ext01?v=notes)。
- 固定参数、前缀、有效坐标和可见关系，关闭随机性，再比较左右补齐和单独计算的有效输出。纯相对位置路径有时允许统一平移；混有绝对位置特征、边界不同或前后两次平移量不一致时，不能靠这个性质补救。

</details>

## 2. 块内第一行，真的只能看第一列吗？

换个切法。长记录先算「甲 蓝 乙」，再一起送「红 问」。新块只有两行查询，键却有五列。请先圈出「红」能看的列：只准看第 0 列，还是从第 0 列一直看到第 3 列？

<form class="rag-reel" id="chunk-edge" tabindex="-1" aria-labelledby="chunk-edge-title">
<div class="rag-toolbar">
<strong id="chunk-edge-title">3 格前缀接 2 行查询，台阶从哪里起？</strong>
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
<figure class="diagram" id="chunk-edge-full" title="两块共用同一条因果边界"><img src="assets/chunk-edge.svg" width="468" height="414" alt="五行因果表。分界线下，红读到第 3 列，问读到第 4 列，共 4、5 格。" /></figure>
<p><strong>只换行，不丢列</strong>圆点表示能直接读。紫线下面只计算两个新输出；键仍从最左边的「甲」开始。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="chunk-edge-1" title="1 / 4　完整因果表"><img src="assets/chunk-edge-1.svg" width="468" height="414" alt="先不切块，五行各有 1、2、3、4、5 个可见键。" /></figure>
<p><strong>从整段找答案</strong>每一行可以读自己和左边的历史，不能读未来。把末两行的圆点数记下来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="chunk-edge-2" title="2 / 4　在乙后切开"><img src="assets/chunk-edge-2.svg" width="468" height="414" alt="前三行计算完毕，最后两行有待计算，键仍有五列。" /></figure>
<p><strong>新块里只剩两行</strong>「红」成了新块第 0 行，但不是记录第 0 个字。它左边已经有 3 个旧键。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="chunk-edge-3" title="3 / 4　错误的左上角"><img src="assets/chunk-edge-3.svg" width="468" height="414" alt="左上角遮罩只放行 1 和 2 列，红色斜线标出每行缺的三格。" /></figure>
<p><strong>两行都少了三格</strong>按局部行号裁列，「红」竟然只能看「甲」，连自己也看不到。再检查「问」少了哪些字。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="chunk-edge-4" title="4 / 4　边界向右移三列"><img src="assets/chunk-edge-4.svg" width="468" height="414" alt="两行的台阶右移三列，恢复为 4、5 个可见键。" /></figure>
<p><strong>把前缀长度加回来</strong>用全局位置划界，最后两行就与整段一致。这里没有删除历史，也没有把块当成新文档。</p>
</div>
</div>
</form>

只要上一块仍可用，**切块只是换执行顺序**。因果规则是不能看未来；在连续历史排在左边的布局里，新块第 $i$ 行可见的键满足 $0\le j\le P+i$。这里 $P=3$，两行各见 4、5 列。直接在 $2\times5$ 表的左上角画普通下三角，只剩 1、2 列；位置号填对也救不了这个掩码。

这条不等式里的 $j$ 是逻辑顺序，物理缓存如果打散，要先还原映射。若有补位、文档边界或窗口，还要与这些条件取交集。窗口之外不能直接读，不代表深层一定收不到前面转交的信息，见 [L03 笔记：逐层传递](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=window-reach)。

### 断开两篇文档，重置位置号够不够？

把同样五格改作两篇独立文档：第一篇「甲 蓝」，第二篇「乙 红 问」。这回第二篇根本没说甲拿什么牌。若还能直接读第一篇的「蓝」，是检索能力强，还是题目漏了答案？

<form class="rag-reel" id="pack-wall" tabindex="-1" aria-labelledby="pack-wall-title">
<div class="rag-toolbar">
<strong id="pack-wall-title">把「乙」改成位置 0，就能隔开两篇吗？</strong>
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
<figure class="diagram" id="pack-wall-full" title="注意力和标签各有一道边界"><img src="assets/pack-wall.svg" width="468" height="414" alt="甲蓝与乙红问分开，问最远只能读到乙，蓝到乙的预测也被排除。" /></figure>
<p><strong>上面是读，下面是猜</strong>读不能越过紫线。下面每一根小箭头是一对训练输入和目标，跨线的那一根还要单独处理。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pack-wall-1" title="1 / 4　先看连续样本"><img src="assets/pack-wall-1.svg" width="468" height="414" alt="连续记录中的问可以回读蓝，蓝也可用于预测下一格乙。" /></figure>
<p><strong>原来只有一篇</strong>在原题里，两条跨过中间位置的箭头都合理。现在假设这里其实是两份独立文件。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pack-wall-2" title="2 / 4　重置第二篇的编号"><img src="assets/pack-wall-2.svg" width="468" height="414" alt="乙红问改成 0、1、2，问回读蓝以及蓝预测乙的箭头都还在。" /></figure>
<p><strong>只是重新编号</strong>沿用原来的可见表会让「问」读到上一篇的「蓝」。位置从零开始并没有删掉那条连接。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pack-wall-3" title="3 / 4　按文档遮住旧键"><img src="assets/pack-wall-3.svg" width="468" height="414" alt="问的回读箭头止于乙，下面蓝到乙的目标箭头还在。" /></figure>
<p><strong>先修读取</strong>第二篇最早的字是「乙」。现在「问」无法直接看到「蓝」，可损失里仍有一对不该出现的目标。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pack-wall-4" title="4 / 4　排除跨篇的标签"><img src="assets/pack-wall-4.svg" width="468" height="414" alt="蓝到乙的训练箭头断开，两篇只在各自内部计分。" /></figure>
<p><strong>再修右移目标</strong>本例没有起止符，直接去掉跨界那一对。若数据里有专用边界符，要按任务重新定义它的目标。</p>
</div>
</div>
</form>

合并存放叫打包（packing）。若要求文档独立，注意力不能跨界，右移后的损失也不能奖赏从「蓝」猜下一篇的「乙」。是否重置位置、是否插入结束符、哪一对标签计分，要分别决定。把连续记录改成独立文档，或者剪去旧历史，都是**改变可用信息**；不再要求与原序列的结果相同。参看 [先修 6：样本与目标](#/c/stanford-cs336-2026/lec/bridge06?v=notes)。

## 3. 都能看见「蓝」，为什么分数还是会变？

回到连续的长记录。「问」发出查询 Q，和「蓝」的键 K 比较。先把旋转前的两份内容固定，只看位置多转了多少。沿用 [L03 资料：两支箭头](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift) 的方向，**键的位置减查询的位置**。短记录是 $1-2=-1$，长记录是 $1-4=-3$。

取一对坐标，每格转 0.2 弧度。把两端同时往后移 100 格，会和只把「问」重置到 0 一样吗？

<form class="rag-reel" id="phase-gap" tabindex="-1" aria-labelledby="phase-gap-title">
<div class="rag-toolbar">
<strong id="phase-gap-title">一起移 100 格，两支箭还差几格？</strong>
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
<figure class="diagram" id="phase-gap-full" title="固定两份向右的内容向量"><img src="assets/phase-gap.svg" width="468" height="414" alt="蓝的位置 1，问的位置 4，旋转角分别为 0.2、0.8 弧度，键减查询为负 0.6 弧度。" /></figure>
<p><strong>看下方有方向的差值</strong>两支箭原来都向右。上面是各自的朝向，下面从零出发的箭表示键角度减查询角度，向左是负。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="phase-gap-1" title="1 / 4　短记录"><img src="assets/phase-gap-1.svg" width="468" height="414" alt="蓝在 1，问在 2，键减查询为负 1 格，即负 0.2 弧度。" /></figure>
<p><strong>先隔一步</strong>蓝箭转 0.2，紫箭转 0.4。键比查询少转一步，差值箭向左。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="phase-gap-2" title="2 / 4　长记录"><img src="assets/phase-gap-2.svg" width="468" height="414" alt="多了乙红两格，问从 2 到 4，角差变成负 0.6。" /></figure>
<p><strong>中间加了两格</strong>只移动紫箭。「问」比「蓝」多转三步，角差的大小是刚才的三倍。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="phase-gap-3" title="3 / 4　两个位置都加 100"><img src="assets/phase-gap-3.svg" width="468" height="414" alt="蓝变 101，问变 104，各多转 20 弧度，差值仍为负 0.6。" /></figure>
<p><strong>一起转过好几圈</strong>两支箭都换了方向。各自多转的 20 弧度在相减时抵消，下面的箭与上一步完全一样。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="phase-gap-4" title="4 / 4　退回原记录，只清零查询"><img src="assets/phase-gap-4.svg" width="468" height="414" alt="旧键仍在位置 1，查询被错标 0。位移变正 1，角差为正 0.2。" /></figure>
<p><strong>不是共同平移</strong>回到长记录。只把「问」当成块内的 0，差值箭翻了方向，连谁在前面都颠倒了。</p>
</div>
</div>
</form>

同转只改朝向，不改夹角。反过来，若旧键仍在 1，只把长记录的查询重置到 0，原来向左三格变成向右一格。图中仍准它读旧键，特意把掩码固定住，才看得出坐标本身的影响。若连掩码也用错号，旧键还可能直接消失。

<details>
<summary>把夹角算到小数点后六位：为什么不能把余弦当成注意力权重？</summary>

令 $m$ 为查询位置，$n$ 为键位置，$\omega$ 为这一对坐标的角频率。共同平移量是 $c$。

$$
\Delta\phi=(n-m)\omega,\qquad (n+c)-(m+c)=n-m.
$$

```python
import math

for m, n in [(2, 1), (4, 1), (104, 101), (0, 1)]:
    phase = (n - m) * 0.2
    print(f"{phase:.1f}  {math.cos(phase):.6f}")
```

依次是 `-0.2  0.980067`、`-0.6  0.825336`、`-0.6  0.825336`、`0.2  0.980067`。第一行和末行方向相反，余弦却相等。**只查余弦会漏掉符号错误。** 还应对照有方向的相位或正弦，并换一对不共线的内容向量。

仅当这对内容向量都是向右的单位箭头时，余弦才正好是这一对的内积贡献。整头还要合并各对、缩放、加掩码，再沿可见键归一化。此处 0.2 是教学转速，不是推荐配置。坐标配对也不能随意换，见 [L03 资料：配对布局](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=pair-layout)。

</details>

课堂对照：[L03 32:58–36:07：共同旋转](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p31) · [36:07–39:03：投影后转 Q 和 K](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p35)。这里比较的是同一份内容换坐标；在句首真的插入新词时，前层算出的内容也可能变。

### 把「蓝」搬到缓存第 6 格，要再转一次吗？

给旧键贴上两个标签：它属于位置 1，写进去时已经转过 0.2 弧度。现在只是换存放地址。先预测：再转一次、只搬不转、直接扔掉，哪一种还能复现原来的读取？

<form class="rag-reel" id="key-move" tabindex="-1" aria-labelledby="key-move-title">
<div class="rag-toolbar">
<strong id="key-move-title">搬家、重复旋转和丢弃，结果一样吗？</strong>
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
<figure class="diagram" id="key-move-full" title="缓存地址不决定角度"><img src="assets/key-move.svg" width="468" height="414" alt="蓝的键从槽 1 移到槽 6，角度仍是 0.2；问转过 0.8，角差仍为负 0.6。" /></figure>
<p><strong>只画一把旧键</strong>其他缓存内容省略。记住它属于第 1 个位置号，换地址时要让对应的值和索引也跟上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="key-move-1" title="1 / 4　写入已转的键"><img src="assets/key-move-1.svg" width="468" height="414" alt="蓝在槽 1，写入前按逻辑位置 1 转了 0.2 弧度。" /></figure>
<p><strong>恰好同号</strong>第一次，地址和位置碰巧都是 1。真正决定转角的是后者。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="key-move-2" title="2 / 4　换到缓存槽 6"><img src="assets/key-move-2.svg" width="468" height="414" alt="蓝移到槽 6，箭头仍为 0.2 弧度。" /></figure>
<p><strong>只复制原来的数</strong>换了存放地址，读取时用新映射找回旧键；不能按 6 去重算它的角度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="key-move-3" title="3 / 4　错把旧键又转了一次"><img src="assets/key-move-3.svg" width="468" height="414" alt="蓝的键多转 0.2，达到 0.4 弧度；差值误成负 0.4。" /></figure>
<p><strong>号码没错，表示却错了</strong>虚线是原方向。对已经转过的键再施加同一次旋转，相当于把位置 1 的键转到了位置 2 的方向。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="key-move-4" title="4 / 4　另一种改动：截断"><img src="assets/key-move-4.svg" width="468" height="414" alt="最后三格只剩乙红问，甲蓝不再直接可见。" /></figure>
<p><strong>删历史不是换地址</strong>这一次拿掉前两格。「问」仍在位置 4，但本层已没有「蓝」的键值可取。</p>
</div>
</div>
</form>

缓存若存的是**转过的键**，同一规则下读取就复用它；若存的是**没转的键**，读取时要能找回其原始位置，再按约定转一次。不能写时用第一种，读时用第二种。窗口只留最近三格时，「问」的位置依旧是 4，能直接读的却只有 2、3、4。[L03 资料：旧键与新块](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=cache-offset) · [L03 77:00–79:32：缓存保留什么](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p59)。

## 4. 第二块开头就错，怎样把错因缩小到一行？

先拆掉内容打分和位置旋转，让所有可见键等分。给「甲 蓝 乙 红 问」各放一个数 **0、6、0、2、0**。输出就是可见值的平均数。长记录切在「乙」后面。你预期第二块的第一行读到多少？

<form class="rag-reel" id="path-test" tabindex="-1" aria-labelledby="path-test-title">
<div class="rag-toolbar">
<strong id="path-test-title">不用模型，能查出第二块少看了几列吗？</strong>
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
<figure class="diagram" id="path-test-full" title="固定每列的值，比较等分结果"><img src="assets/path-test.svg" width="468" height="414" alt="五列值为 0、6、0、2、0。每行平均依次为 0、3、2、2、1.6。" /></figure>
<p><strong>每个实心点都计入分母</strong>表头是对应列的值。读到零也要算一份。看着末两行，试试把这个参照算坏，再把它修回来。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="path-test-1" title="1 / 4　只算前缀"><img src="assets/path-test-1.svg" width="468" height="414" alt="前三行读 1、2、3 个值，总和为 0、6、6，平均为 0、3、2。" /></figure>
<p><strong>先算三个旧位置</strong>「乙」自己的值虽然是零，却在分母里多占一份，所以平均从 3 降到 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="path-test-2" title="2 / 4　整段作为参照"><img src="assets/path-test-2.svg" width="468" height="414" alt="红和问都读到总和 8；红除 4 得 2，问除 5 得 1.6。" /></figure>
<p><strong>同样的和，不同的分母</strong>「红」又加进 2，「问」只加进 0。这两行的和相同，但「问」还要给自己分一份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="path-test-3" title="3 / 4　错误的第二块"><img src="assets/path-test-3.svg" width="468" height="414" alt="红只看甲得到 0，问只看甲蓝得到 3。" /></figure>
<p><strong>末两行抄成了开头两行</strong>没有给局部行号加上 3，实际读取范围退回了开头。这个错例甚至没有报形状错误。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="path-test-4" title="4 / 4　按完整前缀恢复"><img src="assets/path-test-4.svg" width="468" height="414" alt="红读前四列、问读前五列，结果重新是 2、1.6。" /></figure>
<p><strong>在第一次分歧处核对</strong>台阶向右移三格，结果回到整段参照。若等分通过、真实打分仍不同，再查旋转和缓存内容。</p>
</div>
</div>
</form>

整段依次读出 **0、3、2、2、1.6**。若第二块变成 **0、3**，它恰好像是把左上角两行的可见范围套了过来。这是查错线索，不是唯一诊断。等分探针故意对旋转不敏感；通过它之后，还要恢复真实打分。

<details>
<summary>从一行平均数走回真实模型：按什么顺序比？</summary>

1. **代数。** 固定内容、频率和成对布局，检查每对旋转前后的长度、共同平移的内积，以及非对称向量下位移的方向。只检验局部变换。
2. **索引。** 导出每条记录的有效词元、位置号、缓存地址和可见键集合。比较单独与混批、左右补齐、整段与在不同边界切块、逐个追加。先看第一次不同的那一行，不看平均损失猜原因。
3. **模型。** 用同一组权重、相同完整前缀、位置规则、掩码和数据类型，关闭 dropout 等随机性。对齐每个有效位置的输出分数（logits），记录最大绝对差与相对差；按精度和对照路径预设容差，接近零的项别只看相对差。不同归约顺序不必逐位相同，也不能用浮点误差搪塞成片偏差。只在第二块首行偏离时，先查偏移量、因果边界和重复旋转。
4. **泛化。** 前三项一致，才换新长度和证据距离。路径一致只表示两种算法在算同一个问题，不表示模型答得对。

</details>

## 5. 把纸条加长，证据一定变远吗？

先把「乙 红」放在「甲 蓝」前面，再放到后面。「问」都在位置 4。哪一种更像短记录？用**从答案证据「蓝」到查询「问」的下标差**量一量，不数中间空了几个格。

<form class="rag-reel" id="length-gap" tabindex="-1" aria-labelledby="length-gap-title">
<div class="rag-toolbar">
<strong id="length-gap-title">先加纸条，再换顺序，哪一步改变距离？</strong>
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
<figure class="diagram" id="length-gap-full" title="三种长度，两种距离"><img src="assets/length-gap.svg" width="468" height="414" alt="3 格与 5 格能同距 1；5 格与 9 格能同距 3。两条 5 格记录的距离不同。" /></figure>
<p><strong>沿绿箭头走，不数纸张长度</strong>蓝格是证据值，紫格是查询。比前两行，再比中间两行，你得到的不是同一种对照。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="length-gap-1" title="1 / 4　从最短的问法开始"><img src="assets/length-gap-1.svg" width="468" height="414" alt="甲蓝问三格，蓝在位置 1，问在位置 2，距离 1。" /></figure>
<p><strong>短且近</strong>箭头只跨过一个间隔。下面先把新记录放在最前面，不去拆开「蓝」与「问」。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="length-gap-2" title="2 / 4　在最前面插入乙红"><img src="assets/length-gap-2.svg" width="468" height="414" alt="五格的乙红甲蓝问，蓝和问仍相邻，距离 1。" /></figure>
<p><strong>加长却没变远</strong>「蓝」和「问」的位置都加了 2。它们的直接间隔没变，候选却多了两格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="length-gap-3" title="3 / 4　对调两张色牌"><img src="assets/length-gap-3.svg" width="468" height="414" alt="换回甲蓝乙红问，五格总长不变，蓝移到 1，与问相距 3。" /></figure>
<p><strong>没加长却变远了</strong>「问」仍在 4。把「甲 蓝」提到前面，证据与查询之间多了「乙 红」。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="length-gap-4" title="4 / 4　再在开头添两张牌"><img src="assets/length-gap-4.svg" width="468" height="414" alt="在甲蓝乙红问前加丙白丁绿，蓝在 5，问在 8，仍差 3。" /></figure>
<p><strong>再做一次等距对照</strong>同样的三步距离，现在要从 9 格而不是 5 格里找。若表现变化，不能全怪证据离得远。</p>
</div>
</div>
</form>

「乙 红 甲 蓝 问」比短记录多了两个候选，但证据仍只隔一步。把两对换序，总长不变，距离却从 1 改成 3。换序也会改上下文，应该随机化无关内容、配成一对再比较，不能声称只改了一个内积。

| 听到「支持 4096」时要问什么 | 为什么一个上限不够 |
| --- | --- |
| 训练长度怎样分布？ | 最大 128、几乎都在 32 内，与经常练到 128 不同。 |
| 本次能读多少个有效键？ | 缓冲区装得下 4096 格，不代表补位、旧文档、窗口外都可读。 |
| 位置号用到哪里？ | 一次只送一列也能用到位置 2048；整体平移还能再增大编号。 |
| 任务要求跨多远找证据？ | 4096 格里证据可能就在上一格，也可能相距 4095 格。 |

### 就算「蓝」的分数不变，为什么它拿到的份额还会掉？

假设把匹配分数取指数后，「蓝」有 4 份，其他每个可见键各有 1 份，包括「问」自己。先只在开头添记录，始终让「甲 蓝」紧挨「问」。猜一猜：有几格时，「蓝」只剩一半？

<form class="rag-reel" id="key-race" tabindex="-1" aria-labelledby="key-race-title">
<div class="rag-toolbar">
<strong id="key-race-title">「蓝」仍紧邻「问」，份额能从三分之二掉到三分之一吗？</strong>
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
<figure class="diagram" id="key-race-full" title="固定证据强度，只加竞争者"><img src="assets/key-race.svg" width="468" height="414" alt="蓝有四份，其他键各一份。三、五、九格时它分别占 4/6、4/8、4/12。" /></figure>
<p><strong>词元个数和份数不同</strong>每条记录下方把「蓝」的四份集中画在左边，灰块是其余键的份数。它们表示取指数后的量，不是位置。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="key-race-1" title="1 / 4　三个候选"><img src="assets/key-race-1.svg" width="468" height="414" alt="三个键中，蓝占四份，甲与问各一份，合计六份。" /></figure>
<p><strong>先有两个竞争者</strong>归一化时，连「问」自己的键也要算。四份除以六份，得到三分之二。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="key-race-2" title="2 / 4　五个候选"><img src="assets/key-race-2.svg" width="468" height="414" alt="前面增加乙红，蓝的四份不变，总量从六份增到八份。" /></figure>
<p><strong>证据优势没丢，份额却掉了</strong>每个新键只加一份。总量变成八份，「蓝」刚好占一半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="key-race-3" title="3 / 4　九个候选"><img src="assets/key-race-3.svg" width="468" height="414" alt="前面再增加四格，蓝仍是四份，全部共十二份。" /></figure>
<p><strong>又多四个对手</strong>八个普通键合起来已经是「蓝」的两倍。相邻的两个字没拆开，「蓝」也只能拿三分之一。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="key-race-4" title="4 / 4　单独遮住证据键"><img src="assets/key-race-4.svg" width="468" height="414" alt="九格输入中只屏蔽蓝，蓝的四份消失，其他八个键各占八分之一。" /></figure>
<p><strong>看不见和占得少不同</strong>最后只改九格记录的掩码。原来挤在一起的八个普通键要重新瓜分全部份额。</p>
</div>
</div>
</form>

可见键共 $N$ 个且包含「蓝」时，它占 $4/(4+N-1)$。从 3 格到 5 格再到 9 格，份额由 $2/3$ 降到 $1/2$、$1/3$。这是固定分数的对照，不是实测注意力；**竞争变多**和**距离变远**是两种不同的压力。若可见集合中根本没有它，连这条分式也不能套用。

单次旋转保长度，不保证单个内积、内积绝对值或归一化权重随距离单调下降。多频率相加的上界趋势不是每对词的命令，见 [L03 资料 §8.1：走远反而回升](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=decay-rebound)。何况有些任务正需要读回远处那一项。

## 6. 把尺子压短一半，旧键还合用吗？

查表式绝对位置常有索引上限。固定正弦和旋转公式可以继续算更大的位置，但模型未必见过对应的相位组合、距离或竞争规模。换个想法，把每个位置先除以 2 再编码。长记录里的「蓝」和「问」会各转多少？

<form class="rag-reel" id="scale-change" tabindex="-1" aria-labelledby="scale-change-title">
<div class="rag-toolbar">
<strong id="scale-change-title">把坐标除以 2，旧缓存要不要管？</strong>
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
<figure class="diagram" id="scale-change-full" title="新尺量两端"><img src="assets/scale-change.svg" width="468" height="414" alt="键在逻辑位置 1，查询在 4。统一使用每格 0.1 弧度的尺度，角差是负 0.3。" /></figure>
<p><strong>位置号没变，尺子的刻度变了</strong>两行都从零开始，蓝点是键的角度，紫点是查询的角度。下方箭头从查询指向键。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="scale-change-1" title="1 / 4　用原尺读长记录"><img src="assets/scale-change-1.svg" width="468" height="414" alt="每格 0.2，蓝在 0.2，问在 0.8，差负 0.6。" /></figure>
<p><strong>先量一次三步</strong>横向一小格是 0.2 弧度。箭头跨三格，长度对应 0.6 弧度。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="scale-change-2" title="2 / 4　两端同时压缩"><img src="assets/scale-change-2.svg" width="468" height="414" alt="两行刻度间距都减半，蓝在 0.1，问在 0.4，差负 0.3。" /></figure>
<p><strong>整段都用新尺</strong>键和查询分别向左移到一半的位置。逻辑距离仍是三步，角差减半。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="scale-change-3" title="3 / 4　缓存沿用原尺"><img src="assets/scale-change-3.svg" width="468" height="414" alt="蓝的刻度回到每格 0.2，问仍每格 0.1。混用的差为负 0.2。" /></figure>
<p><strong>只换查询的尺</strong>若键在换尺之前就已经转完，读出来仍是 0.2。差值箭比整段用新尺时更短。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="scale-change-4" title="4 / 4　把键放回新尺"><img src="assets/scale-change-4.svg" width="468" height="414" alt="蓝的角度改为 0.1，问仍为 0.4，差恢复到负 0.3。" /></figure>
<p><strong>恢复这一对的角差</strong>固定内容时，按新尺重新得到键就能修正这对角度。深层内容本身变了怎么办？还要同整段重算比较。</p>
</div>
</div>
</form>

原来每格 0.2 弧度，现在只隔 0.1。三步的角差从 −0.6 变成 −0.3，**相邻两格也挤近了**。如果旧键仍按原尺转了 0.2，新查询却已经按新尺转了 0.4，混算出来是 −0.2，哪套规则都不符合。这里缩的是编码坐标，不是把两个词元合并，也不是把位置取整。

- 固定模型和规则，直接送未见的长度与距离，才是在测原规则的直接外推。
- 压缩坐标或按当前长度换频率，改变了打分规则。旧状态要与新规则相容；即便重转了键，深层的历史内容也可能已因先前的打分而不同。要同整段新规则严格对照，可从头重算前缀。
- 再用长样本训练或微调，属于长度适配。要重新测原长度和长距离，不能继续称为未训练的直接外推。

**读实验时先看长度属于哪个阶段。** RoFormer v5 §4.2 的英文预训练上限是 512；§4.5 的中文实验另有分阶段预训练，上限曾到 1536，随后比较下游的 512 和 1024 截断。这不是一份只练到 512、从未见过更长序列的模型直接外推到 1024。§4.5.5 也没有给出更快收敛和长文本优势的完整机制解释。原始 Transformer §3.5 选择正弦位置编码时把外推列为动机，并未许诺任意长度都有效。见 [L03 资料：加法位置的交叉项](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=addition-shift)。

## 7. 怎样设计一次能区分「长」和「远」的测试？

把两张色牌扩成许多互不重复的键，每张配一个随机值，末尾询问其中一张。若训练只用 64 和 128 格，各占一半样本，到了 256 格答错，你会先测「证据紧挨问题」还是「证据放在最前面」？

<form class="rag-reel" id="trial-grid" tabindex="-1" aria-labelledby="trial-grid-title">
<div class="rag-toolbar">
<strong id="trial-grid-title">答错 256 格的题，下一题出多远？</strong>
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
<figure class="diagram" id="trial-grid-full" title="长度和距离交叉取样"><img src="assets/trial-grid.svg" width="468" height="414" alt="训练长度为 64、128，额外测 256、512。每行包含距离 1、31、61 和该行长度减 2。" /></figure>
<p><strong>格子里填的是距离</strong>前三列可以纵向比较。最右列把证据值放到位置 1，数字随长度改变。所有格子都要另填模型结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trial-grid-1" title="1 / 4　先在熟悉长度出题"><img src="assets/trial-grid-1.svg" width="468" height="414" alt="先选 64 与 128 格记录中距离为 1 的题。" /></figure>
<p><strong>先确认会做题</strong>若在见过的长度下连最近的牌都查不到，直接拿 512 格考它，答错了也分不清原因。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trial-grid-2" title="2 / 4　纵向加长"><img src="assets/trial-grid-2.svg" width="468" height="414" alt="把距离 1 的列延长到 256 与 512 格。" /></figure>
<p><strong>专查长而近</strong>目标仍在最后一个记录位。只在前面加无关记录，观察长输入中的候选竞争和内容变化。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trial-grid-3" title="3 / 4　横向拉开距离"><img src="assets/trial-grid-3.svg" width="468" height="414" alt="在每个长度下加上距离 31、61 的两列。" /></figure>
<p><strong>比较同一行</strong>保持长度不变，把证据往前放。先在同一长度看距离效应，再跨行比较同样的距离。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trial-grid-4" title="4 / 4　单列最远的对照"><img src="assets/trial-grid-4.svg" width="468" height="414" alt="最后一列各为 62、126、254、510，即序列长度减 2。" /></figure>
<p><strong>为什么不是长度减一？</strong>第 0 格放的是键，第 1 格才是被问到的值。末格编号是长度减一，再减 1 才是所测距离。</p>
</div>
</div>
</form>

这是**待做的实验设计**。行是总长度，列是证据距离。前三列用相同距离跨长度比较；尾列让证据值始终处在位置 1，距离随长度变化，不能把它单独当成长度效应。格子是待测条件，不是准确率。

<details>
<summary>怎样造题、设对照和报告结果，才不容易被捷径骗过？</summary>

1. 固定分词和分隔符，按实际 token 数计长。可将目标键、值放在连续两格，末格是一枚带所问键标识的查询。用与目标无关的其他键值对和中性填充凑足长度；目标键在记录区唯一，填充不泄露答案。训练和评测分开键值组合与随机种子，平衡各答案、各位置，避免记住某键最常配的值或总猜末项。
2. 用按定义查表的程序先核对题目、目标位置和可见性。移除证据并用等长干扰替代，或置换配对并更新正确标签，检查成绩是否仍可靠无关线索维持。查表结果只是数据检查，不是模型成绩。
3. 固定权重与频率。长度轴固定距离，在更早处增添无关记录；距离轴固定长度，移动整对键值，配平干扰。另设两项实现对照：内容与可见图不变，只共同平移所有坐标；完整前缀不变，只改变分块方式。前者还可暴露大坐标的数值问题。不要看到测试成绩后逐档调频，也别只挑一个恰好转回来的距离。
4. 先看 64、128 是否学会，再看 256、512。逐格报精确答案准确率、样本数和重复种子的离散度。另做语言建模时，在相同分词和计分区间报告验证负对数似然（NLL）；它不能代替检索正确率。
5. 同时报有效训练 token、更新次数、验证开销、计时和峰值内存边界。同 token 预算未必同配对算量，见 [专题 2：控制训练条件](#/c/stanford-cs336-2026/lec/ext02?v=notes)、[L02：乘加计量](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=one-cell) 和 [专题 4：因果配对](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=causal-work)。

合成检索成功，支持的只是这个分布下的检索能力，不能改写成长文理解或推理保证；单次失败也不足以否定一种编码。

</details>

## 8. 换一张记录，先自己判错

<details>
<summary>1. 输入只有一列，短行和长行的位置号必定都是 0 吗？</summary>

只有局部槽位都是 0。接着两格和四格前缀，逻辑位置分别是 2、4；已有 2048 格就可以是 2048。缓存地址另查映射。

</details>

<details>
<summary>2. 两端都加 100，和只把查询清零，哪个保留原来的 −3？</summary>

前者：$101-104=-3$。后者：$1-0=+1$。平移还要求内容、可见性、频率和其他位置路径满足等价条件。

</details>

<details>
<summary>3. 保范数、相对旋转、长程衰减，哪一个足以保证任意远都能答对？</summary>

都不够。局部变换性质管不了训练分布、候选竞争、数值精度或任务真正需要的远端信息。窗口甚至能直接挡住答案。

</details>

<details>
<summary>4. 预训练到过 1536，下游截断到 1024，能说是从 512 零样本外推吗？</summary>

不能。先区分实验、预训练历史、后续适配与下游截断，不能拿另一组的 512 拼接结论。

</details>

<details>
<summary>5. 分块后只有「红」的输出先变了，该先改转速吗？</summary>

不改。核对「红」是不是位置 3、能否读到 0 至 3、旧键是否重复旋转，排除补位、漏历史和随机性。若本就要求两篇文档隔离，则应换成隔离的基准，不能拿连续记录当答案。

</details>

## 来源与阅读边界

- Jianlin Su、Yu Lu、Shengfeng Pan、Ahmed Murtadha、Bo Wen、Yunfeng Liu，[RoFormer: Enhanced Transformer with Rotary Position Embedding，2104.09864v5](https://arxiv.org/abs/2104.09864v5)。核对 §3.2.2–3.3 的相对旋转、§3.4.3 的上界、§4.2 与 §4.5 的实验阶段及限制。后三处是编者选读。固定版为 [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/)，这里只独立讨论坐标检查和可检验的推断，不翻译、改绘或转载原作。精读在 [L03 资料](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)。
- Ashish Vaswani 等，[Attention Is All You Need，1706.03762v7](https://arxiv.org/abs/1706.03762v7)，§3.5 正弦编码动机、§4 路径与范围。arXiv 非独占分发许可不等于公众全文翻译许可。精读在 [L03 资料](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=addition-shift)。
- Tatsunori Hashimoto，Stanford CS336 Spring 2026，[L03 固定讲义](https://raw.githubusercontent.com/stanford-cs336/lectures/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_03.pdf)，位置编码与 Q/K 旋转部分。讲义是学期后快照；文中讲述时间据 [L03 中文译稿](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p32) 的字幕分段，不用讲义推算时间。
- CS336 Staff，[A1 Basics，Spring 2026 v26.0.3](https://raw.githubusercontent.com/stanford-cs336/assignment1-basics/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf)，§3.4.3 与 §3.4.4 开头，仅定位位置输入和归一化。色牌、坐标、平均数、分步图和实验协议为独立教学示例，不是课程作业实现。见 [公共资料与 AI 政策](#/c/stanford-cs336-2026)。

### A1 第一方文档许可

A1 的 MIT 许可不延伸到论文、第三方图像、数据或服务。缓存规则和实验设计不是 Stanford 官方要求。

Copyright 2025 Stanford University

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the “Software”), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
