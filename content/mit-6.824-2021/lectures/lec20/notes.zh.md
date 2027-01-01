---
source: MIT 6.824 Spring 2021 L20；完整英文字幕、2021 讲义与 FAQ；Blockstack: A Global Naming and Storage System Secured by Blockchains，USENIX ATC 2016
license: 自主中文学习笔记；课程自有文本 CC BY 3.0 US。视频独立标注 CC Attribution，具体版本未明；论文全文翻译许可未确认。
status: 从完整课堂与 2016 论文提炼；不使用现代 Stacks 资料。课堂定位按字幕段落，板书另附原片取样。清单编号、版本路径与图解为教学例子，不是运行结果。
---

# Blockstack：为什么清单签名没错，却漏了一件已做完的事？

昨天，你把“还书”加进两人的共享清单。今天，同伴用自己的手机点了“完成”。你刷新，清单还写着“待办”。名字查对了，签名也都对。**要把这次错分给哪一层，至少还得问一句：你读到了谁的哪个文件、哪一版？**

先按课堂设想，把清单从网站数据库里拆出来。两个人都能勾选，但各自只写自己的文件。假设应用约定用 `发起者 + 序号` 标识一件事，`甲:2` 是“还书”，另一个同名任务 `甲:1` 保持不动。这个编号和下文版本号是推演用的约定，课堂没有规定这种格式。可先比较[网站的 UI 边界](#/c/mit-6.824-2021/lec/lec20?v=draft&section=s0466)与[应用的存储边界](#/c/mit-6.824-2021/lec/lec20?v=draft&section=s0829)，再猜读取会多出哪几个步骤。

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
</style>

<form class="rag-reel" id="list-join" tabindex="-1" aria-labelledby="list-join-title">
<div class="rag-toolbar">
<strong id="list-join-title">谁的文件要改变，甲才能看见勾选？</strong>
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
<figure class="diagram" id="list-join-full" title="全图 · 两份文件合成一屏"><img src="assets/diagrams/list-join.svg" width="456" height="406" alt="甲的两条还书任务与乙的完成甲:2记录合并，仅第2条显示完成。" /></figure>
<p><strong>两份文件合成一屏</strong>甲拥有两条待办，乙只写完成记录。读到这两份文件，再按编号匹配，才能把第二条改成已完成。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="list-join-1" title="1 / 4　先区分两本书"><img src="assets/diagrams/list-join-1.svg" width="456" height="406" alt="甲有甲:1与甲:2，乙的完成表为空。" /></figure>
<p><strong>先区分两本书</strong>两条文字完全一样。若按文字而非编号匹配，一次完成就可能把两条都勾掉。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="list-join-2" title="2 / 4　只写乙的空间"><img src="assets/diagrams/list-join-2.svg" width="456" height="406" alt="乙的完成表新增甲:2，两条待办仍在甲的空间。" /></figure>
<p><strong>只写乙的空间</strong>乙的界面可以先变。虚线表示引用关系，没有从甲取走写权限，也没有改甲的文件。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="list-join-3" title="3 / 4　等甲重读"><img src="assets/diagrams/list-join-3.svg" width="456" height="406" alt="两路文件分别汇入甲的应用，等待合并。" /></figure>
<p><strong>等甲重读</strong>清单的读取和完成表的读取都要成功；一个文件通过校验，不能代替另一个。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="list-join-4" title="4 / 4　做一次匹配"><img src="assets/diagrams/list-join-4.svg" width="456" height="406" alt="甲的应用按编号显示1待办、2已完成。" /></figure>
<p><strong>做一次匹配</strong>拿完成表逐一检查任务编号。第一条不匹配，第二条匹配。若读到旧的空表，两条都会显示待办。</p>
</div>
</div>
</form>

## 1. 先回答五个不同的问题

“数据是可信的”太笼统。以读取朋友的共享清单为例，至少要分开：

| 问题 | 需要什么证据 | 单靠什么不够 |
|---|---|---|
| 我找的是哪位现实中的人？ | 可信的名称交换或身份关联 | 字符串看起来像其姓名 |
| 这个名字当前由谁控制？ | 选定链历史上的有效名称状态 | 某台服务器声称的公钥 |
| 取回的文件有没有被冒充或改写？ | 经认证公钥验证签名，或可信内容哈希 | 存储商声称“这是原件” |
| 它是否最新？ | 新鲜的命名状态及相应版本/读取协议 | 一个有效的旧签名 |
| 我能否持续取回它？ | 真实副本、可访问存储与故障恢复安排 | 区块链上仍有文件哈希 |

Blockstack 的核心贡献集中在第二项，以及从第二项延伸出的认证链。其他问题有些得到帮助，有些仍由应用、用户或存储提供者承担。

回看课堂：[11:00 改变应用边界](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t0660)，[14:00 画两人的界面](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t0840)，[62:00 从名字找对方](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t3720)，[65:00 各写各的文件](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t3900)。沿途留意，用户界面的一个勾，并不对应一次全局事务。

## 2. 从交易顺序到名称状态

设 $S_h$ 为高度 $h$ 后的名称状态，$B_h$ 为所选链上该块的交易序列，$\delta$ 为同一版本的名称解释规则：

$$
S_h=\delta(S_{h-1},\operatorname{extract}(B_h)).
$$

这是编者对论文 virtualchain 的抽象。要让两个正确节点得到同一名称状态，至少需要：

1. 起始状态一致；
2. 接受的底层历史及顺序一致；
3. 提取、合法性检查和状态转移规则一致。

Bitcoin 主要帮助第二项；它不会自动保证第三项。两版本对某个名称操作的接受规则不同，即使都读取同一 Bitcoin 块，也可能得到不同数据库。consensus hash 可以暴露这种分歧，不能使两个不同程序自动变成同一个程序。

这与 [Raft](#/c/mit-6.824-2021/lec/lec05?v=notes) 的复制状态机思路相通：**共识日志只在状态机规则一致时才导出相同结果。** 不同的是，Raft 主要面对固定成员的崩溃故障；本讲借用开放参与的 Nakamoto 共识，具有不同攻击假设和概率性确认边界。

回到[32:51 被划掉的同名记录](#/c/mit-6.824-2021/lec/lec20?v=draft&section=s1971)和[45:49 从操作到名称表的两个蓝圈](#/c/mit-6.824-2021/lec/lec20?v=draft&section=s2749)。第一张说明先后顺序为什么重要，第二张说明必须有人按规则解释顺序，才会有一张能查询的表。

### 2.1 名称所有权的不变量

对尚未到期、未撤销的已登记名称，能改变其有效绑定的操作必须满足当前所有权及状态机规则。任何人都能向 Bitcoin 发交易，不等于任何人的名称 UPDATE 都会被 virtualchain 接受。

看一个正常迁移。此前 `he.id` 的路由记录是 Z₀，用户把存储从旧站迁到新站，授权改指 Z₁。同一段底层日志中既有普通付款，也有名称更新。只取相关记录、按规则解释之后，才知道从哪里读文件。这里的 `he.id` 是虚构标签，不查询现实登记。[回到 42:00 的分层图](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t2520)。

顺序、授权和有效期各有作用：先确认哪段历史生效，再按当时的注册状态检查该操作，最后才变更绑定。对同一条记录，若两个解释器采用不同规则，即使每个都诚实重放，也可能留下两份不同的名称表。

<form class="rag-reel" id="name-delta" tabindex="-1" aria-labelledby="name-delta-title">
<div class="rag-toolbar">
<strong id="name-delta-title">哪些交易能改变这张名称表？</strong>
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
<figure class="diagram" id="name-delta-full" title="全图 · 付款不会搬家"><img src="assets/diagrams/name-delta.svg" width="456" height="406" alt="初始 Z₀，同一块普通付款被略过，更新分别被接受或忽略，留下 Z₁ 与 Z₀。" /></figure>
<p><strong>付款不会搬家</strong>同一高度对同一名字重放。正常解释器迁到 Z₁；假设另一个版本不识别这种更新，就还会解析到 Z₀。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="name-delta-1" title="1 / 3　先看输入"><img src="assets/diagrams/name-delta-1.svg" width="456" height="406" alt="左侧是旧绑定，中列依次为普通付款和更新。" /></figure>
<p><strong>先看输入</strong>旧状态指向 Z₀。两笔交易已经有序，但只有第二笔携带名称更新。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="name-delta-2" title="2 / 3　用一致规则重放"><img src="assets/diagrams/name-delta-2.svg" width="456" height="406" alt="绿色分支接受迁移，右侧表项更新为 Z₁。" /></figure>
<p><strong>用一致规则重放</strong>付款对名称状态没有影响。假定更新满足授权与状态要求，就在名称表里换成 Z₁。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="name-delta-3" title="3 / 3　换一个解释器"><img src="assets/diagrams/name-delta-3.svg" width="456" height="406" alt="两个版本共享日志，但一个解释了更新，另一个仍停在 Z₀。" /></figure>
<p><strong>换一个解释器</strong>橙色虚线是假想的旧规则。它略过不认识的操作，并非底层给了它另一份交易。</p>
</div>
</div>
</form>

## 3. 认证链中，每一层指向哪里都要受上一层约束

可把常见读取压缩为：

`可信名称状态 → zone file 哈希 → zone file → URI / 验证公钥 → 数据`

假设从当前名称状态得到 $z=H(Z)$，从路由服务器拿到候选 $Z'$，只有

$$H(Z')=z$$

才能接受它为当前绑定的 zone file。随后按 $Z'$ 中可信的验证信息检查文件签名。这条链把“去哪拿”和“依据什么接受”分开。先检查路由记录，再用记录所指的验证信息检查读回的内容。只从存储服务一并取得文件和公钥，就缺少了这条可向上追溯的依据。[回看 46:00 的两道检查](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t2760)。

<form class="rag-reel" id="name-read" tabindex="-1" aria-labelledby="name-read-title">
<div class="rag-toolbar">
<strong id="name-read-title">验完哪一层，才知道下一步该信什么？</strong>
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
<figure class="diagram" id="name-read-full" title="全图 · 逐层接受"><img src="assets/diagrams/name-read.svg" width="456" height="406" alt="名称表给出 z₁，核对 Z₁ 后拿到新站地址与公钥，检查完成表第7版的签名。" /></figure>
<p><strong>逐层接受</strong>用户先确认名字；读者从所选高度的名称表起步。每一行只为下一行提供一部分依据，最末行仍没有新鲜度保证。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="name-read-1" title="1 / 4　找当前绑定"><img src="assets/diagrams/name-read-1.svg" width="456" height="406" alt="首行出现 he.id 对应 z₁，下面三行还未读取。" /></figure>
<p><strong>找当前绑定</strong>假设同伴告知的名字正确，名称视图也足够新。名字给出的是路由记录的摘要，不是整份待办数据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="name-read-2" title="2 / 4　拿路由记录"><img src="assets/diagrams/name-read-2.svg" width="456" height="406" alt="第二行填入与摘要匹配的路由记录 Z₁。" /></figure>
<p><strong>拿路由记录</strong>从路由层取回 Z₁ 后核对内容。摘要只用于核对，实际字节仍要有地方保存。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="name-read-3" title="3 / 4　读懂路由"><img src="assets/diagrams/name-read-3.svg" width="456" height="406" alt="第三行显示新站的 URI 与验证公钥。" /></figure>
<p><strong>读懂路由</strong>应用按约定的文件名去新站取完成表。URI 不是验证公钥，定位与验证不能混为一谈。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="name-read-4" title="4 / 4　接受这一版"><img src="assets/diagrams/name-read-4.svg" width="456" height="406" alt="末行显示 v7 签名有效，最新版本仍未知。" /></figure>
<p><strong>接受这一版</strong>可变模式下，第 7 版能通过签名检查；单靠这次检查并不知道第 8 版是否已经发布。</p>
</div>
</div>
</form>

### 3.1 反例：所有哈希都正确，仍可能在错误的世界里

一个新客户端接受陌生服务器提供的旧名称状态、旧 zone file、旧签名文件，所有局部检查都通过。它证明这些对象互相一致，却没有证明它们是公认的当前状态。

因此安全讨论必须标出信任根：底层链如何取得和验证、确认到什么高度、轻客户端的可信 consensus hash 从何而来。只在图上画出若干哈希箭头，不足以说明系统从零建立了信任。

SNV 的具体公式、几何历史引用和启动前提见[课程资料 §5](#/c/mit-6.824-2021/lec/lec20?v=materials)。它让已有信任可以高效延伸，不能凭空制造信任。

### 3.2 摘要不能替人保存文件

验哈希让内容提供者无需被信任为“说真话的人”。但提供者可以拒绝回复、删除文件或只提供旧文件；验证失败也不会把丢失字节变出来。[48:00 的追问正是“如果没人再存它呢？”](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t2880)

因此“无需信任存储层”准确说是**某些真实性判断不依赖它诚实**，不是存储层没有任何可用性、新鲜度或隐私影响。密文还能暴露请求时机、对象大小等访问模式，端到端加密也不使这些自动消失。

把[52:49 的绿色 Routing 圈](#/c/mit-6.824-2021/lec/lec20?v=draft&section=s3169)与[80:48 的 name history 小格](#/c/mit-6.824-2021/lec/lec20?v=draft&section=s4848)放在一起看。能追溯哪次更新绑定了哪个摘要，仍不同于能从某处下载那一版的全部文件。

## 4. 把新鲜度移出链，性能提升从哪里来，代价又是什么

| 模式 | 被链间接承诺的对象 | 文件内容更新是否上链 | 能直接验证什么 |
|---|---|---|---|
| Mutable | 稳定路由及验证信息 | 通常不需要，除非更改 zone file | 文件由相应密钥签发 |
| Immutable | 另包含具体内容哈希 | 新内容需更新 zone file 及链绑定 | 内容等于该命名状态承诺的版本 |

二者都不是“任何时候读到的都绝对最新”。不可变模式也以读到足够新的命名状态为前提；可变模式更明确地把文件版本选择留在链外。

回到“还书”。假设文件位置、验证公钥不变，从第 7 版开始，乙依次发布第 8、9、10 版。要求每版都可单独按名称状态核对，不合并更新，忽略初始化和续期。[50:00 两种绑定的分界](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t3000)。

<form class="rag-reel" id="bind-version" tabindex="-1" aria-labelledby="bind-version-title">
<div class="rag-toolbar">
<strong id="bind-version-title">同样三次勾选，哪一条路要改三次绑定？</strong>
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
<figure class="diagram" id="bind-version-full" title="全图 · 数路由，不数勾"><img src="assets/diagrams/bind-version.svg" width="456" height="406" alt="上排四版共用 Z，下排依次绑定 Z7、Z8、Z9、Z10。" /></figure>
<p><strong>数路由，不数勾</strong>上排只替换同一位置的签名文件；下排让每份新内容的摘要进入新路由记录。初始 v7 不计，三次独立发布是 0 对 3。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="bind-version-1" title="1 / 3　第一次改动"><img src="assets/diagrams/bind-version-1.svg" width="456" height="406" alt="从 v7 到 v8，上排共用旧路由，下排一次变更。" /></figure>
<p><strong>第一次改动</strong>v8 写入“还书已完成”。可变模式沿用 Z；若直接承诺文件内容，就要改指 Z8。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="bind-version-2" title="2 / 3　再发布 v9"><img src="assets/diagrams/bind-version-2.svg" width="456" height="406" alt="v9 仍沿用固定路由或换成 Z9，累计两次变更。" /></figure>
<p><strong>再发布 v9</strong>新内容哪怕只多一个勾，在逐版承诺的约定下也须再改一次。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="bind-version-3" title="3 / 3　发布 v10"><img src="assets/diagrams/bind-version-3.svg" width="456" height="406" alt="四个节点代表初始版和三次发布，累计零次或三次名称更新。" /></figure>
<p><strong>发布 v10</strong>无需等上链的代价，是应用要自己辨别存储返回的版本。两条路径都仍需存放实际文件。</p>
</div>
</div>
</form>

### 4.1 版本号只能在已知范围内阻止回退

编者反例：写者先签署版本 7，后签署版本 8。客户端 A 已见过 8，存储再给它 7，A 可拒绝。客户端 B 第一次上线，只见过 7，则不能仅凭 `version=7` 知道 8 已存在。

即使 A 永不接受低于自己的最大版本，仍可能一直停留在 8，而写者已发布 9。**防已知回退不等于证明最新。** 2016 论文只要求应用使用版本机制，未给出解决所有情形的协议；2021 年课堂的[55:00 问答](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t3300)也留下了这个限制。

<form class="rag-reel" id="read-max" tabindex="-1" aria-labelledby="read-max-title">
<div class="rag-toolbar">
<strong id="read-max-title">两台手机都读到 v7，谁能断言落后了？</strong>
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
<figure class="diagram" id="read-max-full" title="全图 · 已见不等于最新"><img src="assets/diagrams/read-max.svg" width="456" height="406" alt="写者发布到 v9，甲拒收回退的 v7，丙初读可接受 v7。" /></figure>
<p><strong>已见不等于最新</strong>甲已见 v8，丙没有本地历史。即使都按规则检查签名与版本号，也都可能不知道 v9 已发布。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="read-max-1" title="1 / 3　甲先读"><img src="assets/diagrams/read-max-1.svg" width="456" height="406" alt="写者已发布两版，甲有 v8 的记录，拒绝 v7。" /></figure>
<p><strong>甲先读</strong>给定版本随写入递增，且甲可靠地记住了 v8。它有直接证据说 v7 早于自己见过的版本。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="read-max-2" title="2 / 3　丙再读"><img src="assets/diagrams/read-max-2.svg" width="456" height="406" alt="第二个读者丙没有历史，可收下 v7。" /></figure>
<p><strong>丙再读</strong>丙第一次上线。它看到的是同一份签名有效的 v7，却没有本地的 v8 记录可比。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="read-max-3" title="3 / 3　再让写者走一步"><img src="assets/diagrams/read-max-3.svg" width="456" height="406" alt="上方增加 v9，下面两份读取结果都没变。" /></figure>
<p><strong>再让写者走一步</strong>写者发布 v9，但两个读者都没收到。甲可以坚持不倒退，却不能证明自己的 v8 就是最新。</p>
</div>
</div>
</form>

### 4.2 链下可变文件没有自动继承链上的并发控制

若同一用户的两台设备同时读版本 7，分别编辑后发布自己签署的版本 8，两份内容都可能有合法签名。签名无法决定哪份胜出，也无法自动合并修改。

这是编者用来测试接口边界的反例，不是声称论文观察过该故障。应用仍需定义写者模型、冲突处理与存储语义，不能把名字的共识排序视为对所有文件写的事务排序。

与 [SUNDR](#/c/mit-6.824-2021/lec/lec18?v=notes) 的连接在这里：两者都面对不可信存储，但 fork consistency、名称链总序、应用数据最新性是不同契约。不能因为都使用签名或哈希，就说它们提供相同一致性。

## 5. 登记的是名字，不是每一次勾选

要公开一个可读名字，先在选定历史上完成有效的预订（PREORDER），然后在有效期内登记（REGISTER），公开名字和绑定。分两步是为了在申请公开前先固定登记意向。只有预订不等于最终取得这个名字；成功后，还要遵守该命名空间的到期与续期政策。[58:00 登记两步](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t3480)。课堂的承诺写法是简图，不是完整的字段规范。

这与分布式事务 2PC 的目标不同：这里没有两台文件服务器承诺把甲的待办和乙的完成表一起提交。它也不核实登记者的现实身份。收费可以提高大量持有名字的成本，不能代替身份核对。把这一点与[35:00 可读名的局限](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t2100)对照。

## 6. 数据控制权、保密与易用性是三条不同轴

### 6.1 用户能换应用，不代表应用可以无需信任

把存储与应用分离，用户有机会换 UI、备份自己的文件、在多个应用之间使用数据。但应用运行时若取得明文或私钥，仍可能泄露它们。迁到本机并不自动使供应商代码可信。

每应用独立密钥可以缩小一处泄露的影响范围，却增加跨应用共享的密钥协调。更换应用也需要兼容数据格式，不是只要都支持 `Get` 就能读懂对方的内容。

### 6.2 保密不自动等于可撤回

用数据密钥加密大文件，再把小密钥分别封装给获准读者，可以降低重复加密成本。撤销未来访问时可换密钥、更新分发；已经获得的旧密钥或明文不能靠删除一条授权记录从对方记忆里消失。

课堂 lockbox 是一般设计例子，不是已经核验的 Blockstack 2016 访问控制接口。大群组、成员退出、密钥恢复都是额外协议工作。

### 6.3 去中心化不自动提供跨用户秘密计算

拍卖应用若在用户控制的机器上拿到其他人的秘密出价，仅靠 UI 不显示它们无法保密。这个反例说明“用户控制执行”与“让程序知道但用户不知道”发生冲突。

公共索引、排行榜、点赞总数又提出另一类问题：它们跨用户聚合，未必有一个自然的用户拥有者。链上名称不会自动提供可信查询引擎或全球 SQL。对照[20:00 拍卖问题](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t1200)、[67:00 全局查询](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t4020)与[76:00 副本责任](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t4560)。FAQ 补充见课程资料 §8。

## 7. 读历史系统时，保留版本而不是抹平名称

本讲主论文是 **2016 ATC 版本**：Bitcoin、virtualchain、DHT zone file、外部存储、SNV。2021 讲义提到 Atlas、Gaia、Browser 与每应用密钥，是讲义层面的额外背景，不应倒填为 2016 PDF 已写明的组件。

FAQ 开头仍讨论白皮书，链接 2019 年资料；2021 实际课表却明确指定 2016 PDF。本文以课表和原件为准，没有改用现代 Stacks 代币、共识或产品资料。

实验继续固定 MIT 6.5840 Spring 2026，提交 `513cac0aef010750fc74688da8a395974a83cf7a`。本讲是设计扩展，不给实验添加 Bitcoin、PKI、加密存储或命名登记要求；未运行实验测试。

## 8. 自测：指出缺失的前提

### 题 1：任意 Bitcoin 交易都能写附加数据，是否就能修改别人的名字？

<details><summary>答案</summary>

不能。链接受底层交易，与 virtualchain 接受名称操作是不同判断。名称状态机仍检查当前所有权、操作类型、状态和授权；无效名称操作不会改变有效名称数据库。

</details>

### 题 2：所有节点拥有相同 Bitcoin 链，名称数据库必然相同吗？

<details><summary>答案</summary>

还需相同起始状态与相同解释规则。软件版本对操作有效性的判断不同，可能形成上层分叉。consensus hash 有助于发现，而非自动消除规则差异。

</details>

### 题 3：攻击者用自己的公钥签好假数据，再把公钥放进假 zone file，能否通过？

<details><summary>答案</summary>

若读者已获得正确名称状态，假 zone file 的哈希不匹配，会被拒绝。若读者连名称状态也盲信攻击者，局部自洽并不足以保护它；关键是认证链的起点。

</details>

### 题 4：文件签名有效、版本号比上次大，是否证明最新？

<details><summary>答案</summary>

不能。仍可能存在更大的已发布版本。版本号能帮助拒绝已知回退，但不知道所有写的客户端不能单凭一个数字证明全局最新。

</details>

### 题 5：不可变存储既然不可变，为什么论文还讲更新？

<details><summary>答案</summary>

内容哈希绑定一份固定字节串；发布新内容可生成新哈希、更新 zone file 和链上绑定。不可变的是该内容地址所指对象，不是名称永不改变。新绑定需要等待链处理。

</details>

### 题 6：可信的较新 consensus hash 能证明旧操作，是否可以让陌生服务器同时给出哈希和数据？

<details><summary>答案</summary>

服务器可以提供数据，但初始哈希的可信性必须另有依据。两者都由攻击者随意选择，只能证明一套自洽历史，不能证明公认历史。SNV 的可信起点是前提。

</details>

### 题 7：名称登记费为零的命名空间，是否表示用户不需任何付款？

<details><summary>答案</summary>

不表示。名称定价、底层交易费与存储费用分属不同资源。论文允许零名称价格，但不承诺矿工免费处理交易或云商免费保存数据。

</details>

### 题 8：用 CT 日志公开每个名称申请，为何还不够？

<details><summary>答案</summary>

透明日志能暴露冲突，但多个日志可能给出不同先后。若协议按全局先到先得分配名称，仍需明确哪个总序生效、如何解决分歧。公开可查不等于已经达成共识。

</details>

### 题 9：链上的哈希永久存在，文件就永久存在吗？

<details><summary>答案</summary>

不是。哈希验证字节串，不保存或恢复字节串。所有链下副本都丢失时，链仍可保留一条指向不可取得内容的有效承诺。

</details>

### 题 10：51% 算力是否可以任意签署受害者的名称转移？

<details><summary>答案</summary>

不能由算力直接得到私钥。多数算力能严重威胁排序、审查、重组和双花，但正常验证规则仍要求有效签名；规则漏洞或密钥泄露是另外的攻击途径。

</details>

### 迁移题：朋友换了存储商，原来的清单还在吗？

甲从旧站拿到已经验过签名的 v8，新站暂时无响应。名字已经改指新站。能否向用户显示“已同步”？假如有副本，是否还要保存旧的核验依据？

<details><summary>沿着两次读取作答</summary>

只能标成以前读到的版本，不能标“已同步”。先凭够新的名称视图核对路由变更，再按当前绑定和应用版本规则核对可取得的文件；若使用旧版本作离线缓存，要能说明它被哪一版依据核验过，不能把旧站擅自当成现行路由。即使名字始终指向新站，搬运文件、保留副本和重试读取也不会因此自动完成。最后，乙的完成表要另读，不能由甲的清单版本代替。

</details>

## 按问题回到课堂

| 讲述时间 | 对照课堂推演 |
|---|---|
| 00:00–23:00 | [谁控制应用，谁保存使用者的数据？](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t0000) |
| 23:00–38:00 | [如何给用户一个可读、唯一的名字？](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t1380) |
| 38:00–58:00 | [名字、地址和文件内容各放在哪里？](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t2280) |
| 58:00–67:00 | [从注册名字走到共同维护一份清单](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t3480) |
| 67:00–82:00 | [开放讨论：接口、信任和扩展能力](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t4020) |
| 82:00–89:43 | [课后追问：公开历史必须保留多久？](#/c/mit-6.824-2021/lec/lec20?v=draft&section=t4920) |

## 引用与来源

- [中文译稿](#/c/mit-6.824-2021/lec/lec20?v=draft)覆盖 2021 L20 的全部可恢复英文字幕，包括共享待办例子、无分组安排、开放讨论、项目展示问答及账本增长讨论；ASR 与未核验实现的边界逐处标注。
- [课程资料](#/c/mit-6.824-2021/lec/lec20?v=materials)完整精读 2016 论文，并记录所有图、公式、性能口径、DHT/Atlas/Gaia 与 FAQ 白皮书背景差异。本页状态机公式、版本回放与并发设备反例为编者推导，不冒充课堂原例或论文实现保证。
- MIT 6.824 [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-blockstack.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/blockstack-faq.txt)，课程自有文本 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)；Ali 等，[Blockstack: A Global Naming and Storage System Secured by Blockchains](http://nil.csail.mit.edu/6.824/2021/papers/blockstack-atc16.pdf)，USENIX ATC 2016，论文译权未确认。
- 图解由本站根据上述资料重绘，文件名、状态转移与发布次数为说明性推演；未核验现代产品、外链源码或实验运行。
