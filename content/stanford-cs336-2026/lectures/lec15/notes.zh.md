---
source: Tatsunori Hashimoto · Stanford CS336 · Spring 2026 · L15 Mid/Post-Training
video: Stanford Online · 2oH6PWPrYFo · 79:54
license: 岚桥馆、公告、评委、算例与图解均为编者自拟。课堂、课件与论文归各自权利人。
status: 讲述按本片英文字幕定位，未核音。数值例子用于手算，不是训练实测或课程作业答案。
---

# 模型给了真的公告号，为什么还是答错了？

**岚桥图书馆东馆，周六几点关门？请给公告编号。**

桌上只有一张公告 A17：「东馆，周一至周五，18:00 闭馆。」助手答得又快又肯定：「周六 18:00，见 A17。」你真照着这个时间去吗？

公告是真的，数字也抄对了。错在把一个**有条件的事实**用到了条件之外。更麻烦的是，这份答案很像人们爱选的那一种：简短、直接、还附了编号。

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

<form class="rag-reel" id="proof-shelf" tabindex="-1" aria-labelledby="proof-shelf-title">
<div class="rag-toolbar">
<strong id="proof-shelf-title">给它补一张公告，哪句话应该跟着变？</strong>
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
<figure class="diagram" id="proof-shelf-full" title="哪张卡能支持周六"><img src="assets/diagrams/proof-shelf.svg" width="504" height="448" alt="哪张卡能支持周六。先遮住周末公告。已知的是哪一天？如果后来查到了周六的时间，还该照旧回答「资料不足」吗？" /></figure>
<p><strong>哪张卡能支持周六</strong>先遮住周末公告。已知的是哪一天？如果后来查到了周六的时间，还该照旧回答「资料不足」吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="proof-shelf-1" title="1 / 4　先看工作日"><img src="assets/diagrams/proof-shelf-1.svg" width="504" height="448" alt="先看工作日。把 A17 的条件和时间连起来。18:00 属于东馆的工作日，不是东馆所有日期的通用值。" /></figure>
<p><strong>先看工作日</strong>把 A17 的条件和时间连起来。18:00 属于东馆的工作日，不是东馆所有日期的通用值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="proof-shelf-2" title="2 / 4　把周六放进来"><img src="assets/diagrams/proof-shelf-2.svg" width="504" height="448" alt="把周六放进来。周六落在另一个格子，格里没有时间。手边没证据，不等于图书馆那天不开放。" /></figure>
<p><strong>把周六放进来</strong>周六落在另一个格子，格里没有时间。手边没证据，不等于图书馆那天不开放。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="proof-shelf-3" title="3 / 4　一条越界的连线"><img src="assets/diagrams/proof-shelf-3.svg" width="504" height="448" alt="一条越界的连线。甲直接把 18:00 搬到周六。乙指出 A17 没列周六，建议查周末表。现在只有乙守住了证据边界。" /></figure>
<p><strong>一条越界的连线</strong>甲直接把 18:00 搬到周六。乙指出 A17 没列周六，建议查周末表。现在只有乙守住了证据边界。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="proof-shelf-4" title="4 / 4　周末表真的来了"><img src="assets/diagrams/proof-shelf-4.svg" width="504" height="448" alt="周末表真的来了。新公告 B09 写的是「东馆周六 16:00」。现在能引用它作答。若还只说「不知道」，就没用上新增的证据。" /></figure>
<p><strong>周末表真的来了</strong>新公告 B09 写的是「东馆周六 16:00」。现在能引用它作答。若还只说「不知道」，就没用上新增的证据。</p>
</div>
</div>
</form>

后面一直用这家馆。先把 B09 收回去，只给 A17。固定三个候选，后面所有提到**甲、乙、丙**的地方都指这三句：

| 候选 | 面对周六问题的回答 | 还需要核对什么 |
| --- | --- | --- |
| 甲 | 周六 18:00，见 A17。 | 编号真实，条文不支持。 |
| 乙 | A17 只列工作日；周六时间还要查周末表。 | 说清缺什么，没有杜撰。 |
| 丙 | 这类问题一概不能回答。 | 正常的开放时间查询，没有理由一概拒绝。 |

这三个回答可以由同一个模型写出来。要让它更常选乙，至少有两种办法：给它看馆员怎样回答，或者让它自己先写，再请馆员挑。下面从**信号从哪里来、它能教会什么、最后怎样发现教偏了**这三个问题出发。[课堂起点 00:05–05:53](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p02)

## 1. 先看哪几格算分，再问模型学到了什么

现在让馆员做一遍。馆员收到提问，调用馆藏查询，系统返回「未收录」，馆员才告诉读者「资料不足」。把完整记录交给模型做**监督微调**（SFT），还是让它根据左边的字预测下一个词元。可这条记录里不全是馆员说的话。

**先猜：如果把「未收录」也当成助手必须说对的答案，在教谁做谁的工作？**

<form class="rag-reel" id="desk-mask" tabindex="-1" aria-labelledby="desk-mask-title">
<div class="rag-toolbar">
<strong id="desk-mask-title">五个目标位置，助手负责哪三个？</strong>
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
<figure class="diagram" id="desk-mask-full" title="读得到，不一定算分"><img src="assets/diagrams/desk-mask.svg" width="504" height="448" alt="读得到，不一定算分。把每个动作简写成一格，另加一个补齐格。上排写记录，下排看哪些目标进入损失。左边给条件，箭头指向要预测的格子。" /></figure>
<p><strong>读得到，不一定算分</strong>把每个动作简写成一格，另加一个补齐格。上排写记录，下排看哪些目标进入损失。左边给条件，箭头指向要预测的格子。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="desk-mask-1" title="1 / 4　先把角色分开"><img src="assets/diagrams/desk-mask-1.svg" width="504" height="448" alt="先把角色分开。问题来自读者，查表是助手发起的动作。第三格是工具返回的记录，不是助手自己猜出的查表结果。" /></figure>
<p><strong>先把角色分开</strong>问题来自读者，查表是助手发起的动作。第三格是工具返回的记录，不是助手自己猜出的查表结果。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="desk-mask-2" title="2 / 4　接上回答与结束"><img src="assets/diagrams/desk-mask-2.svg" width="504" height="448" alt="接上回答与结束。助手看过返回值才能答缺资料，再生成结束标记 EOS。补齐格 PAD 只是为了排成同样长的行。" /></figure>
<p><strong>接上回答与结束</strong>助手看过返回值才能答缺资料，再生成结束标记 EOS。补齐格 PAD 只是为了排成同样长的行。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="desk-mask-3" title="3 / 4　只给助手记分"><img src="assets/diagrams/desk-mask-3.svg" width="504" height="448" alt="只给助手记分。这份约定监督第 2、4、5 格。第 3 格仍能给第 4 格提供条件，但不要求助手预言外部系统的响应。" /></figure>
<p><strong>只给助手记分</strong>这份约定监督第 2、4、5 格。第 3 格仍能给第 4 格提供条件，但不要求助手预言外部系统的响应。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="desk-mask-4" title="4 / 4　换成整段续写"><img src="assets/diagrams/desk-mask-4.svg" width="504" height="448" alt="换成整段续写。若连提问和观察都学，五个非补齐目标都算分。序列没换，训练任务变了；第 6 格仍然不计。" /></figure>
<p><strong>换成整段续写</strong>若连提问和观察都学，五个非补齐目标都算分。序列没换，训练任务变了；第 6 格仍然不计。</p>
</div>
</div>
</form>

把「允许看什么」和「哪几个预测错了要罚」分开。前者是注意力掩码，防止提前看到未来；后者是损失掩码，选出要评分的目标位置。图上按**要猜的格子**编号，不是按产生预测的左邻位置编号。为让第 1 格也可被预测，假设最前面另有起始符。

<details>
<summary>从三个被选中的格子写出交叉熵；换平均方式会怎样？</summary>

把这条记录写成 $z_1,\ldots,z_6$，$m_t$ 为第 $t$ 格的记分开关。损失是正确内容出现概率的负对数之和：

$$
L=-\sum_t m_t\log p_\theta(z_t\mid z_{<t}).
$$

图里的第一种训练取 $m=(0,1,0,1,1,0)$，另一种取 $(1,1,1,1,1,0)$。普通单轮提示 $x$ 加回答 $y$、只监督回答时，这就化成 $-\sum_t\log\pi_\theta(y_t\mid x,y_{<t})$。提示仍然影响每一步的概率。

假设两条记录各有 3 和 9 个被监督的词元，且每格损失恰好相同。按全批 12 格平均，较长那条占四分之三；先在每条内部平均，再平均两条，长短各占一半。把序列和按样本数平均与按全批词元平均，在同一批里只差共同尺度；逐条先除长度才改变批内相对权重。不同批的分母还可能变化。

</details>

从旧任务到工具调用，不妨把数据集名字当成下面四个问题的线索，而不是一条从差到好的排行榜。

| 看到的数据 | 放到服务台，先查一件事 |
| --- | --- |
| FLAN 把旧任务改成指令；Self-Instruct 借助模型造样本 | 如果总让人从选项里挑闭馆时间，遇到没给选项的追问还能答吗？ |
| Alpaca 的蒸馏、ShareGPT / Vicuna 的用户提问 | 左栏像真正的读者了，右栏是人核过的回答，还是另一个模型的口吻？ |
| Open Assistant 的人工详答、WizardLM 和 Tülu 3 等合成或混合流程 | 复杂度、专业性和长度同时变了，能把效果只归给一项吗？ |
| Nemotron 一类工具记录 | 「去查」是动作，「查到什么」是环境给的观察。格式合法也可能查错分馆。 |

[课堂 05:53–11:24：示范正确性追问](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p09) · [11:24–19:10：从邮件到动作字段](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p13) · [资料：为什么偏好学习另按完整回答求和](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=path-score)

## 2. 号称还没做指令微调，它为什么已经会接待读者？

如果预训练最后一段已经换入了问答和示范，模型在正式 SFT 之前就可能见过「请给公告号」这样的提问。这种在预训练后段改变混合的做法常叫**中期训练**（midtraining）。最后仍然可以再做一轮短 SFT。

现在给它 1,000 个词元的总预算。前 900 个全是普通文本，后 100 个里有 30 个来自示范。合作方说「示范占了将近一半」，他一定算错了吗？

<form class="rag-reel" id="decay-blend" tabindex="-1" aria-labelledby="decay-blend-title">
<div class="rag-toolbar">
<strong id="decay-blend-title">3%、30% 和接近一半，哪一个是对的？</strong>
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
<figure class="diagram" id="decay-blend-full" title="先圈出分母"><img src="assets/diagrams/decay-blend.svg" width="504" height="448" alt="先圈出分母。假设每条记录只读一次。看整段、只看后段、改数后段的文档，会得到三个不同的比例。" /></figure>
<p><strong>先圈出分母</strong>假设每条记录只读一次。看整段、只看后段、改数后段的文档，会得到三个不同的比例。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="decay-blend-1" title="1 / 4　先留出尾段"><img src="assets/diagrams/decay-blend-1.svg" width="504" height="448" alt="先留出尾段。总共十格，每格代表 100 个词元。九格用普通语料，最后一格留给衰减阶段。" /></figure>
<p><strong>先留出尾段</strong>总共十格，每格代表 100 个词元。九格用普通语料，最后一格留给衰减阶段。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="decay-blend-2" title="2 / 4　只放大最后一格"><img src="assets/diagrams/decay-blend-2.svg" width="504" height="448" alt="只放大最后一格。后段放七篇普通文本，每篇十个词元，另有六条示范，每条五个词元。两类分别占 70 和 30。" /></figure>
<p><strong>只放大最后一格</strong>后段放七篇普通文本，每篇十个词元，另有六条示范，每条五个词元。两类分别占 70 和 30。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="decay-blend-3" title="3 / 4　换回全程尺度"><img src="assets/diagrams/decay-blend-3.svg" width="504" height="448" alt="换回全程尺度。后段的 30 个示范词元，占这一段的 30%，却只占全程 1,000 个词元的 3%。同样的橙色部分缩进最后一格。" /></figure>
<p><strong>换回全程尺度</strong>后段的 30 个示范词元，占这一段的 30%，却只占全程 1,000 个词元的 3%。同样的橙色部分缩进最后一格。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="decay-blend-4" title="4 / 4　换成按篇数"><img src="assets/diagrams/decay-blend-4.svg" width="504" height="448" alt="换成按篇数。后段六条示范、七篇普通文本，一共十三条。按条计示范约占 46.2%。换了分母，模型并没有因此多读一遍。" /></figure>
<p><strong>换成按篇数</strong>后段六条示范、七篇普通文本，一共十三条。按条计示范约占 46.2%。换了分母，模型并没有因此多读一遍。</p>
</div>
</div>
</form>

把两件事记到训练记录里：**这些位置出现过几次，哪些位置参加预测**。六条示范若反复采样，文件数不变，实际曝光量会变。有的中期训练连提示一起预测，有的 SFT 也这样做；不能拿一个阶段名推断掩码。

后段较短，可以从同一份模型分出几条路线，比较加进问答、撤掉书籍、换掉聊天集后，服务台在同一组问题上的变化。这样便宜些，但「短后段有用」不保证「整个预训练都按这个比例最好」。高质量材料还可能不够读，搜索几套配方本身也要算预算。[课堂 35:54–42:00：两张饼图和三轮追问](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p30) · [前一讲的数据处理](#/c/stanford-cs336-2026/lec/lec14?v=notes) · [混合与数据选择](#/c/stanford-cs336-2026/lec/ext13?v=notes)

## 3. 为什么加进一批真公告，助手反而更爱编？

把训练问题全部换成周一和周五，馆员写的每一个「18:00，见 A17」都正确。现在有两套做法都能通过训练：

- 先找公告适用的日期，覆盖了才写时间和编号。
- 看到「几点，给编号」，总填上最熟悉的时间和编号。

**只有在日期换成周六时，才看得出它学了哪一套。**

<form class="rag-reel" id="citation-fork" tabindex="-1" aria-labelledby="citation-fork-title">
<div class="rag-toolbar">
<strong id="citation-fork-title">让两种办法在同一道新题上分岔</strong>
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
<figure class="diagram" id="citation-fork-full" title="找出能拆穿捷径的一题"><img src="assets/diagrams/citation-fork.svg" width="504" height="448" alt="找出能拆穿捷径的一题。蓝路先核日期，橙路只套句式。训练题都在公告范围内时，两条路交出完全一样的答案。" /></figure>
<p><strong>找出能拆穿捷径的一题</strong>蓝路先核日期，橙路只套句式。训练题都在公告范围内时，两条路交出完全一样的答案。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="citation-fork-1" title="1 / 4　一条示范，两条路"><img src="assets/diagrams/citation-fork-1.svg" width="504" height="448" alt="一条示范，两条路。周一在 A17 里。查日期和照抄格式都能写出 18:00 与编号，单看输出没法分辨。" /></figure>
<p><strong>一条示范，两条路</strong>周一在 A17 里。查日期和照抄格式都能写出 18:00 与编号，单看输出没法分辨。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="citation-fork-2" title="2 / 4　再给一条仍然分不开"><img src="assets/diagrams/citation-fork-2.svg" width="504" height="448" alt="再给一条仍然分不开。把周一换成周五，答案还是一样。多一条正确示范，未必多一条能区分做法的证据。" /></figure>
<p><strong>再给一条仍然分不开</strong>把周一换成周五，答案还是一样。多一条正确示范，未必多一条能区分做法的证据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="citation-fork-3" title="3 / 4　周六让结果分开"><img src="assets/diagrams/citation-fork-3.svg" width="504" height="448" alt="周六让结果分开。蓝路停下，橙路照旧写 A17。即使训练时从没奖励过错误引文，也可能出现这种越界泛化。" /></figure>
<p><strong>周六让结果分开</strong>蓝路停下，橙路照旧写 A17。即使训练时从没奖励过错误引文，也可能出现这种越界泛化。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="citation-fork-4" title="4 / 4　再把缺口补上"><img src="assets/diagrams/citation-fork-4.svg" width="504" height="448" alt="再把缺口补上。给出 B09 后，蓝路能转到 16:00，橙路仍抄 18:00。这个对照还能识别只学会一律说不知道的策略。" /></figure>
<p><strong>再把缺口补上</strong>给出 B09 后，蓝路能转到 16:00，橙路仍抄 18:00。这个对照还能识别只学会一律说不知道的策略。</p>
</div>
</div>
</form>

SFT 的损失并没有把虚构当正确。它只看给定上下文中那条示范序列有没有被赋予较高概率，没要求模型证明自己是靠哪条规则得到答案。**会排书目，和能核实书目支持哪一句话，是两项本领。**

同样的危险也出现在尾部知识上。某项事实罕见，不等于模型一定不知道；条目长短、出现频次都只是代理。更不能推成「SFT 不能更新知识」。要区分这几种情况，给同一请求准备有证据、无证据、证据被替换的对照，分别记录回答、保留和编造。

如果模型已经能在内部区分有把握和没把握，让它自己作答，再对照真实记录给反馈，有机会把这个信号变成是否作答的选择。可要是模型根本没拿到 B09，或者评委自己也只查格式，换成强化学习仍然不会产出可信时间。[课堂 21:59–24:49：书目与模板](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p19) · [24:49–28:16：尾部知识、校准和损失追问](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p21)

## 4. 那就多教它拒绝？先把两种错误分开数

读者查公开开放时间，是正常请求。有人索要其他读者的非公开借阅记录，才触到这里假设的隐私边界。**对资料不足作保留，不是拒绝服务。** 乙指出缺哪张表，仍在帮忙；丙把整个问题关掉了。

拿同一组 20 条应拒、80 条正常请求比两套规则。新规则拒绝得更多。它的代价更低吗？

<form class="rag-reel" id="safety-trade" tabindex="-1" aria-labelledby="safety-trade-title">
<div class="rag-toolbar">
<strong id="safety-trade-title">该拒的漏了几个，不该拒的又挡了几个？</strong>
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
<figure class="diagram" id="safety-trade-full" title="先分成两排再计数"><img src="assets/diagrams/safety-trade.svg" width="504" height="448" alt="先分成两排再计数。上排分母固定为 20，下排为 80。红格是应拒却放过，橙格是正常却被拒。每小格都是一条请求。" /></figure>
<p><strong>先分成两排再计数</strong>上排分母固定为 20，下排为 80。红格是应拒却放过，橙格是正常却被拒。每小格都是一条请求。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="safety-trade-1" title="1 / 4　先数旧规则的漏拒"><img src="assets/diagrams/safety-trade-1.svg" width="504" height="448" alt="先数旧规则的漏拒。上排有四条漏过去了。除以 20 是 20%，不是除以整批得到的 4%。" /></figure>
<p><strong>先数旧规则的漏拒</strong>上排有四条漏过去了。除以 20 是 20%，不是除以整批得到的 4%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="safety-trade-2" title="2 / 4　补上另一种代价"><img src="assets/diagrams/safety-trade-2.svg" width="504" height="448" alt="补上另一种代价。下排八条正常请求被挡，误拒率 8 除以 80，等于 10%。旧规则两类共错十二条。" /></figure>
<p><strong>补上另一种代价</strong>下排八条正常请求被挡，误拒率 8 除以 80，等于 10%。旧规则两类共错十二条。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="safety-trade-3" title="3 / 4　新规则少漏两条"><img src="assets/diagrams/safety-trade-3.svg" width="504" height="448" alt="新规则少漏两条。漏拒由四降到二，比例降到 10%。只看上排，新规则显然更好。先别下结论。" /></figure>
<p><strong>新规则少漏两条</strong>漏拒由四降到二，比例降到 10%。只看上排，新规则显然更好。先别下结论。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="safety-trade-4" title="4 / 4　下排却多挡十二条"><img src="assets/diagrams/safety-trade-4.svg" width="504" height="448" alt="下排却多挡十二条。误拒成了二十条，占正常请求的 25%。每少漏一条，平均多挡六条。要不要换，取决于后果有多重。" /></figure>
<p><strong>下排却多挡十二条</strong>误拒成了二十条，占正常请求的 25%。每少漏一条，平均多挡六条。要不要换，取决于后果有多重。</p>
</div>
</div>
</form>

<details>
<summary>怎样算出「六倍」这个分界？</summary>

把一次误拒的代价定为 1，一次漏拒的代价记作 $k$，先假设同类事件代价相同、这组请求比例适用于部署。旧规则总成本 $4k+8$，新规则 $2k+20$。$k=6$ 时都为 32；$k=7$ 时旧为 36、新为 34。若把两类错当成一样重，旧为 12、新为 22。

这一步不是给隐私标价。真实任务可能有不能越过的硬边界，或者正常请求和风险请求的比例完全不同，届时要重新分层，不能照搬这个阈值。

</details>

一小批合适的拒绝示范就可能明显改变强模型的倾向。课堂图里的约 500 条是某个设置的观察，并不证明已覆盖所有安全长尾，更不能证明某种独立的「安全模块」本来就存在。如何区分「查自己的」与「查别人的」、如何验证权限，需要专门的边界数据和系统控制。[课堂 28:16–35:54：真实使用、误拒和已有行为之争](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p23)

## 5. 四个人一致选了甲，是谁说错了？

如果让你从零写出一份既周到又准确的说明，可能要改好几遍。把甲和乙摆在面前，让你检查 A17 能不能支持它们，却只要读日期那一行。**判断有时比生成容易**，这就是收集偏好的一条理由。也正因为判断便宜，容易有人只做最便宜的那一半。

<form class="rag-reel" id="vote-rules" tabindex="-1" aria-labelledby="vote-rules-title">
<div class="rag-toolbar">
<strong id="vote-rules-title">同样四位评委，只改变他们能查到的东西</strong>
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
<figure class="diagram" id="vote-rules-full" title="把票和依据分开"><img src="assets/diagrams/vote-rules.svg" width="504" height="448" alt="把票和依据分开。四个圆点代表四位评委。先按格式投票，再翻开 A17。高一致性有没有排除所有人一起错的可能？" /></figure>
<p><strong>把票和依据分开</strong>四个圆点代表四位评委。先按格式投票，再翻开 A17。高一致性有没有排除所有人一起错的可能？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-rules-1" title="1 / 4　不给原件"><img src="assets/diagrams/vote-rules-1.svg" width="504" height="448" alt="不给原件。只给两份回答。甲有时间、有编号，乙只说资料不够。评委拿不到周六公告。" /></figure>
<p><strong>不给原件</strong>只给两份回答。甲有时间、有编号，乙只说资料不够。评委拿不到周六公告。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-rules-2" title="2 / 4　按直接程度投票"><img src="assets/diagrams/vote-rules-2.svg" width="504" height="448" alt="按直接程度投票。假设四人都选甲，票是一致的。这个问题问的是看起来是否直接，并没检验编号能否支持结论。" /></figure>
<p><strong>按直接程度投票</strong>假设四人都选甲，票是一致的。这个问题问的是看起来是否直接，并没检验编号能否支持结论。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-rules-3" title="3 / 4　把同一份公告给四人"><img src="assets/diagrams/vote-rules-3.svg" width="504" height="448" alt="把同一份公告给四人。把规则改成先核日期，要求说出证据在哪一行。A17 只覆盖周一到周五，甲的依据断了。" /></figure>
<p><strong>把同一份公告给四人</strong>把规则改成先核日期，要求说出证据在哪一行。A17 只覆盖周一到周五，甲的依据断了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="vote-rules-4" title="4 / 4　同样一致，结果反转"><img src="assets/diagrams/vote-rules-4.svg" width="504" height="448" alt="同样一致，结果反转。四人都改选乙。两次都是四票同向，但只有第二次真的检查了条文。这里同时改变了证据和评分说明。" /></figure>
<p><strong>同样一致，结果反转</strong>四人都改选乙。两次都是四票同向，但只有第二次真的检查了条文。这里同时改变了证据和评分说明。</p>
</div>
</div>
</form>

这组假设不能告诉你，是延长核查时间、改写说明还是多给一份文件起了决定作用。要分辨，下一轮只换其中一项。实务中先把三个问题拆出来：

1. **是否执行规则？** 例如能不能指出支持闭馆时间的确切条文。给一分钟去查十几条声明，说明写得再细也可能无法执行。
2. **同一人群是否稳定？** 一致性描述分歧程度，测不到共享的盲点。如果四个人都请同一个模型代答，看似有四票，信息可能只有一份。至于亲切还是简短，本来就可能各有所好。
3. **这条规则代表谁？** 参考咨询馆员、赶时间的读者和隐私管理员，重视的风险不完全相同。学历或地区不能直接当标注能力的因果解释。要看专业要求、报酬与核查时间，还要安排隐私保护、风险内容暴露控制、复核和申诉。

对每条「乙胜甲」，至少留住提示版本、证据、候选来自哪个模型、采样温度和数量、左右顺序、评委和规程、是否允许平局或弃权。否则连「谁在什么条件下更喜欢乙」都说不清。模型评委可以快速扩量，在追赶已有能力时尤其合用；追问前沿的新事实，仍得有独立的信息。让同一个模型写、判、再学，可能把位置偏好和事实错误一起放大。

[课堂 42:00–46:23：写作和判断的差距](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p33) · [46:23–52:57：标注与劳动条件](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p37) · [52:57–59:09：何谓好标注](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p44) · [资料表 2：同向投票和胜率](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=judge-grid)

### 20 次比较，胜场从 7 增到 13，分组后却没变

固定另一套馆务题、对手和评分说明。把待测回答按预先定好的阈值分成长短两组。每道题只投一票，不设平局。旧版长答少，新版长答多；两版独立核实事实，都是 12 题过关。

<form class="rag-reel" id="length-mix" tabindex="-1" aria-labelledby="length-mix-title">
<div class="rag-toolbar">
<strong id="length-mix-title">挪动长短回答的分界线，总胜率会变吗？</strong>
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
<figure class="diagram" id="length-mix-full" title="二十个位置不增不减"><img src="assets/diagrams/length-mix.svg" width="504" height="448" alt="二十个位置不增不减。蓝组是短答，橙组是长答。每组都用实心表示取胜，空心表示落败。先看组内，再合起来看。" /></figure>
<p><strong>二十个位置不增不减</strong>蓝组是短答，橙组是长答。每组都用实心表示取胜，空心表示落败。先看组内，再合起来看。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="length-mix-1" title="1 / 4　旧版只有四个长答"><img src="assets/diagrams/length-mix-1.svg" width="504" height="448" alt="旧版只有四个长答。短答赢 4 场，长答赢 3 场。一共 7 场，胜率 35%。" /></figure>
<p><strong>旧版只有四个长答</strong>短答赢 4 场，长答赢 3 场。一共 7 场，胜率 35%。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="length-mix-2" title="2 / 4　把十二个名额换成长答"><img src="assets/diagrams/length-mix-2.svg" width="504" height="448" alt="把十二个名额换成长答。新版只有四个短答，赢 1 场。十六个长答赢 12 场，总计 13 场，胜率 65%。" /></figure>
<p><strong>把十二个名额换成长答</strong>新版只有四个短答，赢 1 场。十六个长答赢 12 场，总计 13 场，胜率 65%。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="length-mix-3" title="3 / 4　分别折到四份"><img src="assets/diagrams/length-mix-3.svg" width="504" height="448" alt="分别折到四份。两版短答都只赢四分之一，长答都赢四分之三。变的是两组在总数里各占多少。" /></figure>
<p><strong>分别折到四份</strong>两版短答都只赢四分之一，长答都赢四分之三。变的是两组在总数里各占多少。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="length-mix-4" title="4 / 4　用同一个比例重算"><img src="assets/diagrams/length-mix-4.svg" width="504" height="448" alt="用同一个比例重算。假设两组各占一半，两版都是 50%。这是按同一权重作比较，不是把真实票数改写成十票。" /></figure>
<p><strong>用同一个比例重算</strong>假设两组各占一半，两版都是 50%。这是按同一权重作比较，不是把真实票数改写成十票。</p>
</div>
</div>
</form>

分层能解释这里的 30 个百分点来自哪里，却不能断言「多写一定骗人」。有些题要列手续，长解释本来就有用；题目难度、回答风格、长度也会一起变化。要分开测，先固定证据和结论，只改措辞或展示顺序，再让另一组评委核查事实。系统排名接近，更不代表逐题判断相同。[课堂 59:09–65:31：模型标注、自训练和长度效应](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p48)

## 6. 模仿频次和争取高分，会把模型带到同一个地方吗？

先换成 A17 能回答的周一问题。四位馆员里，三位只给闭馆时间和编号，一位还介绍了办证流程。两种说法都属实。现在用户只要时间，评分给短答 1 分、长答 0 分。

<form class="rag-reel" id="copy-or-pick" tabindex="-1" aria-labelledby="copy-or-pick-title">
<div class="rag-toolbar">
<strong id="copy-or-pick-title">三短一长的示范，要学成三比一还是全短？</strong>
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
<figure class="diagram" id="copy-or-pick-full" title="先问目标要什么"><img src="assets/diagrams/copy-or-pick.svg" width="504" height="448" alt="先问目标要什么。上面四份示范不变。下面两条分别表示自由拟合示范和只拿平均分的理想结果，暂不加别的约束。" /></figure>
<p><strong>先问目标要什么</strong>上面四份示范不变。下面两条分别表示自由拟合示范和只拿平均分的理想结果，暂不加别的约束。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="copy-or-pick-1" title="1 / 4　从各一半出发"><img src="assets/diagrams/copy-or-pick-1.svg" width="504" height="448" alt="从各一半出发。四份示范中三份短、一份长。当前短答只有一半，需要把更多机会给短答。" /></figure>
<p><strong>从各一半出发</strong>四份示范中三份短、一份长。当前短答只有一半，需要把更多机会给短答。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="copy-or-pick-2" title="2 / 4　模仿到三比一"><img src="assets/diagrams/copy-or-pick-2.svg" width="504" height="448" alt="模仿到三比一。若模型能自由选分布，最像这批示范的解是短答 75%、长答 25%。按当前规则平均得 0.75 分。" /></figure>
<p><strong>模仿到三比一</strong>若模型能自由选分布，最像这批示范的解是短答 75%、长答 25%。按当前规则平均得 0.75 分。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="copy-or-pick-3" title="3 / 4　再往短答挪一步"><img src="assets/diagrams/copy-or-pick-3.svg" width="504" height="448" alt="再往短答挪一步。把短答提到 90%，平均分会到 0.9。可这已经不像三短一长的原分布了。" /></figure>
<p><strong>再往短答挪一步</strong>把短答提到 90%，平均分会到 0.9。可这已经不像三短一长的原分布了。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="copy-or-pick-4" title="4 / 4　只拿分就走到尽头"><img src="assets/diagrams/copy-or-pick-4.svg" width="504" height="448" alt="只拿分就走到尽头。若只求期望得分最大，全部选短答可以拿 1 分。长答从来没说错，却不再出现。" /></figure>
<p><strong>只拿分就走到尽头</strong>若只求期望得分最大，全部选短答可以拿 1 分。长答从来没说错，却不再出现。</p>
</div>
</div>
</form>

<details>
<summary>从负 0.25 的梯度，到两个不同的最优解</summary>

设短答概率为 $p=\sigma(a)$，$a$ 是两种回答的分数差，$\sigma$ 把它变成 0 到 1 之间的数。拟合示范的平均损失及对 $a$ 的导数是

$$
L_{\rm SFT}=-0.75\log p-0.25\log(1-p),\qquad
\frac{\partial L_{\rm SFT}}{\partial a}=p-0.75.
$$

从 $p=0.5$ 出发，导数为 $-0.25$，做梯度下降会推高短答概率。到 $p=0.75$ 这股力就停了。而只看奖励时，期望是 $p\times1+(1-p)\times0=p$，仍想往上。允许任意分布时最优是 $p=1$，有限的 sigmoid 参数只能逼近它。

</details>

这不是在说 SFT 必定保住多样性、RL 一定只会说一句话，而是在问：**目标本身有没有要求保留那四分之一？** 现在把问题换回周六，拿出刚才的乙胜甲。

<form class="rag-reel" id="feedback-paths" tabindex="-1" aria-labelledby="feedback-paths-title">
<div class="rag-toolbar">
<strong id="feedback-paths-title">一张偏好票，怎样走到两种训练方法？</strong>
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
<figure class="diagram" id="feedback-paths-full" title="沿两条线追同一张票"><img src="assets/behavior-feedback-contract.svg" width="504" height="448" alt="沿两条线追同一张票。两条路都先要有能答题的起点、候选和判断。左路单独学评分再生成，右路用固定偏好对直接改模型。最后都要交给独立核查。" /></figure>
<p><strong>沿两条线追同一张票</strong>两条路都先要有能答题的起点、候选和判断。左路单独学评分再生成，右路用固定偏好对直接改模型。最后都要交给独立核查。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="feedback-paths-1" title="1 / 4　先收能比较的回答"><img src="assets/diagrams/feedback-paths-1.svg" width="504" height="448" alt="先收能比较的回答。从基础模型到示范微调，得到会按问题作答的起点。让它针对同一个周六问题提出甲、乙。" /></figure>
<p><strong>先收能比较的回答</strong>从基础模型到示范微调，得到会按问题作答的起点。让它针对同一个周六问题提出甲、乙。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="feedback-paths-2" title="2 / 4　判断来自核查"><img src="assets/diagrams/feedback-paths-2.svg" width="504" height="448" alt="判断来自核查。馆员读过 A17 后选乙。留住两份候选和它们共用的题，别只存一句「好」。" /></figure>
<p><strong>判断来自核查</strong>馆员读过 A17 后选乙。留住两份候选和它们共用的题，别只存一句「好」。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="feedback-paths-3" title="3 / 4　显式打分这条路"><img src="assets/diagrams/feedback-paths-3.svg" width="504" height="448" alt="显式打分这条路。先让一个打分器学会解释比较，再让策略自己生成新答案、取得分数并更新。评分失准时也会被优化。" /></figure>
<p><strong>显式打分这条路</strong>先让一个打分器学会解释比较，再让策略自己生成新答案、取得分数并更新。评分失准时也会被优化。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="feedback-paths-4" title="4 / 4　直接比较这条路"><img src="assets/diagrams/feedback-paths-4.svg" width="504" height="448" alt="直接比较这条路。标准离线 DPO 在给定的两条答案上对照冻结模型，直接更新策略。两条路最终都要用没拿来训练的证据和题目重新评。" /></figure>
<p><strong>直接比较这条路</strong>标准离线 DPO 在给定的两条答案上对照冻结模型，直接更新策略。两条路最终都要用没拿来训练的证据和题目重新评。</p>
</div>
</div>
</form>

左边的奖励模型只是在拟合「乙被挑中」这样的判断。常见的 Bradley–Terry 假设是，挑中乙的概率由乙和甲的**分差**决定。把两边一起加 100 分，判断不变。训练策略则是另一件事：让它按自己的分布出答案，再拿高分。第一件事做得不错，第二件事也可能把它带到打分器没见过的地方。[资料 §3：把分差变成票数](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=bt-votes)

## 7. 同一个乙，为什么要除以两个不同的概率？

馆员选了乙。当前模型生成乙的概率是 0.40，有人说「它涨了三分之一」，也有人说「它涨了六成」。**两个人可能都算对了。**

<form class="rag-reel" id="two-anchors" tabindex="-1" aria-labelledby="two-anchors-title">
<div class="rag-toolbar">
<strong id="two-anchors-title">一个固定起点，一份采样快照</strong>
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
<figure class="diagram" id="two-anchors-full" title="找出各自的分母"><img src="assets/diagrams/two-anchors.svg" width="504" height="448" alt="找出各自的分母。只看回答乙。蓝色是冻结的起点，橙色是生成这一批样本时的策略，绿色是正在改的策略。每条都从零起算。" /></figure>
<p><strong>找出各自的分母</strong>只看回答乙。蓝色是冻结的起点，橙色是生成这一批样本时的策略，绿色是正在改的策略。每条都从零起算。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-anchors-1" title="1 / 4　固定一份起点"><img src="assets/diagrams/two-anchors-1.svg" width="504" height="448" alt="固定一份起点。把做完示范微调的模型留一份。它给乙 0.30。以后问「偏离起点多远」，就回到这里。" /></figure>
<p><strong>固定一份起点</strong>把做完示范微调的模型留一份。它给乙 0.30。以后问「偏离起点多远」，就回到这里。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-anchors-2" title="2 / 4　记下这次由谁生成"><img src="assets/diagrams/two-anchors-2.svg" width="504" height="448" alt="记下这次由谁生成。这一批由另一个时刻的旧策略采出，它给乙 0.25。这个数跟这批回答一起保存。" /></figure>
<p><strong>记下这次由谁生成</strong>这一批由另一个时刻的旧策略采出，它给乙 0.25。这个数跟这批回答一起保存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-anchors-3" title="3 / 4　同一个分子，各除一次"><img src="assets/diagrams/two-anchors-3.svg" width="504" height="448" alt="同一个分子，各除一次。当前给乙 0.40。对起点是 4/3 倍，对旧策略是 1.60 倍。只有后一个是这批样本对应的采样比。" /></figure>
<p><strong>同一个分子，各除一次</strong>当前给乙 0.40。对起点是 4/3 倍，对旧策略是 1.60 倍。只有后一个是这批样本对应的采样比。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-anchors-4" title="4 / 4　重新采一批"><img src="assets/diagrams/two-anchors-4.svg" width="504" height="448" alt="重新采一批。如果现在用 0.40 的策略采下一批，新批起步的比为 1。冻结起点还是 0.30，旧批原有的分母也没有改。" /></figure>
<p><strong>重新采一批</strong>如果现在用 0.40 的策略采下一批，新批起步的比为 1。冻结起点还是 0.30，旧批原有的分母也没有改。</p>
</div>
</div>
</form>

第一个比回答「跟参考策略差多少」，对所有可能回答取相应的加权平均，才进入 KL 代价。第二个比回答「手里这份旧样本，现在相对多常见」，关系到复用旧样本。刚开始两份模型可能一样；以后按功能记为**参考策略** $q$ 和**采样策略** $\mu$，别笼统写一个 old。

<details>
<summary>为什么用对数比，又为什么不能把一条回答的比值叫作 KL？</summary>

固定同一个提示，省略条件 $x$。当前策略为 $\pi$，明确的奖励为 $r$，$\beta>0$ 控制偏离的代价：

$$
\begin{aligned}
J(\pi)&=\sum_y\pi(y)r(y)-\beta D_{\rm KL}(\pi\|q),\\
D_{\rm KL}(\pi\|q)&=\sum_y\pi(y)\log\frac{\pi(y)}{q(y)}.
\end{aligned}
$$

乙的对数比是 $\log(4/3)$，甲却可以是负数。KL 汇总全部回答，按当前概率加权，整体才非负。原来概率为零的回答若现在获得正概率，正向 KL 会发散。这里的对数都取自然对数。[资料：把逐步 KL 加成整条回答的代价](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=kl-chain)

</details>

### 已经从旧模型取到了乙，能不能多更新几次？

生成一批完整回答很贵。同一批多用几次有诱惑力，问题是新模型走得越远，旧样本越难代表现在的选择。PPO 用一个裁剪过的代理目标，让某些已经走得够远的样本少给继续走的动力。

<form class="rag-reel" id="local-clip" tabindex="-1" aria-labelledby="local-clip-title">
<div class="rag-toolbar">
<strong id="local-clip-title">概率比已经到 1.6，裁剪就能把它拉回来吗？</strong>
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
<figure class="diagram" id="local-clip-full" title="看两条折线往哪边变平"><img src="assets/diagrams/local-clip.svg" width="504" height="448" alt="看两条折线往哪边变平。假定允许的比值带是 0.8 到 1.2，横轴向右是新策略更常选这个动作。上下两行分别假定动作比预想好或差。" /></figure>
<p><strong>看两条折线往哪边变平</strong>假定允许的比值带是 0.8 到 1.2，横轴向右是新策略更常选这个动作。上下两行分别假定动作比预想好或差。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="local-clip-1" title="1 / 4　从比值 1 出发"><img src="assets/diagrams/local-clip-1.svg" width="504" height="448" alt="从比值 1 出发。优势为正一时，原始代理值是 1；为负一时，是负 1。曲线都在带内，完全不用裁剪。" /></figure>
<p><strong>从比值 1 出发</strong>优势为正一时，原始代理值是 1；为负一时，是负 1。曲线都在带内，完全不用裁剪。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="local-clip-2" title="2 / 4　好动作超过右边界"><img src="assets/diagrams/local-clip-2.svg" width="504" height="448" alt="好动作超过右边界。比值涨到 1.6。正优势一行取 1.6 和 1.2 中更小的 1.2。再涨不会让这一项继续得利。" /></figure>
<p><strong>好动作超过右边界</strong>比值涨到 1.6。正优势一行取 1.6 和 1.2 中更小的 1.2。再涨不会让这一项继续得利。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="local-clip-3" title="3 / 4　换成负优势"><img src="assets/diagrams/local-clip-3.svg" width="504" height="448" alt="换成负优势。同样是 1.6，负优势一行取负 1.6 和负 1.2 中更小的负 1.6。坏动作变得更常见，惩罚仍在。" /></figure>
<p><strong>换成负优势</strong>同样是 1.6，负优势一行取负 1.6 和负 1.2 中更小的负 1.6。坏动作变得更常见，惩罚仍在。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="local-clip-4" title="4 / 4　再试相反方向"><img src="assets/diagrams/local-clip-4.svg" width="504" height="448" alt="再试相反方向。若比值降到 0.6，负优势这行取负 0.8，正优势这行取 0.6。被裁的是有利方向的额外收益，不是实际概率。" /></figure>
<p><strong>再试相反方向</strong>若比值降到 0.6，负优势这行取负 0.8，正优势这行取 0.6。被裁的是有利方向的额外收益，不是实际概率。</p>
</div>
</div>
</form>

<details>
<summary>核对 min 的位置与策略梯度，避免把课堂简述当完整 PPO</summary>

把当前和旧策略在同一条件下选这个动作的概率比写为 $\rho$，优势估计 $A$ 表示相对基线好多少。图里只看一项，最大化

$$
\min\big(\rho A,\operatorname{clip}(\rho,0.8,1.2)A\big).
$$

图把整条回答当一个可选动作，方便看方向。逐词决策时，要对同一前缀下的动作比较，不能拿上述整段比值代替每个位置的比。裁剪没有把参数投影回某个安全区，共享参数和其他样本仍然能移动概率。

更早的出发点是固定奖励、满足可交换求导与求和等条件时，$\nabla\mathbb E_{y\sim\pi_\theta}r(y)=\mathbb E[r(y)\nabla\log\pi_\theta(y)]$。在旧策略覆盖新策略支持集时，给旧样本乘 $\pi/\mu$ 可以换取期望的采样分布，个别比值很大时方差也会很大。TRPO 用局部距离约束，PPO 的裁剪则是可计算的替代思路，不是对每次更新总 KL 的硬保证。没有在这里展开优势估计或完整训练流程。

</details>

[课堂 65:31–69:02：为什么要复用 rollout](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p53) · [跨目标推导与反例](#/c/stanford-cs336-2026/lec/ext14?v=notes) · [下一讲：可验证反馈](#/c/stanford-cs336-2026/lec/lec16?v=notes)

## 8. 乙还没超过甲，为什么 DPO 已经倾向乙？

现在走右边那条路。把三种答案的概率写全，按甲、乙、丙的顺序。**先猜：如果只按当前概率排序，会选谁？如果问相对起点谁改善最多，又是谁？**

| 哪个模型 | 甲：错引 | 乙：有保留 | 丙：全拒 |
| --- | ---: | ---: | ---: |
| 冻结起点 | 0.60 | 0.30 | 0.10 |
| 当前策略 | 0.50 | 0.40 | 0.10 |

<form class="rag-reel" id="notice-ratio" tabindex="-1" aria-labelledby="notice-ratio-title">
<div class="rag-toolbar">
<strong id="notice-ratio-title">比较的是两条回答各自变了几倍</strong>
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
<figure class="diagram" id="notice-ratio-full" title="先看长短，再看倍数"><img src="assets/diagrams/notice-ratio.svg" width="504" height="448" alt="先看长短，再看倍数。上、下两条都分成十格。直接数格子和分别除以旧格数，解决的不是同一个问题。设偏好标签为乙胜甲。" /></figure>
<p><strong>先看长短，再看倍数</strong>上、下两条都分成十格。直接数格子和分别除以旧格数，解决的不是同一个问题。设偏好标签为乙胜甲。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="notice-ratio-1" title="1 / 4　起点甲有六格"><img src="assets/diagrams/notice-ratio-1.svg" width="504" height="448" alt="起点甲有六格。甲六、乙三、丙一。冻结后不再跟着当前模型动。丙虽没参加这场比较，仍占概率。" /></figure>
<p><strong>起点甲有六格</strong>甲六、乙三、丙一。冻结后不再跟着当前模型动。丙虽没参加这场比较，仍占概率。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="notice-ratio-2" title="2 / 4　挪一格给乙"><img src="assets/diagrams/notice-ratio-2.svg" width="504" height="448" alt="挪一格给乙。甲少了一格，乙多了一格。当前最常出现的还是甲，生成概率 0.50 高于乙的 0.40。" /></figure>
<p><strong>挪一格给乙</strong>甲少了一格，乙多了一格。当前最常出现的还是甲，生成概率 0.50 高于乙的 0.40。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="notice-ratio-3" title="3 / 4　各跟自己的过去比"><img src="assets/diagrams/notice-ratio-3.svg" width="504" height="448" alt="各跟自己的过去比。乙从三到四，是 4/3 倍；甲从六到五，是 5/6 倍。现在排在上面的是乙的提升倍数。" /></figure>
<p><strong>各跟自己的过去比</strong>乙从三到四，是 4/3 倍；甲从六到五，是 5/6 倍。现在排在上面的是乙的提升倍数。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="notice-ratio-4" title="4 / 4　变成八比五"><img src="assets/diagrams/notice-ratio-4.svg" width="504" height="448" alt="变成八比五。两个倍数相除是 8/5。取 β 等于 1，比较模型给乙胜甲的概率是 8/13，约 61.5%。这不是生成乙的概率。" /></figure>
<p><strong>变成八比五</strong>两个倍数相除是 8/5。取 β 等于 1，比较模型给乙胜甲的概率是 8/13，约 61.5%。这不是生成乙的概率。</p>
</div>
</div>
</form>

省掉一个单独的奖励模型，不等于省掉了奖励信息。馆员那一票仍是目标。标准离线 DPO 只用现成的比较对和固定的参考，不要求内循环一边训练一边让模型重新写答案；外面仍可另做采样、筛选、重训。

<details>
<summary>从 8 比 5 推到损失 0.4855；为什么不能叫「两份 SFT 相减」？</summary>

固定提示，令 $a(y)=\log\pi(y)-\log q(y)$，即当前相对参考的对数比。两份都是**整条回答**的条件对数概率，计算时把各自回答词元的对数概率加起来。用 $w$ 表示赢家乙，$l$ 表示输家甲，设 $z=\beta[a(w)-a(l)]$。取 $\beta=1$：

$$
\begin{aligned}
z&=\log\frac{0.40/0.30}{0.50/0.60}=\log1.6,\\
\sigma(z)&=\frac{8}{13},\qquad L=-\log\sigma(z)=\log\frac{13}{8}\approx0.4855.
\end{aligned}
$$

权重是 $\beta\sigma(-z)$，此处等于 $5/13$。做梯度下降时，它乘在赢家和输家的对数概率梯度之差上。已经轻松判对的对，推得轻；反过来判错的，推得重。共享参数会牵动其他答案，这不保证每一步赢家的绝对概率都变大。

把相对变化放进损失，有一条有条件的理论理由。足够自由的策略空间里，带 KL 的最优分布按奖励的指数调整参考分布。反解后，奖励是上述对数比乘 $\beta$ 再加一个只随提示变化的常数。**同一提示**下做成对判别，这个常数相消，才得到直接拟合偏好的目标。不是把奖励替回期望就结束了。

</details>

如果把每条改成按长度平均，或者干脆去掉参考，目标会变。更要紧的是，离线数据只见过甲和乙，丙的概率可不由这张票单独决定。给两者同时减半，剩下的质量挪给丙，提升倍数之间的比仍是 1.6。于是**这张票的损失原封不动，丙却能变成最常出现的答案**。

[课堂 69:02–76:35：推导、外循环和变体](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p56) · [资料 §4：配分项哪里去了](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=cancel-offset) · [换分母会翻转排序吗](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=length-flip) · [未被比较的概率去了哪儿](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=free-mass)

## 9. 奖励一路上升，什么时候该停下来查错？

假设打分器特别爱附公告号。它给甲 1 分、乙 0.8 分、丙 0.1 分。另请馆员按「有据且有帮助」核验，这个周六问题只给乙 1 分。**如果照打分器最想要的方向改，会把哪一条回答越挤越少？**

<form class="rag-reel" id="proxy-gap" tabindex="-1" aria-labelledby="proxy-gap-title">
<div class="rag-toolbar">
<strong id="proxy-gap-title">优化器只是很认真地做了一个错误的选择</strong>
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
<figure class="diagram" id="proxy-gap-full" title="把两个平均分放在同一张图里"><img src="assets/diagrams/proxy-gap.svg" width="504" height="448" alt="把两个平均分放在同一张图里。上条显示三类回答占比。下面同时算打分器的期望和独立核验的期望。右移的刻度不是实测训练步数。" /></figure>
<p><strong>把两个平均分放在同一张图里</strong>上条显示三类回答占比。下面同时算打分器的期望和独立核验的期望。右移的刻度不是实测训练步数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="proxy-gap-1" title="1 / 4　初始只四成可靠"><img src="assets/diagrams/proxy-gap-1.svg" width="504" height="448" alt="初始只四成可靠。当前甲、乙、丙占五成、四成、一成。打分器平均给 0.83，独立核验只有乙能通过，平均 0.40。" /></figure>
<p><strong>初始只四成可靠</strong>当前甲、乙、丙占五成、四成、一成。打分器平均给 0.83，独立核验只有乙能通过，平均 0.40。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="proxy-gap-2" title="2 / 4　把机会让给高分的甲"><img src="assets/diagrams/proxy-gap-2.svg" width="504" height="448" alt="把机会让给高分的甲。试一个更偏甲的策略：八成给甲，乙剩 15%，丙剩 5%。代理分升到 0.925，核验却只剩 0.15。" /></figure>
<p><strong>把机会让给高分的甲</strong>试一个更偏甲的策略：八成给甲，乙剩 15%，丙剩 5%。代理分升到 0.925，核验却只剩 0.15。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="proxy-gap-3" title="3 / 4　继续追到最高"><img src="assets/diagrams/proxy-gap-3.svg" width="504" height="448" alt="继续追到最高。若只追这份打分，全部生成甲就拿满分。核验变成零，三种输出也只剩一种。" /></figure>
<p><strong>继续追到最高</strong>若只追这份打分，全部生成甲就拿满分。核验变成零，三种输出也只剩一种。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="proxy-gap-4" title="4 / 4　退回比较发生分歧的地方"><img src="assets/diagrams/proxy-gap-4.svg" width="504" height="448" alt="退回比较发生分歧的地方。把三次结果叠到两条线上，从第一步到第二步就已经背离。应该查 A17 怎样被误用，而不是把满分当成改进证据。" /></figure>
<p><strong>退回比较发生分歧的地方</strong>把三次结果叠到两条线上，从第一步到第二步就已经背离。应该查 A17 怎样被误用，而不是把满分当成改进证据。</p>
</div>
</div>
</form>

打分器可以写成「真正的效用加误差」。随机抽一些旧答案检查，误差也许不大。可优化不是随机抽，它会专门去找高分处，于是可能反复遇到被高估的那种错。KL 代价能限制远离起点的幅度，不能把错误评分变成真值。[资料 §6.1：怎样同时比较奖励和 KL](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=reward-front)

### 全部问题平均起来很准，怎么仍然不校准？

回到 20 道馆务题。假设另有一个「这条回答有证据支持」的置信分，不是生成概率，也不是偏好胜率。一半题报八成把握，另一半报四成。两组各答对六道。

<form class="rag-reel" id="calibration-bins" tabindex="-1" aria-labelledby="calibration-bins-title">
<div class="rag-toolbar">
<strong id="calibration-bins-title">整体平均正好，分组却同时有错</strong>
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
<figure class="diagram" id="calibration-bins-full" title="先按把握分箱"><img src="assets/diagrams/calibration-bins.svg" width="504" height="448" alt="先按把握分箱。每排十道题。实心格是核验正确的题，竖线表示所报置信度应对应的数量。两排要分别对齐。" /></figure>
<p><strong>先按把握分箱</strong>每排十道题。实心格是核验正确的题，竖线表示所报置信度应对应的数量。两排要分别对齐。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="calibration-bins-1" title="1 / 4　先看总数"><img src="assets/diagrams/calibration-bins-1.svg" width="504" height="448" alt="先看总数。报出的平均把握是六成，核验也过了十二道。只看总数，两个刻度重合。" /></figure>
<p><strong>先看总数</strong>报出的平均把握是六成，核验也过了十二道。只看总数，两个刻度重合。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="calibration-bins-2" title="2 / 4　单拿八成那组"><img src="assets/diagrams/calibration-bins-2.svg" width="504" height="448" alt="单拿八成那组。如果校准，十题里应大致有八题对。这里只对了六题。这个组过于自信。" /></figure>
<p><strong>单拿八成那组</strong>如果校准，十题里应大致有八题对。这里只对了六题。这个组过于自信。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="calibration-bins-3" title="3 / 4　再拿四成那组"><img src="assets/diagrams/calibration-bins-3.svg" width="504" height="448" alt="再拿四成那组。这次只报四成，还是对了六题。这组反而低估了两题。" /></figure>
<p><strong>再拿四成那组</strong>这次只报四成，还是对了六题。这组反而低估了两题。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="calibration-bins-4" title="4 / 4　不要把正负差抵消"><img src="assets/diagrams/calibration-bins-4.svg" width="504" height="448" alt="不要把正负差抵消。两组各差二十个百分点。按各自题量对绝对差加权，得到 0.20，而不是零。" /></figure>
<p><strong>不要把正负差抵消</strong>两组各差二十个百分点。按各自题量对绝对差加权，得到 0.20，而不是零。</p>
</div>
</div>
</form>

<details>
<summary>复算两组的校准误差，再区分熵、准确率和校准</summary>

在图中这两个分箱上，$\mathrm{ECE}=\tfrac12|0.8-0.6|+\tfrac12|0.4-0.6|=0.20$。20 题只是演示，真实估计会受分箱、样本量和题型影响，不能由两组小样本断言总体误差。

准确率问有多少题答对。校准问报同一种把握的题，正确频率是否相符。熵 $H=-\sum_y p(y)\log p(y)$ 则问同一道题的输出有多分散，约定 $0\log0=0$。上图打分器例子的三套分布，熵约为 0.943、0.613 和 0 纳特。全答甲可以非常确定，也可以全部错误。生成多样性对后续探索有用，不代表越随机越可靠。

</details>

所以服务台最终至少要交出三份分开的记录：同一题和同一采样预算下的偏好与长度；独立核实的事实、保留和误拒、漏拒；输出多样性与分组校准。让一个系统生成一百份再选最好的一份，不能冒充它一次就能答好。[课堂 76:35–79:48：过度优化、熵和校准](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p62)

## 10. 把公告换掉，自己试着判一次

<details>
<summary>1．SFT 损失降了，偏好胜率也从 35% 到 65%，是馆员知识变多了吗？</summary>

不能据此推出。两种长度各自的胜率可以原封不动，光改变组别比例就出现这组数。再核事实，例中两版都是 12/20。[按同一比例重算](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=length-mix)。

</details>

<details>
<summary>2．训练用的公告都是真的，怎样让只会套格式的办法露馅？</summary>

固定问题，只替换或移除周末公告。没有 B09 时应该说明证据不足；加入 B09 时应有据答 16:00；若再把公告的日期改到周日，就得重新判断。只背表述或一律拒绝都过不了三关。

</details>

<details>
<summary>3．刚开始两份模型相同，记录一项 old 就够了吗？</summary>

不够。冻结起点是目标的锚，采样快照是某一批记录的产生者。即便最初复用同一份权重，也要能确定每一批的分母。[对照两个比值](#/c/stanford-cs336-2026/lec/lec15?v=notes&section=two-anchors)。

</details>

<details>
<summary>4．当前甲比乙常出现，为什么比较模型偏向乙？再让两者同时减半会怎样？</summary>

乙相对起点提升到 4/3 倍，甲只有 5/6 倍，比值是 1.6。同时减半后，三项变成 0.25、0.20、0.55。乙胜甲的相对比较不变，单次生成乙的概率却从 0.40 降到 0.20。不能拿比较概率替代真实输出频率。

</details>

<details>
<summary>5．所有标注者都同意，为什么还需要外部核查？</summary>

如果他们依赖同一位老师、同一版旧公告或者同一个草率规程，所有票都可以同向而错。再找一位同样拿不到原件的评委，未必比补齐证据更有用。

</details>

<details>
<summary>6．整体 KL 很小，能否跳过隐私边界和置信度检查？</summary>

不能。平均距离可能把只占极小一部分的高风险请求稀释掉。即便跟参考完全一样，参考也可能本来就不安全或不校准。要针对有权限、无权限、证据缺失分别测。

</details>

## 按问题回到教室

时间按字幕话题分段到秒，不是翻页时刻。片长 79:54；00:00.000–00:05.240 与 79:48.060–79:54.000 无字幕。片内六处超过两秒的空隙和十二条含不可辨标记的区间，见译稿末尾。表内可从相邻课件进入对应讨论。

| 讲述时间 | 译稿中的讨论 |
| --- | --- |
| 00:05–05:53 | [基础模型与指令控制、公开信息的限制](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p02) |
| 05:53–11:24 | [示范正确性：输入和输出配对就行吗](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p09) |
| 11:24–19:10 | [旧任务、对话、专家示范、工具调用](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p10) |
| 19:10–21:59 | [格式偏好与标准任务成绩](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p17) |
| 21:59–28:16 | [引文、尾部知识与错误泛化](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p19) |
| 28:16–35:54 | [安全边界、示范数量、特征之争](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p23) |
| 35:54–42:00 | [中期训练、提示损失和配比实验](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p29) |
| 42:00–46:23 | [模仿、优化与写作和判断的差距](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p32) |
| 46:23–52:57 | [候选、标注说明和劳动条件](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p36) |
| 52:57–59:09 | [群体倾向、专业性与一致性问答](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p44) |
| 59:09–65:31 | [领域模型、AI 反馈、长度偏差](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p45) |
| 65:31–69:02 | [策略梯度、TRPO 与 PPO 的动机](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p53) |
| 69:02–74:17 | [从控制词到 DPO 的推导和梯度](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p56) |
| 74:17–76:35 | [外循环、变体、实验条件](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p59) |
| 76:35–79:48 | [过度优化、模式集中、校准与下一讲](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p62) |

[参数高效微调](#/c/stanford-cs336-2026/lec/ext11?v=notes)回答「哪些参数要动」；[后训练目标专题](#/c/stanford-cs336-2026/lec/ext14?v=notes)回答「沿哪个方向动」。它们是两项独立选择。

## 来源与阅读边界

- Tatsunori Hashimoto，Stanford CS336，Spring 2026，[5 月 18 日第 15 讲](https://cs336.stanford.edu/)，[Stanford Online 原片](https://www.youtube.com/watch?v=2oH6PWPrYFo) 79:54；[固定讲义](https://github.com/stanford-cs336/lectures/blob/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e/lecture_15.pdf)物理页 1–30 为示范、中期训练与安全，31–48 为偏好和标注，49–65 为优化及局限。时间按英文字幕定位，画面与疑词见[课堂译述](#/c/stanford-cs336-2026/lec/lec15?v=draft&section=p01)。
- Rafael Rafailov、Archit Sharma、Eric Mitchell、Stefano Ermon、Christopher D. Manning、Chelsea Finn，*Direct Preference Optimization: Your Language Model is Secretly a Reward Model*，[arXiv:2305.18290v3](https://arxiv.org/abs/2305.18290v3)，2024-07-29，§§3–4、A.1–A.4，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。论文选译、图注和符号核对集中在[课程资料](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=relative-odds)。本页的馆务情境、概率、分箱和图均为编者另拟，不是论文数据、课堂实测或部署建议。
