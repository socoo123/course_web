---
source: MIT 6.S081 Fall 2020 LEC 7 全部英文自动字幕与官方问答提纲、板书；2020 pgtbl 分支及上游参考快照辅助校对
video: Q&A for Labs · 87:14
license: 自主学习笔记；课程提纲与板书为 MIT 课程团队材料，按 CC BY 3.0 US 署名，出处见页底
status: 从反例推导页表不变量；课程资料是编者选读，不是官方指定阅读；未运行实验
---

# 第 7 讲 · 子进程读到 7，为什么 write 却送出了 9？

**父子都还活着，子进程连续两次读取同一字节都得到 7。夹在中间的一次 `write`，内核却从这个地址取出了 9。** 假定没有并发改写子页，也没有 COW。先别查终端，试着只用两份页表解释这个自拟故障。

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

<form class="rag-reel" id="qa-family" tabindex="-1" aria-labelledby="qa-family-title">
<div class="rag-toolbar">
<strong id="qa-family-title">不用等父进程退出，怎样发现子内核表选错了页？</strong>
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
<figure class="diagram" id="qa-family-full" title="全图 · 让两份内容主动分叉"><img src="assets/diagrams/qa-family.svg" width="480" height="383" alt="同一虚拟地址 v 在父子中各有一份。底部实线是子内核表应有的去向，红色虚线是假设的错误别名。" /></figure>
<p><strong>让两份内容主动分叉</strong>同一虚拟地址 v 在父子中各有一份。底部实线是子内核表应有的去向，红色虚线是假设的错误别名。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-family-1" title="1 / 4　先做普通 fork"><img src="assets/diagrams/qa-family-1.svg" width="480" height="383" alt="父页 A 的字节复制到新页 B。此刻读哪个都是 7，用内容相等来验收映射会漏掉错误。" /></figure>
<p><strong>先做普通 fork</strong>父页 A 的字节复制到新页 B。此刻读哪个都是 7，用内容相等来验收映射会漏掉错误。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-family-2" title="2 / 4　引入一个错误别名"><img src="assets/diagrams/qa-family-2.svg" width="480" height="383" alt="若子内核表沿用父叶项的目标，子在用户态读 B，代表它执行的内核却读 A。这里并没有共享整棵父页表。" /></figure>
<p><strong>引入一个错误别名</strong>若子内核表沿用父叶项的目标，子在用户态读 B，代表它执行的内核却读 A。这里并没有共享整棵父页表。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-family-3" title="3 / 4　只改父页"><img src="assets/diagrams/qa-family-3.svg" width="480" height="383" alt="父把 A 写成 9。子仍在 B 读到 7，但用该地址发起 write 时，内核可能取到 9。无需任何页面被释放。" /></figure>
<p><strong>只改父页</strong>父把 A 写成 9。子仍在 B 读到 7，但用该地址发起 write 时，内核可能取到 9。无需任何页面被释放。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-family-4" title="4 / 4　同时检验两条路线"><img src="assets/diagrams/qa-family-4.svg" width="480" height="383" alt="在目标关系中，子内核表与子用户表落到 B。是否使用相同权限，是另一项独立检查。" /></figure>
<p><strong>同时检验两条路线</strong>在目标关系中，子内核表与子用户表落到 B。是否使用相同权限，是另一项独立检查。</p>
</div>
</div>
</form>

这个反例取自 [63:00 父子页能否互换的问答](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3780) 的思路。课上进一步追到父进程被回收；这里先让它存活，以便把“从一开始就指错页”与“后来内存被复用”分开。下面每个问题都分别查三件事：目标物理页、访问权限、对象是否还活着。

## 遇到哪种疑问，就从哪里开始

| 你的问题 | 本页的思考入口 | 中文译稿定位 |
|---|---|---|
| 代码很短，为什么挂住后却难以定位？ | 看故障现场之前，先找被破坏的前提 | [00:00–06:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t0000)、[27:00–36:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t1620) |
| `vmprint` 的数字怎样对应地址布局？ | 层级、地址、权限分开读 | [12:00–27:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t0720) |
| 复制根页，为什么会影响别的进程？ | “复制字节”未必“取得独立所有权” | [30:00–42:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t1800) |
| 为什么调度器要换回全局表？ | 映射仍正确，不代表页表仍活着 | [42:00–48:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2520) |
| 新 `copyin` 不是仍要查表吗？ | 去掉的是软件显式 walk | [48:00–57:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2880) |
| 父子数据一样，为什么不能用父 PTE？ | 相同内容与相同物理页不同 | [63:00–66:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3780) |
| 内核有最高控制权，权限还有什么意义？ | 防止误用与限制漏洞利用路径 | [57:00–63:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3420)、[69:00–72:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4140)、[81:00–84:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4860) |
| 能移走设备、删掉 trampoline 吗？ | 先分清局部实验与整体布局重设计 | [72:00–87:14](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4320) |

完整提问、现场推导、代码展示与课后交流见[中文译稿](#/c/mit-6.s081-2020/lec/lec07?v=draft)。本页把这些问题抽成可检查的条件，不按课堂顺序再讲一遍。

### 为什么 panic 比沉默好查？

`sepc` 能指出“哪条指令终于碰到了错误”，不一定能指出“哪条指令最先制造了错误”。试着沿[33:00 课堂的小步修改策略](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t1980)，先把症状拆成三类：

| 最早能看到的差异 | 优先追问 | 足以区分两个猜想的观察 |
|---|---|---|
| 换根后很快停止输出 | 取指、内核栈、设备哪条路径先失去映射？ | 分开看新根能否解释当前 PC、栈上的实际访问地址和串口地址。没有打印不证明 CPU 没在运行 |
| 系统调用继续返回，但字节不对 | 地址有效却指到了别人的页吗？ | 由同一 VA 独立求出用户页与当前内核别名的 PPN；比较字节值还不够 |
| 多次退出、回收后才失败 | 旧页表或别名是否比它指向的内存活得更久？ | 区分根页、下级页表页与数据页，按最后一次使用和释放时间排序 |

这是排查顺序，不是凭症状下诊断。尤其不要因为调度器找不到可运行进程，就反推 MMU 会自动修改 `proc.state`。地址翻译失败触发的是陷入；要到处理代码中才可能改变进程命运。

## “复制”到底复制了什么？

讨论页表时，“复制”至少有三种不同含义。若不先指出对象，很容易在 `fork` 和回收路径中混淆。

| 操作 | 得到了什么 | 没有自动得到什么 |
|---|---|---|
| 复制非叶 PTE | 另一条指向原下级页表的引用 | 独立的下级页表及独立修改权 |
| 复制叶 PTE | 对同一物理数据页的另一份映射 | 新的数据页 |
| 分配新页并复制页内字节 | 内容初始相同的独立物理页 | 与旧页相同的物理地址 |

课堂共享内核子树用的是第一种；将用户映射加入内核表用的是第二种；未使用 COW 的 2020 `uvmcopy` 为子进程复制用户内存，用的是第三种。

设用户表转换为 $U_p(v)$，进程内核表转换为 $K_p(v)$。对需要通过 `copyin` 读取的普通用户地址，目标是：

$$
K_p(v)=U_p(v)
$$

这里相等的是目标物理地址，**不是两边的权限位必须相等**。而对普通 `fork` 创建的父子进程，即使内容相同，通常也有：

$$
U_{parent}(v)\ne U_{child}(v).
$$

举例取 `v=0x4018`，父页首 `0x81003000`、子页首 `0x81009000`。低 12 位始终是 `0x018`，所以要比较的目标是 `0x81003018` 和 `0x81009018`。即使 `memcmp` 一时看不出不同，页号已经能判定它们不是同页。这是普通 `uvmcopy` 的模型，不是后续的 COW 分支。

如果误令 $K_{child}(v)=U_{parent}(v)$，错误不仅是“父退出后会读坏”。即使父还活着，子在用户态看到的是子页，进入内核复制时读到的却可能是父页：同一个进程在两个模式下观察到不同数据。父页释放后，问题才进一步变成悬空别名。完整课堂追问与讲者口述的精确化见中文译稿 [63:00–66:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3780)。

### 追问：只复制根页，能独立释放吗？

<form class="rag-reel" id="qa-subtree" tabindex="-1" aria-labelledby="qa-subtree-title">
<div class="rag-toolbar">
<strong id="qa-subtree-title">把根页复制 4096 字节，得到了几棵独立的树？</strong>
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
<figure class="diagram" id="qa-subtree-full" title="全图 · 按边的去向判断所有权"><img src="assets/diagrams/qa-subtree.svg" width="480" height="397" alt="以课堂的共享思路为例，进程低区需要独立修改，高区中不变的内核正文可以共用。图省略未展示的层级和其他根项。" /></figure>
<p><strong>按边的去向判断所有权</strong>以课堂的共享思路为例，进程低区需要独立修改，高区中不变的内核正文可以共用。图省略未展示的层级和其他根项。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-subtree-1" title="1 / 4　只看全局根"><img src="assets/diagrams/qa-subtree-1.svg" width="480" height="397" alt="根项 0 和 2 是指向下级页表的引用。H 表示以 0x80000000 起头的这一支，不表示所有高地址。" /></figure>
<p><strong>只看全局根</strong>根项 0 和 2 是指向下级页表的引用。H 表示以 0x80000000 起头的这一支，不表示所有高地址。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-subtree-2" title="2 / 4　只复制根页"><img src="assets/diagrams/qa-subtree-2.svg" width="480" height="397" alt="现在根页有两份，下面的 L、H 仍各一份。通过红色虚线改动 L 中的项，另一个根也能看见。" /></figure>
<p><strong>只复制根页</strong>现在根页有两份，下面的 L、H 仍各一份。通过红色虚线改动 L 中的项，另一个根也能看见。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-subtree-3" title="3 / 4　把会改的低区分开"><img src="assets/diagrams/qa-subtree-3.svg" width="480" height="397" alt="进程分支需要容纳自己的用户别名和所需设备映射。保持不变的 H 仍可共享，属于课堂设计选择。" /></figure>
<p><strong>把会改的低区分开</strong>进程分支需要容纳自己的用户别名和所需设备映射。保持不变的 H 仍可共享，属于课堂设计选择。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-subtree-4" title="4 / 4　试着逆向回收"><img src="assets/diagrams/qa-subtree-4.svg" width="480" height="397" alt="若回收进程时把共享的 H 当私有子树拆掉，全局根的引用不会自动消失。根页的分配者不一定拥有每棵下级树。" /></figure>
<p><strong>试着逆向回收</strong>若回收进程时把共享的 H 当私有子树拆掉，全局根的引用不会自动消失。根页的分配者不一定拥有每棵下级树。</p>
</div>
</div>
</form>

要判断低区是否可共享，算索引比凭高低印象可靠：`0x80000000 >> 30 = 2`，而 `0x0c000000 >> 30 = 0`。因此根项 0 下面既可能有用户别名，又有不可随意覆盖的设备窗口。高处的内核栈是否适合共享，还要看设计中哪一层会变化；“高地址”本身不是所有权标记。

`freewalk` 用的判别与释放责任也不同：`V=1` 且 `R/W/X` 全清时，它把目标当作下级页表页；遇到仍有效的叶子则报 `freewalk: leaf`。前者告诉它**往哪里走**，没告诉它**是否有权释放**。若换成共享子树的设计，直接套用私有树的递归回收就会破坏其他根。见 [36:00 什么才算共享](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2160)、[39:00 根索引实算](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2340) 与 [分支脚本的 PTE 解码](#/c/mit-6.s081-2020/lec/lec07?v=materials&section=qa-decoder)。

## 映射相同，为什么仍然必须切页表？

调度器返回后是否切回全局表，不能只比较两张表里的地址值。还要问：**谁负责让这张表继续存在？**

假设进程 P 已退出，CPU 还用 P 的内核页表执行调度器。短时间内，内核代码和数据也许仍能正常访问，因而表面上看不出问题。一旦 P 被 `wait` 回收，这张页表占用的物理页就可能被填充、加入空闲链表、分配给别的用途。下一次转换才暴露错误，故障与错误切换之间相隔很远。

<form class="rag-reel" id="qa-lifetime" tabindex="-1" aria-labelledby="qa-lifetime-title">
<div class="rag-toolbar">
<strong id="qa-lifetime-title">退出时没事，为什么 wait 之后才坏？</strong>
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
<figure class="diagram" id="qa-lifetime-full" title="全图 · 画出最后一个使用者"><img src="assets/diagrams/qa-lifetime.svg" width="480" height="391" alt="KP 是设想中的进程内核根，G 是稳定的全局根。纵向时间向下；右边的回收不能越过左边的锁交接。" /></figure>
<p><strong>画出最后一个使用者</strong>KP 是设想中的进程内核根，G 是稳定的全局根。纵向时间向下；右边的回收不能越过左边的锁交接。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-lifetime-1" title="1 / 4　P 让出 CPU"><img src="assets/diagrams/qa-lifetime-1.svg" width="480" height="391" alt="P 已退出，但相关内存还未回收。调度器接过执行权时，硬件不会因为 C 变量换了值就自动改 satp。" /></figure>
<p><strong>P 让出 CPU</strong>P 已退出，但相关内存还未回收。调度器接过执行权时，硬件不会因为 C 变量换了值就自动改 satp。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-lifetime-2" title="2 / 4　故意漏掉切回动作"><img src="assets/diagrams/qa-lifetime-2.svg" width="480" height="391" alt="调度器仍靠 KP 取指。与 G 相同的内核映射让这一步看似正常，释放锁却让另一个执行流有机会回收 P。" /></figure>
<p><strong>故意漏掉切回动作</strong>调度器仍靠 KP 取指。与 G 相同的内核映射让这一步看似正常，释放锁却让另一个执行流有机会回收 P。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-lifetime-3" title="3 / 4　另一个 hart 完成回收"><img src="assets/diagrams/qa-lifetime-3.svg" width="480" height="391" alt="若 KP 已释放，旧的物理页可以被覆盖或复用。还依赖它的执行流不保证立刻出错，更不保证下一次查表正确。" /></figure>
<p><strong>另一个 hart 完成回收</strong>若 KP 已释放，旧的物理页可以被覆盖或复用。还依赖它的执行流不保证立刻出错，更不保证下一次查表正确。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-lifetime-4" title="4 / 4　比较安全的先后关系"><img src="assets/diagrams/qa-lifetime-4.svg" width="480" height="391" alt="在允许回收之前停止依赖 KP，做好地址翻译同步。回收之后调度器仍能通过 G 正常运行。" /></figure>
<p><strong>比较安全的先后关系</strong>在允许回收之前停止依赖 KP，做好地址翻译同步。回收之后调度器仍能通过 G 正常运行。</p>
</div>
</div>
</form>

对照 `pgtbl` 起点 `kernel/proc.c:423–429,457–485`：调度器切换前后涉及进程锁，`wait` 也要取得相应锁才能走到 `freeproc`。图中刻意安排“锁已放开，旧根却仍在使用”的错误次序。**离开 CPU、成为可回收对象、页表页真正释放**不是同一个事件。单看 `swtch` 会漏掉后两个事件。

把检查拆成两句会更准确：

1. **空间条件：** 当前页表映射了下一条指令、当前栈和即将访问的数据。
2. **时间条件：** 当前 CPU 使用这张表期间，没有人会释放它或它依赖的私有子树。

全局页表给无当前进程的调度器提供稳定环境。每进程内核表给代表某个进程执行的内核代码提供正确用户别名。它们在部分映射上相同，不代表生命周期职责相同。

相关实现步骤、释放对象与失败路径见[页表实验指导](#/c/mit-6.s081-2020/lab/pgtbl?v=guide)「每进程内核页表」「释放所有权」；本讲的现场追问见中文译稿 [42:00–48:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2520)。

## `memmove` 变简单了，复杂性去了哪里？

旧复制路径要显式执行“查用户页表 → 找当前页剩余长度 → 复制 → 处理下一页”。新路径让硬件按当前页表解释用户虚拟地址，所以不再由复制循环手工处理物理页是否连续。

<form class="rag-reel" id="qa-buffer" tabindex="-1" aria-labelledby="qa-buffer-title">
<div class="rag-toolbar">
<strong id="qa-buffer-title">连续六个字节，跨页后应去哪儿找最后两个？</strong>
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
<figure class="diagram" id="qa-buffer-full" title="全图 · 中间一页不能顺手读"><img src="assets/diagrams/qa-buffer.svg" width="480" height="384" alt="自拟缓冲区覆盖 0x4ffc 到 0x5001，前四字节在物理页 A，后两字节在 B。直接从 A 的尾部一路读下去会撞到 X。" /></figure>
<p><strong>中间一页不能顺手读</strong>自拟缓冲区覆盖 0x4ffc 到 0x5001，前四字节在物理页 A，后两字节在 B。直接从 A 的尾部一路读下去会撞到 X。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-buffer-1" title="1 / 4　只用虚拟地址切分"><img src="assets/diagrams/qa-buffer-1.svg" width="480" height="384" alt="距下一虚拟页还有 0x5000−0x4ffc=4 字节。因此一次请求分成 4 和 2，而不是两段各 3。" /></figure>
<p><strong>只用虚拟地址切分</strong>距下一虚拟页还有 0x5000−0x4ffc=4 字节。因此一次请求分成 4 和 2，而不是两段各 3。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-buffer-2" title="2 / 4　旧路径的第一轮"><img src="assets/diagrams/qa-buffer-2.svg" width="480" height="384" alt="软件 walk 用户表，找到 A。先复制四个字节，不能推断 A 的物理邻居就是下一张用户页。" /></figure>
<p><strong>旧路径的第一轮</strong>软件 walk 用户表，找到 A。先复制四个字节，不能推断 A 的物理邻居就是下一张用户页。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-buffer-3" title="3 / 4　旧路径的第二轮"><img src="assets/diagrams/qa-buffer-3.svg" width="480" height="384" alt="从 0x5000 重新 walk 得到 B，页内偏移归零。把这两个字节接到目的缓冲区末尾。" /></figure>
<p><strong>旧路径的第二轮</strong>从 0x5000 重新 walk 得到 B，页内偏移归零。把这两个字节接到目的缓冲区末尾。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-buffer-4" title="4 / 4　改用每进程内核表"><img src="assets/diagrams/qa-buffer-4.svg" width="480" height="384" alt="若两页都已映到正确目标，memmove 可按一段连续虚拟区间读。映射仍跨两页，但软件不再在复制循环里逐页查找。" /></figure>
<p><strong>改用每进程内核表</strong>若两页都已映到正确目标，memmove 可按一段连续虚拟区间读。映射仍跨两页，但软件不再在复制循环里逐页查找。</p>
</div>
</div>
</form>

从另一个方向检查：若只在调度器切入 P 时选对了表，P 第一次从 U 态 `ecall` 又如何选对？真正写 `satp` 的是 `uservec`，它从上次退出时准备的 `kernel_satp` 取值。`pgtbl` 起点 `trap.c` 的 `usertrapret` 以当时的 `r_satp()` 填这个字段。再读[第 6 讲的入口与出口](#/c/mit-6.s081-2020/lec/lec06?v=notes&section=trap-rearm)，很容易看出为什么两处现场必须一致。

复杂性转移到了**映射维护**。可以用一个反证问题检查自己的理解：若 `fork` 后内核别名没有同步，或者 `exec` 后仍残留旧映像的别名，普通 load 硬件会知道程序员的原意吗？不会。硬件只忠实执行当前页表的内容。

因此，直接访问成立需要同时满足：

- 当前安装的是正确进程的内核页表；
- 普通用户映射与内核别名指向同一批物理页；
- 每条改变用户地址空间的路径都更新了相应别名；
- 页权限适合当前访问，用户参数仍满足复制接口的范围约束。

课堂展示了 `fork`、`exec`、`growproc`、`userinit` 四处更新，并在 58:00 画面中出现缩小时清除旧项的分支。不要只检查堆增长而忘记收缩，也不要把“硬件能查表”理解成“任意用户指针都可以信任”。本讲未逐条讲完新复制函数的参数检查，具体要求仍看[实验说明](#/c/mit-6.s081-2020/lab/pgtbl?v=zh)。

用 [copyinstr2 与 copyinstr3](#/c/mit-6.s081-2020/lec/lec07?v=materials&section=qa-strings) 区分目标缓冲区装不下与源字符串越过地址空间。另看 [两次 stats 的计数位置](#/c/mit-6.s081-2020/lec/lec07?v=materials&section=qa-stats)：一次计数甚至未必表示成功。

性能也应按成本转移理解：省去反复软件 walk，但增加映射建立和同步成本。课堂给出 `write` 大缓冲区的动机，没有测量数据，不能据此写一个普适加速倍数。

### 为什么两个进程的用户表不同，管道仍能工作？

假定写者和读者都传入数值 `0x4018`，但写者的这个字节在物理页 A，读者的在 B。`pgtbl` 起点的 `kernel/pipe.c:78–末尾` 中，`pipewrite` 用写者的 `copyin` 取一个字节，放进内核 `pi->data`；`piperead` 从这块环形缓冲区拿出字节，再用读者的 `copyout` 放到 B。**共享的是内核中的管道对象，不是用户地址的解释。** 读者改传另一个合法地址也无妨。对照[72:00 管道与回收的两个追问](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4320)。

## 权限问题先问访问类型，再问特权级

“内核可以控制一切”描述的是配置权；“这次 load 是否成功”描述的是当前配置下的访问规则。两者可以同时成立。

本讲最容易误记的三点：

- `U` 不是替代 `R/W/X` 的总开关。页是否供用户访问，与允许读、写、执行哪些操作，是不同维度。
- xv6 默认设置下，S-mode 不能直接读写 `U=1` 的页；实验给内核侧别名清 `U`，用户表中的 `U` 应继续保留。
- SUM 允许 S-mode 对用户页进行**数据读写**，仍受相应页权限约束；它不能让内核执行 `U=1` 页中的指令。不能把“忽略 U”推广为任何操作都允许。

<form class="rag-reel" id="qa-permission" tabindex="-1" aria-labelledby="qa-permission-title">
<div class="rag-toolbar">
<strong id="qa-permission-title">打开 SUM，就能在内核里执行用户页上的指令吗？</strong>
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
<figure class="diagram" id="qa-permission-full" title="全图 · 分开做两项检查"><img src="assets/diagrams/qa-permission.svg" width="480" height="374" alt="先比较模式、访问类型、U 与 SUM，再看所需的读或执行权限。图只列本例相关条件，不代替完整页表遍历。" /></figure>
<p><strong>分开做两项检查</strong>先比较模式、访问类型、U 与 SUM，再看所需的读或执行权限。图只列本例相关条件，不代替完整页表遍历。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-permission-1" title="1 / 4　默认数据读"><img src="assets/diagrams/qa-permission-1.svg" width="480" height="374" alt="S 态、SUM=0。即使一个用户可访问页带 R 位，普通内核 load 也不能直接读取这条 U=1 映射。" /></figure>
<p><strong>默认数据读</strong>S 态、SUM=0。即使一个用户可访问页带 R 位，普通内核 load 也不能直接读取这条 U=1 映射。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-permission-2" title="2 / 4　只改 SUM"><img src="assets/diagrams/qa-permission-2.svg" width="480" height="374" alt="允许 S 态对用户页进行数据访问。本例 R=1，读可以通过；这不代表页现在可写。" /></figure>
<p><strong>只改 SUM</strong>允许 S 态对用户页进行数据访问。本例 R=1，读可以通过；这不代表页现在可写。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-permission-3" title="3 / 4　把请求改成取指"><img src="assets/diagrams/qa-permission-3.svg" width="480" height="374" alt="即便这条用户映射带 X，S 态也不能从 U=1 的页取指。SUM 不能打通这一条路径。" /></figure>
<p><strong>把请求改成取指</strong>即便这条用户映射带 X，S 态也不能从 U=1 的页取指。SUM 不能打通这一条路径。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="qa-permission-4" title="4 / 4　换成内核侧别名"><img src="assets/diagrams/qa-permission-4.svg" width="480" height="374" alt="内核侧另一条映射可以清 U、保留 R，从而在 SUM=0 时读取同一物理页。用户表原项仍需服务用户。" /></figure>
<p><strong>换成内核侧别名</strong>内核侧另一条映射可以清 U、保留 R，从而在 SUM=0 时读取同一物理页。用户表原项仍需服务用户。</p>
</div>
</div>
</form>

课堂只读别名还去掉了 `W` 与 `X`，只给读取用户数据所需的能力；这是 [57:00 演示中的选择](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3420)，不是把实验扩展成任意读写。原用户表若本来没有 `U`，尤其是栈保护页，不能反过来仅凭“内核别名可读”就推断用户可读。

内核整体有能力改页表，不代表权限检查没有意义。误用用户指针时尽早失败，能帮助排错；禁止内核执行用户可写代码，也能限制某些漏洞的后果。课堂学生在 [69:00–72:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4140) 对“只是调试”的说法作了重要补充。

若想进一步改为用户、内核共用一张表，还必须同时处理用户页权限、内核页保护、入口寄存器保存与返回状态。**“每进程有内核页表”与“用户内核共用页表”不是同一种设计。** 课后的 trampoline 讨论有这个额外前提，讲者自己也声明未完成验证。

## 读 vmprint 的三个短检查

这些检查适合拿着自己的输出做，不需要复现讲者那组物理地址。

1. **先还原索引的范围。** 根项覆盖 $2^{30}$ 字节，`0x80000000 >> 30 = 2`；不能看到它是内核起点，就猜落在根项 0。`MAXVA=2^{38}` 使 xv6 顶部走根项 255。
2. **再按位读 flags。** `0x1f` 为 `V/R/W/X/U`；`0x0f` 少 `U`；`0x07` 为 `V/R/W`；`0x0b` 为 `V/R/X`。课堂把最后一个简述成“XV”，要补回实际存在的 `R`。
3. **最后区分两种 guard。** 当前用户栈 guard 是有物理映射、清 `U`；高处内核栈 guard 是没有有效映射、没有专属物理页。两者都能拦截预期方向上的越界，但不保证拦住跨越整页空洞的任意跳跃访问。

<form class="rag-reel" id="qa-guard" tabindex="-1" aria-labelledby="qa-guard-title">
<div class="rag-toolbar">
<strong id="qa-guard-title">两种 guard 都能挡住一次越界，它们都占物理页吗？</strong>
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
<figure class="diagram" id="qa-guard-full" title="全图 · 横向比映射，纵向看访问"><img src="assets/diagrams/qa-guard.svg" width="480" height="389" alt="左边看 U 态的用户栈，右边看 S 态的内核栈。实线是紧邻越界，虚线是假定一次大步跳过保护区。" /></figure>
<p><strong>横向比映射，纵向看访问</strong>左边看 U 态的用户栈，右边看 S 态的内核栈。实线是紧邻越界，虚线是假定一次大步跳过保护区。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="qa-guard-1" title="1 / 3　用户栈向下越界"><img src="assets/diagrams/qa-guard-1.svg" width="480" height="389" alt="exec 分配两页后用 uvmclear 清掉低页的 U。用户态落在那里会失败，页表却仍能打印出有效项。" /></figure>
<p><strong>用户栈向下越界</strong>exec 分配两页后用 uvmclear 清掉低页的 U。用户态落在那里会失败，页表却仍能打印出有效项。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="qa-guard-2" title="2 / 3　内核栈向下越界"><img src="assets/diagrams/qa-guard-2.svg" width="480" height="389" alt="另一路在相邻栈之间留下没有有效映射的一页。S 态也无法在该地址完成栈访问。" /></figure>
<p><strong>内核栈向下越界</strong>另一路在相邻栈之间留下没有有效映射的一页。S 态也无法在该地址完成栈访问。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="qa-guard-3" title="3 / 3　反例：访问直接落在更远处"><img src="assets/diagrams/qa-guard-3.svg" width="480" height="389" alt="页表检查的是最终访问地址，不会探测 sp 经过的所有字节。如果落到另一张允许访问的页，单页保护就未必奏效。" /></figure>
<p><strong>反例：访问直接落在更远处</strong>页表检查的是最终访问地址，不会探测 sp 经过的所有字节。如果落到另一张允许访问的页，单页保护就未必奏效。</p>
</div>
</div>
</form>

反过来从顶页算路径：`(2^38 − 4096) >> 30 = 255`，再往下两级索引都是 511。紧邻其下的一页只把末级索引改成 510。这是 xv6 主动使用 Sv39 低半区的结果，不是说硬件根页只有 256 项。见 [21:00 为何不用 511](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t1260)、[75:00 内核栈的高地址别名](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4500) 和 [78:00 跳过保护页的反例](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t4680)。

详细位宽与布局不在本讲重新推导；见[LEC 4 课程资料](#/c/mit-6.s081-2020/lec/lec04?v=materials) §3.1、§3.2、§3.6。本讲对实际打印值的分析见中文译稿 [12:00–27:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t0720)。

### 插问：trapframe 里的名字为什么没排成一组？

[66:00 的追问](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t3960)把 `t0–t2`、`s0/s1`、`a0–a7`、`s2–s11` 看成了不规则序列。换成硬件编号就是 `x5–x7`、`x8–x9`、`x10–x17`、`x18–x27`。在这版陷入帧中，前五个 64 位字段共 40 字节，`x1` 从偏移 40 开始，所以 `x10` 的槽是 `40 + 9×8 = 112`。压缩指令常用的紧凑子集 `x8–x15` 能解释某些编号的便利，但并不强迫软件采用这个结构体布局；真正必须匹配的是汇编偏移与字段位置。回看[入口借用 a0 的步骤](#/c/mit-6.s081-2020/lec/lec06?v=notes&section=trap-scratch)。

## 三份代码背景要分开

| 背景 | 本讲怎样使用它 |
|---|---|
| 固定 2020 xv6-riscv 参考提交 | 校对原有函数、权限位、地址常量；没有 `SOL_PGTBL` 解答 |
| 讲者录课时的实验解答工作树 | 用共享子树演示设计；只核对实际显示与讲述的部分，没有完整仓库 |
| `xv6-labs-2020` 的 `pgtbl` 分支 | 2020-09-21 的 `773d70b`；用于核对给定复制函数、起始映射与原始测试，见[编者选读](#/c/mit-6.s081-2020/lec/lec07?v=materials) |

一个实际差异是 CLINT：参考快照把它映射在 `0x02000000`，低于 PLIC 的 `0x0c000000`；官方 pgtbl 则用 PLIC 作为用户区上限。课堂该段对设备顺序的口述有混淆，不能把“保留低端 CLINT 映射”与“用户区可连续增长到 PLIC”不加处理地组合。相关冲突已在中文译稿 [45:00–48:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2700) 标出，没有凭猜测修复讲者工作树。

这一矛盾**也存在于实际起始分支**。`kernel/vm.c:22–46` 的全局 `kvminit` 明确映射 64 KiB 的 CLINT。`user/usertests.c:2020` 的 `sbrkmuch` 把大小推至 100 MiB，超过 32 MiB 的 CLINT，尚未达到 192 MiB 的 PLIC。若把全局表低区原样搬入进程内核表，再塞进一个连续 100 MiB 用户区，二者必定相撞。题面给的是上界，不是起始表已经腾空的承诺。

另一个差异是图上的 `PHYSTOP`：背景教材旧图写 `0x86400000`，课堂口述和参考源码采用 `0x88000000`。图中设备别名的思想仍然成立，具体边界值须按手头版本核对。

## 带着失败现象自测

<details><summary>子进程能正常计算，但系统调用偶尔读到父进程刚改过的数据。先检查什么？</summary>

检查子内核表中的低地址别名是否取自父用户表。子在用户态可能用自己的物理页，内核复制时却读父页；不必等父退出才出错。比较相同 VA 两边 PTE 的 PPN 比仅比较页内初始字节更有区分力。

</details>

<details><summary>删掉一次页表切换后，系统启动正常，反复退出与 wait 时才失败。为什么不矛盾？</summary>

旧页表起初仍有效，因此可正常运行。回收发生后，它的内存才失效或被复用。检查的是页表存活期，而不只是启动时的映射内容。见中文译稿 [42:00–48:00](#/c/mit-6.s081-2020/lec/lec07?v=draft&section=t2520)。

</details>

<details><summary>只复制一页根表，为什么递归释放时可能破坏全局内核？</summary>

非叶 PTE 仍指向旧子树。复制根表字节没有创建独立子树，递归释放会释放其他根也在使用的页。先划清私有与共享区域，再定义回收责任。

</details>

<details><summary>一条连续虚拟缓冲区跨两页，两块物理页不连续。新版 copyin 为什么仍能只用普通内存复制？</summary>

因为两个虚拟页都已在当前内核表中正确映射。MMU 分别翻译访问，内存复制函数不必把整个区间当成连续物理地址。它省掉的是软件显式查表，不是取消地址转换。

</details>

<details><summary>打开 SUM，能否在 supervisor 中执行用户页里的代码？</summary>

不能。SUM 处理 S-mode 对用户页的数据访问；S-mode 不能从 `U=1` 的页取指执行。共同页表的内核代码仍应位于适合内核执行的受保护页。

</details>

<details><summary>“后续实验会用到这些经验”，是否要求合并自己的 pgtbl 解答？</summary>

不要求。课堂明确说明实验独立，是为避免前一实验未暴露的 bug 传递到下一实验。继续使用各实验指定分支；能力积累主要是映射理解与调试经验。

</details>

<details><summary>一棵只增加了用户别名的内核页表，释放时能否对每个有效叶页调用 kfree？</summary>

不能。低区别名指向的用户数据有自己的所有者；设备叶映射甚至不指向可由 kalloc 回收的内存。解除映射、回收私有页表页、回收叶物理页是三件事。

</details>

<details><summary>从小映像 exec 到另一个同样大小的映像，sz 没变，可以跳过同步吗？</summary>

不能。区间相同只说明覆盖的地址范围可能相同，新装载的代码、数据、栈却可能换了一批物理页。应检查新映像生效后两个视图是否仍然一致，也应能解释装载失败时旧映像为什么仍可用。

</details>

## 接着做什么

- 对照自己的实现解释三条不变量：映射目标正确、权限适合访问、回收后无人再引用；再读[页表实验指导](#/c/mit-6.s081-2020/lab/pgtbl?v=guide)。
- 系统调用接口不清楚时回[syscall 实验](#/c/mit-6.s081-2020/lab/syscall?v=guide)；进出内核的保存、恢复路径回[traps 实验](#/c/mit-6.s081-2020/lab/traps?v=guide)。它们的要求不在本页重复。
- 关于 `sbrk` 与延迟分配，继续到[LEC 8](#/c/mit-6.s081-2020/lec/lec08?v=notes)与[lazy 实验](#/c/mit-6.s081-2020/lab/lazy?v=zh)。本讲把 `sbrk` 的完整解释明确留给了后续课程。

## 引用与核对状态

- **V7**：Frans Kaashoek 主讲，David Morejon 频道，[Lecture 7: Q&A for Labs](https://www.youtube.com/watch?v=_WWjNIJAfVg)，2020-09-29 上传，87:14；本页按课堂问题重组，未逐句核音。时间是阅读窗口，不是逐句对齐承诺。
- **O7/B7**：MIT 课程团队，[问答提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-QA1.txt)、[九页板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-QA1.pdf)，已全读与查看，按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名；课堂之外的提纲条目不冒充已经讲过。
- **C2020**：[xv6-riscv 固定提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，核对 `vm.c`、`riscv.h`、`memlayout.h`、`proc.c/h`、`trap.c`、`kalloc.c`、Makefile；不是讲者完整解答工作树。
- **L7**：[2020 pgtbl 要求](https://pdos.csail.mit.edu/6.S081/2020/labs/pgtbl.html)，核对映射更新入口与 PLIC 上限。
- **R-SUM**：RISC-V International，[Supervisor-Level ISA，v20260120](https://docs.riscv.org/reference/isa/v20260120/priv/supervisor.html)，仅阅读 SUM 相关段落，用于澄清数据访问与取指的区别；这是显式标年的补充核对，不是本讲的 2020 指定阅读。

- **P2020**：MIT `git://g.csail.mit.edu/xv6-labs-2020`，`pgtbl` 提交 `773d70bb9c12e6e39932fce95228ced8b0fd58df`。代码版权见分支 `LICENSE`，与讲义、视频分别处理。编者自绘示意不代表现场地址，未运行 xv6、实验或 GDB。
