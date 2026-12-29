---
title: 分词：两张词表都把五格压到两格，换个字呢？
source: Percy Liang · Stanford CS336 Spring 2026 · L01 Overview, Tokenization；当季 A1 v26.0.3 §2
video: Stanford Online · JuoVZkPBiKk · 79:22
license: 标签机、反例、图解和推导为编者自拟。原讲、论文与软件归各自作者。
status: 以同一批标签比较可逆性、覆盖、成本和模型分数。数字是可手算的微例，不是实际模型的训练或计时结果。
---

# 分词：两张词表都把五格压到两格，换个字呢？

**标签机只收四个编号。`abab瓷` 和 `abab茶`，它却都登记成了 `abab`。**

仓库用前四个字母标批次，最后一个字写品类。机器原先一个字节发一个编号，超过四个就截掉。现在两箱货的编号完全相同。把没见过的品类统称为“未知”，能帮收货人把两箱分开吗？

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

<form class="rag-reel" id="slots" tabindex="-1" aria-labelledby="slots-title">
<div class="rag-toolbar">
<strong id="slots-title">两张不同的标签，为什么收到了同一串编号？</strong>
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
<figure class="diagram" id="slots-full" title="全图 · 找出唯一有用的差别"><img src="assets/diagrams/slots.svg" width="480" height="396" alt="两条七字节标签的前四格相同；若只取前四格，两条都变成 abab。" /></figure>
<p><strong>找出唯一有用的差别</strong>虚线是四格上限。蓝色是批次。如果机器只取它左边的内容，收到的还有什么能区分两箱货？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slots-1" title="1 / 4　先按字数看"><img src="assets/diagrams/slots-1.svg" width="480" height="396" alt="两行各有四个拉丁字母，末尾分别是瓷和茶，共五个码点。" /></figure>
<p><strong>先按字数看</strong>先看最右边的大格。两个品类都只写一个汉字，按码点数却已经超了一格。格宽暂时按底下要用的字节数分配。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slots-2" title="2 / 4　展开末字的字节"><img src="assets/diagrams/slots-2.svg" width="480" height="396" alt="瓷展开为 E7 93 B7，茶展开为 E8 8C B6，前四个字节一样。" /></figure>
<p><strong>展开末字的字节</strong>字母 a、b 各写一个字节。末字各要三个。机器一个字节占一格，这才是它实际要面对的两行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slots-3" title="3 / 4　把上限放回去"><img src="assets/diagrams/slots-3.svg" width="480" height="396" alt="截断线划在第四个字母后面，两个汉字的全部字节都被删去。" /></figure>
<p><strong>把上限放回去</strong>问题不在于解码器不够聪明。两份输入到这里已经相同，再好的解码器也不能知道原来是哪一箱。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slots-4" title="4 / 4　改成一个未知项？"><img src="assets/diagrams/slots-4.svg" width="480" height="396" alt="瓷和茶都指向同一个 UNK，仍然没有区分。" /></figure>
<p><strong>改成一个未知项？</strong>即便额外给一个未知项留座，只要两个字都替换成同一个编号，信息还是没了。应该想办法压缩前面重复的部分。</p>
</div>
</div>
</form>

不行。哪怕另给“未知”留出一个位置，只要两个成品编号串完全一样，收货人就不可能靠它还原两份不同的原文。**先要求每张标签都能照原样读回，再问能不能塞进四格。** 这里的四格只装标签内容，不计起止标记。截断是机器的错误处理，不是分词器理应做的事。

## 1. 一个字为什么能占三格，也能和别的字共用一格？

把一张标签放到三把尺子旁边。

| 数的是什么 | `abab瓷` 在这把尺子上是什么样 | 个数 |
| --- | --- | ---: |
| 文本里的码点 | `a`、`b`、`a`、`b`、`瓷` | 5 |
| UTF-8 字节，以下用十六进制写 | `61 62 61 62 E7 93 B7` | 7 |
| 假如给整个 `abab` 一个编号 | `abab`、`E7`、`93`、`B7` | 4 |

最后一行的一格叫一个**词元（token）**。它可以是一串字母，也可以只是一个字的一部分。模型接收的是表示这格的整数 **ID**。一张把编号和内容对应起来的表，叫**词表**。一个编号能代表什么，得查它自己的表。

这跟 Unicode 的码点编号是两套系统。比如“瓷”的码点是 `U+74F7`，却要写成三个 UTF-8 字节。即便有一天我们给这三个字节合起来配了编号 257，也不能把 257 交给 `chr` 期待它吐出“瓷”。[跟着资料里的三格填入二进制位](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=utf8)，就能亲手把 `74F7` 变成 `E7 93 B7`。

**分词器**做两件事：编码把文字切成格、换成编号，解码查表把编号还原成内容。要的是**往返一致**，不能擅自改掉大小写、连续空白、行尾换行。原讲在 [65:06–68:29](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=greeting) 让一次实际运行走完了这两条路。

<details>
<summary>把往返写成一个等式：为什么还能有两种合法切法？</summary>

用 $s$ 表示支持范围里的原文，$E$ 表示编码，$D$ 表示解码。需要的是

$$
D(E(s))=s.
$$

假如 $E(s_1)=E(s_2)$，给两边做同一个解码就会得到 $s_1=s_2$。反过来看，开头那种把不同标签变成相同编号串的办法一定不合格。把未知词都映射到 `UNK` 也是同一种丢失。

不过，若词表既有 `ab` 又有 `a` 和 `b`，一格 `ab` 和两格 `a`、`b` 可以解码成同一段文字。编码器只需按约定选其中一条路。对任意编号串 $u$，不一定有 $E(D(u))=u$；甚至不一定能严格解成合法文本。声明输入范围和错误策略，与固定编码规则同样重要。

还要分清“人眼看到的一个字形”和“一个码点”。比如 `é` 可以是一个码点，也可以是 `e` 后跟一个组合重音。即便显示接近，原始字节也不同。若系统做了归一化，只能对归一化后的输入声称往返，不能保证原始形式不变。

</details>

### 既然格子金贵，干吗不把整张标签编成一个号？

仓库要是永远只收两种固定标签，这个办法很好。真实的文本不是这样。明天来的可能是新批次，也可能是某种第一次见的货。每个新串都占一行，词表就越长越稀；不增加行，又得面对未知词。

反过来，给 0 到 255 的每个字节都留一行，只要原文能用 UTF-8 表示，就能拼出来。代价也很明确：一张标签要七个位置。直接按码点切是五个位置，也还超了；想覆盖很多文字，还得给大量罕见码点留空间。

这时有一个更有用的问题：**有没有一些局部片段，在过去反复出现，又可能在明天的标签里出现？**

## 2. 两次添加词表项的机会，第二次该给谁？

用一张旧标签 `ababx` 练习。先把它当成一个允许合并的整块。为了方便心算，约定初始 256 行用字节的十进制值作编号，`a` 是 97，`b` 是 98，`x` 是 120。这里只允许再加两行，不设特殊编号。

在相邻两格之间划一条短线。哪种连接出现得最多？合并后，原来那些线还都在吗？

<form class="rag-reel" id="learn" tabindex="-1" aria-labelledby="learn-title">
<div class="rag-toolbar">
<strong id="learn-title">在 ababx 上做两次合并</strong>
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
<figure class="diagram" id="learn-full" title="全图 · 两条路在第三行分开"><img src="assets/diagrams/learn.svg" width="480" height="406" alt="首轮两处 ab 合成 256 后，第二轮可以走向 abab 和 x，或者 ab 和 abx。" /></figure>
<p><strong>两条路在第三行分开</strong>先看上面同一条原文，下面是两种可能的训练结果。两套词表都只增加两行。它们为什么没学出相同的 257？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="learn-1" title="1 / 5　五格只有四条相邻边"><img src="assets/diagrams/learn-1.svg" width="480" height="406" alt="依次是 ab、ba、ab、bx，两个 ab 分别在开头和第三格起。" /></figure>
<p><strong>五格只有四条相邻边</strong>从左往右把两两相邻的格子读出来。没有首尾相接那条边。两个黄色括号标的是同一种组合。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="learn-2" title="2 / 5　一个新号用在两处"><img src="assets/diagrams/learn-2.svg" width="480" height="406" alt="两个 ab 分别变为 256，最后的 x 不动。" /></figure>
<p><strong>一个新号用在两处</strong>登记 256 的内容是 ab。两个独立位置可以复用同一个新号。第二行现在只有三格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="learn-3" title="3 / 5　重新统计剩下的边"><img src="assets/diagrams/learn-3.svg" width="480" height="406" alt="绿色括号连两个 ab，紫色括号连后一个 ab 和 x，二者各一次。" /></figure>
<p><strong>重新统计剩下的边</strong>绿色、紫色两对都包含中间那个 ab。它们一样常见，可这一轮只给增加一个条目，得做选择。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="learn-4" title="4 / 5　甲取先遇到的一对"><img src="assets/diagrams/learn-4.svg" width="480" height="406" alt="甲合并左边两个 ab，输出 abab 和 x。" /></figure>
<p><strong>甲取先遇到的一对</strong>先遇到 ab 加 ab。四个原字节合成 257，末尾 x 还是 120。旧标签现在占两格。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="learn-5" title="5 / 5　回到分叉，改走乙"><img src="assets/diagrams/learn-5.svg" width="480" height="406" alt="乙合并后一个 ab 与 x，输出 ab 和 abx，与甲同为两格。" /></figure>
<p><strong>回到分叉，改走乙</strong>乙也从第二行的三格出发，并没有在甲的结果上继续合。它给 257 登记的是 abx，输出 256 和 257。</p>
</div>
</div>
</form>

这就是**字节级的字节对编码**（byte-level BPE）在训练时做的事。先数当前有多少对相邻的格子，挑出现次数最多的一对，给它们拼起来的内容分配一个新编号。把所有不重叠的对应位置都换掉，再回到新序列上数下一轮。

第一轮，`ab` 出现两次，`ba` 和 `bx` 各一次。加一行 `256 → ab`，两处都能用它。现在是 `ab｜ab｜x`。请别继续在原来的五个字母里找 `ba`；中间那个 `b` 已经在别的格子里了。

**第二轮有两个不同的最高频对，各出现一次。** 比一比两种处理：

| 词表 | 第二条规则 | 257 代表的内容 | 旧标签的输出 |
| --- | --- | --- | --- |
| 甲，取先遇到的一对 | `ab` + `ab` | `abab` | `257, 120` |
| 乙，取字节串二元组中字典序较大的一对 | `ab` + `x` | `abx` | `256, 257` |

两张表都是 258 行，旧标签都从五格降到两格。可是 257 在两张表里已经不是同一件东西。把乙输出的两个编号交给甲解码，会得到 **`ababab`**，连原来的 `x` 也不见了。

[课堂 73:17–74:01 的并列第一](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=ties)取扫描时先遇到的一对。固定 A1 §2.4 要求按**两段字节串组成的有序对**取字典序较大者。本例比较的首段恰好都是 `ab`，第二段 `x` 大于 `ab`，所以按这个规则选乙。不要按 token 编号的大小选，也不要先拼串再比较。

<details>
<summary>第一次合并时，五个字节具体去了哪里？</summary>

<figure class="diagram" id="one-merge" title="第一轮单独看：一行新词表项，两个替换位置"><img src="assets/tokenization-tradeoff.svg" width="720" height="530" alt="原有五个字节 97、98、97、98、120，替换后为 256、256、120。词表从 256 行增至 257 行。" /></figure>

用 $v(k)$ 表示编号 $k$ 对应的字节串。新编号 $c$ 替换相邻的 $a,b$ 时，只要登记

$$
v(c)=v(a)\Vert v(b),
$$

其中 $\Vert$ 就是把右边那串接在左边之后。每次替换前后，对应区间展开的字节完全一样，区间外又没动。对每轮重复这个论证，最后仍能还原初始字节流。这个不变量没有说过哪一种合并更好。

基础 256 行全部保留。若新增 $M$ 个不同条目，另预留 $S$ 个不同且不重叠的特殊条目，实际条目数是 $256+M+S$。这还不是说编号一定连续。对照[资料里有空号的真实编码表](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=holes)。

</details>

## 3. 两条线都命中，为何只能换一次？

把批次前缀临时换成 `aaa`。从第一格向右看，找到 `aa`；从第二格向右看，又找到 `aa`。有人于是从原长度 3 里减去 2，断言合完只剩一个位置。先看看第二个 `a` 被分给了谁。

<form class="rag-reel" id="overlap" tabindex="-1" aria-labelledby="overlap-title">
<div class="rag-toolbar">
<strong id="overlap-title">三个 a 可以同时变成两个 aa 吗？</strong>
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
<figure class="diagram" id="overlap-full" title="全图 · 先找共享位置"><img src="assets/diagrams/overlap.svg" width="480" height="372" alt="两个窗口共用中间的 a，按从左到右的约定只合前两个。" /></figure>
<p><strong>先找共享位置</strong>括号数的是命中位置，下面的大格才是实际替换。要检查的不是新序列够不够短，而是展开后有没有多一个字母。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="overlap-1" title="1 / 4　把窗口放在开头"><img src="assets/diagrams/overlap-1.svg" width="480" height="372" alt="第一对 a 占第 1 和第 2 格。" /></figure>
<p><strong>把窗口放在开头</strong>绿色括号连着第一个和第二个 a。计数先记一次，此时还没有改原串。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="overlap-2" title="2 / 4　右移一格再看"><img src="assets/diagrams/overlap-2.svg" width="480" height="372" alt="第二个窗口占第 2、3 格；若两个都换，展开成四个 a。" /></figure>
<p><strong>右移一格再看</strong>第二次计数没错，错的是把它也当成能同时执行的替换。红色两格其实是同一个输入位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="overlap-3" title="3 / 4　只执行左边那一次"><img src="assets/diagrams/overlap-3.svg" width="480" height="372" alt="前两格合成 aa，第二个候选不再完整。" /></figure>
<p><strong>只执行左边那一次</strong>按从左往右的约定，先把前两个 a 写成新格。紫色候选失去了它要用的左端，不能再执行。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="overlap-4" title="4 / 4　核对新格覆盖的范围"><img src="assets/diagrams/overlap-4.svg" width="480" height="372" alt="新格只覆盖前两位，第三个 a 仍单独保留。" /></figure>
<p><strong>核对新格覆盖的范围</strong>大格只代表两个原字母，右边保留一个。合起来还是原来的三个 a，词元数是二，不是一。</p>
</div>
</div>
</form>

**统计时窗口可以重叠，替换时原来的格子不能用两遍。** 按从左到右非重叠替换，`aaa` 变成 `aa｜a`。若硬把两次命中都换掉，两个 `aa` 一展开就是四个 `a`。再试 `aaaa`，有三个窗口，两次实际替换。原始相邻频数不等于本轮必然缩短的格数。

<details>
<summary>如果训练材料里很多标签相同，能不能只数一遍？</summary>

能，但要保留出现次数。假设三个彼此独立的 `ababx` 都是完整块，一块有两处 `ab`，三块共贡献六次。把它们存成一行再乘三，与逐块统计一致；把三块去重后权重丢掉，就只剩两次。不能把前一块末尾的 `x` 与后一块开头的 `a` 再多算一对。

一般地，$f(w)$ 是块 $w$ 的频次，$n_w(p)$ 是候选对 $p$ 在该块**当前分段**内的出现数。总计数为

$$
C(p)=\sum_w f(w)\,n_w(p).
$$

为了加速，可以只重看本轮合并改变了哪些相邻关系。原来跨过合并位置的旧边要扣掉，新条目与左右邻居组成的新边要加上；相邻的两次替换还有共享边。先拿保留完整重数的手算结果当参照，再比较优化版。见[资料：词典只占一行，为什么要贡献六票](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=weighted)。

</details>

## 4. 新标签来了，能不能临时挑一个更省的切法？

回到新标签 `abab瓷`。两张表原来都能把 `ababx` 压成两格。**不许再加条目，也不许重新训练。先猜哪张表能过四格限制。**

<form class="rag-reel" id="transfer" tabindex="-1" aria-labelledby="transfer-title">
<div class="rag-toolbar">
<strong id="transfer-title">把两套旧规则用到 abab瓷 上</strong>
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
<figure class="diagram" id="transfer-full" title="全图 · 看红线外还有没有格子"><img src="assets/diagrams/transfer.svg" width="480" height="410" alt="上方两行按原字节对齐。下方改按编号计位置，甲用四格，乙最后一格在红线以外。" /></figure>
<p><strong>看红线外还有没有格子</strong>上面看同一串字节怎么切，下面每个编号一格。末字两张表都没学过。胜负其实发生在那四个很普通的字母上。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="transfer-1" title="1 / 5　先给新标签拆包"><img src="assets/diagrams/transfer-1.svg" width="480" height="410" alt="七字节从左到右为 61、62、61、62、E7、93、B7，前四格以字母显示。" /></figure>
<p><strong>先给新标签拆包</strong>这次不统计哪些组合频繁，只看已登记的规则。两张表都认得前面两段 ab。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="transfer-2" title="2 / 5　先用共同的第一条规则"><img src="assets/diagrams/transfer-2.svg" width="480" height="410" alt="两处 ab 合成两格，后面保留三个独立字节。" /></figure>
<p><strong>先用共同的第一条规则</strong>现在还要五格。甲准备找连续两个 ab，乙准备找一个 ab 后面紧跟 x。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="transfer-3" title="3 / 5　甲把前四个字母合成一格"><img src="assets/diagrams/transfer-3.svg" width="480" height="410" alt="甲的编号依次为 257、231、147、183，全部在红线以内。" /></figure>
<p><strong>甲把前四个字母合成一格</strong>甲的 257 代表 abab。下方改按 ID 占用的格数画，后三个字节换成十进制编号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="transfer-4" title="4 / 5　乙找不到 x"><img src="assets/diagrams/transfer-4.svg" width="480" height="410" alt="乙的前缀占两个 256，最后的 183 落在四格上限之外。" /></figure>
<p><strong>乙找不到 x</strong>乙不能凭空借甲那条规则。第五格并非坏字节，只是机器没有位置收它。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="transfer-5" title="5 / 5　看甲怎样读回品类"><img src="assets/diagrams/transfer-5.svg" width="480" height="410" alt="括号圈出甲的三个末尾编号，它们的字节一起构成瓷。" /></figure>
<p><strong>看甲怎样读回品类</strong>查表展开 257 得到 abab，再把 231、147、183 一起读回瓷。若乙把第五格丢掉，尾部就少了一个后续字节。</p>
</div>
</div>
</form>

甲可以。第一轮两处 `ab` 都变成 256，第二轮甲把连在一起的两个 256 换成 257。尾部的 `E7 93 B7` 没有任何可用合并，仍是三个基础字节。甲发出 `257, 231, 147, 183`，刚好四个编号。乙在这里找不到 `ab` 后接 `x` 的位置，只能发 `256, 256, 231, 147, 183`，要五格。

换成 `abab茶`，同样的前缀，后面三个字节变为 `E8 8C B6`。甲给出 `257, 232, 140, 182`。这一次，两箱货终于不会混了。**甲没学过“瓷”和“茶”，也不妨碍它把两者的区别保留下来。**

训练决定有哪些合并、谁先谁后；编码在新文本上遵循已经固定的优先级；解码只查每一格到底装了哪些字节。三者不能颠倒。模型已经按特定的 ID 含义学了一套输入和输出权重，不能等到发货时再给 257 换个意思。[课堂在 75:22–76:07 换了一个新句子](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=fox)。想检查“见到最长的就用”为什么也会错，试试[真实词表里的 `abac`](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=rank)。

### 三个尾部编号都合法，却各自解不出一个字

甲解码时，先把四项展开成字节，得到 `61 62 61 62 E7 93 B7`，再解一次 UTF-8。若每读一项就立刻当完整文字解，`E7` 只说自己要领着两个后续字节，单独拿出来根本还不是一个字。先写入替换符再拼接，丢掉的字节不会回来。

原文编码后的输出应该能无损读回。模型却可能生成任意编号串，甚至只生成 `231` 就停了。显示层如何处理坏数据要另有约定，不能把“最后能显示出点什么”当成无损的证据。参见[资料里“瓷”的真实两格拆分](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=pieces)。

## 5. 同样一条标签，分两次读进来，为什么多了一格？

程序员想省内存，每次只读一小段。第一批恰好读到 `ab`，第二批读到 `ab瓷`。两批各自编码完直接接起来，字节都没丢。是不是和一次读完整条标签等价？

<form class="rag-reel" id="cuts" tabindex="-1" aria-labelledby="cuts-title">
<div class="rag-toolbar">
<strong id="cuts-title">读到块尾，能把最后一个 token 立刻交出去吗？</strong>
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
<figure class="diagram" id="cuts-full" title="全图 · 同一串字节，两种长度"><img src="assets/diagrams/cuts.svg" width="480" height="397" alt="中排两个 ab 紧挨边界，末排没有这条硬边界，前四个字母合成一格。" /></figure>
<p><strong>同一串字节，两种长度</strong>横向仍然按原字节对齐。先数中间的框，再数最下面的框。每一行都能还原原文，为什么差一个位置？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cuts-1" title="1 / 4　读到第一批的末尾"><img src="assets/diagrams/cuts-1.svg" width="480" height="397" alt="第一批只拿到 ab，后面的五字节还没到。" /></figure>
<p><strong>读到第一批的末尾</strong>上方给你看整条标签，机器目前只拿到了虚线左侧。这时 ab 可以合并，但还不能断言它就是最终的第一格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cuts-2" title="2 / 4　把每批当作完整记录"><img src="assets/diagrams/cuts-2.svg" width="480" height="397" alt="两个 ab 被红线隔开，各自完成编码，剩下五格。" /></figure>
<p><strong>把每批当作完整记录</strong>立即交卷，第二批也只能单独做一次 ab。两个 256 虽然挨在输出里，编码过程已经结束了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cuts-3" title="3 / 4　如果只是缓冲区边缘"><img src="assets/diagrams/cuts-3.svg" width="480" height="397" alt="下一批到齐后恢复接缝，两处 ab 再合成 abab，得到四格。" /></figure>
<p><strong>如果只是缓冲区边缘</strong>同一条记录不能被读取方式改写。保住可能继续合并的尾部，下一段到达时就能用上甲的 257。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cuts-4" title="4 / 4　如果是协议规定的边界"><img src="assets/diagrams/cuts-4.svg" width="480" height="397" alt="紫线把两条独立记录隔开，左边一格，右边四格，合计五格。" /></figure>
<p><strong>如果是协议规定的边界</strong>换一个条件：协议本来就不许两边合。此时必须把两个 ab 分开。不能把临时缓冲区和真正的记录边界一概而论。</p>
</div>
</div>
</form>

甲对整条编码时，两个 `ab` 相邻，能再合成 `abab`。两段各自交卷，边界上的那次合并没做，结果虽然能往返，却多用了一个位置。**只做往返测试，查不出这个错误。**

再换一种情况。如果协议本来就规定两段是独立记录，不允许跨边界合并，五格恰好是正确答案。先回答“这条线是谁画的”：

- **读取缓冲区的边缘**只是机器一次取了多少数据，正常情况下不该改变同一条输入的编码。流式处理要保留可能受后文影响的部分，不能一读到块尾就认定整块都可以交付。
- **预分词边界**是编码规约的一部分。先按约定把正文分成粗块，块内再做 BPE。改动这个规约，训练时的计数和之后的切分都可能改变。
- **特殊标记**可能表示一份文档的结束。控制标记与正文里为了举例而写出的同一串符号，是否具有同样的权限？必须由接口明确决定。看[资料中同一段字面量的三种处理](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=special)。

[原讲 76:07–77:29](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=practical) 用速度引出分块和特殊标记。这里的 `ab` 边界是为了比较两个合同特意画的，不是说 A1 的正则会把 `abab瓷` 从中间切开。

## 6. 省了三个位置，要拿多少东西去换？

现在比较**纯字节表**和**甲表**。原文都用 `abab瓷`，固定同一台模型的其他尺寸。前者七格，后者四格。先把“省”拆开看。

<form class="rag-reel" id="cost" tabindex="-1" aria-labelledby="cost-title">
<div class="rag-toolbar">
<strong id="cost-title">位置少了，模型的哪张表却变大了？</strong>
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
<figure class="diagram" id="cost-full" title="全图 · 三角形和输入表分开数"><img src="assets/diagrams/cost.svg" width="480" height="408" alt="纯字节表有 28 个可见位置对，甲表只有 10 对；输入表由 256 行变成 258 行。" /></figure>
<p><strong>三角形和输入表分开数</strong>上方每个小方格是一对可以交互的位置。下方另算输入表。两块橙色的 +8 表示新增的两行权重，不是位置之间的连线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cost-1" title="1 / 4　先把原文长度固定"><img src="assets/diagrams/cost-1.svg" width="480" height="408" alt="左边七个位置，右边四个位置，原文均为七字节。" /></figure>
<p><strong>先把原文长度固定</strong>七个原始字节没变。甲用四格装完，平均每格 1.75 字节。下一步让每个位置各占一行和一列。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cost-2" title="2 / 4　把所有位置两两配起来"><img src="assets/diagrams/cost-2.svg" width="480" height="408" alt="完整的七乘七方阵与四乘四方阵，分别有 49 和 16 格。" /></figure>
<p><strong>把所有位置两两配起来</strong>先不管能不能看未来。两边都把自身也算进去。标成橙色的是将来要遮住的位置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cost-3" title="3 / 4　再去掉不能看的未来"><img src="assets/diagrams/cost-3.svg" width="480" height="408" alt="矩阵只保留下三角和对角线，左侧 28 对，右侧 10 对。" /></figure>
<p><strong>再去掉不能看的未来</strong>从第一行开始数，有一格、两格、三格……不用把完整方阵直接除以二，对角线还在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cost-4" title="4 / 4　改数输入表的行"><img src="assets/diagrams/cost-4.svg" width="480" height="408" alt="两边每行都是八个数，甲多两行，一共多十六个权重。" /></figure>
<p><strong>改数输入表的行</strong>看下面的两条横框。每增加一个编号，需要让模型知道如何表示它。位置变少和词表变大，可以同时发生。</p>
</div>
</div>
</form>

在原文有几字节这件事上，双方都是 7。每个 token 平均承载的原始字节数，纯字节表是 1，甲表是 **7 ÷ 4 = 1.75**。这就是本讲说的压缩率。它不等于磁盘文件压缩了 1.75 倍。甲表的最大编号是 257，一个字节已经装不下它，还要把词表和规则带到收货端。

另一笔省在位置上。假设每格可以读自己和前面所有格。七格从第一行到最后一行，允许的配对数依次是 1 到 7，相加是 28。四格只有 1 到 4，相加是 10。这个量变小，对长序列往往很有价值。

付出的代价在词表上。每多一行，模型就得知道怎样读它、又该给它打多少分。拿一层极小的输入表，每行放 8 个数。由 256 行增到 258 行，光输入表就多了 16 个权重。如果新增的一行只代表某个从不再来的旧标签，下次一点也省不下来。

<details>
<summary>复算输入表、全词表打分和注意力：哪一项才随长度平方变化？</summary>

$B$ 是原文的 UTF-8 字节数，$T$ 是模型位置数，$V$ 是词表行数，$d$ 是一格的特征数。对非空输入，压缩率 $r=B/T$。空串同样要能按约定往返；若编码也为空，$0/0$ 没有定义，不能随手填成 0 或 1。

假设输入与输出权重共享、每个输入位置都计算完整词表分数、不计偏置，只数投影里的乘法：

| 数量 | 纯字节，7 格、256 行 | 甲，4 格、258 行 |
| --- | ---: | ---: |
| 表中权重 $Vd$ | 2,048 | 2,064 |
| 输出分数 $TV$ | 1,792 | 1,032 |
| 输出投影乘法数 $TdV$ | 14,336 | 8,256 |
| 一头的完整位置方阵 $T^2$ | 49 | 16 |
| 含自身的因果配对 $T(T+1)/2$ | 28 | 10 |

若输出矩阵不共享，另加一份 $dV$ 权重；共享能少存一份，不能免掉输出打分。表中“允许配对”也不等于某个 kernel 真执行了几次乘法。对固定原文，若 $r$ 翻倍，$T$ 减半，**完整方阵**的大小变为四分之一。三角形另有线性项；前馈、投影、读写和设备利用率又各有自己的变化。没有哪一行能单独推出端到端加速倍数。

如果固定的反而是每个批次装四格，而不是每次读同一段原文，那么方阵大小根本没变，变的是能看到多少原文。进一步看[课堂的算力与搬运例子 35:53–40:25](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=flops)和[下一讲的资源核算](#/c/stanford-cs336-2026/lec/lec02?v=notes)。

</details>

### 一份中间结果，为什么要付两次运费？

继续用甲表的四个位置，各带八个数。让它们依次经过两次逐元素计算，每次出来的形状都不变。假如每个数占两个字节，整张表就占 **64 字节**。第一段算完，把结果写回显存；第二段要用，又得从显存读进来。能不能让第二段在片上就拿到结果？

<form class="rag-reel" id="traffic" tabindex="-1" aria-labelledby="traffic-title">
<div class="rag-toolbar">
<strong id="traffic-title">两次计算之间，数据要跑多远？</strong>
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
<figure class="diagram" id="traffic-full" title="全图 · 数清穿过显存接口的次数"><img src="assets/diagrams/traffic.svg" width="480" height="427" alt="四个位置各有八个两字节数。一组 64 字节。分开做需四组传输，融合做只需两组。" /></figure>
<p><strong>数清穿过显存接口的次数</strong>上面是同一张标签的四个位置。下面每个有名字的方块表示全组数经过一次显存接口。绿色箭头经过的是片上通道。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="traffic-1" title="1 / 4　先运行第一段"><img src="assets/diagrams/traffic-1.svg" width="480" height="427" alt="读输入 64 字节，写中间结果 64 字节。" /></figure>
<p><strong>先运行第一段</strong>每个位置下面有八个小格。四组八个数，共三十二个。第一段读这一批，再写出同样大小的一批。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="traffic-2" title="2 / 4　第二段还得读回来"><img src="assets/diagrams/traffic-2.svg" width="480" height="427" alt="新增中间结果读回和最终输出，分开执行共 256 字节。" /></figure>
<p><strong>第二段还得读回来</strong>两块橙色表示同一份中间值，一写一读，两次都计费。还没有算任何额外参数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="traffic-3" title="3 / 4　把两段放到一起"><img src="assets/diagrams/traffic-3.svg" width="480" height="427" alt="融合这行保留首尾两次传输，共 128 字节。" /></figure>
<p><strong>把两段放到一起</strong>第一段的结果仍然得算，但第二段现在直接在片上拿走。外面的显存不再负责中转。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="traffic-4" title="4 / 4　算节省量，不报加速倍数"><img src="assets/diagrams/traffic-4.svg" width="480" height="427" alt="从 256 减到 128 字节，少掉两次各 64 字节的搬运。" /></figure>
<p><strong>算节省量，不报加速倍数</strong>这里把跨接口读写减了一半。若本来就耗在算术上，省下这些往返，实际时间也可能几乎不变。</p>
</div>
</div>
</form>

分开做，读输入、写中间结果、读中间结果、写输出，合计 **256 字节**。合成一次执行，头尾两次不能省，中间两次可以省，剩 **128 字节**。这里假设中间结果只给下一段用，放得下，不需要另行保存，也没有缓存替我们省掉读写。若别处也要用它，得把账补回来。对照[译稿 38:33–40:25 的算子融合](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=fusion)。

<details>
<summary>明明省了一半搬运，为什么连理想用时的下界都可能不变？</summary>

设想一台机器，每拍至多搬 32 字节，至多做 80 次运算，两项能重叠。若这两段总共需要 800 次运算，不论是否融合，光算术就至少要十拍。分别算两道下界，取更大者：

- 分开：至少 $\max(256/32,800/80)=10$ 拍；
- 融合：至少 $\max(128/32,800/80)=10$ 拍。

改成只做 320 次运算，两个下界才变成八拍和四拍。**下界不是实测时间。** 这里借用假想的机器刻度拆开两个限制，不代表课堂设备。融合也可能增加寄存器压力、减少同时能跑的工作。

</details>

## 7. 困惑度 2 赢了 3，为什么整张标签反而更难猜？

现在不问传输，问模型给这张标签多大把握。为了能手算，设有一个相同的起始条件，从第一个内容 token 起全部计分，不加结束标记。模型按已经读过的编号，一个位置一个位置地给下一格分配概率。假设：

- 纯字节模型猜七次，每次给实际下一格的概率都是二分之一；
- 用甲表的模型猜四次，每次给实际下一格的概率都是三分之一。

逐格看，前者每一步都更有把握。**把每一步都猜对的概率呢？**

<form class="rag-reel" id="score" tabindex="-1" aria-labelledby="score-title">
<div class="rag-toolbar">
<strong id="score-title">每一步都更好猜，全部猜对也更容易吗？</strong>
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
<figure class="diagram" id="score-full" title="全图 · 先看每格，再看整条路"><img src="assets/diagrams/score.svg" width="480" height="396" alt="七个二分之一相乘得 1/128，四个三分之一相乘得 1/81；各自总信息量是 7 和约 6.34 比特。" /></figure>
<p><strong>先看每格，再看整条路</strong>两边始终在给同一张标签的指定编码打分。格内是当步给正确项的概率，下方是到这一刻的累乘结果。横条按总比特数画，越短越好。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="score-1" title="1 / 4　两边各走第一步"><img src="assets/diagrams/score-1.svg" width="480" height="396" alt="两个模型的首个目标分别获得二分之一、三分之一概率。" /></figure>
<p><strong>两边各走第一步</strong>上排猜的是第一个字节，下排猜的是整个 abab。只看数字，二分之一较大；要猜的对象却不一样。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="score-2" title="2 / 4　各走到第四步"><img src="assets/diagrams/score-2.svg" width="480" height="396" alt="上排累乘为 1/16 还剩三格，下排累乘为 1/81 已到终点。" /></figure>
<p><strong>各走到第四步</strong>这时候就收工，上排只走到了批次末尾。它还欠我们整个品类。下排已经把完整标签都算完了。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="score-3" title="3 / 4　把漏掉的三步补齐"><img src="assets/diagrams/score-3.svg" width="480" height="396" alt="上排再乘三次二分之一，概率降为 1/128，低于下排 1/81。" /></figure>
<p><strong>把漏掉的三步补齐</strong>上排之前的结果再除以八。现在才是两条完整路径的比较。分子同为一，分母小的反而比较大。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="score-4" title="4 / 4　换成同一种长度单位"><img src="assets/diagrams/score-4.svg" width="480" height="396" alt="两条按总比特数画的横条长度分别为 7 和约 6.34，均应除以原文七字节。" /></figure>
<p><strong>换成同一种长度单位</strong>两条路径分别约需 7 和 6.34 比特。再除以同一个七字节，得到每字节 1 和约 0.906 比特。不是除以各自不同的格数。</p>
</div>
</div>
</form>

七次都沿着正确的编号走，纯字节一条路径的概率是 **1/128**；甲表一条路径是 **1/81**，反而更高。两个模型的每词元困惑度（PPL）分别为 2、3。比较单位已经变了。换一套分词器，不该把这两个 PPL 直接拿来排模型高下。

<details>
<summary>为什么不是把概率相加？把两次预测换成同一把尺子。</summary>

$t$ 表示第几格，$x_{<t}$ 是此前所有格。给出相同起始条件，每一路的分数由条件概率相乘，不需要假设各格独立。把概率换成以 2 为底的负对数后，就可以逐格相加：

$$
L=-\log_2\prod_{t=1}^{T}p(x_t\mid x_{<t})
=-\sum_{t=1}^{T}\log_2 p(x_t\mid x_{<t}).
$$

$L$ 是这条编码路径的总比特数。平均到每个 token 再取 2 的幂，得到困惑度。平均到每个原始字节，则是每字节比特数（BPB）。

$$
\mathrm{PPL}=2^{L/T},\qquad
\mathrm{BPB}=\frac{L}{B}=\frac{\log_2\mathrm{PPL}}{r}.
$$

纯字节：$L=7$，每字节 1 bit。甲表：$L=4\log_2 3\approx6.340$，除以同样的 7 字节，约 **0.906 bit/byte**。这是相同原文上两条指定编码路径的比较；若不同编号串能解码成同一原文，一条路径的分数并不是所有这些路径的概率之和。若要比完整可变长消息的概率，还要统一如何结束消息。

实测还要固定原始文本、预处理、边界、可用的原文上下文、截断与哪些位置参与计分。把超长标签截掉、把难词改成 `UNK`，可能让数值变漂亮，却已经换了题目。参见[概率与语言建模](#/c/stanford-cs336-2026/lec/bridge02?v=notes)及[译稿 53:29–56:41 的评测目的](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=evaluate)。

</details>

### 第三个答案明明就在输入里，怎样才不算作弊？

把“每步只知道过去”落到训练时的四个位置上。目标是 `257、231、147、183`，现在要考第三格 `147`。如果第三个输入也填 `147`，只准读到自己这一列有用吗？把输入错开一格就够了吗？

<form class="rag-reel" id="predict" tabindex="-1" aria-labelledby="predict-title">
<div class="rag-toolbar">
<strong id="predict-title">把第三个答案藏好，为什么要做两件事？</strong>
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
<figure class="diagram" id="predict-full" title="全图 · 从第三行读"><img src="assets/diagrams/predict.svg" width="480" height="434" alt="四行要猜 257、231、147、183。猜 147 时只能看到起点、257 和 231。" /></figure>
<p><strong>从第三行读</strong>蓝色是送进去的四格，左边是要猜的值。每一行只把能读到的值填进表里。第三行不该出现 147。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="predict-1" title="1 / 5　先看一个会作弊的摆法"><img src="assets/diagrams/predict-1.svg" width="480" height="434" alt="第三个输入和目标都是 147，即便不看未来也能直接抄。" /></figure>
<p><strong>先看一个会作弊的摆法</strong>先只看第三行。哪怕挡住右侧第四列，只要把原文原封不动喂进去，自己这一格已经把答案说出来了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="predict-2" title="2 / 5　给输入腾出一个起点"><img src="assets/diagrams/predict-2.svg" width="480" height="434" alt="四个输入变成起点、257、231、147，第三列变成 231。" /></figure>
<p><strong>给输入腾出一个起点</strong>把整行输入往右错一格，最右边的 183 只当目标。若仍只看前三列，已经见不到 147。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="predict-3" title="3 / 5　放开往右看的权限"><img src="assets/diagrams/predict-3.svg" width="480" height="434" alt="第三行能从第四个输入位置读到 147。" /></figure>
<p><strong>放开往右看的权限</strong>并行算四个位置时，第四列的输入也已经放好了。只做错位、却不阻止往右看，第三行就能从那里找到答案。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="predict-4" title="4 / 5　把未来的列挡住"><img src="assets/diagrams/predict-4.svg" width="480" height="434" alt="第三行的第四列被遮住，只保留起点、257、231。" /></figure>
<p><strong>把未来的列挡住</strong>对第三行而言，第一个不知道的编号正是 147。绿色三格是这一行可以读到的信息。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="predict-5" title="5 / 5　四行一起算"><img src="assets/diagrams/predict-5.svg" width="480" height="434" alt="可见区呈下三角，四行合计十个允许位置。" /></figure>
<p><strong>四行一起算</strong>第四行允许读到 147，因为它现在要猜的是 183。可见的是本列和此前各列；各行的目标仍在左边，不是输入的一部分。</p>
</div>
</div>
</form>

两个条件缺一不可。**先错位**：把同一个起始条件放在最左边，输入改成 `起点、257、231、147`。**再遮住未来**：在预测第三格时，第四列的 `147` 也不能读。本来要学的是“已知前面两个编号，第三个是什么”，放开一处就能变成抄答案。

这是[译稿 32:17–33:46 的训练回路](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=train)的一个自拟检查。四行可以并行算，不代表生成时能提前知道后面的字。图里的起点代表给定条件，不是把原标签改成五个内容词元，也没给小词表偷偷添一条规则。

## 8. 到底选甲还是乙？先说哪一箱不能漏

最后换一批没参与选规则的标签：三张 `abx`，一张 `abab瓷`。仍然只许每张占四个位置。甲有 `abab` 这一整格，乙有 `abx` 这一整格。**只看总格数，谁赢？要求一张都不截，谁赢？**

<form class="rag-reel" id="batch" tabindex="-1" aria-labelledby="batch-title">
<div class="rag-toolbar">
<strong id="batch-title">少用两格，为什么反倒有一箱不能交付？</strong>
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
<figure class="diagram" id="batch-full" title="全图 · 总量和单条上限，分别看"><img src="assets/diagrams/batch.svg" width="480" height="408" alt="甲表各条为 2、2、2、4，乙表为 1、1、1、5；最后一条乙超过四格。" /></figure>
<p><strong>总量和单条上限，分别看</strong>一个实心框代表一个编号，虚框是没有用掉的余量。先把两列实心框分别相加，再沿每一行看红线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="batch-1" title="1 / 4　前三张全是 abx"><img src="assets/diagrams/batch-1.svg" width="480" height="408" alt="前三行甲各两格，乙各一格。" /></figure>
<p><strong>前三张全是 abx</strong>甲会合 ab，后面还要单独留 x。乙的 257 恰好就是 abx。三张短标签让乙领先了三格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="batch-2" title="2 / 4　把长标签交给甲"><img src="assets/diagrams/batch-2.svg" width="480" height="408" alt="第四行甲的四个位置全部填满，甲累计十格。" /></figure>
<p><strong>把长标签交给甲</strong>甲用一个位置放 abab，三个放瓷。前三张的六格再加上这四格，整批十格。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="batch-3" title="3 / 4　把长标签交给乙"><img src="assets/diagrams/batch-3.svg" width="480" height="408" alt="乙第四行需要五格，总共八格，比甲少两格。" /></figure>
<p><strong>把长标签交给乙</strong>乙把前缀拆成两个 ab，后面同样要三格。只算整批合计，乙仍然更短。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="batch-4" title="4 / 4　放回每张的上限"><img src="assets/diagrams/batch-4.svg" width="480" height="408" alt="两列第四格之后都画出红线，只有乙末行的一格在线外。" /></figure>
<p><strong>放回每张的上限</strong>前三张空出来的位置不能借给第四张。乙的总用量很好看，可这里的合同写的是每张至多四格。</p>
</div>
</div>
</form>

甲共十格，乙只要八格。原始数据都是十六字节，合起来的压缩率是甲 1.6、乙 2。按整批用量，乙胜。可是乙第四张要五格。如果四格限制不能改，而且不能丢货，在这个小对照里得选甲。

这也是课程导论里那个大问题的缩小版。给定限制，想要的“好”究竟是什么？分词决定模型看见哪些格，系统决定处理它们要等多久，数据让某些片段反复出现，评测决定你会不会注意到那箱漏掉的货。**能原样读回、平均更短、模型预测更准、机器实际更快，要分别拿证据。**

小算例可以说明机制，不能代替真实语料上的判断。换成多语文本、源代码或者长文，频繁片段会变，连最值得优化的那部分计算也会变。[原讲 05:43–09:15](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=shares) 用不同规模的模型说明了为什么不能照搬小实验的收益。

### 做一次能解释的比较

| 想知道什么 | 固定什么 | 先看哪种失败 |
| --- | --- | --- |
| 会不会丢字 | 原始字节、空白、特殊标记规则 | 换一个尾字会不会得到相同编号串？ |
| 编码是不是可复现 | 训练数据、词表、合并次序、预分词与同频规则 | 换读取块大小，编号是否悄悄变了？ |
| 新资料是否装得下 | 隔离的评测集、每条上限 | 哪种语言、哪一类稀有词先超限？不要只看均值。 |
| 训练和服务是否更好 | 相同计分协议，分清固定字节、token、运算或用时哪一种预算 | 是否少算了难样本？是否只是把开销转移到了输出层？ |

先在小例子上锁定正确结果，再在同一份材料上分别量读取、切块、合并与模型耗时。用评测集参与词表训练，然后把压缩率当成泛化结果，已经泄漏了分布信息。做 [A1 实验](#/c/stanford-cs336-2026/lab/a1-basics?v=guide) 时，把这些问题变成自己的测试；按课程 AI 规则亲自写实现和榜单实验。

## 9. 把四张标签交给整条训练线

### 三张一样的标签，到底算一张还是三张？

先把单条上限放宽到五格，两套表都能交货。假如收到的三张 `abx` 来自三笔真实订单，三次都得处理。假如是爬网页时把同一个页面抓了三遍，却可能只想保留一份。**去掉重复之前，先说你要代表谁。**

<form class="rag-reel" id="mixture" tabindex="-1" aria-labelledby="mixture-title">
<div class="rag-toolbar">
<strong id="mixture-title">短标签多一张，和长标签多一张</strong>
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
<figure class="diagram" id="mixture-full" title="全图 · 先看构成，再看总数"><img src="assets/diagrams/mixture.svg" width="480" height="440" alt="三短一长时甲乙各用 10、8 格；两短两长各 12 格；一短三长各 14、16 格。每类只算一次则各 6 格。" /></figure>
<p><strong>先看构成，再看总数</strong>左边一块是一张标签，右边每一小格才是一个编号。竖着看三行，哪套表更省，取决于这批货里什么更多。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="mixture-1" title="1 / 4　沿用之前的四张"><img src="assets/diagrams/mixture-1.svg" width="480" height="440" alt="三张短标签、一张长标签，甲用十格，乙用八格。" /></figure>
<p><strong>沿用之前的四张</strong>这次都能放下五格，先只算总量。蓝色短标签多，乙把每张短标签压成一格，领先两格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="mixture-2" title="2 / 4　把一张短的换成长的"><img src="assets/diagrams/mixture-2.svg" width="480" height="440" alt="第二行改成各两张，甲乙都用十二格。" /></figure>
<p><strong>把一张短的换成长的</strong>对甲，一次替换由二变四，多花两格。对乙，由一变五，多花四格。两格优势正好消失。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="mixture-3" title="3 / 4　再换一张"><img src="assets/diagrams/mixture-3.svg" width="480" height="440" alt="第三行只剩一张短的，甲十四格，乙十六格。" /></figure>
<p><strong>再换一张</strong>再换一次，乙又比甲多付两格，排序倒过来了。没有增删词表项，变的只是来货。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="mixture-4" title="4 / 4　现在只留两种写法各一张"><img src="assets/diagrams/mixture-4.svg" width="480" height="440" alt="第四行有一张短的和一张长的，两套表用量都是六格。" /></figure>
<p><strong>现在只留两种写法各一张</strong>去重后的清单在问每种写法各来一次会怎样，不再反映原来一批的频率。不能把总数六和八直接比。</p>
</div>
</div>
</form>

长标签每多一张、短标签每少一张，甲多花两格，乙多花四格。两短两长就打平，再换一次，甲反超。去重到每种只剩一张，也会打平。它回答的是“每一种写法各算一次”，不再是“每一笔订单都算一次”。参见[译稿 58:18–60:21 的去重和配比](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=curate)。

<details>
<summary>用一个式子找到翻转点。若只允许四格，这个式子还够吗？</summary>

设四张里有 $k$ 张长标签，余下的都是短标签。甲共 $2(4-k)+4k=8+2k$ 格；乙共 $(4-k)+5k=4+4k$ 格。甲减乙得 $4-2k$，恰在 $k=2$ 时为零。

若恢复四格硬上限，只要 $k>0$，乙就至少漏掉一张。式子仍能算出**完整保留时需要的**总数，却回答不了有没有资格参加比较。

</details>

### 预算变为四倍，参数和训练量能各变为几倍？

现在固定甲表，拿三短一长的十个位置当作一批的**计量单位**。新材料也按同样的长度结构来数，不拿这四张验收样本反复训练。先假设训练一个 300 万参数的稠密模型，读两千批的量。只把参数翻倍，预算不动，还能读完吗？

<form class="rag-reel" id="spend" tabindex="-1" aria-labelledby="spend-title">
<div class="rag-toolbar">
<strong id="spend-title">同样的计算预算，能买几个参数、读几张标签？</strong>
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
<figure class="diagram" id="spend-full" title="全图 · 分别数两个矩形"><img src="assets/diagrams/spend.svg" width="480" height="439" alt="绿色四格加蓝色四格是六百万参数读四万词元；绿色加紫色是一千二百万参数读两万词元。" /></figure>
<p><strong>分别数两个矩形</strong>纵向每行增加三百万参数，横向每列增加一万训练词元。先选蓝色或紫色之一，再数它和绿色合起来的面积。不能把两种方案相加。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="spend-1" title="1 / 5　先算一份旧预算"><img src="assets/diagrams/spend-1.svg" width="480" height="439" alt="第一行两格，三百万参数乘二万训练词元。" /></figure>
<p><strong>先算一份旧预算</strong>暂时让每张短标签和长标签的比例保持不变。每批十个内容词元，读两万词元相当于两千批的量。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="spend-2" title="2 / 5　只把参数翻倍"><img src="assets/diagrams/spend-2.svg" width="480" height="439" alt="再添一行，二乘二成四格，超过原预算两格。" /></figure>
<p><strong>只把参数翻倍</strong>相同的两万训练词元，每个都要经过更多参数。红色一行是超出的部分，不是还能免费多读的数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="spend-3" title="3 / 5　把训练量砍半"><img src="assets/diagrams/spend-3.svg" width="480" height="439" alt="留下第一列的两个格子，六百万参数读一万词元。" /></figure>
<p><strong>把训练量砍半</strong>把横向缩短一半，回到两格预算。现在只能读一千批的量。相同预算可以对应不同的模型和数据组合。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="spend-4" title="4 / 5　把最初的两条边各翻倍"><img src="assets/diagrams/spend-4.svg" width="480" height="439" alt="两行四列，六百万参数读四万词元，共八格。" /></figure>
<p><strong>把最初的两条边各翻倍</strong>回到第一步的三百万乘两万。两边各乘二，面积就是原来的四倍。目标预算允许读四千批的量。</p>
</div>
<div class="rag-step" style="--at:20s">
<figure class="diagram" id="spend-5" title="5 / 5　同样八格，把预算调给参数"><img src="assets/diagrams/spend-5.svg" width="480" height="439" alt="四行两列，一千二百万参数读二万词元，也是八格。" /></figure>
<p><strong>同样八格，把预算调给参数</strong>若只有两千批不同的材料，又不许重读，上一种配置吃不满预算。这种配置能用完。哪一种损失低，面积却回答不了。</p>
</div>
</div>
</form>

先照[译稿 35:53–36:54 的粗估](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=flops)，训练消耗与**参数量乘读过的词元数**成正比。参数翻倍，同一预算就只够读一千批。若预算改为原来的四倍，可以让参数和训练量都翻倍；也能维持训练量，把参数量增至原来的四倍。

现在添个限制：只有两千批不同的合格材料，而且不许重读。第一种放大方案连数据都凑不齐。若允许重读，运算量好算，第二遍学习的收益却不能按第一次照抄。

<details>
<summary>把图里的小格换成 FLOPs。为什么同面积的矩形还要真的做实验？</summary>

设 $N$ 是参数量，$D$ 是训练读过的词元数。用粗估 $C\approx6ND$，每一小格对应 $6\times3\times10^6\times10^4=1.8\times10^{11}$ 次浮点运算。初始预算两小格，即 $3.6\times10^{11}$；目标预算八小格，即 $1.44\times10^{12}$。

| 参数 | 读过的词元 | 批次当量 | 预算格数 |
| --- | ---: | ---: | ---: |
| 300 万 | 2 万 | 2,000 | 2 |
| 600 万 | 1 万 | 1,000 | 2 |
| 600 万 | 4 万 | 4,000 | 8 |
| 1,200 万 | 2 万 | 2,000 | 8 |

这只是账本，忽略了小模型中可能很显著的输出层、注意力随长度变化的额外开销等细节。$D$ 算的是实际处理量，重读也计费，并非去重后的库存。图中只算内容词元，不计打包填充和额外控制项。

在几个负担得起的预算下，分别比较同一预算内不同长宽的矩形；保持数据组成、验证集和计分口径可比，找各自损失较低的点。再留一个稍大的预算不参与拟合，检查外推。**算得出两种方案同价，算不出哪种损失更低。** 真实课程示例见[译稿 45:10–51:10 的配方和等计算量实验](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=isoflop)。

</details>

### 验货单现在才到，能给现在的模型记成绩吗？

最后换成一个生成任务。给出订单，让模型抄回 `abab瓷`。验货程序只比较完整字节：全对得 1，漏字得 0。旧版模型独立试答四次，验货很慢，另一批更早回来的结果已让模型更新了。现在看到 `1、0、0、0`，这张均分四分之一的单子该贴给谁？

<form class="rag-reel" id="receipt" tabindex="-1" aria-labelledby="receipt-title">
<div class="rag-toolbar">
<strong id="receipt-title">得分回来了，评的是哪次试答？</strong>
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
<figure class="diagram" id="receipt-full" title="全图 · 沿着生成端找版本"><img src="assets/diagrams/receipt.svg" width="480" height="440" alt="旧版的四个结果一对三错，回来时训练端已更新。下排用四份等概率空间表示新版成功概率四分之三。" /></figure>
<p><strong>沿着生成端找版本</strong>上半图横着看先后，下半图分清蓝色那批实际结果和紫色的假设概率。等验货用的时间不会改变是谁出的答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="receipt-1" title="1 / 4　先记住生成者"><img src="assets/diagrams/receipt-1.svg" width="480" height="440" alt="旧版负责四次试答，结果尚未返回。" /></figure>
<p><strong>先记住生成者</strong>同一张标签独立试答四次。此时就把模型版本、输入和答复绑在一起。还没有判分。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="receipt-2" title="2 / 4　另一批先回来"><img src="assets/diagrams/receipt-2.svg" width="480" height="440" alt="在旧答复等验货的同时，别的批次已把参数更新成新版。" /></figure>
<p><strong>另一批先回来</strong>训练端等到另一批结果就先更新了。旧版答复没有重写，拿到回执的人却已经在用新版。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="receipt-3" title="3 / 4　把实际回执放在旧版下"><img src="assets/diagrams/receipt-3.svg" width="480" height="440" alt="旧版四条答复各得 1、0、0、0，均分四分之一。" /></figure>
<p><strong>把实际回执放在旧版下</strong>第一个答复完整，另外三个都漏字。收件时间属于现在，答卷属于之前。新版在这批里一次也没答过。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="receipt-4" title="4 / 4　把新版的假设单独画"><img src="assets/diagrams/receipt-4.svg" width="480" height="440" alt="紫色三格代表假设的成功概率 3/4，而非三次已经发生的成功。" /></figure>
<p><strong>把新版的假设单独画</strong>四个等大的区间里，有三个对应完整答复，这是我们为新版设的概率。即使旧版那批回执刚到，也不能把它当成新版实测。</p>
</div>
</div>
</form>

试答的是旧版。**收件时间不是生成时间。** 图下排另设新版每次成功的概率为四分之三，用四块等大的概率区间画出来，不是说已经测了四次新版。眼下这四次没有一次是新版答的。

<details>
<summary>把“小样本会波动”和“样本来自另一版”分开</summary>

假定旧版的真实成功概率是四分之一。重复很多次，旧版平均分才会趋近四分之一；某四次恰好答对一次并不能反推出这个真实概率。即使拿到无数条旧版答卷，估计得再准，也不会自动变成新版四分之三的期望分。

记录生成时的模型版本、输入和输出；若只想测当前能力，固定题目让当前版本重新答。若要用旧轨迹训练，还得检查算法允许怎样的版本差和采样条件。让两端互相等，可能浪费算力；允许它们各自往前走，又要处理答复过时的问题。对照[译稿 61:19–62:54 的生成端与训练端](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=lag)。

</details>

## 10. 换掉一个条件，再自己判断

<details>
<summary>把“瓷”换成“中”，只寄 `A中`。按码点和字节分别是多少字节每格？</summary>

`A中` 是两个码点，UTF-8 十进制字节为 `65, 228, 184, 173`。按码点是 4 ÷ 2 = 2，按字节是 4 ÷ 4 = 1。Python 的 `len` 用在字符串上数的是码点，不能直接当分子。

</details>

<details>
<summary>两个编号都能表示同一串字节，较大的那个会不会更有语义？</summary>

编号是索引，不是语义的度量。只要词表、相关模型权重和所有用编号的地方一致地重排，单纯换号并不会获得更多语义。反过来，只换词表不换模型，就会出现[把乙的 257 当成甲的 257](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=learn)那样的错误。

</details>

<details>
<summary>把四格上限提高到五格，仍只要求整批占用尽量少，改选哪一张表？</summary>

乙。最后一张五格也能装下，前面三张仍各占一格，总共八格。这个回答只对这四条、这两套表和这个目标成立。复查[逐条而非平均的判定](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=batch)。

</details>

<details>
<summary>第一轮只新增了 `ab`，给 `ababx` 计费时要算几格？如果换成 `aaa` 呢？</summary>

`ababx` 为三格，压缩率 5/3。`aaa` 中没有 `ab`，仍然是三格。只有另给 `aa` 一条规则，才会缩成两格。看到重复不等于有权合并。[回放重叠窗口](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=overlap)。

</details>

<details>
<summary>实测每格平均字节数翻倍，能承诺下次训练只花四分之一的时间吗？</summary>

不能。还得问是不是相同原文、有没有因此少算位置，瓶颈在位置两两配对、线性层、输出词表还是搬运。固定输入格数时，节省可能体现为一次读到了更多文字，而非少花时间。[再分一次成本](#/c/stanford-cs336-2026/lec/lec01?v=notes&section=cost)。

</details>

## 按问题回到原讲

标题按本讲字幕的话题边界取整到秒；点击问题会落在译稿相应的执行事件附近。画面抽样和字幕是两条时间线。片首 00:00–00:05、片末 79:17–79:22 没有对应讲述，内部空隙在译稿页尾列出。

| 讲述区间 | 可以带回课堂的问题 |
| --- | --- |
| 00:05–03:24 | [为什么已经有旧录像，还要重新组织第三次课？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=staff) |
| 03:24–11:37 | [换到前沿规模，哪些判断带得走？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=shares) |
| 11:37–17:33 | [有权重为什么仍然复现不了训练？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=open) |
| 17:33–20:04 | [长轨迹对模型提出什么要求？讲义又如何单步执行？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=agent) |
| 20:04–27:16 | [本机和课程算力分别测什么？AI 辅助到哪一步？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=workflow) |
| 27:16–35:53 | [可变分块跟模型结构、训练稳定性怎样牵连？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=atoms) |
| 35:53–45:10 | [为什么可以少搬一次，却不能少做一次运算？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=fusion) |
| 45:10–53:29 | [最大规模只能试一次，先做哪些小实验？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=recipe) |
| 53:29–60:21 | [为什么收集数据之前要决定怎么考？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=evaluate) |
| 60:21–65:06 | [让模型先试答，为什么会收到旧版本的数据？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=lag) |
| 65:06–68:29 | [八个编号怎样还原二十字节？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=greeting) |
| 68:29–71:58 | [按码点、按字节、按词，分别会超出什么限制？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=points) |
| 71:58–75:22 | [四对同频时，为什么选 th？最后一个空格在哪儿？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=ties) |
| 75:22–77:29 | [换新句子以后，还要再统计频率吗？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=fox) |
| 77:29–79:17 | [如果不再单独分词，模型仍需做到哪两件事？](#/c/stanford-cs336-2026/lec/lec01?v=draft&section=end) |

## 来源与延伸阅读

- Percy Liang，[Stanford CS336 Spring 2026 课表](https://cs336.stanford.edu/)第 1 讲，2026-03-30；[固定讲义源码](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_01.py)第 65–123、235–316、483–758 行和[官方运行记录](https://cs336.stanford.edu/lectures/?trace=lecture_01&amp;step=480)。时间来自 Stanford Online 本届英文字幕，不是上一届播放列表或代码行号的换算；预览和疑词见[逐段译稿](#/c/stanford-cs336-2026/lec/lec01?v=draft)。
- [A1 v26.0.3](https://github.com/stanford-cs336/assignment1-basics/blob/a158843b20107949f1a8d7df1b05cd33b9166712/cs336_assignment1_basics.pdf)，§§2.4–2.6：预分词、同频、特殊标记、流式编码与解码要求。题目和资源边界见[实验说明](#/c/stanford-cs336-2026/lab/a1-basics?v=zh)。
- `ababx`、`abab瓷`、`abab茶`、`abx`、`aaa`、`A中`，四格限制、权重数和假设概率都是编者例子。它们不使用现成模型的编号。课堂之外的 RFC 3629、Sennrich 等人和 tiktoken 的版本、原文位置、许可与局限，集中在[本讲资料](#/c/stanford-cs336-2026/lec/lec01?v=materials)。
