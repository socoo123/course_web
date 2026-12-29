---
source: PyTorch 2.9 文档；NVIDIA Nsight Systems 与 Nsight Compute 2025.3 归档；Triton main 的 do_bench 文档快照。
license: 假想时间线、取样、显存例和图解均为本站原创，官方文档归各自作者。
status: 编者专题，无独立课堂。纸上推算，不是 GPU 实测、工具截图、硬件指标或作业结果。
---

# GPU 性能分析：把最慢的内核砍掉一半，为什么一步也没快？

**一项工作从 8 毫秒缩到 4 毫秒，用户等的时间却还是 16 毫秒。** 是计时错了，还是这 4 毫秒原本就不用等？

拿一张可以用手指沿着走的时间表来查。下面所有数字都是**假想例，不是采集数据**。一次请求已经备好输入。CPU 先派出两项独立的 GPU 工作 A、B，再准备合并所需的信息。最后一项 C 要等三方都就绪。设备做完后，主机还要整理结果再返回。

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

<form class="rag-reel" id="trace-clock" tabindex="-1" aria-labelledby="trace-clock-title">
<div class="rag-toolbar">
<strong id="trace-clock-title">同一次请求，2、13、15、16 毫秒分别是什么？</strong>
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
<figure class="diagram" id="trace-clock-full" title="先用手指挡住第 2 毫秒以后的部分"><img src="assets/timing-boundaries.svg" width="480" height="376" alt="首批调用在 2 返回，A 在 2 至 10，B 在 4 至 11，C 在 13 至 15。事件相隔 13，主机在 16 返回。" /></figure>
<p><strong>先用手指挡住第 2 毫秒以后的部分</strong>第一排是主机，下面两排是同一台 GPU 的两条工作流。沿着同一个刻度向下看，CPU 返回和设备完成是不是同一件事？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-clock-1" title="1 / 4　首批调用返回"><img src="assets/trace-clock-1.svg" width="480" height="376" alt="主机在 0 至 2 提交 A、B，第一批调用已经返回。" /></figure>
<p><strong>首批调用返回</strong>这两毫秒回答的是「把第一批工作交出去要多久」。任务可以进了队，却还没轮到执行。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-clock-2" title="2 / 4　两条流各自向前"><img src="assets/trace-clock-2.svg" width="480" height="376" alt="A 从 2 跑到 10，B 从 4 跑到 11。主机还在准备后续工作。" /></figure>
<p><strong>两条流各自向前</strong>B 真正起跑比首批返回晚了两毫秒。A 先结束，主机不必守着 A 等，可以继续准备 C。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-clock-3" title="3 / 4　设备要等到 15"><img src="assets/trace-clock-3.svg" width="480" height="376" alt="主机到 13 才能提交 C。设备从 11 到 13 等了两毫秒，C 在 15 完成。" /></figure>
<p><strong>设备要等到 15</strong>C 用两毫秒。设备开始标记在 2，结束标记在 15，所以两标记间隔是 13，连中间的空档也算在内。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-clock-4" title="4 / 4　结果还要回到主机"><img src="assets/trace-clock-4.svg" width="480" height="376" alt="主机从 13 等到 15，再用一毫秒收尾，用户在 16 得到结果。" /></figure>
<p><strong>结果还要回到主机</strong>从 0 看表到 16 才停。停止计时若提前到设备完成，少算收尾；若提前到首批返回，还少了大部分工作。</p>
</div>
</div>
</form>

图里一格是一毫秒。流（stream）是一条有顺序的设备队列，同一条流里的工作依次执行，不同流**可以**重叠，不保证同时执行。下表固定这次推算的前提；假设时钟已对齐，标记开销忽略不计，所有区间含起点、不含终点。

| 谁 | 区间，毫秒 | 这段时间做什么 |
| --- | --- | --- |
| 主机 | 0–2 | 准备并提交首批 A、B，首批调用返回 |
| 主机 | 2–13 | 做后续准备，直到 13 才能把 C 交给设备 |
| 主流 | 2–10 | A，历时 8 |
| 旁流 | 4–11 | B，历时 7；起跑时刻是题设，不能从调用顺序推出来 |
| 主流 | 13–15 | 等 A、B 和主机都就绪后计算 C，历时 2 |
| 主机 | 13–15、15–16 | 先等待设备完成，再用 1 整理结果 |

把 B 单独拎出来。主机在 $t_0=0$ 开始提交首批工作，在 $t_1=2$ 返回；B 在 $t_2=4$ 才启动，$t_3=11$ 完成。首批提交耗时 $t_1-t_0$，B 执行的时长却是 $t_3-t_2$。这里的顺序不是通则：有些工作会在主机调用返回前就开始执行。
如果只想复习异步入队，见[先修：按下秒表时在等谁](#/c/stanford-cs336-2026/lec/bridge08?v=notes&section=async-clock)。现在要做的，是让**改前和改后的停止时刻指同一件事**。

## 1. 想知道谁更快，先把终点钉住

写一个能被否定的问题：「输入、输出要求和运行状态不变，缩短 A，能否缩短从接到这次请求到主机交回正确结果的时间？」这问的是 0 到 16。要是新版本只量 A 的 4 毫秒，旧版本却量整段 16 毫秒，就没有四倍加速这回事。

<form class="rag-reel" id="trace-window" tabindex="-1" aria-labelledby="trace-window-title">
<div class="rag-toolbar">
<strong id="trace-window-title">一头沾上旧任务，一头漏掉新结果</strong>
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
<figure class="diagram" id="trace-window-full" title="把旧工作和本轮分开"><img src="assets/trace-window.svg" width="480" height="376" alt="旧任务从负 3 到 0。把排空旧任务也计入是 19，只计首批提交是 2；目标窗口是 0 至 16。" /></figure>
<p><strong>把旧工作和本轮分开</strong>灰段是前一轮。紫色量尺的左端应该在它之后，右端应该在交付之后。最后再试一次多余的同步。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-window-1" title="1 / 4　从排队前就开始计时"><img src="assets/trace-window-1.svg" width="480" height="376" alt="把旧工作的三毫秒也放进计时窗，从负 3 到 16 共 19。" /></figure>
<p><strong>从排队前就开始计时</strong>本例故意让主机先等完上一轮，才开始新请求。若要测干净的单次延迟，起表应在这次等待之后。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-window-2" title="2 / 4　移对左端，右端又停早了"><img src="assets/trace-window-2.svg" width="480" height="376" alt="计时窗缩到 0 至 2，只覆盖首批提交。" /></figure>
<p><strong>移对左端，右端又停早了</strong>先前的工作确实排空了，但右端只看 CPU 调用返回。改进了入队速度，也未必改进交付速度。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-window-3" title="3 / 4　把停止点移回交付"><img src="assets/trace-window-3.svg" width="480" height="376" alt="从 0 到 16，保留请求内部的并发和末尾的等待。" /></figure>
<p><strong>把停止点移回交付</strong>先排空、读主机钟、照常工作、等所需结果、做完约定的收尾、再读钟。结束等待必须在窗口里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-window-4" title="4 / 4　如果连 A 和 B 中间也设栅栏"><img src="assets/trace-window-4.svg" width="480" height="376" alt="把 B 推迟到 10 才能开始，17 才完成。C 移到 17 至 19，主机到 20 才返回。" /></figure>
<p><strong>如果连 A 和 B 中间也设栅栏</strong>只改变一个条件：让 B 等 A，主机仍在 13 就绪。原本的重叠没了。量得更长，不是同一段程序忽然变慢了。</p>
</div>
</div>
</form>

用于计时的主机钟应当单调递增。若研究的是**用户实际排队**，旧任务引起的等待本来就是体验的一部分，不能预先排空再把结果叫作排队延迟。测连续多步吞吐时，可在一段多步工作的两端设边界，末尾等所有目标工作完成，再除以完成的步数；得到的是平均每步成本，不是每一步的独立延迟分布。

| 口径 | 能回答 | 不能顺手推出 |
| --- | --- | --- |
| 一个内核实例 | 这一次 A 执行了多久 | 整个请求同比变快 |
| 两个设备事件 | 依赖范围内的设备时间线走过多久 | 全部 CPU 准备和所有流都算进来 |
| 完整训练步 | 约定的前向、损失、反向、参数更新及梯度处理是否全部完成 | 读数据、初始化、存检查点也变快 |
| 端到端请求 | 从约定入口到交付，用户要等多久 | 最长内核就是瓶颈 |

这里的请求是三项工作构成的小例子，不是训练步。真实比较还要对齐分配、数据搬运、梯度开关和精度，不能把少算了反向当作加速。课程任务另有固定工作内容和预热规定，见 [A2 实验说明](#/c/stanford-cs336-2026/lab/a2-systems?v=zh)。

## 2. 设备上的结束标记，真的站在队尾吗？

把开始和结束标记叫作**事件**。CPU 只是把标记排进流；要等设备走到那里，时间戳才有意义。给主流在 A 前放一个开始标记 S，A 后放一个结束标记。先猜：等到主流这个标记，能保证旁流的 B 也结束吗？

<form class="rag-reel" id="trace-join" tabindex="-1" aria-labelledby="trace-join-title">
<div class="rag-toolbar">
<strong id="trace-join-title">从结束标记倒着走，能走到哪些工作？</strong>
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
<figure class="diagram" id="trace-join-full" title="三种终点，三段不同的设备时间"><img src="assets/trace-join.svg" width="480" height="376" alt="从 2 开始，到 A 结束只过 8，到两路汇合过 9，到 C 结束过 13。" /></figure>
<p><strong>三种终点，三段不同的设备时间</strong>箭头表示必须等到谁，不是说两条流按源码次序运行。沿着箭头回找，看看旁流有没有通到结束标记的路。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-join-1" title="1 / 4　只夹住主流的 A"><img src="assets/trace-join-1.svg" width="480" height="376" alt="主流两个标记在 2 与 10，测得 8；旁流到 11 还在工作。" /></figure>
<p><strong>只夹住主流的 A</strong>即使主机等到这个结束标记，也没有等到 B。时间戳恰好很晚也不能代替依赖保证。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-join-2" title="2 / 4　给旁流接上共同起点"><img src="assets/trace-join-2.svg" width="480" height="376" alt="旁流要等开始标记 S，才允许 B 执行。结束标记仍停在 10。" /></figure>
<p><strong>给旁流接上共同起点</strong>现在保证 B 不会早于起点。它实际在 4 才开跑，依赖只规定最早时刻，不规定立刻获得硬件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-join-3" title="3 / 4　把两条流接回一个终点"><img src="assets/trace-join-3.svg" width="480" height="376" alt="主流在 A 后等旁流结束，汇合标记移到 11，经过 9。" /></figure>
<p><strong>把两条流接回一个终点</strong>若目标只有 A 和 B，设备区间就是 2 到 11。这个例子中增加的是尾端的一毫秒，不是 B 全部七毫秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-join-4" title="4 / 4　再把 C 放到结束标记之前"><img src="assets/trace-join-4.svg" width="480" height="376" alt="主流在 11 汇合，13 等到 C，15 才记录结束。两个标记间隔 13。" /></figure>
<p><strong>再把 C 放到结束标记之前</strong>终点现在覆盖了 C，也包住 11 到 13 的空档。请在设备走到终点之后再读取经过时间。</p>
</div>
</div>
</form>

**让主机等**和**让另一条流等**是两回事。前者让主机此刻不能继续，后者只约束目标流今后的工作。想保留原来能并发的部分，就只在真正需要数据的地方接依赖。若只是量时间，要包住原有依赖，不能为了好量而修改算法。

<details>
<summary>对照 PyTorch 2.9：五个名字很像的操作</summary>

- 两个 `torch.cuda.Event` 都要打开 `enable_timing=True`，默认关闭。`record(stream)` 把标记排入指定流，不写流则使用当前流。这里起止都在同一设备，存在明确先后关系。
- `end.synchronize()` 让主机等结束事件完成。确认两标记都已完成后，`start.elapsed_time(end)` 给出**毫秒**。不要把两个主机调用的返回时间相减来代替设备事件差。
- `event.wait(stream)` 约束目标流后续提交的工作；`wait_stream` 建立对另一条流此前工作的依赖。只在末尾等一次主机，不会改变一个已经放早的结束事件的时间戳。
- `torch.cuda.synchronize(device)` 等指定设备各流的工作完成，省略设备则是当前设备。这个范围可能比待测工作大，不代表其他设备也已结束。
- `tensor.record_stream(stream)` 让分配器知道这块存储还在被该流使用，避免过早复用。它不是计算依赖，不能用来保证生产者先把数据写完。

</details>

[第 6 讲译稿 21:44–26:25](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=measure)先把造输入和做乘法分开，再看[约 24:41 开始的事件示范](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=events)。多流汇合是上面这个例子新增的条件。

## 3. 三条 GPU 记录相加有 17 毫秒，为什么墙钟才 16？

把一把直尺贴到 A 和 B 下方。A 长 8，B 长 7，两根合计 15。但从第一次开跑到两者都完工，只过了 9。试着把重复算过的部分涂掉，再把 C 加回来。

<form class="rag-reel" id="trace-union" tabindex="-1" aria-labelledby="trace-union-title">
<div class="rag-toolbar">
<strong id="trace-union-title">同一个刻度，两条流都在工作，该数几次？</strong>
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
<figure class="diagram" id="trace-union-full" title="时长和、并集和首尾跨度"><img src="assets/trace-union.svg" width="480" height="376" alt="A 与 B 在 4 到 10 重叠 6。再计 C，活动和为 17，并集为 11，首尾跨度为 13。" /></figure>
<p><strong>时长和、并集和首尾跨度</strong>按流加总，每条都算；按墙上时刻计数，同一刻只算一次。最下方留白处，事件时钟照走。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-union-1" title="1 / 4　先把两根条首尾相接"><img src="assets/trace-union-1.svg" width="480" height="376" alt="A 长 8、B 长 7。忽略起跑时刻，直接相接是 15。" /></figure>
<p><strong>先把两根条首尾相接</strong>这是汇总表容易给人的印象。下排只是把长度加起来，已经不在原来的起跑位置上了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-union-2" title="2 / 4　把 B 放回第 4 毫秒"><img src="assets/trace-union-2.svg" width="480" height="376" alt="B 从 4 到 11，和 A 重叠的部分从 4 到 10，共 6。" /></figure>
<p><strong>把 B 放回第 4 毫秒</strong>两条流分享同一段真实时间。多算的不是整条 B，只有这六毫秒。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-union-3" title="3 / 4　向下投影，只数覆盖范围"><img src="assets/trace-union-3.svg" width="480" height="376" alt="A 与 B 的并集从 2 到 11，共 9。" /></figure>
<p><strong>向下投影，只数覆盖范围</strong>15 减 6 正好是 9。B 比 A 多伸出去的一毫秒不能消掉。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-union-4" title="4 / 4　加上 C，别把空白涂满"><img src="assets/trace-union-4.svg" width="480" height="376" alt="C 在 13 到 15。三段长度和为 17，活动并集为 9 加 2，首尾相隔 13。" /></figure>
<p><strong>加上 C，别把空白涂满</strong>并集只有 11。两段活动中间的空白长 2，正是设备事件间隔 13 与并集 11 的差。</p>
</div>
</div>
</form>

**17 是所列内核的时长和，11 是至少有一个所列内核在执行的时间，13 是设备首尾跨度，16 是交付延迟。** 这四个量都成立。即使时间线没有缺项，11 除以 13 也只是该窗口的活动覆盖率，不是计算单元利用率，更不是达到理论峰值的比例。

<details>
<summary>以后换成三条或更多流，怎样手算而不重复扣除？</summary>

若 $a<b<c<d$，两段 $[a,c)$ 和 $[b,d)$ 的长度和是 $(c-a)+(d-b)$，并集长 $d-a$，相差 $c-b$。若两段只在端点接触，重叠为零。

多段时先按起点排序。下一段起点若早于当前右端，就把右端推到两者较晚的终点；若有空档，结清当前长度，另起一段。这样被三条流同时覆盖的刻度仍只算一次。先按目标窗口裁剪，还要去掉重复的父子记录，不能把 CPU 包装层和它启动的 GPU 活动当成同类区间相加。

</details>

## 4. 最长的一根条，究竟挡住了谁？

C 同时需要 A 的结果、B 的结果和主机的准备。把它当作一道三把锁的门。三把锁分别在 10、11、13 打开。**哪一个时刻决定门能开？**

<form class="rag-reel" id="trace-path" tabindex="-1" aria-labelledby="trace-path-title">
<div class="rag-toolbar">
<strong id="trace-path-title">只动一道门闩，能让最后的结果提前多少？</strong>
<button type="reset" class="btn">全图</button>
<div class="rag-controls">
<div class="rag-initial"><button type="button" disabled>上一步</button><label class="rag-action rag-start"><input type="radio" name="seek" value="start" />播放</label><label><input type="radio" name="seek" value="hold-1" />下一步</label></div>
<div class="rag-keys" style="--at:0s"><button type="button" disabled>上一步</button><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-1" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-1" />继续</label><label><input type="radio" name="seek" value="hold-2" />下一步</label></div>
<div class="rag-keys" style="--at:5s"><label><input type="radio" name="seek" value="hold-1" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-2" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-2" />继续</label><label><input type="radio" name="seek" value="hold-3" />下一步</label></div>
<div class="rag-keys" style="--at:10s"><label><input type="radio" name="seek" value="hold-2" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-3" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-3" />继续</label><label><input type="radio" name="seek" value="hold-4" />下一步</label></div>
<div class="rag-keys" style="--at:15s"><label><input type="radio" name="seek" value="hold-3" />上一步</label><label class="rag-action rag-pause"><input type="radio" name="seek" value="hold-4" />暂停</label><label class="rag-action rag-resume"><input type="radio" name="seek" value="run-4" />继续</label><label><input type="radio" name="seek" value="hold-5" />下一步</label></div>
<div class="rag-keys" style="--at:20s"><label><input type="radio" name="seek" value="hold-4" />上一步</label><label class="rag-action rag-again"><input type="radio" name="seek" value="again" />重播</label><label class="rag-action rag-repeat"><input type="radio" name="seek" value="repeat" />重播</label><button type="button" disabled>下一步</button></div>
</div>
</div>
<div class="rag-frames">
<div class="rag-overview">
<figure class="diagram" id="trace-path-full" title="三路取最晚，再加收尾"><img src="assets/trace-path.svg" width="480" height="376" alt="A 在 10、B 在 11、主机在 13 就绪。只缩短 A 仍要等到 16；主机提前到 10 就绪可把终点移到 14。" /></figure>
<p><strong>三路取最晚，再加收尾</strong>竖线是 C 最早能开的门。对比各排到达时刻，不要先挑最长的蓝条。最后一步中，决定开门的那条路还会换人。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-path-1" title="1 / 5　原来主机最晚到"><img src="assets/trace-path-1.svg" width="480" height="376" alt="就绪时刻为 10、11、13，C 从 13 到 15，主机在 16 返回。" /></figure>
<p><strong>原来主机最晚到</strong>A 还有三毫秒余量，B 有两毫秒。只要其余条件不变，先到的人再提前，门也不会动。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-path-2" title="2 / 5　把 A 从 8 缩到 4"><img src="assets/trace-path-2.svg" width="480" height="376" alt="A 改在 6 结束，另两路仍在 11 和 13 到，终点仍是 16。" /></figure>
<p><strong>把 A 从 8 缩到 4</strong>A 的确快了一倍。这四毫秒全部变成了等其他输入的余量，没有从用户等待中扣除。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-path-3" title="3 / 5　另试只缩短 C"><img src="assets/trace-path-3.svg" width="480" height="376" alt="把 A 还原，C 从 2 缩到 1。主机在 15 返回。" /></figure>
<p><strong>另试只缩短 C</strong>合并动作短得多，却在开门之后，所有结果都得经过它。只省一毫秒，也能实实在在少等一毫秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-path-4" title="4 / 5　改让主机提前三毫秒"><img src="assets/trace-path-4.svg" width="480" height="376" alt="恢复 C 的两毫秒，主机在 10 就绪，B 在 11 就绪，终点移到 14。" /></figure>
<p><strong>改让主机提前三毫秒</strong>开门从 13 提前到 11，不是到 10。B 接手成为最后到的人，第三毫秒的收益被挡住了。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="trace-path-5" title="5 / 5　接着把 B 也缩短"><img src="assets/trace-path-5.svg" width="480" height="376" alt="主机仍在 10 就绪，B 改在 9 结束，A 和主机一起决定 10 开门，最后在 13 返回。" /></figure>
<p><strong>接着把 B 也缩短</strong>这一步承接上一步。B 少花两毫秒，整段只少一毫秒。现在 A 和主机并列，单动其中一路又不够了。</p>
</div>
</div>
</form>

决定交付时刻的那条依赖链叫**关键路径**。这里假定各段时长和起跑约束固定，C 一旦就绪就运行。只把某个内核的长度改短，不能顺便假定别的工作也会提前。真实 GPU 上两项工作可能争带宽、寄存器或执行单元；若缩短 A 后 B 也提前了，就要用新的时间线重算。

<details>
<summary>写成一个式子，再看为什么串行加速公式会算错</summary>

设 A、B 的起点仍为 2、4，执行时长分别为 $a,b$，主机就绪时刻为 $h$，C 的时长为 $c$，交付前固定收尾 1 毫秒。这个模型给出

$$
T=\max(2+a,\;4+b,\;h)+c+1.
$$

基线为 $\max(10,11,13)+2+1=16$。保持 $c=2$，只把主机就绪时刻从 13 往前挪，最多省 $13-11=2$。若反过来让 A 晚 4 毫秒才结束，它在 14 才到，交付就会推迟到 17。

若各部分完全串行且可相加，目标部分占原时长比例 $p$，自身加速 $s$ 倍，整体加速比才可直接写作

$$
S_{\rm total}=\frac{1}{(1-p)+p/s}.
$$

把 A 的 8 除以墙钟 16，贸然代入 $p=1/2,s=2$ 会预测用时 12、加速 $4/3$ 倍。实际模型仍是 16。拿并行区间的原始长度当可从墙钟直接扣掉的时间，前提已经错了。

</details>

## 5. 一段空白能证明是 Python 太慢吗？

前面是知道依赖的出题人。现在换你读一份执行记录（trace）：只给出 A、B、C 的条，不告诉你主机在忙什么。**11 到 13 没看到内核，能直接推回「主机准备太慢」吗？**

<form class="rag-reel" id="trace-gap" tabindex="-1" aria-labelledby="trace-gap-title">
<div class="rag-toolbar">
<strong id="trace-gap-title">同一段空白，能不能有第二种解释？</strong>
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
<figure class="diagram" id="trace-gap-full" title="把两种解释摆到同一根轴上"><img src="assets/trace-gap.svg" width="480" height="376" alt="若 C 到 13 才提交，提前提交可使它 11 开始。若 C 已提交但仍等另一项工作到 13，提前提交也不会动终点。" /></figure>
<p><strong>把两种解释摆到同一根轴上</strong>蓝绿两条不变。先看主机交件时刻，再看有没有第三条未展开的依赖。两种故事可以画出同一张局部截图。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-gap-1" title="1 / 4　只看两条计算流"><img src="assets/trace-gap-1.svg" width="480" height="376" alt="可见的 B 在 11 结束，C 在 13 开始。图里缺少主机和其他活动。" /></figure>
<p><strong>只看两条计算流</strong>先确认选的是哪个进程、哪张卡、哪些流，时间窗和采集类别有没有裁掉关键证据。空白只表示这里没看到。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-gap-2" title="2 / 4　解释甲：主机没交件"><img src="assets/trace-gap-2.svg" width="480" height="376" alt="主机在 2 到 13 准备，C 在 13 才提交。" /></figure>
<p><strong>解释甲：主机没交件</strong>若主机供给是最后一个条件，提早交件就该缩小空白。这个解释和开头的已知题设一致。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-gap-3" title="3 / 4　解释乙：早交了，还在等"><img src="assets/trace-gap-3.svg" width="480" height="376" alt="另一种程序中主机在 9 已提交 C，未显示的依赖从 11 持续到 13。" /></figure>
<p><strong>解释乙：早交了，还在等</strong>比如原视图漏了一条复制流。主机早已交件，C 还要等复制完成。打开那行，原来以为空闲的两毫秒里其实有工作。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-gap-4" title="4 / 4　都提前交件，比较预言"><img src="assets/trace-gap-4.svg" width="480" height="376" alt="甲改在 10 就绪，C 可从 11 开始；乙改在 8 提交，仍要等到 13。" /></figure>
<p><strong>都提前交件，比较预言</strong>若确认交件已提前、A 和 B 不变，C 却没动，「只有主机供给拖住 C」就被反驳了。回去查依赖或资源竞争。</p>
</div>
</div>
</form>

长长的一条 CPU 记录也可能是**等设备**，并非 CPU 一直在做算术。要判断原因，先追踪启动调用和设备实例的对应关系，再查等待、拷贝、分配、编译与同一时段的其他活动。没有关联信息时，邻近的两根条未必有关。

在 **Nsight Systems** 里，先用自己的 NVTX 区间标明首批提交、准备和交付，再把主机侧 CUDA Runtime / Driver 调用与 GPU 上的流、内核、复制放在一起看。主机的 NVTX 区间表示你在哪两处打了标记，不是设备完成证明。如果怀疑某次内核运行本身，再从这一条实例转去 Nsight Compute。不要对随手挑出的同名内核下结论。

## 6. 同一个名字下藏了哪几次调用？

假定 A 和 B 都来自框架里名为 `mm` 的矩阵乘，但输入形状不同。汇总表只给出一次平均 7.5 毫秒。时间线上找得到任何一段恰好为 7.5 吗？

<form class="rag-reel" id="trace-group" tabindex="-1" aria-labelledby="trace-group-title">
<div class="rag-toolbar">
<strong id="trace-group-title">从平均值返回具体的一次调用</strong>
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
<figure class="diagram" id="trace-group-full" title="同名不等于同一实例"><img src="assets/trace-group.svg" width="480" height="376" alt="A 和 B 的设备时长为 8、7，同名平均 7.5。CPU 父区间长 2，两个子区间各长 0.5，父自身时间为 1。" /></figure>
<p><strong>同名不等于同一实例</strong>上方按实例，下面区分一个主机范围与两个子调用。先分清在哪条时间线上，再读总计和自身。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-group-1" title="1 / 4　先按名称聚在一起"><img src="assets/trace-group-1.svg" width="480" height="376" alt="两个实例合成按名汇总的一行，总计 15，次数 2，平均 7.5。" /></figure>
<p><strong>先按名称聚在一起</strong>只剩一行，既看不到形状差别，也不知道哪次在主流。总计不是这段工作的墙钟。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-group-2" title="2 / 4　按输入形状拆回两行"><img src="assets/trace-group-2.svg" width="480" height="376" alt="形状甲的 A 为 8，形状乙的 B 为 7。" /></figure>
<p><strong>按输入形状拆回两行</strong>分组后能发现平均数不对应任何一次执行。即使形状相同，也可能来自不同调用点。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-group-3" title="3 / 4　循着关联找到它们的起点"><img src="assets/trace-group-3.svg" width="480" height="376" alt="两个主机启动调用分别指向主流的 2 和旁流的 4，设备在 10、11 结束。" /></figure>
<p><strong>循着关联找到它们的起点</strong>主机的首批范围在 2 已结束。要查 B 为何晚到，得跟到旁流实例，不能只盯主机上写着 mm 的那一段。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-group-4" title="4 / 4　放大主机上的两毫秒"><img src="assets/trace-group-4.svg" width="480" height="376" alt="主机父范围为 0 至 2，子调用各占 0.5，剩余两段自身时间共 1。" /></figure>
<p><strong>放大主机上的两毫秒</strong>这里假设同线程两个子调用不重叠。父的总时间已经含子调用。再把子调用相加会从 2 错算到 3。</p>
</div>
</div>
</form>

**PyTorch Profiler** 适合先找框架操作、输入形状、调用栈、张量分配和设备活动。`total` 含相应子项，`self` 看扣除子项后自身的部分。上图的父子减法只用于同线程的嵌套范围，不是让你从 CPU 时间里减 GPU 时间。

`key_averages` 可按名称、形状、调用栈等分组；查某个具体实例仍要回到未汇总事件和时间线。`with_flops` 是对矩阵乘、二维卷积等特定操作用公式估算，不是硬件把所有指令都数了一遍。对照 [L06 译稿 26:25–30:14](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=profile)中从高级操作追到不同内核的例子；课堂没有展开本节的 Nsight 方法。

## 7. 第一次跑了 40 毫秒，应该删掉吗？

把原例连续重复。第一轮额外做了 24 毫秒的一次性工作，之后用时在 16 附近摆动。**如果我是第一次打开程序的用户，和我已经连续处理了一万次请求，答案会一样吗？**

<form class="rag-reel" id="trace-cold" tabindex="-1" aria-labelledby="trace-cold-title">
<div class="rag-toolbar">
<strong id="trace-cold-title">同一串数字里，藏着几种运行状态？</strong>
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
<figure class="diagram" id="trace-cold-full" title="首轮与后五轮分开"><img src="assets/trace-cold.svg" width="480" height="376" alt="假设第一轮 40，随后五轮为 15、16、16、17、16。混合均值 20，稳态均值 16。换形状可能重新触发一次性工作。" /></figure>
<p><strong>首轮与后五轮分开</strong>蓝条是请求，橙段是本例额外的起步成本。先看系统处于哪一种状态，再决定分母是几次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-cold-1" title="1 / 4　把起步时间放上去"><img src="assets/trace-cold-1.svg" width="480" height="376" alt="第一轮的常规工作 16 之前另有 24，共 40。" /></figure>
<p><strong>把起步时间放上去</strong>假设这 24 完全在窗口内且不能重叠。不能把它悄悄从用户第一次等待中扣掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-cold-2" title="2 / 4　连后五轮一起平均"><img src="assets/trace-cold-2.svg" width="480" height="376" alt="六个样本合计 120，平均 20。" /></figure>
<p><strong>连后五轮一起平均</strong>它回答「启动一次再接连做六个请求，平均每个多久」。既不代表首轮，也不是稳定态的平均。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-cold-3" title="3 / 4　按事先声明的状态拆开"><img src="assets/trace-cold-3.svg" width="480" height="376" alt="首轮单列 40，后五轮合计 80，中位数与均值都是 16。" /></figure>
<p><strong>按事先声明的状态拆开</strong>分组依据是是否经过了同一路径的初始化，不是只去掉最慢的那个点。后五轮的 17 仍要留下。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-cold-4" title="4 / 4　换形状，重新查编译"><img src="assets/trace-cold-4.svg" width="480" height="376" alt="第七次换一种形状，假设常规耗时 16，另有 16 的编译成本，共 32。" /></figure>
<p><strong>换形状，重新查编译</strong>已经跑了六次也可能遇到新路径。先找编译证据；若没有，不能看见 32 就把它归咎于重编译。</p>
</div>
</div>
</form>

预热不是背一个次数。至少分清五类「第一次」：设备或库初始化，编译和输入特化，自动调优试跑，分配器与首次创建的优化器状态，以及缓存、频率和温度所处的状态。只跑前向，不能证明反向、参数更新或下一种形状也已经热了。

<details>
<summary>怎样把预热条件写成别人能重复的协议？</summary>

固定输入的形状、类型、步幅和控制流，说明 eager、编译或 JIT 模式，是否捕获计算图。覆盖将要测量的完整路径；若有多种长度，记录实际长度顺序、首次特化、调优、重编译的位置。预先决定何时开始取样，并把冷启动单列。若题设要求空编译缓存，就不能拿热结果替换。

编译缓存留的是编译产物；分配器缓存留的是显存块；硬件 L1、L2 留的是近期访问的数据。`empty_cache()` 只可能归还分配器里可释放的空闲缓存，不能清掉仍有引用的张量，也不是重置编译缓存或清空 L2 的办法。每轮都调用它，还会改变后续分配方式。

PyTorch 2.9 的 `torch.utils.benchmark.Timer` 会预热、设置线程池大小，并在必要时同步加速器。`blocked_autorange` 用成块重复来摊薄读钟和同步开销。它只量交给它的语句，不会替你补上没写进去的工作。

Triton `main` 文档快照中，`triton.testing.do_bench` 的 `warmup=25` 和 `rep=100` 都是**毫秒预算**，不是 25 次与 100 次。默认按均值返回；指定 `quantiles` 时按分位数返回，忽略 `return_mode`。这不是对所有发布版默认值的保证，也和下面按步推进的采集调度不同。

</details>

### 采集器说它在预热，是模型已经热了吗？

不是。假设模型已经过了自己的预热，现在只安排剖析器什么时候观察。每完成一个请求，就把剖析器推进一步。每轮等 1 步，采集器预热 1 步，正式记录 2 步，重复 2 轮。用手数一下，第 6 步会出现在正式记录里吗？

<form class="rag-reel" id="trace-cycle" tabindex="-1" aria-labelledby="trace-cycle-title">
<div class="rag-toolbar">
<strong id="trace-cycle-title">把八次请求放进两轮采集窗口</strong>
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
<figure class="diagram" id="trace-cycle-full" title="第 6 步仍是采集器预热"><img src="assets/trace-cycle.svg" width="480" height="376" alt="两轮的正式窗口是第 3、4 步和第 7、8 步。只在最后导出一次，Kineto 的导出只含最后一个周期。" /></figure>
<p><strong>第 6 步仍是采集器预热</strong>灰格等待，橙格预热，绿色才是保留的活动。每个格子是一整个请求，不是一毫秒。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-cycle-1" title="1 / 4　前两步还没正式记"><img src="assets/trace-cycle-1.svg" width="480" height="376" alt="第 1 步是 wait，第 2 步是 warmup。" /></figure>
<p><strong>前两步还没正式记</strong>程序照常执行。预热的是采集器，不是证明模型编译完成的测试。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-cycle-2" title="2 / 4　记下第一轮"><img src="assets/trace-cycle-2.svg" width="480" height="376" alt="第 3、4 步进入 active，形成第一个可保存窗口。" /></figure>
<p><strong>记下第一轮</strong>需要逐周期留证据，就在这个周期结束时保存一份，文件名带上轮号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-cycle-3" title="3 / 4　第二轮从等待重新开始"><img src="assets/trace-cycle-3.svg" width="480" height="376" alt="第 5 步等待，第 6 步预热，第 7、8 步正式记录。" /></figure>
<p><strong>第二轮从等待重新开始</strong>第 6 步不会出现在这轮的正式样本里。两轮共四步进入正式窗口，不是连续的四步。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-cycle-4" title="4 / 4　最后才导出，会漏掉哪一轮？"><img src="assets/trace-cycle-4.svg" width="480" height="376" alt="分轮保留能得到两份。启用 Kineto 却仅在末尾导出，只有最后一轮的第 7、8 步。" /></figure>
<p><strong>最后才导出，会漏掉哪一轮？</strong>采过和留在这份文件里不是一回事。不要用最后一份文件为第一轮做证明。</p>
</div>
</div>
</form>

对应 PyTorch 2.9 的 `schedule`，这里 `wait=1`、`warmup=1`、`active=2`、`repeat=2`，不额外跳步，图中请求从 1 编号。用 `step()` 告知下一个逻辑步开始。要逐轮留档，用 `on_trace_ready` 在各周期分别保存。Kineto 启用时，`export_chrome_trace` 只导出调度中的最后一个周期。

## 8. 已经找到一个可疑实例，下一步看哪个指标？

假设主机的准备已经提前，B 成了最后到的一路。现在才值得问：这一次 B 是在等数据，还是已经吃满了某种运算能力？先看[第 5 讲：计算和带宽分别给出的时间下界](#/c/stanford-cs336-2026/lec/lec05?v=notes&section=time-floor)，再挑能分辨两个解释的计数器。

只看一条「等待」记录很容易误判。把调度器简化成每拍最多从两组线程中选一组发射下一条指令。第一组有三拍都在等。**这三拍就一定浪费了吗？**

<form class="rag-reel" id="trace-issue" tabindex="-1" aria-labelledby="trace-issue-title">
<div class="rag-toolbar">
<strong id="trace-issue-title">等待中的线程多，和发不出指令是一回事吗？</strong>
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
<figure class="diagram" id="trace-issue-full" title="空的是哪一排？"><img src="assets/trace-issue.svg" width="480" height="376" alt="六拍中，甲只能在 1、3、5 发射。若乙能接上 2、4、6，发射槽没有空；两者都等第 4 拍时才空一拍。" /></figure>
<p><strong>空的是哪一排？</strong>上两排看谁准备好了，最下面看调度器实际能发出什么。这是六拍的玩具模型，不是某款 GPU 的发射宽度。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-issue-1" title="1 / 4　只看甲，隔一拍等一拍"><img src="assets/trace-issue-1.svg" width="480" height="376" alt="甲在 1、3、5 可发射，在 2、4、6 等待。" /></figure>
<p><strong>只看甲，隔一拍等一拍</strong>只观察甲，会看到一半的时间在等。看不见其他线程组，就还不知道硬件空了多久。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-issue-2" title="2 / 4　让乙填上三个空档"><img src="assets/trace-issue-2.svg" width="480" height="376" alt="乙在 2、4、6 可发射，下排六格全部有指令。" /></figure>
<p><strong>让乙填上三个空档</strong>甲的等待没有减少，调度器却可以每拍发出一条。再去缩短甲的等待，不一定能增加发射次数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-issue-3" title="3 / 4　两组同时等第四拍"><img src="assets/trace-issue-3.svg" width="480" height="376" alt="乙也在第 4 拍等待，只有五个槽能发射。" /></figure>
<p><strong>两组同时等第四拍</strong>现在才留下一个无人可选的空格。继续追查两组在等共同的数据，还是被别的依赖卡住。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-issue-4" title="4 / 4　只让甲在第四拍就绪"><img src="assets/trace-issue-4.svg" width="480" height="376" alt="甲在第 4 拍也能发射，六个槽恢复填满。" /></figure>
<p><strong>只让甲在第四拍就绪</strong>这个假设预言空槽会消失。若实际空槽没少，或者整步不变，就还没证明这处等待决定了用户时间。</p>
</div>
</div>
</form>

<details>
<summary>对照 Nsight Compute 的指标组，挑出能证伪猜测的一项</summary>

| 想验证的解释 | 查看哪些 section | 什么会动摇这个解释 |
| --- | --- | --- |
| 块太少，或寄存器、共享内存限制驻留 | `LaunchStats`、`Occupancy` | 还有别的块可运行，改变驻留量却没有改善吞吐；高驻留率本身不等于快 |
| 某类计算管线接近上限 | `SpeedOfLight`、`ComputeWorkloadAnalysis` | 总利用率高，但目标指令所在管线还有明显余量 |
| 搬数据受限 | `MemoryWorkloadAnalysis` | 忙的是访存指令通路而非显存带宽，或热点在另一层缓存；加大块还可能挤掉并发 |
| 等待暴露在执行时间里 | `SchedulerStats`、`WarpStateStats` | 仍有就绪的线程束，调度器能持续发射；某类停顿占比高不足以说明它挡住了进度 |

同时核对实例、形状、网格、访存是否合并、寄存器压力和指令依赖。对照 [L06 笔记的片上驻留例](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=resident-set)。这里讨论怎样挑证据，不为这条假想 B 填任何真实硬件指标。

</details>

## 9. 为了看得更清楚，会不会把原来的并发看没了？

会。还记得 A 与 B 原来重叠 6 毫秒吗？如果采集时让它们排成一队，或者为了收第二组指标，把 B 多执行一次，这份记录就不是原程序的自然用时了。

<form class="rag-reel" id="trace-replay" tabindex="-1" aria-labelledby="trace-replay-title">
<div class="rag-toolbar">
<strong id="trace-replay-title">同一个 B 为什么在采集时出现两次？</strong>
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
<figure class="diagram" id="trace-replay-full" title="区分正常运行和工具重放"><img src="assets/trace-replay.svg" width="480" height="376" alt="原请求的 A、B 有重叠。逐内核指标可能需要串行和多次重放；按范围重放时指标属于整个范围。" /></figure>
<p><strong>区分正常运行和工具重放</strong>这里只数执行次数和依赖，不按毫秒画长短。先找真实业务里的 B，再找为了观测额外出现的那一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-replay-1" title="1 / 4　正常请求，B 只来一次"><img src="assets/trace-replay-1.svg" width="480" height="376" alt="两路从起点分开，A 和 B 可以重叠，随后汇合到 C。" /></figure>
<p><strong>正常请求，B 只来一次</strong>原先要回答的是请求多久结束。这条执行关系要在无重采集扰动的基准里保留。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-replay-2" title="2 / 4　为归属指标把两路排开"><img src="assets/trace-replay-2.svg" width="480" height="376" alt="示意把 A、B 两次启动串行化，原来的并发消失。" /></figure>
<p><strong>为归属指标把两路排开</strong>有些指标必须能归到单个内核。同时执行时测到的活动可能来自另一项，工具会改变运行条件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-replay-3" title="3 / 4　一轮收不齐，重放 B"><img src="assets/trace-replay-3.svg" width="480" height="376" alt="示意两轮：保存可访问内容，B 执行第一轮，恢复被写入部分，再执行第二轮。" /></figure>
<p><strong>一轮收不齐，重放 B</strong>硬件能同时提供的计数器有限。第二次 B 收的是另一组数据，不是业务多处理了一份请求。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-replay-4" title="4 / 4　换成按范围重放"><img src="assets/trace-replay-4.svg" width="480" height="376" alt="两轮各自包含并发的 A、B，范围用方框包起，每轮指标属于整框。" /></figure>
<p><strong>换成按范围重放</strong>若范围满足支持条件，可以保留内部并发。代价是不能把整个范围的数字都记在 B 名下。</p>
</div>
</div>
</form>

**先轻量定位，再按问题加记录，最后撤掉重采集复测。** 例如只想看前面两毫秒空白，就先确认流、相关 API、等待和复制；不要一开始就打开每次调用的回溯。

<details>
<summary>三类工具各自带来什么扰动？为什么重放结果不能当基准？</summary>

- PyTorch Profiler：`record_shapes`、`with_stack` 会增加开销。记录形状还可能暂时持有张量引用，改变依赖引用计数的优化或带来额外复制。看显存峰值时尤其要当心。
- Nsight Systems：API 回溯阈值设得太低、追踪显存、刷新跟踪缓冲区都可能增加开销。声明采集范围、类别与阈值；观察窗口只截某一段时，不要把缺失当成没有发生。
- Nsight Compute：逐内核重放若需多轮，可能要保存可访问内存，在后续轮次前恢复被写入的部分；只需一轮时不必做这份保存恢复。应用重放则重复整个程序，连主机初始化也重复，跨轮匹配要求设备、流和启动序列等足够确定。范围重放需要起点能同步活动上下文、范围内 API 受支持等条件。

2025.3 归档还说明：为归属多数指标，工具会串行化启动；默认缓存控制在重放轮次前冲刷 GPU 缓存，无法恢复原来 L1、L2 中的热数据。工具会尝试把频率限制在基准值，分区与热降频等会影响实际行为。写清实例筛选、指标组、轮次、重放模式、缓存控制、时钟控制和外部负载。重放里的一次隔离内核运行，不能直接替代真实多流吞吐。

</details>

## 10. 峰值有多高，和哪两项碰到了一起有关

给原时间线添一条容量记录。假设常驻张量共 **6 MiB**，包含输入和已留好的结果位置；分配器总共保留 **16 MiB**。另有三个仅在各自执行区间内存活的临时区：A 用 4，B 用 3，C 用 5，单位都为 MiB。只为算例方便，假定按本表时刻分配、立即归还可复用，不计对齐和额外开销。

**是 $6+4+3+5=18$，还是 $6+5=11$？** 如果两个都不对，应该在哪一毫秒看？

<form class="rag-reel" id="trace-peak" tabindex="-1" aria-labelledby="trace-peak-title">
<div class="rag-toolbar">
<strong id="trace-peak-title">把三块临时区按存活时间叠起来</strong>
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
<figure class="diagram" id="trace-peak-full" title="最高点不在最大临时区出现时"><img src="assets/trace-peak.svg" width="480" height="376" alt="常驻 6。A 与 B 在 4 至 10 同时存活，峰值为 13 MiB，C 单独运行时为 11。分配器保留 16。" /></figure>
<p><strong>最高点不在最大临时区出现时</strong>横向看存活时间，纵向叠加同一刻仍活着的张量。虚线是分配器保留量，横线不是又一块正在使用的张量。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-peak-1" title="1 / 4　先放回常驻的 6"><img src="assets/trace-peak-1.svg" width="480" height="376" alt="从 0 到 16 始终有 6 MiB。A 在 2 到 10 加上 4，达到 10。" /></figure>
<p><strong>先放回常驻的 6</strong>重置峰值记录，不会释放还活着的张量。不要把起点误当成占用为零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-peak-2" title="2 / 4　B 和 A 碰到一起"><img src="assets/trace-peak-2.svg" width="480" height="376" alt="B 在 4 到 11 占 3，和 A 同时活着时总量为 13，A 退出后降到 9。" /></figure>
<p><strong>B 和 A 碰到一起</strong>从第 4 到第 10 毫秒，三项叠在一起。整个窗口相对常驻多了 7，不是峰值只有 7。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-peak-3" title="3 / 4　最大的 C 反而没抬高峰值"><img src="assets/trace-peak-3.svg" width="480" height="376" alt="A、B 的临时区已经归还。C 从 13 到 15 加 5，总量 11。" /></figure>
<p><strong>最大的 C 反而没抬高峰值</strong>到交付只剩 6，分配器仍保留 16。只查终点漏掉峰顶，把所有临时区相加则高估。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-peak-4" title="4 / 4　若 A 的临时张量被多留了一会儿"><img src="assets/trace-peak-4.svg" width="480" height="376" alt="假设 A 的 4 一直保留到 15，与 C 的 5 重叠，新峰值为 15。" /></figure>
<p><strong>若 A 的临时张量被多留了一会儿</strong>只改引用寿命，不改算术。峰值从 13 移到 15，最高点也从 A、B 相遇处移到 A、C 相遇处。</p>
</div>
</div>
</form>

- **已分配**（allocated）看张量占用，例中峰值 13 MiB。**保留**（reserved）看缓存分配器管理的总量，例中始终 16 MiB。后者包含前者，不能相加。见[先修：分配器视角](#/c/stanford-cs336-2026/lec/bridge08?v=notes&section=pool-view)。
- 记录设备和阶段。若测稳定态，先走完初始化、首次优化器状态创建等，再排空先前相关工作、记下基线并重置峰值，覆盖完整目标区间，等相关工作结束后再读峰值。若要测首步容量，就要把首次创建也包含在内。
- 实际张量可能早于内核分配，可能因跨流使用而晚于内核释放。保留带计算图的输出、开启形状记录，都会影响存活关系。**内核时间线不能单独证明张量的生存期。** 把[专题 4 的理论表](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=live-peak)与分配、引用和释放事件对齐，再解释差额。

<details>
<summary>对照 PyTorch 的峰值、快照和进程占用，分别能看见什么？</summary>

`torch.cuda.memory.reset_peak_memory_stats()` 重置所选设备的分配器峰值统计。`max_memory_allocated()` 按字节给出张量占用的峰值；未重置时默认自程序开始累计。这里 13 MiB 是 13,631,488 字节。当前的 `memory_allocated()` 与 `memory_reserved()`、历史的 `max_memory_allocated()` 与 `max_memory_reserved()` 是四个不同量。

看一张快照，只能确定拍下时的状态。要沿历史定位，先记录分配事件，留意历史容量限制。Active Memory Timeline 看谁同时存活；Allocator State History 看段和块怎样切分、释放请求是否还在等待其他流、发生内存不足时哪些块可用。保留量中有空闲空间，不保证恰有合适的可用块。

这些快照只看得见经过 PyTorch 分配器的内存。外部库直接向 CUDA 申请的空间可能不在其中，例如某些 NCCL 分配。设备总占用还可能含其他进程；不能把设备读数与张量占用的差额都叫作泄漏。

</details>

## 11. 报告里只有一个最快值，你会选哪一版？

原版的五个稳定态样本是 15、16、16、17、16。缩短 A 的版本里有一次只用 14；另一版改的是主机准备。把两版分别和原版放在一起。**要是只凭最好的一次，能分辨稳定收益和波动吗？**

<form class="rag-reel" id="trace-sample" tabindex="-1" aria-labelledby="trace-sample-title">
<div class="rag-toolbar">
<strong id="trace-sample-title">把样本一个个摆回去，再说谁赢了</strong>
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
<figure class="diagram" id="trace-sample-full" title="先看五个点，不只看最左边"><img src="assets/trace-sample.svg" width="480" height="376" alt="原版中位数 16，仅改 A 的版本中位数也为 16，提前供给版中位数 14。所有点都是假想样本。" /></figure>
<p><strong>先看五个点，不只看最左边</strong>横向越靠左，用时越短。一个圆点是一轮，同一刻度有多轮就向上叠。竖线标各组中位数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="trace-sample-1" title="1 / 4　先摆原版"><img src="assets/trace-sample-1.svg" width="480" height="376" alt="原版的 15、16、16、17、16 排成 15 一个点、16 三个点、17 一个点。" /></figure>
<p><strong>先摆原版</strong>给每次都留一个位置。这个小样本的中位数与均值都是 16，范围从 15 到 17。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="trace-sample-2" title="2 / 4　只看最快那次"><img src="assets/trace-sample-2.svg" width="480" height="376" alt="只显示原版最小值 15 和改 A 版最小值 14。" /></figure>
<p><strong>只看最快那次</strong>若只取两个最小值，像是省了 1 毫秒。但剩下八个点都没看见。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="trace-sample-3" title="3 / 4　把改 A 版的五个点还原"><img src="assets/trace-sample-3.svg" width="480" height="376" alt="改 A 版为 14、16、17、17、16，中位数仍为 16，均值也为 16。" /></figure>
<p><strong>把改 A 版的五个点还原</strong>最快点向左，较慢的点也变多。两组高度重叠，不能宣布整段稳定变快，也不能靠五次就证明永远没有差别。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="trace-sample-4" title="4 / 4　再试提前交件"><img src="assets/trace-sample-4.svg" width="480" height="376" alt="提前供给版为 14、14、15、13、14，中位数 14。" /></figure>
<p><strong>再试提前交件</strong>中位数少 2，恰好符合先前的门闩模型。真实实验还要交错运行、复查时间线与输出，不能把假想点当作证据。</p>
</div>
</div>
</form>

把这道纸上题写成别人能复算的结论：**每版五次，首轮单列。原版与只改 A 的版本中位数都为 16 毫秒；改供给的版本为 14 毫秒。** 这是按给定样本算的，不能据此声称在某张 GPU 上提速。

<details>
<summary>减少 12.5%、加速 1.14 倍和吞吐增加 14.3%，为什么能同时成立？</summary>

原版五次总计 80 毫秒，提前供给版共 70 毫秒。均值从 16 到 14，少了 $(16-14)/16=12.5\%$。同量工作速度之比为 $16/14=8/7\approx1.143$，提高约 $14.3\%$。分母不同。

若每次恰有 1024 个有效词元、五次首尾连续且不重叠、不另计间隔，原版吞吐是 $5120/0.080=64000$ 词元每秒，另一版约为 $5120/0.070=73143$ 词元每秒。一般要除以同一窗口的实际总墙钟，不能拿延迟中位数的倒数冒充并发吞吐。

原版相对均值的偏差为 $-1,0,0,1,0$，平方和为 2。若用样本标准差，除以 $5-1$ 再开方，约 0.71 毫秒；若描述这五个数的总体标准差，除以 5 再开方，约 0.63 毫秒。报告时注明口径，遵守题设规定的均值、标准差或分位数，别从几种算法里挑最好看的一个。

</details>

### 要把这个判断带到真实机器，还缺哪些记录？

| 要能复核的事 | 最少记录 |
| --- | --- |
| 做的是同一件工作吗？ | 代码版本及入口、唯一改动、输入形状与长度分布、有效词元数、数据类型、步幅、遮罩、固定输入或种子；分配、搬运和各训练阶段的取舍 |
| 结果还对吗？ | 训练或推理、梯度、自动混合精度、矩阵乘精度、确定性设置、比较参照、容差依据、实际误差和失败样本；内存不足如实记 OOM |
| 在哪里跑？ | GPU 型号、数量、容量、分区、共享与多卡拓扑；操作系统、驱动、CUDA 运行时、框架、编译器和剖析器版本 |
| 从什么状态开始？ | 编译模式与缓存、是否图捕获、调优和重编译、完整预热路径、分配器状态、输入复用、硬件缓存目标、温度频率、功耗和外部负载 |
| 到底量了哪一段？ | 主机或事件起止点、设备和流、开始依赖与结束汇合、预热和取样次序、样本数或预算、异常处理、中心值与离散程度、峰值及其统计窗口 |
| 什么会推翻解释？ | 预言哪个标记会移动、哪一项必须不变；采集类别和窗口、指标组与重放控制、无重采集复测，关联同次运行的原始记录和摘要 |

先在正常边界确认问题，沿时间线找到候选实例，写下一个能被反驳的解释，只改变一个条件。两版可交错或平衡先后顺序，以减少温度、频率等随时间漂移的影响；冷启动另行控制。融合可能省启动却增加寄存器压力，减少通信也可能增加打包。**最后仍用原来的完成边界，比较数值、时间分布和容量。** 未测就写未测，不能用 CPU 或 MPS 的结果填 CUDA 的栏。

## 12. 换个条件再判断

<details>
<summary>主机只用了 2 毫秒就返回，设备也在 2 毫秒内完成了吗？</summary>

这里结束的只是首批提交。B 到第 4 毫秒才开始。要看整次交付还得排除窗口外的积压，把结束等待和约定的收尾放回窗口。

</details>

<details>
<summary>主流放好两个事件，再等整张卡完成，足以补上漏掉的旁流吗？</summary>

不够。主机等得再久，已经发生在 10 的标记也不会改到 11。要让结束标记在相关流汇合之后，并确认开始标记也在它们之前。[回看汇合点](#/c/stanford-cs336-2026/lec/ext06?v=notes&section=trace-join)。

</details>

<details>
<summary>do_bench 的 warmup=25 就是预热 25 步吗？</summary>

不是。此处 Triton 文档的单位是毫秒，默认返回均值。PyTorch Profiler 调度才按逻辑步推进，两套参数不能混用。

</details>

<details>
<summary>Nsight Compute 里内存相关指标很高，该直接加大分块吗？</summary>

先找具体层级与通路，再看寄存器、共享内存、并发和采集条件。更大的块可能增加复用，也可能降低并发。若该实例不在关键路径上，哪怕它变快也未必能早交付。

</details>

<details>
<summary>汇总 GPU 时间超过墙钟，能据此判断工具出了错吗？</summary>

不能。A、B 重叠了 6 毫秒。分组表还可能重复统计父子范围。反过来，若只剩同一流中互不包含、互不重叠的实例，且都完全位于窗口内，它们的长度和就不能超过窗口。

</details>

<details>
<summary>采集器预热、应用预热和清缓存，能互相替代吗？</summary>

不能。前两种分别涉及采集状态与完整应用路径；清缓存还要先说是哪一种缓存。启动过采集器不等于已经编译过下一种输入，归还空闲显存也不能让编译从头开始。

</details>

## 来源、版本与适用范围

- Percy Liang，[Stanford CS336 Spring 2026](https://cs336.stanford.edu/) 第 6 讲，讲述时间据原讲英文字幕定位，非画面切换时刻。站内[第 6 讲计时笔记](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=timing)、[专题 4 的算量与字节](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=ledger-shapes)、[专题 5 的数学对照](#/c/stanford-cs336-2026/lec/ext05?v=notes&section=fa-constant)分别负责计时基础、资源估算和正确性反例。没有独立的专题课堂。
- PyTorch Contributors，**2.9**：[CUDA semantics](https://docs.pytorch.org/docs/2.9/notes/cuda.html) 的异步执行、流、内存管理、即时编译；[Event](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.Event.html)、[synchronize](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.synchronize.html)；[Benchmark Utils](https://docs.pytorch.org/docs/2.9/benchmark_utils.html) 的 Timer 与 blocked_autorange；[torch.profiler](https://docs.pytorch.org/docs/2.9/profiler.html) 的活动与开销、分组、调度、导出。Event 和 Profiler 的源码链接指向 v2.9.1，不代表本机或课程版本。
- PyTorch Contributors，**2.9**：[重置峰值](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.memory.reset_peak_memory_stats.html)、[张量占用峰值](https://docs.pytorch.org/docs/2.9/generated/torch.cuda.memory.max_memory_allocated.html)、[Understanding CUDA Memory Usage](https://docs.pytorch.org/docs/2.9/torch_cuda_memory.html) 的时间线、分配器状态、非 PyTorch 分配与历史缓冲区。
- NVIDIA，[Nsight Systems 2025.3 User Guide](https://archive.docs.nvidia.com/nsight-systems/2025.3/UserGuide/index.html)：CLI 采集选项、NVTX Trace、Basic CUDA trace 与从内核实例启动 Nsight Compute；[Nsight Compute Profiling Guide](https://archive.docs.nvidia.com/nsight-compute/2025.3/ProfilingGuide/index.html)，归档路径 2025.3，页标题另标 NsightCompute 13.0。§§2.1、2.2.1–2.2.3、2.2.6、2.6.1–2.6.4，重点为指标组、重放与复现条件。
- Triton 项目，[triton.testing.do_bench](https://triton-lang.org/main/python-api/generated/triton.testing.do_bench.html)，`main` 页面 2026-11-14 UTC 快照，参数与返回值；不是固定发布版本。以上工具文档为编者补充，不是课堂实测记录。PyTorch 的[上游许可](https://github.com/pytorch/pytorch/blob/v2.9.0/LICENSE)不延伸至第三方文档或截图。
- [公共资料与作业政策](#/c/stanford-cs336-2026)、[A2 实验指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide)。文中未提供作业实现，也没有采集 CUDA 跟踪、运行训练或验证硬件吞吐。
