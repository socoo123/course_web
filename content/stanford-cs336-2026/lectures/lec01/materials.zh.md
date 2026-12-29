---
title: “瓷”明明是一个字，为什么两个编号都读不出来？
source: F. Yergeau · RFC 3629；Rico Sennrich、Barry Haddow、Alexandra Birch · ACL 2016 P16-1162；OpenAI · tiktoken 0.12.0
license: ACL 原文选段按 CC BY 4.0 译出；RFC 与软件按原件对照讲解。图、改写与手算为编者制作，署名及使用条件见页底。
status: 编者补充阅读，非新增的课程指定必读。原论文选译、作者实验和编者推演分开标注；未复现翻译训练。
---

# “瓷”明明是一个字，为什么两个编号都读不出来？

**从 `o200k_base` 的表里取出编号 35100，读不成一个字。再取 115，也读不成。两格按顺序接起来，得到的却是“瓷”。**

是表坏了，还是把两种边界当成了一种？先试着判断：要知道一小段字节能不能单独读，应该查分词器的合并表，还是查文字编码的规则？

一份网络标准告诉我们什么才是完整的 UTF-8；一篇机器翻译论文解释为什么要把词拆成更小的单位；最后用一套真实的字节词表，把这两种单位放到同一条线上。只想先看开头的答案，可以[直接把两个编号拼起来](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=pieces)。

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

## 1. RFC 3629 §3：从“瓷”到三个字节，哪几位才是字的内容？

把“瓷”看作一个编号为 `U+74F7` 的 Unicode 码点。`74F7` 是十六进制写法，每一位换成四个二进制位，展开就是 `0111 0100 1111 0111`。

一个字节能写八个位，两个字节刚好十六位。为什么 UTF-8 还要用第三个？因为接收端拿到一长串字节时，还得分清**这一组从哪儿开始，要往后数几个**。每个字节的一部分位置要用来说明自己的角色。

在三字节这一行，起始字节先写 `1110`，往后两个字节先写 `10`。去掉这些已经占用的位置，还剩多少空位？

<form class="rag-reel" id="utf8" tabindex="-1" aria-labelledby="utf8-title">
<div class="rag-toolbar">
<strong id="utf8-title">把 74F7 的十六位装进三个字节</strong>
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
<figure class="diagram" id="utf8-full" title="全图 · 蓝色是数值，橙色是格式"><img src="assets/diagrams/utf8.svg" width="480" height="425" alt="U+74F7 的十六位拆成 0111、010011、110111，分别加上标记位得 E7、93、B7。" /></figure>
<p><strong>蓝色是数值，橙色是格式</strong>看最上排和中间一排，蓝色数字的次序没有变。最下排多了八个橙色的格式位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="utf8-1" title="1 / 5　每个十六进制数位占四位"><img src="assets/diagrams/utf8-1.svg" width="480" height="425" alt="四个小框是 0111、0100、1111、0111，分别表示 7、4、F、7。" /></figure>
<p><strong>每个十六进制数位占四位</strong>先把十六进制逐位展开。现在的四个框只是方便抄写，还不是四个字节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="utf8-2" title="2 / 5　给三个字节定好格式"><img src="assets/diagrams/utf8-2.svg" width="480" height="425" alt="首格已占四位，后两格各占两位，三个空位段能分别装 4、6、6 位。" /></figure>
<p><strong>给三个字节定好格式</strong>码点在三字节区间。首格写 1110，后两格各写 10。把蓝色的十六位按下面留下的空间重新分组。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="utf8-3" title="3 / 5　先搬最右边的六位"><img src="assets/diagrams/utf8-3.svg" width="480" height="425" alt="末尾 110111 前加 10，得到 10110111，即 B7。" /></figure>
<p><strong>先搬最右边的六位</strong>从最低位开始填，最后一格先满。把 1011 和 0111 分开读，就是 B 和 7。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="utf8-4" title="4 / 5　再填中间六位"><img src="assets/diagrams/utf8-4.svg" width="480" height="425" alt="中间的 010011 与前缀 10 合起来成 10010011，即 93。" /></figure>
<p><strong>再填中间六位</strong>中间的六位跨过了原来四位一组的框线。1001 和 0011 分别写成 9 和 3。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="utf8-5" title="5 / 5　最后填回开头"><img src="assets/diagrams/utf8-5.svg" width="480" height="425" alt="首格 1110 加 0111 得到 E7，三格最终为 E7 93 B7。" /></figure>
<p><strong>最后填回开头</strong>只剩四位，正好补齐开头。接收端按从左到右的顺序拿到 E7、93、B7。填入次序不改变发送次序。</p>
</div>
</div>
</form>

剩下的是 **4 + 6 + 6**，正好装下刚才的十六位。`1110` 加上 `0111` 得 `11100111`，也就是 `E7`。第二格是 `10` 加 `010011`，得到 `93`。第三格是 `10` 加 `110111`，得到 `B7`。

**不要把 `74 F7` 当成 UTF-8 字节。** 那是把码点编号直接从中间劈开。按 UTF-8 读，`74` 已经是单独的 ASCII 字符 `t`，`F7` 又根本不能作合法起始字节。

<details>
<summary>读标准中的四行：什么时候用一、二、三、四个字节？</summary>

RFC 里的 *octet* 是八个位，下面称“字节”。表中 `x` 才放码点的数值位；所有范围都是十六进制，按对应行使用最短的合法形式。

| Unicode 标量值范围 | 首字节形状 | 后面还跟几个 `10xxxxxx` |
| --- | --- | ---: |
| `0000`–`007F` | `0xxxxxxx` | 0 |
| `0080`–`07FF` | `110xxxxx` | 1 |
| `0800`–`FFFF`，排除 `D800`–`DFFF` | `1110xxxx` | 2 |
| `10000`–`10FFFF` | `11110xxx` | 3 |

数值位从右端低位往左填。还原时反过来，去掉格式位，把数值位**按原来的顺序**接回去。拿本例做一次十进制校验：第一段为 7，第二段为 19，第三段为 55。每接上六位，前面就放大 64 倍。

$$
(7\times64+19)\times64+55=29943.
$$

29943 正好是十六进制 `74F7`。这一步没有查词表，也没有问“瓷”在语料里出现过几次。

</details>

## 2. RFC 3629 §4：后两格都以 10 开头，为什么仍然不合法？

先拿最靠近分界的两个码点试试。`U+07FF` 还能放进两个字节，`U+0800` 必须用三个。现在把前者也硬塞进三个字节的位置。起始标记对，两个后续字节的形状也对。你愿意接受这第二种写法吗？

<form class="rag-reel" id="valid" tabindex="-1" aria-labelledby="valid-title">
<div class="rag-toolbar">
<strong id="valid-title">9F 和 A0 相邻，为什么只有一个能跟在 E0 后？</strong>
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
<figure class="diagram" id="valid-full" title="全图 · 在第二格画一条界线"><img src="assets/diagrams/valid.svg" width="480" height="394" alt="E0 后的第二字节只有 A0 至 BF 合法。E0 9F BF 过长，E0 A0 80 合法。" /></figure>
<p><strong>在第二格画一条界线</strong>一般的后续字节范围是 80 到 BF。首格为 E0 时，红色这半段还得排除。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="valid-1" title="1 / 4　先看两字节能到哪儿"><img src="assets/diagrams/valid-1.svg" width="480" height="394" alt="DF BF 已经写到 U+07FF；E0 后两格尚未填。" /></figure>
<p><strong>先看两字节能到哪儿</strong>双字节范围的最后一个值是 07FF。若有另一份三字节写法也得到它，这两份不能都合法。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="valid-2" title="2 / 4　试试再多给一个字节"><img src="assets/diagrams/valid-2.svg" width="480" height="394" alt="E0 9F BF 的第二格落进红色区域，属于过长编码。" /></figure>
<p><strong>试试再多给一个字节</strong>只检查每个后续字节都以 10 开头会漏掉这一例。第二格 9F 在这条规则下太小。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="valid-3" title="3 / 4　把左右两边并排"><img src="assets/diagrams/valid-3.svg" width="480" height="394" alt="左边是 E0 9F BF，右边是 E0 A0 80。第二格从 9F 进到 A0，末格回到 80。" /></figure>
<p><strong>把左右两边并排</strong>这两组按数值位只相差一。后一组跨过了界线，前一组的数值仍能放进两个字节。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="valid-4" title="4 / 4　只保留合法形式"><img src="assets/diagrams/valid-4.svg" width="480" height="394" alt="DF BF 表示 07FF，E0 A0 80 表示 0800，两种合法写法属于相邻码点。" /></figure>
<p><strong>只保留合法形式</strong>合法的三字节编码从 0800 开始，不能把同一个标量换成长一点的形式再发一次。</p>
</div>
</div>
</form>

不能。`DF BF` 已经能表示 `U+07FF`。`E0 9F BF` 如果只做机械的位拼接，也会得到 `07FF`，却是过长编码。读 §4 时要看首字节后面附带的**第二字节范围**。这里第一格是 `E0`，第二格至少要到 `A0`；`9F` 还差一步。真正的三字节起点是 `E0 A0 80`，对应 `U+0800`。

还有两种错误不能混：拿到 `E7 93`，若输入没有结束，等下一块也许就能凑齐；拿到 `E0 9F`，后面再添什么也救不回这一组。一个是**还缺数据**，一个是**已有数据已经矛盾**。

<details>
<summary>把 §4 的特殊首字节译成四条检查，自己试一组边界</summary>

普通后续字节在 `80`–`BF`。以下四种首字节会进一步限制紧接的一格，剩余后续格仍按普通范围和规定数量读取。

| 首字节 | 紧接的一格 | 要排除的情形 |
| --- | --- | --- |
| `E0` | `A0`–`BF` | 本来只需一或二字节的值 |
| `ED` | `80`–`9F` | UTF-16 保留的代理码点区间 |
| `F0` | `90`–`BF` | 本来只需至多三字节的值 |
| `F4` | `80`–`8F` | 超过 `U+10FFFF` 的值 |

所以 `ED 9F BF` 是 `U+D7FF`，下一组 `ED A0 80` 对应的数值落入禁区；`F4 8F BF BF` 到达 `U+10FFFF`，把第二格变成 `90` 就越界。`C0`、`C1`、`F5`–`FF` 也不能开头。不要把“坏字节用替换符显示”理解成这些字节在标准里合法。

边界还可能是应用协议画出来的。比如 §6 讨论的 `EF BB BF` 是 `U+FEFF` 的编码；只有开头才可能作签名，流中间不能当成开头签名删掉。如果要无损保存一份文件，就得先说清接收到的是原始字节，还是已经由上层去掉签名的正文。

</details>

## 3. Sennrich 等人 §3.2：算法叫“字节对”，怎么第一排却是字母？

在早期神经机器翻译中，网络可使用的整词词表有限。遇到新名字，可以试着抄到译文里；换一套字母表，抄写未必管用。几个英语词在德语里又可能合成一个词。这些时候，给每个整词找一个整词替身就很困难。

作者提出的思路是让翻译网络自己读、写更小的片段。它可以先学会重复出现的构词部分或音译关系，再组合出没见过的整词。**这是翻译任务的假设，不是说每个统计上常见的片段都有独立词义。**

### 原文选译 · §3.2 开头，印刷页 1717

> 字节对编码（BPE，Gage，1994）是一种简单的数据压缩技术。它反复将序列中出现得最频繁的一对字节，用一个尚未使用的单字节替换。我们把这一算法改用于词的切分。我们合并的不是常见的字节对，而是字符或字符序列。
>
> 首先，用字符词表初始化符号词表，把每个词表示成一串字符，并在末尾加上特殊的词尾符号“·”，这样翻译后就能恢复原来的分词。我们反复统计所有符号对，用一个新符号“AB”替换出现频次最高的符号对“A”“B”的每次出现。每次合并都会产生一个代表连续若干字符的新符号。高频的字符片段，甚至整个词，最终会合成一个符号，因此 BPE 不需要另列一份保留整词的短名单。最终符号词表的大小是初始词表大小加上合并次数；后者是这一算法唯一的超参数。
>
> 为了提高效率，我们不考虑跨越词界的符号对。于是可以在由文本提取的词典上运行算法，用每个词的出现频次给它加权。

### 编者图解 · 为什么没见过 `lower`，却恰好能拼出两格？

论文 Figure 1 的小词典是 `low`、`lowest`、`newer`、`wider`，没有 `lower`。这里不重新训练，直接接过图中列出的四条规则。`·` 表示**词的终点**，不是原文里打出来的句点。先猜 `r` 要和左边的 `e` 合，还是要先和右边的标记合。

<form class="rag-reel" id="word-end" tabindex="-1" aria-labelledby="word-end-title">
<div class="rag-toolbar">
<strong id="word-end-title">照 Figure 1 的四条规则拼出 lower</strong>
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
<figure class="diagram" id="word-end-full" title="全图 · 只沿一列往下追"><img src="assets/diagrams/word-end.svg" width="480" height="411" alt="按论文 Figure 1，词尾与 r 先合，再做出 lo、low，最后合出带词尾的 er。" /></figure>
<p><strong>只沿一列往下追</strong>每一行都按原始字符位置对齐，第一行六个符号，最后一行两个。先猜右端的点会在哪一步被带走。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="word-end-1" title="1 / 4　从词尾开始"><img src="assets/diagrams/word-end-1.svg" width="480" height="411" alt="首轮 r 与词尾合成 r·，剩五个符号。" /></figure>
<p><strong>从词尾开始</strong>词尾是额外的符号。第一条规则不是把 e 和 r 凑在一起，而是先把最后的 r 标成词尾的一部分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="word-end-2" title="2 / 4　回到开头合 l 和 o"><img src="assets/diagrams/word-end-2.svg" width="480" height="411" alt="第二轮 l 和 o 变成 lo，右端的 r· 没有拆开。" /></figure>
<p><strong>回到开头合 l 和 o</strong>用的是已经学好的规则。现在可以得到 lo。右端的词尾信息仍在那一格里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="word-end-3" title="3 / 4　lo 后面正好是 w"><img src="assets/diagrams/word-end-3.svg" width="480" height="411" alt="第三轮合成 low，序列只剩 low、e、r·。" /></figure>
<p><strong>lo 后面正好是 w</strong>左侧已经是一整格 low。右侧还留着 e 和带点的 r；下一步只能拿这两格去匹配规则。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="word-end-4" title="4 / 4　最后得到 er·"><img src="assets/diagrams/word-end-4.svg" width="480" height="411" alt="第四轮输出两格 low 和 er·，词尾留在第二格。" /></figure>
<p><strong>最后得到 er·</strong>从没给整个 lower 单开一行。已有片段却能合出它的编码。把 r 放到词中间，第一步的条件便变了。</p>
</div>
</div>
</form>

按图中顺序，最先得到 `r·`。中间两步做出 `low`，最后 `e` 可以和已经形成的 `r·` 合成 `er·`。结果是 **`low｜er·`**。最后一格带着词尾信息。如果把目标改成一个更长词里的 `lower…`，这个 `r` 后面不是词尾，第一步就不能照搬。

这解释了两个常见误读：

- 作者说能恢复原来的分词，指分开译文中的词，不是保证还原原始文件的每一个空格、制表符或者字节。论文评测前还做了分词与大小写预处理。
- 字符方案仍须有对应的基础字符。若字符本身没见过，不能凭空拼出来。第 1718 页脚注 3 还讨论了另一种情况：某个中间符号在训练中总被并入大符号，下游网络不一定见过它。若组成部分可用，可以反向拆开；这不是给任意新字符提供字节回退。

[课堂里的 `the` 演示](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=merges)从 256 种字节出发，没有给每个词另添词尾标记。那里最后合进 258 的是**真正的空格字节**。两种方法都可以反复合并相邻对，初始单位和边界却不相同。

## 4. Algorithm 1：一行词典到底投几票？

翻到同一页上方的程序框。特别容易看错的一点：**Algorithm 1 的字典和 Figure 1 的字典不同。** 这里 `lower` 本来就在训练集里，不能拿这个程序框里的数字去“证明”上一张图的规则顺序。

| Algorithm 1 中的词 | 次数 | 给 `l + o` 的贡献 | 给 `e + s` 的贡献 |
| --- | ---: | ---: | ---: |
| `low` | 5 | 5 | 0 |
| `lower` | 2 | 2 | 0 |
| `newest` | 6 | 0 | 6 |
| `widest` | 3 | 0 | 3 |

先别相加。要是你把每行都只看成一个词，`lo` 跟 `es` 谁赢？把每行恢复成相应次数，结果又怎样？

<form class="rag-reel" id="weighted" tabindex="-1" aria-labelledby="weighted-title">
<div class="rag-toolbar">
<strong id="weighted-title">用 Algorithm 1 的四行词典复算第一轮</strong>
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
<figure class="diagram" id="weighted-full" title="全图 · 先乘词频，再看有没有并列"><img src="assets/diagrams/weighted.svg" width="480" height="424" alt="lo 一共七次，es、st 和 t 接词尾分别九次。" /></figure>
<p><strong>先乘词频，再看有没有并列</strong>上排每个框是一行词典，乘号后才是次数。两条绿色词都以 est 结束，最高频并非只有一个候选。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="weighted-1" title="1 / 4　故意漏乘一次"><img src="assets/diagrams/weighted-1.svg" width="480" height="424" alt="只数包含该对的词典行数，lo 和 es 各两行。" /></figure>
<p><strong>故意漏乘一次</strong>low 和 lower 都有 lo；newest 和 widest 都有 es。如果把每一行都当成一份，它们就会打平。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="weighted-2" title="2 / 4　展开前两行的重数"><img src="assets/diagrams/weighted-2.svg" width="480" height="424" alt="蓝色两行的 lo 分别贡献五次、两次，合起来七次。" /></figure>
<p><strong>展开前两行的重数</strong>先把蓝色行的次数乘回来，绿色暂时还只按行数算。可以看到行数和出现数是两种量。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="weighted-3" title="3 / 4　再把后两行展开"><img src="assets/diagrams/weighted-3.svg" width="480" height="424" alt="绿色两行的 es 分别贡献六次、三次，共九次。" /></figure>
<p><strong>再把后两行展开</strong>把绿色两行也按词频恢复，同为两行却能贡献更多次。现在比较的是同一种单位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="weighted-4" title="4 / 4　把词尾附近的另外两条边补齐"><img src="assets/diagrams/weighted-4.svg" width="480" height="424" alt="st 和 t 接词尾都在相同的两个词中各出现一次，加权后同为九次。" /></figure>
<p><strong>把词尾附近的另外两条边补齐</strong>这两个词都以 est 收尾，向右再走一步、两步，仍然各有九次。频数没有告诉你并列时该挑谁。</p>
</div>
</div>
</form>

不加权，两种连接各在两行出现。按词频加权，是 **7 对 9**。可是不能接着断言“`es` 是唯一的第一”。`newest`、`widest` 都以 `est` 结束，`s + t`、`t + 词尾` 也有九次。只凭最大频数，仍然不知道哪一个先合。

### 原文选译 · §3.2，印刷页 1718，Figure 1 后

> 测试时，我们先把词切成字符序列，再应用学到的操作，把字符合并成较大的已知符号。这样可以用于任意词，使符号词表大小固定的网络能够处理开放的词汇。在我们的例子中，训练词汇外的 `lower` 会被切成 `low er·`。

### 编者图解 · 固定大小究竟固定了什么？

可用的符号种类有限，能用它们拼出的字符串却可以继续增长。一个模型能把新词**写出来**，不等于学会了它该怎么**翻译**。还要看网络训练时究竟见到了哪些符号和搭配。

<details>
<summary>读 Table 1：序列变短、种类变少、未知更少，能不能同时拿到？</summary>

原论文表 1 中，前两列数的是德语训练材料里的出现总量和不同符号数，最后一列数的是另一个集合 `newstest2013` 中的未知项。下表为节选和中文重排，`m` 按百万换算。

| 切分 | 训练序列总量 | 训练符号种类 | 测试未知数 |
| --- | ---: | ---: | ---: |
| 不拆词 | 1.00 亿 | 1,750,000 | 1,079 |
| 字符 | 5.50 亿 | 3,000 | 0 |
| 各语言分别学 BPE | 1.12 亿 | 63,000 | 0 |
| 联合学 BPE | 1.11 亿 | 82,000 | 32 |

从整词到分别学的 BPE，序列比原来长约 12%，种类却少了约 96.4%。从纯字符到分别学的 BPE，序列长度只剩约五分之一。两个比较的基线不一样。也不要把表中的 63,000 直接当成下游模型词表大小：作者还排除了一些低频符号。

联合 BPE 为什么还有未知项？一个片段可以在英语端学到，但德语训练材料里没有单独用过。论文 §4.1 脚注 10 说明了这一点。这里的“未知”相对于具体一侧的训练记录，不是说那段文字没有合法编码。

</details>

## 5. 联合 BPE：两边都拼得出人名，为什么还要在意切口？

假如英语一侧把名字的前三个字母和第四个字母合在一起，目标一侧却把第四个字母挪给下一段。每一格都合法，网络要学的对应却不再是简单的一段对一段。

### 原文选译 · §3.2 末，印刷页 1718

> 我们评测了两种应用 BPE 的办法：一种是为源语言和目标语言的词汇分别学习两套独立的编码；另一种是在两套词汇的并集上学习编码，我们把它称为联合 BPE。前者的好处是文本和词表更紧凑，也能更有把握地保证各子词单位曾出现在相应语言的训练文本中；后者则改善源端与目标端切分的一致性。

### 编者图解 · 把 Table 5 的两次切分叠起来

作者处理英俄材料时，先把俄语词汇按 ISO-9 转写成拉丁字母，学习联合规则，再把规则转回西里尔字母使用。下图只用表里附的拉丁转写看边界。竖线是分段，**不是作者标注的词对齐或模型测出的注意力权重**。

<form class="rag-reel" id="joint" tabindex="-1" aria-labelledby="joint-title">
<div class="rag-toolbar">
<strong id="joint-title">Table 5：从 Mirz｜ayeva 到 Mir｜za｜yeva</strong>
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
<figure class="diagram" id="joint-full" title="全图 · 竖线只标切分"><img src="assets/diagrams/joint.svg" width="480" height="398" alt="上排联合切分为 Mir、za、yeva，下排转写为 Mir、za、eva，独立切分却把 z 留在第一格末尾。" /></figure>
<p><strong>竖线只标切分</strong>为了对照，末段画成同样宽。请读框内的字母，不靠颜色推断翻译关系。两边尾部的拼写并不相同。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="joint-1" title="1 / 4　先选两套独立规则"><img src="assets/diagrams/joint-1.svg" width="480" height="398" alt="英语端独立切成 Mirz、ayeva 两段；目标端切分尚未显示。" /></figure>
<p><strong>先选两套独立规则</strong>只看英语，第一段末尾是 z。它跟后面 a 的关系，在切分中已经断开。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="joint-2" title="2 / 4　目标端分成三格"><img src="assets/diagrams/joint-2.svg" width="480" height="398" alt="独立方案下目标端转写切成 Mir、za、eva，z 已在第二格。" /></figure>
<p><strong>目标端分成三格</strong>另一侧的 z 和 a 合在第二格，不属于第一格。两边都没有丢字母，格子的边缘却对不上。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="joint-3" title="3 / 4　只看 z 两侧的边界"><img src="assets/diagrams/joint-3.svg" width="480" height="398" alt="英语端在 z 后断开，俄语转写把 za 放在一格。" /></figure>
<p><strong>只看 z 两侧的边界</strong>上排切口穿过了下排 za 对应的位置。模型仍可能学会这种关系，论文中这个名字也确实译对了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="joint-4" title="4 / 4　改用联合学习的规则"><img src="assets/diagrams/joint-4.svg" width="480" height="398" alt="源端改为 Mir、za、yeva，目标转写仍为 Mir、za、eva，前两段的边缘一致。" /></figure>
<p><strong>改用联合学习的规则</strong>联合学习改变了英语端的切口。这里比较的是表示的一致性，不是在推理时偷看目标译文来决定源文怎么切。</p>
</div>
</div>
</form>

`Mirzayeva` 这一个名字，独立切分的两边虽然错开，系统仍然译对了。这个反例很重要：**切口一致有助于学习，不是翻译正确的必要条件。**

再看表 5 的 `rakfisk`。作者用转写标出，独立 BPE 的结果以 `pra` 而非 `rak` 起头，多出 `p`，少了 `k`。他们追溯到训练材料里的 `p｜rak｜ri｜ti` 和 `pra｜krit｜i`，猜测这种错位让系统学到了错误的对应。联合方案在所举训练对上把边界对齐了。这是作者对特定案例的分析，不能拿一个例子估计总体改进幅度。

## 6. 论文表 2、3：说“罕见词变好”时，能不能把从未见过的词也算赢？

先分清三种说法。**rare** 是训练频率排不进前五万的词；**OOV** 是训练文本里从未出现过的词。两列有重叠，不能相加。**UNK** 则说的是模型词表里没有那一项。见过两次的词也可能被下游词表排除。

下面只看 `newstest2015`、八模型集成的词级 unigram F1。它综合了译出的词有多少猜对、参考中该有的词又找回了多少。WDict 是带后备词典的整词基线；BPE-J90k 是联合学习的子词方案。先看英译德，换到 OOV 那行后，领先的一方还是它吗？

<form class="rag-reel" id="measure" tabindex="-1" aria-labelledby="measure-title">
<div class="rag-toolbar">
<strong id="measure-title">同一对系统，按词频和语种拆开看</strong>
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
<figure class="diagram" id="measure-full" title="全图 · 同色始终表示同一系统"><img src="assets/diagrams/measure.svg" width="480" height="452" alt="英德罕见词中联合 BPE 较高，英德 OOV 则较低。英俄两组都是联合 BPE 较高。" /></figure>
<p><strong>同色始终表示同一系统</strong>每行蓝条是带后备词典的基线，绿条是联合 BPE。每一组都从相同零点起算，长表示 F1 高。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="measure-1" title="1 / 4　先看英译德罕见词"><img src="assets/diagrams/measure-1.svg" width="480" height="452" alt="英德 rare 从 36.8 到 41.8。" /></figure>
<p><strong>先看英译德罕见词</strong>只看第一行，联合 BPE 赢了五个百分点。可它有没有把从未出现过的那些词也译得更好？</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="measure-2" title="2 / 4　只挑没见过的词"><img src="assets/diagrams/measure-2.svg" width="480" height="452" alt="英德 OOV 从 36.8 到 33.6，联合 BPE 反而低了三点二个百分点。" /></figure>
<p><strong>只挑没见过的词</strong>第二行换成英译德 OOV，长短颠倒了。碰到同一套字母写成的名字，后备方案直接复制有时很有效。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="measure-3" title="3 / 4　换成英译俄罕见词"><img src="assets/diagrams/measure-3.svg" width="480" height="452" alt="英俄 rare 从 26.5 到 29.7。" /></figure>
<p><strong>换成英译俄罕见词</strong>第三行换了语言对。不要拿它和第一行的绝对数值判定语言难度，只在同一行比较两种方法。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="measure-4" title="4 / 4　再看英译俄没见过的词"><img src="assets/diagrams/measure-4.svg" width="480" height="452" alt="英俄 OOV 从 6.6 到 18.3，联合 BPE 高出十一点七个百分点。" /></figure>
<p><strong>再看英译俄没见过的词</strong>第四行的方向和第二行相反。需要换文字系统时，照抄的适用范围缩小。数据取自表 2 和表 3，不能把这四组相加。</p>
</div>
</div>
</form>

英译德的罕见词从 36.8% 到 41.8%，提高 **5.0 个百分点**；但只挑从未见过的词，反而从 36.8% 降到 33.6%。英译俄的 OOV 却从 6.6% 到 18.3%，上升 **11.7 个百分点**。论文给出一个解释：未知词里有不少人名。英译德时照抄常常奏效，英译俄却常要改换文字系统。

再换一把尺。摘要说的是**子词模型**相对后备词典基线的最好 BLEU 改进，英译德最高 1.1，英译俄最高 1.3。别把两项都归功于同一个 BPE 模型：英译德的 25.3 来自保留五万常用整词的字符二元组方案，联合 BPE 是 24.7，基线是 24.2。哪种方法最好，连换一列指标都可能改变答案。

<details>
<summary>按原表和 §5.1 复算一次 F1，检查比较条件</summary>

原文以截断的一元词精确率 $P$ 和召回率 $R$ 的调和平均为分数。英译德 OOV 里，WDict 的精确率 60.6%、召回率 26.5%；联合 BPE 为 38.6%、29.8%。用百分数直接算：

$$
F_1=\frac{2PR}{P+R}.
$$

代入分别约为 36.87% 和 33.63%。原表第一项印为 36.8%，正文中的精确率和召回率只显示一位小数，拿这两个舍入后的数回算不能要求末位一致。正文和图按表中原值。能找回更多未知词，不等于综合分就会更高。

论文用 WMT 2015 数据，英德约 420 万对句子，英俄约 260 万对；模型是带注意力的循环编码器—解码器。英德表 2 有 44,085 个目标词，其中 rare 2,900、OOV 1,168；英俄表 3 相应为 55,654、5,442、851。不要把这几列看成互斥类别，也别把单模型和八模型集成混在一起。作者还报告开发集上模型间可有约 1 BLEU 的波动。

联合 BPE 与独立 BPE 的合并次数、下游词表大小也不同。这组实验说明当时的翻译系统可以受益于子词，不是只改变一个开关的严格消融，更没有得出今天所有语言模型的最佳词表规模。

</details>

## 7. tiktoken：先看 `Tea Tea1234567`，哪一个空格进了词里？

换到另一份原件：OpenAI 的 `tiktoken` 0.12.0。这里把编码名也钉住，叫 `o200k_base`。换版本或换编码名，下面的编号不一定还能用。`get_encoding` 按名字找编码，和为某个产品名选择编码是两个不同的问题。

读一个 `Encoding`，先找三样东西：**切块的规则**、**可合并字节串及其优先级**、**特殊标记与专用编号**。第一样就能改变后两步能做什么。

<form class="rag-reel" id="split" tabindex="-1" aria-labelledby="split-title">
<div class="rag-toolbar">
<strong id="split-title">把同一个 Tea 写在两个不同的位置</strong>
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
<figure class="diagram" id="split-full" title="全图 · 第一刀不一定是最后一刀"><img src="assets/diagrams/split.svg" width="480" height="390" alt="分块为 Tea、前带空格的 Tea、123、456、7。对应编号为 127695、40772、7633、19354、22。" /></figure>
<p><strong>第一刀不一定是最后一刀</strong>第一行按输入字符画，中间按正则切块，最后才拿每一块找编号。块宽保持和原文位置一致。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-1" title="1 / 4　先读没有空格的第一块"><img src="assets/diagrams/split-1.svg" width="480" height="390" alt="最左三个字母先形成 Tea，后面的空格仍留在待处理部分。" /></figure>
<p><strong>先读没有空格的第一块</strong>从首字母 T 开始。这一段字母到 a 为止，后面的空格没有并入第一块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-2" title="2 / 4　保住两个词之间的空格"><img src="assets/diagrams/split-2.svg" width="480" height="390" alt="第二块为带一个前导空格的 Tea，与第一块不同。" /></figure>
<p><strong>保住两个词之间的空格</strong>从空格出发的匹配可以把它和后面的字母放在一起。这里并没有删除空格，也没有把两个 Tea 归并成同一个编号。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-3" title="3 / 4　给数字另画边界"><img src="assets/diagrams/split-3.svg" width="480" height="390" alt="数字部分划成 123、456、7，三个块不能再跨界合并。" /></figure>
<p><strong>给数字另画边界</strong>这一版的数字分支一次取一到三位，所以从左边先取三位，再取三位，最后留下一位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="split-4" title="4 / 4　最后才确定编号"><img src="assets/diagrams/split-4.svg" width="480" height="390" alt="五块分别能在这张表里找到一整项，前两项编号不同。" /></figure>
<p><strong>最后才确定编号</strong>查每块的字节，这里恰好五块都是单个词元。换一张表，或者把其中一块换成瓷，就不能照此数格。</p>
</div>
</div>
</form>

`Tea` 和 `□Tea` 看起来只差一个空格。按这个版本的规则，第二个单词可以带上前面的空格，得到另外一块。它们恰好都能在表里整块找到，但一个编号是 127695，另一个是 40772。`□` 只是画出来帮助认空格，不是多塞进去的字符。

数字这一支一次取一到三位，所以七位数先分为 `123`、`456`、`7`。这些块在这份表里恰好各占一格。**正则只划出不能越过的边界，不保证每一块内部只用一格。** “瓷”上就会看到区别。

<details>
<summary>一份实现里的三层名字：为什么 ID 不是字节值？</summary>

`pat_str` 在 Unicode 文本上找块。普通块再转为 UTF-8，交给字节级处理。`mergeable_ranks` 的键是字节串，数值是这套编码里的编号和合并优先级。另有 `special_tokens` 按特殊字符串给出专用编号。教学模块的普通编码例子没有包办生产接口的特殊标记策略。

[笔记的玩具词表](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=learn)故意把单字节的数值和 ID 设得相同，方便计算。这里查公开表，ASCII `A` 的字节数值是 65，单字节 `41`（十六进制）在 `o200k_base` 里的编号却是 **32**；ASCII `a` 的十进制字节值 97 对应编号 **64**。解码一定先查表。

</details>

## 8. 冲突时该听谁的？先合右边两个字母试试

只看普通块 `abac`。词表里明明有开头三字母 `aba`，编号 4216；还有单独的 `c`。写一个“从左边尽量多吃”的程序，加起来两格，解码也能还原。它和官方教学模块描述的编码相同吗？

<form class="rag-reel" id="rank" tabindex="-1" aria-labelledby="rank-title">
<div class="rag-toolbar">
<strong id="rank-title">abac：最低顺位和最长前缀谁说了算？</strong>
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
<figure class="diagram" id="rank-full" title="全图 · 先看右边合成的 ac"><img src="assets/diagrams/rank.svg" width="480" height="408" alt="按顺位先合 ac 再合 ab，输出 378、359；最长前缀会误给 4216、66。" /></figure>
<p><strong>先看右边合成的 ac</strong>各行都按原字母位置对齐。上面三行是学到的切法，最下面红框是另一种能往返、却不合编码规则的结果。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rank-1" title="1 / 5　先列三条相邻边"><img src="assets/diagrams/rank-1.svg" width="480" height="408" alt="ab 顺位 378，ba 顺位 3103，ac 顺位 359。三个候选中 ac 最优先。" /></figure>
<p><strong>先列三条相邻边</strong>框的左右端表示它想占哪两个位置。第三个字母同时被 ba 和 ac 看中。比较的是顺位，不是候选在左边还是右边。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rank-2" title="2 / 5　最右边先合成一格"><img src="assets/diagrams/rank-2.svg" width="480" height="408" alt="合成 ac 后剩 a、b、ac。候选 ab 为 378，候选 bac 为 34060。" /></figure>
<p><strong>最右边先合成一格</strong>第三个字母已经属于 ac。要从 b 向右合，就得拿整个 ac 一起比。因此原来的 ba 不能继续留在候选里。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rank-3" title="3 / 5　再把左边两个字母合好"><img src="assets/diagrams/rank-3.svg" width="480" height="408" alt="ab 的顺位高于 bac，第二次合并后剩 ab 和 ac。" /></figure>
<p><strong>再把左边两个字母合好</strong>378 小于 34060。左边变成整格 ab，右边的 ac 保留。优先合的是右边，最后的编号仍按原文次序排。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rank-4" title="4 / 5　问整串还可不可以合"><img src="assets/diagrams/rank-4.svg" width="480" height="408" alt="把 ab 和 ac 拼起来，整串 abac 没有对应编号，因此停止。" /></figure>
<p><strong>问整串还可不可以合</strong>不能为了再省一格而临时造号。最终结果按从左到右排列，先 378，后 359。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="rank-5" title="5 / 5　把错误的最长前缀切法摆在下面"><img src="assets/diagrams/rank-5.svg" width="480" height="408" alt="另一个合法解码路径是 aba 与 c，它跨过了第三、第四个字母已组成的边界。" /></figure>
<p><strong>把错误的最长前缀切法摆在下面</strong>表里有 aba 不代表编码时能用上它。正确输出和红色输出都是两格，所以检查长度或往返都抓不到这种错。</p>
</div>
</div>
</form>

第一步，眼前只有相邻两块可以拼。`ab` 的顺位是 378，`ba` 是 3103，`ac` 是 359。**数值小的优先**，最右的 `ac` 先占走了第三个字母。此刻从头看，原来构成 `aba` 的第三个字母已经不能单取了。

第二步，再比较 `ab` 的 378 和 `b` 加 `ac` 形成 `bac` 的 34060。前者胜出。最后 `ab` 和 `ac` 拼成的 `abac` 在表里找不到，停止。正确编号是 **378、359**。按最长前缀选出的 **4216、66** 也恰好两格，也能还原。只测长度和解码，会把这个错误放过去。

这里读的是 `_educational.py` 的 `bpe_encode`：每轮只在**当前相邻的两块**中找可用的最低顺位。它不是在给这一段新输入重新做频次统计。`bpe_train` 才是在训练材料的各块里累积计数。课堂小程序把学到的二元组按建立顺序保存，两边共同的要点是不能抛掉优先级；不要把生产编码表里字节串的顺位，误当成任意玩具词表里整数 ID 的大小。

## 9. 现在把 35100 和 115 接起来

按刚才的办法处理“瓷”。三个原始字节里，`E7 93` 能在表中找到，`93 B7` 找不到，三个一起的 `E7 93 B7` 也不在表里。于是第一段合成 35100，末尾 `B7` 单独对应 115。

<form class="rag-reel" id="pieces" tabindex="-1" aria-labelledby="pieces-title">
<div class="rag-toolbar">
<strong id="pieces-title">35100 和 115，先解哪一格？</strong>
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
<figure class="diagram" id="pieces-full" title="全图 · 先查两次表，只解一次文字"><img src="assets/diagrams/pieces.svg" width="480" height="413" alt="上排两格映射为 E7 93 和 B7。两段分别不能独立成字，连起来才是瓷。" /></figure>
<p><strong>先查两次表，只解一次文字</strong>看横线覆盖的宽度。词元边界落在第二和第三字节之间，字的边界却包住了全部三格。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pieces-1" title="1 / 4　先看第一个编号"><img src="assets/diagrams/pieces-1.svg" width="480" height="413" alt="编号 35100 给出 E7 和 93，第三个字节 B7 属于另一个编号。" /></figure>
<p><strong>先看第一个编号</strong>E7 要带两个后续字节。35100 里只带了一个。此时还缺一格，不必急着把它显示成坏字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pieces-2" title="2 / 4　让两段各自结束"><img src="assets/diagrams/pieces-2.svg" width="480" height="413" alt="严格解码 E7 93 缺一个后续字节，单独解码 B7 没有合法首字节。" /></figure>
<p><strong>让两段各自结束</strong>把红线误当作文字的终点。左边没读完，右边又一上来就是后续字节。两次严格解码都不能成功。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pieces-3" title="3 / 4　逐格替换并不能补救"><img src="assets/diagrams/pieces-3.svg" width="480" height="413" alt="每段错误分别替换为 U+FFFD，最终留下两个替换字符。" /></figure>
<p><strong>逐格替换并不能补救</strong>这两次解码都把原字节丢了。把替换后的字符串接起来，已经没有恢复瓷字所需的信息。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pieces-4" title="4 / 4　从原始字节重新开始"><img src="assets/diagrams/pieces-4.svg" width="480" height="413" alt="同一条括号连接 E7、93、B7，完整解码得到 U+74F7，即瓷。" /></figure>
<p><strong>从原始字节重新开始</strong>回到两个编号，把查表得到的字节先接起来，仅对整串做一次 UTF-8 解码。无需改词表，也无需猜字符。</p>
</div>
</div>
</form>

**编号查表得到的是字节，不一定是字。** `E7 93` 是一个三字节字符还缺末尾一格；`B7` 是后续字节，不会自己开头。一起读才合法。若分别解成替换字符，后来再把两段字符串相连，得到的是两个替换字符，已经不可能自动变回原字。

<details>
<summary>读 core.py：选哪一个接口，才能看清这一刀切在哪里？</summary>

- `decode_single_token_bytes`：只查一个编号的字节串。`decode_tokens_bytes` 对一列编号逐项做同样的事，边界还在。
- `decode_bytes`：先得到拼在一起的原始字节。`decode` 接着按 UTF-8 解成字符串；默认 `errors="replace"`，不是原始字节检查。对已知应该无损的整段，可以用严格模式区分错误和原文里本来就有的替换字符。
- `decode_with_offsets`：返回文本和每个 token 对应的起始字符偏移。若一个 token 的开头在某个字符中间，算到包含它的第一个字符。“瓷”单字这两个编号的偏移都是 **0**，而字节起点分别是 **0 和 2**。对无效拼接，本版本这个接口按严格 UTF-8 处理。

反过来，`encode` 收到含孤立代理码点的异常 Python 字符串，会走专门的修复路径。源码注释明确承认这种输入可能无法往返。不要把“正常 Unicode 标量序列能无损还原”扩大到任意内存内容。

</details>

## 10. 同一段字面量，什么时候必须停下来？

假如你正在写一份介绍分词的文档，要把 `<|endoftext|>` 这个例子原样印出来。你是在**谈论**一个结束标记，还是要求读文档的程序就在这里**结束**？光看这串字符，分不出你的意图。

<form class="rag-reel" id="special" tabindex="-1" aria-labelledby="special-title">
<div class="rag-toolbar">
<strong id="special-title">字面上完全一样，接口可以走哪条路？</strong>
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
<figure class="diagram" id="special-full" title="全图 · 三条路只选一条"><img src="assets/diagrams/special.svg" width="480" height="404" alt="文档结束标记可以被默认拒绝、按授权编码为 199999，或作为普通内容切分。" /></figure>
<p><strong>三条路只选一条</strong>同一串符号，意图可能不同。左栏选策略，右栏看返回结果，不是失败后依次自动尝试其他策略。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="special-1" title="1 / 4　先看默认调用"><img src="assets/diagrams/special-1.svg" width="480" height="404" alt="默认 encode 遇到已知但未获允许的特殊字面量，会抛出 ValueError。" /></figure>
<p><strong>先看默认调用</strong>这一条没有产生编号。先要调用方说清，这是控制信息，还是文档里要原样讨论的一段文字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="special-2" title="2 / 4　明确让它作结束标记"><img src="assets/diagrams/special-2.svg" width="480" height="404" alt="第二条路径允许这一项，于是整个标记只得到一个专用编号 199999。" /></figure>
<p><strong>明确让它作结束标记</strong>现在才会把整段认作一个专用 token。上面的默认行为仍是另一种选择，不是先报错再成功。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="special-3" title="3 / 4　也可以只当正文"><img src="assets/diagrams/special-3.svg" width="480" height="404" alt="普通模式按符号、字母、符号切成三个粗块，外框分别是小于号与竖线、竖线与大于号。" /></figure>
<p><strong>也可以只当正文</strong>第三条路没有控制含义。先看正则的三块，每块还要继续进普通编码程序，不能把三个框直接当成三个编号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="special-4" title="4 / 4　比较最终交付物"><img src="assets/diagrams/special-4.svg" width="480" height="404" alt="默认路径没有编号，允许路径有一个专用号，普通路径得到普通编号序列。" /></figure>
<p><strong>比较最终交付物</strong>真正要发控制标记，和要写教程谈论这个标记，不能混用同一种输入约定。普通路径不产生 199999。</p>
</div>
</div>
</form>

选定编码里的 `encode` 默认会检查不允许出现的特殊标记。命中这一项，报错而不是默默赋予控制意义。显式允许该项，才会得到一格 199999。把它当作普通文字交给 `encode_ordinary`，则走普通的切块和字节规则，不会得到这个专用编号。

默认拒绝、明确放行、按正文处理，是**三种接口合同**。并非每个 BPE 都有相同的默认值。不要为了让一份带示例的文档通过，就把所有输入都改成允许一切特殊标记。对照 [A1 的标记和边界约定](#/c/stanford-cs336-2026/lab/a1-basics?v=zh)，要按题目的约定区分正文、分隔符和保留编号。

### 报告 `n_vocab = 200019`，真的能查到 200019 个条目吗？

先不要拿这个数减去 256。看一眼最后一段编号：普通条目连续排到 199997，两个特殊编号却是 199999 和 200018。中间缺了什么？

<form class="rag-reel" id="holes" tabindex="-1" aria-labelledby="holes-title">
<div class="rag-toolbar">
<strong id="holes-title">20 万项，为什么 n_vocab 却多了 19？</strong>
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
<figure class="diagram" id="holes-full" title="全图 · 只数有定义的格子"><img src="assets/diagrams/holes.svg" width="480" height="418" alt="普通条目到 199997 为止。尾部 21 个编号里，只有 199999 和 200018 两个定义了特殊项。" /></figure>
<p><strong>只数有定义的格子</strong>上方蓝条把连续编号收在一起。下方从 199998 到 200018 每号一格，紫色才是真正的专用项，其他格子为空。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="holes-1" title="1 / 4　普通表从零编号"><img src="assets/diagrams/holes-1.svg" width="480" height="418" alt="普通项共 199998 个，末项编号是 199997。下方 21 格待查。" /></figure>
<p><strong>普通表从零编号</strong>最后一个普通 ID 比条目数小一。把普通表看完，接着逐个查末尾这 21 个位置。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="holes-2" title="2 / 4　第一个专用项跳过一格"><img src="assets/diagrams/holes-2.svg" width="480" height="418" alt="199998 没有定义，199999 对应文档结束标记。" /></figure>
<p><strong>第一个专用项跳过一格</strong>在第一行第二格才遇到专用项。仅看最大 ID 已经比数条目多出一个空位。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="holes-3" title="3 / 4　第二个专用项落在最末"><img src="assets/diagrams/holes-3.svg" width="480" height="418" alt="200018 对应提示结束标记，距离 199999 还有一串未使用的编号。" /></figure>
<p><strong>第二个专用项落在最末</strong>最后一个紫格是第二个特殊项。两个专用号之间还隔了 200000 到 200017。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="holes-4" title="4 / 4　把空位也数一次"><img src="assets/diagrams/holes-4.svg" width="480" height="418" alt="尾部共 21 格，紫色 2 格、空号 19 格。普通条目和特殊条目实为 20 万。" /></figure>
<p><strong>把空位也数一次</strong>空号共 1 加 18 个。最大编号加一要容纳它们，逐项数真正有定义的符号时却不能把它们算进去。</p>
</div>
</div>
</form>

0 到 199997 共 **199998** 个普通条目，再加两个特殊条目，实际定义 **200000** 项。`199998` 空着，`200000` 到 `200017` 也空着。19 个空号，正好解释了为什么 `n_vocab` 大了 19。

读 `core.py` 的同名属性就能看清：它为了兼容，返回的是最大编号加一。因此，按原 ID 直接寻址的稠密表至少要能放到 200018 那一行；反过来，一个整数小于 `n_vocab` 并不保证它就是合法 token。若先做了编号重映射，模型的表又要按新约定来算。

## 11. 带着三个反例回到原件

<details>
<summary>只收到了 `E7 93`，该立即显示替换符吗？如果是 `E0 9F` 呢？</summary>

先问输入是否已经结束。`E7 93` 还可以接上 `B7`，流未结束时不要过早丢失这两格。`E0 9F` 在第二格已经违反 §4，不是哪一块读得太短。[回看第二字节的闸门](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=valid)。

</details>

<details>
<summary>一篇实验里 `lower` 既是生词又是训练词，矛盾吗？</summary>

不矛盾。Figure 1 的四个词和 Algorithm 1 的四个词是两套示例。前者拿 `lower` 测试旧规则，后者给 `lower` 两票训练权重。读到生词时，要先找是相对哪份训练词典说的。

</details>

<details>
<summary>两个实现都把 `abac` 编成两格，两个都能往返。只要再核对什么就能分辨？</summary>

按同一个固定版本看编号或逐格的字节。这里需要 `ab｜ac`，不是 `aba｜c`。长度碰巧相同，位置和模型接收的编号都变了。[回放冲突的两条边](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=rank)。

</details>

## 来源、版本与许可

三份材料均作为**编者补充阅读**。2026 L01 讲义提及 Sennrich 等人和 tiktoken，A1 还指向 Algorithm 1；这里选读的节次、规范和代码范围不冒充课程另发的必读清单。原讲的有序执行见[译稿](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=contract)，训练和成本推导见[笔记](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=learn)。

1. François Yergeau，*UTF-8, a transformation format of ISO 10646*，[RFC 3629](https://www.rfc-editor.org/rfc/rfc3629.html)，2003-11，STD 63。重点为 [§3 编码定义](https://www.rfc-editor.org/rfc/rfc3629.html#section-3)、[§4 字节语法](https://www.rfc-editor.org/rfc/rfc3629.html#section-4)，另看 §§1–2 术语、§6 的签名讨论和 §18 使用条件。`U+74F7`、边界反例和位图为编者推演。§4 提醒最终定义仍以 Unicode 标准为准。
2. Rico Sennrich、Barry Haddow、Alexandra Birch，[*Neural Machine Translation of Rare Words with Subword Units*](https://aclanthology.org/P16-1162/)，ACL 2016，Berlin，pp.1715–1725，DOI [10.18653/v1/P16-1162](https://doi.org/10.18653/v1/P16-1162)。用 [ACL 定版](https://aclanthology.org/P16-1162.pdf)阅读摘要至 §6：pp.1715–1717 任务和假设；[pp.1717–1718](https://aclanthology.org/P16-1162.pdf#page=3) §3.2、Algorithm 1、Figure 1、脚注 3–5；[pp.1719–1722](https://aclanthology.org/P16-1162.pdf#page=5) §§4–5、表 1–3、图 2–3；[pp.1722–1723](https://aclanthology.org/P16-1162.pdf#page=8) §5.2 表 4–5 和 §6。讲义链接的 2015 是预印本时间，不是这里的出版年。© 2016 Association for Computational Linguistics；据 [ACL 许可说明](https://aclanthology.org/faq/copyright/)采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。标为“原文选译”的三处由本站节选、译为中文并统一符号排版；表中数据和词例按原表重排，图解另绘，解释和反例为编者所加。没有转载论文原图，未复现训练。
3. OpenAI，[tiktoken 0.12.0](https://github.com/openai/tiktoken/tree/97e49cbadd500b5cc9dbb51a486f0b42e6701bee)，[README](https://github.com/openai/tiktoken/blob/97e49cbadd500b5cc9dbb51a486f0b42e6701bee/README.md)、[教学实现](https://github.com/openai/tiktoken/blob/97e49cbadd500b5cc9dbb51a486f0b42e6701bee/tiktoken/_educational.py#L12) 的普通块编码、训练与解码、[core.py](https://github.com/openai/tiktoken/blob/97e49cbadd500b5cc9dbb51a486f0b42e6701bee/tiktoken/core.py) 的 `Encoding` 初始化、编码、解码、偏移与 `n_vocab`、[o200k_base 定义](https://github.com/openai/tiktoken/blob/97e49cbadd500b5cc9dbb51a486f0b42e6701bee/tiktoken_ext/openai_public.py#L95)及其[官方编码表](https://openaipublic.blob.core.windows.net/encodings/o200k_base.tiktoken)。这是[固定讲义的依赖锁](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/uv.lock#L1544)所列版本，不由此反推授课当天的安装环境。代码及随附文档为 [MIT](https://github.com/openai/tiktoken/blob/97e49cbadd500b5cc9dbb51a486f0b42e6701bee/LICENSE)，© 2022 OpenAI, Shantanu Jain。数例按定义与词表复算，未移植生产实现，不分发词表。

<details>
<summary>RFC 3629 §18 要求随附的版权与使用条件</summary>

Copyright (C) The Internet Society (2003). All Rights Reserved.

This document and translations of it may be copied and furnished to others, and derivative works that comment on or otherwise explain it or assist in its implementation may be prepared, copied, published and distributed, in whole or in part, without restriction of any kind, provided that the above copyright notice and this paragraph are included on all such copies and derivative works. However, this document itself may not be modified in any way, such as by removing the copyright notice or references to the Internet Society or other Internet organizations, except as needed for the purpose of developing Internet standards in which case the procedures for copyrights defined in the Internet Standards process must be followed, or as required to translate it into languages other than English.

</details>
