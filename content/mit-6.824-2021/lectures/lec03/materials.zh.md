---
source: Sanjay Ghemawat、Howard Gobioff、Shun-Tak Leung，The Google File System，SOSP 2003；MIT 6.824 Spring 2021 指定 gfs.pdf 与 gfs-faq.txt
license: 论文首页为 ACM 2003 版权及个人/课堂复制条件，未取得公开全文中译许可；本页为自主论文精读，未复制原图或全文翻译。
status: 已阅读全文 PDF 1–15 页（§1–§9、致谢及参考文献表），并实际查看第 3、4、6、11、12、13 页的 Figure 1–3 与 Table 1–6；FAQ 全文已读。图解为编者重绘和假设例；测量数字另标论文出处，未复现实验。
---

# GFS 论文精读：四个字节能不能算一次写？

两个写者都收到了成功回复。一个写 `AAAA`，一个写 `BBBB`，结果每台机器都交回 `BBAA`。Table 1 会把它归在哪一格？如果这是两条 record append，而不是两笔覆盖写，你还接受这个答案吗？

带着这四个字节读三处：先用 §2.7 判读结果，去 §3 找让这种结果发生的顺序，最后拿 §6 的数据看强行改变接口会牵动哪条带宽预算。

## 1. 阅读地图：把设计结论放回工作负载

这篇论文回答的问题是：用经常出故障的廉价机器，怎样为大量内部应用提供持续的高聚合吞吐量？它并不打算给所有 POSIX 应用提供完全透明的替代品。

| 论文部分 | PDF 页 | 应抓住的问题 |
|---|---|---|
| §1–§2.5 | 1–3 | 应用假设怎样改变接口、架构和 chunk 大小 |
| §2.6–§2.7 | 3–5 | 元数据持久化与文件区域的语义是什么 |
| §3 | 5–7 | 如何传数据、排序、追加、生成快照 |
| §4 | 7–9 | 命名空间锁、放置、重复制、回收、旧副本识别 |
| §5 | 9–10 | 恢复、master 副本、数据校验、诊断 |
| §6 | 10–13 | 性能证据的分母、瓶颈和适用范围 |
| §7–§9 | 13–15 | 实际工程故障、相关设计路线与结论 |

作者预期主要存储数量适中、尺寸很大的文件，常见单文件为数百 MB 到多 GB。读取既有大块顺序扫描，也有小块随机读取；写入主要向末尾追加，覆盖已有区域很少。吞吐量比单个小请求的极低延迟更重要。客户端和存储由同一组织控制，允许共同调整应用格式与接口。

这个前提解释了为什么文件内部再分片、为什么不维护客户端数据缓存的一致性、为什么能要求应用过滤记录级异常。它也提醒我们：**成功的应用专用系统，不等于对所有负载都更好的通用系统。**

先对着 Figure 1 找两条不重合的路径：控制消息告诉客户端该找谁，用户数据在客户端和 chunkserver 之间走。Figure 2 再把修改拆成推数据、确定顺序和回执。要从这两图推出“看见完整的写”，还少了一个条件：应用的一次写究竟对应图上的几轮操作？

## 2. §2.7、§3.3：按“文件区域”而非整个文件谈语义

### 2.1 consistent 与 defined 不是同义词

论文把某个文件区域的状态分成几个层次：

- **consistent**：无论从哪份副本读，读者看到相同数据。
- **defined**：在一致之外，还能完整看到某次修改写入的数据。
- **inconsistent**：不同副本可能给出不同字节，因此也不是 defined。

Table 1 的重要之处在于，它按操作类型和执行结果分别讨论，而不是给整个 GFS 贴一个笼统标签。以下为按含义重组的阅读表：

| 情形 | 应如何理解结果 |
|---|---|
| 无并发干扰的普通写成功 | 对应区域是确定的，可以看到此次写入的完整内容 |
| 多个普通写并发成功 | 底层各段按共同顺序执行，副本可一致，但大请求的分段可能交错，不一定等于某个完整请求的原样内容 |
| record append 成功，包括并发追加 | 成功记录所在的区域是确定的；记录之间仍可能夹着失败遗留、padding 或重复 |
| 修改失败 | 某些副本可能已修改，某些没有，相关区域可不一致 |

“一致但不确定”尤其容易误读。假设一个应用级大写被客户端库拆成多段，另一个大写也被拆开。即使每段在所有副本上都按相同顺序执行，两个应用级请求仍可能交错。因此，副本相同不等于应用的大写具有整体原子性。

将起点放在 chunk 边界前 2 字节，写入后 2 字节落到下一块。两位写者各先写左块再写右块；一种可行的实际顺序是 **甲左、乙左、乙右、甲右**。下图按块分列，同行表示块内次序相同，不要求同时执行。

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

<form class="rag-reel" id="split-write" tabindex="-1" aria-labelledby="split-write-title">
<div class="rag-toolbar">
<strong id="split-write-title">每块的排序都正确，整笔写还会撕开吗？</strong>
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
<figure class="diagram" id="split-write-full" title="全图 · 列内从上往下读。"><img src="assets/diagrams/split-write.svg" width="456" height="406" alt="左块留下 BB，右块留下 AA。" /></figure>
<p><strong>列内从上往下读。</strong>按块看，左边最后是乙，右边最后是甲。每一列内部所有副本都同意这个结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-write-1" title="1 / 3　先列出两块各自的第一笔。"><img src="assets/diagrams/split-write-1.svg" width="456" height="406" alt="左列先写 AA，右列先写 BB。" /></figure>
<p><strong>先列出两块各自的第一笔。</strong>左块第一笔是甲，右块第一笔是乙。两块由各自的 primary 排序。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-write-2" title="2 / 3　再列各自的覆盖。"><img src="assets/diagrams/split-write-2.svg" width="456" height="406" alt="左列被 BB 覆盖，右列被 AA 覆盖。" /></figure>
<p><strong>再列各自的覆盖。</strong>后写的两个字节覆盖早先两个字节。各列都能讲清先后，却找不到覆盖整段的单一胜者。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-write-3" title="3 / 3　拼起来。"><img src="assets/diagrams/split-write-3.svg" width="456" height="406" alt="两个块合并为 BBAA，两个写者都没写过该串。" /></figure>
<p><strong>拼起来。</strong>所有副本读到同一串，所以 consistent；它并非任一应用写入的完整内容，故这四字节区域不是 defined。</p>
</div>
</div>
</form>

此外还要叠加 §2.7.1 的缓存例外：客户端缓存位置时，可能暂时访问已被 master 排除的旧副本。Table 1 不能被拿来否认这种陈旧读取。

### 2.2 追加为何限制记录长度、允许填充

GFS 不让一个 atomic record append 跨越 chunk 边界。若当前 chunk 剩余空间放不下一条记录，primary 将尾部填充到最大 chunk 大小，让 secondary 也这样处理，然后要求客户端在下一个 chunk 重试。

论文限制单条追加记录不超过 chunk 大小的四分之一，也就是在 64 MB chunk 下不超过 16 MB。这样，不能使用的尾部不会因为一条极大记录而无限接近整个 chunk。代价是文件里会有不是应用记录的区域，读者不能简单地把每个字节都视为有效业务数据。

<form class="rag-reel" id="tail-padding" tabindex="-1" aria-labelledby="tail-padding-title">
<div class="rag-toolbar">
<strong id="tail-padding-title">58 MB 的末块再追加 8 MB，文件长了多少？</strong>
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
<figure class="diagram" id="tail-padding-full" title="全图 · 空间和负载分开计。"><img src="assets/diagrams/tail-padding.svg" width="456" height="406" alt="旧块填六 MB，下一块写入完整八 MB。" /></figure>
<p><strong>空间和负载分开计。</strong>假设旧尾部之后没有别的写入，两次尝试都按协议顺利执行。横轴是每个块内的位置，单位 MB。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tail-padding-1" title="1 / 3　测量尾部。"><img src="assets/diagrams/tail-padding-1.svg" width="456" height="406" alt="当前块只余六 MB。" /></figure>
<p><strong>测量尾部。</strong>记录合法，8 小于 16；但这一块的空闲容量只有 64 减 58。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tail-padding-2" title="2 / 3　不要一拆为二。"><img src="assets/diagrams/tail-padding-2.svg" width="456" height="406" alt="当前块被填到六十四 MB。" /></figure>
<p><strong>不要一拆为二。</strong>原块尾部用掉 6 MB，副本照做，客户端获知需换块重试。该段不是业务负载。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tail-padding-3" title="3 / 3　另起一块。"><img src="assets/diagrams/tail-padding-3.svg" width="456" height="406" alt="下一块的零至八 MB 保存完整记录。" /></figure>
<p><strong>另起一块。</strong>新块从 0 写 8 MB。文件的逻辑长度增量为 14 MB；这不等于实际新增的磁盘占用量。</p>
</div>
</div>
</form>

设申请长度为 $r$，尾部剩余 $f$。发生这类填充时 $0 \le f < r \le 16$ MB；若恰好剩 8 MB，8 MB 就放得下。四分之一限制的是这一次换块可浪费的尾部，并不限制失败重试在整个文件中累积的重复。

成功意味着至少有一份完整记录在同一 chunk 的同一偏移写到了所有参与副本上。此前的失败尝试可能在部分副本上留下额外完整记录或片段，因此不保证逐字节副本相同。完整的重试故障推导见[课程笔记 §3](#/c/mit-6.824-2021/lec/lec03?v=notes)。

### 2.3 两种应用组织方式

论文不是仅仅说“应用能忍”，而是给出具体组织方式。

**单写者顺序生成文件。** 写者生成完整文件后原子 rename 到最终名字；或者周期性发布已成功写到哪里，并附上应用级校验信息。读者只处理最后一个应用 checkpoint 以内的部分。这种 checkpoint 表示“应用内容已经完整”，不同于 master 为缩短日志恢复而保存的 checkpoint。

**多个生产者向同一文件追加。** 记录携带足够的信息判断边界、完整性和身份。读者验证记录，跳过 padding 和不完整片段；若业务不能容忍重复，则利用稳定唯一 ID 过滤。论文说共享的 record I/O 库提供这些记录操作中的功能，**但重复删除不包含在通用库内**。

返回偏移有用，却不是扫描型应用必须预先知道的地址。比如收集抓取到的 URL，消费者关心整个记录集合，不必事先知道每个 URL 将落在哪个字节偏移。

## 3. §2.6：元数据持久化的工程细节

master 把元数据放在内存中，既方便快速查询，也方便周期性扫描全局状态，做垃圾回收、补副本和负载迁移。这里不是“全部只存内存”：命名空间及文件映射通过 operation log 持久化，并在其他机器复制日志。

日志还有排序作用。并发的命名空间操作最终进入一个全序，文件、chunk 及其版本可以依照创建时的逻辑时刻区分。只有相应日志在本地和远端完成持久化，才能把变更作为已完成操作暴露给客户端。多个日志记录可以一起刷盘，以摊薄开销。

checkpoint 并非把客户端长时间挡在门外再完整复制一次：master 切换到新的日志文件，另起线程构造包含切换点之前修改的 checkpoint。格式类似紧凑的 B-tree，可以直接映射到内存后用于命名空间查找，减少重新解析成本。

恢复时只用最近一个**完整** checkpoint 和其后的日志。若构造中途失败，不完整 checkpoint 会被跳过，因此生成 checkpoint 的失败不必毁掉已有恢复链。

chunk 的物理位置则不持久维护。chunkserver 才知道自己磁盘上实际还存在哪些 chunk；机器改名、磁盘被禁用、服务器加入退出，都会让位置表变化。master 启动时询问，之后借助心跳更新，比维持一份看起来永久可靠、实际上随时会过期的位置日志简单。

论文给出的元数据量级是每个 64 MB chunk 少于 64 字节的 master 管理信息，文件名再用前缀压缩降低成本。这是大文件假设下的经验量级，不是每个文件总成本的通用严格上界。

## 4. §3.2、§3.4：流水线与写时复制

### 4.1 为什么链式数据传输不一定有三倍等待时间

Figure 2 把两件事画成不同箭头：控制消息先找 primary 排序，再由它协调 secondary；数据本身沿按网络距离选择的链传送。链上的第一台未必是 primary。

只要使用全双工连接，并且收到数据片段就立即转发，链条可以流水化。论文给出无拥塞理想模型：

$$
t\approx \frac{B}{T}+RL,
$$

其中 $B$ 是数据字节数，$T$ 是链路吞吐量，$R$ 是副本数，$L$ 是相邻节点开始传递字节的延迟。大数据传输的主项是 $B/T$，而不是每一跳都先完整收完再发送产生的 $RB/T$。

例如 100 Mbps 链路传 1 MB，单份数据主体约需 80 ms；如果每跳延迟远小于 1 ms，额外流水线延迟就很小。这个模型依赖无拥塞、及时转发和可重叠收发，不能直接拿它保证实际写入延迟。后面的测量恰好发现网络栈与流水线配合不好。

<form class="rag-reel" id="pipe-data" tabindex="-1" aria-labelledby="pipe-data-title">
<div class="rag-toolbar">
<strong id="pipe-data-title">复制三份，为什么不总是 240 ms？</strong>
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
<figure class="diagram" id="pipe-data-full" title="全图 · 比较最后一个字节抵达的时间。"><img src="assets/diagrams/pipe-data.svg" width="456" height="406" alt="三条八十毫秒的传输串行是两百四十，完全重叠主项八十。" /></figure>
<p><strong>比较最后一个字节抵达的时间。</strong>横向为毫秒，图里只画主体传输时间。前半是假设每跳等完整消息，后半是理想的流式转发极限。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pipe-data-1" title="1 / 3　先换单位。"><img src="assets/diagrams/pipe-data-1.svg" width="456" height="406" alt="一条链路的传输时间是八十毫秒。" /></figure>
<p><strong>先换单位。</strong>1 MB 约 8 Mb，除以 100 Mb/s 得 0.08 秒。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pipe-data-2" title="2 / 3　第二跳何时开始？"><img src="assets/diagrams/pipe-data-2.svg" width="456" height="406" alt="第二段时间在串行方案向右移，流水方案重叠。" /></figure>
<p><strong>第二跳何时开始？</strong>等待整份的版本又花 80 ms，流水线只等开头的字节就能继续。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pipe-data-3" title="3 / 3　第三跳同理。"><img src="assets/diagrams/pipe-data-3.svg" width="456" height="406" alt="三跳有效数据流量不变，关键路径缩短。" /></figure>
<p><strong>第三跳同理。</strong>不等于省掉了两个副本的网络流量；省掉的是关键路径上的串行等待。每一跳起步仍有延迟。</p>
</div>
</div>
</form>

### 4.2 快照为什么先撤销 lease

snapshot 希望快速复制一个文件或目录树，而不是立即把所有内容复制一遍。关键步骤是：

1. master 撤销源文件各 chunk 的现有 lease，或等它们到期，阻止客户端绕过 master 继续修改共享 chunk。
2. 将快照操作写日志，复制源命名空间的元数据；源文件与快照暂时指向同一批 chunk。
3. 后续写者向 master 查询 lease 时，master 发现某 chunk 的引用计数大于 1。
4. master 暂缓回复，创建新 handle，并要求各副本在本地复制出新的 chunk。
5. 对新 chunk 授予 lease，写者继续修改新副本；旧 chunk 保持快照内容。

这是 copy-on-write。先撤 lease 的目的，是建立一个必经的检查点：下一次修改必须重新询问 master，master 才有机会分离共享数据。如果只增加引用计数，却允许旧 lease 下的写继续直达副本，就可能把源文件和快照一起改掉。

<form class="rag-reel" id="snap-copy" tabindex="-1" aria-labelledby="snap-copy-title">
<div class="rag-toolbar">
<strong id="snap-copy-title">先冻结哪条写路径，才敢让两个名字共享 C？</strong>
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
<figure class="diagram" id="snap-copy-full" title="全图 · 追两根引用。"><img src="assets/diagrams/snap-copy.svg" width="456" height="406" alt="源文件改指新块，快照保持旧块，旧内容未变。" /></figure>
<p><strong>追两根引用。</strong>图只画一个 chunk。创建快照时可以共享，第一次修改源文件要先分离，副本内部做本地复制。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="snap-copy-1" title="1 / 4　挡住旧写者。"><img src="assets/diagrams/snap-copy-1.svg" width="456" height="406" alt="旧授权失效，快照还未指向数据。" /></figure>
<p><strong>挡住旧写者。</strong>图上方右侧是预备创建的名字，尚未建立指向。先撤销或等完原租约，迫使下一笔写回到 master。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="snap-copy-2" title="2 / 4　登记快照。"><img src="assets/diagrams/snap-copy-2.svg" width="456" height="406" alt="源与快照共用一个块。" /></figure>
<p><strong>登记快照。</strong>日志记录操作，源与快照的元数据都指向 C；用户数据还没复制。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="snap-copy-3" title="3 / 4　源文件有人要写。"><img src="assets/diagrams/snap-copy-3.svg" width="456" height="406" alt="两块都含有旧值，新租约将给 C′。" /></figure>
<p><strong>源文件有人要写。</strong>引用数超过一，先从 C 拷出 C′ 并分离引用。C′ 还没有新的应用内容。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="snap-copy-4" title="4 / 4　放行。"><img src="assets/diagrams/snap-copy-4.svg" width="456" height="406" alt="源文件见新值，快照仍见旧值。" /></figure>
<p><strong>放行。</strong>源文件持新授权改 C′，快照访问 C 仍得到旧值。</p>
</div>
</div>
</form>

新副本先放在原 chunk 所在的机器上，使第一次拷贝走本地磁盘，而不是跨网络。论文当时磁盘约比 100 Mbps 网络快三倍，因此这个选择有直接成本依据；不能脱离硬件条件一概认为本地复制永远是最优。

## 5. §4：master 的后台工作不是附属品

### 5.1 命名空间锁：父路径读锁，目标写锁

一个 master 并不意味着所有操作都只能串行执行到底。快照可能等待许多 lease，时间较长；完全阻塞其他目录操作会损害可用性。

GFS 逻辑上用完整路径到元数据的映射表示命名空间，不维护传统“目录 inode 内有一份子项列表”的同样结构，也不支持普通 Unix 意义的硬链接、符号链接。操作访问 `/d1/d2/leaf` 时，对祖先路径取得读锁，对实际目标取得所需的读锁或写锁。

例如给 `/home/user` 做快照，需要该路径上的写锁；同时创建 `/home/user/foo` 需要 `/home/user` 的读锁及 `foo` 的写锁。两者在 `/home/user` 上冲突，因此不会在复制目录的中途悄悄插入一个文件。

而创建同一目录下两个不同文件，可以共享父目录读锁，各持目标文件写锁，并发推进。父目录读锁保护的是它不被删除、改名或快照等操作改变，而不是把所有子文件创建都串行化。

锁对象按需分配，用完可删除；获取锁时遵守统一顺序，先按路径层级，再按同层字典序，避免不同操作以相反顺序获取锁而死锁。

### 5.2 放置：跨机器还不够，要跨故障域

把三份副本放在不同机器，只能抵御独立机器或磁盘故障。若三台都在同一机架，共享交换机或电路故障会一起带走它们。因此副本还应跨机架。

这同时改善读负载的网络分散性，却使写入必须经过更多跨机架链路。作者明确接受这个代价，以换取可靠性和聚合读带宽。

初始放置还考虑空闲磁盘空间，以及某台机器近期创建过多少 chunk。新建 chunk 很快通常会迎来写流量，所以“现在创建很便宜”不意味着可以把所有新 chunk 都放到同一台空闲机器上。放置策略需要预测即将到来的负载。

### 5.3 补副本：优先级与限速缺一不可

当有效副本数低于目标时，master 安排从有效副本克隆。触发原因包括服务器失联、磁盘停用、校验失败，或用户提高目标副本数。

优先级首先取决于危险程度：只剩一份的 chunk 比还剩两份的更急；活文件优先于已删除但尚未回收的文件；正在阻塞客户端工作的 chunk 也会提升优先级。

但恢复不能把正常服务完全挤掉。master 限制全局和单机并发克隆数，chunkserver 也限制每次克隆的读取带宽。重平衡则渐进地把数据移到新机器，避免“新机器一上线，立即承受所有新写入”。

论文并没有在这里给出“克隆正在追加的 chunk 时，所有在途修改如何衔接”的完备状态机。讲义提出这个问题是为了训练协议推理，不应把若干放置规则补写成一个已被来源证明的无缝成员变更算法。

### 5.4 延迟删除：让失败路径也能最终清理

应用删除文件时，master 立即记录这个命名空间操作，但不立即删除所有物理副本。文件先改为带删除时间的隐藏名字，默认保留三天，可配置。在此期间可以通过特殊名字访问，也可以恢复原名。

后台扫描到超期隐藏文件后，移除其文件元数据及 chunk 引用；再扫描 chunk 表，移除没有文件指向的孤儿 chunk。chunkserver 在心跳中报告自己拥有的一部分 chunk，master 告诉它哪些已不在有效元数据里，它就可以删除这些副本。

这使“删除消息丢失”“创建只在部分服务器成功”等失败，不必依赖一条永远不能遗失的逐副本删除命令。后台扫描会反复发现无用对象，统一回收。同时，延迟删除给误删提供了恢复窗口。

代价是磁盘不会马上腾出来。频繁创建、删除临时文件的应用可能受影响。论文提供再次明确删除以加快回收，以及按目录配置副本与回收策略等手段。延迟回收不是没有成本的免费可靠性。

### 5.5 旧副本：排除它，不是偷偷让它“追上版本”

master 授予新 lease 时提高 chunk version，让本轮有效副本持久化新版本；未参与的副本保持旧版本。它后来报告自己时，master 可以发现陈旧性，不把它列进当前位置回复，之后再清理它。

不能只给一个旧数据副本改个版本数字，就宣称内容已经更新。version 是判断与隔离机制，不是数据修复本身。缺少有效副本时，仍需要从正确来源复制内容。

## 6. §5.1：主节点状态有副本，故障切换仍需另问

论文里的“single master”说的是一个活动进程负责修改与后台决策，不是只有一份元数据。operation log 和 checkpoint 都复制到多台机器；关键日志记录在本地和 master 副本落盘后，修改才算提交。

master 进程退出后可从持久状态快速重启。若整台机器或磁盘出故障，论文说由 **GFS 外部的监控基础设施**在其他机器启动带复制日志的 master，再调整客户端使用的规范名字所对应的 DNS 别名。

2021 FAQ 则把故障切换描述为需要人工干预，并拿后续 Raft 自动切换作对比。这两处措辞应保留差异：论文说明状态如何可恢复、由外部设施启动；FAQ 强调它不是论文内部给出的一套自动安全选主协议。本页不把它们合并成“已经有 Raft 式自动选主”，也不声称论文 §5.1.3 原文逐字写着“必须人工”。

shadow master 是另一个角色。它跟随复制日志提供只读元数据服务，可能落后活动 master 一小段时间，适合不正在修改的文件，或接受略旧结果的应用。它不是保证与活动 master 完全同步的镜像，更不是新的 chunk primary。

要分别问三种恢复时间：

- 进程多久能装载元数据并回答请求？
- master 多久能重新收集完整 chunk 位置？
- 全系统多久能把受损的冗余度补回来？

论文测量显示前者可为几秒，第二种通常还需 30–60 秒，第三种可能是分钟级。不能用“恢复只要几秒”一概代替三者。

## 7. §5.2–§5.3：检查字节与诊断历史

### 7.1 为什么不能靠比较三份副本判断哪份坏了

GFS 允许失败追加造成副本差异。因此“这份与另一份不同”不自动意味着硬件损坏；如果每次读都比较副本，还会付出额外网络和磁盘成本。

每个 chunkserver 独立保存 checksum：把 chunk 划成 **64 KB** 校验块，每块有一个 **32 bit** 校验值。注意区分 64 MB chunk 和 64 KB checksum block。校验值保存在内存中，同时通过日志持久保存，且与用户数据分开管理。

读取时先验证与请求范围相交的校验块，匹配才返回。若不匹配，就给请求者错误并通知 master；请求者换副本读取，master 从有效副本重建，再删除坏副本。后台空闲扫描还会检查很少读取的 chunk，避免沉默损坏长期占着“有效副本名额”。

### 7.2 追加与覆盖写的校验成本不同

追加可以增量更新最后一个不满的校验块，为新产生的完整块建立 checksum。若此前数据已有未检出的损坏，基于先前 checksum 的增量更新不会简单地把损坏内容当成正确内容重新认证，后续读仍有机会检出。

覆盖已有区域则更麻烦：涉及的第一个和最后一个校验块可能只有部分字节被覆盖，必须先读出并验证旧内容，再修改、生成新 checksum。否则，不被覆盖区域里原有的坏字节可能被新的校验值“洗白”。

checksum 检查存储损坏，不是通用的恶意篡改防御，也不代替应用记录 ID。FAQ 的简述把它描述为对 chunk 校验；论文 §5.2 给出了更精确的 64 KB 粒度。

### 7.3 operation log 与 diagnostic log 不同

operation log 是恢复权威元数据所必需的持久历史；diagnostic log 则用于排错。后者记录重要事件以及 RPC 请求、回复，通常不记录庞大的用户数据。跨机器对齐请求与回复，可以重建短暂、难复现的交互历史。

诊断日志可以删除而不改变协议正确性；为了减少开销，它顺序、异步写入，并保留最近事件在内存中供监控。两种日志用途不同，不能把异步诊断日志当成“已经可以向客户端确认”的依据。

## 8. §6：读懂 Figure 3 和六张表

### 8.1 微基准：先算网络上限，再看曲线

实验集群有 16 台 chunkserver、16 个客户端，一个 master 和两个 master 副本。每台机器的以太网接口为 100 Mbps；服务器和客户端分属两台交换机，两交换机间用 1 Gbps 链路连接。

**读实验**中，每个客户端反复从 320 GB 文件集合中随机读 4 MB，总计每客户端 1 GB。所有 chunkserver 合计内存为 32 GB，作者期望缓存命中较低，因此结果接近冷数据读。

把 bit 换成 byte 后，客户端接口上限约为 12.5 MB/s，交换机间上限为 125 MB/s。理想总读速率受约束：

$$
R_{\rm read}(N)\le \min(12.5N,125)\ \mathrm{MB/s}.
$$

Figure 3(a) 的单客户端测得约 10 MB/s，16 客户端合计约 94 MB/s。后者是跨交换机理论上限的约 75%，不是“每台磁盘只能读 6 MB/s”的单盘能力测量。更多读者同时碰到同一 chunkserver，也会降低聚合效率。

**普通写实验**让 N 个客户端写 N 个不同文件，每次 1 MB，每客户端总共写 1 GB。每个逻辑字节需送到三份副本，所以单从 16 个服务器入站接口估计，上限约为：

$$
\frac{16\times12.5}{3}\approx66.7\ \mathrm{MB/s}.
$$

Figure 3(b) 单客户端约 6.3 MB/s，16 客户端合计约 35 MB/s，约为相应理想上限的一半。作者把主要缺口归因于网络栈与数据流水线相互作用造成的传播延迟，没有给出足以复现该瓶颈的全部实现细节。

**record append 实验**让所有客户端向同一个文件追加。Figure 3(c) 从单客户端约 6.0 MB/s，到 16 客户端约 4.8 MB/s；它被最后一个 chunk 的副本组带宽限制。现实应用常同时追加多个文件，因此不能把这条热点曲线当成整个集群写入的唯一结论。图中的误差线为 95% 置信区间；有些很小，实际页面不易分辨。

<form class="rag-reel" id="gfs-link" tabindex="-1" aria-labelledby="gfs-link-title">
<div class="rag-toolbar">
<strong id="gfs-link-title">把三个终点放在一把尺子上</strong>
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
<figure class="diagram" id="gfs-link-full" title="全图 · 只比 N = 16 的点。"><img src="assets/diagrams/gfs-link.svg" width="456" height="406" alt="实测读九十四，分散写三十五，同文件追加四点八 MB 每秒。" /></figure>
<p><strong>只比 N = 16 的点。</strong>按 Figure 3 取近似观测，浅底是同一横轴下的网络上限，不重绘完整曲线。不能把第三条当作整个集群的任意写能力。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="gfs-link-1" title="1 / 3　先算读的分母。"><img src="assets/diagrams/gfs-link-1.svg" width="456" height="406" alt="读实测 94，上限 125。" /></figure>
<p><strong>先算读的分母。</strong>16 台客户端合起来可吃 200 MB/s，交换机间只有 125。取较小者。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="gfs-link-2" title="2 / 3　换成普通写。"><img src="assets/diagrams/gfs-link-2.svg" width="456" height="406" alt="不同文件写实测 35，网络上限 66.7。" /></figure>
<p><strong>换成普通写。</strong>除以三之前的 200 属于服务器入站物理流量。换算到业务吞吐后才可比。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="gfs-link-3" title="3 / 3　现在追同一个尾部。"><img src="assets/diagrams/gfs-link-3.svg" width="456" height="406" alt="单文件追加实测 4.8，单接口上限 12.5。" /></figure>
<p><strong>现在追同一个尾部。</strong>所有记录都经过当前尾块副本，一台的接口只有 12.5 MB/s。即使增加空闲服务器也绕不开这组机器。</p>
</div>
</div>
</form>

### 8.2 Table 2–3：实际集群不是微基准的放大版

Table 2 中集群 A 有 342 台 chunkserver，B 有 227 台；已用物理磁盘空间分别为 55 TB 和 155 TB，**包括所有副本**。按几乎全部三副本计算，逻辑数据量约为 18 TB 和 52 TB，不能把 155 TB 当作去掉复制后的用户容量。

两者 master 元数据分别约 48 MB、60 MB，而 chunkserver 合计元数据达 13 GB、21 GB，主要来自 64 KB 数据块的 checksum。master 没有为每个校验块保存全部校验信息，所以两种元数据量不矛盾。

Table 3 的速率有不同统计窗口：最近一分钟、最近一小时、重启以来。A 的最近一分钟读为 583 MB/s，B 为 380 MB/s；B 最近一分钟写为 101 MB/s，而重启以来平均写只有 13 MB/s。这是在真实工作负载下的观察，不是同一压力测试的峰值排名。

当时 master 大致收到每秒数百次操作，在这些负载下足以应付。作者也承认旧版查大目录曾成为瓶颈，改成支持高效二分查找的数据结构后改善。不能从“本次负载没有瓶颈”推出“单 master 没有规模上限”。

### 8.3 冗余恢复：优先救最危险的 chunk

在集群 B 关闭一台持有约 15000 个 chunk、600 GB 数据的服务器，全部受影响 chunk 恢复到目标副本数用了 23.2 分钟，有效复制速率约 440 MB/s。实验限制了并发克隆数和单次克隆带宽，避免挤垮正常任务。

另一实验同时关闭两台服务器，有 266 个 chunk 只剩一份副本。系统优先复制这些最脆弱的数据，在两分钟内都恢复到至少两份，使它们重新能够承受一次相应的单机丢失而不丢数据。

重要的不是只记一个平均恢复秒数，而是识别两个目标：先降低最高风险，再逐步把所有冗余补齐。

### 8.4 Table 4–6：次数占比与字节占比会讲不同故事

Table 4 按请求次数统计大小，Table 5 按传输字节数统计。以集群 X 的读为例，1–8 KB 占读操作次数的 65.2%，却只占读字节的 13.8%；512 KB–1 MB 只占次数的 3.9%，却占读字节的 65.9%。因此，“大多数读请求很小”和“大多数读取字节来自大请求”可以同时成立。

读大小还按实际读到的字节计算，不是按请求长度。生产者–消费者式文件的读者可能追到当前文件尾部，发出请求却读回零字节。这不必是系统错误，而可能只是生产者尚未追加新内容。

Table 6 中大多数 master 请求在找 chunk 位置或 lease 持有者：FindLocation 在 X/Y 里约占 64.3%/65.8%。FindMatchingFiles 次数少，却可能扫描大段命名空间、单次更贵。优化时不能只看“哪种 RPC 最常见”，也要看每种操作的成本分布。

### 8.5 测量方法的限制

§6.3 的负载统计来自客户端发起的请求，不包括后台恢复、重平衡或副本之间为完成写入而转发的所有流量。应用级 I/O 大小还部分由 RPC 日志启发式重建，客户端的一次读取可能被拆成多个 RPC。

作者特别提醒：GFS 和应用是共同设计、相互适应的。这些观察能说明该组合的效果，不能直接代表普通桌面文件系统、广域存储或银行交易负载。本文也没有重新运行这些 2003 年实验。

## 9. §7–§9：论文里最有价值的故障经验

### 9.1 软件和硬件接口之间也会出现“静默成功”

一些磁盘声称支持多种 IDE 协议版本，但只在较新的版本上可靠。驱动与设备状态理解不一致，可能通过内核问题造成静默数据损坏。这是作者加入 checksum 的现实动因之一：只看系统调用是否成功，不足以证明字节正确。

Linux 2.2 的 `fsync()` 成本还可能随整个文件大小增长，而非仅随修改量增长，对不断变大的操作日志尤其不利。checkpoint 限制日志长度，系统也曾改用同步写并最终迁到更新内核。日志设计与操作系统实现的真实成本相互影响。

另一问题是地址空间相关的读写锁：磁盘线程发生缺页读入时持有的锁，阻塞网络线程通过 `mmap()` 映射新数据，轻负载下也会出现短暂超时。最终以 `pread()` 替代相关映射路径，多付出一次拷贝，却缓解了锁等待。因为系统主要受网络带宽限制，这次内存复制反而是可以接受的交换。

### 9.2 内部可信不代表不需要权限和配额

系统最初面向受控生产流程，后来研究开发任务也开始使用，用户之间会争用资源。论文 §7 说明逐步加入初步权限、配额等支持。这与“协议不考虑恶意服务器”的信任假设并不冲突：资源隔离和拜占庭容错是不同问题。

### 9.3 相关工作用来识别设计轴

§8 对比了几条路线：位置无关的共享命名空间；像 xFS、Swift 那样把文件分散到多个服务器；复制与更节省空间的冗余编码；由单个 master 统一决策还是分散管理；以 POSIX 通用性为目标，还是与特定应用协同设计。

GFS 的选择不是把这些轴都推到一个方向，而是使用中心化管理降低复杂性，让大量数据传输绕开中心，再通过副本、后台修复与校验处理日常故障。其多生产者文件可以充当持久队列，但多个消费者要如何分摊负载，仍需要额外协调。

论文最终证明的是：在给定工作负载与组织条件下，这种组合能提供高吞吐量并持续处理故障。它没有证明单 master 可以无限扩展，也没有给出适用于任意应用的最强一致性。把这些边界带到下一篇复制论文，比只记住“64 MB、三副本、一个 master”更有价值。

### 把开头改成两次各 4 字节的成功追加，只有 BBAA 够不够？

<details><summary>展开推理</summary>

不够。若两次均成功、之后只追加，必须能在相应位置找到完整的 AAAA 和 BBBB；先后由系统决定，可另有重复、失败遗留和填充。扫描某四个字节看到了 BBAA 倒不必然违规，它也可能刚好跨过两条完整记录的边界。

</details>

### 若客户端增至 32 台、交换机不变，理想读带宽能否达到 188 MB/s？

<details><summary>展开推理</summary>

不能。在相同跨交换机拓扑下，接口合计变成 400 MB/s，交换机间上限仍是 125 MB/s。94 MB/s 是观测而非上限，但即使吃满 125 也达不到 188。

</details>

## 引用与阅读范围

- Sanjay Ghemawat、Howard Gobioff、Shun-Tak Leung，*The Google File System*，SOSP 2003。[2021 指定 PDF](http://nil.csail.mit.edu/6.824/2021/papers/gfs.pdf)，以下引用按 PDF 物理页计算。全文 15 页已读，包括 §1–§9、致谢和参考文献表；文献表中的外部作品不因此算作已读。
- 实际查看 PDF 第 3 页 Figure 1、第 4 页 Table 1、第 6 页 Figure 2、第 11 页 Table 2、第 12 页 Figure 3 与 Table 3、第 13 页 Table 4–6。本页按原表选择部分测量绘制对比图，四字节交错、58 MB 尾块与快照例均为辅助推演，不是原文实验。
- MIT 6.824 Spring 2021 [GFS FAQ](http://nil.csail.mit.edu/6.824/2021/papers/gfs-faq.txt)全文已读；其关于 Colossus、磁盘可靠性研究及工程访谈的外链未独立阅读全文，不作为当前实现已核实事实。
- 论文首页 ACM 许可允许特定个人/课堂复制，并对其他转载另设条件；未取得公开全文中译许可，本页采用自主精读。课程网站许可不延伸到论文。
