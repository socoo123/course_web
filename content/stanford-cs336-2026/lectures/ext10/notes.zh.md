---
source: 编者专题 · Stanford CS336 Spring 2026 第 10、19 讲延伸；Kwon 等，PagedAttention，arXiv:2309.06180v1
license: 三条请求、调度规则、时间和图解均为自拟。论文为 CC BY 4.0，署名、版本和原文链接见页底。
status: 无独立课堂。算例不是引擎实测；课堂时间按相应译稿的英文字幕定位，非换页时刻。
---

# 推理服务与 KV 内存管理：明明还空三格，为什么要请一人先离开？

**「阿青点的冰水在哪里？」** 屏幕先跳出一个「在」，足足等了 30 毫秒，才跟上「桌」。这 30 毫秒里，系统把这条请求的历史从显存里清了出去，又算了一遍。奇怪的是，清之前明明还空着三格。

如果是你排班，会让它接着写，还是先把地方让给另外两个人？先拿到达单，再看那三格究竟在谁手里。

## 1. 三个人什么时候来，什么时候看见第一个字？

假设同一服务端、同一模型，三个请求允许在同一权限范围内复用前缀。为了手算，汉字各算一个词元，标点不计。A、B 对同一问题独立采样。回答只是为了追踪状态，不代表模型实际会这样答。

| 请求 | 到达时刻 | 提示 | 提示长度 | 最后交付的回答 |
| --- | ---: | --- | ---: | --- |
| A | 0 ms | 小满要热茶吗 | 6 | 她 要 热 茶 |
| B | 10 ms | 小满要热茶吗 | 6 | 不 要 热 茶 |
| C | 20 ms | 阿青点的冰水在哪里 | 9 | 在 桌 上 |

服务端记录收到请求和逐个交出词元的时刻。假设末词交付即完成，不计网络、客户端缓冲和额外收尾。只知道输出长度还不够预测谁先结束。试着先指一指：**C 什么时候第一次得到计算？它又什么时候才看到「在」？**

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

<form class="rag-reel" id="serve-arrive" tabindex="-1" aria-labelledby="serve-arrive-title">
<div class="rag-toolbar">
<strong id="serve-arrive-title">等开工，和等第一个字，是同一段时间吗？</strong>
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
<figure class="diagram" id="serve-arrive-full" title="三条请求共用一只钟"><img src="assets/serve-arrive.svg" width="480" height="406" alt="A、B 在 25、35、55、80 毫秒各出一字，C 在 70、100、110 毫秒出字。" /></figure>
<p><strong>三条请求共用一只钟</strong>圆点是到达，细虚线是首次排队，短竖线是交字。实线只表示已开始且未完成，不能当成连续占用设备。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="serve-arrive-1" title="1 / 4　先看三次到达"><img src="assets/serve-arrive-1.svg" width="480" height="406" alt="A 在 0 开始，B 在 10 到达、20 接入，C 在 20 到达。" /></figure>
<p><strong>先看三次到达</strong>A 正在读六字提示。B 到来时先等，20 毫秒才接上同一份计算。C 此时刚来。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="serve-arrive-2" title="2 / 4　两人一起拿到首字"><img src="assets/serve-arrive-2.svg" width="480" height="406" alt="25 毫秒 A 得「她」、B 得「不」，C 等到 35 才开工。" /></figure>
<p><strong>两人一起拿到首字</strong>两次独立采样共用相同的初始分数。B 晚来 10 毫秒，却与 A 同时看到第一个字。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="serve-arrive-3" title="3 / 4　轮到 C 开口"><img src="assets/serve-arrive-3.svg" width="480" height="406" alt="A、B 在 55 交第三字，C 在 70 交「在」。" /></figure>
<p><strong>轮到 C 开口</strong>C 已经排过 15 毫秒的队，又花 35 毫秒读提示。到现在只交出了一个字。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="serve-arrive-4" title="4 / 4　C 的第二个字最慢"><img src="assets/serve-arrive-4.svg" width="480" height="406" alt="A、B 在 80 结束，C 的「桌」「上」分别到 100、110 才出现。" /></figure>
<p><strong>C 的第二个字最慢</strong>从 70 到 100 的空档横跨 A、B 的结束时刻。下面跟着六个物理块，找出 C 为什么没接着写。</p>
</div>
</div>
</form>

**预填**（prefill）把已知提示送进模型，留下每层的键和值，合称 KV 缓存，还会给出末端的预测分数。**解码**（decode）把刚生成的词元送回模型，读取历史、写入这一个位置的 KV，再预测下一词。此处不做投机解码。

因此 25 ms 时 A 已经说出「她」，却只缓存了六个提示位置。「她」要在 25–35 ms 这一轮才写进缓存，同时交出第二字「要」。最后的「茶」交付就结束，没必要再跑一轮把它存进去。**说出的字数不等于已经存好的位置数。**

[第 10 讲译稿 23:10–24:19：预填同时得到什么](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=prefill) · [笔记：四个输出要再跑几轮](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=reply)

## 2. 给缓存留 12 KiB，能存多少格？

先把模型缩小到[第 3 讲的点单例](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)：4 层、6 个查询头、2 个 KV 头，每头 16 个数，每个数占 2 字节。两种头数里，该把哪一个乘进去？

<form class="rag-reel" id="kv-size" tabindex="-1" aria-labelledby="kv-size-title">
<div class="rag-toolbar">
<strong id="kv-size-title">一格历史，为什么是 512 字节？</strong>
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
<figure class="diagram" id="kv-size-full" title="从一对向量数到六个块"><img src="assets/kv-size.svg" width="480" height="406" alt="每头每层的 K、V 共 64 字节，四层两头共 512 字节；四格一块，六块占 12 KiB。" /></figure>
<p><strong>从一对向量数到六个块</strong>下面每个大框代表一个物理块，每小格容纳一个位置跨所有层的 KV。不要把一格误认成一个数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-size-1" title="1 / 4　只取一层的一头"><img src="assets/kv-size-1.svg" width="480" height="406" alt="K 与 V 各有 16 个数，每个数占 2 字节，共 64 字节。" /></figure>
<p><strong>只取一层的一头</strong>先算两行各自的大小。第一个 2 是键和值两份，第二个 2 是每个数的字节数。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-size-2" title="2 / 4　把头和层补齐"><img src="assets/kv-size-2.svg" width="480" height="406" alt="四层各两份 64 字节，合计 512 字节。" /></figure>
<p><strong>把头和层补齐</strong>六个查询头读两套记录，实际要存的是两个 KV 头，不是六份。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-size-3" title="3 / 4　把四个位置装成一块"><img src="assets/kv-size-3.svg" width="480" height="406" alt="四个 512 字节的槽共 2048 字节，即 2 KiB。" /></figure>
<p><strong>把四个位置装成一块</strong>这里把所有层的对应位置合并记账。实际引擎可以分层、分头分配，别把一块的抽象当成特定内存布局。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-size-4" title="4 / 4　排满六块"><img src="assets/kv-size-4.svg" width="480" height="406" alt="P0 到 P5 一共 24 个物理槽，占 12288 字节。" /></figure>
<p><strong>排满六块</strong>12 KiB 刚好能切成六个这样的块。以后说「还有地方」，得问是某块里有空格，还是整个池子有空块。</p>
</div>
</div>
</form>

这里的 **12 KiB** 是已经扣除权重、工作区和其他开销后，专门用来放 KV 载荷的假想池，不是设备的全部显存。1 KiB 是 1,024 字节，12 KiB 为 12,288 字节，不是 12,000 字节。若只给 12,000 字节，最多装五个完整块。

<details><summary>换一个大模型，公式里哪些数真的会乘进去？</summary>

同宽 K、V，不计分片、重复副本、对齐或量化元数据时，单位置的字节数为

$$
k=2Lh_{\rm kv}ds.
$$

$L$ 是层数，$h_{\rm kv}$ 是 KV 头数，$d$ 是每头的数值个数，$s$ 是每数的字节。若 32 层、8 个 KV 头、每头 128 个数、每数 2 字节，单位置为 131,072 字节，即 128 KiB。4,096 格是 512 MiB，20 条不共享的等长请求就是 10 GiB。只按载荷，12 GiB 可以容纳 24 条这样的历史；这不保证它们下一步还能增长。十进制 GB 与二进制 GiB 也不能互换。

</details>

[第 10 讲资料 §3：单位置的份数](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=payload) · [注意力专题：存多少，读多少](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=group-store)

## 3. 有空隙就能塞进去吗？先看三条不共享的历史

先做一次独立的容量试算，不动三个人的时钟。长度分别为 6、9、3。若不知最终长度，最省事的办法是每条一开始就圈 16 个连续位置。可现在只写了 18 个位置，六块池连这些历史都装不下吗？

<form class="rag-reel" id="kv-pages" tabindex="-1" aria-labelledby="kv-pages-title">
<div class="rag-toolbar">
<strong id="kv-pages-title">18 格历史，是要 18、24，还是 48 个槽？</strong>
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
<figure class="diagram" id="kv-pages-full" title="先看实心格，再看边界"><img src="assets/kv-pages.svg" width="480" height="406" alt="按四格分块，6、9、3 分别占 2、3、1 块，共 24 槽，18 实、6 空。" /></figure>
<p><strong>先看实心格，再看边界</strong>同一行里，有颜色的是有效历史。若把每行固定预留到十六格，空着的部分还会有多长？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-pages-1" title="1 / 4　先圈三段最大长度"><img src="assets/kv-pages-1.svg" width="480" height="406" alt="三条各占 16 槽，共 48 槽，眼下空着 30。" /></figure>
<p><strong>先圈三段最大长度</strong>其中有些格以后会用，有些直到结束都填不上。预留期间都不能借给别人。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-pages-2" title="2 / 4　撤去整段预留"><img src="assets/kv-pages-2.svg" width="480" height="406" alt="现在仅看有效位置，共 6 加 9 加 3 等于 18。" /></figure>
<p><strong>撤去整段预留</strong>十八是实际内容，不是四格块池的分配量。只求和再除以四，会把不同请求的尾巴错误拼接。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-pages-3" title="3 / 4　逐行向上取整"><img src="assets/kv-pages-3.svg" width="480" height="406" alt="六格分成 4 加 2，九格分成 4 加 4 加 1，三格只需一块。" /></figure>
<p><strong>逐行向上取整</strong>空位只留在各自的末块里。两格、三格、一格，合计六格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-pages-4" title="4 / 4　压进六个物理块"><img src="assets/kv-pages-4.svg" width="480" height="406" alt="六块共 24 槽，恰占 12 KiB，仍有 6 槽属于各自的尾部。" /></figure>
<p><strong>压进六个物理块</strong>容量足够容纳现在的历史，却没有一整块空闲。下一次有谁跨过块边界，还得重新决定。</p>
</div>
</div>
</form>

以前圈下的 30 个空位要分开看：后来会写的属于**提前预留**，到结束也没写的才是最终未用部分。还有一种情况，分配之间散着几个洞，总量够却拼不成一大段，这是**外部碎片**。同规格块池里空块可互换，能避开大连续段的要求，不会消除别的分配器、其他规格池或工作区的碎片。

<details><summary>「每条最多浪费不到一块」的条件是什么？</summary>

设有 $n$ 条非空序列，各自只留当前状态，不共享，从左往右依次填满，每块 $b$ 格。长度为 $l_i$ 的那条分得 $\lceil l_i/b\rceil$ 块。只有它的最后一块可能没满，因此空槽字节满足

$$
0\le M_{\rm tail}=k\sum_i\big(b\lceil l_i/b\rceil-l_i\big)\le n(b-1)k<nbk.
$$

本例尾部空 6 格，即 3 KiB。这个界不数共享产生的有效副本、为了复用而额外留住的前缀、对齐、元数据和在途预留，尤其不是整个进程的浪费上界。

</details>

### 第九个位置跳到别处，读的时候会不会串行？

换一个更大的池做寻址练习。九个连续位置分成三块，逻辑块 0、1、2 分别落在物理块 P7、P2、P9。第六个位置究竟在 P7 后面的 P8，还是在 P2？

<form class="rag-reel" id="kv-address" tabindex="-1" aria-labelledby="kv-address-title">
<div class="rag-toolbar">
<strong id="kv-address-title">第六格究竟去哪里读？</strong>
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
<figure class="diagram" id="kv-address-full" title="顺序在表里，不在物理地址里"><img src="assets/kv-address.svg" width="480" height="406" alt="逻辑块 0、1、2 指到 P7、P2、P9，有效数 4、4、1，第六个位置是 P2 的第二格。" /></figure>
<p><strong>顺序在表里，不在物理地址里</strong>沿上面的序号读一遍，再按下方的物理号读一遍。哪个顺序才代表原来的九个字？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-address-1" title="1 / 4　先切逻辑块"><img src="assets/kv-address-1.svg" width="480" height="406" alt="第 1 至 4、5 至 8、9 三组，最后一组只有一格有效。" /></figure>
<p><strong>先切逻辑块</strong>上方编号从 1 数位置。切成四格一组以后，逻辑块号从 0 开始。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-address-2" title="2 / 4　第一组不从零号地址开始"><img src="assets/kv-address-2.svg" width="480" height="406" alt="逻辑块 0 指向 P7，里面是第 1 至 4 格。" /></figure>
<p><strong>第一组不从零号地址开始</strong>块表存的是映射。P7 右边是不是 P8，并不决定接下来该读什么。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-address-3" title="3 / 4　按表定位第六格"><img src="assets/kv-address-3.svg" width="480" height="406" alt="逻辑块 1 指向 P2，第二个槽是第 6 格。" /></figure>
<p><strong>按表定位第六格</strong>从第六个位置减一得到下标 5。除以 4，商 1 选表项，余数 1 选第二槽。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-address-4" title="4 / 4　最后一块要看有效数"><img src="assets/kv-address-4.svg" width="480" height="406" alt="逻辑块 2 指向 P9，只能读第一槽，后面三槽遮掉。" /></figure>
<p><strong>最后一块要看有效数</strong>可以分块取数，但同一个查询的注意力仍要在所有允许的位置上共同归一化。空槽不能参与。</p>
</div>
</div>
</form>

这是应用自己维护的块表。注意力内核必须懂这种映射；普通连续数组代码不会自动学会读散落的块，操作系统也不会替服务选出该暂停的请求。逻辑上顺序相连，不要求内核按这个顺序逐块串行执行。

[第 10 讲译稿 80:52–81:27：物理地址不必相邻](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=paging) · [资料 §4.2：块表](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=address) · [资料 §4.1：归一化不能各算各的](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=normalizer) · [注意力归一化专题](#/c/stanford-cs336-2026/lec/ext05?v=notes) · [第 6 讲：融合时少搬了什么](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=hbm-path)

## 4. 回到第 20 毫秒：B 凭什么借 A 的历史？

回到原来的六块池。0–20 ms，A 的六字提示填入 P0、P1。B 在 10 ms 到达，等到 20 ms 检查完前缀与权限，接入同一份提示状态。这里**另外保留了提示末端的预测分数**，所以两人可以在 20–25 ms 独立采样，不必重做提示。单有 KV 并不保证能直接取到首词分布。

<form class="rag-reel" id="kv-prefix" tabindex="-1" aria-labelledby="kv-prefix-title">
<div class="rag-toolbar">
<strong id="kv-prefix-title">都写着「热茶吗」，后面三格也能借吗？</strong>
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
<figure class="diagram" id="kv-prefix-full" title="从头连续匹配，而不是从末尾找相同字"><img src="assets/kv-prefix.svg" width="480" height="406" alt="B 与 A 六格完全相同；把第三格改成「买」，共同前缀只剩两格，不能越过分叉共享后缀。" /></figure>
<p><strong>从头连续匹配，而不是从末尾找相同字</strong>先把两条提示从左往右读。字一样，还需要模型、位置、计算约定和允许复用的范围都相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-prefix-1" title="1 / 4　A 刚完成预填"><img src="assets/kv-prefix-1.svg" width="480" height="406" alt="A 的「小满要热」在 P0，「茶吗」在 P1。" /></figure>
<p><strong>A 刚完成预填</strong>B 还没接入。两个块都只有 A 一个持有者，末块只填了两格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-prefix-2" title="2 / 4　B 逐格走到末尾"><img src="assets/kv-prefix-2.svg" width="480" height="406" alt="B 与 A 六格全相同，两条逻辑序列指向同两块。" /></figure>
<p><strong>B 逐格走到末尾</strong>这里允许复用未满的块，并在写之前处理分叉。两份引用不意味着已经复制了两次内容。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-prefix-3" title="3 / 4　换字，只做反例"><img src="assets/kv-prefix-3.svg" width="480" height="406" alt="另一条提示为「小满买热茶吗」，到第三格即分叉。" /></figure>
<p><strong>换字，只做反例</strong>新的「热茶吗」虽然逐字相同，前面的动作却不同。公共历史只有两格，若只复用完整四格块，连一块也不能直接借。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-prefix-4" title="4 / 4　字没换，模型换了"><img src="assets/kv-prefix-4.svg" width="480" height="406" alt="重新用六个相同的字，但换适配器后不直接复用旧块。" /></figure>
<p><strong>字没换，模型换了</strong>相同字符串没有证明状态相同。回到主线，A、B 用的是同一个模型与配置，不是这两个反例。</p>
</div>
</div>
</form>

相同后缀甚至相同的词元编号都不够。比如两句里的「北京」若前文不同，后续层的 KV 通常不同。还须核对权重版本、适配器、位置偏移、注意力约定和隔离权限，不能只凭缓存名或碰巧相同的散列值复用。

**省下副本、省下预填、省下显存读取，是三笔不同的账。** A、B 以后各自的新查询仍要读共同前缀。一次命中不能推出显存读取减半，复用能否落到具体内核还要看执行路径。留住冷门前缀也会挤掉活跃请求需要的块。

[第 19 讲译稿 18:02–19:00：到分叉处停下](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=prefix) · [第 19 讲资料：Preble 如何在命中和负载间选择](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=preble-cost) · [第 10 讲资料 §4.4：同后缀的反例](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=match)

## 5. 第 25 毫秒：尾块有两个空格，为什么还要整整一块？

现在 A 已说出「她」，B 已说出「不」。它们下一次要写的，都是**各自逻辑上的第七格**，不是一个写第七格，另一个写第八格。两张块表却都把第七格指到了 P1 的第三槽。让 A 先写进去，B 的视图就可能被污染。

<form class="rag-reel" id="kv-copy-on-write" tabindex="-1" aria-labelledby="kv-copy-on-write-title">
<div class="rag-toolbar">
<strong id="kv-copy-on-write-title">两张表指着同一格，先让谁搬家？</strong>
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
<figure class="diagram" id="kv-copy-on-write-full" title="完整块仍共享，尾块各写各的"><img src="assets/kv-copy-on-write.svg" width="480" height="406" alt="P0 保留两个引用，P1 归 B，P2 归 A；4 加 3 加 3 共填 10 格，物理空格 2。" /></figure>
<p><strong>完整块仍共享，尾块各写各的</strong>先看表中哪一项发生变化，再数下面真正写满的格。为什么十二减八不是空槽数？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-copy-on-write-1" title="1 / 4　还没动笔"><img src="assets/kv-copy-on-write-1.svg" width="480" height="406" alt="A、B 的块表均为 P0、P1，引用各为 2。" /></figure>
<p><strong>还没动笔</strong>两条提示共享六格。末块的两个空槽看似很够，却不能同时把不同内容写到第三槽。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-copy-on-write-2" title="2 / 4　先取 P2，复制旧尾"><img src="assets/kv-copy-on-write-2.svg" width="480" height="406" alt="P2 复制 P1 的「茶吗」，尚未发布新映射，P1 仍有两份逻辑引用。" /></figure>
<p><strong>先取 P2，复制旧尾</strong>P2 已被预留，别人不能拿走。复制没结束，不能让 A 按新地址读取还没准备好的数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-copy-on-write-3" title="3 / 4　复制完成，再换表"><img src="assets/kv-copy-on-write-3.svg" width="480" height="406" alt="A 改指 P0、P2，B 仍指 P0、P1。P1、P2 各一份引用。" /></figure>
<p><strong>复制完成，再换表</strong>P0 不动。此时两人各自拥有一块可写的尾部，B 不必再复制一次。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-copy-on-write-4" title="4 / 4　填各自的第七格"><img src="assets/kv-copy-on-write-4.svg" width="480" height="406" alt="A 把「她」写到 P2，B 把「不」写到 P1，两个尾块各余一格。" /></figure>
<p><strong>填各自的第七格</strong>35 毫秒的输出是两个「要」，但这一轮写入的是前一轮的「她」和「不」。两份「茶吗」都确实占空间。</p>
</div>
</div>
</form>

这叫**写时复制**（copy-on-write，COW）。可以复制有效历史，也可以按实现复制整块，但写入前必须取得独占权。若两个分支恰好采到同一个字，仍不能擅自共写；要继续共享，应另行证明新状态相同，并安排唯一、正确的写入。

| 到 35 ms，怎样数 A、B | 数量 | 为什么 |
| --- | ---: | --- |
| 完全不共享时分配 | 4 块，16 槽 | 两个七格历史各要两块 |
| 共享加 COW 后分配 | 3 块，12 槽 | 完整首块仍只有一份 |
| 不重复的状态 | 8 个 | 原提示六个，加「她」「不」 |
| 物理已填 | 10 槽 | 首块四格，两个尾块各三格 |
| 真正空着 | 2 槽 | 被复制的两个旧状态也是有效内容 |

平行采样共享同一提示，多个独立请求则要先确认前缀身份；束搜索还会在每轮淘汰或分出候选，共同祖先随之改变。引用计数跟着每张块表增减。束内保留的前几名不是穷举所有完整句子得到的全局前几名，省存储并未改变搜索本身的限制。

[第 10 讲译稿 82:42–83:46：两个样本在尾块分叉](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=fork) · [资料 §4.4：复制的先后关系](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=cow)与[束搜索的祖先](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=tree)

## 6. 第 35 毫秒：让 C 插进来，代价由谁付？

设一轮最多处理 **6 个新查询位置**，不把已缓存历史重复计入这个上限。35 ms 时，A、B 各要处理一个刚交出的「要」。C 的九字提示一次进不来，只让它先读「阿青点的」四字，正好用完本轮余量。各请求仍只能看自己的历史。

<form class="rag-reel" id="kv-pressure" tabindex="-1" aria-labelledby="kv-pressure-title">
<div class="rag-toolbar">
<strong id="kv-pressure-title">还能找到三格，为什么连一块也借不出？</strong>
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
<figure class="diagram" id="kv-pressure-full" title="第 70 毫秒的六块池"><img src="assets/kv-pressure.svg" width="480" height="406" alt="P0、P1、P2、P3、P4 全满，P5 只有「里」；三格空位属于 C，空闲块为零。" /></figure>
<p><strong>第 70 毫秒的六块池</strong>每行是一个物理块，最右列是持有者。先预测：下一格谁能就地写，谁需要新块？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-pressure-1" title="1 / 4　35 毫秒，C 还在等"><img src="assets/kv-pressure-1.svg" width="480" height="406" alt="A、B 共享 P0，分别独占 P2 和 P1，P3 到 P5 空闲。" /></figure>
<p><strong>35 毫秒，C 还在等</strong>两个末块各有一格可写。C 要开始预填，还能向池子申请三个整块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-pressure-2" title="2 / 4　55 毫秒，六个查询已完成"><img src="assets/kv-pressure-2.svg" width="480" height="406" alt="A、B 的尾部都满了；C 的前四个字填满 P3，剩两块空闲。" /></figure>
<p><strong>55 毫秒，六个查询已完成</strong>A、B 刚说出「热」。要把这两个字写入各自的下一格，必须一人再拿一块。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-pressure-3" title="3 / 4　先给 C 读余下五字"><img src="assets/kv-pressure-3.svg" width="480" height="406" alt="C 用 P4 放「冰水在哪」，再用 P5 放「里」，两块都被占用。" /></figure>
<p><strong>先给 C 读余下五字</strong>这一轮只处理 C。它读完九字，70 毫秒说出「在」。P5 还有三格没填，但已在 C 的表里。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-pressure-4" title="4 / 4　分别试写下一格"><img src="assets/kv-pressure-4.svg" width="480" height="406" alt="A、B 各缺一个新块；C 的「在」可写 P5 第二槽。" /></figure>
<p><strong>分别试写下一格</strong>三个空格不能拆给两条别的序列。池里填了二十一格，却没有空闲块；这才是开头的困局。</p>
</div>
</div>
</form>

**连续批处理**允许每轮重选参与者，不要求整批都结束才换人。**分块预填**把长提示分成多轮，缩短一次独占的机会，但每块仍要接着正确位置读此前历史，不能删掉跨块注意力。切得越碎，调度与执行开销也可能越大。

同样十个请求，十次单词元解码只有十个新查询，十份 4,096 格的预填有 40,960 个。即便新查询数一样，读短历史和长历史的代价也不同。除了请求数和新查询，还要看每条的历史长度、要新分配或复制的块、工作区与本轮耗时上限。

[第 10 讲译稿 77:29–78:34：按轮换人](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=continuous) · [78:34–79:34：拼接计算不等于混读历史](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=selective) · [第 19 讲译稿 16:20–18:02：有空位也可能进不来](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=batch)

### 在 55 毫秒改个决定呢？

C 还差五个提示位置。若让 A、B 各推进一个，合起来是七个新查询，已经超过六个；**就算放宽到七，也还缺物理块**。这两条约束互相替代不了。

<form class="rag-reel" id="serve-pick" tabindex="-1" aria-labelledby="serve-pick-title">
<div class="rag-toolbar">
<strong id="serve-pick-title">剩两块，给 C 还是给 A、B？</strong>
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
<figure class="diagram" id="serve-pick-full" title="同一个选择点，两种排法"><img src="assets/serve-pick.svg" width="480" height="406" alt="55 毫秒只剩 P4、P5。C 做完预填要两块，A、B 各继续也合计要两块。" /></figure>
<p><strong>同一个选择点，两种排法</strong>把两条方案当成从同一时刻分出的岔路，不能把上面的交付时间抄给下面的方案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="serve-pick-1" title="1 / 4　先数查询"><img src="assets/serve-pick-1.svg" width="480" height="406" alt="C 要 5 个新位置，A、B 各要 1 个，合计 7 超过预算 6。" /></figure>
<p><strong>先数查询</strong>光看人数不过三人，数查询才看见第一个缺口。就算提高查询上限，还要过下一关。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="serve-pick-2" title="2 / 4　再数块"><img src="assets/serve-pick-2.svg" width="480" height="406" alt="C 要 2 块，A、B 也合计要 2 块，眼前只有 2 块。" /></figure>
<p><strong>再数块</strong>A、B 的旧尾都已满。C 已有的 P3 也满了。四次领块不可能只花两块。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="serve-pick-3" title="3 / 4　主线：先完成 C 的预填"><img src="assets/serve-pick-3.svg" width="480" height="406" alt="P4、P5 先交给 C，A 与 B 的下一格无块可用。" /></figure>
<p><strong>主线：先完成 C 的预填</strong>C 能较早拿到第一字，A、B 的后续输出却被拉开。主线下一轮选择暂停 C。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="serve-pick-4" title="4 / 4　另一路：先让 A、B 完成"><img src="assets/serve-pick-4.svg" width="480" height="406" alt="让 A 和 B 各取一块，C 暂留 P3，等两人退场再继续预填。" /></figure>
<p><strong>另一路：先让 A、B 完成</strong>这两人本轮交付末词就能释放。C 要多等一轮才能继续预填，但可以躲开一次重算。线上通常并不知道谁恰好要结束。</p>
</div>
</div>
</form>

优先新请求，可能改善首词却拉长活跃请求的停顿；优先解码，可能把等待堆到门口。保守预留增长空间会降低当下可接并发。还可以允许抢占或在明确条件下拒绝。不能把未来输出长度当成已知，也不能把明天要用的块算成免费。

## 7. 第 70 毫秒：暂停 C，怎么保证没有丢掉它说过的话？

主线选先服务较早到达的 A、B。C 虽然能继续写，却要让出地方。**暂停不等于完成。** 保存 C 的提示、已经交付的「在」、位置和继续采样所需的请求状态；等用完旧块，再撤下 C 的块表。这里选择不保存那份 KV，稍后重算。

<form class="rag-reel" id="kv-evict" tabindex="-1" aria-labelledby="kv-evict-title">
<div class="rag-toolbar">
<strong id="kv-evict-title">撤哪张表，究竟能腾几块？</strong>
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
<figure class="diagram" id="kv-evict-full" title="三块交还，两块再借出"><img src="assets/kv-evict.svg" width="480" height="406" alt="C 暂停后交回 P3、P4、P5；A 借 P3，B 借 P4 完成，P0 的两个引用依次消失。" /></figure>
<p><strong>三块交还，两块再借出</strong>先看 P3、P4 先后给过谁，再看 P0 为什么要减两次引用。下面另存的「在」不能随旧块一起丢掉。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-evict-1" title="1 / 4　C 的首字已经交付"><img src="assets/kv-evict-1.svg" width="480" height="406" alt="C 仍占 P3、P4、P5，P0 被 A、B 同时持有。" /></figure>
<p><strong>C 的首字已经交付</strong>C 的九个提示状态都在。已说出的「在」还等着作为下一次输入，并没有写进 P5。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-evict-2" title="2 / 4　暂停整条 C"><img src="assets/kv-evict-2.svg" width="480" height="406" alt="从块表移走 C 的三项，P3、P4、P5 可重新分配。" /></figure>
<p><strong>暂停整条 C</strong>主线假设上一轮的设备访问已结束。提示和「在」另有记录，撤的是 KV，不是用户收到的内容。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-evict-3" title="3 / 4　A、B 拿走两块"><img src="assets/kv-evict-3.svg" width="480" height="406" alt="A 用 P3，B 用 P4，各写一个「热」，P5 空闲。" /></figure>
<p><strong>A、B 拿走两块</strong>两人同时生成末词「茶」。图停在退出前。到 80 毫秒，若先处理 A 的退出，P0 仍有 B 这一个持有者。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-evict-4" title="4 / 4　两人都退出"><img src="assets/kv-evict-4.svg" width="480" height="406" alt="A、B 的私有块分别归还，P0 的两份引用都已解除，六块全部空闲。" /></figure>
<p><strong>两人都退出</strong>B 也结束后，首块才可归还。本例不留热前缀，所有在途访问都已完成。现在轮到 C 恢复。</p>
</div>
</div>
</form>

固定论文 §4.5 采用先到先服务（FCFS），优先保住早到请求，较晚者先被抢占；一次请求内共享历史的多条序列成组处理。稠密解码下，下一次通常要读整条历史，所以论文对单序列整进整出。共享块撤下一份引用不一定释放物理块。**这里三人是独立请求，六查询上限和分轮安排是教学设定，不是论文调度器的逐步重放。**

较短任务优先可能改善平均完成时间，但长度难预测，长请求可能饥饿。即使每次驱逐都安全，反复挑同一个人也会放大重算和尾延迟。暂停时间必须留在该请求的统计里。

[第 10 讲资料 §4.5：为何整条驱逐](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=evict) · [引用数怎么减](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=refs)

### 恢复时，重算的是历史，不是重抽一次回答

80 ms 时，C 需要接上的已知内容有 **10 格**：九字提示和已经交付的「在」。按本例一轮最多六个查询，拆成五格加五格。不能只恢复九格，再给用户发送另一个抽样出来的首字。

<form class="rag-reel" id="kv-resume" tabindex="-1" aria-labelledby="kv-resume-title">
<div class="rag-toolbar">
<strong id="kv-resume-title">为什么 C 的第二字要等 30 毫秒？</strong>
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
<figure class="diagram" id="kv-resume-full" title="已知十格分两轮重建"><img src="assets/kv-resume.svg" width="480" height="406" alt="70–80 毫秒 C 暂停，80–90 重建前五格，90–100 接后五格，100 输出「桌」，110 输出「上」。" /></figure>
<p><strong>已知十格分两轮重建</strong>从用户视角只有三次交付。把十个已知字送回模型，不会把其中的「在」再交付一次。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-resume-1" title="1 / 4　没有驻留块，仍有记录"><img src="assets/kv-resume-1.svg" width="480" height="406" alt="C 保留九字提示和「在」；70 至 80 毫秒不在设备上执行。" /></figure>
<p><strong>没有驻留块，仍有记录</strong>用户已经看见「在」。服务端不能因为清了 KV 就把输出计数归零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-resume-2" title="2 / 4　重建前五格"><img src="assets/kv-resume-2.svg" width="480" height="406" alt="80 至 90 毫秒，P0 填四格，P1 写「冰」。" /></figure>
<p><strong>重建前五格</strong>这次可以用新物理地址，逻辑位置不变。第一段没有任何新交付。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-resume-3" title="3 / 4　把「在」也算进去"><img src="assets/kv-resume-3.svg" width="480" height="406" alt="90 至 100 毫秒，P1 补满，P2 写入「里」「在」，预测并交付「桌」。" /></figure>
<p><strong>把「在」也算进去</strong>前九个位置恢复了，第十个位置第一次真正算出 KV。只抽接下来的词，不再抽「在」。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-resume-4" title="4 / 4　用「桌」接出末字"><img src="assets/kv-resume-4.svg" width="480" height="406" alt="100 至 110 毫秒写第十一格「桌」，交付「上」，随即释放。" /></figure>
<p><strong>用「桌」接出末字</strong>「在」到「桌」隔了 10 毫秒暂停和 20 毫秒重建；「桌」到「上」只隔一轮 10 毫秒。图停在最后释放之前。</p>
</div>
</div>
</form>

另一条路线是**换出再换入**：把 C 的 KV 暂存到 CPU 内存，稍后搬回，接着处理待输入的「在」。若按整块搬，三块单程 6 KiB，往返 12 KiB；若只打包九个有效位置，单程有效载荷是 4,608 字节。传输时间要看 CPU 与 GPU 之间的有效带宽、启动次数、碎片和重叠，不是拿显存内部带宽相除。

重算则消耗计算和工作区。已知历史能像预填一样成批处理，不必照原速度重新解码每一个字。哪种划算取决于历史长度、共享、可用算力、传输路径与服务目标。[第 10 讲资料 §4.5：两种恢复](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=rebuild) · [第 19 讲笔记：搬运能不能赶上截止时间](#/c/stanford-cs336-2026/lec/lec19?v=notes&section=restore)

## 8. 哪些格子看似空闲，其实还不能交给别人？

### 取消已经返回，读取却没结束

换一个故障情境：C 取消时，设备上还有一项读取 P5 的工作。最后一张表解除引用，主机看见计数为零。能马上把 P5 发给 A 吗？

<form class="rag-reel" id="kv-release" tabindex="-1" aria-labelledby="kv-release-title">
<div class="rag-toolbar">
<strong id="kv-release-title">引用归零与最后一次访问，哪一个更晚？</strong>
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
<figure class="diagram" id="kv-release-full" title="逻辑无人持有，物理仍在使用"><img src="assets/kv-release.svg" width="480" height="406" alt="P5 的引用先降至零，在途读随后结束。只有两个条件都满足才把旧块交给 A。" /></figure>
<p><strong>逻辑无人持有，物理仍在使用</strong>上方蓝线是设备正在读的区间，下方是主机的持有关系。看两条线各自在哪里结束。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-release-1" title="1 / 4　读取已经提交"><img src="assets/kv-release-1.svg" width="480" height="406" alt="C 的块表仍持有 P5，设备正在读取原内容。" /></figure>
<p><strong>读取已经提交</strong>地址已经交给读操作。撤销一条请求不会让正在执行的读取自动消失。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-release-2" title="2 / 4　先撤掉逻辑引用"><img src="assets/kv-release-2.svg" width="480" height="406" alt="主机引用为零，读取尚未结束，P5 进入待回收状态。" /></figure>
<p><strong>先撤掉逻辑引用</strong>若现在写入 A 的数据，旧读操作就有可能读到新内容。不能只看计数器。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-release-3" title="3 / 4　最后一次读完成"><img src="assets/kv-release-3.svg" width="480" height="406" alt="设备读到达完成点，旧内容不再被访问，P5 可以归还。" /></figure>
<p><strong>最后一次读完成</strong>正确的条件是旧持有者和在途访问都结束。用相应的完成依赖守住这一块，不必让所有设备一起停。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-release-4" title="4 / 4　再给 A 写入"><img src="assets/kv-release-4.svg" width="480" height="406" alt="A 获得 P5 的新引用，覆盖发生在旧读取结束之后。" /></figure>
<p><strong>再给 A 写入</strong>同一个物理地址现在服务新请求。把复用边界提前到取消时刻，就会产生覆盖竞态。</p>
</div>
</div>
</form>

如果还有缓存索引、共享分支或复制任务持有这块，也要等到它们不再需要。此处是独立的生命周期反例，**主线 C 没有被取消**。[异步执行与存储生命周期](#/c/stanford-cs336-2026/lec/ext06?v=notes) · [第 6 讲的缓冲区抢跑](#/c/stanford-cs336-2026/lec/lec06?v=notes&section=tile-lifetime)

### 写过，不代表已经获准成为历史

再从 C 已经说出「在」的地方岔开，单独试一次投机验证，不改前面的时间。假设草稿建议「桌、下」，目标模型接受「桌」、拒绝「下」，这次改给「上」。验证时如果已暂写两个候选的 KV，该把可读边界移到哪里？

<form class="rag-reel" id="kv-commit" tabindex="-1" aria-labelledby="kv-commit-title">
<div class="rag-toolbar">
<strong id="kv-commit-title">撤销「下」，能把槽名改成「上」就算了吗？</strong>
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
<figure class="diagram" id="kv-commit-full" title="交付边界和缓存边界不重合"><img src="assets/kv-commit.svg" width="480" height="406" alt="原有十格，暂写桌、下；只接纳桌的 KV，拒绝下，随后交付的上还没有自己的 KV。" /></figure>
<p><strong>交付边界和缓存边界不重合</strong>只画末块 P2，第九格「里」是提示末字。图中浅色斜线是暂存，不允许其他请求把它当作已确认前缀。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-commit-1" title="1 / 4　验证前只认到「在」"><img src="assets/kv-commit-1.svg" width="480" height="406" alt="P2 已有「里」「在」，已确认 KV 长度 10。" /></figure>
<p><strong>验证前只认到「在」</strong>假设先处理完已交付的「在」。下一格还没提交。「桌、下」目前只是草稿。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-commit-2" title="2 / 4　两个位置暂写"><img src="assets/kv-commit-2.svg" width="480" height="406" alt="目标验证时 P2 末两格有「桌」「下」的暂存 KV，正式边界仍为 10。" /></figure>
<p><strong>两个位置暂写</strong>验证过程可以按因果顺序在这条候选分支内使用它们，但不能提前向别的请求发布四格有效。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-commit-3" title="3 / 4　只推进一个位置"><img src="assets/kv-commit-3.svg" width="480" height="406" alt="「桌」被接纳，正式边界到 11；「下」被拒，最后一格无效。" /></figure>
<p><strong>只推进一个位置</strong>推进已接受的连续部分，撤销其余尾部的可见性。物理上残留的旧值不能再被普通解码读到。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-commit-4" title="4 / 4　交付修正词"><img src="assets/kv-commit-4.svg" width="480" height="406" alt="用户看见「在桌上」，KV 仍只到「桌」，不存在「上」的已算状态。" /></figure>
<p><strong>交付修正词</strong>若还要继续，必须真正把「上」送进去处理。不能沿用「下」的 KV，也不必为已终止的请求多算一轮。</p>
</div>
</div>
</form>

这只规定哪些状态对外有效，不要求物理擦除或特定引擎一定这样组织临时区。若拒绝的后缀独占整块，还须等在途工作结束才可回收；若只占尾块的一格，缩短有效长度并守住后续覆盖的依赖即可。采样分布为什么能保持，见[第 10 讲译稿 71:43–72:26](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=check)和[笔记中的验证例](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=verify)。

## 9. 把时间和显存放回同一张表

现在只回放最初三人，取消与投机两个岔路不计入。各轮时长是给定的假想条件，不按字数线性外推。块数是**该轮分配完成、退出释放之前**的占用；70 ms 先撤下 C，80 ms 先释放 A、B 再给 C 分配。

| 时间，ms | 这一轮真正输入的内容 | 新查询数 | 在用块 | 轮末交付 |
| --- | --- | ---: | ---: | --- |
| 0–20 | A 的六字提示；B 在 10 到达 | 6 | 2 | 暂无，留住末端分数 |
| 20–25 | B 接入；两份独立采样；C 已到 | 0 | 2 | A 她，B 不 |
| 25–35 | A 她、B 不；先做尾块复制 | 2 | 3 | A 要，B 要 |
| 35–55 | A 要、B 要，C 阿青点的 | 6 | 4 | A 热，B 热 |
| 55–70 | C 冰水在哪里 | 5 | 6 | C 在 |
| 70–80 | 暂停 C；A 热、B 热 | 2 | 5 | A 茶，B 茶，均结束 |
| 80–90 | C 阿青点的冰 | 5 | 2 | 暂无 |
| 90–100 | C 水在哪里在 | 5 | 3 | C 桌 |
| 100–110 | C 桌 | 1 | 3 | C 上，结束后归零 |

表中「水在哪里在」的最后一个「在」是已经交付的首字，不是把问题抄错了。总共处理 32 个新查询位置，其中九个提示位置是恢复时再算的。去掉它们只剩 23 个；这不代表可以把用时也按同一比例缩短。

<form class="rag-reel" id="serve-gaps" tabindex="-1" aria-labelledby="serve-gaps-title">
<div class="rag-toolbar">
<strong id="serve-gaps-title">C 等了 15、50、30 还是 90 毫秒？</strong>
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
<figure class="diagram" id="serve-gaps-full" title="用四把尺量同一条请求"><img src="assets/serve-gaps.svg" width="480" height="406" alt="C 到达 20，开工 35，首词 70，后两词 100 和 110；排队 15，首词 50，后续间隔 30 和 10，总停留 90。" /></figure>
<p><strong>用四把尺量同一条请求</strong>四个数字都可能对。先说清楚起点、终点和测量对象，再给这段等待起名字。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="serve-gaps-1" title="1 / 4　只量首次排队"><img src="assets/serve-gaps-1.svg" width="480" height="406" alt="20 到 35 之间是 15 毫秒。" /></figure>
<p><strong>只量首次排队</strong>C 到了却还没参与任何一轮。第一次进批就停表，不要把后面的暂停算成首次排队。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="serve-gaps-2" title="2 / 4　把尺延到第一个字"><img src="assets/serve-gaps-2.svg" width="480" height="406" alt="从 20 到 70 是 50 毫秒，包含 15 毫秒排队和 35 毫秒预填。" /></figure>
<p><strong>把尺延到第一个字</strong>这才是首词延迟。A、B 首字都在 25 交付，但它们到达时刻不同，首词延迟也不同。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="serve-gaps-3" title="3 / 4　从一个字量到下一个"><img src="assets/serve-gaps-3.svg" width="480" height="406" alt="70 到 100 为 30，100 到 110 为 10，两个间隔平均 20 毫秒。" /></figure>
<p><strong>从一个字量到下一个</strong>用户确实经历了 30 毫秒的一次停顿。平均每个后续词 20 毫秒，不能把这次停顿抹掉。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="serve-gaps-4" title="4 / 4　从到达到最后一个字"><img src="assets/serve-gaps-4.svg" width="480" height="406" alt="110 减 20 等于 90，也等于 50 加 30 加 10。" /></figure>
<p><strong>从到达到最后一个字</strong>暂停和重算都在这九十毫秒内。不会因为 C 曾不在显存里，就停止计算它的等待。</p>
</div>
</div>
</form>

| 请求 | 首次排队 | 首词延迟 TTFT | 相邻交付间隔 ITL | 平均后续间隔 TPOT | 总停留 |
| --- | ---: | ---: | --- | ---: | ---: |
| A | 0 | 25 | 10、20、25 | 18.33 | 80 |
| B | 10 | 15 | 10、20、25 | 18.33 | 70 |
| C | 15 | 50 | 30、10 | 20 | 90 |

以上单位均为毫秒。若只输出一个词，没有相邻间隔，TPOT **未定义**，不是零。若首词和末词用客户端时钟，缓冲、传输和断连也会改变边界，不该与表里的服务端时间直接相减。

<details><summary>用公式复算，再和论文的 normalized latency 比一次</summary>

到达时刻为 $a$，初次执行为 $u$，依次交付 $m$ 个词的时刻为 $t_1,\ldots,t_m$。本例完成时刻就是 $t_m$：

$$
\begin{aligned}
W_0&=u-a, & \mathrm{TTFT}&=t_1-a,\\
\mathrm{ITL}_i&=t_i-t_{i-1}\quad (i\ge 2), & T&=t_m-a,\\
\mathrm{TPOT}&=\frac{t_m-t_1}{m-1}\quad(m>1).
\end{aligned}
$$

A、B 后续三段共 55 ms，平均 $55/3$。C 的 30 ms 包含暂停 10 和重建 20，没有再加第二次首次排队。论文 §6.1 先算每个请求的端到端时间除以输出长度，再对请求取均值。这里是 $(80/4+70/4+90/3)/3=22.5$ ms/词；把总停留除以总词数则为 $240/11\approx21.82$ ms/词。两者都不是去掉首词后的 TPOT，更不是尾延迟。

</details>

[第 10 讲译稿 44:58–45:47：首词另计](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=ttft) · [笔记：同一条回答上的不同等待](#/c/stanford-cs336-2026/lec/lec10?v=notes&section=ticket-clock) · [资料 §6.1：归一化顺序](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=metric)

## 10. 即使每个人都只算 40 毫秒，第三个人也能等到 100 毫秒

保留到达时刻，**换成单服务台、不可抢占、先到先服务的对照**。不共享、不凑批，每人独占 40 ms。这个对照不是对上面九轮服务的另一种画法。

<form class="rag-reel" id="queue-timeline" tabindex="-1" aria-labelledby="queue-timeline-title">
<div class="rag-toolbar">
<strong id="queue-timeline-title">相同的 40 毫秒，为什么排出了三种体验？</strong>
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
<figure class="diagram" id="queue-timeline-full" title="单服务台的等待与执行"><img src="assets/queue-timeline.svg" width="480" height="406" alt="A 在 0 至 40 执行；B 在 10 到达，40 至 80 执行；C 在 20 到达，80 至 120 执行。" /></figure>
<p><strong>单服务台的等待与执行</strong>虚线从到达开始，实心框才是服务。把同一行的两段相加，得到这个人看到的总停留。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="queue-timeline-1" title="1 / 4　第一份工作"><img src="assets/queue-timeline-1.svg" width="480" height="406" alt="A 立刻开工，在 40 毫秒完成。" /></figure>
<p><strong>第一份工作</strong>服务台只有一个。它忙着的时候，后来的人不能接进来一同处理。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="queue-timeline-2" title="2 / 4　B 到了但还不能做"><img src="assets/queue-timeline-2.svg" width="480" height="406" alt="B 从 10 等到 40，再执行到 80，总共 70 毫秒。" /></figure>
<p><strong>B 到了但还不能做</strong>服务仍然只占四十毫秒。多出来的三十毫秒全是排队。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="queue-timeline-3" title="3 / 4　C 排在两人后面"><img src="assets/queue-timeline-3.svg" width="480" height="406" alt="C 从 20 等到 80，再执行到 120，总共 100 毫秒。" /></figure>
<p><strong>C 排在两人后面</strong>C 虽然只比 B 晚到十毫秒，却要等完 B 的整段服务。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="queue-timeline-4" title="4 / 4　把三人的时间叠起来"><img src="assets/queue-timeline-4.svg" width="480" height="406" alt="等待合计 90 毫秒，服务合计 120 毫秒，总停留合计 210 毫秒。" /></figure>
<p><strong>把三人的时间叠起来</strong>在 0 到 120 这个窗口，平均有 1.75 人在系统里。计入正在服务的人，不能把它读成平均排队人数。</p>
</div>
</div>
</form>

| 请求 | 到达 | 开始 | 完成 | 排队 | 总停留，ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| A | 0 | 0 | 40 | 0 | 40 |
| B | 10 | 40 | 80 | 30 | 70 |
| C | 20 | 80 | 120 | 60 | 100 |

<details><summary>不用量每个人，能从队伍的面积反查平均停留吗？</summary>

在系统中的人数依次为 1、2、3、2、1，对应的持续时间是 10、10、20、40、40 ms。面积 $10+20+60+80+40=210$ 人·毫秒，正好等于 $40+70+100$。以完整窗口 120 ms 为分母，平均在系统内 $210/120=1.75$ 人；只在等待队列里的平均人数是 $90/120=0.75$。若观察窗口切断了请求，面积只计与窗口重叠的部分。

长期稳定、统计边界一致且边缘效应可忽略时，Little 关系为 $\bar N=\lambda\bar T$。$\lambda$ 是同一边界的长期通过率，$\bar T$ 是平均停留。稳定通过率 8 请求/秒、平均停留 0.5 秒，平均就在系统内 4 人。只数等待者就应配等待时间。它不给 p99；不知道输出长度分布时也不能从词元吞吐直接推出请求率。

持续积压的队伍不能硬当稳态。连续批处理的服务能力还随历史长度、并发和混合阶段变化，不能直接套这个固定服务时间的模型。

</details>

## 11. 平均首词都是 200 毫秒，选哪家？

一家每次都是 200 ms；另一家绝大多数时候只要 100 ms。若你要求 99% 的请求不超过 300 ms，后者一定更好吗？

<form class="rag-reel" id="serve-p99" tabindex="-1" aria-labelledby="serve-p99-title">
<div class="rag-toolbar">
<strong id="serve-p99-title">第 95 个和第 99 个，差在哪里？</strong>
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
<figure class="diagram" id="serve-p99-full" title="一百个样本，最后五个很慢"><img src="assets/serve-p99.svg" width="480" height="406" alt="95 个 100 毫秒、5 个 2100 毫秒，均值 200，按最近秩 p95 为 100、p99 为 2100。" /></figure>
<p><strong>一百个样本，最后五个很慢</strong>从左往右、从上往下按首词时间排序，每格一人。用手挡住最后一行，能看出长尾吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="serve-p99-1" title="1 / 4　先看一致的服务"><img src="assets/serve-p99-1.svg" width="480" height="406" alt="一百人各等 200 毫秒，平均、p95 和 p99 都是 200。" /></figure>
<p><strong>先看一致的服务</strong>先立一条基线。若目标是首词不超过 300 毫秒，这一百人都过线。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="serve-p99-2" title="2 / 4　换成九十五位快用户"><img src="assets/serve-p99-2.svg" width="480" height="406" alt="前 95 位各等 100 毫秒，最后五位暂不填。" /></figure>
<p><strong>换成九十五位快用户</strong>还不能报平均，也不能凭这九十五位都很快就说 p99 过关。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="serve-p99-3" title="3 / 4　补上慢的五位"><img src="assets/serve-p99-3.svg" width="480" height="406" alt="五人各等 2100 毫秒，最后五格补满，总和 20000 毫秒。" /></figure>
<p><strong>补上慢的五位</strong>平均仍是 200。按从 1 起算的最近秩，第 95 个仍在快组，落在 100 毫秒。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="serve-p99-4" title="4 / 4　把指针移到第 99 位"><img src="assets/serve-p99-4.svg" width="480" height="406" alt="第 99 个样本落在慢组，p99 为 2100 毫秒。" /></figure>
<p><strong>把指针移到第 99 位</strong>在 300 毫秒这条门槛下只有 95 人达标。若拒收后五人，幸存者的 p99 好看了，服务人数却少了。</p>
</div>
</div>
</form>

分位数要写清算法和样本数。最近秩取排序后第 $\lceil pn\rceil$ 个，插值法在边界可能不同。100 个样本的 p99 只靠尾部几个观测，不是精确稳定的承诺。也要说清是对所有间隔取分位，还是先得到每请求的平均或最大间隔再取分位；长回答在前一种口径里权重更大。

比较吞吐前先约定**服务目标**（SLO），例如同时约束首词和后续间隔的分位数，再在同一负载下看长期能接住多少请求、成功交付多少词。提交、准入、成功完成要分开，拒绝、取消、超时、自然结束和达到长度上限不能揉成同一种成功。[第 19 讲资料：先订时延门槛，再选能承受的请求率](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=cpd-load)

## 12. 把四格块换成八格块，问题会自己消失吗？

换回长度 6、9、3 的独立容量试算。只改分块粒度，保持每格的 512 字节不变。大块要查的表项少了，为什么反而可能塞不进 12 KiB？

<form class="rag-reel" id="kv-grain" tabindex="-1" aria-labelledby="kv-grain-title">
<div class="rag-toolbar">
<strong id="kv-grain-title">同样十八个有效位置，换四把尺</strong>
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
<figure class="diagram" id="kv-grain-full" title="少查几次表，多占多少槽？"><img src="assets/kv-grain.svg" width="480" height="406" alt="块长 2、4、8、16 时分别需要 10、6、4、3 块，空槽依次为 2、6、14、30。" /></figure>
<p><strong>少查几次表，多占多少槽？</strong>每行是一种选择，粗缝分开三条历史。观察每行的外边界，以及内容之间越来越宽的空档。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="kv-grain-1" title="1 / 4　两格一块"><img src="assets/kv-grain-1.svg" width="480" height="406" alt="六、九、三格分别用 3、5、2 块，总计 20 槽。" /></figure>
<p><strong>两格一块</strong>只空两格，表中却要记十项。小块更容易细粒度复用，也可能带来更多寻址和零碎传输。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="kv-grain-2" title="2 / 4　四格一块"><img src="assets/kv-grain-2.svg" width="480" height="406" alt="各用 2、3、1 块，共 24 槽。" /></figure>
<p><strong>四格一块</strong>回到原例，刚好 12 KiB，六个表项。现在没有空闲块，尽管各条尾部仍有空位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="kv-grain-3" title="3 / 4　八格一块"><img src="assets/kv-grain-3.svg" width="480" height="406" alt="各用 1、2、1 块，共 32 槽。" /></figure>
<p><strong>八格一块</strong>四个表项比六个少，但需要 16 KiB。若池子仍是 12 KiB，只能切出三个八格块。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="kv-grain-4" title="4 / 4　十六格一块"><img src="assets/kv-grain-4.svg" width="480" height="406" alt="各用一块，共 48 槽。" /></figure>
<p><strong>十六格一块</strong>一条仅三格的历史就会空十三格。较大的复制单位也可能放大写时复制的代价。</p>
</div>
</div>
</form>

小块利于减少尾部空位和细粒度共享，大块可能更利于并行读取与摊销寻址。论文 v1 在当时实验条件下选择 16 格，不是通用最优值。它在 §7.1 还报告，相对其 FasterTransformer 对照，分页注意力**单个内核延迟高 20%–26%**。系统仍可能因放得下更多并发而获益。容纳更多人和一次计算变快，是两种不同的原因。

[第 10 讲资料 §7.1：内核与整机](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=kernel) · [§7.2：块长与工作负载](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=block-size)

<details><summary>读服务实验时，哪些条件一换就不能直接比？</summary>

| 问题 | 要一起给出的条件 |
| --- | --- |
| 跑的是什么？ | 权重版本、分词器、适配器、精度或量化、长度限制、采样与停止规则 |
| 谁在何时来？ | 提示和输出长度分布、相关性、到达间隔、突发及共享前缀比例 |
| 什么时候算完成？ | 服务端或客户端时钟、首词与完整交付边界、流式缓冲、失败或取消的处理 |
| 资源怎样分？ | 最大并发、每轮查询预算、预填与解码混合、块长、抢占恢复、冷热与预热、命中和淘汰 |
| 运行在哪里？ | 硬件、拓扑、引擎、内核与图执行版本、并行布局与传输路径 |
| 报的是谁的结果？ | 提交、准入与完成率；输入、输出词元和请求吞吐；TTFT、ITL、TPOT 分布、样本量和分位算法 |

固定并发的闭环客户端会在服务变慢时自动降低新请求率；开放到达过程仍会继续施压。前者不能证明任意外部到达率下的排队尾部。

固定论文 §6.1 用 ShareGPT、Alpaca 的长度合成负载，时间戳按泊松到达过程生成，不是生产时间线重放。Orca 是论文作者重实现；Oracle 用真实输出长度，Pow2 按真实长度向上预留到二次幂，Max 留到最大序列长度。前两项不能当成线上已经知道未来长度的能力。[对照评测假设](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=reserve)

</details>

## 13. 不回看表，试着替下一轮排班

<details><summary>1. 长度 6、9、3 的三条历史为什么不是拿五个四格块？</summary>

必须逐条向上取整，分别要 2、3、1 块。18 格有效位置占六块共 24 槽，不是把三条尾巴拼起来再取整。

</details>

<details><summary>2. 两人都提到「北京」，能把这两格 KV 给另一人吗？</summary>

单看末尾不行。需确认整个依赖前缀、位置、模型与配置一致，还要允许复用。首词分布是否另外保留，也是独立条件。

</details>

<details><summary>3. A、B 在 25 毫秒还空两格，为什么先申请 P2？</summary>

两个写入都瞄准逻辑第七格。先让 A 复制旧尾并换表，B 才能独占原尾。写完后物理已填十槽，两个复制的旧状态也占位置。

</details>

<details><summary>4. 客户端取消，最后一份逻辑引用清零，可以立即覆盖吗？</summary>

不能只看引用数。设备上的旧读取、写入或复制必须已经结束，或者有保证新使用在它们之后发生的依赖。

</details>

<details><summary>5. C 恢复时要再随机生成一个「在」吗？</summary>

不用。第一个「在」已经交付，把它当成已知输入，接到九字提示后。到第十格的 KV 建好才为下一字采样。

</details>

<details><summary>6. A、B 共享完整首块，解码的显存读取就减半吗？</summary>

物理副本少一份，但两个查询仍各自关注这段历史。读取量取决于执行路径，必须和容量、预填计算、服务时间分开判断。

</details>

<details><summary>7. 平均首词 200 毫秒，能保证 p99 不超过 300 毫秒吗？</summary>

不能。95 个 100 与 5 个 2,100 的均值也是 200，最近秩 p99 却为 2,100 毫秒。

</details>

<details><summary>8. 如果 70 毫秒不抢占 C，会不会立即死锁？</summary>

不会。P5 第二槽正好能写入「在」，C 可以继续解码。只是 A、B 暂时拿不到新块。选择谁先前进，要同时看可写位置、公平性、恢复成本和服务目标。

</details>

## 来源与版本

- Percy Liang，Stanford CS336 Spring 2026，第 10 讲 *Inference*，[官方讲义固定快照](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_10.py)，2026-09-12 学期后版本。对照 KV 字节、预填和解码、吞吐与首词、投机验证、连续批处理与分页。课堂讲述按[第 10 讲译稿](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=continuous)定位。另见 Dan Fu [第 19 讲的连续批处理与前缀](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=batch)。
- Woosuk Kwon、Zhuohan Li、Siyuan Zhuang、Ying Sheng、Lianmin Zheng、Cody Hao Yu、Joseph E. Gonzalez、Hao Zhang、Ion Stoica，2023-09-12，[Efficient Memory Management for Large Language Model Serving with PagedAttention，arXiv:2309.06180v1](https://arxiv.org/abs/2309.06180v1)，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。对照 §3–4.5、§6.1、§7.1–7.3 和 §8 开头。按自拟问题重组、另作图解与算例，不是原图、论文译本或作者背书；授权选译与实验解读见[第 10 讲课程资料](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=payload)。
- 前缀路由与时延约束的延伸阅读沿用[第 19 讲资料](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=cpd-path)中的 CPD、Preble。上面的六块池、暂存边界、换人策略与服务时间线均是独立推演，不代表当前引擎的实现、默认值、真实服务表现或官方实验。
