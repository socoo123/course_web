---
source: MIT 6.824 Spring 2021 L21 Project demos；原片画面与英文原语言自动字幕
video: Lecture 21: Project Presentations · 98:00 · 2021-05-20
license: 视频元数据为 Creative Commons Attribution license (reuse allowed)，版本未说明；本页为自主提炼
status: 项目与问答按 2021 课堂顺序。演示画面与口述结论分开，未核音、未审查仓库或运行项目。
---

# 八组项目，八个追问：演示成功，到底说明了什么？

**五个副本少了一个，文件仍能读。现在再添一个副本，能做吗？** 先别替小组答“能”。第 5 组在演示里完成了前一件事，后面的提问才让我们知道后一件事还没有做完。

这一讲可以倒过来看。先在下表挑一组，看完演示就停下来，写一句你愿意对使用者承诺的话；再去听问答，删掉没有证据支持的部分。每节的小图是按项目机制另设的推演，**不是演示截图或新跑的实验**。课表同日的 AnalogicFS 是独立阅读，与这八组无关。

## 1. 先把目标、机制和证据分开

“支持容错”“保护隐私”“已经验证正确”都需要宾语：容忍谁、以什么方式失败？对谁隐藏什么？证明了哪个模型中的哪项性质？这次展示最值得带走的是把一个宽泛目标拆成可检查的承诺。

| 项目／回看入口 | 要解决的问题 | 核心机制 | 展示证据与已知边界 |
|---|---|---|---|
| 私人电子投票 · [门槛](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t0180) / [演示](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t0420) / [补问](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t5580) | 既能统计，又不暴露单票 | Shamir 份额相加、重试、份额持久化 | 单个计票者故障演示；没有恶意选民检查，没有性能数据 |
| Sys · 私人聚合统计 · [设计](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t0630) / [演示](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t1020) / [测量](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t1140) | 隐藏输入及身份—统计项联系 | 秘密分享、代理、零知识证明 | 两聚合服务器原型；复制和并行仍未实现 |
| BukaDocs · 协作编辑 · [位置键](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t1290) / [演示](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t1560) / [收敛](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t1800) | 不同到达次序下文档仍收敛 | LSEQ 位置键、AVL 树、只增长删除集合 | 本机批量收敛时间；假定客户端可信 |
| eggscrambler · [协调](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t2100) / [演示](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t2280) / [追问](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t2520) | 消息公开，发送者不公开 | 可交换加密、混洗、Raft 协调与成员变更 | 节点加入后再开一轮；$n-1$ 合谋反例未被检测 |
| 9P 容错 · [挂载](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t2820) / [移除](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3060) / [加入](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3240) | 给统一接口后的服务加复制 | 文件式命名空间、链复制、配置服务 | 移除故障副本；不能在线增加副本 |
| 模块化验证 · [规范](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3660) / [前缀](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3960) / [进度](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t4080) | 让证明复用系统组件边界 | 并发分离逻辑、客户端规范、单调知识 | 单值 Paxos 部分验证；Raft 式验证是后续目标 |
| PP2 · [写入](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t4380) / [覆盖](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t4500) / [测试](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t4620) | 自托管强一致文件服务 | Raft、journal、锁／租约 | 自定义 write 的原子覆盖；块仍在 RAM |
| Pinguino · [动作](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t5040) / [演示](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t5160) / [分区](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t5400) | 多人游戏的延迟与恢复 | 区域 worker、副本、快／稳定动作 | 移动与聊天；分区合并语义没有讲清 |

这张表不是项目验收结果。完整展示和问答顺序见[中文译稿](#/c/mit-6.824-2021/lec/lec21?v=draft)；下面用各项目练习推导不变量、构造反例和挑选验证口径。

**先看五变四的答案。** [五项登记](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3169)的端口后缀从 30001 排到 30005，[四项登记](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3226)少了 30004。文件名始终是 `aaa`，读回的内容却从 [aaa](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3193) 变成 [bbb](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3237)。这比只看到服务仍在线多说了一件事：调整之后还完成了一次新内容的写读。[增加副本的回答](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3240)却是否定的，因为新成员还得先有办法取得状态。

## 2. 投票：可恢复性和隐私依赖同一门槛，却是两个性质

设有 $n$ 个计票者，重建门槛为 $k$，故障数为 $f$，攻击者拿到的不同计票者份额数为 $c$。在项目的诚实执行和正确秘密分享假设下：

$$
\begin{aligned}
\text{可恢复总票数：}&\quad n-f\geq k,\\
\text{单票份额保密：}&\quad c<k.
\end{aligned}
$$

提高 $k$，可以抵抗更多份额被窥探，却减少能容忍的不可达计票者；降低 $k$ 则反过来。它不是“多放服务器，安全性和可用性自然一起提高”。

把[07:00 演示的三台计票者、门槛二](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t0420)改成五台、门槛三。这里“五”指计票者而非选民。假设每个存活计票者都已收齐相同一批选民的相应份额，算算还少几台就无法宣布结果。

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

<form class="rag-reel" id="vote-k" tabindex="-1" aria-labelledby="vote-k-title">
<div class="rag-toolbar">
<strong id="vote-k-title">可用计票者从五减到三，跨过门槛了吗？</strong>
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
<figure class="diagram" id="vote-k-full" title="全图 · 三份就够，条件别漏"><img src="assets/diagrams/vote-k.svg" width="456" height="406" alt="五台中末两台停止，前三台仍各有一份局部和，恰达门槛三。" /></figure>
<p><strong>三份就够，条件别漏</strong>剩下的三台各自握有同一批票的一个局部和。少于三台才会越过本例的恢复边界，不能据此担保所有输入都合法。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vote-k-1" title="1 / 3　五台都工作"><img src="assets/diagrams/vote-k-1.svg" width="456" height="406" alt="五台各给出一个局部和，括号标出其中三台。" /></figure>
<p><strong>五台都工作</strong>每台在自己的位置汇总。要比较的是可用局部和的数量与门槛，不是选民人数和门槛。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vote-k-2" title="2 / 3　停一台"><img src="assets/diagrams/vote-k-2.svg" width="456" height="406" alt="第五台停机，余下四份。" /></figure>
<p><strong>停一台</strong>四份里仍可选出三份。系统有没有检查每票取值，是另一个问题。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vote-k-3" title="3 / 3　再停一台"><img src="assets/diagrams/vote-k-3.svg" width="456" height="406" alt="第四、五台停机，剩下三份。" /></figure>
<p><strong>再停一台</strong>此时 5−2=3，恰好等于 k。若再停一台，剩两份，不能再承诺重建。</p>
</div>
</div>
</form>

**关键不变量是一次投票对应一套固定份额。** 选民超时重发时，应该重发已经生成的内容；重启后也不能生成另一套随机份额混入原有计票。密码学黑盒的正确性依赖输入确实来自同一次分享，可靠传输不能替代这个条件。

一个有意义的测试场景是：选民发给部分计票者后崩溃，重启并重试，检查结果是否等于无故障执行。课堂称有选民和计票者故障测试，但字幕没有完整测试代码；这段是解释为什么该场景重要。

此外，恢复正确总和并不证明每项输入是 0 或 1。恶意选民输入 100，即使秘密分享算法完全正确，也可能得到不应接受的总数。结尾问答确认项目没有处理这一层，不能称为完整的真实选举安全方案。

**对照两次终端输出。** [第一次](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s0448)是 `0 0 1 1 1`，[第二次](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s0467)是 `0 1 1 1 0`。两次 1 都有三票，但前后不是同一份输入。再看[故障代码的顺序](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s0460)：先停一位随机计票者，再启动投票。它没有展示“半途重启的选民能否保持原份额”。这和[最后回到选民合法性的补问](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t5580)又是两个问题。

## 3. Sys 私人统计：把三类泄露逐项追踪

这里至少有三样东西需要分别保护：**身份、统计项索引、私有输入**。

| 机制 | 主要改变了什么 | 仍没有自动解决什么 |
|---|---|---|
| 两服务器秘密分享 | 单服务器不直接得到单个输入 | 谁访问哪个索引仍可见 |
| 加密份额经代理转发 | 把客户端连接与服务器所见索引隔开 | 时序关联、代理与服务器串通 |
| 零知识合法性证明 | 在不公开输入的条件下拒绝非法值 | 用户是否有权参与、是否重复贡献，以及输出本身泄露多少 |
| 服务器复制（未实现） | 计划避免单个聚合端丢失 | 不能随意把两种秘密份额复制到同一信任域 |

最后一行是设计推导：复制能提高可用性，但若所有复制节点最终受同一方控制，秘密分享的非串通前提可能被破坏。**容错副本数与独立信任方数不是同一个数字。**

验证也要分层：合法输入能否被接收；非法值或坏证明能否被拒绝；代理故障后是否仍能送达；聚合端故障后能否重建。课堂演示用的是诚实客户端，未展示完整恶意输入测试。四核约千次／秒是口述测量，二十台并行约 22000 次／秒是估计，不能画在同一“实测扩展曲线”上。

<form class="rag-reel" id="proxy-cut" tabindex="-1" aria-labelledby="proxy-cut-title">
<div class="rag-toolbar">
<strong id="proxy-cut-title">同样少一台，停代理和停聚合端有何不同？</strong>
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
<figure class="diagram" id="proxy-cut-full" title="全图 · 别数总共活了几台"><img src="assets/diagrams/proxy-cut.svg" width="456" height="406" alt="一台代理仍能向聚合端转发，但聚合 B 停机，无法重建总和。" /></figure>
<p><strong>别数总共活了几台</strong>图只表示转发可达性，不是消息条数。代理甲可替代乙，聚合 A 却缺少 B 的那一份状态。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="proxy-cut-1" title="1 / 3　全部正常"><img src="assets/diagrams/proxy-cut-1.svg" width="456" height="406" alt="客户端到两台代理，两台代理分别能联系 A 和 B。" /></figure>
<p><strong>全部正常</strong>客户端广播给两个代理，每个都能转发给两个聚合端。代理的冗余不能代替两张局部表。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="proxy-cut-2" title="2 / 3　代理乙不可达"><img src="assets/diagrams/proxy-cut-2.svg" width="456" height="406" alt="删除代理乙的连接，甲仍能到两个聚合端。" /></figure>
<p><strong>代理乙不可达</strong>在报告者的假设下，甲仍可把消息交到 A 和 B。这里尚未论证重复转发时怎样去重。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="proxy-cut-3" title="3 / 3　聚合 B 也不可达"><img src="assets/diagrams/proxy-cut-3.svg" width="456" height="406" alt="只剩到 A 的连接，B 的位置打叉。" /></figure>
<p><strong>聚合 B 也不可达</strong>原型没有复制 B 的状态。即使重新启动代理乙，也不能凭 A 的那份直接得出最终和。</p>
</div>
</div>
</form>

把[复制与并行方案](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s0985)同[演示页的括号](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s0996)直接比对，再去看[运行时显示的一千份输入](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s1048)。这里的 1,000 是那次演示的批量，约 10.93 秒来自客户端计时；[四核吞吐量](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t1140)才是另一次服务端实验的口述结果。两个“一千”连单位都不同。

## 4. BukaDocs 协作编辑：收敛不是由“最后收到什么”决定

先看[三种到达顺序的失败画面](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s1330)。同一只旧海龟被删除两次，又有一只新海龟加入：如果按外观删除，三个屏幕上最后分别剩一、零、零只。[用颜色区分对象后](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s1384)，三处各保留同一个新对象。接着看[LSEQ 的具体位置键](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s1507)：删掉 4 和 7，不能顺带删掉 `(7,2)`，所以文档 `hi!` 只显示 `!`。

给字符内容之外再配一个唯一位置键，是为了让两个相同字母也能被分别引用。删除操作指向身份，而不是“删掉此处看起来相同的字符”。只增长删除集合可以保留删除知识，使晚到的旧插入不会随意复活已删除对象。

用一个简单反例检查实现：节点 A 先收到插入 $x$ 再收到删除 $x$，节点 B 先收到删除 $x$ 再收到插入 $x$。如果 B 发现当前没有 $x$ 就丢弃删除，最终两边不同；若保留删除标记，双方就有机会收敛。这个反例解释了 deletion set 的必要性，不是声称已经审过该项目的代码。

把[24:00 的删除集合](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t1440)用两个外形相同的字符试一次。简写 `x`、`y` 为两个不同的键，显示内容都是 H。先让两台机器都有 y；然后把插入 x 和删除 x 以相反顺序送达。

<form class="rag-reel" id="delete-before-add" tabindex="-1" aria-labelledby="delete-before-add-title">
<div class="rag-toolbar">
<strong id="delete-before-add-title">先收到删除，找不到那个字，能丢掉这条消息吗？</strong>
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
<figure class="diagram" id="delete-before-add-full" title="全图 · 晚来的 H 不应复活"><img src="assets/diagrams/delete-before-add.svg" width="456" height="406" alt="A 和 B 都记录 x、y，x 被删除，最终每端显示一个 H。" /></figure>
<p><strong>晚来的 H 不应复活</strong>两端现在都知道 x 和 y，也都记得删了 x。视图只保留 y。若 B 当时丢弃删除，最后会多一个 H。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="delete-before-add-1" title="1 / 3　先放一个 H"><img src="assets/diagrams/delete-before-add-1.svg" width="456" height="406" alt="两端各有 y:H，删除集空，显示 H。" /></figure>
<p><strong>先放一个 H</strong>两端最早都有 y。此时不认识 x，同一个字形不能作为删除依据。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="delete-before-add-2" title="2 / 3　让到达次序相反"><img src="assets/diagrams/delete-before-add-2.svg" width="456" height="406" alt="A 的视图为 HH，B 为 H，但 B 的删除集有 x。" /></figure>
<p><strong>让到达次序相反</strong>A 先插入 x，暂时显示两个 H；B 先听到“删除 x”，即使没见过 x 也记进集合。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="delete-before-add-3" title="3 / 3　交换剩下的消息"><img src="assets/diagrams/delete-before-add-3.svg" width="456" height="406" alt="两端的 x 都被划掉，仅 y 可见。" /></figure>
<p><strong>交换剩下的消息</strong>A 收到删除后隐藏 x。B 收到插入后检查集合，也隐藏 x。这一步依赖最终收到两条操作，不是每时每刻都一致。</p>
</div>
</div>
</form>

还需要核对：重试插入是否幂等？同位置并发插入如何破同序？删除记录何时安全回收？投影片明确给了 LSEQ 的可变长键例子，但没有展开完整的并发同位定序和删除记录回收协议。

课堂测的是**批量并发请求之后到全局收敛的时间**，不是稳定负载下的每操作延迟，也不是长期可持续吞吐。若 $N$ 台服务器都向其他节点传播，新增服务器可能分担入口负载，却增加传播工作。要解释扩展性，不能只报“客户端变多了仍能跑”，还要固定请求量、硬件和网络条件。

用口述的 100 客户端、5 服务器两组批量数做一次除法：$3000/3=1000$，$19000/32=593.75$。按各自窗口折算，后一批约 594 次编辑/秒。分母一直算到全局收敛，不能把它叫作“服务器每秒只能接收 594 次请求”，也不能从几次约数捏造精确扩展曲线。

## 5. eggscrambler：共识不能扩大匿名集合

把[匿名性页的 we think](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s2118)留到[42:00 的回答](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t2520)再读。第 0 轮的[两条消息](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s2339)和第 1 轮的[三条消息](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s2355)能说明后续轮次纳入新提交者。它们不能证明三个节点分别由三个互不关联的人控制。

Raft 解决的是大家对协议状态、执行次序和成员变化达成一致。加密和混洗才负责切断消息与身份之间的联系。把二者组合起来，并不意味着 Raft 能处理任意恶意参与者。

假设一轮最终公开 $n$ 条消息，攻击者知道其中 $n-1$ 条是谁发的，那么唯一剩下的一条无需破解加密就能归给最后一人。课堂的问答正是把这一点从 demo 推进到合谋／成员控制场景，并获得了“当前不能检测”的承认。

需要区分三个集合：Raft 的多数派、这一轮必须参与密码运算的人、真正互不合谋的匿名候选人。多数派仍在线，只说明某些共识操作可能推进；若密码轮次少一个必需参与者，当前轮仍可能失败；若匿名集合只剩一个诚实人，消息来源已经可推断。

因此，验证成员变更时，应当说明是在一轮开始前、进行中还是结束后发生。课堂的加入演示说明后续轮次可以纳入新节点，不能自动证明任意轮中退出都保持匿名性和进度。

<form class="rag-reel" id="round-set" tabindex="-1" aria-labelledby="round-set-title">
<div class="rag-toolbar">
<strong id="round-set-title">三人开了一轮，剩两人能否直接收尾？</strong>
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
<figure class="diagram" id="round-set-full" title="全图 · 只改下一轮的名单"><img src="assets/diagrams/round-set.svg" width="456" height="406" alt="A、B 仍可联络，本轮名单中 C 缺席，完成变更后的下轮候选只有 A、B。" /></figure>
<p><strong>只改下一轮的名单</strong>假设 A、B 仍能组成原配置多数，也能完成有效的配置变更。旧轮次还需要 C，换名单不能补出它缺席的工作。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="round-set-1" title="1 / 3　一开始恰好相同"><img src="assets/diagrams/round-set-1.svg" width="456" height="406" alt="Raft 和本轮名单都为 A、B、C。" /></figure>
<p><strong>一开始恰好相同</strong>三节点既在同一配置，也恰好都参加本轮。两份名单相同不代表适用同一通过条件。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="round-set-2" title="2 / 3　C 掉线"><img src="assets/diagrams/round-set-2.svg" width="456" height="406" alt="上排 C 消失，下排 C 仍在原名单但不可达。" /></figure>
<p><strong>C 掉线</strong>A、B 是原三节点配置的多数；可本轮约定需要 C 做的工作并不会自动改由多数完成。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="round-set-3" title="3 / 3　另开一轮"><img src="assets/diagrams/round-set-3.svg" width="456" height="406" alt="最后一排只列 A、B，原轮次仍缺 C。" /></figure>
<p><strong>另开一轮</strong>只有配置变更本身完成后，才讨论以 A、B 为候选的后续轮次。这没有证明旧轮完成或新名单满足匿名性要求。</p>
</div>
</div>
</form>

## 6. 9P：统一截入点减少适配工作，不取消复制前提

先做个小核对：[挂载点写入](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3037)的是 `aaa`，为什么[S3 新对象](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3052)显示 4.0 B？命令默认还会写入一个换行。这个例子只说明同一项能从两个接口看见；后面的[链复制](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3077)演示换成内存文件系统，不能把它说成给这个 S3 bucket 做了四副本重配置。

统一接口有一个实际收益：复制层不必理解每个服务的业务 RPC，只需截取同一组操作。这使“服务实现”和“容错机制”之间形成可复用边界。

但**同一个操作序列是否产生同一个结果**，仍取决于服务性质。以下问题是从展示进一步推导的审查点，课堂没有给出完整答案：

- 操作读取时钟、随机数或本地环境时，各副本会不会不同？
- 适配服务把写请求再次发往外部系统时，重试会不会重复副作用？
- 客户端超时后重试，复制层怎样识别同一次请求？
- 删除旧副本与增加新副本分别在哪个时刻改变配置？新副本要先接收哪些状态？

项目口述演示了失败副本移除，并明确说在线增加副本还未实现。统一文件接口是减少工程重复的有力工具，但不应把“free”理解成所有服务、所有故障下无需论证正确性。

把[51:00 的复制演示](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3060)抽象成 A 到 E 五站。这里为看清转发路径而假设中间 C 失联，不用字母猜测终端中的实际进程。对照[54:00 关于增加副本的回答](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3240)。

<form class="rag-reel" id="drop-link" tabindex="-1" aria-labelledby="drop-link-title">
<div class="rag-toolbar">
<strong id="drop-link-title">五变四已经做到了，四变五为什么还要额外工作？</strong>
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
<figure class="diagram" id="drop-link-full" title="全图 · 新路由不是新副本"><img src="assets/diagrams/drop-link.svg" width="456" height="406" alt="A 至 E 的五站链中 C 失联，新的链从 B 直接转到 D。" /></figure>
<p><strong>新路由不是新副本</strong>断开中间一站，换成有效的四站配置，剩下的都是原成员。接纳空白新成员则还要解释如何补历史和追赶并发写。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="drop-link-1" title="1 / 3　先画旧配置"><img src="assets/diagrams/drop-link-1.svg" width="456" height="406" alt="首行 A 到 E 五节点依次转发。" /></figure>
<p><strong>先画旧配置</strong>图只跟踪写请求的前向路径，不猜测演示中具体确认点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="drop-link-2" title="2 / 3　C 不可达"><img src="assets/diagrams/drop-link-2.svg" width="456" height="406" alt="第二行把 C 打叉，B 和 D 之间没有箭头。" /></figure>
<p><strong>C 不可达</strong>旧路径在 B 后中断。物理节点少一个，不会让旧配置自动变成四站配置。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="drop-link-3" title="3 / 3　配置变更后"><img src="assets/diagrams/drop-link-3.svg" width="456" height="406" alt="第三行用长箭头从 B 指到 D，接到 E。" /></figure>
<p><strong>配置变更后</strong>假设已有安全的重配置并处理好在途请求，前向路径可以跨过 C。截图能展示后续一笔写读，不能代替全部前提的证明。</p>
</div>
</div>
</form>

## 7. 模块化验证：证明的是客户端可用的契约

组件规范的价值，不只是证明服务器内部没有某类坏状态，还在于让调用者可以忽略实现细节。一个键值客户端可能重试、刷新路由和跨分片访问；这些都需要在“Get／Put 像操作理想映射”这一外部契约之下被吸收。

看[KVClerk 规范的两列](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3799)：Put 把键的对应值从 w 改成 v，Get 的后置条件既有返回值 v，也还有原来的映射断言。假如只能给服务器内部函数写规范，客户端的重试和重定向为什么不多生效一次，仍要由上层使用者回答。

展示中的分片系统没有复制，是为了先聚焦迁移与客户端行为。单值 Paxos 则进入容错部分，且只完成部分验证。把两段工作直接拼成“已验证容错分片系统”会跨过尚未展示的组合证明。

单调知识提供了一个有用的推理视角。若日志的顺序由前缀关系定义：

$$
L_1\preceq L_2 \iff L_1\text{ 是 }L_2\text{ 的前缀},
$$

知道已提交前缀 $P$，就希望以后每个合法观察到的日志 $L$ 满足 $P\preceq L$。注意两条不同分叉日志通常**不可比较**；“较长”不能替代“扩展了同一前缀”。这正是日志安全性比简单比较长度严格之处。

课堂已经实现的朴素版本在每次 RPC 发送整个日志。若日志长 $m$，一次传送量随 $m$ 增长，持续追加的累计传输可能很大；这个成本说明为什么需要后缀传输、压缩等优化。优化需要证明保持原规范，不能只因结构“像 Raft”就当作 Raft 的正确性证明已完成。

在[66:00 的日志讨论](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3960)里，假定已经知道 `AB` 提交。拿 `ABC` 和 `AXCD` 去比：后一条多一个位置，真的“更大”吗？另算开销：若每追加一项就对一个接收者发送整个前缀，追加四次共发送 $1+2+3+4=10$ 项；理想的只传新增项是 4 项。这个简化计数忽略确认、失败和追赶。

<form class="rag-reel" id="known-prefix" tabindex="-1" aria-labelledby="known-prefix-title">
<div class="rag-toolbar">
<strong id="known-prefix-title">知道长度，能代替知道前缀吗？</strong>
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
<figure class="diagram" id="known-prefix-full" title="全图 · 偏序不是排名"><img src="assets/diagrams/known-prefix.svg" width="456" height="406" alt="AB 和 ABC 前两个位置相同，AXCD 的第二个字符是 X，不满足前缀要求。" /></figure>
<p><strong>偏序不是排名</strong>只需找到一个已经承诺的位置不同，就能排除候选乙。候选甲是 AB 的扩展，但 AB 与 AXCD 并不按前缀相互包含。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="known-prefix-1" title="1 / 3　固定已知内容"><img src="assets/diagrams/known-prefix-1.svg" width="456" height="406" alt="括号标出已提交的 A 与 B 两格。" /></figure>
<p><strong>固定已知内容</strong>前缀不是“有两项”，而是“第一项 A，第二项 B”。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="known-prefix-2" title="2 / 3　追加 C"><img src="assets/diagrams/known-prefix-2.svg" width="456" height="406" alt="第二行前三项为 A、B、C，虚线之前与首行相同。" /></figure>
<p><strong>追加 C</strong>候选甲的前两格完全相同；继续追加是被允许的。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="known-prefix-3" title="3 / 3　换掉 B"><img src="assets/diagrams/known-prefix-3.svg" width="456" height="406" alt="第三行第二格 X 标红，即使总长更大也不能接受。" /></figure>
<p><strong>换掉 B</strong>候选乙长度为四，第二项却是 X。它甚至不满足起初已经知道的下界。</p>
</div>
</div>
</form>

对照[部分验证的 single-decree Paxos](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3881)、[单调下界](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s3955)与[未来目标](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s4101)，不要把“给出规范”“实现原型”“验证优化后的协议”当作同一个完成状态。

## 8. PP2：原子性、一致性、持久性分别问

[PP2 的 Write 注释](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s4449)写明：刷回缓冲数据直到 seek 指针的位置，再连同新数据一起提交。项目用 journal 组织更新，演示让两份本地副本竞争写回。[两个窗口](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s4532)各报告 22 和 7 字节；这并不等于文件增长了 29 字节。按报告者解释，最终一个整体胜出。这个场景主要检查的是**更新不撕裂**，并不独自证明全部 POSIX 接口语义。

三项性质可以独立失败：

1. 原子性：是否会读到两个事务拼接的半成品？
2. 一致性：一个已完成更新之后的读取是否看见对应状态或更晚状态？
3. 持久性：所有保存该数据的进程或机器重启后，已确认数据是否还存在？

课堂明确说块目前在 RAM，[磁盘持久化是后续工作](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s4561)。因此，即使有多副本和恢复逻辑，也不能推出所有副本同时失去内存后的耐久性。Raft 不会凭空把应用层数据变成磁盘上的数据。

测试顺序也有启发：先隔离块层、journal 等组件，再组合检查。但 mock 下层时采用的假设必须与真实下层一致。小组称有五个集成情景，字幕并不足以证明它们覆盖了所有分区、崩溃和恢复组合；压力测试也未完全完成。

<form class="rag-reel" id="whole-flush" tabindex="-1" aria-labelledby="whole-flush-title">
<div class="rag-toolbar">
<strong id="whole-flush-title">读到 L1、R2，能解释为最后写入者获胜吗？</strong>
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
<figure class="diagram" id="whole-flush-full" title="全图 · 检查不可出现的结果"><img src="assets/diagrams/whole-flush.svg" width="456" height="406" alt="两份候选经右先左后排序，允许完整左版，不允许左一右二。" /></figure>
<p><strong>检查不可出现的结果</strong>把项目的整份刷新缩成两块。若按右后左的次序完成两次整文件覆盖，最终应是 L1、L2；混搭不是一种额外的串行顺序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="whole-flush-1" title="1 / 3　先固定操作粒度"><img src="assets/diagrams/whole-flush-1.svg" width="456" height="406" alt="左侧是 L1、L2，右侧是 R1、R2。" /></figure>
<p><strong>先固定操作粒度</strong>本例每次事务都写两个块。若一次操作只改一个块，结论会不同。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="whole-flush-2" title="2 / 3　给两笔事务排序"><img src="assets/diagrams/whole-flush-2.svg" width="456" height="406" alt="两份输入进入日志，次序为右再左。" /></figure>
<p><strong>给两笔事务排序</strong>即使并发提交，在假设的日志历史里右事务排前、左事务排后。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="whole-flush-3" title="3 / 3　排除半份结果"><img src="assets/diagrams/whole-flush-3.svg" width="456" height="406" alt="左边完整左版允许，右边混合版打叉。" /></figure>
<p><strong>排除半份结果</strong>两次整份覆盖完成后检查最终状态。若是 L1、R2，需要解释哪里破坏了原子性，不能归因于并发本身。</p>
</div>
</div>
</form>

## 9. Pinguino：低延迟动作与稳定动作可以分开，双主问题仍在

快动作与稳定动作让开发者明确选择确认时机。可以把关键区别写成：

- 快动作：优先本地处理与响应，失败切换后允许某些最近变化丢失。
- 稳定动作：成功前等待副本保存，目标是切换后保留已经完成的关键状态变化。

比较[移动日志](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s5212)与[聊天日志](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s5238)：两边都向 worker 1 和 2 发送。判断差别要看**何时允许报告成功**，而不是有没有发送。屏幕上并未列出每一个确认到底何时回来。[分区追问时又调回协调器图](#/c/mit-6.824-2021/lec/lec21?v=draft&section=s5421)，因为决定哪段历史还能继续的不是移动 API。

但“有两份副本”还不是完整恢复规范。需要知道谁能接管、什么状态算已确认、旧节点还能不能接受请求。课堂的分区问答没有澄清这些条件。

反例是：主协调器与备份失去联系，两边各自认为对方失效，给同一个房间安排替代 worker；两边都处理玩家购买，恢复后选择“更新”的副本，另一边已经确认的购买就可能消失。这个反例不需要时钟误差，只需要两边都能继续确认相冲突的历史。

因此，区域通常互不交互，并不足以证明分区期间安全：同一个区域的主副本可能已经跨分区。课堂没有提供任期、排他所有权或 fencing 规则，本页也不替项目补实现。最有信息量的后续验证会是完整记录这类分区中的确认历史，而不只是展示企鹅能移动。

最后把[84:00 的两种动作](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t5040)放在同一条时间线上。自拟一次故障：主节点在 0 ms 收到操作，到两个副本的确认分别在 20、35 ms 返回；主节点在 25 ms 失效。假定快动作可在 2 ms 本地回复，稳定动作必须等两份确认。**究竟哪一句“已经成功”说早了？**

<form class="rag-reel" id="move-ack" tabindex="-1" aria-labelledby="move-ack-title">
<div class="rag-toolbar">
<strong id="move-ack-title">移动已经显示了，聊天能否也报成功？</strong>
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
<figure class="diagram" id="move-ack-full" title="全图 · 故障前只回来一份确认"><img src="assets/diagrams/move-ack.svg" width="456" height="406" alt="快动作在2毫秒回复，第一副本20毫秒确认，25毫秒主节点失效，第二份原定35毫秒到达。" /></figure>
<p><strong>故障前只回来一份确认</strong>若要求两份都返回才算稳定，25 ms 时不能报告成功。不能反推聊天一定未执行：可能只是确认还没送达。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="move-ack-1" title="1 / 3　先做快动作"><img src="assets/diagrams/move-ack-1.svg" width="456" height="406" alt="最上一行在2毫秒标出本地回复。" /></figure>
<p><strong>先做快动作</strong>快动作可以在本地处理完就显示。画面流畅只说明响应早，不说明接手者已保存。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="move-ack-2" title="2 / 3　等到第一份确认"><img src="assets/diagrams/move-ack-2.svg" width="456" height="406" alt="第二行新增第一份确认点。" /></figure>
<p><strong>等到第一份确认</strong>第一份在 20 ms 返回，稳定动作还差一份。这里假定两次动作分别按各自策略处理。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="move-ack-3" title="3 / 3　插入一次失败"><img src="assets/diagrams/move-ack-3.svg" width="456" height="406" alt="故障竖线在第一份与预计第二份确认之间，稳定动作一行停在等待中。" /></figure>
<p><strong>插入一次失败</strong>25 ms 故障切断等待。35 ms 是原计划而不是实收；客户端要区分未确认和确定失败。</p>
</div>
</div>
</form>

## 10. 自测：为保证找出缺失的前提

### 门槛与重试

五个计票者、门槛为三，能否容忍两个计票者故障？选民重启后可以重新生成份额吗？

<details><summary>答案</summary>
在诚实执行等前提下，还剩三个计票者，可以重建；但不同计票者必须收到同一次分享的对应份额。重启随意生成新份额会破坏这一前提，故需要保留并重发原份额。
</details>

### 匿名与共识

Raft 多数派还在，为何匿名广播仍可能没有隐私？

<details><summary>答案</summary>
多数派是共识推进条件，不是匿名性条件。攻击者知道除一条外的全部消息时，直接作差即可识别剩余发送者；成员选择还可能人为缩小匿名集合。
</details>

### 测量与实现

私人统计的“并行二十台约 22000 次／秒”和编辑器的“19000 次编辑约 32 秒收敛”，能否直接比较吞吐？

<details><summary>答案</summary>
不能。前者是未实现并行版本的估计，后者是 localhost 批量编辑后的收敛时间；任务、硬件、工作负载、计时边界都不同。
</details>

### 复制与持久化

五台机器都保存 RAM 副本，能否因此声称断电后文件不丢？

<details><summary>答案</summary>
不能。多副本可覆盖部分节点故障，但共同断电后若所有副本都失去状态，又没有可用持久副本，数据仍会丢失。
</details>

### 模型与实现

一个协议的数学模型验证完毕，实际系统是否一定正确？

<details><summary>答案</summary>
还要检查规范是否表达目标、模型是否包括实际故障及行为、实现是否与模型一致。课堂形式化验证项目也明确提醒了这些边界。
</details>

### 迁移题：只看终端最后一行，能验收哪一条？

五个副本里移除一个之后，另一个客户端读到了刚写的 `ok`。这能否证明新副本能追平、断电能恢复、并发覆盖不撕裂？请为每一项补一条不同的观察。

<details><summary>按故障条件拆开</summary>

都不能。加入：让一个空副本在写入持续发生时进入，核对它何时能服务及追平哪一条前缀。持久化：在一次确认后让所有易失副本同时丢失内存，再从实际持久介质恢复。原子性：并发提交内容可区分的完整多块版本，记录允许的串行结果及所有读返回。它们分别在看成员、介质与可见性，一条 `ok` 无法替代。

</details>

## 引用与来源

- MIT 6.824 Spring 2021，[官方课表 L21](http://nil.csail.mit.edu/6.824/2021/schedule.html)：2021-05-20，Project demos。
- MIT 6.824: Distributed Systems，[Lecture 21: Project Presentations](https://www.youtube.com/watch?v=bu41Qt9G5Qo)，98:00，2021-05-20 上传。独立获取英文原语言 ASR，全部 2829 条文本顺序读完；时间与证据边界见中文译稿。许可元数据为 Creative Commons Attribution，版本未说明。
- 项目名、算法名和实验数字以可辨认的投影片、演示结果及相应口述分开记录；没有据项目名推测学生身份、关联外部仓库或实际运行程序。反例与验证建议均为本站推演。

- AnalogicFS 是同日独立阅读，批判精读另见[课程资料](#/c/mit-6.824-2021/lec/lec21?v=materials)。
