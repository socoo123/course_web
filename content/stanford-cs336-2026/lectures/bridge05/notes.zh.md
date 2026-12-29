---
source: Stanford CS336 Spring 2026 · L02 录制版讲义；PyTorch 2.9 文档
license: 编者自拟借书台示例、图解与微例。讲义、文档及软件的权利归各自作者。
status: L02 前的编者先修。CPU 微例使用 PyTorch 2.5.1；跨设备一图按 API 约定推演，不是 GPU 实测。
---

# PyTorch 的内存语义：改了哪一格，谁会跟着变？

图书馆有甲、乙两处借书台。甲台早、午、晚各借出 **0、1、2** 本，乙台是 **3、4、5** 本。你要按时段比较两处柜台，把两行三列改成三行两列，第一行却写着 **0、1**。乙台早班的 3 去哪儿了？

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

<form class="rag-reel" id="desk-swap" tabindex="-1" aria-labelledby="desk-swap-title">
<div class="rag-toolbar">
<strong id="desk-swap-title">要按时段比较，两列各该放谁？</strong>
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
<figure class="diagram" id="desk-swap-full" title="从两处借书台看早班"><img src="assets/diagrams/desk-swap.svg" width="464" height="414" alt="原表甲为 0、1、2，乙为 3、4、5；重分组第一行是 0、1，换轴第一行是 0、3。" /></figure>
<p><strong>形状都对，先挑一行验收</strong>看下方两张三行两列的表。哪一张的第一行能让你比较甲、乙两处的早班？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="desk-swap-1" title="1 / 3　先分清行和列"><img src="assets/diagrams/desk-swap-1.svg" width="464" height="414" alt="甲台早午晚分别为 0、1、2，乙台为 3、4、5。逐行读完甲才轮到乙。" /></figure>
<p><strong>先读完甲，再读乙</strong>两行是两处柜台，三列是三个时段。绿色都来自甲，紫色都来自乙。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="desk-swap-2" title="2 / 3　按原次序每两个分一组"><img src="assets/diagrams/desk-swap-2.svg" width="464" height="414" alt="六个数按 01、23、45 切开。0 和 1 都是甲台，分别属于早班和午班。" /></figure>
<p><strong>第一行混入午班</strong>直接把六个数每两个分一组，得到三行。原来的第一个 1 仍紧跟着 0，没有人去取乙台的数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="desk-swap-3" title="3 / 3　把每一列变成一行"><img src="assets/diagrams/desk-swap-3.svg" width="464" height="414" alt="按时段从上到下取数。三组是 0 和 3、1 和 4、2 和 5，每一组都一绿一紫。" /></figure>
<p><strong>沿原来的列取数</strong>在早班这一列取甲的 0 和乙的 3，再去午班、晚班。换轴后每一行才对应同一时段。</p>
</div>
</div>
</form>

把原表叫作 `x`。读到 `x[1, 0]` 时，从 0 开始数行、数列：第 1 号行是乙台，第 0 号列是早班。**先把这个 3 找对，再看有没有搬数据。**

| 操作 | 每行放什么 | 按行看到的数 |
| --- | --- | --- |
| `x` | 一处柜台的三个时段 | `[0, 1, 2]`、`[3, 4, 5]` |
| `x.view(3, 2)` | 原来的读数每两个一组 | `[0, 1]`、`[2, 3]`、`[4, 5]` |
| `t = x.transpose(0, 1)` | 同一时段的两处柜台 | `[0, 3]`、`[1, 4]`、`[2, 5]` |

前者**重新分组**，保持原来的逐行顺序；后者**交换两条轴**，把 `x[1, 0]` 变成 `t[0, 1]`。两种操作在这里都没复制数据。形状只能告诉你有几行几列，不能告诉你第一行是不是早班。

## 1. 不搬数据，怎么换一种读法？

想象把原表两行首尾相接，放进一长排有编号的槽。保存实际字节的这块地方叫**存储**（storage）。表本身还要说明从哪里开始读、每行读几个数、换行要走多远。换一种说明就能得到另一张表，这叫**视图**（view）。

现在只看午、晚两班，记为 `s = x[:, 1:]`。小表宽两列。从它的左上角往下换一行，应该走两格还是三格？

<form class="rag-reel" id="slot-walk" tabindex="-1" aria-labelledby="slot-walk-title">
<div class="rag-toolbar">
<strong id="slot-walk-title">从切片的左上角走到乙台午班</strong>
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
<figure class="diagram" id="slot-walk-full" title="从存储开头量距离"><img src="assets/diagrams/slot-walk.svg" width="464" height="414" alt="切片 s 去掉早班。先跳 1 格到起点，再跳 3 格找下一行。4 号槽起始于字节偏移 32。" /></figure>
<p><strong>先数格，再换算字节</strong>上面是表，下面是存储。每格 8 字节。丢掉早班后，乙台午班离存储开头是 24 还是 32 字节？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slot-walk-1" title="1 / 4　在原表走两条路"><img src="assets/diagrams/slot-walk-1.svg" width="464" height="414" alt="从 0 号槽沿列方向加 1 到 1 号槽，沿行方向加 3 到 3 号槽。" /></figure>
<p><strong>向右一步，向下一步</strong>从甲台早班出发，向右是甲台午班，向下是乙台早班。它们在存储里相隔的格数不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slot-walk-2" title="2 / 4　先跳过甲台早班"><img src="assets/diagrams/slot-walk-2.svg" width="464" height="414" alt="早班列不在切片里了。切片第一项是存储中 1 号槽的值 1，六格存储都还在。" /></figure>
<p><strong>只改读数的起点</strong>午班是切片的第一列。把起点从 0 号槽挪到 1 号槽，不用删除存储里的早班记录。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slot-walk-3" title="3 / 4　换柜台，仍要走三格"><img src="assets/diagrams/slot-walk-3.svg" width="464" height="414" alt="从 1 号槽向后走 3 格到 4 号槽。中途越过甲晚和乙早。" /></figure>
<p><strong>切片的宽度不是步长</strong>切片虽然只有两列，换行仍得跨三格。只跨两格会读到 3，那是乙台早班。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slot-walk-4" title="4 / 4　把格数换算成字节"><img src="assets/diagrams/slot-walk-4.svg" width="464" height="414" alt="刻度从 0 到 48，每格 8 字节，指针落在偏移 32，读到数值 4。" /></figure>
<p><strong>起点也要算进去</strong>前面共有 1 加 3 格。乘上每格 8 字节，才得到相对于整块存储的字节偏移。</p>
</div>
</div>
</form>

**起点偏移**（storage offset）是从整块存储开头到这张表左上角的距离。**步长**（stride）是只改一个下标、把它加 1 时跨过的格数。两者都按**元素**计，不按字节计。

| 读法 | 形状 `shape` | 步长 `stride()`：下、右 | 起点 `storage_offset()` |
| --- | --- | --- | --- |
| 原表 `x` | `(2, 3)` | `(3, 1)` | 0 |
| 换轴 `t` | `(3, 2)` | `(1, 3)` | 0 |
| 午晚 `s` | `(2, 2)` | `(3, 1)` | 1 |

例如 `s[1, 0]` 从 1 号槽再往后走 3 格，到 4 号槽。这里每个数是一个 `int64`，占 8 字节，所以从偏移 **32 字节**处开始读。换个方向试试：`t[2, 1]` 从 0 出发，向下两步各走 1，向右一步走 3，落在 5 号槽，字节偏移是 **40**。

数字恰好和槽号相同只是为了好算。若把 3 改写成 99，槽号还是 3，位置没有动。

<details>
<summary>任意多条轴怎样算？如何用地址区分两个起点？</summary>

以下只讨论有实际存储的普通 PyTorch `strided` 张量，不把结论套到稀疏布局、`meta` 张量或特殊子类上。第 $k$ 轴的下标是 $i_k$，步长为 $s_k$，起点偏移为 $o$，元素占 $b$ 字节。相对于存储开头的字节偏移为

$$
b\left(o+\sum_{k=0}^{d-1}i_k s_k\right).
$$

`dtype` 决定怎样解释字节，`element_size()` 告诉你每格几字节。以下小例只比较同时存活、非空、同设备的普通 CPU 张量：

```python
import torch
x = torch.arange(6, dtype=torch.int64).reshape(2, 3)
s = x[:, 1:]
print(s.stride(), s.storage_offset(), s.element_size())  # (3, 1) 1 8
print(s.untyped_storage().data_ptr() == x.untyped_storage().data_ptr())  # True
print(s.data_ptr() - x.data_ptr())  # 8
```

`untyped_storage().data_ptr()` 看存储的起点，张量自己的 `data_ptr()` 看第一项。两个起点不要混用。同一块存储也不代表实际访问的格子一定重叠；这段观察不是通用别名检测器。

</details>

## 2. 六个数一个没少，为什么展平会报错？

把 `t` 变成长度为 6 的一行。`view(-1)` 中的 `-1` 表示让框架推算这一维的长度，**没有允许复制**。现在只有一条轴可走，必须给它一个固定步长。先拿早班的 0、3 定步长，试试看能不能再走到午班的 1。

<form class="rag-reel" id="flat-fail" tabindex="-1" aria-labelledby="flat-fail-title">
<div class="rag-toolbar">
<strong id="flat-fail-title">只给一个步长，能把换轴后的表读完吗？</strong>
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
<figure class="diagram" id="flat-fail-full" title="六个位置，五次跳转"><img src="assets/diagrams/flat-fail.svg" width="464" height="414" alt="换轴后要求的槽号依次为 0、3、1、4、2、5，相邻差交替为加 3 和减 2。" /></figure>
<p><strong>一维视图每次走同样远</strong>不要只数元素。把下方五次跳转依次念出来，试着给这条一维视图填一个固定步长。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="flat-fail-1" title="1 / 4　先试原表"><img src="assets/diagrams/flat-fail-1.svg" width="464" height="414" alt="原表的槽号为 0 到 5，连走五次加 1，每一处都吻合。" /></figure>
<p><strong>在原表上可以</strong>跨过一行末尾的 2，下一项刚好是 3。换不换行都只需加 1，可以把两轴并成一轴。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="flat-fail-2" title="2 / 4　先用第一次的距离"><img src="assets/diagrams/flat-fail-2.svg" width="464" height="414" alt="换轴后先从 0 到 3。若再加 3 就落在不存在的 6 号槽。" /></figure>
<p><strong>第一跳逼出了步长 3</strong>先取甲、乙的早班，槽号是 0 和 3。沿同一个方向再走 3 格，已经到了存储之外。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="flat-fail-3" title="3 / 4　看清真正的第三项"><img src="assets/diagrams/flat-fail-3.svg" width="464" height="414" alt="第三项应是甲台午班。必须从槽 3 退回槽 1，和第一步的方向相反。" /></figure>
<p><strong>下一次却要减 2</strong>接下来要开始午班，回到甲台。第二跳已经足够推翻固定步长的假设。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="flat-fail-4" title="4 / 4　把相邻差写全"><img src="assets/diagrams/flat-fail-4.svg" width="464" height="414" alt="五次跳转依次为加 3、减 2、加 3、减 2、加 3。展平不能共享原存储。" /></figure>
<p><strong>失败是有用的信号</strong>按行展平需要交替跳转。要求不复制的 view 找不到合法的一维描述，于是拒绝这次操作。</p>
</div>
</div>
</form>

这就是 `t.view(-1)` 抛出 `RuntimeError` 的原因。换轴本身没有错，错在要求一个固定步长表示 `0, 3, 1, 4, 2, 5`。保留两条轴就能表示，因为向下和向右可以分别有自己的步长。

### 反过来，隔着读一定会失败吗？

默认的**连续布局**要求按行读时逐格向前，不在中间跳过数据。连续足以让这里的表展平。但「不连续」不等于「不能展平」：一维步长可以是 2，不必是 1。

<form class="rag-reel" id="gap-pass" tabindex="-1" aria-labelledby="gap-pass-title">
<div class="rag-toolbar">
<strong id="gap-pass-title">不连续就一定不能用 view 吗？</strong>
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
<figure class="diagram" id="gap-pass-full" title="隔一列取一次"><img src="assets/diagrams/gap-pass.svg" width="464" height="414" alt="每行四格时，读到 0、2、4、6、8、10；每行三格时读到 0、2、3、5。第二种换行只走一格。" /></figure>
<p><strong>找出不合群的那一步</strong>两张表都从第一列开始隔列取数，读出的格子都不紧挨着。哪一张仍能用一个固定步长走到底？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gap-pass-1" title="1 / 4　先换成每行四格"><img src="assets/diagrams/gap-pass-1.svg" width="464" height="414" alt="一条从 0 到 11 的存储排成三行四列。" /></figure>
<p><strong>把表加宽做对照</strong>临时让每行放四个数。我们只想取第一、第三列，其他格子仍留在存储中。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gap-pass-2" title="2 / 4　只保留两列"><img src="assets/diagrams/gap-pass-2.svg" width="464" height="414" alt="留下 0、2，4、6，8、10 三对数。每行起点相距 4 格，两列相距 2 格。" /></figure>
<p><strong>两种步长配得上吗？</strong>从 0 到 2 加 2，从 0 到下一行同列的 4 加 4。试着沿绿色格逐行读下去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gap-pass-3" title="3 / 4　把六格读成一行"><img src="assets/diagrams/gap-pass-3.svg" width="464" height="414" alt="上表选中的六个槽在下方连成等距的序列，排尾跨到下一行也是加 2。" /></figure>
<p><strong>每次都跳过一格</strong>从 2 到 4，和从 0 到 2 一样远。新视图仍隔着读，没有把空隙挤掉。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="gap-pass-4" title="4 / 4　让每行少放一格"><img src="assets/diagrams/gap-pass-4.svg" width="464" height="414" alt="原来每行三格，隔列取到 0、2、3、5。相邻差为 2、1、2，展平视图失败。" /></figure>
<p><strong>同样的切法，这次失败</strong>回到借书表。乙台的早班紧跟在甲台晚班之后。中间这一跳变成加 1，无法再用同一个步长。</p>
</div>
</div>
</form>

判断方法：把要读的**槽号**列出来，看相邻差是否恒定。这个方法适用于这里把整张非空表按行展成一维的判断。换成别的目标形状，只需检查真正要合并的那些轴，不必要求整张表连续。

<details>
<summary>合并两轴的条件从哪里来？可直接试哪个反例？</summary>

设每行有 $m$ 项，横向步长为 $c$，换行步长为 $r$。从行首到行尾已经走了 $(m-1)c$，下一次还要走 $c$ 才到下一行的行首。所以对这里两条长度都大于 1 的轴，要求 $r=mc$。多条这样的轴连着合并，每处接缝都要满足

$$
\mathrm{stride}[i]=\mathrm{size}[i+1]\,\mathrm{stride}[i+1].
$$

原表是 $3=3\times1$，转置表却是 $1\ne2\times3$。若某轴长度为 1，根本不会在那条轴上走一步，不能机械地拿它的步长否决一个视图。空张量的形状推断也不靠上面这次走格子判断。

```python
import torch
q = torch.arange(12).reshape(3, 4)[:, ::2]
print(q.stride(), q.is_contiguous())  # (4, 2) False
print(q.view(-1).tolist(), q.view(-1).stride())  # [0, 2, 4, 6, 8, 10] (2,)

x = torch.arange(6).reshape(2, 3)
for table in (x.transpose(0, 1), x[:, ::2]):
    try:
        table.view(-1)
    except RuntimeError as err:
        print(table.stride(), type(err).__name__)
# (1, 3) RuntimeError
# (3, 2) RuntimeError
```

`q` 满足 $4=2\times2$。回到三列的原表，`x[:, ::2]` 只读槽 0、2、3、5，换行处只跨 1 格，$3\ne2\times2$。这两个失败都不是元素总数不一致。

</details>

## 3. 改成 reshape 就好了？先试着改一格

如果只要正确的形状和逻辑顺序，允许必要时复制，可以用 `reshape`。现在有两种写法：`x.reshape(-1)` 与 `t.reshape(-1)`。先得到两份结果，再把乙台早班从 3 更正成 99。**哪一份还显示旧数？**

<form class="rag-reel" id="flat-copy" tabindex="-1" aria-labelledby="flat-copy-title">
<div class="rag-toolbar">
<strong id="flat-copy-title">reshape 成功后，改原表能改到结果吗？</strong>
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
<figure class="diagram" id="flat-copy-full" title="同一份早班，改前和改后"><img src="assets/diagrams/flat-copy.svg" width="464" height="414" alt="换轴再展平得到独立存储 B。早班从 3 改为 99 后 A 变了，B 的第二项仍为 3。虚线表示先前复制次序。" /></figure>
<p><strong>把 3 改成 99 试一试</strong>用实线追踪复制，再看改值后的虚线。下方的 3 会跟着改吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="flat-copy-1" title="1 / 4　原表展平不必搬动"><img src="assets/diagrams/flat-copy-1.svg" width="464" height="414" alt="原表槽 0 到 5 与展平后的读数一一对齐，六条直箭头都指同一块数据的两种读法。" /></figure>
<p><strong>先试容易的那张表</strong>这里上下是同一块存储的两种读法。在这个例子里，直接把原表展平没有复制。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="flat-copy-2" title="2 / 4　换轴后先排早班"><img src="assets/diagrams/flat-copy-2.svg" width="464" height="414" alt="从 A 的 0 号槽和 3 号槽取值，写进 B 的前两格，后四格待填。" /></figure>
<p><strong>原来的相邻关系不合用</strong>现在改为把换过轴的表展平。要让 0、3 相邻，就按这个次序写进另一块存储。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="flat-copy-3" title="3 / 4　再排午班、晚班"><img src="assets/diagrams/flat-copy-3.svg" width="464" height="414" alt="从 A 的 1、4、2、5 号槽依次取值，B 的完整次序是 0、3、1、4、2、5。" /></figure>
<p><strong>复制遵守逻辑顺序</strong>下方六格是新数据区。现在只要逐格向右读，就能按早、午、晚依次比较两个柜台。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="flat-copy-4" title="4 / 4　改值不能沿旧路线传播"><img src="assets/diagrams/flat-copy-4.svg" width="464" height="414" alt="把 A 中乙台早班改为 99。虚线只表示复制时取过哪些槽，B 仍保存原来的 3。" /></figure>
<p><strong>这条路只走过一次</strong>通过转置表改写乙台早班。原表也看见了 99；展平副本没有再读原表，第二项还是 3。</p>
</div>
</div>
</form>

原表可以直接按槽号读，本例的展平结果和它共享数据。转置表要求的顺序没有单步长走法，只能另排一份。**同一个 API，这两次的写入效果不同。** 因此不能用 `reshape` 承诺后面会联动，也不能靠它保护原值。

<details>
<summary>同时留着视图和副本，实际改一次乙台早班</summary>

```python
import torch
x = torch.arange(6, dtype=torch.int64).reshape(2, 3)
t = x.transpose(0, 1)
a = x.reshape(-1)
b = t.reshape(-1)
c = t.contiguous()
t[0, 1] = 99
print(x.tolist())  # [[0, 1, 2], [99, 4, 5]]
print(a.tolist())  # [0, 1, 2, 99, 4, 5]
print(b.tolist())  # [0, 3, 1, 4, 2, 5]
print(c[0, 1].item())  # 3
```

`a` 的第 3 号位置才是乙台早班；`b` 的第 1 号位置是早班的旧值。`c` 在改值前已经另排过数据。下面各例都从未更正的原表重新开始。

</details>

## 4. 连续和独立，能不能只保证一个？

能。把原表交给 `contiguous()`，它已经符合要求，返回的还是它自己。把转置表交给 `clone()`，它另存了数据，但这里保留了转置的步长。**一个管怎样排列，一个管是不是副本。**

<form class="rag-reel" id="layout-copy" tabindex="-1" aria-labelledby="layout-copy-title">
<div class="rag-toolbar">
<strong id="layout-copy-title">要一份连续的，还是要一份独立的？</strong>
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
<figure class="diagram" id="layout-copy-full" title="副本也可能保留换轴的步长"><img src="assets/diagrams/layout-copy.svg" width="464" height="414" alt="A 按 0 至 5 排列；B 按 0、3、1、4、2、5 排列；C 仍按 0 至 5 排列。B、C 都是 t 的独立副本。" /></figure>
<p><strong>看槽号，不是看打印结果</strong>横线按物理上相邻的柜台或时段分组。B、C 打印出来完全相同，哪块能按槽号顺着读出每一行？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="layout-copy-1" title="1 / 4　原表直接返回"><img src="assets/diagrams/layout-copy-1.svg" width="464" height="414" alt="原表连续，再要求连续只返回 A 上的 x，没有第二块数据区。" /></figure>
<p><strong>没有得到备份</strong>在原表上要求默认连续，得到的就是原表。改返回值等于改原表。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="layout-copy-2" title="2 / 4　把 t 的行排紧"><img src="assets/diagrams/layout-copy-2.svg" width="464" height="414" alt="在 B 中按早、午、晚各两格排列，与 A 同时保留共 96 字节。" /></figure>
<p><strong>不合布局才搬</strong>转置表每一行的两个数原本隔着三格。把它们并排写入 B，得到步长为 2、1 的连续表。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="layout-copy-3" title="3 / 4　在新布局上展平"><img src="assets/diagrams/layout-copy-3.svg" width="464" height="414" alt="在 B 上建立一维视图，箭头指回原有的 B，没有新增第三块存储。" /></figure>
<p><strong>这一步不再复制</strong>把 B 展平成一行。两个对象共用 B，不会因为又有一个名字就多算 48 字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="layout-copy-4" title="4 / 4　从 t 另做一次 clone"><img src="assets/diagrams/layout-copy-4.svg" width="464" height="414" alt="C 是 t 的独立副本，但物理顺序与 A 相同，步长仍是 1、3。三块共 144 字节。" /></figure>
<p><strong>独立并不要求连续</strong>另从 t 复制到 C。这里默认保留转置的走法，从 C 的 0 号槽跨三格才能读到乙台早班。</p>
</div>
</div>
</form>

在本例里，`t.contiguous()` 与 `t.clone()` 都打印三行 `[0, 3]`、`[1, 4]`、`[2, 5]`。区别是前者向右只跨 1 格，后者向右仍跨 3 格。要同时保证新副本和默认连续布局，可以明确写 `t.clone(memory_format=torch.contiguous_format)`。

<details>
<summary>为什么算 48、96、144 字节？什么时候不值得先排紧？</summary>

这里从只有 `x`、`t` 的一块存储开始算，不沿用上一段代码里另外留下的副本。`x.numel() * x.element_size()` 是 $6\times8=48$ 字节，`t` 不另占 48 字节。保留 `t.contiguous()` 后共 96 字节；再从 `t` 另做一个 `clone()`，三份同时在，共 144 字节。这是数据区大小，不含张量描述、分配器对齐、缓存和临时工作区。

`contiguous()` 默认按 `torch.contiguous_format` 判断；指定其他格式时要按目标格式判断。`clone()` 默认用 `torch.preserve_format`，像这里的转置一样，若被访问的槽互不重叠且铺满一段存储，会保留步长。像 `q` 那样有空隙的步进切片则会排紧，不能把「保留」理解成适用于任意视图。

不是每个后续操作都需要默认连续。如果只要读 `t[2, 1]`，没必要为了取一个数先复制整张表。`t.contiguous().view(-1)` 的最后一步虽然不复制，前一步却已付过一次搬运成本。对照 [L02 的空间账本](#/c/stanford-cs336-2026/lec/lec02?v=notes&section=memory-limit)和[并轴时的元素顺序](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=pack-order)。

</details>

## 5. 两张小表一模一样，为什么只有一张能改回去？

午、晚两列可以写成 `s = x[:, 1:]`，也可以按列号取 `a = x[:, [1, 2]]`。先别看打印结果，猜一下：把 `s[1, 0]` 设为 40，再读取 `x[1, 1]` 和 `a[1, 0]`，会看到哪两个数？

<form class="rag-reel" id="slice-write" tabindex="-1" aria-labelledby="slice-write-title">
<div class="rag-toolbar">
<strong id="slice-write-title">两次都取午班、晚班，哪一份能改回原表？</strong>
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
<figure class="diagram" id="slice-write-full" title="顺着实线找改动"><img src="assets/diagrams/slice-write.svg" width="464" height="414" alt="左下是基本切片，右下是按列号列表取出的副本。把左下的 4 改为 40，原表相应格也变，副本不变。" /></figure>
<p><strong>先猜有几处会显示 40</strong>上方是原表，左下是切片，右下按列号列表取值。虚线表示当初抄过一次，不会自动同步。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slice-write-1" title="1 / 4　基本切片共用数据"><img src="assets/diagrams/slice-write-1.svg" width="464" height="414" alt="原表的午、晚两列映射到切片 s；早班仍在同一存储中，却不属于切片。" /></figure>
<p><strong>同一块也能互不重叠</strong>只要午、晚两列。早班和这个切片用的是同一块存储，却不会访问同一个槽。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slice-write-2" title="2 / 4　用列号列表再取一次"><img src="assets/diagrams/slice-write-2.svg" width="464" height="414" alt="按列表取第 1、2 号列，得到独立的 1、2、4、5，和 s 内容相同。" /></figure>
<p><strong>右边另抄四格</strong>一个整数列表也能选出这两列。取值时它做了副本，和左边数值相同，不代表共用数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slice-write-3" title="3 / 4　沿切片写回"><img src="assets/diagrams/slice-write-3.svg" width="464" height="414" alt="把 s 左下的 4 改为 40，折线返回原表乙台午班，右下副本仍为 4。" /></figure>
<p><strong>只有重叠的地方改变</strong>通过 s 写一个值，原表里乙台午班同步变为 40。早班不受影响，右侧副本也没变。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slice-write-4" title="4 / 4　这次直接给原表赋值"><img src="assets/diagrams/slice-write-4.svg" width="464" height="414" alt="直接用列号列表在原表把午晚四格设为 7。切片读到四个 7，旧副本仍为 1、2、4、5。" /></figure>
<p><strong>分清取值和赋值</strong>这次把列表写在原表赋值的左边，四个 7 确实进入了原表。先前取出的副本仍不受影响。</p>
</div>
</div>
</form>

看到的是 **40 和 4**。基本切片给出视图，整数列表属于高级索引，这里取值会复制。换成 `x[:, [1, 2]] = 7` 则是直接给原表赋值，不是修改刚才取出的 `a`。取值和赋值要分开判断。

能通过不同入口到达同一数据，就要留意**别名**（alias）。`y = x` 连对象都没换；`t` 和 `s` 是不同的张量对象，却仍读原存储。`x[:, 0]` 和 `s` 也共用这块存储，但一边只读早班，另一边只读午晚，格子根本不重叠。

这还解释了一个内存现象：`s` 只读 4 格，逻辑数据量是 **32 字节**，没有单独复制 32 字节；哪怕删掉原表的名字，只要 `s` 还在，它仍引用整块 **48 字节**的存储。如果长期只留一个小切片，独立复制小表并释放所有原存储引用，才有机会让大块空间被回收。复制当下两份会短暂共存。

## 6. 不让梯度回去，能保护原数吗？

把同一份记录转换成浮点表 `u`，让它可以求导。只取乙台早班这一格，计算「读数乘 2」。要问两个不同的问题：**写入会不会改到原槽？反向能不能把 2 传回原表？**

<form class="rag-reel" id="grad-lines" tabindex="-1" aria-labelledby="grad-lines-title">
<div class="rag-toolbar">
<strong id="grad-lines-title">一个数值，两条不同的联系</strong>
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
<figure class="diagram" id="grad-lines-full" title="哪种结果是独立快照？"><img src="assets/diagrams/grad-lines.svg" width="464" height="414" alt="视图和 detach 共用数据；视图和 clone 保留回传路径。先 detach 再 clone 得到两条关系都断开的副本。" /></figure>
<p><strong>一列问写值，一行问求导</strong>小条是一份还是两份存储。要保存不随原表改变、又不把之后的梯度传回原表的数字，该选哪一格？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="grad-lines-1" title="1 / 4　普通视图：两条路都在"><img src="assets/diagrams/grad-lines-1.svg" width="464" height="414" alt="两条读取箭头落在同一个 3.0 上；视图该项乘 2，反向会传回 2。" /></figure>
<p><strong>上看数据，下看梯度</strong>现在用可以求导的浮点表 u。视图与它指向同一格。单独把这一格乘 2 再反向，u 的对应梯度为 2。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="grad-lines-2" title="2 / 4　clone：只分开存储"><img src="assets/diagrams/grad-lines-2.svg" width="464" height="414" alt="clone 得到新的 3.0，有两个槽，反向仍能传回 2。" /></figure>
<p><strong>另存一份仍能求导</strong>复制出来的数字仍是由 u 算来的。在正常记录梯度时，乘 2 后的信号能沿复制操作传回去。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="grad-lines-3" title="3 / 4　detach：只断开梯度"><img src="assets/diagrams/grad-lines-3.svg" width="464" height="414" alt="detach 仍指向原槽，梯度通向 u 的路线则被切断。" /></figure>
<p><strong>不求导也可能改坏原值</strong>拿到的是同一块数据的另一个读写入口。它不再沿原来的图求导，但写进去仍会动到 u。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="grad-lines-4" title="4 / 4　先断开，再做独立副本"><img src="assets/diagrams/grad-lines-4.svg" width="464" height="414" alt="先 detach 后 clone，读取新槽，反向路径也不再连接 u。" /></figure>
<p><strong>两件事分别做</strong>先切断到 u 的求导关系，再把数值抄出来。改这份快照不会影响原表。</p>
</div>
</div>
</form>

在正常开启梯度记录、输入需要梯度时，普通可微视图、`reshape`、`contiguous` 都保留到输入的求导路径，即使其中某一步复制了数据。`clone()` 也是可微的。`detach()` 返回一个不沿旧图求导的张量，同时仍共享数据。若只想存一份不会联动的数值快照，用 `u.detach().clone()`。

<details>
<summary>不只看 requires_grad，真把 2 传回去</summary>

```python
import torch
x = torch.arange(6, dtype=torch.int64).reshape(2, 3)
u = x.to(torch.float32).requires_grad_()
v = u.clone()
w = u.detach()
frozen = u.detach().clone()
print(v.requires_grad, w.requires_grad, frozen.requires_grad)  # True False False
(2 * v[1, 0]).backward()
print(u.grad.tolist())  # [[0.0, 0.0, 0.0], [2.0, 0.0, 0.0]]
```

转换前的整数表不能要求梯度。这里的 `u` 是新建的可求导起点，反向到此为止。`detach()` 也不保留前向模式的自动微分信息。若给断开的结果重新开启求导，能从它开始记录新计算，不能靠这个开关补回旧图。再看[断开一条路会少算什么](#/c/stanford-cs336-2026/lec/bridge03?v=notes&section=bp-cut)。

</details>

### 一个会在反向时报错的反例

只改一件事：这次把数字平方。3 的平方是 9，要算平方在原来那一点的梯度，需要用到输入 3。前向结束后、反向开始前，通过 `detach()` 得到的别名把 3 改成 9。现在该返回 6、18，还是报错？

<form class="rag-reel" id="saved-check" tabindex="-1" aria-labelledby="saved-check-title">
<div class="rag-toolbar">
<strong id="saved-check-title">反向计算要找旧值时，原槽已经变了</strong>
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
<figure class="diagram" id="saved-check-full" title="同样写 9，为什么只有一种报错？"><img src="assets/diagrams/saved-check.svg" width="464" height="414" alt="对 3 平方后，通过共享数据写入 9，反向发现版本改变；另存后写入 9，原输入仍是 3，梯度为 6。" /></figure>
<p><strong>别混淆结果 9 和后来写的 9</strong>先把乙台早班的 3 平方。若此时修改一个不求导的张量，会影响这次反向计算吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="saved-check-1" title="1 / 4　先算平方"><img src="assets/diagrams/saved-check-1.svg" width="464" height="414" alt="前向输入是 3，结果是 9，原槽仍然是 3，反向尚未开始。" /></figure>
<p><strong>需要记住哪一个数？</strong>平方的梯度要用输入。前向计算为反向保留了所需信息，也记住了输入当时的版本。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="saved-check-2" title="2 / 4　从断图的别名写入"><img src="assets/diagrams/saved-check-2.svg" width="464" height="414" alt="从 detach 得到的别名把原槽从 3 改成 9。旧的平方结果并没有重算。" /></figure>
<p><strong>切断梯度没挡住写入</strong>此处特意做一次错误操作。通过共享数据的别名写 9，原表的 3 也被改了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="saved-check-3" title="3 / 4　反向取旧值受阻"><img src="assets/diagrams/saved-check-3.svg" width="464" height="414" alt="反向从结果出发，检查发现原槽版本变化，计算中止。" /></figure>
<p><strong>不会悄悄返回 18</strong>这次反向需要原输入。版本检查发现它被改过，抛出错误，而不是拿新的 9 代入。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="saved-check-4" title="4 / 4　重来，先复制再写"><img src="assets/diagrams/saved-check-4.svg" width="464" height="414" alt="从新输入 3 重新计算平方，修改独立快照，原槽不变。反向通过检查得到 6。" /></figure>
<p><strong>把改动留在副本里</strong>用全新的浮点表重做。先断图再复制，只改独立副本，原输入仍是 3，梯度为 6。</p>
</div>
</div>
</form>

**这里会报错。** 反向需要的输入被改写了。并不是每次原地修改都一定报错；要看这个操作为反向保留了什么。不要把 `detach()` 当作绕过原地检查的手段，也不要用 `.data` 绕开检查。

<details>
<summary>复现版本冲突，再只改一处让它通过</summary>

```python
import torch
for independent in (False, True):
    u = torch.arange(6, dtype=torch.float32).reshape(2, 3).requires_grad_()
    result = u.square().sum()
    other = u.detach().clone() if independent else u.detach()
    other[1, 0] = 9
    try:
        result.backward()
    except RuntimeError as err:
        print(type(err).__name__, u[1, 0].item())  # RuntimeError 9.0
    else:
        print(u[1, 0].item(), u.grad[1, 0].item())  # 3.0 6.0
```

每一轮都用新表。整张表逐项平方后相加，乙台早班这一格的梯度是原输入的两倍。第一次反向取回保存的输入时发现版本不符；第二次只改独立副本，原输入的版本没有变。对照 [L02：反向到底要保存哪些量](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=save-life)。

</details>

## 7. 调了 to，为什么下一行还是 CPU？

同事说：「我已经写过 `x.to('cuda:0')` 了。」假设设备可用，问题可能恰在这句话里：**他没有接住返回值。** 张量的 `to` 按要求返回结果，不会把变量 `x` 自动改指向新表。

<form class="rag-reel" id="tensor-move" tabindex="-1" aria-labelledby="tensor-move-title">
<div class="rag-toolbar">
<strong id="tensor-move-title">调用 to 以后，原表到底在哪里？</strong>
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
<figure class="diagram" id="tensor-move-full" title="目标设备变了，原表没有搬走"><img src="assets/diagrams/tensor-move.svg" width="464" height="414" alt="假设 CUDA 0 可用，迁移得到另一份 48 字节的数据，CPU 上仍有原表。" /></figure>
<p><strong>看上下两块数据区</strong>假设有可用的 CUDA 设备，只调用转换却把返回值丢掉，变量 x 会指到图的哪一排？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tensor-move-1" title="1 / 4　先请求当前设备"><img src="assets/diagrams/tensor-move-1.svg" width="464" height="414" alt="原表在 CPU，仍要 CPU 上的 int64。箭头回到原来的数据区。" /></figure>
<p><strong>要求已经满足</strong>默认设置下，设备和类型都不必改。返回的就是 x，不能拿来当备份。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tensor-move-2" title="2 / 4　同在 CPU 也能另存"><img src="assets/diagrams/tensor-move-2.svg" width="464" height="414" alt="指定 copy=True 后，原表下方多了一份同样宽的 CPU 数据区。" /></figure>
<p><strong>明确要求复制</strong>这次数据类型和设备都没变，但主动要求一份新数据，仍要为六个整数另留空间。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tensor-move-3" title="3 / 4　只把整数换成浮点数"><img src="assets/diagrams/tensor-move-3.svg" width="464" height="414" alt="六个 int64 共 48 字节，转为六个 float32 后占 24 字节。按字节数画出的下排只有一半宽。" /></figure>
<p><strong>宽度变了，格数不变</strong>仍在 CPU 上，把每格 8 字节的整数转换成每格 4 字节的浮点数。原表没有原地变成浮点表。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tensor-move-4" title="4 / 4　只换设备，不换类型"><img src="assets/diagrams/tensor-move-4.svg" width="464" height="414" alt="从 CPU 原表向 CUDA 0 的新表传输六个 int64，每份有效数据为 48 字节。图示条件是设备可用。" /></figure>
<p><strong>另一个设备，另一个返回值</strong>这次从原表出发，保留整数类型。若目标设备可用，接住返回的张量才能在那边使用它；原表仍在 CPU。</p>
</div>
</div>
</form>

在默认内存格式、`copy=False` 下，类型和设备都已匹配就返回自身。若改变类型或迁到另一台设备，使用返回的新张量。若明确需要另一份数据，即使设备不变也可以指定 `copy=True`。

把表交给在 `cuda:0` 上的计算，应使用 `y = x.to('cuda:0')` 得到的 `y`，并让参与同一次普通矩阵运算的其他张量也在相应设备上。手里已有的 CPU 视图 `s` 仍指向原存储，不会自动跟到新设备。上图按设备可用时推演；在 CPU 上就能先试清返回值规则。

<details>
<summary>不换设备也能验证：空操作、强制复制、数值转换</summary>

```python
import torch
x = torch.arange(6, dtype=torch.int64).reshape(2, 3)
print(x.to('cpu') is x)  # True
other = x.to('cpu', copy=True)
other[1, 0] = 99
print(x[1, 0].item(), other[1, 0].item())  # 3 99
x.to(torch.float32)  # 故意丢掉结果
print(x.dtype)  # torch.int64
y = x.to(torch.float32)
print(y.dtype, y.numel() * y.element_size())  # torch.float32 24
```

这里六个小整数都能精确转成 `float32`，不代表任意大整数都行。需要梯度的浮点张量转成整数时，结果不能再要求梯度。`view(dtype)` 则是另一种重载：它按新类型重新解释同一串字节，有末轴步长和对齐等要求，不是 `to(dtype)` 的数值转换。跨设备指定 `non_blocking=True` 只表示条件允许时尝试让主机异步继续，不保证搬运已经结束或一定更快。

</details>

## 8. 合上答案，换一个要求

<details>
<summary>只要乙台那一行，起点不在 0 号槽，还能连续吗？</summary>

能。`x[1:]` 从 3 号槽开始，顺着读 3、4、5，中间没有空隙。起点偏移 3 个元素，即 24 字节；它仍引用整块 48 字节的存储。要求连续并不能把这行从原存储里独立出来。

</details>

<details>
<summary>想按时段排成一行，既不能复制又必须沿原表读，能只换成 reshape 吗？</summary>

不能。需要的槽号是 0、3、1、4、2、5，差值不固定。`reshape` 能做出结果，是因为这里允许复制。若不许复制，只能改变后续要求，例如继续按二维转置视图读取。[再走一次跨行的两步](#/c/stanford-cs336-2026/lec/bridge05?v=notes&section=flat-fail)。

</details>

<details>
<summary>只留一张转置表的数值快照，不能联动、不能回传、还必须默认连续，怎么选？</summary>

对需要梯度的浮点转置表，先 `detach()`，再 `clone(memory_format=torch.contiguous_format)`。只做 `detach()` 仍共享数据；只做默认 `clone()` 仍可能保留换轴后的步长和求导路径；只做 `contiguous()` 则没有保证独立或断图。

</details>

## 来源与阅读范围

- Stanford CS336 Spring 2026，[L02 录制版讲义](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording)，[固定版本](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/var/traces/lecture_02_recording.json)内嵌 `lecture_02.py` 开场、`tensors_basics`、`tensors_memory`、`tensors_on_gpus`：衔接元素数、类型、设备与资源估算。本文为编者先修，不将各项 API 细节归为课堂原话。
- PyTorch Contributors，2.9 文档：[Storage](https://docs.pytorch.org/docs/2.9/storage.html) 的组成、Untyped Storage 与 Special cases；[stride](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.stride.html)、[storage_offset](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.storage_offset.html) 的定义；[Tensor Views](https://docs.pytorch.org/docs/2.9/tensor_view.html) 中的索引、赋值和视图规则。
- 同版 API：[transpose](https://docs.pytorch.org/docs/2.9/generated/torch.transpose.html) 的 strided 条件；[view](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.view.html) 的形状限制与类型重载；[reshape](https://docs.pytorch.org/docs/2.9/generated/torch.reshape.html)、[contiguous](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.contiguous.html)、[clone](https://docs.pytorch.org/docs/2.9/generated/torch.clone.html)、[detach](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.detach.html) 的复制、格式及梯度语义。
- 同版 [Autograd mechanics](https://docs.pytorch.org/docs/2.9/notes/autograd.html) 的 In-place correctness checks；[Tensor.to](https://docs.pytorch.org/docs/2.9/generated/torch.Tensor.to.html) 的设备、类型、强制复制和异步参数；[CUDA semantics](https://docs.pytorch.org/docs/2.9/notes/cuda.html) 开头的设备选择与迁移示例。
- PyTorch 上游 [v2.9.0 软件许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)为 BSD 三条款式，不延伸至讲义、录像或第三方资产。图与算例为自主讲解；文档版本、CPU 微例环境均不代表课程指定环境。
