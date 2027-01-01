---
source: MIT 6.5840 Spring 2026 L5 · Russ Cox，Patterns and Hints for Concurrency in Go；课程 Go FAQ；Go 官方博客选读
license: 课件原页归 Russ Cox 等原权利人。MIT 自有问答按课程首页 CC BY 3.0 US 署名。中文导读、译注和分步图为本站整理。
status: 课程 FAQ 与 2026 嘉宾课件分读，按 PDF 物理顺序收录 73 页。CACM 指定文章仅链接，未取得全文；博客为补充阅读。
---

# Go 并发：书面问答与 Russ Cox 课件逐页对读

<style>
.reading :not(pre) > code {overflow-wrap:anywhere}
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
</style>

函数拿到了值的副本，为什么还能改到我的数据？先用课程 FAQ 分清变量与对象，再读课件里的状态、通道和锁。想先看代码，可直达[课件开篇 · 第 1 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p01)、[空队列陷阱 · 第 31 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p31)、[完成计数竞争 · 第 44 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p44)、[timer 修订 · 第 63 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p63)或[请求登记 · 第 71 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p71)。

## 选读速览：现代 Go 的三个实用变化

这部分可以直接跳过，不影响课程主线。只想了解近年的变化，记住下面三点即可；文章链接集中在页底。

- **Go 是一整套开发环境。** *Go’s Sweet 16*（2025-11-14）回顾语言、标准库、运行时和工具链如何一起演进。例如，并发测试的小接口背后有运行时支持，容器内的调度也会考虑 CPU 配额。学习 Go 不必只盯着语法。
- **并发测试不要靠“多睡一会儿”判断完成。** *Testing Time (and other asynchronicities)*（2025-08-26）介绍 Go 1.25 正式提供的 `testing/synctest`：在测试 bubble 中使用虚拟时间，并用 `Wait` 等待其他 goroutine 退出或进入持久阻塞状态。时间经过本身不建立同步；真实网络 I/O 也不能直接当成 bubble 内可控的阻塞。
- **没有数据竞争，也可能泄漏 goroutine。** *Goroutine Leak Profiles*（2026-09-02）介绍 Go 1.27 的泄漏诊断。典型错误是接收方提前返回，发送方却永远卡在 channel 上。新工具能定位一部分永久阻塞在 channel／`sync` 原语上的 goroutine，但不能检出所有泄漏，也不覆盖网络 I/O 等所有阻塞原因。

这些是编者补充选读。相关工具分别有版本要求，不改变本课程实验的 Go 版本约定；实验中更重要的仍是明确任务何时完成、何时取消、由谁回收。

## 1. 逗号与分号：一致的底层规则也可能显得不一致

FAQ 连续两问讨论了一个有意思的设计取舍：为什么多行复合字面量的末项仍要逗号，而一组 import 通常一行一个、看不到分隔符？

要区分两个层次：

- 语句或声明分组内的分隔使用分号，常见位置可以由词法规则自动插入。
- 复合字面量中的元素等较小语法单位使用逗号；它们不因引入分号自动插入机制而一起消失。

FAQ 回顾了 Go 公开发布不久后使分号通常可省略的改动。在每行显示分号时，读者面对的是“两种不同分隔符”；隐藏分号以后，视觉上就变成“有的地方需要字符，有的地方不需要”。底层区分并非新产生，却变得更显眼。

这也解释了为什么换行之前的末尾逗号有用：它使这一行继续属于尚未结束的列表，而不会被当作可插入分号的结尾。FAQ 用的是帮助理解的简化规则，不是完整词法规范；尤其不要从问题标题推断“struct 的字段声明一律用逗号”。字段声明与结构体值的复合字面量是不同语法位置。

这里的设计权衡是：**少敲分号、保持较简单的插入规则，与让所有多行列表看起来完全一致，并不能同时无代价得到。** FAQ 的回答承认，如果一开始就决定省略分号，可能会作不同选择；也明确没有把这种回顾说成即将修改语法的承诺。

另一个简化出现在循环关键字上：既然条件循环已经能由 `for` 表达，就不再为同一基本功能保留一个独立 `while` 关键字。学会这点后直接使用公共 Go Tour 即可，无需另外记一套循环机制。

## 2. 共享同一底层对象，不是另一套传参规则

FAQ 最后一问使用了 “effectively call-by-reference” 描述 map、slice、channel：调用双方可能观察到对共同底层对象的修改。它最后又主动指出，这种说法取决于读者怎样理解“值里装了什么”。

严谨的读法是：**传入的是值的副本；这个值可能指向共享的数据。** 不能把“修改共同底层对象可见”扩大成“被调用者能任意替换调用者的变量”。指针 receiver 也是传递指针值，而非传递另一种神秘的引用槽位。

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
.rag-reel:has([value=start]:checked,[value^=run]:checked,[value=again]:checked,[value=repeat]:checked) .rag-frames .rag-step .figure-open img {animation:mit-read-frame 280ms cubic-bezier(.19,1,.22,1) calc(var(--at) - var(--from,0s)) both}
@keyframes mit-read-frame {from {clip-path:inset(0 0 3% 0);opacity:.75} to {clip-path:inset(0);opacity:1}}
}
@media (prefers-reduced-motion:reduce) {.rag-reel .btn {transition:none}}
</style>

<form class="rag-reel" id="go-alias" tabindex="-1" aria-labelledby="go-alias-title">
<div class="rag-toolbar">
<strong id="go-alias-title">函数内先改 x[k]，再给 x 重新赋值，调用者看到几？</strong>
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
<figure class="diagram" id="go-alias-full" title="全图 · 值和对象分开看"><img src="assets/diagrams/go-alias.svg" width="456" height="406" alt="m 仍指向值二的旧表，x 已指向值九的新表" /></figure>
<p><strong>值和对象分开看</strong>设 m 的键 k 初值为 1，形参 x 先把它改成 2，再改指向另一个 map。返回以后 m 的键 k 仍是 2。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="go-alias-1" title="1 / 3　传参"><img src="assets/diagrams/go-alias-1.svg" width="456" height="406" alt="实参和形参指向同一张表，键 k 为一" /></figure>
<p><strong>传参</strong>形参得到一份 map 值，两个变量暂时引用同一个底层对象。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="go-alias-2" title="2 / 3　改共享元素"><img src="assets/diagrams/go-alias-2.svg" width="456" height="406" alt="两支箭头仍指同一张表，键 k 已为二" /></figure>
<p><strong>改共享元素</strong>经由 x 写入 2，旧表真的改变了。此处只做顺序推演，不含并发读写。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="go-alias-3" title="3 / 3　改局部变量"><img src="assets/diagrams/go-alias-3.svg" width="456" height="406" alt="形参箭头移到新表，实参仍看旧表" /></figure>
<p><strong>改局部变量</strong>令 x 指向另建的表，里面的 k 是 9。这次修改的是形参自身，不会改写调用者的变量 m。</p>
</div>
</div>
</form>

这使 FAQ 中 `sync.WaitGroup` 与 channel 的对比很重要：

- channel 值复制后，仍指向同一个通信对象，通常无需为了共享它再传一个指向 channel 变量的指针。
- 若要多个函数操作同一个 WaitGroup，应让它们访问同一实例，通常传指针；复制已经投入使用的同步对象不能达到同样的效果。

slice 的底层数组别名，以及“经 channel 发送不是深拷贝”的并发后果，已在 [L2 笔记 §4](#/c/mit-6.824-2021/lec/lec02?v=notes)展开。本问新增的阅读重点，是分清**复制句柄、共享对象、复制同步状态**，而非再次学习 slice 基础语法。

## 3. 设计动机、历史愿望与已经实现的功能

### 3.1 为什么不照搬类继承体系？

FAQ 将 Go 的对象组织方式描述为更轻量、便于大型程序调整，并强调这与 Java/C++ 风格的类体系不是同一种设计取向。这里给出的是设计动机，不是“凡有类的语言都不适合大型工程”的证明。

对学习者有用的问题是：一个模块实际依赖哪些行为，改变实现时是否必须一起改变许多预先声明的关系？语法教程解释如何声明接口；这份问答提醒我们关注组织和演化成本。FAQ 指向 2010 年演讲，但本次没有阅读该外链，不将其中可能存在的论据补写成 FAQ 原文。

### 3.2 对所有权的兴趣不是已有的静态保证

FAQ 关于 Rust、Pony、Midori、Javari 等语言的回答，表达了将来希望编译器更好推断所有权、或提供轻量所有权表达的愿望。文本链接到 `go2017`，却没有在问答正文中给出这段回答的撰写日期。

因此应把它读成保留在当前课程 FAQ 中的一段设计展望，不能因文件在 2026 年被重新部署，就说“2026 Go 已经加入这些所有权机制”。也不能据此认为编译器会替程序员证明 channel 传递后的对象不再被并发修改。

这种边界与本专题新竞争示例相呼应：语言可以消除一种常见错误来源，程序仍需维护自己的完成与共享协议。具体例子见[课程笔记 §2–3](#/c/mit-6.824-2021/lec/update-go-patterns?v=notes)。

## 4. 其余问答怎样接回已有课程

剩下的问题，有的给出了经验，有的只留下外部链接。两种信息的分量不同：

| FAQ 问题 | 可从问答读出的结论 |
|---|---|
| 未使用变量／import 的报错 | 原文只给官方 FAQ 链接；不把未读链接当作已读答案 |
| 为什么类型写在名字后 | 原文只指向声明语法文章；本文不补造该文章的推导 |
| `defer` 与其他语言 | 原文回顾最初与 panic/recover 的关系，以及后来用于解锁；defer 的课堂讨论见 [2021 L10 中文译稿](#/c/mit-6.824-2021/lec/lec10?v=draft) |
| 为什么重视 goroutine 和并发 | FAQ 给出构建 Google 系统的经验背景；状态和控制流的机制见 [L10 笔记 §1](#/c/mit-6.824-2021/lec/lec10?v=notes) |
| 传参、共享及同步对象 | 本页 §2 只澄清 FAQ 措辞；并发交接机制回链 L2 |

FAQ 关于 defer 起源、其他语言借鉴关系的说法是答题者的历史叙述，本页不将其扩大成已经独立完成的语言史考证。

## 课件对读 · 2026 L5 里的四种并发模式

下面是 Russ Cox 在 [2026 年 2 月 19 日 L5 课表](https://pdos.csail.mit.edu/6.824/schedule.html)所列的 [73 页 PDF](https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf)，与上面的问答、页尾的 CACM 文章是不同来源。点原图可放大，图下页码打开官网 PDF 相应物理页。保留每次局部改写，中文旁注指出变化、隐含前提和片段笔误，不把分步代码当成可运行程序。这里用课后版本，不把它当成当天录音。

### 1–4 · 一个带转义的引号，谁记住前一字符？

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="2026 课件 · 第 1 页 · Go 并发的模式与提示"><img src="assets/slides/mit-update-go-patterns-p01.webp" width="1920" height="1484" alt="2026 课件 · 第 1 页：Russ Cox 署名的 2026 春季并发讲题" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">2026 课件 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">Go 并发的模式与提示</h4>
<p>Russ Cox 的题页署 MIT 6.5840、Spring 2026。读新版时先圈两处：表示「还在等」的变量和可能让它重新运行的操作。两处若对不上，再漂亮的并发写法也可能停住。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="2026 课件 · 第 2 页 · 并发看组织，并行看同时执行"><img src="assets/slides/mit-update-go-patterns-p02.webp" width="1920" height="1484" alt="2026 课件 · 第 2 页：上方并列两条定义，下方对照 dealing with 与 doing" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">2026 课件 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">并发看组织，并行看同时执行</h4>
<p>把能独立推进的过程组合起来，是并发；让计算在同一时刻实际运行，是并行。例子：一个核上交替推进发件人和收件人，仍须安排交接顺序，不必有两个核。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="2026 课件 · 第 3 页 · 序言：让 goroutine 保存进度"><img src="assets/slides/mit-update-go-patterns-p03.webp" width="1920" height="1484" alt="2026 课件 · 第 3 页：序言题页，主题是以 goroutine 承载状态" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">2026 课件 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">序言：让 goroutine 保存进度</h4>
<p>同一个解析器会写成两种接口：自己去读下一个字符，或等调用者逐字推入。改接口时观察「下一步该做什么」究竟存在对象字段里，还是保存在暂停的函数里。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="2026 课件 · 第 4 页 · 读懂引号内的两类字符"><img src="assets/slides/mit-update-go-patterns-p04.webp" width="1920" height="1484" alt="2026 课件 · 第 4 页：引号之间由字符类、转义分支与星号组成的正则" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">2026 课件 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">读懂引号内的两类字符</h4>
<p>正则的外层双引号限定边界。内部反复选其一：单个既非双引号又非反斜杠的字符；或者反斜杠和紧随的一个匹配字符。因此被转义的引号不该结束字符串。这里只讨论识别结构，不补 EOF 等完整词法规则。</p>
</div>
</div>
</div>
</section>

### 5–14 · 逐次改写：从状态编号到程序停下的位置

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="2026 课件 · 第 5 页 · 先写三个状态"><img src="assets/slides/mit-update-go-patterns-p05.webp" width="1920" height="1484" alt="2026 课件 · 第 5 页：循环先读字符再按 state 的 0、1、2 分支" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">2026 课件 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">先写三个状态</h4>
<p>0 等开始引号，1 在正文中，2 已见反斜杠、还得消费一个字符。状态 2 不检查这个字符是不是引号，吃掉它就回到 1。只有在 1 遇见裸引号才成功。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="2026 课件 · 第 6 页 · 把读取移进各分支"><img src="assets/slides/mit-update-go-patterns-p06.webp" width="1920" height="1484" alt="2026 课件 · 第 6 页：红色公共 read 分散到右栏三个 case" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">2026 课件 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">把读取移进各分支</h4>
<p>左栏每轮先读再分派，右栏先看状态再读。状态 2 只剩单独一次 read，因为这个字符的值不参与判定。比较一次循环消费多少输入，别只比代码行数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="2026 课件 · 第 7 页 · 用跳转代替给 state 赋值"><img src="assets/slides/mit-update-go-patterns-p07.webp" width="1920" height="1484" alt="2026 课件 · 第 7 页：左侧状态变量与分支被右侧三个标签和 goto 替代" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">2026 课件 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">用跳转代替给 state 赋值</h4>
<p>原先写入 1，再绕回 switch，下一次才进 case 1。右栏直接跳到 state1。三处标签就是原先三个取值的去处；状态没有消失，只是从整数变成了位置。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="2026 课件 · 第 8 页 · 删去跳到下一行的 goto"><img src="assets/slides/mit-update-go-patterns-p08.webp" width="1920" height="1484" alt="2026 课件 · 第 8 页：左栏标红 goto state1，右栏直接顺序进入正文" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">2026 课件 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">删去跳到下一行的 goto</h4>
<p>开始引号通过检查后，下一段本来就是 state1。执行自然落下去，与显式跳转同效。删掉这一条边以前，先确认中间没有要绕过的语句。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="2026 课件 · 第 9 页 · 把只用一次的状态就地展开"><img src="assets/slides/mit-update-go-patterns-p09.webp" width="1920" height="1484" alt="2026 课件 · 第 9 页：state2 的读取和回跳被移到反斜杠分支内" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">2026 课件 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">把只用一次的状态就地展开</h4>
<p>state2 只有一个入口：看见反斜杠。把它的 read 和跳回 state1 移到该分支，就不会再把转义后的引号送去做终止判断。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="2026 课件 · 第 10 页 · 汇合同一个后继"><img src="assets/slides/mit-update-go-patterns-p10.webp" width="1920" height="1484" alt="2026 课件 · 第 10 页：两个 goto state1 合成一条公共回边" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">2026 课件 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">汇合同一个后继</h4>
<p>无论是否转义，下一步都是回到 state1；区别只是前者多读一个字符。右栏把两处相同跳转合并到 if 之后。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="2026 课件 · 第 11 页 · 回边变成循环"><img src="assets/slides/mit-update-go-patterns-p11.webp" width="1920" height="1484" alt="2026 课件 · 第 11 页：state1 标签和 goto 由 for 与循环体替代" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">2026 课件 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">回边变成循环</h4>
<p>第一段只执行一次，后面每次都回到正文检查。右栏用 for 包住反复执行的部分，遇结束引号直接 return，刚好表达这条回边和唯一的成功出口。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="2026 课件 · 第 12 页 · 退出条件必须看到刚读的字符"><img src="assets/slides/mit-update-go-patterns-p12.webp" width="1920" height="1484" alt="2026 课件 · 第 12 页：右栏 var c rune 与循环内 c 的赋值分列两行" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">2026 课件 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">退出条件必须看到刚读的字符</h4>
<p>右栏先检查起始引号，随后循环直到 c 为双引号。注意循环内写 c = read()，不是再声明一个同名 c。遇反斜杠时额外那次读取不赋给 c，因而不会提前退出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="2026 课件 · 第 13 页 · 不必再保存 inEscape"><img src="assets/slides/mit-update-go-patterns-p13.webp" width="1920" height="1484" alt="2026 课件 · 第 13 页：带 inEscape 和 continue 的版本对照直接多读一次的循环" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">2026 课件 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">不必再保存 inEscape</h4>
<p>左栏把「下轮跳过检查」存成布尔量，右栏立刻多读一个字符。这要求解析器能在分支内等待输入；若调用方每次只喂一字就返回，暂停点怎样保留？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="2026 课件 · 第 14 页 · 把整数状态逐一对回代码"><img src="assets/slides/mit-update-go-patterns-p14.webp" width="1920" height="1484" alt="2026 课件 · 第 14 页：三条 state 箭头和两条 inEscape 箭头同时指向 parse" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">2026 课件 · 第 14 页</a></div></header>
<div>
<h4 id="p14-title">把整数状态逐一对回代码</h4>
<p>开头的检查对应 0，正文读取对应 1，内层额外读取对应 2。右侧再标出布尔量的真假。提示有一个前提：只有当控制流更容易读时，才把数据状态改写为代码位置。</p>
</div>
</div>
</div>
</section>

### 15–19 · 推式接口、退出条件与栈证据

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="2026 课件 · 第 15 页 · 每次 Write 只推进一步"><img src="assets/slides/mit-update-go-patterns-p15.webp" width="1920" height="1484" alt="2026 课件 · 第 15 页：quoter 保存整型 state，Write 在三支间转移" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">2026 课件 · 第 15 页</a></div></header>
<div>
<h4 id="p15-title">每次 Write 只推进一步</h4>
<p>写入一个 rune 后函数立刻返回，所以 switch 所需进度必须跨调用保存。正文未结束就回 NeedMoreInput，首字符不合法或字符串闭合才给终态。图中 Init 的接收者是 q，函数体却写 r.state。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="2026 课件 · 第 16 页 · 两条通道接起一次问答"><img src="assets/slides/mit-update-go-patterns-p16.webp" width="1920" height="1484" alt="2026 课件 · 第 16 页：左侧 Init 和 Write，右侧 parse、read 及错误和成功回复" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">2026 课件 · 第 16 页</a></div></header>
<div>
<h4 id="p16-title">两条通道接起一次问答</h4>
<p>Init 先等解析者请求输入；Write 发字符后，等下一次 NeedMoreInput 或最终 SyntaxError、Done。解析者停在哪个 read 上，就记住了哪一步。</p>
<p>本页混用 quoter 与 quoteReader，read 标成 int 而字符通道是 rune。终止回复补全了正常路径，没规定半途撤走输入或终态后再写怎么办。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="2026 课件 · 第 17 页 · 给每个 goroutine 找出口"><img src="assets/slides/mit-update-go-patterns-p17.webp" width="1920" height="1484" alt="2026 课件 · 第 17 页：整数 range 启动 100 个 f，h 停在 c 的发送语句" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">2026 课件 · 第 17 页</a></div></header>
<div>
<h4 id="p17-title">给每个 goroutine 找出口</h4>
<p>主函数启动 100 个 f，调用链是 f 到 g 到 h。h 的第一件事是向无缓冲 c 发 1；图里没有接收者，甚至还没机会执行下一次递归。HTTP 服务仍能工作，不代表这 100 个任务会结束。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="2026 课件 · 第 18 页 · 从一份栈找共同等待点"><img src="assets/slides/mit-update-go-patterns-p18.webp" width="1920" height="1484" alt="2026 课件 · 第 18 页：SIGQUIT 下多条 goroutine 栈均从 h 中的通道发送开始" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">2026 课件 · 第 18 页</a></div></header>
<div>
<h4 id="p18-title">从一份栈找共同等待点</h4>
<p>课件示范在相应终端用 Ctrl 加反斜杠触发退出并打印栈。看重复出现的 chan send，再沿 h、g、f 回到创建处。这样的转储会终止进程，不是无扰动采样。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="2026 课件 · 第 19 页 · 在线读取 goroutine 快照"><img src="assets/slides/mit-update-go-patterns-p19.webp" width="1920" height="1484" alt="2026 课件 · 第 19 页：profile 的 total 106 与第一组 100 条相同栈" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">2026 课件 · 第 19 页</a></div></header>
<div>
<h4 id="p19-title">在线读取 goroutine 快照</h4>
<p>示例改用本地 HTTP 服务的 goroutine profile。总数 106 不等于业务任务数；其中 100 条合并在同一调用栈，余下还有 HTTP 与采样自身。栈说明当时停在哪里，是否永久要结合协议。</p>
</div>
</div>
</div>
</section>

### 20–26 · 订阅者变慢时，谁付代价？

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="2026 课件 · 第 20 页 · 模式一：发布与订阅"><img src="assets/slides/mit-update-go-patterns-p20.webp" width="1920" height="1484" alt="2026 课件 · 第 20 页：发布订阅服务器模式题页" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">2026 课件 · 第 20 页</a></div></header>
<div>
<h4 id="p20-title">模式一：发布与订阅</h4>
<p>试着让快、慢两个订阅者都收到事件 A 和 B。若慢的一直没读 A，发布者能不能返回？另一个订阅者能不能先读到 B？后面的实现给出不同代价。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="2026 课件 · 第 21 页 · 先读接口的顺序约定"><img src="assets/slides/mit-update-go-patterns-p21.webp" width="1920" height="1484" alt="2026 课件 · 第 21 页：PubSub 接口逐条列出 Publish、Subscribe 和 Cancel 的注释" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">2026 课件 · 第 21 页</a></div></header>
<div>
<h4 id="p21-title">先读接口的顺序约定</h4>
<p>Publish 面向当前订阅，Subscribe 只接未来事件。共同订阅期间，各接收者所见顺序相同，还要尊重已有的发布先后关系。Cancel 后，已发布而未交付的事件发完，服务端才关输出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="2026 课件 · 第 22 页 · 关闭表达「不会再发」"><img src="assets/slides/mit-update-go-patterns-p22.webp" width="1920" height="1484" alt="2026 课件 · 第 22 页：接口下方多出关闭通道以传达结束的提示" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">2026 课件 · 第 22 页</a></div></header>
<div>
<h4 id="p22-title">关闭表达「不会再发」</h4>
<p>本页重现同一接口，新增底部提示。最后一条事件也是普通数据，不能充当隐式结束符。由确定不会再发送的一方关闭；缓冲里已发出的值仍能被读出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="2026 课件 · 第 23 页 · 一把锁保护订阅表和事件顺序"><img src="assets/slides/mit-update-go-patterns-p23.webp" width="1920" height="1484" alt="2026 课件 · 第 23 页：三个方法都锁住同一个 map，取消时关闭并删除" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">2026 课件 · 第 23 页</a></div></header>
<div>
<h4 id="p23-title">一把锁保护订阅表和事件顺序</h4>
<p>订阅表用通道作键。Publish 在锁内遍历并发送，Subscribe 检查重入，Cancel 检查是否存在、关闭并删除。锁把这些操作排出一个共同次序，也把发送可能花的时间算进临界区。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="2026 课件 · 第 24 页 · 把解锁写在加锁旁边"><img src="assets/slides/mit-update-go-patterns-p24.webp" width="1920" height="1484" alt="2026 课件 · 第 24 页：方法中的 Lock 紧跟 defer Unlock，右下强调 defer" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">2026 课件 · 第 24 页</a></div></header>
<div>
<h4 id="p24-title">把解锁写在加锁旁边</h4>
<p>新增提示是优先用 defer。拿到锁就安排函数退出时释放，减少错误路径漏解锁的机会。它不会在发送阻塞时提前运行，也不会缩短这段临界区。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="2026 课件 · 第 25 页 · 沿着一次阻塞找受影响的人"><img src="assets/slides/mit-update-go-patterns-p25.webp" width="1920" height="1484" alt="2026 课件 · 第 25 页：仍是持锁发送版本，新增慢 goroutine 提示" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">2026 课件 · 第 25 页</a></div></header>
<div>
<h4 id="p25-title">沿着一次阻塞找受影响的人</h4>
<p>若某个 c 没人接收，发布者在 c 上等，同时握着锁。之后另一笔 Publish、甚至想进来移除慢订阅的 Cancel 也会等。问题来自等待依赖，不是 map 查询慢。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="2026 课件 · 第 26 页 · 背压、丢弃、排队三选一"><img src="assets/slides/mit-update-go-patterns-p26.webp" width="1920" height="1484" alt="2026 课件 · 第 26 页：三种慢消费者处理方式与无界队列警告" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">2026 课件 · 第 26 页</a></div></header>
<div>
<h4 id="p26-title">背压、丢弃、排队三选一</h4>
<p>让生产者减速，或在语义允许时丢事件，或把积压存在队列里。页上用信号、性能分析举丢弃的例子。若每秒来 10 件只走 7 件，持续排队每秒就多 3 件；并发不能抹平差额。</p>
</div>
</div>
</div>
</section>

### 27–35 · 从同一把锁到独立排空

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="2026 课件 · 第 27 页 · 谁保管订阅表？"><img src="assets/slides/mit-update-go-patterns-p27.webp" width="1920" height="1484" alt="2026 课件 · 第 27 页：Server 从锁和 map 变成三条请求通道，另有 subReq" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">2026 课件 · 第 27 页</a></div></header>
<div>
<h4 id="p27-title">谁保管订阅表？</h4>
<p>右栏不再导出共享表和互斥量，改建 publish、subscribe、cancel 三个入口并启动 loop。订阅与取消带参数和一个专属 ok 通道，调用者据此知道请求是否被接受。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="2026 课件 · 第 28 页 · 把三段临界区搬进 select"><img src="assets/slides/mit-update-go-patterns-p28.webp" width="1920" height="1484" alt="2026 课件 · 第 28 页：左侧三个方法的核心段落对应右侧三个 case" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">2026 课件 · 第 28 页</a></div></header>
<div>
<h4 id="p28-title">把三段临界区搬进 select</h4>
<p>三条箭头标出一一对应的业务动作。表只在 loop 中访问，一次选中一条请求。可发布分支仍直接发给每个 c，慢订阅者照样会阻塞整个循环。取消分支接收名 c 与后文的 r 不一致。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="2026 课件 · 第 29 页 · 方法变成发请求和等回复"><img src="assets/slides/mit-update-go-patterns-p29.webp" width="1920" height="1484" alt="2026 课件 · 第 29 页：左侧操作 map 的方法改成右侧发送请求并读取 r.ok" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">2026 课件 · 第 29 页</a></div></header>
<div>
<h4 id="p29-title">方法变成发请求和等回复</h4>
<p>Publish 只把事件交给 loop；Subscribe 和 Cancel 还需等自己的 ok 才能决定是否报错。一次发送被接走，只说明接收动作发生，不保证所有下游已经处理完成。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="2026 课件 · 第 30 页 · 锁与单一所有者的取舍"><img src="assets/slides/mit-update-go-patterns-p30.webp" width="1920" height="1484" alt="2026 课件 · 第 30 页：左栏 Server、初始化和接口，右栏 loop 合览" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">2026 课件 · 第 30 页</a></div></header>
<div>
<h4 id="p30-title">锁与单一所有者的取舍</h4>
<p>把两半放回同一页：入口提供请求，loop 串行更新局部表。换成 goroutine 的理由应是所有权和顺序更清楚，而非「channel 天然更快」。右侧仍有取消变量名的笔误。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="2026 课件 · 第 31 页 · 队列为空时，代码先在哪里出错？"><img src="assets/slides/mit-update-go-patterns-p31.webp" width="1920" height="1484" alt="2026 课件 · 第 31 页：未保护的 q[0] 直接用作发送值" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">2026 课件 · 第 31 页</a></div></header>
<div>
<h4 id="p31-title">队列为空时，代码先在哪里出错？</h4>
<p>helper 想一边追加事件，一边发队首。可进入 select 时会先求发送值 q[0]，即使最终选中的是接收。初始队列为空，求值本身就会越界。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="2026 课件 · 第 32 页 · 没有队首就禁用发送分支"><img src="assets/slides/mit-update-go-patterns-p32.webp" width="1920" height="1484" alt="2026 课件 · 第 32 页：右栏用长度检查、临时通道和临时元素替换直接下标" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">2026 课件 · 第 32 页</a></div></header>
<div>
<h4 id="p32-title">没有队首就禁用发送分支</h4>
<p>每轮重建 sendOut 和 next。仅当队列非空时才读取 q[0]，并把输出通道赋给 sendOut；否则它保持 nil，发送不能就绪。先保证求值安全，再由 select 决定谁能走。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="2026 课件 · 第 33 页 · 输入关了，队列还要继续走"><img src="assets/slides/mit-update-go-patterns-p33.webp" width="1920" height="1484" alt="2026 课件 · 第 33 页：右栏新增或条件、逗号 ok 接收、in 置 nil 与尾部关闭" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">2026 课件 · 第 33 页</a></div></header>
<div>
<h4 id="p33-title">输入关了，队列还要继续走</h4>
<p>接收到 ok 为假才把本地 in 置 nil，避免关闭的通道一直就绪。break 退出 select，外层循环继续判断「输入仍开，或仍有积压」。两者都不成立才 close(out)。这正是 2021 第 34 页与新版的关键差别。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="2026 课件 · 第 34 页 · 把镜头移回主循环"><img src="assets/slides/mit-update-go-patterns-p34.webp" width="1920" height="1484" alt="2026 课件 · 第 34 页：原 loop 以通道映射到布尔值，突出尚未接入 helper" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">2026 课件 · 第 34 页</a></div></header>
<div>
<h4 id="p34-title">把镜头移回主循环</h4>
<p>旧版表记录的是「有没有这个订阅」。所以发布时拿到的是最终接收者，取消时也直接关闭最终通道。要让 helper 排空，接下来这两个动作的目的地必须一起变。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="2026 课件 · 第 35 页 · 一个订阅对应一个转发者"><img src="assets/slides/mit-update-go-patterns-p35.webp" width="1920" height="1484" alt="2026 课件 · 第 35 页：映射值换成通道，新增 go helper，取消关闭表中的入口" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">2026 课件 · 第 35 页</a></div></header>
<div>
<h4 id="p35-title">一个订阅对应一个转发者</h4>
<p>右侧把订阅者 c 映射到 helper 的入口 h。发布发给 h；取消从表中删除订阅、关闭 h，由 helper 清空后关闭 c。确认取消和观察到 c 关闭可在不同时刻。</p>
<p>慢读被隔离，却可能一直积压。图中 h = 缺局部声明，取消处也仍混用 c 和 r。</p>
</div>
</div>
</div>
</section>

### 36–47 · 任务发完，如何证明所有 worker 都做完？

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="2026 课件 · 第 36 页 · 模式二：工作调度"><img src="assets/slides/mit-update-go-patterns-p36.webp" width="1920" height="1484" alt="2026 课件 · 第 36 页：工作调度器模式题页" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">2026 课件 · 第 36 页</a></div></header>
<div>
<h4 id="p36-title">模式二：工作调度</h4>
<p>给两台服务器五个任务。看每一版代码时记两笔账：最多几次 call 同时占服务器？调度函数返回前收到了哪些证据？这两个答案并不相同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="2026 课件 · 第 37 页 · 先找接口没说的事"><img src="assets/slides/mit-update-go-patterns-p37.webp" width="1920" height="1484" alt="2026 课件 · 第 37 页：函数签名的最后一个参数是无返回值的 call" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">2026 课件 · 第 37 页</a></div></header>
<div>
<h4 id="p37-title">先找接口没说的事</h4>
<p>Schedule 接收服务器列表、任务数和一个调用函数。call 没有成功与否的返回值；先按调用能返回的简单模型推导。任务会失败的版本在第 55 页才出现。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="2026 课件 · 第 38 页 · 把服务器名当作可领取的令牌"><img src="assets/slides/mit-update-go-patterns-p38.webp" width="1920" height="1484" alt="2026 课件 · 第 38 页：按服务器数分配 idle 并预填服务器名" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">2026 课件 · 第 38 页</a></div></header>
<div>
<h4 id="p38-title">把服务器名当作可领取的令牌</h4>
<p>给 idle 容量 len(servers)，把每个服务器名放进去。初始化时还没有人接收，无缓冲发送会停住。容量恰够装全体，之后空队列上的领取自然等待。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="2026 课件 · 第 39 页 · 每个任务启动一个 goroutine"><img src="assets/slides/mit-update-go-patterns-p39.webp" width="1920" height="1484" alt="2026 课件 · 第 39 页：新加的 for task := range numTask 与内部领取和归还" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">2026 课件 · 第 39 页</a></div></header>
<div>
<h4 id="p39-title">每个任务启动一个 goroutine</h4>
<p>先启动，再在里面领服务器、调用、归还。设每台只有一个令牌，两个令牌能限制同时调用的数量，却没有限制有多少 goroutine 在等；末尾也还没等任务完成。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="2026 课件 · 第 40 页 · 排队的其实是等待者"><img src="assets/slides/mit-update-go-patterns-p40.webp" width="1920" height="1484" alt="2026 课件 · 第 40 页：令牌接收仍在 go 函数内，底部警告无界队列" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">2026 课件 · 第 40 页</a></div></header>
<div>
<h4 id="p40-title">排队的其实是等待者</h4>
<p>本页在同一段代码下加了无界排队提示。换成一百万个任务，即使绝大多数还没接触服务器，它们也可能已经占有栈、参数和调度资源。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="2026 课件 · 第 41 页 · 把领取挪到启动之前"><img src="assets/slides/mit-update-go-patterns-p41.webp" width="1920" height="1484" alt="2026 课件 · 第 41 页：红色 srv 接收从匿名函数内部移到外部" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">2026 课件 · 第 41 页</a></div></header>
<div>
<h4 id="p41-title">把领取挪到启动之前</h4>
<p>右栏先拿到 srv 才执行 go。两台都忙时，调度者自己停在下一次领取，不再为每个未派任务创建一个等待者。约束的是持有令牌的调用，不是运行时全部 goroutine 的绝对数量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="2026 课件 · 第 42 页 · 用令牌归还证明收工"><img src="assets/slides/mit-update-go-patterns-p42.webp" width="1920" height="1484" alt="2026 课件 · 第 42 页：函数尾部增加 for range servers 接收 idle" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">2026 课件 · 第 42 页</a></div></header>
<div>
<h4 id="p42-title">用令牌归还证明收工</h4>
<p>派完最后一个任务后，不再有新领取者。调度者取回与服务器数相同的令牌，最后一个令牌也到手，就说明没有调用还占着服务器。要先保证每次领取恰好归还一次。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="2026 课件 · 第 43 页 · 连起来复算守恒"><img src="assets/slides/mit-update-go-patterns-p43.webp" width="1920" height="1484" alt="2026 课件 · 第 43 页：完整展示预填、先领后并发以及尾部回收" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">2026 课件 · 第 43 页</a></div></header>
<div>
<h4 id="p43-title">连起来复算守恒</h4>
<p>初始化、派发、回收放在一起看。在最终回收前，队列中的令牌数加借出的令牌数保持不变。即使只有一个任务、两台服务器，也能取齐两枚：一枚从未借出，另一枚等调用返回。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="2026 课件 · 第 44 页 · 换成固定 worker，却把完成数放进共享整数"><img src="assets/slides/mit-update-go-patterns-p44.webp" width="1920" height="1484" alt="2026 课件 · 第 44 页：左侧整数 done、循环后自增、尾部轮询与 Gosched" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">2026 课件 · 第 44 页</a></div></header>
<div>
<h4 id="p44-title">换成固定 worker，却把完成数放进共享整数</h4>
<p>每台服务器启动一个 runTasks。读完 work 后各执行 done++；派发者 close(work)，再用 Gosched 边让出处理器边看 done。有机会运行不等于有了同步关系。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="2026 课件 · 第 45 页 · 第一份竞争报告：谁在读？"><img src="assets/slides/mit-update-go-patterns-p45.webp" width="1920" height="1484" alt="2026 课件 · 第 45 页：报告的 Write 与 Previous read 分别指向自增和读取条件" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">2026 课件 · 第 45 页</a></div></header>
<div>
<h4 id="p45-title">第一份竞争报告：谁在读？</h4>
<p>箭头把 worker 的自增与调度者的循环条件连起来。一个写、一个读，两者间没有正确同步。即使只开一个 worker 也要解决这一对冲突。原页右端报告有截断，不补写缺字。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="2026 课件 · 第 46 页 · 第二份竞争报告：谁也在写？"><img src="assets/slides/mit-update-go-patterns-p46.webp" width="1920" height="1484" alt="2026 课件 · 第 46 页：Write 与 Previous write 都指向 worker 结束时的自增" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">2026 课件 · 第 46 页</a></div></header>
<div>
<h4 id="p46-title">第二份竞争报告：谁也在写？</h4>
<p>两个箭头回到同一行 done++，对应不同 worker 的写。即使调度者暂时不读，两个自增也不能被当成安全的不可分割操作。右侧报告按 PDF 可见部分阅读。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="2026 课件 · 第 47 页 · 收 N 条消息，不再猜计数"><img src="assets/slides/mit-update-go-patterns-p47.webp" width="1920" height="1484" alt="2026 课件 · 第 47 页：共享整数和轮询改成 done 通道、循环后发送与逐员接收" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">2026 课件 · 第 47 页</a></div></header>
<div>
<h4 id="p47-title">收 N 条消息，不再猜计数</h4>
<p>每个固定 worker 在任务循环结束后发一次 true；调度者关闭任务输入，再按服务器数接收。这里重要的是消息的次数与发送位置，true 本身并未携带任务编号。</p>
</div>
</div>
</div>
</section>

### 48–58 · 动态加入后，数任务还是数人？

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="2026 课件 · 第 48 页 · 服务器改为持续到来的流"><img src="assets/slides/mit-update-go-patterns-p48.webp" width="1920" height="1484" alt="2026 课件 · 第 48 页：servers 类型从切片改为通道，接入循环移入 goroutine" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">2026 课件 · 第 48 页</a></div></header>
<div>
<h4 id="p48-title">服务器改为持续到来的流</h4>
<p>切片换成 channel 后，预先不知道最终有几个 worker。接入动作单独跑，不能让调度者一直等下一台服务器。图中的双变量 range 是从切片版留下来的；通道迭代只有一个值。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="2026 课件 · 第 49 页 · 把确认移进任务循环"><img src="assets/slides/mit-update-go-patterns-p49.webp" width="1920" height="1484" alt="2026 课件 · 第 49 页：done 发送从循环后移到循环内，等待依据换成任务数" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">2026 课件 · 第 49 页</a></div></header>
<div>
<h4 id="p49-title">把确认移进任务循环</h4>
<p>既然人数未知，就让每个任务结束时都发确认，总共等 numTask 条。这也使一个 worker 在接下一单前必须先把上一单报完。左栏发送 task 的循环未绑定 task，按右栏改写意图读。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="2026 课件 · 第 50 页 · 两个发送者相互等候"><img src="assets/slides/mit-update-go-patterns-p50.webp" width="1920" height="1484" alt="2026 课件 · 第 50 页：运行时死锁报告的两支箭头回指 work 和 done 的发送" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">2026 课件 · 第 50 页</a></div></header>
<div>
<h4 id="p50-title">两个发送者相互等候</h4>
<p>只留一名 worker，派两个任务：调度者等着发第二件，worker 等着报第一件。双方都在无缓冲通道上发送，谁都到不了接收。右侧能看到两处 chan send，右端截断。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="2026 课件 · 第 51 页 · 解法一：派发时也接收"><img src="assets/slides/mit-update-go-patterns-p51.webp" width="1920" height="1484" alt="2026 课件 · 第 51 页：带标签循环和 select，尾部从 i 继续收至 numTask" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">2026 课件 · 第 51 页</a></div></header>
<div>
<h4 id="p51-title">解法一：派发时也接收</h4>
<p>右侧 WorkLoop 内 select 同时开放两条路。早到的完成消息先计入 i；只有成功派出当前任务才跳到下一个任务。发完以后再补收剩余条数，不能把已收的再等一遍。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="2026 课件 · 第 52 页 · 解法二：让派发者独立运行"><img src="assets/slides/mit-update-go-patterns-p52.webp" width="1920" height="1484" alt="2026 课件 · 第 52 页：右侧新增负责发送和关闭 work 的匿名 goroutine" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">2026 课件 · 第 52 页</a></div></header>
<div>
<h4 id="p52-title">解法二：让派发者独立运行</h4>
<p>把逐个发送任务和最后的 close(work) 放进新 goroutine，原来的执行流可以立即接收 done。收确认不再以派完全部任务为前提，依赖环就断了。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="2026 课件 · 第 53 页 · 解法三：给整批任务留位置"><img src="assets/slides/mit-update-go-patterns-p53.webp" width="1920" height="1484" alt="2026 课件 · 第 53 页：work 从无缓冲变成容量为 numTask 的队列" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">2026 课件 · 第 53 页</a></div></header>
<div>
<h4 id="p53-title">解法三：给整批任务留位置</h4>
<p>把 work 容量设为 numTask，最坏情况下无人接也能先派完。一个任意小的缓冲未必足够，只会把互等推迟到较大的批次。空间开销随任务数增长。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="2026 课件 · 第 54 页 · 核算缓冲版的结束条件"><img src="assets/slides/mit-update-go-patterns-p54.webp" width="1920" height="1484" alt="2026 课件 · 第 54 页：容量、初次投放、关输入、收完成消息合在一页" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">2026 课件 · 第 54 页</a></div></header>
<div>
<h4 id="p54-title">核算缓冲版的结束条件</h4>
<p>这版没有重试。初始任务都发完以后，就不会再有人向 work 发送，可以关闭；worker 仍会读完缓冲中的值。必须另收 numTask 次 done 才算完成，且得有 worker 能持续处理任务。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="2026 课件 · 第 55 页 · 引入失败，worker 也成为发送者"><img src="assets/slides/mit-update-go-patterns-p55.webp" width="1920" height="1484" alt="2026 课件 · 第 55 页：右侧 if 分支把失败的任务重新发送，close 位置后移" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">2026 课件 · 第 55 页</a></div></header>
<div>
<h4 id="p55-title">引入失败，worker 也成为发送者</h4>
<p>call 现在返回 bool。成功才发 done，失败把原任务放回 work。若仍在初次派发完就关队列，某个较晚返回的失败会尝试向已关闭的 channel 发送。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="2026 课件 · 第 56 页 · 最后一次发送由谁保证？"><img src="assets/slides/mit-update-go-patterns-p56.webp" width="1920" height="1484" alt="2026 课件 · 第 56 页：关闭提示对应右栏先收 done 后 close(work)" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">2026 课件 · 第 56 页</a></div></header>
<div>
<h4 id="p56-title">最后一次发送由谁保证？</h4>
<p>本页在同一改写上加了关闭提示。假设每个逻辑任务只有一个在途副本，每次尝试只走成功或回队之一。收齐所有任务的成功确认后，不可能还剩待重试的任务，才可关闭。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="2026 课件 · 第 57 页 · 逐个任务检查进度假设"><img src="assets/slides/mit-update-go-patterns-p57.webp" width="1920" height="1484" alt="2026 课件 · 第 57 页：成功回报、失败重排、按任务数等待和最终关闭的全貌" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">2026 课件 · 第 57 页</a></div></header>
<div>
<h4 id="p57-title">逐个任务检查进度假设</h4>
<p>完整版本把队列容量设为任务总数。一个失败任务尚在 worker 手中，队列至多装其余任务，因此有位置放回。若每次尝试都失败，空间证明仍成立，完成证明却不成立。</p>
</div>
</div>
</div>
</section>

<form class="rag-reel" id="go-requeue" tabindex="-1" aria-labelledby="go-requeue-title">
<div class="rag-toolbar">
<strong id="go-requeue-title">失败后回到 work，三个位置凭什么够用？</strong>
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
<figure class="diagram" id="go-requeue-full" title="全图 · 检查任务守恒"><img src="assets/diagrams/go-requeue.svg" width="456" height="406" alt="零失败回队后改由一号先行，最终确认顺序一、二、零" /></figure>
<p><strong>检查任务守恒</strong>逐个追踪编号，不按调用次数计。0 多试了一次，仍然只占一个任务名额。每行表示同一次运行中的一个时刻。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="go-requeue-1" title="1 / 4　装入原任务"><img src="assets/diagrams/go-requeue-1.svg" width="456" height="406" alt="三个不同编号全在队列中" /></figure>
<p><strong>装入原任务</strong>给三个任务各一张卡。每一张只有一个持有者，尚未投放的任务也要算在总数内。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="go-requeue-2" title="2 / 4　取出一张"><img src="assets/diagrams/go-requeue-2.svg" width="456" height="406" alt="零在执行，队列只剩一和二" /></figure>
<p><strong>取出一张</strong>0 在 worker 手中，另外两张即使全在队列也只能占两格。0 失败时至少有一格可还。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="go-requeue-3" title="3 / 4　回队而非复制"><img src="assets/diagrams/go-requeue-3.svg" width="456" height="406" alt="零回队后，一在执行，二和零留在队列" /></figure>
<p><strong>回队而非复制</strong>0 失败放回队尾。随后 1 被取走，此时队列顺序是 2、0。不允许另发一张 0 同时继续试。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="go-requeue-4" title="4 / 4　只数成功"><img src="assets/diagrams/go-requeue-4.svg" width="456" height="406" alt="三个任务均获确认，执行者和队列均无剩余任务" /></figure>
<p><strong>只数成功</strong>假定之后依次成功，每次成功恰好确认一次。三次确认对应三个编号，重试次数不进入最终计数。</p>
</div>
</div>
</form>

<section class="lecture-slide rag-ppt" id="p58" aria-labelledby="p58-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p58-original" title="2026 课件 · 第 58 页 · 别漏掉接入 goroutine"><img src="assets/slides/mit-update-go-patterns-p58.webp" width="1920" height="1484" alt="2026 课件 · 第 58 页：右栏 select 新增 exit 分支，调度器末尾显式发退出信号" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=58" title="查看英文课件第 58 页（PDF，新标签页）">2026 课件 · 第 58 页</a></div></header>
<div>
<h4 id="p58-title">别漏掉接入 goroutine</h4>
<p>任务做完不代表服务器注册流会结束。新增 exit，让接入者在下一台服务器与退出信号间选择。若允许 servers 自身关闭，还要检查接收的 ok，否则关闭后的零值也会被当成新服务器。原页提示框盖住部分声明。</p>
</div>
</div>
</div>
</section>

### 59–65 · 等待第一个副本，也要安排最后一个回复

<section class="lecture-slide rag-ppt" id="p59" aria-labelledby="p59-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p59-original" title="2026 课件 · 第 59 页 · 模式三：多副本客户端"><img src="assets/slides/mit-update-go-patterns-p59.webp" width="1920" height="1484" alt="2026 课件 · 第 59 页：复制服务客户端模式题页" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=59" title="查看英文课件第 59 页（PDF，新标签页）">2026 课件 · 第 59 页</a></div></header>
<div>
<h4 id="p59-title">模式三：多副本客户端</h4>
<p>多个副本可回答同一请求。先猜一种情况：首选服务器慢，后发的尝试先返回。若客户端已离开，首选服务器最终回来的答复怎么办？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p60" aria-labelledby="p60-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p60-original" title="2026 课件 · 第 60 页 · 对外一次 Call，对内若干 callOne"><img src="assets/slides/mit-update-go-patterns-p60.webp" width="1920" height="1484" alt="2026 课件 · 第 60 页：ReplicatedClient 接口分开初始化与可并发的 Call" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=60" title="查看英文课件第 60 页（PDF，新标签页）">2026 课件 · 第 60 页</a></div></header>
<div>
<h4 id="p60-title">对外一次 Call，对内若干 callOne</h4>
<p>Init 传入服务器集合与单次调用函数；多个 goroutine 可同时调用 Call。接口没保证重试无副作用；若操作非幂等，仍须请求身份与服务端去重等额外语义。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p61" aria-labelledby="p61-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p61-original" title="2026 课件 · 第 61 页 · 偏好是共享状态，调用不是"><img src="assets/slides/mit-update-go-patterns-p61.webp" width="1920" height="1484" alt="2026 课件 · 第 61 页：client 内的互斥量与首选下标，以及保存依赖的 Init" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=61" title="查看英文课件第 61 页（PDF，新标签页）">2026 课件 · 第 61 页</a></div></header>
<div>
<h4 id="p61-title">偏好是共享状态，调用不是</h4>
<p>servers 和 callOne 在初始化时写入；可变的 prefer 由 mu 保护。保护「上次谁快」这样的小块状态，锁往往最清楚。不要把整段网络等待都放进这个临界区。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p62" aria-labelledby="p62-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p62-original" title="2026 课件 · 第 62 页 · 把一次调用和结果接收分开"><img src="assets/slides/mit-update-go-patterns-p62.webp" width="1920" height="1484" alt="2026 课件 · 第 62 页：局部 result、单槽通道与一次异步调用" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=62" title="查看英文课件第 62 页（PDF，新标签页）">2026 课件 · 第 62 页</a></div></header>
<div>
<h4 id="p62-title">把一次调用和结果接收分开</h4>
<p>启动独立 goroutine 做 callOne，将服务器编号和答复打包发给容量 1 的 done。即使接收者不再等，这一次发送也能完成。前提是 callOne 自己会返回。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p63" aria-labelledby="p63-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p63-original" title="2026 课件 · 第 63 页 · 计时器到期，结束的是这一轮等待"><img src="assets/slides/mit-update-go-patterns-p63.webp" width="1920" height="1484" alt="2026 课件 · 第 63 页：一秒 timer、select 以及 Stop 提示上的删除线" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=63" title="查看英文课件第 63 页（PDF，新标签页）">2026 课件 · 第 63 页</a></div></header>
<div>
<h4 id="p63-title">计时器到期，结束的是这一轮等待</h4>
<p>select 等回复或定时信号。下方「停掉不用的 timer」被划掉并注 Go 1.23，但代码仍有 defer t.Stop()。新版允许回收不可达计时器，不等于计时器能取消底层 RPC。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p64" aria-labelledby="p64-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p64-original" title="2026 课件 · 第 64 页 · 分批追加尝试，共用结果箱"><img src="assets/slides/mit-update-go-patterns-p64.webp" width="1920" height="1484" alt="2026 课件 · 第 64 页：按服务器数建缓冲，逐台启动，循环后另等一个结果" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=64" title="查看英文课件第 64 页（PDF，新标签页）">2026 课件 · 第 64 页</a></div></header>
<div>
<h4 id="p64-title">分批追加尝试，共用结果箱</h4>
<p>每次超时再试一台并重置定时器；已有尝试仍可返回。每台至多发一份结果，容量按服务器数留足。最后一轮超时后还有裸接收，所以这不是总截止时间；全都不回仍会等。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p65" aria-labelledby="p65-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p65-original" title="2026 课件 · 第 65 页 · 记住赢家，不持锁等网络"><img src="assets/slides/mit-update-go-patterns-p65.webp" width="1920" height="1484" alt="2026 课件 · 第 65 页：首选下标取快照，取模轮转，Done 标签前后各有成功路径" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=65" title="查看英文课件第 65 页（PDF，新标签页）">2026 课件 · 第 65 页</a></div></header>
<div>
<h4 id="p65-title">记住赢家，不持锁等网络</h4>
<p>从 prefer 开始按偏移取模轮转。收到任一结果便跳到共同的 Done，短暂持锁写回胜出编号；goto 在这里把循环内外两个成功出口汇到同一段收尾。</p>
</div>
</div>
</div>
</section>

### 66–73 · 乱序回复靠什么找到自己的调用者？

<section class="lecture-slide rag-ppt" id="p66" aria-labelledby="p66-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p66-original" title="2026 课件 · 第 66 页 · 模式四：协议复用器"><img src="assets/slides/mit-update-go-patterns-p66.webp" width="1920" height="1484" alt="2026 课件 · 第 66 页：协议复用器模式题页" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=66" title="查看英文课件第 66 页（PDF，新标签页）">2026 课件 · 第 66 页</a></div></header>
<div>
<h4 id="p66-title">模式四：协议复用器</h4>
<p>上层要并发调用，底层可能只容许单独的发送者和单独的接收者。请求和回复在同一连接上交错，不应假定先发必先回。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p67" aria-labelledby="p67-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p67-original" title="2026 课件 · 第 67 页 · 读清并发限制的方向"><img src="assets/slides/mit-update-go-patterns-p67.webp" width="1920" height="1484" alt="2026 课件 · 第 67 页：ProtocolMux 与 Service 接口分列 Call、ReadTag、Send、Recv" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=67" title="查看英文课件第 67 页（PDF，新标签页）">2026 课件 · 第 67 页</a></div></header>
<div>
<h4 id="p67-title">读清并发限制的方向</h4>
<p>ReadTag 可以并发读取请求或答复里的标识；Send 不可和另一次 Send 并发，Recv 也不能与自身并发。不是要求发送必须等上一次请求的回复才开始。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p68" aria-labelledby="p68-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p68-original" title="2026 课件 · 第 68 页 · 把通信顺序与匹配状态分开"><img src="assets/slides/mit-update-go-patterns-p68.webp" width="1920" height="1484" alt="2026 课件 · 第 68 页：Mux 字段及启动 sendLoop、recvLoop 的 Init" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=68" title="查看英文课件第 68 页（PDF，新标签页）">2026 课件 · 第 68 页</a></div></header>
<div>
<h4 id="p68-title">把通信顺序与匹配状态分开</h4>
<p>send 把请求交给发送者，pending 把标识映射到等待结果的通道，mu 保护这张表。Init 启动两条循环，但图里没创建 send，且 pending 声明和 make 的映射值方向不同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p69" aria-labelledby="p69-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p69-original" title="2026 课件 · 第 69 页 · 一条循环独占 Send"><img src="assets/slides/mit-update-go-patterns-p69.webp" width="1920" height="1484" alt="2026 课件 · 第 69 页：新添 sendLoop，从 m.send 逐件取出参数并转交" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=69" title="查看英文课件第 69 页（PDF，新标签页）">2026 课件 · 第 69 页</a></div></header>
<div>
<h4 id="p69-title">一条循环独占 Send</h4>
<p>调用者把参数排入 m.send，只有 sendLoop 逐件调用底层 Send。因此上层仍能有多个请求在途，底层不会同时执行两次 Send。图中没有定义连接关闭或发送失败时如何唤醒等待者。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p70" aria-labelledby="p70-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p70-original" title="2026 课件 · 第 70 页 · 按回复标识取走等待者"><img src="assets/slides/mit-update-go-patterns-p70.webp" width="1920" height="1484" alt="2026 课件 · 第 70 页：recvLoop 用 ReadTag、加锁查删、解锁后向 done 发送" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=70" title="查看英文课件第 70 页（PDF，新标签页）">2026 课件 · 第 70 页</a></div></header>
<div>
<h4 id="p70-title">按回复标识取走等待者</h4>
<p>接收者读出 tag，在同一临界区查找并删除 pending 对应项，解锁后才把结果交给调用者。查不到视为意外回复。本页已改作接口声明中的 ReadTag。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p71" aria-labelledby="p71-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p71-original" title="2026 课件 · 第 71 页 · 登记必须早于发送"><img src="assets/slides/mit-update-go-patterns-p71.webp" width="1920" height="1484" alt="2026 课件 · 第 71 页：左右并列回复查删和请求登记，指出可组合锁、通道和 goroutine" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=71" title="查看英文课件第 71 页（PDF，新标签页）">2026 课件 · 第 71 页</a></div></header>
<div>
<h4 id="p71-title">登记必须早于发送</h4>
<p>右栏为每次 Call 准备单槽 done，拒绝重复的在途标识，先登记再把请求送入 m.send。否则快速回复可能比登记更早到。左栏又出现旧名 Tag；并排片段并非可直接编译的库。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p72" aria-labelledby="p72-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p72-original" title="2026 课件 · 第 72 页 · 把四个模式压成一份检查表"><img src="assets/slides/mit-update-go-patterns-p72.webp" width="1920" height="1484" alt="2026 课件 · 第 72 页：Hints 单独成页，转入总结" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=72" title="查看英文课件第 72 页（PDF，新标签页）">2026 课件 · 第 72 页</a></div></header>
<div>
<h4 id="p72-title">把四个模式压成一份检查表</h4>
<p>逐个找出只靠控制流就能保留的状态、必须共享的数据、需要显式通知的事件。若某一次等待没有能到达的另一方，先修协议再换语法。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p73" aria-labelledby="p73-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p73-original" title="2026 课件 · 第 73 页 · 最后检查：谁能推进，谁能退出"><img src="assets/slides/mit-update-go-patterns-p73.webp" width="1920" height="1484" alt="2026 课件 · 第 73 页：提示清单从竞争与状态组织列到背压、诊断、关闭与工具组合" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf#page=73" title="查看英文课件第 73 页（PDF，新标签页）">2026 课件 · 第 73 页</a></div></header>
<div>
<h4 id="p73-title">最后检查：谁能推进，谁能退出</h4>
<p>用竞争检测与栈证据定位问题；推演慢接收者、每次通信的对端、每个 goroutine 的终点。缓冲只提供有限位置，关闭只宣布不再发送。写法以清晰为准，可以合用锁、defer、goto、通道和 goroutine。新版不再列旧 timer 提示。</p>
</div>
</div>
</div>
</section>

### 迁移题：只给 done 加一个缓冲位，能修好第 50 页吗？

<details><summary>展开推演</summary>

一名 worker、两个任务时，第一次确认可以先寄存，worker 就能接第二单；但增到三单，第二次确认可能卡在已经占满的缓冲里，调度者又等着发第三单。小缓冲改变了触发条件，没消除这条依赖环。

</details>

## 引用与来源

- Russ Cox，[Patterns and Hints for Concurrency in Go](https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf)，MIT 6.5840 Spring 2026 L5，物理页 1–73，PDF 创建日期为 2 月 20 日，服务器修改日期为 2 月 22 日。语言变化参见 [Go 1.22](https://go.dev/doc/go1.22#language)、[Go 1.23 timer](https://go.dev/wiki/Go123Timer)。课件图与 FAQ 分别署名。

- MIT 6.5840 Spring 2026 L5，[Go FAQ](https://pdos.csail.mit.edu/6.824/papers/go-faq.txt)，全文 144 行；本页重组其书面设计讨论并增加措辞校注。文件没有独立作者／日期头；L5 嘉宾为 Russ Cox，不据此伪造 FAQ 的单独署名或撰写时间。HTTP Last-Modified 为 2026-01-27，抓取于 2026-11-09，完整记录见 `sources/p8-go-patterns/manifest-fragment.json`。
- [课程首页](https://pdos.csail.mit.edu/6.824/index.html)标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。仅用于课程自有文字；不授予对外链文章或嘉宾幻灯片的权利。
- **额外选读（可跳过）**：Austin Clements / Go team，[Go’s Sweet 16](https://go.dev/blog/16years)，2025-11-14；Damien Neil，[Testing Time (and other asynchronicities)](https://go.dev/blog/testing-time)，2025-08-26；Vlad Saioc，[Goroutine Leak Profiles](https://go.dev/blog/goroutine-leak-profiles)，2026-09-02。以上为官方博客，页首为自主简短导读，不是 2026 L5 指定阅读或全文译文。
- **课程指定阅读（仅保留链接）**：Russ Cox、Robert Griesemer、Rob Pike、Ian Lance Taylor、Ken Thompson，[The Go Programming Language and Environment](https://cacm.acm.org/research/the-go-programming-language-and-environment/)，CACM 65(5)，2022，70–78，DOI `10.1145/3488716`。本地抓取返回 HTTP 403，未作全文精读。
- FAQ 中的声明语法、所有权展望、2010 演讲等外链未另行全文读取。Go Tour 共用入口仍在[公共资料](#/c/mit-6.824-2021)。
