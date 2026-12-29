---
title: 多模态连接方式：让模型读一张小票
source: Percy Liang，Stanford CS336 Spring 2026 L17；Radford 等，CLIP v1；Liu 等，Visual Instruction Tuning v2。文献与适用范围见页底。
license: 收据、算例、图解和推导为编者原创。论文授权与第三方材料分开处理。
status: 编者专题，非独立课堂。分数和向量为手算设定，不是模型实测；L17 时间按原讲英文字幕定位，不是换页时刻。
---

# 多模态连接方式：让模型读一张小票

**取餐号 18，合计 12 元。** 你问「合计多少元？」系统回答「18」，还给了它 75% 的概率。

先别急着把照片拍清楚。假如屏幕上只有「合计 18 元」和「合计 17 元」两个按钮，**你拿着原件，能点对吗？**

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

<form class="rag-reel" id="missing-total" tabindex="-1" aria-labelledby="missing-total-title">
<div class="rag-toolbar">
<strong id="missing-total-title">明明是 12，为什么会有七成五的把握选错？</strong>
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
<figure class="diagram" id="missing-total-full" title="少了一个按钮"><img src="assets/missing-total.svg" width="480" height="406" alt="同一张甲票，18 和 17 分别占 3 份和 1 份。补进占 8 份的 12 后，18 从四分之三降到四分之一。" /></figure>
<p><strong>少了一个按钮</strong>上面看小票，下面看两次候选。先不改图、不改原来的分数，只补一个按钮。猜猜 18 还能占几成。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="missing-total-1" title="1 / 4　先看题目要哪一行"><img src="assets/missing-total-1.svg" width="480" height="406" alt="甲票上排是取餐号 18，下排才是合计 12。箭头指向下排。" /></figure>
<p><strong>先看题目要哪一行</strong>两个数字都确实印在纸上。找到一个数字，和找到题目问的那个数字，是两件事。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="missing-total-2" title="2 / 4　现在只能二选一"><img src="assets/missing-total-2.svg" width="480" height="406" alt="18 的横条占三份，17 占一份，两个候选里没有 12。" /></figure>
<p><strong>现在只能二选一</strong>这里把匹配分数取指数后的量叫「份」。先给 18 三份、17 一份。这一排根本没有正确按钮。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="missing-total-3" title="3 / 4　把四份分完"><img src="assets/missing-total-3.svg" width="480" height="406" alt="四格色带三格给 18、一格给 17，18 占 75%。" /></figure>
<p><strong>把四份分完</strong>把每项除以总份数，得到 3/4 和 1/4。75% 是在这两个选项里分到的份额，不是核对票面后的正确率。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="missing-total-4" title="4 / 4　让 12 也参加"><img src="assets/missing-total-4.svg" width="480" height="406" alt="12 增加八份，色带变成三比一比八，12 占三分之二，18 只占四分之一。" /></figure>
<p><strong>让 12 也参加</strong>原来的三份和一份都没动。分母从 4 变成 12。补全候选给了模型答对的机会，并不保证真答案总能排第一。</p>
</div>
</div>
</form>

换一张票就可能换一个金额。要做的是从固定菜单里**选一句话**，还是让语言模型根据图片**写出几个字**？这会决定图片走哪条路、错误从哪里传回来。

## 1. 沿着数字走，先找图片和文字第一次碰面的地方

把一张小票暂时看作上下两块。视觉编码器把每块变成一排数，叫作一格**视觉特征**。它也可以把整张图概括成一排数。第一种表示还留着两个位置；第二种只有一个。即便每排一样长，交给下一步的东西也不同。

<form class="rag-reel" id="connector-shapes" tabindex="-1" aria-labelledby="connector-shapes-title">
<div class="rag-toolbar">
<strong id="connector-shapes-title">同一张小票，交出去的是分数、两格特征，还是一次读取的结果？</strong>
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
<figure class="diagram" id="connector-shapes-full" title="只看出口的形状"><img src="assets/connector-shapes.svg" width="480" height="406" alt="双塔把两批整图和整句向量变成配对表；逐格投影保留 P 个位置再接 T 格文字；单头交叉读取把 P 列汇成 R 行。" /></figure>
<p><strong>只看出口的形状</strong>蓝色是视觉位置，紫色是文字，绿色是结果。把一条路从左读到右：最后留下的有多少行？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="connector-shapes-1" title="1 / 4　各读各的，最后打分"><img src="assets/connector-shapes-1.svg" width="480" height="406" alt="图像和文字各压成一个向量；两张票对两句话产生二乘二配对表。" /></figure>
<p><strong>各读各的，最后打分</strong>两座塔分别读图和读整句话，最后才比较。表里每个数对应一对图文；没有一格负责续写下一个字。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="connector-shapes-2" title="2 / 4　把两格图接到文字旁"><img src="assets/connector-shapes-2.svg" width="480" height="406" alt="两个视觉位置各经同一个 W 变宽，再和两个文字位置排成四格。" /></figure>
<p><strong>把两格图接到文字旁</strong>逐位置投影只改每格放多少个数。随后四格进同一个语言模型，问题可以借助前面的图预测回答。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="connector-shapes-3" title="3 / 4　先请一个查询去读图"><img src="assets/connector-shapes-3.svg" width="480" height="406" alt="一个固定查询连到两格视觉记忆，汇成一格，再接两格文字。" /></figure>
<p><strong>先请一个查询去读图</strong>这一路先把两格压成一格。送给语言模型的视觉位置数由查询个数决定，不必等于原来的块数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="connector-shapes-4" title="4 / 4　也能让每个字自己去读"><img src="assets/connector-shapes-4.svg" width="480" height="406" alt="两个语言状态分别连向两格视觉记忆，得到两个读数，各回到自己的文字位置。" /></figure>
<p><strong>也能让每个字自己去读</strong>这次图留在旁边。问题里的两格各自发问，各收回一排数。没把两格图塞到句首，也没把两个问题合成一个。</p>
</div>
</div>
</form>

第一条叫**双塔匹配**。第二条是**投影后拼接**。后两幅用的都是**交叉注意力**（cross-attention），区别是查询来自一组学到的向量，还是来自正在处理的文字。后两条读取操作本身都不写字；还要接能预测下一个词元的语言模型（LM）。[回看 L17 的电影票：认出、读出、画出有什么不同](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=objective-boundaries)。

<details><summary>图里各字母按什么顺序读？</summary>

一排数写成行向量。把同样长的行叠起来，先数位置，再数每行的**宽度**。下文写形状时，最左边再放一根批次轴。

| 符号 | 数什么 |
| --- | --- |
| $B$ | 同一批的样本数；配对训练中是一批图文对的数量 |
| $P, T$ | 交给连接器的视觉位置数、装配后的文本位置数 |
| $d_v,d$ | 视觉特征宽度、语言模型隐藏宽度；另用 $d_e$ 表示双塔的共同检索宽度 |
| $C,R$ | 推理候选数、重采样查询数；两者没有换算关系 |
| $h,d_k,d_a$ | 注意力头数、每头查询与键的宽度、每头值的宽度 |

示例不另外算系统提示、图像边界、多图分隔和补齐位置。实际长度要看分辨率、图像占位符展开、分词及打包后的结果。两处都叫「投影」也不能互换：一个输出供内积比较，另一个输出要能接到预训练 LM 的输入端。

</details>

## 2. 双塔：同一格怎么既占四分之三，又只占五分之三？

再拿一张乙票，取餐号也是 18，合计却是 17。现在训练集有两对记录：甲配「合计 12」，乙配「合计 17」。先不拿这两句话当作给新图准备的按钮，把它们当成**跟各自图片一起收来的配文**。

图像塔把一张图概括成一个向量。文字塔把一段话概括成另一个向量。CLIP 把两边分别投影到共同宽度，再把非零向量的长度都调成 1，让方向接近的一对得高分。它的文字 Transformer 取末层句尾位置的表示来匹配，虽用了遮罩，却不在这里接着写「12 元」。[L17 16:24–17:18：为什么读句尾](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=text-end)。

给四种组合排一张表。这次练习配对训练，另设一组分数，不沿用开场那台分类器。下图写的仍是分数取指数后的**份数**。用甲票找配文，和用「合计 12」找票，跟左上角竞争的是同一格吗？

<form class="rag-reel" id="pair-axis" tabindex="-1" aria-labelledby="pair-axis-title">
<div class="rag-toolbar">
<strong id="pair-axis-title">把手指放在左上角的 3，先横读，再竖读</strong>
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
<figure class="diagram" id="pair-axis-full" title="两个分母交在同一格"><img src="assets/pair-axis.svg" width="480" height="406" alt="两行份数依次为三和一、二和四。左上角三份占所在行的四分之三，占所在列的五分之三。" /></figure>
<p><strong>两个分母交在同一格</strong>行代表图，列代表文字。横着找正确描述，竖着找对应的票。两条带子相交处共用同一份打分。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pair-axis-1" title="1 / 4　固定图片，横着找文字"><img src="assets/pair-axis-1.svg" width="480" height="406" alt="甲行圈住三和一，除以四后分别占四分之三和四分之一。" /></figure>
<p><strong>固定图片，横着找文字</strong>甲票同时和两句话比。只在这一行分，3 的对手是右边的 1，所以分母是 4。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pair-axis-2" title="2 / 4　固定文字，竖着找图片"><img src="assets/pair-axis-2.svg" width="480" height="406" alt="第一列圈住三和二，除以五后分别占五分之三和五分之二。" /></figure>
<p><strong>固定文字，竖着找图片</strong>这次拿「合计 12」找票。左下角的 2 才是竞争者，三份没动，分母却成了 5。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pair-axis-3" title="3 / 4　只调换配文顺序"><img src="assets/pair-axis-3.svg" width="480" height="406" alt="两列对调后份数变成一、三和四、二。原对角线上的一和二被画上错号。" /></figure>
<p><strong>只调换配文顺序</strong>如果仍把左上和右下当正例，就会教甲选 17、乙选 12。数组大小看不出这个错误。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pair-axis-4" title="4 / 4　跟着配对关系挪标签"><img src="assets/pair-axis-4.svg" width="480" height="406" alt="新正例落在右上三和左下四，分别对应甲配 12、乙配 17。" /></figure>
<p><strong>跟着配对关系挪标签</strong>按样本标识找回配对，行和列的答案都随之改变。它们碰巧在对角线上，前提是两侧顺序一致。</p>
</div>
</div>
</form>

每张图有一道选文字的题，每句话有一道选图片的题。两对记录就是四道题。图里的行方向正确份额是 3/4、4/6；列方向是 3/5、4/5。每道题取**正确份额的负对数**再求平均，约为 **0.357**。只算横向不是同一个目标。[L17 05:53–08:15：从两座塔到配对表](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=clip-matrix) · [论文图 3 的两个方向](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=joint-pressure)。

<details><summary>从份数复算平均损失和左上角的梯度</summary>

投影并逐行做 L2 归一化后，$U,V\in\mathbb R^{B\times d_e}$。令温度 $\tau>0$，匹配分数 $S=UV^\top/\tau$。论文图 3 以可学习的 $\exp(t)$ 乘内积，这里把它写成 $1/\tau$。图中 $e^{S_{ij}}$ 才是份数，不能对 3、1 再做一次 softmax。

记 $p_{ij}$ 是该格在本行的份额，$q_{ij}$ 是在本列的份额。对齐顺序下，$Y$ 是对角线为 1 的单位阵。调序后用相应的置换矩阵。每行、每列恰好一个指定配对时：

$$
\begin{aligned}
L&=-\frac{1}{2B}\sum_{ij}Y_{ij}(\ln p_{ij}+\ln q_{ij}),\\
\frac{\partial L}{\partial S_{ij}}&=\frac{p_{ij}+q_{ij}-2Y_{ij}}{2B}.
\end{aligned}
$$

本例 $L=-\ln[(3/4)(4/6)(3/5)(4/5)]/4\approx0.35678$。左上角导数为 $(0.75+0.60-2)/4=-0.1625$，减小损失会推动这格分数上升。它还不是图像塔某个权重的梯度：要沿内积、归一化、两边的投影继续传；可学习的缩放也接收梯度。[对照共同表示空间的两条投影](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=joint-space)。

</details>

### 分八次看一张，抵得上一次看八张吗？

把甲票单独放进一批，哪怕它与自己的配文完全不搭，只有一个选项时也占 100%。**这条训练记录的配对损失竟然是零。** 把这样的梯度累积八次，哪一次比较过甲票和乙票？

<form class="rag-reel" id="batch-bank" tabindex="-1" aria-labelledby="batch-bank-title">
<div class="rag-toolbar">
<strong id="batch-bank-title">一起算和分别算，差在表里的哪 56 格？</strong>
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
<figure class="diagram" id="batch-bank-full" title="左边八次单独算，右边一张大表"><img src="assets/batch-bank.svg" width="480" height="406" alt="八次单对训练只有八个配对格。八乘八共用表另有五十六格跨样本比较。" /></figure>
<p><strong>左边八次单独算，右边一张大表</strong>绿格是指定配对，蓝格是别的组合。先看横向有几个选项，再看纵向。两边用的是同样的八对材料。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="batch-bank-1" title="1 / 4　一对记录自己跟自己比"><img src="assets/batch-bank-1.svg" width="480" height="406" alt="单个绿色方格既是整行也是整列，两个方向都是一除以一。" /></figure>
<p><strong>一对记录自己跟自己比</strong>不论原分数多小，它取指数后的份数既是分子又是整个分母。两边的负对数都是零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="batch-bank-2" title="2 / 4　攒出八个单独的分母"><img src="assets/batch-bank-2.svg" width="480" height="406" alt="八个相互隔开的单格沿对角线排开，格间没有交叉配对。" /></figure>
<p><strong>攒出八个单独的分母</strong>每次算完才累积梯度，甲从没和乙比过。八次零梯度相加还是零。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="batch-bank-3" title="3 / 4　把候选真正放在一起"><img src="assets/batch-bank-3.svg" width="480" height="406" alt="八乘八的表补入五十六个非配对格，任一行有一格绿色和七格蓝色。" /></figure>
<p><strong>把候选真正放在一起</strong>现在每张图都要和八段文字比。反方向也有八个选项。加进来的是候选，不是另七个损失值。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="batch-bank-4" title="4 / 4　让所有分数恰好一样"><img src="assets/batch-bank-4.svg" width="480" height="406" alt="从八乘八表中抽出一行，八格平分同一条色带，正确项只占八分之一。" /></figure>
<p><strong>让所有分数恰好一样</strong>这时每道题的损失是 ln 8，约 2.079。即使指定配对得分没变，问题也已不同。</p>
</div>
</div>
</form>

这里的退化指 $B=1$ 且没有额外负例的原始双向目标。若想分块算出同一大批目标，得说明哪些特征真的进入了同一个分母，两个方向的梯度能否都回到相应编码器。只改变优化器多久更新一次不够。[L17 21:24–22:37：同批邻居为什么重要](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=denominator)。

### 非配对就是错的吗？

再换掉乙，改放丙：它的取餐号是 23，合计也是 12。配文若只写「合计 12」，两张票的配文**逐字相同**。用这句话判断金额，另一张票也完全合适。按来源一一配对，却要压低这个同样正确的组合。这叫**假负例**。

<form class="rag-reel" id="false-pair" tabindex="-1" aria-labelledby="false-pair-title">
<div class="rag-toolbar">
<strong id="false-pair-title">配文一字不差，怎样才能只认其中一张？</strong>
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
<figure class="diagram" id="false-pair-full" title="同一个金额，两种判题规则"><img src="assets/false-pair.svg" width="480" height="406" alt="甲和丙的合计都是 12。按记录标识只有两对，按金额语义四格都相符。" /></figure>
<p><strong>同一个金额，两种判题规则</strong>读票上的取餐号，再读两句一模一样的文字。若只关心金额，右上角为什么要挨罚？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="false-pair-1" title="1 / 4　保留原来两条记录"><img src="assets/false-pair-1.svg" width="480" height="406" alt="甲票取餐号 18、丙票取餐号 23，分别连向自己的「合计 12」。" /></figure>
<p><strong>保留原来两条记录</strong>只沿着原始记录走，有两条线。训练标签记录的是这些配对来自哪里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="false-pair-2" title="2 / 4　按字面再连一次"><img src="assets/false-pair-2.svg" width="480" height="406" alt="两条交叉线补上，两张票各连到两句「合计 12」。" /></figure>
<p><strong>按字面再连一次</strong>按金额判断，交叉配对也成立。同属一个粗类别不一定就是假负例；这里两句话对两张票都是真的。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="false-pair-3" title="3 / 4　强制每行只有一个赢家"><img src="assets/false-pair-3.svg" width="480" height="406" alt="配对表的两行各平分为二，对角格标正，另两格被打叉。" /></figure>
<p><strong>强制每行只有一个赢家</strong>若确定性文字塔给出相同向量，两列分数必相同。行方向只能各占一半，指定项的损失是 ln 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="false-pair-4" title="4 / 4　补一个真的区分条件"><img src="assets/false-pair-4.svg" width="480" height="406" alt="配文各增加对应的取餐号，交叉连线消失，两条原配对线留下。" /></figure>
<p><strong>补一个真的区分条件</strong>若任务要找原票，可在配文里加原图确实有的取餐号。若任务只问金额，反倒应保留两张票都答对的可能。</p>
</div>
</div>
</form>

不要把「同类」一律当成「可互换」。两张狗的照片都含狗，不代表都满足「叼球的黑狗」。复查样本、把近重复分组，或在有可靠多正例标注时修改目标，解决的是不同问题。[L17 18:43–20:12 的问答](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=dogs)中，原提问不可辨，从 19:00 起能读到讲者复述与回答。

<details><summary>如果允许多个答案，能否把两格的份额加起来？</summary>

可以另设一条规则：设 $P_i^+$ 是已核实对图 $i$ 成立的非空文字集合，一行只罚 $-\ln\sum_{j\in P_i^+}p_{ij}$。若两个选项都成立，总份额是 1，这行损失为零，也再没有区分它们的信号。若仍需反向检索，还要为每列核实正例集合。这个改法不是 CLIP 图 3 的原目标，也不等于要求所有正例平分概率。

即使用单正例损失，两个相同文本向量也只保证每一行的两格相等；不同图像的分数仍可能不同，不能断言每一列也都平分。另一个方向是逐对作二元判断，如 [L17 22:37–24:03 的 SigLIP 对照](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=binary)。换了损失，错标仍是错标。

</details>

### 训练中的一批，和推理时的一张菜单

训练用 $B$ 张图、$B$ 段配文，得到 $B\times B$。推理时可以预先编码 $C$ 个类别描述，缓存这些向量供下一批图复用；分数表变为 $B\times C$。**不在目标数据集上另拟合分类头**，不表示预训练从没遇过这个概念。[L17 17:18–18:43 的零样本分类](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=zero-shot) · [资料中的缓存过程](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=zero-cache)。

「18」和「取餐号 18」不是同一个提示。换模板、加语境消歧，等于改动分类器。CLIP §3.1.4 的多提示集成在**表示空间**里合并，不是把几次预测的概率取平均。[为什么换个合并顺序会变](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=prompt-mean)。候选固定、需批量检索时这条路线很合适；要回答任意新金额、多轮追问或指定格式，还得有生成途径。

## 3. 投影拼接：把票递给会说话的模型

现在收起按钮。假设我们已有一个能续写文字的模型，它每个位置要接收 3 个数，视觉编码器却每格只交出 2 个。怎么让它读下排的「12」，又不把上下两排揉在一起？

给每个位置用同一条规则：原来是两个数 $a,b$，就写成三个数 $a,b,a-b$。先猜下排的 $(0,2)$ 会变成什么。**第三个数可以是负数吗？**

<form class="rag-reel" id="rows-stay" tabindex="-1" aria-labelledby="rows-stay-title">
<div class="rag-toolbar">
<strong id="rows-stay-title">两排各添一个数，增加的是位置吗？</strong>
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
<figure class="diagram" id="rows-stay-full" title="沿横向变宽，纵向不动"><img src="assets/rows-stay.svg" width="480" height="406" alt="同一投影把第一行一、零改成一、零、一，把第二行零、二改成零、二、负二。" /></figure>
<p><strong>沿横向变宽，纵向不动</strong>把每一行当作票上的一个位置。蓝色是原来的两个数，绿色是算出来的第三项。它们不是金额的十位和个位。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="rows-stay-1" title="1 / 4　先摆开两行"><img src="assets/rows-stay-1.svg" width="480" height="406" alt="上、下两块分别给出一零和零二，每块各有两个坐标。" /></figure>
<p><strong>先摆开两行</strong>为了能手算，给两块各设一对特征。它们不是真实模型测得的表示，也不限制每块只能含本地信息。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="rows-stay-2" title="2 / 4　第一行算差"><img src="assets/rows-stay-2.svg" width="480" height="406" alt="上排新增第三格，取一减零等于一，下排还没有展开。" /></figure>
<p><strong>第一行算差</strong>上排把前两项原样抄下，第三项算差。这里逐行展示，同一套权重实际可以并行使用。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="rows-stay-3" title="3 / 4　下面也用这条规则"><img src="assets/rows-stay-3.svg" width="480" height="406" alt="下排第三格接到零和二，写成负二。两行各有三个数。" /></figure>
<p><strong>下面也用这条规则</strong>下排是 0 减 2，得到 −2。它是普通连续特征，不是词表编号，更不表示负的金额。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="rows-stay-4" title="4 / 4　把两行一起交出去"><img src="assets/rows-stay-4.svg" width="480" height="406" alt="两条三格向量各自连到一个语言输入位置，仍是两个视觉位置。" /></figure>
<p><strong>把两行一起交出去</strong>宽度现在对上了。还没有变成两个词，也没有凭空多出「合计」的含义。得靠后面的回答任务让这些数有用。</p>
</div>
</div>
</form>

在原始 LLaVA 中，输入来自 CLIP ViT-L/14 的**网格特征**，不是把用于整图检索的一个向量复制多遍。论文考虑了末层之前和之后的网格，用可训练的线性矩阵 $W$ 接入 Vicuna。换成逐格带偏置的变换或两层 MLP，也不自动合并位置。[L17 32:06–33:24 的连接器](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=connector) · [论文图 1 和式 (1)](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=grid-width)。

<details><summary>把上面的规则写成矩阵；为什么论文把 W 写在左边？</summary>

这里一格写一行，略去批次轴。论文式 (1) 把特征写成列；改写成行时投影矩阵也转置。两种写法是同一件事。

$$
Z=\begin{bmatrix}1&0\\0&2\end{bmatrix},\quad
W=\begin{bmatrix}1&0&1\\0&1&-1\end{bmatrix},\quad
H_v=ZW=\begin{bmatrix}1&0&1\\0&2&-2\end{bmatrix}.
$$

批量输入 $Z$ 形状为 $B\times P\times d_v$。同一个 $d_v\times d$ 的 $W$ 只作用在最后一维，得到 $B\times P\times d$。这一层内部没有让上排去读下排；进入这一层之前，视觉编码器可能已跨块交换过信息。

</details>

### 宽度对齐了，能直接加在问题上吗？

把图的两格写作 `V1 V2`，把「合计」「多少」暂分作 `U1 U2`。逐项相加会让上排和「合计」占同一格，下排和「多少」占另一格。**凭什么按这个顺序配对？** 拼接则各留各的位置，让注意力去找联系。

<form class="rag-reel" id="prefix-line" tabindex="-1" aria-labelledby="prefix-line-title">
<div class="rag-toolbar">
<strong id="prefix-line-title">同样是四排数，图放在问题后面还看得见吗？</strong>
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
<figure class="diagram" id="prefix-line-full" title="两种首轮顺序"><img src="assets/prefix-line.svg" width="480" height="406" alt="图在前是 V1、V2、U1、U2，图在后是 U1、U2、V1、V2。两种顺序最后一格都能读前面四格。" /></figure>
<p><strong>两种首轮顺序</strong>这里不画系统消息和角色分隔。蓝格存图，紫格存问题。看最右边哪一格负责提出第一份回答预测。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="prefix-line-1" title="1 / 4　不要把位置压在一起"><img src="assets/prefix-line-1.svg" width="480" height="406" alt="两格视觉向量与两格文字向量上下对齐，相加只剩两格混合位置。" /></figure>
<p><strong>不要把位置压在一起</strong>宽度相同且恰好一样长，加法确实能算，但它已经把两个来源绑在一起。原来的四个独立位置不在了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="prefix-line-2" title="2 / 4　沿位置排成一行"><img src="assets/prefix-line-2.svg" width="480" height="406" alt="两格图在前，两格问题接在后面，共四格，U2 指向首个待写词元。" /></figure>
<p><strong>沿位置排成一行</strong>不是让每格变得更宽，而是让队伍变长。在这个简化顺序下，最后的 U2 可以读到两格图。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="prefix-line-3" title="3 / 4　把整块图移到问题后面"><img src="assets/prefix-line-3.svg" width="480" height="406" alt="首轮变成两格文字、两格图，末格 V2 预测首个答案，前面的 U2 不能向右读图。" /></figure>
<p><strong>把整块图移到问题后面</strong>U2 不再读得到后面的图；但 V2 在两段之后，能带着问题和图预测答案。真正有角色标记时应从实际末格定位。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="prefix-line-4" title="4 / 4　第二轮接在回答之后"><img src="assets/prefix-line-4.svg" width="480" height="406" alt="保留首轮四格，接上回答和停止符，再增加追问与待写回答；图没有重复插入。" /></figure>
<p><strong>第二轮接在回答之后</strong>历史回答现在也在左边。只要还在可读上下文里，后续轮可以利用同一张图和已写出的答案。</p>
</div>
</div>
</form>

LLaVA v2 式 (2) 的首轮在「问题、图」和「图、问题」之间随机选择；之后各轮只加新的问题，再续写回答。上图最后一格的具体名字是教学简化，不能忽略真实对话里的角色和分隔标记。[资料：首轮与追问](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=turn-order)。

<details><summary>若改成两张票、每张 4 块，W 只有 15 个参数，怎么会有 100 个输入数？</summary>

换一组尺寸：$B=2,P=4,d_v=3,d=5,T=6$。不含偏置的投影只有 $3\times5=15$ 个共享参数。投影结果形状为 $2\times4\times5$，共 40 个数。文字嵌入 $E$ 为 $2\times6\times5$，共 60 个数。

$$
X=[H_v;E]\in\mathbb R^{B\times(P+T)\times d}.
$$

分号沿**位置轴**接。合起来是 $2\times10\times5$，两张票各长 10，共 100 个激活值。参数、激活和序列长度不是一种计数。每张票的 4 格图和 6 格文字也不能直接逐格相加。

</details>

## 4. 读谁、罚谁、改谁，是三个开关

回到甲票，假设「12」正好拆成 `1`、`2` 两个词元。训练时纸上已经有答案，排成七格：

`V1　V2　U1　U2　A1　A2　STOP`

`A1` 是「1」，`A2` 是「2」，`STOP` 表示停止。真实分词器不一定这么切。站在第 4 格 `U2`，**能不能读第 4 格自己？能不能读第 5 格？谁来预测第 5 格？**

<form class="rag-reel" id="causal-paper" tabindex="-1" aria-labelledby="causal-paper-title">
<div class="rag-toolbar">
<strong id="causal-paper-title">站在第 4 行，只换未来的「1」，现在的预测该变吗？</strong>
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
<figure class="diagram" id="causal-paper-full" title="横看键，竖看查询"><img src="assets/causal-paper.svg" width="480" height="406" alt="七乘七方阵，行是读者，列是被读位置。下三角含对角线可读；第 4 行前三列和自己可读，第 5 至 7 列不可读。" /></figure>
<p><strong>横看键，竖看查询</strong>蓝点表示允许，叉表示禁止。先沿第 4 行横着走。纵向的第 4 列回答的是另一个问题：谁能读我？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="causal-paper-1" title="1 / 4　先不挡住答案"><img src="assets/causal-paper-1.svg" width="480" height="406" alt="第 4 行连通所有七列，包括第 5 列的答案首词。" /></figure>
<p><strong>先不挡住答案</strong>七格都在输入里。如果让 U2 看见右边，它可以读到正要预测的「1」，训练时有条生成时不存在的捷径。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="causal-paper-2" title="2 / 4　三角切反了"><img src="assets/causal-paper-2.svg" width="480" height="406" alt="右上三角含对角线打开，第 4 行能读第 4 至 7 列，左边的两格图被挡住。" /></figure>
<p><strong>三角切反了</strong>把行与列认反，恰好留下未来、切掉过去。形状仍是七乘七，光查形状找不到这个错。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="causal-paper-3" title="3 / 4　连自己一起挡了"><img src="assets/causal-paper-3.svg" width="480" height="406" alt="严格下三角打开，第 4 行只剩前三列，第一行没有任何有效键。" /></figure>
<p><strong>连自己一起挡了</strong>现在不泄漏未来，但 U2 连自己的键都用不上。第一行更糟：没有任何合法项，普通 softmax 无法归一化。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="causal-paper-4" title="4 / 4　保留自己和过去"><img src="assets/causal-paper-4.svg" width="480" height="406" alt="加回七个对角点，第 4 行能读第 1 至 4 列，整张表共二十八个允许位置。" /></figure>
<p><strong>保留自己和过去</strong>现在 U2 可读 V1、V2、U1 和自己。改掉第 5 至 7 格的输入，不该改变第 4 格对下一词的预测分数。</p>
</div>
</div>
</form>

这里选的是普通因果自注意力。行是查询，列是键；第 $i$ 行允许 $j\le i$。图若排在前面，后面的文字可以读它；早先的视觉位置本身不能读未来问题。视觉编码器内部如何交换信息是另一层的规则。[回看 L03：右移和遮挡为什么都要做](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=read-mask)。

打包多张票时，还要隔开不同样本、排除补齐键。要让禁止位置分不到份额，就在归一化前排除它们。对要计算的有效行至少留一个可读键；补齐行应另行处理。验证时固定前四格，关闭随机性，换掉未来输入，比较的是第 4 格整排分数，不是换了标签后的损失。

### 不给用户文字计分，会不会连问题也看不到？

不会。上面那张表决定能读什么。下面这条**目标掩码**只决定给哪些预测打分。先在正确答案上画圈，再向左找负责预测的输出。若先圈输出，特别容易把第一位数漏掉。

<form class="rag-reel" id="target-slip" tabindex="-1" aria-labelledby="target-slip-title">
<div class="rag-toolbar">
<strong id="target-slip-title">三个目标，为什么要取第 4、5、6 份输出？</strong>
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
<figure class="diagram" id="target-slip-full" title="目标在右，预测在左"><img src="assets/target-slip.svg" width="480" height="406" alt="目标掩码为零零零零一一一。第 4、5、6 格的输出分别指向第 5、6、7 格的 1、2、停止符。" /></figure>
<p><strong>目标在右，预测在左</strong>上排是输出所在位置，下排是需要预测的目标。每根箭头都向右跨一格，读数时从下排往上找。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="target-slip-1" title="1 / 4　先圈目标"><img src="assets/target-slip-1.svg" width="480" height="406" alt="第 5、6、7 格下面分别放置 1、2、停，前四个目标位为空。" /></figure>
<p><strong>先圈目标</strong>这个练习只要求预测两位数字和回答末尾的停止符。两格图没有要预测的词表编号，问题也不在计分范围。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="target-slip-2" title="2 / 4　找出谁预测第一个字"><img src="assets/target-slip-2.svg" width="480" height="406" alt="第 4 格 U2 连到第 5 格的 1，下排另两个目标还没有连线。" /></figure>
<p><strong>找出谁预测第一个字</strong>第一次出答案时，最后可见的输入是 U2。训练这份输出，并不是训练模型复述用户最后一个字。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="target-slip-3" title="3 / 4　接上第二位和停止符"><img src="assets/target-slip-3.svg" width="480" height="406" alt="再接两条右下箭头，第 5 格预测 2，第 6 格预测停，计分输出为 4、5、6。" /></figure>
<p><strong>接上第二位和停止符</strong>真实的「1」作为下一格输入来预测「2」，再让「2」预测结束。第 7 格后面没有本例要算的目标。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="target-slip-4" title="4 / 4　错把目标位当输出位"><img src="assets/target-slip-4.svg" width="480" height="406" alt="错误地从第 5、6 格连到 2 和停，第一位 1 无人预测，第 7 格右侧没有目标。" /></figure>
<p><strong>错把目标位当输出位</strong>若给已右移配对的输出仍套原位置的掩码，第 4 格会被丢掉。看起来还在学答案，第一位数却从没挨过罚。</p>
</div>
</div>
</form>

从 1 开始编号，目标掩码为 `0 0 0 0 1 1 1`。把第 1–6 格的输出对上第 2–7 格的标签，也要取第 2–7 格的掩码 `0 0 0 1 1 1`。反过来，若把这条有效区再往左挪一格，就会错罚用户末字、漏罚停止符。**停止符教模型何时结束，补齐符不是停止符。**

这是自拟的七格规则。LLaVA v2 表 2 里，助手回答和停止标记为绿色；连系统消息和用户指令之后的停止标记也印成绿色，用户指令文字本身不是绿色。不要把七格例强套回原表，更不能据颜色推断某版代码如何拆分 `###`。[对照原表标色](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=template-stop) · [另做一遍十格移位练习](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=answer-shift)。

<details><summary>三次预测各占多少？多轮时，前一轮回答还能再当输入吗？</summary>

假设模型给三个正确目标的概率为 $1/2,1/4,1/2$。它们是**各自在词表里**的概率，不是看图时分给两个位置的注意力。总负对数为 $\ln 2+\ln 4+\ln 2=\ln 16$。按三个有效目标求均值约为 **0.9242**，不是除以七。

令 $m_t$ 标记目标位置 $t$，$c_t$ 表示此时可用的视觉、系统、用户与历史回答上下文。在有效目标非空的前提下，练习采用

$$
\ell_t=-\ln p_\theta(a_t\mid c_t),\qquad L=\frac{\sum_t m_t\ell_t}{\sum_t m_t}.
$$

仅在有效词目标上计算交叉熵；不能先拿虚构的视觉编号去查词表再期待乘零挽救。整批没有目标时不能除以零。式 (3) 给出条件概率的乘积，并不替所有实现规定平均方式。若多轮都计分，上一轮的回答既是自己的目标，又是下一轮条件。只监督最后一轮则改变了分子和分母，须单独说明。

</details>

### 语言模型全冻住了，错误还能退回来吗？

把视觉端的输出简化为固定的 3。投影器乘一个可调系数 $w$，再让固定的「语言模型」乘 2。这次不预测词表，只拿标量 12 作目标，便于看清一条导数。若 $w=1$，现在输出 6。你会把 $w$ 往大调还是往小调？

<form class="rag-reel" id="frozen-gradient" tabindex="-1" aria-labelledby="frozen-gradient-title">
<div class="rag-toolbar">
<strong id="frozen-gradient-title">系数 2 不准改，为什么算梯度时还得乘它？</strong>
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
<figure class="diagram" id="frozen-gradient-full" title="向前算数，向后传误差"><img src="assets/frozen-gradient.svg" width="480" height="406" alt="固定视觉输出 3，经 w 等于一的投影和固定乘二得到 6，损失 18。反向依次是负六、负十二、负三十六，只更新投影。" /></figure>
<p><strong>向前算数，向后传误差</strong>左边顺着箭头看怎么算到损失，右边逆着看错误怎样传回。灰色模块的权重不动，橙色路径却能穿过它。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="frozen-gradient-1" title="1 / 4　先算一次预测"><img src="assets/frozen-gradient-1.svg" width="480" height="406" alt="固定输入 3 经可调的 w 得 3，再乘固定的 2 得 6。" /></figure>
<p><strong>先算一次预测</strong>同一条线上有两个乘数。第一个能改，第二个不能改。这没有妨碍第二个乘数改变前向结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="frozen-gradient-2" title="2 / 4　从损失退第一步"><img src="assets/frozen-gradient-2.svg" width="480" height="406" alt="输出 6 与目标 12 相差负六，平方的一半是 18，回到输出的导数是负六。" /></figure>
<p><strong>从损失退第一步</strong>损失是正数 18，导数却是负数 −6。前者说偏了多少，后者说明增大输出能不能减轻错误。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="frozen-gradient-3" title="3 / 4　穿过冻结的一层"><img src="assets/frozen-gradient-3.svg" width="480" height="406" alt="反向箭头沿固定乘二退到投影输出，负六乘二得到负十二。" /></figure>
<p><strong>穿过冻结的一层</strong>要求的是固定函数对输入的导数。输入动一点，输出动两倍，所以传回来的量也要乘 2。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="frozen-gradient-4" title="4 / 4　再乘一次固定输入"><img src="assets/frozen-gradient-4.svg" width="480" height="406" alt="投影器从负十二和输入三得到负三十六，箭头止于 w，没有指向视觉端的更新。" /></figure>
<p><strong>再乘一次固定输入</strong>再乘 3 就是对 w 的导数 −36。梯度下降会把 w 调大。若丢掉整个语言模型的求导路径，信号连上一步都回不来。</p>
</div>
</div>
</form>

**冻结**规定哪些参数不更新。它不等于让损失对输入的导数为零。若视觉编码器也固定，且它前面没有要学习的量，可以把它的输出当常量。投影器后面的 LM 却要保留或重算输入导数所需的信息；直接把整段 LM 放在 `no_grad` 下，这条路就断了。断路与正确求导后刚好得到零不同。[L17 33:24–34:37 的冻结边界](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=freeze) · [冻结基座和低秩分支](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=back-route)。

<details><summary>链式法则怎样把 −36 送回那张共享矩阵？</summary>

令 $z=3,\ h=wz,\ f(h)=2h,\ y=12$，损失取 $L=\tfrac12(f(h)-y)^2$。在 $w=1$ 处，$L=18$，$\partial L/\partial w=(6-12)\cdot2\cdot3=-36$。例如只走一步、步长 $1/36$，则 $w$ 变成 2，输出刚好 12。这是特选的二次函数，不是训练语言模型的学习率建议。

回到真正的矩阵。令视觉参数为 $\psi$，语言参数为 $\phi$，投影输出 $H_v=ZW$。把批次和位置轴并成行，记 $G=\nabla_{H_v} L$，那么

$$
\nabla_W L=Z^\top G=\sum_{b,p} z_{bp}^{\top}G_{bp}.
$$

每个位置对同一个 $W$ 有一份贡献。哪怕视觉位置本身不算词损失，后面被计分的输出仍能通过读取它产生 $G$。只有存在可微路径才**可能**收到非零梯度；若所有被计分的输出都读不到图，或不同贡献恰好抵消，梯度也可能为零。固定 $\psi,\phi$ 并不能替代这项检查。

</details>

## 5. 交叉注意力：一张票读出几排数，由谁决定？

投影让每块都进了语言模型。长票上有许多小字，能不能先从两块里取一份摘要？或者把图留在旁边，让「取餐号」和「合计」分别去问？两种办法都需要决定：**谁发问，去哪些位置比，最后从那里取回什么。**

第一件叫查询 Q，第二件用键 K，第三件用值 V。这一节的 V 指供读取的值，不是七格序列里标记图像的 `V1`。先把两个位置携带的值简化成 **2 和 10**，它们是特征，不是票面金额。若左边占三份，右边占一份，会读到 6 吗？

<form class="rag-reel" id="read-share" tabindex="-1" aria-labelledby="read-share-title">
<div class="rag-toolbar">
<strong id="read-share-title">两格的平均数是 6，为什么读出来是 4？</strong>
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
<figure class="diagram" id="read-share-full" title="取份额，再取值"><img src="assets/read-share.svg" width="480" height="406" alt="左格和右格的份额为四分之三与四分之一。它们分别贡献 1.5 和 2.5，合为 4；按一比一读取则是 6。" /></figure>
<p><strong>取份额，再取值</strong>上面两条带子颜色相同，长度含义却不同。先看份额，再看每份乘到了多大的值。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-share-1" title="1 / 4　只用键分配份额"><img src="assets/read-share-1.svg" width="480" height="406" alt="一个查询分别连到两把键，指数份数为三比一，色带按四分之三切开。" /></figure>
<p><strong>只用键分配份额</strong>此时不用管值是 2 还是 10。比较用的是键，两个分数取指数后给出 3 和 1。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-share-2" title="2 / 4　把每份乘回对应的值"><img src="assets/read-share-2.svg" width="480" height="406" alt="左格四分之三乘二得 1.5，右格四分之一乘十得 2.5，两段相接共 4。" /></figure>
<p><strong>把每份乘回对应的值</strong>左边权重大，实际贡献反而小。若只看哪边颜色占得多，就会误读结果。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-share-3" title="3 / 4　让两把键打平"><img src="assets/read-share-3.svg" width="480" height="406" alt="份额条改成对半，贡献从 1.5 和 2.5 变成 1 和 5，合计 6。" /></figure>
<p><strong>让两把键打平</strong>把两个分数都改为零。两格平分，才得到两个值的算术平均。不是每次交叉读取都在做平均。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="read-share-4" title="4 / 4　把两格的值都换成 6"><img src="assets/read-share-4.svg" width="480" height="406" alt="三比一和一比一两种分配下，贡献分别为 4.5 加 1.5 与 3 加 3，合计都为 6。" /></figure>
<p><strong>把两格的值都换成 6</strong>只要所有可读的值一样，份额怎样移动都不会改变这个头的加权和。注意力图变了，读数可以不变。</p>
</div>
</div>
</form>

因此 3/4 不是输出「12」的概率，也不证明某块是回答的原因。其他头、值投影、残差和后续非线性都可能改变结果。要验证定位，得换掉相关证据，同时保留无关区域作对照。

<details><summary>从一行分数推到单头和多头的形状</summary>

设缩放后两分数是 $[\ln 3,0]$。沿两个键的位置求 softmax，得到 $[3/4,1/4]$。于是 $O=(3/4)\cdot2+(1/4)\cdot10=4$。下面假定每个有效查询至少有一个合法键，不对权重做随机丢弃。

$$
\begin{aligned}
Q&\in\mathbb R^{B\times R\times d_k},\\
K&\in\mathbb R^{B\times P\times d_k},\qquad V\in\mathbb R^{B\times P\times d_a},\\
A&=\operatorname{softmax}_{P}\!\left(QK^\top/\sqrt{d_k}+M\right),\\
A&\in\mathbb R^{B\times R\times P},\qquad O=AV\in\mathbb R^{B\times R\times d_a}.
\end{aligned}
$$

转置只交换最后两轴。允许位置 $M=0$，禁止位置 $M=-\infty$。每行沿 $P$ 列分完一份，不在 $R$ 行之间争一份。换成 $h$ 个头，权重为 $B\times h\times R\times P$。每个头读回一排宽 $d_a$ 的数；同一位置各头拼成宽 $h d_a$，再投到需要的宽度 $d$。列数由键决定，输出行数由查询决定。[L03 的矩形交叉读取](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=cross-read)。

</details>

### 文字的第一格，能不能读图像的最后一块？

假设整张票在提问前就已给齐，图里有 4 个有效位置，批处理又补了一个空位。第一个文字查询能不能读第 4 块？能。**图片的第 4 块不是未来的第 4 个字。**

<form class="rag-reel" id="query-place" tabindex="-1" aria-labelledby="query-place-title">
<div class="rag-toolbar">
<strong id="query-place-title">同样四块图，为什么一次得到两行，另一次得到三行？</strong>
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
<figure class="diagram" id="query-place-full" title="固定的列，不同的提问人"><img src="assets/query-place.svg" width="480" height="406" alt="两条学习查询各连到四个有效键。另一路三格文字各连到同四个键，最右补齐列都不可读。" /></figure>
<p><strong>固定的列，不同的提问人</strong>上半张图的两行由连接器准备，下半张图的三行来自文本。每行都能看到四块完整图片，第五列只为补齐。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="query-place-1" title="1 / 4　先放两条学习查询"><img src="assets/query-place-1.svg" width="480" height="406" alt="两条学习查询各自面对四个视觉键，八个可读点和两处补齐叉。" /></figure>
<p><strong>先放两条学习查询</strong>这里的查询不读题目，先从整图做两份摘要。无论后面问什么，交给语言模型的视觉位置固定为两个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="query-place-2" title="2 / 4　换成三个文字位置发问"><img src="assets/query-place-2.svg" width="480" height="406" alt="三行查询分别来自文字状态，十二个允许点，右边有三条返回各自位置的箭头。" /></figure>
<p><strong>换成三个文字位置发问</strong>若在语言层里读取，输出要回到发问的三个语言位置。不同位置可以带着不同的上下文重新看图。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="query-place-3" title="3 / 4　别把文字的下三角搬过来"><img src="assets/query-place-3.svg" width="480" height="406" alt="错误地只允许第一行读一块、第二行读两块、第三行读三块，共六处可读。" /></figure>
<p><strong>别把文字的下三角搬过来</strong>这样第 4 块谁都读不到，哪怕合计恰好在那里。限制未来文字的规则，误伤了已给全的视觉证据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="query-place-4" title="4 / 4　去掉错误边界，保留补齐遮挡"><img src="assets/query-place-4.svg" width="480" height="406" alt="补回另外六处，三行都可读前四列，末列仍遮挡，每行归一化为一份。" /></figure>
<p><strong>去掉错误边界，保留补齐遮挡</strong>每行恢复四个选择，各自分完一份。若图像是后来才到的，或不同样本被打包，还要遵守到达顺序和所属样本。</p>
</div>
</div>
</form>

- **先重采样。** 一组学习查询先读图，得到 $R$ 个连续位置，再接普通 LM。若查询不依赖问题，换问题并不会重新挑选这份摘要里的信息。L17 [46:01–47:14](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=queries) 提到初代 Qwen-VL 的一层交叉注意力、二维位置和固定 256 个输出；256 是读出长度，不是所有图都只有 256 个原始块。
- **在语言层里读。** 让当前语言状态生成查询，$Q$ 有 $T$ 行，注意力为 $B\times T\times P$，输出更新 $T$ 个语言位置。可在多层重复读，不要求把整幅图都接在第一层句首。读哪些层、是否有门控、怎样初始化和训练都要另定。

这两种是通用接法，不是见到一个 $QK^\top$ 就能认出某个完整模型。原始 LLaVA 用线性连接；论文提到的其他方案不是它已经装上的组件。

### 让两块变一块，丢掉的东西能不能再复制回来？

给两张票各取两格特征：一张是 $(2,10)$，另一张是 $(4,8)$。如果只有一个查询，而且两边权重始终各半，它们送给 LM 的东西一样吗？

<form class="rag-reel" id="thin-grid" tabindex="-1" aria-labelledby="thin-grid-title">
<div class="rag-toolbar">
<strong id="thin-grid-title">先取平均，再复制十六次，能找回原来的两块吗？</strong>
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
<figure class="diagram" id="thin-grid-full" title="两条不同的路汇到同一个数"><img src="assets/thin-grid.svg" width="480" height="406" alt="两对输入二与十、四与八都平均成六。将六复制十六次后两张网格仍相同；另一次偏左读取能得到四和五。" /></figure>
<p><strong>两条不同的路汇到同一个数</strong>这只检验一种具体的压缩，不假定所有连接器都做平均。看两条线在哪一步第一次合到一起。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="thin-grid-1" title="1 / 4　两个输入本来不同"><img src="assets/thin-grid-1.svg" width="480" height="406" alt="上排两段长度为二和十，下排分别为四和八，每排总长都是十二。" /></figure>
<p><strong>两个输入本来不同</strong>只看左边就能分清它们。现在下一步只准交一个数，不准绕路再看原图。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="thin-grid-2" title="2 / 4　一个查询刚好平分"><img src="assets/thin-grid-2.svg" width="480" height="406" alt="两排各向自己的平均值连线，结果都是 6。" /></figure>
<p><strong>一个查询刚好平分</strong>两个不同输入留下同一份摘要。若问题和其他条件也一样，仅凭这个数就无法判断来自哪一排。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="thin-grid-3" title="3 / 4　把同一格铺满十六格"><img src="assets/thin-grid-3.svg" width="480" height="406" alt="两路分别把各自的 6 复制成四乘四的网格，三十二个格子全是 6。" /></figure>
<p><strong>把同一格铺满十六格</strong>给副本编号也没有带回原来的差异。它可以标出第几份副本，不能告诉你原来左边是 2 还是 4。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="thin-grid-4" title="4 / 4　退回压缩之前再问一次"><img src="assets/thin-grid-4.svg" width="480" height="406" alt="保留等权的 6，再添一条左三右一的查询。上排得到 4，下排得到 5。" /></figure>
<p><strong>退回压缩之前再问一次</strong>第二个查询要读原来的值，而非复制后的六。这个例子里两张票可分了，不等于加一个查询就一定能读清所有小字。</p>
</div>
</div>
</form>

固定 $R$ 能控制后续序列的长度，瓶颈也正在这里。若 $R$ 很小，许多细字可能被挤进少量向量；是否损失了题目需要的信息，还取决于宽度、投影和学到的读取方式。上例只在没有其他视觉通路、下游条件相同的前提下成立。

### 少了两个输入位置，究竟少算了什么？

用前面的批量例，每张票 4 个视觉位置、6 个文本位置。现在加两条查询。先只数**每张、每头的一张完整打分表有几格**，不把它当成实际访存、耗时或训练总成本。

<form class="rag-reel" id="score-bill" tabindex="-1" aria-labelledby="score-bill-title">
<div class="rag-toolbar">
<strong id="score-bill-title">把 4 格图压成 2 格，能直接拿 8 和 100 比吗？</strong>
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
<figure class="diagram" id="score-bill-full" title="三种接法分开记账"><img src="assets/score-bill.svg" width="480" height="406" alt="直接拼接的自注意力表十乘十，先重采样有二乘四的读取和八乘八的后续表，层内读取有三十六加二十四格。" /></figure>
<p><strong>三种接法分开记账</strong>每个小方块都是一次位置配对。方阵是自注意力，蓝色矩形才是对图的交叉读取。按一次读取和一层自注意力画。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="score-bill-1" title="1 / 4　直接接入十格"><img src="assets/score-bill-1.svg" width="480" height="406" alt="四格图加六格文字形成十乘十的表，含对角线的下三角共有 55 格。" /></figure>
<p><strong>直接接入十格</strong>完整表是 100 格。若只数普通因果规则允许的连接，要把 1 到 10 加起来，得到 55。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="score-bill-2" title="2 / 4　先用两个查询读四块"><img src="assets/score-bill-2.svg" width="480" height="406" alt="一张二乘四的矩形有八格，箭头送出两个视觉位置。" /></figure>
<p><strong>先用两个查询读四块</strong>8 只是这一头重采样时要比较的查询与键。两个读出的向量还没有和问题一起经过语言模型。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="score-bill-3" title="3 / 4　别漏后面的八乘八"><img src="assets/score-bill-3.svg" width="480" height="406" alt="除八格读取外，再画出两格视觉和六格文字的八乘八自注意力表，共八加六十四。" /></figure>
<p><strong>别漏后面的八乘八</strong>后续每层都有自己的表。如果只画一层，那就是 8 加 64。不能把一次重采样当成每层都要重做。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="score-bill-4" title="4 / 4　改成语言层自己读"><img src="assets/score-bill-4.svg" width="480" height="406" alt="自注意力只含六个文字位置，共三十六格，旁边六乘四的视觉读取另占二十四格。" /></figure>
<p><strong>改成语言层自己读</strong>这个例子每个参与读取的层再加 24 格，且需要视觉键值。实际代价还取决于有几层这样读。</p>
</div>
</div>
</form>

<details><summary>数多层时，8、64、24 各要乘几次？</summary>

令语言模型有 $L$ 层，其中 $J$ 层另外读图。只为比较形状，设每层头数相同、重采样只做一次、按稠密矩形数格，忽略其他操作。

| 每张图、每头 | 一般式 | $P=4,T=6,R=2,L=3,J=2$ |
| --- | --- | ---: |
| 直接前缀 | $L(P+T)^2$ | 300 |
| 重采样后前缀 | $RP+L(R+T)^2$ | 8 + 192 = 200 |
| 语言层另读图 | $LT^2+JTP$ | 108 + 48 = 156 |

若只计因果自注意力允许的位置对，长度 $n$ 的方阵改为 $n(n+1)/2$，而可读整图的矩形不必跟着砍半。双塔训练的 $B^2$ 是**一批样本之间**的打分数，没计两个编码器，不能和一层里各位置的分数混比。真实开销另看头宽、层数、视觉 KV 存储、缓存复用和所用内核；参数少也不等于预填便宜。

</details>

## 6. 两次都叫对齐，谁在学，拿什么作答案？

先分开两句听起来相似的话：「把图和句子放进同一个检索空间」，以及「让一个会说话的模型用上图片」。第一句让配对赢过其他组合；第二句让**给定图片和问题时，正确回答更可能出现**。后一种训练不需要给第 17 个图块指定一个与它距离最近的词。

<form class="rag-reel" id="learn-switch" tabindex="-1" aria-labelledby="learn-switch-title">
<div class="rag-toolbar">
<strong id="learn-switch-title">写着「端到端」，是不是每个模块都在改？</strong>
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
<figure class="diagram" id="learn-switch-full" title="看更新箭头落在哪里"><img src="assets/learn-switch.svg" width="480" height="406" alt="CLIP 训练图文两侧；初代 LLaVA 第一阶段仅更新 W，第二阶段更新 W 与 Vicuna；初代 Qwen-VL 第一阶段更新视觉端与适配器。" /></figure>
<p><strong>看更新箭头落在哪里</strong>绿箭头指向允许更新的权重，灰色横杠表示固定。这里只看谁会被优化器改动，不表示反向路径是否穿过该模块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="learn-switch-1" title="1 / 4　CLIP 从配对得分学习"><img src="assets/learn-switch-1.svg" width="480" height="406" alt="两条并行支路分别由图、文编码和投影组成，四个模块都有更新箭头，末端汇合成配对表。" /></figure>
<p><strong>CLIP 从配对得分学习</strong>图像和文字两边共同训练，包括各自的投影。文字侧是表征编码器，不是一台等待解冻的 Vicuna。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="learn-switch-2" title="2 / 4　接入已有的语言模型"><img src="assets/learn-switch-2.svg" width="480" height="406" alt="视觉端、W、Vicuna 串成一路，仅 W 下接一条更新箭头。" /></figure>
<p><strong>接入已有的语言模型</strong>初代 LLaVA 的第一阶段固定两端。让描述图像的回答更可能出现，借这件事训练中间的 W。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="learn-switch-3" title="3 / 4　再学会按指令回答"><img src="assets/learn-switch-3.svg" width="480" height="406" alt="新增通往 Vicuna 的更新箭头，W 的箭头仍在，视觉编码器仍固定。" /></figure>
<p><strong>再学会按指令回答</strong>论文把第二阶段叫作端到端微调，但明说视觉权重始终固定。聊天数据和科学问答是不同的应用分支。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="learn-switch-4" title="4 / 4　换一种第一阶段"><img src="assets/learn-switch-4.svg" width="480" height="406" alt="在课堂的初代 Qwen-VL 例子中，箭头移到视觉编码器与适配器，语言模型固定。" /></figure>
<p><strong>换一种第一阶段</strong>同样说「第一阶段」，允许改变的部件却不同。不能光听阶段名就决定训练哪些参数。</p>
</div>
</div>
</form>

LLaVA v2 的两个阶段都在 §4.2 下。第一阶段对齐时只有 $W$ 可训练，第二阶段是 $W$ 和语言参数 $\phi$；并非后来的所有同名系列都遵循这条边界。[论文中的两条微调分支](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=train-forks) · [L17 47:14–49:16 的初代 Qwen-VL 对照](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=qwen-stages)。

[L17 63:23–64:00 的回应](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=align-ask)强调这里已有预训练 LM；原提问 63:00–63:23 不可辨。选定训练预算不是找到了一个自动判定「已经对齐」的阈值。若改用通用交叉注意力，要另列查询、键值与输出投影、门控、视觉端和语言端的更新范围。换成低秩适配或低比特冻结基座，也不会自动改变目标掩码。

### 目标文字是谁写的？

小票下方可能跟着一行网页文字，可能有一条原配文，也可能有一位只读了文字说明的老师替它写了问答。训练模型时，三者在屏幕上都是字，能支持的结论却不同。

<form class="rag-reel" id="label-chain" tabindex="-1" aria-labelledby="label-chain-title">
<div class="rag-toolbar">
<strong id="label-chain-title">从每条线的最左边，追到真正被打分的对象</strong>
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
<figure class="diagram" id="label-chain-full" title="三条监督链"><img src="assets/label-chain.svg" width="480" height="406" alt="网络图文进配对表，筛后的 CC3M 原配文进描述目标，COCO 标注经文本教师生成问答再与图关联。" /></figure>
<p><strong>三条监督链</strong>最右边先分清是判断「配不配」，还是预测「接下来写什么」。再往左看，答案是原来就有的，还是后来生成的。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="label-chain-1" title="1 / 4　网页图文先配对"><img src="assets/label-chain-1.svg" width="480" height="406" alt="网页图和文字分别进入两塔，再在表里交叉比较；WIT 共四亿对。" /></figure>
<p><strong>网页图文先配对</strong>CLIP 用相伴出现的文字作配对信号，不要求逐字读出图片。网页旁的一行字也可能没提画面中最重要的细节。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="label-chain-2" title="2 / 4　原配文直接作回答"><img src="assets/label-chain-2.svg" width="480" height="406" alt="CC3M 经筛选保留约 595K 对，图与描述请求作条件，原配文走到答案端。" /></figure>
<p><strong>原配文直接作回答</strong>LLaVA 第一阶段随机选一个请求简要描述的问题。请求可以来自准备好的问题表，答案仍是原配文。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="label-chain-3" title="3 / 4　让教师读文字材料"><img src="assets/label-chain-3.svg" width="480" height="406" alt="COCO 图片分两路，配文与框的文字表示交给教师，原图沿下路保留，不进入教师。" /></figure>
<p><strong>让教师读文字材料</strong>另一路准备聊天数据。人工写少量示例，教师读描述、物体名称与框坐标等符号信息。它不直接看这张图。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="label-chain-4" title="4 / 4　再把生成内容配回原图"><img src="assets/label-chain-4.svg" width="480" height="406" alt="教师输出三支：对话 58K、详述 23K、推理 77K；三支汇入 158K 条指令样本，接回原图。" /></figure>
<p><strong>再把生成内容配回原图</strong>加起来是 158K 条样本，不是 158K 张不同的图。学生可看原图，不代表写问题和答案的教师也看过。</p>
</div>
</div>
</form>

CLIP v1 §2.2 的 WIT 约有 4 亿对，查询约 50 万个，**每个查询至多**取 2 万对，不是每个都取满。原集未公开，不要把后来 OpenCLIP 用的 LAION 当作同一份数据。[L17 08:15–09:36](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=web-data) · [按查询上限数一遍](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=query-sieve)。

LLaVA 的 595K 是先做描述对齐用的图文对。158K 是聊天分支的指令样本，其中对话可多轮，详述和复杂推理是单轮；ScienceQA 则把问题和上下文接到推理与答案，不能把两个分支当成顺序必跑的第三阶段。[原配文如何筛选](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=cc-sieve) · [L17 30:42–32:06 的合成示例](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=teacher)。

### 一位没见过票面小字的老师，能提供独立真值吗？

假设给教师的配文只有「一张取餐小票」，框也只标了纸张的位置。甲乙两票的框和这句话都相同。有人说：「教师回答了 12，学生也回答 12，所以学生读对了。」找一个反例。

<form class="rag-reel" id="teacher-gap" tabindex="-1" aria-labelledby="teacher-gap-title">
<div class="rag-toolbar">
<strong id="teacher-gap-title">同样的文字证据，能排除「17」吗？</strong>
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
<figure class="diagram" id="teacher-gap-full" title="先对照输入，再对照答案"><img src="assets/teacher-gap.svg" width="480" height="406" alt="合计 12 和 17 的两票，向教师提供完全相同的配文和框。相同猜测 12 对甲正确、对乙错误。" /></figure>
<p><strong>先对照输入，再对照答案</strong>左边是原票，中间只传递框和配文。能否在不回看原图的情况下，从中间那一栏决定是哪一个金额？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="teacher-gap-1" title="1 / 4　把两张小票排在一起"><img src="assets/teacher-gap-1.svg" width="480" height="406" alt="甲和乙的上排同为取餐号 18，下排分别是合计 12、17。" /></figure>
<p><strong>把两张小票排在一起</strong>让纸张位置、尺寸和说明完全一样，只换真正需要读的两个数字。正确答案已经变了。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="teacher-gap-2" title="2 / 4　给教师的两份材料完全一样"><img src="assets/teacher-gap-2.svg" width="480" height="406" alt="两张票各送出「取餐小票」和同一外框，数字没有进入教师输入，两路合并。" /></figure>
<p><strong>给教师的两份材料完全一样</strong>框只标纸在哪里，描述没写金额。教师即使根据常识补出一个数字，也没有拿到区分这两张票的线索。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="teacher-gap-3" title="3 / 4　假设两次都写下 12"><img src="assets/teacher-gap-3.svg" width="480" height="406" alt="相同的文字输入分出两份相同猜测 12，乙票的 17 仍未进入这条路。" /></figure>
<p><strong>假设两次都写下 12</strong>随机生成可以给出不同猜测，也不会补上关于这张票的新证据。两次写 12 只是一个可能的反例。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="teacher-gap-4" title="4 / 4　回到原件逐张核对"><img src="assets/teacher-gap-4.svg" width="480" height="406" alt="原票金额分别连到各自的答案，甲的 12 与 12 相同，乙的 17 与 12 冲突。" /></figure>
<p><strong>回到原件逐张核对</strong>先查回配标识，再查原图或独立标注。没有证据的细节应另核、剔除或标不确定，不要拿学生和教师互相背书。</p>
</div>
</div>
</form>

这是小票反例，不是论文原数据中的一条错误。[论文表 1 中教师实际收到什么](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=teacher-view)。有了这条链，排错时才知道应该找原图、找标注，还是看模型。

<details><summary>想复查一张答错的票，最少要留下哪些记录？</summary>

| 沿着一张票往回找 | 记下什么 | 能排除什么误会 |
| --- | --- | --- |
| 原始对象 | 图片与文字各自的标识、取得时间、权利范围 | 有权访问不等于有权训练或发布 |
| 图像处理 | 裁切窗口、缩放、图块或帧的顺序、版本 | 合计一栏是否真的送进了编码器 |
| 教师输入 | 具体配文、框、字段出处与人工种子示例 | 把未给出的细节当作教师看见的事实 |
| 教师输出 | 模型与提示版本、生成和过滤过程 | 把合成推测与独立人工标签混在一起 |
| 训练装配 | 图文映射、角色边界、位置、打包与掩码 | 票配错、未来泄漏或漏算首词 |
| 训练与评测划分 | 同图和近重复分组、任务与时间界线 | 同一张票只换问题就跨进评测集 |

这是供练习的记录表，不是某个公开集的实际字段。要查泄漏，先按原图及近重复组分开，再给各组扩写问题，不能只按最终问答字符串去重。

</details>

## 7. 模型总说「12」，按什么顺序查？

先写下几次只改一个条件的对照。若答对甲票只是因为常见金额恰好是 12，把完全一样的问题拿去问乙票，就能揭穿它。反过来，只改取餐号时，回答合计的结果**不该**跟着变。

<form class="rag-reel" id="change-one" tabindex="-1" aria-labelledby="change-one-title">
<div class="rag-toolbar">
<strong id="change-one-title">动哪一处，正确答案才应该动？</strong>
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
<figure class="diagram" id="change-one-full" title="三种改法和一个看不见的边界"><img src="assets/change-one.svg" width="480" height="406" alt="甲票问合计应答 12。只改取餐号仍应答 12，改合计应答 17，改问取餐号则应答 18；遮去合计后证据不足。" /></figure>
<p><strong>三种改法和一个看不见的边界</strong>图里写的是按票面应有的结果，不是某个模型的输出。每次都从原来的甲票出发，只做一项改动。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="change-one-1" title="1 / 4　只改无关字段"><img src="assets/change-one-1.svg" width="480" height="406" alt="甲票的取餐号从 18 改成 23，合计 12 不动。问题仍指向合计，答案仍是 12。" /></figure>
<p><strong>只改无关字段</strong>如果回答也跟着换成 23，说明系统可能只挑了醒目的数字。先确认它能分清字段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="change-one-2" title="2 / 4　换成合计不同的乙票"><img src="assets/change-one-2.svg" width="480" height="406" alt="取餐号固定为 18，合计从 12 改成 17，答案箭头指向 17。" /></figure>
<p><strong>换成合计不同的乙票</strong>这里保持问题和版式不变。还答 12 就不能算读对，要查视觉输入、标签映射和语言先验。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="change-one-3" title="3 / 4　保留甲票，只换问题"><img src="assets/change-one-3.svg" width="480" height="406" alt="问题改问取餐号，箭头从合计移到上排，答案应改成 18。" /></figure>
<p><strong>保留甲票，只换问题</strong>图片完全没改。能否随问题改读另一行，比在同一道题上反复答对更有说服力。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="change-one-4" title="4 / 4　裁掉合计所在的下沿"><img src="assets/change-one-4.svg" width="480" height="406" alt="裁切边界上移，下半张被完全遮住，只有取餐号 18 可见，问合计缺少证据。" /></figure>
<p><strong>裁掉合计所在的下沿</strong>这张票没有其他可推导金额的项目。仅凭留下的图无法区分甲乙。先修裁切，或允许回答「无法判断」。</p>
</div>
</div>
</form>

遇到真故障，可以沿这条路线往下查。前一项还过不去时，先别换更复杂的连接器。

1. **看最后喂进去的图。** 合计行是否还在？缩放后「2」和「7」还能分清吗？[L17 09:36–10:55 的居中裁切](#/c/stanford-cs336-2026/lec/lec17?v=draft&section=crop)是处理示例，不是断言 CLIP 训练增强都这样裁。
2. **对齐记录。** 打印票号、配文、问题和答案的对应关系。检查列重排、多图分隔和补齐。若是候选检索，先看真答案在不在菜单里。
3. **认出轴。** 两座塔比较样本；投影只改宽度；交叉读取对视觉键分配；输出概率沿词表分配。四处不能共用一句「做 softmax」解释。
4. **追首词和末尾。** 画出目标和预测输出之间的一格错位。确认每轮是否计分，有效目标的分母是否一致，未来输入是否泄漏。
5. **倒走梯度。** 哪些模块允许更新？输入导数在哪里断开？有梯度但不更新，还要看优化器实际拿到了哪些参数。
6. **测试依赖。** 打乱图像、换提问、仅改局部证据，分别预先写出哪些答案应该变。多种测试都不动才有理由进一步怀疑语言先验；一个反例不能单独定位原因。[再试一张电影票](#/c/stanford-cs336-2026/lec/lec17?v=notes&section=swap-test)。
7. **公平比较。** 固定分辨率、位置数或明确另报位置预算，控制可训练参数、训练样本曝光、损失分母和评测预算。若同时提高分辨率、更换数据并解冻 LM，不能把涨分归给交叉注意力。

## 8. 换几个数字，先答再展开

<details><summary>1. 三对图文有几个正例、几个非配对项？等于九道独立二分类吗？</summary>

一一配对时有 3 个指定正例、6 个非配对项。CLIP 做 3 道行分类和 3 道列分类再平均；同一分数影响两个方向，不是九道独立二分类。六个非配对项也未必都是语义负例。[重看两个分母](#/c/stanford-cs336-2026/lec/ext15?v=notes&section=pair-axis)。

</details>

<details><summary>2. 图是 [2, 16, 8]，W 是 [8, 12]，投影后能直接加到 [2, 7, 12] 的文字上吗？</summary>

得到 `[2, 16, 12]`。16 和 7 既不相等也不能靠单例轴广播，无法直接逐元素相加。沿位置接起来是 `[2, 23, 12]`。

</details>

<details><summary>3. 4 个查询读 16 个有效图像位置，哪条轴加起来是 1？</summary>

每头是 `[B, 4, 16]`，固定一个查询，沿 16 个键的位置归一化。四行可以都偏爱同一列；每列的和不必是 1。多头另加头轴。

</details>

<details><summary>4. 七格例要算几个目标？第一份预测来自哪里？</summary>

第 5、6、7 格为有效目标，共 3 个。第 4 格输出预测第 5 格，不能让第 5 格读完自己再来猜自己。[试着倒着找三支箭头](#/c/stanford-cs336-2026/lec/ext15?v=notes&section=target-slip)。

</details>

<details><summary>5. 固定语言模型后，为什么不能把它后面的损失直接交给投影器？</summary>

损失值 18 不是导数。要知道投影输出怎么影响损失，就要穿过固定函数的输入导数；在标量例里先得 −6，再乘 2、乘 3 得 −36。并不需要更新那个 2。

</details>

<details><summary>6. 复制一份整图向量 16 次，等于保留 16 块网格吗？</summary>

不等于。复制可以补足形状，却无法恢复池化已经丢掉的空间差异。两种原图若得到相同全局向量，复制后仍相同。[回看两个 6 的来路](#/c/stanford-cs336-2026/lec/ext15?v=notes&section=thin-grid)。

</details>

<details><summary>7. 教师只看配文和框，答出了配文没写的小字，能直接当真值吗？</summary>

不能。若两张小票给教师的输入完全相同，真实金额却不同，教师没有区分它们所需的证据。即使碰巧答对，也要用原图或独立记录核实。

</details>

<details><summary>8. 一个头里所有可读位置的值都相同，移动注意力会改变它的输出吗？</summary>

若合法位置非空、权重和为 1 且没有再随机丢弃，输出仍是共同的值。说的是这个头的加权和，不是整个模型的最终回答。[对照最后两条色带](#/c/stanford-cs336-2026/lec/ext15?v=notes&section=read-share)。

</details>

## 来源与使用边界

- Percy Liang，Stanford CS336 Spring 2026，[Lecture 17: Alignment - Multimodality](https://www.youtube.com/watch?v=26FtD08ZpOU)，[固定版讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_17.py)的 `clip`、`siglip`、`llava`、`qwen_vl`。时间按英文字幕定位讲述，不是画面变动时间。整讲见 [L17 笔记](#/c/stanford-cs336-2026/lec/lec17?v=notes)，两篇论文的集中精读在 [L17 资料](#/c/stanford-cs336-2026/lec/lec17?v=materials)。
- Alec Radford 等，2021，[Learning Transferable Visual Models From Natural Language Supervision，arXiv:2103.00020v1](https://arxiv.org/abs/2103.00020v1)，§§2.1–2.5、图 3、§§3.1.2、3.1.4，配对、零样本分类、提示与集成。[arXiv 非独占分发许可](https://arxiv.org/licenses/nonexclusive-distrib/1.0/)不是公众全文翻译许可；此处为自主讲解。
- Haotian Liu、Chunyuan Li、Qingyang Wu、Yong Jae Lee，2023，[Visual Instruction Tuning，arXiv:2304.08485v2](https://arxiv.org/abs/2304.08485v2)，§3、§§4.1–4.2、图 1、表 1–2、式 (1)–(3)。论文采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。这里改用行向量、收据与自拟掩码做非官方讲解。论文或代码许可不代替网页图片、COCO 内容、Vicuna 或 LLaMA 权重、ShareGPT 对话和教师服务的使用许可。
- 收据、分数、梯度、交叉注意力反例和排错对照均为编者教学例；不代表官方实验或实测效果。Qwen-VL 的例子限于原讲所述，不以通用算子推断 Qwen、Flamingo 或 BLIP-2 的完整结构与训练配方。
