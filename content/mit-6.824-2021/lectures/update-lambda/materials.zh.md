---
source: On-demand Container Loading in AWS Lambda · USENIX ATC 2023；Marc Brooker 2026 L17 幻灯片
license: 2026 课件原页归 AWS，保留所有权利。论文归原作者。中文译注、精读、算例与演示图为本站整理。
status: 先读 ATC 2023 论文，再逐页对照课表所列 57 页课件，含提问页之后的附页。数值按来源分列，非 AWS 实测。
---

# Lambda 书面资料精读：实现边界、生命周期与性能证据

<style>
.reading .katex-display {max-width:100%; overflow-x:auto; padding-block:.2em}
.reading .katex-display > .katex {width:max-content; min-width:100%}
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

**同一块，论文要五份，课件却画六份。** 真要算所需空间，你会信哪一个？先分版本、再看比较基线。§1–8 的主线是 [ATC 2023 论文](https://pdos.csail.mit.edu/6.824/papers/atc23-brooker.pdf)；下半部独立收录 Marc Brooker 的 2026 课件。可直接翻到[封面 · 第 1 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p01)、[带宽疑点 · 第 12 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p12)、[缓存层次 · 第 25 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p25)、[纠删码 · 第 37 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p37)、[快照分叉 · 第 43 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p43)或[访问权限 · 第 49 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p49)。

## 1. 先把版本和计量单位放对位置

理解这套系统需要同时跟踪三个层次：2023 论文明确描述的设计与生产观察、2026 课程所提供的讲解幻灯片，以及未经本次核验的今日产品。前两个层次可以相互帮助解释，但不能拼成一个未经来源支持的新版本。

### 1.1 两份材料并不逐项一致

| 项目 | 2023 论文 | 2026 课表所链幻灯片 | 本讲的处理 |
|---|---|---|---|
| 纠删码 | §4.1 写当时生产采用 4-of-5 | p37 写 Any 4 of 6 | 分开解释；不猜是哪天改过实现 |
| chunk 加密 | §3.1 为 AES-CTR；manifest 密钥表用 AES-GCM | p52 的 chunk 公式写 AES-GCM | 不把 chunk 与 manifest 的模式混为一谈，也不以讲义公式改写论文 |
| 分块单位 | §2 明写 512 KiB；§5.1 又写 512kB | p19 写 512kB | 机制计算按 §2 的 512 KiB；原始性能描述保留单位差异 |
| 冗余性能基线 | 图 9 比较 4-of-5 与假想的 4-of-4 并行加载 | p38–40 图例写 erasure / replicated | 不认定为同一实验或同一基线 |
| 缓存热度图 | 论文给出生产观测及观察窗口 | p23–24 明写 fake data | 热度图只用于解释长尾及分层，不提取真实容量 |
| FUSE | §5.2、§7.1 说正在迁移到 `userfaultfd` / `mmap` | p44 解释 `userfaultfd` | 不能由此确定今日所有路径已经迁移完成 |
| 内存快照 | §7.1 说同一加载体系用于 SnapStart | p41–45 专门展开快照及隔离用途 | 说明复用思路，不推导产品支持清单 |

封面标注 AWS ©2026；其余幻灯片大量沿用 ©2020 页脚。p3 的代码画面出现 `Hello 6.5840`。这支持“2026 课程所提供的材料”，不支持“每个图都在 2026 重新测量”。

### 1.2 150 Pb/s 不能直接当成算术结论

论文引言把每秒 15,000 个新容器、每个 10 GiB 的完整搬运写成 150 Pb/s；幻灯片 p12 也给出 150 Pb/s。按文中这两个输入直接计算：

$$
\begin{aligned}
15{,}000\times10\ \mathrm{GiB/s}
&=150{,}000\ \mathrm{GiB/s}\\
&\approx161\ \mathrm{TB/s}\\
&\approx1.29\ \mathrm{Pb/s}.
\end{aligned}
$$

因此原文的 150 Pb/s 与这两个输入的普通单位换算不一致。材料未交代能产生该倍数的额外系数，本讲把它记为数值／单位疑点，不补造解释。**即使改正为约 1.29 Pb/s，逐环境完整搬运仍是很大的资源需求**，论证的方向成立，但不能照抄错误量级。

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

<form class="rag-reel" id="lambda-units" tabindex="-1" aria-labelledby="lambda-units-title">
<div class="rag-toolbar">
<strong id="lambda-units-title">第 12 页把什么量写成了 150 Pb/s？</strong>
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
<figure class="diagram" id="lambda-units-full" title="全图 · 逐级换单位"><img src="assets/diagrams/lambda-units.svg" width="456" height="406" alt="每秒十五万 GiB 依次换成字节和比特，约一点二九 Pb/s" /></figure>
<p><strong>逐级换单位</strong>上游给出单个镜像大小和创建速率。按正文的 GiB，不加其他开销，只计算完整搬运的有效载荷。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lambda-units-1" title="1 / 3　先消去个数"><img src="assets/diagrams/lambda-units-1.svg" width="456" height="406" alt="创建速率乘镜像大小，单位剩 GiB 每秒" /></figure>
<p><strong>先消去个数</strong>每秒 15,000 个环境，各 10 GiB，得到每秒 150,000 GiB。这一步没有出现比特。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lambda-units-2" title="2 / 3　还原字节"><img src="assets/diagrams/lambda-units-2.svg" width="456" height="406" alt="中间结果为每秒一百六十一万亿字节左右" /></figure>
<p><strong>还原字节</strong>每 GiB 是 2 的 30 次方个字节。算出的约 161 万亿字节每秒按十进制写成 161 TB/s。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lambda-units-3" title="3 / 3　再换比特"><img src="assets/diagrams/lambda-units-3.svg" width="456" height="406" alt="结果约为每秒一点二九千万亿比特，标注与原值不合" /></figure>
<p><strong>再换比特</strong>每字节 8 比特，而 Pb 的 P 表示十的十五次方。改成 10 GB 只会变为 1.20 Pb/s，也不是 150。</p>
</div>
</div>
</form>

“低至 50 ms”“每秒最多 15,000 个新容器”等同样是论文背景描述，不是本次测量或今日账户的可获得配额。论文给 manifest 大小举的 16 GiB 镜像例子，也不能被当作“把前文 10 GiB 的产品上限更新为 16 GiB”。

## 2. 数据布局与隔离接口的工程细节

完整的请求与按需读写推导见[课程笔记 §3–§4](#/c/mit-6.824-2021/lec/update-lambda?v=notes)。这里补充决定实现取舍的书面细节。

### 2.1 为何愿意使用串行展平

论文 §2 的展平过程按顺序解开各 tar 层，在修改过的 ext4 实现上构造单一文件系统镜像。它不是对每个文件内容简单哈希后结束：文件系统还包括元数据与布局，而并发通常会使操作顺序不确定。

作者为可重复的块表示牺牲了展平中的部分并行性，并确定性处理修改时间等通常可变参数。这个代价放在函数创建的控制平面更合适：即便频繁 CI/CD，版本更新通常也是分钟级，而调用可以达到每秒百万量级。

**确定性构造服务于物理内容复用，不改变逻辑文件语义。** 论文没有提供可复现展平器的完整代码，因此不能从文章推断任意两份“逻辑文件相同”的镜像一定逐块相同；我们能确认的是作者的构造目标和方法。

### 2.2 三种粒度各有目的

| 粒度 | 解决什么问题 | 不能与什么混淆 |
|---|---|---|
| 文件及容器层 | 用户构建和依赖封装 | 运行时不要求按整层加载 |
| 512 KiB chunk | 去重、远端缓存和拉取单位 | 不等于 guest 一次 I/O 的字节数 |
| overlay 页 | 记录运行时私有写入 | 不必为每次小写复制整个远端 chunk |

小 chunk 能降低随机访问的多余搬运，也降低一个小变更让大范围失去去重的程度；大 chunk 减少元数据、请求数，并为顺序读提供自然预读。论文明确认为最佳大小可能随系统和用户负载变化，不能把 512 KiB 当普遍定律。

### 2.3 公共组件与 per-function 组件

论文图 4 把 local agent 和 Firecracker 放在 per-function 资源边界内；worker local cache 是共享组件。guest 中包含客户代码、Lambda shim、ext4 和 guest Linux kernel。这个结构让文件系统解释留在隔离域内，又允许宿主侧共享缓存内容。

论文 §2.1 将 local agent 描述为经 FUSE 提供块设备，§5.2 更精确说明：FUSE 提供一个文件，Firecracker 的 `virtio-blk` 再把它用作块设备后端。两种表述指向同一适配链，不应误读成把完整 ext4 文件系统解析搬进共享 FUSE 服务。

块接口简化了边界，但并没有把应用层权限、MicroVM 隔离、缓存密文保护或宿主进程权限全部合并成一个保证。

## 3. 安全去重：命名、加密与清单各负什么责任

### 3.1 两个发布者怎样认出同一块

两个展平器彼此不交谈，若要把重复内容存为同一对象，它们仍须在相同去重域内生成相同的存储表示和名称。论文 §3.1 先形成块的确定性存储表示，再用密文内容标识命名；清单记录偏移、对应密钥和校验信息。上传时仅在该名称尚不存在时写入。于是两个发布者可以各自算出名字，不必为每个块向一个中央目录申请编号。

### 3.2 课件简图和实现描述要分开

论文的数据块写的是 AES-CTR，客户清单的密钥表则写 AES-GCM。[课件的块表示 · 第 52 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p52)用的是 GCM 标记。原文把固定 IV 的描述限定在其特定的内容相关密钥约束里；这不是一般用法建议。分布式机制只依赖一个明确的接口：在同一去重域内可重复得到一致表示，跨域则可以故意分开。本页不推测生产变更，也不把简式扩写成密码实现。

### 3.3 manifest 并非全部加密成黑盒

论文先概括说加密 manifest，随后给出更精确的实现：

- 加密的是 **chunk key table**，使用该客户专属、由 KMS 管理的密钥，模式为 AES-GCM。
- 其余需要公开给系统组件的字段作为认证附加数据等一并纳入整个文档的认证。
- 因此 GC 可以看到 manifest 引用了哪些块，却无需拿到解密 chunk 的密钥。

这个选择同时满足两个目标：回收过程能判断可达对象；回收进程不因此拥有所有客户明文的访问能力。论文说一个 16 GiB 镜像的二进制 manifest 小于 3 MiB，约 0.02% 开销，是元数据规模示例而非支持上限声明。

### 3.4 缓存按什么认出一块，worker 又凭什么接收它？

[标签问题 · 第 54 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p54)只提出问题。按论文 §3.1 的脚注，跨写入者辨认对象的内容身份与验证一条认证记录是不同的接口要求，不能直接互换。缓存可按名称返回密文，worker 还要按已认证清单核对内容；拒绝损坏块是维护完整性，并没有生成可用的替代块。

### 3.5 最小权限与可检测损坏

幻灯片 p49、p57 用极简列表强调：展平器可以写 chunk，不拥有读取既有 chunk 的一般权限；worker 只访问运行中函数所需的数据；其他主体不获得这些能力。这里的“不能读”针对后端既有 chunk 的访问权限，不是说展平器连自己正在处理的输入明文也看不到。

论文另一个重点是限制单个 worker 主机获得的数据范围。每客户 KMS 密钥、被授权的 manifest 和函数放置共同形成访问链；文章不是 IAM 权限策略文档，也未证明任意宿主攻破场景中的零泄露。

完整性保护会把静默损坏转成可见失败，却不会纠正损坏。热门去重块被错误删除、损坏或变慢时，多个客户可能同时受影响，所以才需要下一节的故障域与回收设计。

### 3.6 为什么没有在加密前压缩 chunk

论文 §3.2 明确没有对 chunk 明文做一般压缩，仅省略全零块。理由一是性能：在当时缓存和 worker 的网络带宽条件下，解压带来的延迟以及压缩数据随机访问的困难，使预期收益有限。传输字节更少，不自动意味着按需随机读取更快。

理由二是侧信道：压缩后的大小可能泄漏与明文内容相关的信息。作者把这项风险与相对有限的性能收益一起权衡，决定不实现一般压缩。这是此环境的选择，不意味着所有存储系统都应禁止压缩，也不意味着不压缩就消除了全部侧信道。

## 4. salt 和代际 GC：可回收比“能去重”更难

### 4.1 限制共享的范围

相同块不一定应该全局永远只存一份。论文允许 salt 随时间、热门程度、AZ / 数据中心等变化。改变 salt 会改变派生密钥及密文，于是相同明文形成不同的存储对象。

效果是连续可调的权衡：更多复用节约缓存和存储，但热门块的单点问题影响面更大；分成多个去重域会增加物理副本，却减少不相关工作负载共享同一个故障对象的机会。只有创建层需要知道此策略，其他缓存组件仍处理普通内容对象。

salt 轮换在论文中是操作层面的影响范围控制；它并不是客户授权，不应用“加盐就安全”一句话代替前面的密钥与认证机制。

### 4.2 为什么没有简单的全局引用计数

系统没有维护一个全局 chunk / manifest 引用目录，而引用关系又随发布、删除和更新变化。若为了回收而引入精确分布式引用计数，会把新的协调和错误风险加到一个尤其危险的操作上：真正删除客户数据。

作者采用自包含的 **root 命名空间**。每个 root 有自己的 manifest 和 chunk 集合，生命周期为：

```text
active（可读写）→ retired（只读并迁出仍需数据）
               → expired（仍可读，访问报警）→ deleted
```

这里的 root 不是“某个客户的根目录”，也不完全等同于传统 GC 永久不变的根对象。系统会持续创建新 root，再让旧 root 退出。

### 4.3 迁移时必须保住闭包

当 R2 成为新的 active root，R1 进入 retired。R1 内仍被引用的 manifest，要和它引用的 chunk 一起迁到 R2。

关键不变量是：

$$
M\in R\quad\Longrightarrow\quad\operatorname{Chunks}(M)\subseteq R
$$

也就是，一个 root 中存在的 manifest，其依赖也都在该 root。当前 root 的唯一标识还进入去重 salt，避免新 root 的数据继续暗中依赖旧 root 的物理对象。

**反例**：只复制 manifest，认为底层内容哈希相同、可以继续引用 R1 的块。删除 R1 后，R2 的元数据仍完整，却无法读取内容；这正是闭包不变量要排除的情况。

论文没有公开完整并发迁移协议，所以这个不变量是理解正确性的骨架，不是本讲已经验证过实现的证明。

<form class="rag-reel" id="lambda-roots" tabindex="-1" aria-labelledby="lambda-roots-title">
<div class="rag-toolbar">
<strong id="lambda-roots-title">新一代有清单就可以删掉旧一代吗？</strong>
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
<figure class="diagram" id="lambda-roots-full" title="全图 · 先保闭包，再考虑删除"><img src="assets/diagrams/lambda-roots.svg" width="456" height="406" alt="R1 和 R2 内的 M 都各自指向 A、B，旧代处于访问报警期" /></figure>
<p><strong>先保闭包，再考虑删除</strong>M 指向 A 和 B。新代也有一组完整依赖后，旧代先进入可读且会报警的观察期，不是复制清单就结束。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lambda-roots-1" title="1 / 4　原来只有一代"><img src="assets/diagrams/lambda-roots-1.svg" width="456" height="406" alt="旧代含清单和两个依赖，新代尚未启用" /></figure>
<p><strong>原来只有一代</strong>在 R1，顺着 M 的两个引用都能在本代取到内容。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lambda-roots-2" title="2 / 4　新代接收写入"><img src="assets/diagrams/lambda-roots-2.svg" width="456" height="406" alt="新代已经读写，但尚未接手 M" /></figure>
<p><strong>新代接收写入</strong>R1 只读，新发布转向 R2。仍在用的旧清单必须迁出，仅复制地址会留下跨代依赖。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lambda-roots-3" title="3 / 4　成组迁移"><img src="assets/diagrams/lambda-roots-3.svg" width="456" height="406" alt="新代获得自己的完整三节点依赖图" /></figure>
<p><strong>成组迁移</strong>逻辑上 M 与依赖一起迁移，R2 的块表示属于新域。这里不规定并发复制和发布的具体实现步骤。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="lambda-roots-4" title="4 / 4　观察旧访问"><img src="assets/diagrams/lambda-roots-4.svg" width="456" height="406" alt="旧代上出现访问报警，右侧独立保有依赖" /></figure>
<p><strong>观察旧访问</strong>进入 expired 后，读 R1 会触发报警并暂停删除；若依赖从未被访问，安静并不能证明它已经消失。</p>
</div>
</div>
</form>

### 4.4 expired 是观察窗口，不是证明器

迁移完成后不立即删除旧 root，而是先进入 expired：读仍被允许，但每次访问都会报警，触发人工介入并自动停止后续删除。

它可以在生产中发现漏迁移等错误，给删除增加一层保护。然而如果某份数据在整个观察窗口内都没被访问、删除后才重新需要它，报警期也不一定能发现。因此论文明确称其为额外保护，而不是精确可达性证明。

多个 root 同时 active 也可以用于缩小 bug 的影响范围、分批推出新的回收算法。代价是暂时重复存储；作者认为客户频繁更新意味着大量旧数据无需迁移，成本可接受。

## 5. 缓存：访问分布、恢复能力与成本约束

### 5.1 AZ 缓存并不是“全部数据的低延迟主存”

2023 论文 §4 的层次是本机 L1、AZ 共享 L2、S3 origin L3。L2 缺失时，worker 拉取 S3，并上传编码后的 stripes 来填充共享缓存。S3 承担持久 origin 的角色；L2 的目的在于降低延迟和源站负载。

L2 经 HTTP/2 服务，内存保存更热数据，flash 保存较冷数据。分布采用带负载分散优化的一致性哈希变体。幻灯片 p33–37 借用 Dynamo 的环图帮助解释分布与冗余；这不意味着本系统采用 Dynamo 的向量时钟、冲突合并或完整一致性协议。

幻灯片 p21 画出“整个数据集都在超快存储”的理想图；p22 放入 S3 Express One Zone 的产品图。仅凭这一页，不能认定论文的 L2 已经被 S3 Express 替代，更不能将图中文字转换为今日 AWS 服务保证。

### 5.2 热度长尾图只说明容量分层

幻灯片 p23–24 的横轴是 chunk 数量、纵轴是 chunk popularity，并注明是假数据。它帮助说明：最热小集合值得靠近 worker，更大的中间集合放在共享层，极冷长尾留给 origin。

这不是 CDF，不能把图上纵坐标当成“已覆盖百分之多少的全部请求”；也不能读出真实的 L1/L2 容量阈值。实际命中率应看论文有测量说明的图 7、图 8。

### 5.3 定容不是只求最低账单

可以用一个编者的简化决策表达成本条件：在时间窗口内，某块预计复用 $a$ 次，回源每次成本为 $c_f$，保留该块的成本为 $c_s$，则缓存的直接成本收益取决于 $ac_f$ 是否大于 $c_s$。

但这个计算没有计入慢请求对客户体验、并发需求和系统稳定性的影响。论文因此还设命中率目标，实际容量取“满足成本目标所需”和“满足延迟目标所需”的较大值。这与幻灯片 p31 的 `Max(...)` 表述一致。

p30 照片说明中的 1977 是照片／人物文字的一部分，不应当作 Five Minute Rule 论文的发表年份；论文参考文献 [14] 写的是 1987。

### 5.4 冗余解决的不是持久化共识

论文 §4.1 的 4-of-5 请求方式及尾延迟推导见课程笔记 §6。额外值得注意的是，缓存未命中后的填充单位是编码 stripe，而不是每个节点都保存完整 chunk。

论文报告的 25% 存储开销相对原始数据，25% 请求数增长相对四分片全部读取。若使用幻灯片的 4-of-6，则单纯容量比为 $6/4=1.5$，但幻灯片没有给出与论文相同精度的生产参数说明；不能把 50% 自动宣布为当时全 Lambda 的实际开销。

同一 chunk 的多个 stripe 如果共享故障域，独立失败的直觉会被破坏。任意四个**正确**分片能重构，也不等于任意四个恶意或损坏结果都可信；内容完整性仍要由前面的认证链保障。

### 5.5 命中率下降是动态系统问题

论文 §4.2 并非声称 S3 会被瞬时回源压垮，而是担忧更高延迟改变并发需求、新 slot 数量和工作集，形成难以自行恢复的反馈。并发限制和空缓存恢复测试是作者报告采用的措施。

论文 §4.3 再处理扫描污染：许多低复用定时函数同时启动会把热块挤出普通 LRU。LRU-k 利用多次访问历史识别反复使用的数据。文章未给出 $k$ 的具体生产值、完整缓存准入规则或预取实现；“正在评估创建 chunk 时预热 AZ 缓存”也应保留为当时的评估方向，而不是已上线事实。

## 6. 如何读生产数据：逐个确认分母和测量点

以下均为作者报告的观察，不是本站复现实验。论文没有提供可在此重新汇总的原始请求日志。

### 6.1 上传去重不是访问命中率

论文 §3、图 5 给出：

- 约 **80% 新上传函数没有任何唯一 chunk**，主要被作者归因于 CI/CD 重复上传。
- 在剩余“至少产生一个唯一 chunk”的约 20% 函数中，平均唯一比例为 **4.3%**，中位数为 **2.5%**。
- 全零 chunk 在构建时直接省略，不进入这些统计。
- 图 5 对非平凡重传样本按镜像大小区分最大四分位组和其余组，横轴为唯一 chunk 百分比，纵轴为经验累计分布。

所以 4.3% 不是“全体存储中只有 4.3% 是独有字节”，更不是“96% 的请求在缓存中命中”。按上传计权、按字节计权与按请求计权会得到不同结果。

作者据此报告最多约 23 倍的存储缩减，并说完全重复上传的去重另有约 5 倍收益。不能把这些数字直接相乘，宣布某个用户的实际账单固定下降 115 倍；用户负载、重复比例、统计对象以及计费口径均不同。

幻灯片 p14、p48 的图保留了大／小镜像分组，但没有重复交代全部样本条件，解释应回到论文。

### 6.2 总体服务份额与条件命中率

论文图 7 是一个较大 AWS region 中一周的 chunk 服务来源分布。正文报告中位数约为：L1 67%，L2 32%，S3 0.06%。各分布的中位数及四舍五入结果不必相加正好等于 100%。

接着正文报告 L1 条件命中率中位数 67%、低侧第 10 百分位 65%；L2 条件命中率中位数 99.9%、低侧第 10 百分位 99.4%。图 8 是一个生产 AZ 的一分钟桶命中率 eCDF，不能把每个点当作一个函数。

用统一窗口、统一请求集合时可以写：

$$
\begin{aligned}
P(L1)&=h_1,\\
P(L2)&=(1-h_1)h_2,\\
P(S3)&=(1-h_1)(1-h_2).
\end{aligned}
$$

但这里不能强行把来自不同分布的中位数代入后要求等于图 7 的中位数；中位数不具备这种乘法交换性质，观察范围也未必相同。guest page-cache 命中不在这三层 chunk 请求分母内。

<form class="rag-reel" id="lambda-hits" tabindex="-1" aria-labelledby="lambda-hits-title">
<div class="rag-toolbar">
<strong id="lambda-hits-title">99.909% 与 32.97% 可以同时描述 L2 吗？</strong>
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
<figure class="diagram" id="lambda-hits-full" title="全图 · 一个分子，两种分母"><img src="assets/diagrams/lambda-hits.svg" width="456" height="406" alt="一万次中本机六千七百，区内三千二百九十七，回源三次" /></figure>
<p><strong>一个分子，两种分母</strong>都是 3,297 次；分母取到站数或全体请求数，答案自然不同。方框用于分组，面积不表示精确占比。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lambda-hits-1" title="1 / 3　先扣本机命中"><img src="assets/diagrams/lambda-hits-1.svg" width="456" height="406" alt="一万被分成本机命中六千七百和余下三千三百" /></figure>
<p><strong>先扣本机命中</strong>本机处理 6,700 次，只有剩余 3,300 次进入区内缓存。起点不含客体页缓存已经接住的读。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lambda-hits-2" title="2 / 3　再拆抵达 L2 的请求"><img src="assets/diagrams/lambda-hits-2.svg" width="456" height="406" alt="三千三百中命中三千二百九十七，另三次回源" /></figure>
<p><strong>再拆抵达 L2 的请求</strong>假设其中 3,297 次由 L2 处理，3 次到 S3。整个窗口的三组服务次数加起来仍为一万。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lambda-hits-3" title="3 / 3　换分母"><img src="assets/diagrams/lambda-hits-3.svg" width="456" height="406" alt="用相同的命中数分别除以三千三百和一万" /></figure>
<p><strong>换分母</strong>L2 条件命中率约 99.909%，对所有请求的贡献却为 32.97%。不同窗口的中位数不能照这个例子硬乘。</p>
</div>
</div>
</form>

### 6.3 延迟表必须带测量位置

| 位置与样本 | 论文报告 | 正确读法 |
|---|---|---|
| worker 视角的 AZ 缓存命中，§4 | 中位数 550 μs，p99.9 3.7 ms | 远端缓存获取，不是完整冷启动 |
| worker 视角的 S3 获取，§4 | 中位数 36 ms，p99.9 175 ms | origin 拉取，不代表每个请求都付出此延迟 |
| 另一处缓存部署观察，§4.1 | 中位数 500 μs，p99.9 4 ms | 文中另一个观测描述，不把差异抹平为一个精确常数 |
| L2 server-side GET，§5.1、图 10 | 中位数小于 50 μs | 服务端处理，不包含整个客户端路径 |
| L2 server-side PUT，同上 | 中位数 125 μs，p99 小于 300 μs，p99.99 413 μs | 一周生产部署全缓存节点的观察；不能拿去与 GET 比较“启动速度” |
| local agent 视角的 read，§5.1、图 11 | 本地命中模式小于 100 μs；L2 模式约 2.75 ms | 包括该加载路径上的后续处理，如解密；不包含 guest page cache 命中 |

图 10 横轴单位为微秒；图 11 为毫秒。论文 §5.1 称每次 GET / PUT 为 512kB chunk，尽管 §2 使用 512 KiB；这里不悄悄把二者改写为未经说明的统一基准。

图 11 剪掉了罕见 origin 获取的模式，因此右端图形不能拿来证明“所有 read 都在约 5 ms 内完成”。guest 的缓存和预读还会改变应用实际感受到的 I/O 分布。

### 6.4 多峰会让单一百分位误导优化

假设快路径和慢路径各自的延迟完全没变，只是慢路径份额增加，整体均值就会上升；某个百分位也可能突然从快峰跳到慢峰。此时调优快路径未必有用，真正的问题可能是命中率改变。

论文因此讨论 eCDF、热图和逐日 eCDF 的取舍：eCDF 容易显示多峰，但不像时间序列那样直观显示何时发生变化；少数百分位易监控，却可能掩盖混合分布。作者没有宣称已经找到一种万能可视化。

### 6.5 幻灯片的三张冗余图不能超额解读

- p38 为微秒延迟 eCDF，图例 `erasure` / `replicated`。
- p39 放大高尾部，纵轴约为 0.95–1.00，并标注 p99 的横向差距。
- p40 横轴改为毫秒，范围约 100–250 ms；仍只有两条策略图例，没有完整说明负载、计时点、实验配置和样本范围。

这些图支持“冗余策略会改变尾部及聚合等待”的教学讨论，但不能只凭 p40 认定其为当前 Lambda 所有冷启动分布。它们也不是论文图 9 的等价副本：论文明确比较实际测量驱动的 4-of-5 与假想 4-of-4。

## 7. 实现经验：性能正确性也需要可观察证据

### 7.1 Rust 不自动保证最佳机器码

论文 §5 的 local agent、本机缓存与远端缓存使用 Rust，运行时为 tokio，HTTP 库包括 reqwest、hyper。作者选择 Rust 基于已有性能、稳定性经验，以及其他 AWS 团队使用形式化方法的经验；这不等于该系统所有代码都已经过形式化验证。

论文讨论实现时使用 Rust 1.46.0 遇到的自动向量化脆弱性。图文中的两个 Listing 必须连起来读：

- Listing 1 是编译后逐字节 XOR 循环的 x86 汇编，并带 `perf` 的运行时间占比，显示没有取得预期的向量化和循环展开。
- Listing 2 在 parity 函数中加 `#[inline(never)]`、长度相等断言、两个切片末尾索引访问，再循环执行 `target[i] ^= source[i]`。

作者报告这类写法能稳定产生适合目标平台的向量代码，而删除断言、改变赋值或允许内联等看似小改动会破坏当时的优化结果。32/64 字节批处理相对 8 字节处理约快五倍，相对逐字节处理约快十倍，是该计算热点的经验，不是整个 Lambda 的加速倍数。

这个 Listing 不是通用生产库：例如其中访问 `len-1`，不能不加约定地用于空切片；论文的固定大小块场景没有把它定义成任意输入 API。本讲不复制完整代码供直接使用，也没有编译验证其在今日 Rust 中的行为。

更重要的方法是把微基准纳入构建，观察或约束所需优化是否实际发生。语言级功能正确并不保证性能稳定，而性能回退在高规模环境下可能影响成本乃至可用性。

### 7.2 HTTP/2 与 FUSE 得到不同结论

团队最初选择 HTTP/2 为了方便，原打算以后换成更精简的二进制协议；测量表明其开销很低，于是缺乏替换动机。这是“用数据判断是否需要重写”的例子。

FUSE 则出现了具体瓶颈。一次新 chunk 读取在应用、guest kernel、Firecracker、宿主 FUSE 层和 local agent 间往返，涉及宿主调度器调度四个不同线程。除了上下文切换，负载下的调度抖动也很重要。

论文当时正在迁向 `userfaultfd` 与 `mmap`，以减少两层。但作者仍肯定 FUSE 带来的接口便利、隔离边界和开发速度，尤其适合团队先交付可接受的系统。工程经验不是“FUSE 一律不能用”，而是先辨认什么开销在实际规模下占主导。

## 8. 快照拓展与研究位置

### 8.1 两种被移出关键路径的工作

磁盘按需加载跳过未触及的数据；快照恢复则可以跳过重复初始化计算。幻灯片 p42 画出启动、下载、初始化、重复 invoke 的生命周期；p43 把初始化前置，随后从一份 snapshot 恢复多个执行环境。

图中的约 200 ms、20 ms–60 s、warm start 小于 10 ms 等是所引用生命周期图的标注，不是为所有函数给出的测量保证。p42–43 引用了 **Restoring Uniqueness in MicroVM Snapshots**；本次只阅读了幻灯片所呈现的图，没有把外链论文计入全文覆盖。

论文 §7.1 说相同 chunk 存取体系也用于 Lambda SnapStart 的内存快照，进一步提高了对延迟的要求。幻灯片 p44 提到用户态缺页处理，p45 延伸到不可信代码的租户隔离和 AI agent 会话隔离。这些是可应用方向；材料没有给出一个完整 agent 平台的隔离设计、测试或产品配置。

快照复制后的随机性与唯一性问题在课程笔记 §8 作为编者推论提出；不能仅凭被引用论文题名补写其完整解决方案。

### 8.2 论文为何选择这一组合

论文 §6 对比相关工作的主线，不是“所有方案都输给 Lambda”，而是不同系统把复杂性放在不同层：

| 路线 | 论文举例 | 与本系统的主要对照维度 |
|---|---|---|
| 文件系统／层级懒加载 | Slacker、Starlight、eStargz / CRFS | 贴合容器层表示，但 Lambda 更重视共享边界中的块级接口 |
| 块级加载 | DADI | 同样选块粒度，但论文指出其采用 P2P，而这里为专用缓存层 |
| 层级分发 | FaaSNet | 作者比较其层级方式与自身的展平、广泛去重 |
| 显式分类启动数据 | Cntr、Yolo | 更主动识别急需与不急需内容，代价是更深入理解镜像内容 |
| 分布式文件系统共享 | Wharf、CFS | 可改善分发，但需要不同程度的容器间协调 |

这些是 2023 论文作者的比较角度，不是本次独立复核所有项目的结论，也不描述它们 2026 年的能力。

论文最后把容器视为“大尺度静态链接”：客户想原子地携带完整依赖闭包，而不是特别需要所有容器层细节。这引出轻量依赖封装、缓存动态稳定性、MicroVM 与操作系统协作三个研究方向。理解这个定位有助于看出：系统复杂度并非为“下载文件”凭空增加，而是为了兼顾通用封装、低延迟、多租户与高规模故障。

## 课件对读 · 2026 L17 从容器到 SnapStart

下列是 [MIT 课表所链的 PDF](https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf)，不是论文第 1–57 页，也不是录像。图下页码可打开官网对应物理页，点图可放大看坐标和页脚。第 46 页是提问分隔，之后仍有 11 页书面附图。旁注将图上文字与论文对照、编者例算分开。

### 1–9 · 一个极短的处理函数，把哪些事交给了平台？

<section class="lecture-slide rag-ppt" id="p01" aria-labelledby="p01-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p01-original" title="2026 课件 · 第 1 页 · 只追两条启动路径"><img src="assets/slides/mit-update-lambda-p01.webp" width="1920" height="1484" alt="2026 课件 · 第 1 页：AWS Lambda 封面，副标题并列容器加载和 SnapStart" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=1" title="查看英文课件第 1 页（PDF，新标签页）">2026 课件 · 第 1 页</a></div></header>
<div>
<h4 id="p01-title">只追两条启动路径</h4>
<p>Marc Brooker 把 AWS Lambda 的范围限定在容器加载和 SnapStart。先记下两个不同问题：新环境要从哪里取得第一个磁盘块？恢复时能否省去反复运行的初始化？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p02" aria-labelledby="p02-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p02-original" title="2026 课件 · 第 2 页 · 有事件才执行，资源由服务管理"><img src="assets/slides/mit-update-lambda-p02.webp" width="1920" height="1484" alt="2026 课件 · 第 2 页：一句定义将事件驱动执行和资源管理并列" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=2" title="查看英文课件第 2 页（PDF，新标签页）">2026 课件 · 第 2 页</a></div></header>
<div>
<h4 id="p02-title">有事件才执行，资源由服务管理</h4>
<p>定义有两个动词：运行用户代码、自动管理计算资源。用户提供处理逻辑，平台得决定容量、放置和复用。接口里没出现主机名，主机的成本并没有消失。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p03" aria-labelledby="p03-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p03-original" title="2026 课件 · 第 3 页 · 读一遍最短的请求路径"><img src="assets/slides/mit-update-lambda-p03.webp" width="1920" height="1484" alt="2026 课件 · 第 3 页：Python 处理函数返回 statusCode 和带课程号的 body" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=3" title="查看英文课件第 3 页（PDF，新标签页）">2026 课件 · 第 3 页</a></div></header>
<div>
<h4 id="p03-title">读一遍最短的请求路径</h4>
<p>示例导入 json，入口接收 event 和 context，返回状态码 200 与序列化的 Hello 6.5840。即使不使用两个参数，解释器、库和执行环境也得先可用。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p04" aria-labelledby="p04-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p04-original" title="2026 课件 · 第 4 页 · 为什么要把资源管理集中起来？"><img src="assets/slides/mit-update-lambda-p04.webp" width="1920" height="1484" alt="2026 课件 · 第 4 页：规模容错、利用率、多租户、云端连接与数据位置四项动机" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=4" title="查看英文课件第 4 页（PDF，新标签页）">2026 课件 · 第 4 页</a></div></header>
<div>
<h4 id="p04-title">为什么要把资源管理集中起来？</h4>
<p>大规模且容错的系统不好建，硬件利用率也难提高。多租户可共享容量，事件代码还可串接云服务。末行「让代码靠近数据会更高效吗」是提问，得连同移动代码和创建环境的代价一起算。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p05" aria-labelledby="p05-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p05-original" title="2026 课件 · 第 5 页 · 请求进入前端，容量归谁管？"><img src="assets/slides/mit-update-lambda-p05.webp" width="1920" height="1484" alt="2026 课件 · 第 5 页：前端、容量管理者、函数元数据和底部多台 worker 的连线" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=5" title="查看英文课件第 5 页（PDF，新标签页）">2026 课件 · 第 5 页</a></div></header>
<div>
<h4 id="p05-title">请求进入前端，容量归谁管？</h4>
<p>顶端 Frontend 一侧联系 Worker Manager，一侧取函数元数据，粗线通往 Workers。按论文图 1 读，管理者帮助找到可用位置，实际调用可以由前端交给被选中的 worker，并非数据都经管理者转发。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p06" aria-labelledby="p06-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p06-original" title="2026 课件 · 第 6 页 · 放大一台 worker"><img src="assets/slides/mit-update-lambda-p06.webp" width="1920" height="1484" alt="2026 课件 · 第 6 页：管理与监控在左，MicroVM、内核及 Firecracker 在右" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=6" title="查看英文课件第 6 页（PDF，新标签页）">2026 课件 · 第 6 页</a></div></header>
<div>
<h4 id="p06-title">放大一台 worker</h4>
<p>左侧有管理和监控，右侧虚线叠出多个 slot。一个 MicroVM 中，客户代码、Lambda 适配层和 Linux 内核一起运行；内核通过 virtio 与 Firecracker 交互。下一步要找的是可在不改应用时介入的边界。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p07" aria-labelledby="p07-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p07-original" title="2026 课件 · 第 7 页 · 同一段代码，再看一次"><img src="assets/slides/mit-update-lambda-p07.webp" width="1920" height="1484" alt="2026 课件 · 第 7 页：原样重现返回 Hello 6.5840 的处理函数" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=7" title="查看英文课件第 7 页（PDF，新标签页）">2026 课件 · 第 7 页</a></div></header>
<div>
<h4 id="p07-title">同一段代码，再看一次</h4>
<p>与第 3 页的处理函数相同。现在反过来问：哪一行负责选机器、准备 Linux、安排隔离、加载依赖？一行也没有。它们都被移到了这个接口之下。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p08" aria-labelledby="p08-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p08-original" title="2026 课件 · 第 8 页 · 调用者希望简单、容易、快速"><img src="assets/slides/mit-update-lambda-p08.webp" width="1920" height="1484" alt="2026 课件 · 第 8 页：深色背景中央排列 simple、easy、fast" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=8" title="查看英文课件第 8 页（PDF，新标签页）">2026 课件 · 第 8 页</a></div></header>
<div>
<h4 id="p08-title">调用者希望简单、容易、快速</h4>
<p>这三个词描述不同诉求：入口简短、部署不费事、事件抵达后少等待。前两项可以从处理函数想象出来，最后一项还需要定义计时范围和分布。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p09" aria-labelledby="p09-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p09-original" title="2026 课件 · 第 9 页 · 系统内部却复杂、繁琐、难做"><img src="assets/slides/mit-update-lambda-p09.webp" width="1920" height="1484" alt="2026 课件 · 第 9 页：中央三行改为 complex、complicated、difficult" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=9" title="查看英文课件第 9 页（PDF，新标签页）">2026 课件 · 第 9 页</a></div></header>
<div>
<h4 id="p09-title">系统内部却复杂、繁琐、难做</h4>
<p>与上页的三个词对照。把主机、依赖和初始化细节藏起来，平台必须负责它们，尤其要在很多环境同时创建时做到。下面的包大小变化把矛盾具体化。</p>
</div>
</div>
</div>
</section>

### 10–19 · 用户带来完整容器，平台只搬当前所需的块

<section class="lecture-slide rag-ppt" id="p10" aria-labelledby="p10-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p10-original" title="2026 课件 · 第 10 页 · 打包方式变化，先看三行表"><img src="assets/slides/mit-update-lambda-p10.webp" width="1920" height="1484" alt="2026 课件 · 第 10 页：Before 和 After 两栏对比大小、包格式及工具" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=10" title="查看英文课件第 10 页（PDF，新标签页）">2026 课件 · 第 10 页</a></div></header>
<div>
<h4 id="p10-title">打包方式变化，先看三行表</h4>
<p>课件的前后对比是 250 MB 到 10 GB、代码或 zip 到容器镜像、专用工具到标准工具。它描述设计背景，不是今天各部署路径的配额表；这里原图用十进制单位写法。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p11" aria-labelledby="p11-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p11-original" title="2026 课件 · 第 11 页 · 再加一条约束：冷启动不能更慢"><img src="assets/slides/mit-update-lambda-p11.webp" width="1920" height="1484" alt="2026 课件 · 第 11 页：表格下新增 without slower cold starts 的黄色文字" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=11" title="查看英文课件第 11 页（PDF，新标签页）">2026 课件 · 第 11 页</a></div></header>
<div>
<h4 id="p11-title">再加一条约束：冷启动不能更慢</h4>
<p>同一张表下多了黄色要求。若只是把下载上限改大，完整下载和解包会把代价转给第一次调用。设计目标是允许带上更多东西，却不必每次先搬完它们。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p12" aria-labelledby="p12-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p12-original" title="2026 课件 · 第 12 页 · 150 Pb/s 这笔账要重算"><img src="assets/slides/mit-update-lambda-p12.webp" width="1920" height="1484" alt="2026 课件 · 第 12 页：整页仅给出 150 Pb/s，未显示输入条件" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=12" title="查看英文课件第 12 页（PDF，新标签页）">2026 课件 · 第 12 页</a></div></header>
<div>
<h4 id="p12-title">150 Pb/s 这笔账要重算</h4>
<p>原图只有一个数。按论文引言的每秒 15,000 个环境和每个 10 GiB，乘 2 的 30 次方再乘 8，约 1.29 Pb/s；若按表中 10 GB 则约 1.20 Pb/s。两者都得不出 150。保留疑点，不猜额外系数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p13" aria-labelledby="p13-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p13-original" title="2026 课件 · 第 13 页 · 启动时只读 6.4%？先认清样本"><img src="assets/slides/mit-update-lambda-p13.webp" width="1920" height="1484" alt="2026 课件 · 第 13 页：上方写启动只需 6.4%，页底标明 Slacker 来源" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=13" title="查看英文课件第 13 页（PDF，新标签页）">2026 课件 · 第 13 页</a></div></header>
<div>
<h4 id="p13-title">启动时只读 6.4%？先认清样本</h4>
<p>数字引自 Harter 等在 FAST 2016 的 Slacker 研究，指其观察到的启动所需比例。它提示「先用后取」有机会，不是 Lambda 生产函数的固定读量，更不是冷启动加速比。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p14" aria-labelledby="p14-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p14-original" title="2026 课件 · 第 14 页 · 独有块少，不等于缓存必命中"><img src="assets/slides/mit-update-lambda-p14.webp" width="1920" height="1484" alt="2026 课件 · 第 14 页：两条独有块占比累计曲线，以镜像大小分组" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=14" title="查看英文课件第 14 页（PDF，新标签页）">2026 课件 · 第 14 页</a></div></header>
<div>
<h4 id="p14-title">独有块少，不等于缓存必命中</h4>
<p>横轴是独有 chunk 的百分比，纵向累计到给定比例的容器份额；蓝色为按大小分组的最高四分位，红色为其余。沿横轴某点向上读的是有多少容器的比例不超过它，不是访问概率。样本筛选见论文图 5。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p15" aria-labelledby="p15-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p15-original" title="2026 课件 · 第 15 页 · 组合两种不同的节省"><img src="assets/slides/mit-update-lambda-p15.webp" width="1920" height="1484" alt="2026 课件 · 第 15 页：单句目标并列按需加载与共同数据去重" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=15" title="查看英文课件第 15 页（PDF，新标签页）">2026 课件 · 第 15 页</a></div></header>
<div>
<h4 id="p15-title">组合两种不同的节省</h4>
<p>目标是对应用透明地按需加载，并去掉共同数据的重复。前者利用「这次没读」，后者利用「别人也有」。一个从未被读的公共块与一个反复被读的私有块，对两者的贡献完全不同。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p16" aria-labelledby="p16-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p16-original" title="2026 课件 · 第 16 页 · 选一个不必改应用的接口"><img src="assets/slides/mit-update-lambda-p16.webp" width="1920" height="1484" alt="2026 课件 · 第 16 页：MicroVM 与 Firecracker 之间只有一条 virtio block 连线" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=16" title="查看英文课件第 16 页（PDF，新标签页）">2026 课件 · 第 16 页</a></div></header>
<div>
<h4 id="p16-title">选一个不必改应用的接口</h4>
<p>从上到下是客户函数、MicroVM、virtio 块接口和 Firecracker。应用仍发出普通文件访问，下面看到的是对某个磁盘位置的读写。这里还没解释磁盘数据实际是否在本机。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p17" aria-labelledby="p17-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p17-original" title="2026 课件 · 第 17 页 · 在设备背后做按需加载"><img src="assets/slides/mit-update-lambda-p17.webp" width="1920" height="1484" alt="2026 课件 · 第 17 页：黄箭头指向虚拟块接口与 Firecracker 交界处" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=17" title="查看英文课件第 17 页（PDF，新标签页）">2026 课件 · 第 17 页</a></div></header>
<div>
<h4 id="p17-title">在设备背后做按需加载</h4>
<p>新增黄箭头指向 Firecracker 这一端。把虚拟盘表现得像已就绪的本地盘，缺块时再补齐。这里能隐藏数据位置，不能改变读出来的字节或让网络延迟自动消失。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p18" aria-labelledby="p18-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p18-original" title="2026 课件 · 第 18 页 · 容器镜像本身不是一块磁盘"><img src="assets/slides/mit-update-lambda-p18.webp" width="1920" height="1484" alt="2026 课件 · 第 18 页：转折页指出容器镜像并非文件系统" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=18" title="查看英文课件第 18 页（PDF，新标签页）">2026 课件 · 第 18 页</a></div></header>
<div>
<h4 id="p18-title">容器镜像本身不是一块磁盘</h4>
<p>镜像通常是按序叠加的归档层。设备问的是「这个偏移处的字节是什么」，不是「从哪一层解压哪个文件」。若每个环境现场解释所有层，关键路径又被拉长。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p19" aria-labelledby="p19-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p19-original" title="2026 课件 · 第 19 页 · 把层在发布时展平成 ext4"><img src="assets/slides/mit-update-lambda-p19.webp" width="1920" height="1484" alt="2026 课件 · 第 19 页：叠饼经确定性展平到 ext4 镜像，再向下切块" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=19" title="查看英文课件第 19 页（PDF，新标签页）">2026 课件 · 第 19 页</a></div></header>
<div>
<h4 id="p19-title">把层在发布时展平成 ext4</h4>
<p>左侧叠饼表示镜像层。按确定顺序展平，再切成可独立获取的块。即使文件内容相同，若写入顺序和元数据让字节错位，也会损失块级复用。图写 512kB，以下块数运算按论文 §2 的 512 KiB。</p>
</div>
</div>
</div>
</section>

### 20–31 · 读分层缓存的图，先问分母

<section class="lecture-slide rag-ppt" id="p20" aria-labelledby="p20-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p20-original" title="2026 课件 · 第 20 页 · 如果本地存储只要不到 100 微秒呢？"><img src="assets/slides/mit-update-lambda-p20.webp" width="1920" height="1484" alt="2026 课件 · 第 20 页：转折句把真实存储的低延迟与按需加载目标相连" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=20" title="查看英文课件第 20 页（PDF，新标签页）">2026 课件 · 第 20 页</a></div></header>
<div>
<h4 id="p20-title">如果本地存储只要不到 100 微秒呢？</h4>
<p>课件用小于 100 μs 作快存储的量级参照。远端按需加载节省总传输，却可能让首次缺块停在某条同步读上；要算启动得等几轮，不能只算少搬多少字节。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p21" aria-labelledby="p21-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p21-original" title="2026 课件 · 第 21 页 · 先画一个不计成本的理想系统"><img src="assets/slides/mit-update-lambda-p21.webp" width="1920" height="1484" alt="2026 课件 · 第 21 页：worker 直连全量快速存储，连线写小于一毫秒" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=21" title="查看英文课件第 21 页（PDF，新标签页）">2026 课件 · 第 21 页</a></div></header>
<div>
<h4 id="p21-title">先画一个不计成本的理想系统</h4>
<p>左边只有 worker，右边把全部数据都放在极快的存储里，中间标着小于 1 ms。设想所有块都能这样取，接着问：那些几乎不读的块也值得占用这种存储吗？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p22" aria-labelledby="p22-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p22-original" title="2026 课件 · 第 22 页 · 把一个具体产品放进理想框"><img src="assets/slides/mit-update-lambda-p22.webp" width="1920" height="1484" alt="2026 课件 · 第 22 页：worker 旁出现 S3 Express One Zone 产品卡" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=22" title="查看英文课件第 22 页（PDF，新标签页）">2026 课件 · 第 22 页</a></div></header>
<div>
<h4 id="p22-title">把一个具体产品放进理想框</h4>
<p>右侧替换成 S3 Express One Zone 的产品图，强调低延迟和高请求率。它让上一页的设想有了参照物，不能据此认定 2023 论文中的 AZ 缓存已经被该产品替换。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p23" aria-labelledby="p23-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p23-original" title="2026 课件 · 第 23 页 · 热门块与长尾：这是示意数据"><img src="assets/slides/mit-update-lambda-p23.webp" width="1920" height="1484" alt="2026 课件 · 第 23 页：黄色热度曲线从左侧陡降后变平，横轴到一千附近" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=23" title="查看英文课件第 23 页（PDF，新标签页）">2026 课件 · 第 23 页</a></div></header>
<div>
<h4 id="p23-title">热门块与长尾：这是示意数据</h4>
<p>横轴是块的数量，纵轴是热度，往右越冷；曲线下降而非累计上升。页脚注明假数据。能读出少数热块与一串较冷块，不能据此给生产缓存定一个精确容量。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p24" aria-labelledby="p24-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p24-original" title="2026 课件 · 第 24 页 · 把热度图横向拉开，画两条分界"><img src="assets/slides/mit-update-lambda-p24.webp" width="1920" height="1484" alt="2026 课件 · 第 24 页：两条红色竖线将假数据分为本机 L1、区内 L2 和 S3" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=24" title="查看英文课件第 24 页（PDF，新标签页）">2026 课件 · 第 24 页</a></div></header>
<div>
<h4 id="p24-title">把热度图横向拉开，画两条分界</h4>
<p>横轴范围扩大到约十万，左边最热一小段放在 worker 本机，接下来由可用区共享，长尾留给 S3。红线示意不同成本层的覆盖，不是某个实测命中率的百分位线。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p25" aria-labelledby="p25-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p25-original" title="2026 课件 · 第 25 页 · 权威副本与普通缓存分开"><img src="assets/slides/mit-update-lambda-p25.webp" width="1920" height="1484" alt="2026 课件 · 第 25 页：本机缓存出线分别接到 AZ 共享缓存与 S3 权威源" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=25" title="查看英文课件第 25 页（PDF，新标签页）">2026 课件 · 第 25 页</a></div></header>
<div>
<h4 id="p25-title">权威副本与普通缓存分开</h4>
<p>从左向右认出本机 L1、同一可用区共享的 L2 和权威源 L3。按论文实现，两层都失手后由 worker 访问 S3 并回填。图里的分支不要求每个字节都经 L2 代理。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p26" aria-labelledby="p26-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p26-original" title="2026 课件 · 第 26 页 · 箱线图算的是各层服务份额"><img src="assets/slides/mit-update-lambda-p26.webp" width="1920" height="1484" alt="2026 课件 · 第 26 页：L1、L2、L3 三组箱线，中位线高度显著不同" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=26" title="查看英文课件第 26 页（PDF，新标签页）">2026 课件 · 第 26 页</a></div></header>
<div>
<h4 id="p26-title">箱线图算的是各层服务份额</h4>
<p>纵轴是块请求份额。L1 的箱体在约三分之二，L2 在约三分之一，L3 靠近零。它回答「全部请求有多少由这层服务」，还没回答「抵达这层的请求能命中多少」。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p27" aria-labelledby="p27-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p27-original" title="2026 课件 · 第 27 页 · 接近 100% 的命中率并不矛盾"><img src="assets/slides/mit-update-lambda-p27.webp" width="1920" height="1484" alt="2026 课件 · 第 27 页：高命中率区间的一条黄色累计曲线" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=27" title="查看英文课件第 27 页（PDF，新标签页）">2026 课件 · 第 27 页</a></div></header>
<div>
<h4 id="p27-title">接近 100% 的命中率并不矛盾</h4>
<p>横轴放大到 99% 附近，纵向累计不同观测值。对照论文图 8，一个区内把每分钟的 L2 命中率排成分布。分母只包括抵达 L2 的请求，不含那些已由 L1 拦下的请求。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p28" aria-labelledby="p28-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p28-original" title="2026 课件 · 第 28 页 · 两个陡坡，对应两类常见等待"><img src="assets/slides/mit-update-lambda-p28.webp" width="1920" height="1484" alt="2026 课件 · 第 28 页：累计曲线先跃至约七成，在两至四毫秒间再次上升" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=28" title="查看英文课件第 28 页（PDF，新标签页）">2026 课件 · 第 28 页</a></div></header>
<div>
<h4 id="p28-title">两个陡坡，对应两类常见等待</h4>
<p>横轴换成毫秒，纵轴是累计请求百分比。很多读在靠近零处完成，第二次明显上升出现在几毫秒附近。按论文图 11 理解为本机和区内路径；罕见回源尾部没有在这张窄图中展开。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p29" aria-labelledby="p29-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p29-original" title="2026 课件 · 第 29 页 · 缓存到底做多大？"><img src="assets/slides/mit-update-lambda-p29.webp" width="1920" height="1484" alt="2026 课件 · 第 29 页：How Big 单问句引出定容" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=29" title="查看英文课件第 29 页（PDF，新标签页）">2026 课件 · 第 29 页</a></div></header>
<div>
<h4 id="p29-title">缓存到底做多大？</h4>
<p>换个问法：再多留一个块，下次能省几次远程读取？若这个块只读一次，留它几乎没有收益；若它恰好在每次启动的必经路径上，就不能只算存储费。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p30" aria-labelledby="p30-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p30-original" title="2026 课件 · 第 30 页 · 算清保留与重取的平衡点"><img src="assets/slides/mit-update-lambda-p30.webp" width="1920" height="1484" alt="2026 课件 · 第 30 页：Gray 与 Putzolu 照片下方是成本等式" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=30" title="查看英文课件第 30 页（PDF，新标签页）">2026 课件 · 第 30 页</a></div></header>
<div>
<h4 id="p30-title">算清保留与重取的平衡点</h4>
<p>照片下写着缓存成本等于重新加载成本。固定观察窗口后，比较保留一个块的成本和未来所有重取的总成本。照片说明中的 1977 不是 Five Minute Rule 的发表年，论文参考文献列 1987。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p31" aria-labelledby="p31-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p31-original" title="2026 课件 · 第 31 页 · 成本和延迟各给一个容量要求"><img src="assets/slides/mit-update-lambda-p31.webp" width="1920" height="1484" alt="2026 课件 · 第 31 页：Max 表达式并列成本所需容量和延迟所需容量" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=31" title="查看英文课件第 31 页（PDF，新标签页）">2026 课件 · 第 31 页</a></div></header>
<div>
<h4 id="p31-title">成本和延迟各给一个容量要求</h4>
<p>两项都要满足，选较大的容量。自拟例：成本估计需 4 台，延迟目标需 7 台，就按 7 台考虑，不是取平均或把两套机器相加。实际估计还需要访问分布。</p>
</div>
</div>
</div>
</section>

### 32–40 · 同时发起多份读取，哪一份决定尾延迟？

<section class="lecture-slide rag-ppt" id="p32" aria-labelledby="p32-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p32-original" title="2026 课件 · 第 32 页 · 如果缓存节点出故障呢？"><img src="assets/slides/mit-update-lambda-p32.webp" width="1920" height="1484" alt="2026 课件 · 第 32 页：单句从容量问题转到故障问题" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=32" title="查看英文课件第 32 页（PDF，新标签页）">2026 课件 · 第 32 页</a></div></header>
<div>
<h4 id="p32-title">如果缓存节点出故障呢？</h4>
<p>持久源还在，不代表性能不变。把一个热门节点拿走，问三件事：谁接它的流量，多少读会回源，启动延长后还有没有空间接新工作？</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p33" aria-labelledby="p33-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p33-original" title="2026 课件 · 第 33 页 · 借 Dynamo 的环给块找位置"><img src="assets/slides/mit-update-lambda-p33.webp" width="1920" height="1484" alt="2026 课件 · 第 33 页：环上七个字母节点与指向 A、B 之间的键 K" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=33" title="查看英文课件第 33 页（PDF，新标签页）">2026 课件 · 第 33 页</a></div></header>
<div>
<h4 id="p33-title">借 Dynamo 的环给块找位置</h4>
<p>顺着环看 A 到 G，键 K 落在 A、B 之间。这里借的是分布和放置的示意，不是说 Lambda 还引入了 Dynamo 的冲突解决、版本合并或读写仲裁。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p34" aria-labelledby="p34-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p34-original" title="2026 课件 · 第 34 页 · 两处失效，把问题落到具体位置"><img src="assets/slides/mit-update-lambda-p34.webp" width="1920" height="1484" alt="2026 课件 · 第 34 页：同一环的右下与左上节点被两道闪电遮住" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=34" title="查看英文课件第 34 页（PDF，新标签页）">2026 课件 · 第 34 页</a></div></header>
<div>
<h4 id="p34-title">两处失效，把问题落到具体位置</h4>
<p>图里 D、G 被闪电覆盖。若某个块只在失效位置有一份缓存，下一次获取必须另寻路径。两处失效并不意味着环上所有键都不可取，先看该键实际放在哪些节点。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p35" aria-labelledby="p35-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p35-original" title="2026 课件 · 第 35 页 · 沿环为同一区间保留多份"><img src="assets/slides/mit-update-lambda-p35.webp" width="1920" height="1484" alt="2026 课件 · 第 35 页：K 位于 A 和 B 之间，括弧标出存放 K 的 B、C、D" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=35" title="查看英文课件第 35 页（PDF，新标签页）">2026 课件 · 第 35 页</a></div></header>
<div>
<h4 id="p35-title">沿环为同一区间保留多份</h4>
<p>右侧注释说 B、C、D 都存区间 (A,B] 的键，包括 K。同一个键于是有几个候选位置。这张借来的三节点示例用于解释复制，并非下一页成本比较的副本数。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p36" aria-labelledby="p36-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p36-original" title="2026 课件 · 第 36 页 · 完整复制的容量账"><img src="assets/slides/mit-update-lambda-p36.webp" width="1920" height="1484" alt="2026 课件 · 第 36 页：一份不够可靠与两份成本加倍的对照" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=36" title="查看英文课件第 36 页（PDF，新标签页）">2026 课件 · 第 36 页</a></div></header>
<div>
<h4 id="p36-title">完整复制的容量账</h4>
<p>一份容易受单节点影响；两份要用两倍空间。若预算只能容纳 100 个等大块，全部两副本后就只能保留 50 个不同块。这里的脆弱性指缓存驻留，不表示权威源丢失。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p37" aria-labelledby="p37-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p37-original" title="2026 课件 · 第 37 页 · 课件是六取四，论文是五取四"><img src="assets/slides/mit-update-lambda-p37.webp" width="1920" height="1484" alt="2026 课件 · 第 37 页：环图旁标 Erasure Code 与 Any 4 of 6" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=37" title="查看英文课件第 37 页（PDF，新标签页）">2026 课件 · 第 37 页</a></div></header>
<div>
<h4 id="p37-title">课件是六取四，论文是五取四</h4>
<p>页上写任意 6 份中的 4 份。等长分片、忽略元数据时，6÷4 是 1.5 倍空间，可少等两份；论文 §4.1 的 5÷4 是 1.25 倍，可少等一份。箭头只是示意，不能靠数图中的节点替代阈值。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p38" aria-labelledby="p38-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p38-original" title="2026 课件 · 第 38 页 · 在同一个完成比例上比较横坐标"><img src="assets/slides/mit-update-lambda-p38.webp" width="1920" height="1484" alt="2026 课件 · 第 38 页：微秒延迟累计分布，红色纠删码曲线在蓝色复制曲线左侧" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=38" title="查看英文课件第 38 页（PDF，新标签页）">2026 课件 · 第 38 页</a></div></header>
<div>
<h4 id="p38-title">在同一个完成比例上比较横坐标</h4>
<p>红线 erasure 上升更快，蓝线 replicated 拉出较长的尾巴。横轴是微秒。在同一累计比例画水平线，较靠左的交点意味着达到该比例所需的等待较短。不要替换成论文图 9 的四取四基线。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p39" aria-labelledby="p39-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p39-original" title="2026 课件 · 第 39 页 · 尾部放大：读 p99 的水平差距"><img src="assets/slides/mit-update-lambda-p39.webp" width="1920" height="1484" alt="2026 课件 · 第 39 页：放大累计分布上端，用括线标注 p99" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=39" title="查看英文课件第 39 页（PDF，新标签页）">2026 课件 · 第 39 页</a></div></header>
<div>
<h4 id="p39-title">尾部放大：读 p99 的水平差距</h4>
<p>纵轴只显示约 0.95 到 1.00。沿 0.99 高度找两条线，再往下读各自的时间，黄色括线强调横向差。图中视觉差距很大，不能把放大后的纵向距离误当作全部请求比例。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p40" aria-labelledby="p40-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p40-original" title="2026 课件 · 第 40 页 · 单位变成毫秒，测量范围却未交代"><img src="assets/slides/mit-update-lambda-p40.webp" width="1920" height="1484" alt="2026 课件 · 第 40 页：同一对图例改用毫秒横轴，红蓝两条陡升曲线分开" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=40" title="查看英文课件第 40 页（PDF，新标签页）">2026 课件 · 第 40 页</a></div></header>
<div>
<h4 id="p40-title">单位变成毫秒，测量范围却未交代</h4>
<p>横轴约 100 到 250 ms，红线仍在左侧。它可说明这个比较中完成时间分布不同，但没有足够的计时起止、负载和样本说明；不能宣布这是所有 Lambda 冷启动的生产分布。</p>
</div>
</div>
</div>
</section>

### 41–46 · 从补磁盘块到恢复内存状态

<section class="lecture-slide rag-ppt" id="p41" aria-labelledby="p41-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p41-original" title="2026 课件 · 第 41 页 · 如果分块的对象是内存呢？"><img src="assets/slides/mit-update-lambda-p41.webp" width="1920" height="1484" alt="2026 课件 · 第 41 页：两行提问把 chunk 的对象从磁盘扩展到内存" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=41" title="查看英文课件第 41 页（PDF，新标签页）">2026 课件 · 第 41 页</a></div></header>
<div>
<h4 id="p41-title">如果分块的对象是内存呢？</h4>
<p>文件可按需补，初始化完成后的内存也可以问同一个问题：恢复后，哪些页马上会被触碰？这里从节约搬运转到复用初始化计算，二者可以叠加。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p42" aria-labelledby="p42-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p42-original" title="2026 课件 · 第 42 页 · 先把一次生命周期拆开"><img src="assets/slides/mit-update-lambda-p42.webp" width="1920" height="1484" alt="2026 课件 · 第 42 页：竖排的启动、下载、初始化、调用和销毁，右侧附分段时长" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=42" title="查看英文课件第 42 页（PDF，新标签页）">2026 课件 · 第 42 页</a></div></header>
<div>
<h4 id="p42-title">先把一次生命周期拆开</h4>
<p>图中顺序为启动 MicroVM、下载、初始化、多次调用、结束。图上约 200 ms、20 ms 至 60 s、热启动小于 10 ms 分属不同阶段，不能把某一个数当作每次用户请求的保证。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p43" aria-labelledby="p43-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p43-original" title="2026 课件 · 第 43 页 · 把初始化放到分叉以前"><img src="assets/slides/mit-update-lambda-p43.webp" width="1920" height="1484" alt="2026 课件 · 第 43 页：一个 Snapshot 节点向下分成三组 Restore 和 Invoke" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=43" title="查看英文课件第 43 页（PDF，新标签页）">2026 课件 · 第 43 页</a></div></header>
<div>
<h4 id="p43-title">把初始化放到分叉以前</h4>
<p>上半段先启动、加载并初始化，再保存快照；下方三条分支各自恢复并调用。Hidden 表示从随后那次启动的等待中移开，不是初始化从此不耗资源，也不等于三次调用共用一个可写环境。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p44" aria-labelledby="p44-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p44-original" title="2026 课件 · 第 44 页 · 缺页处理可以交给用户态"><img src="assets/slides/mit-update-lambda-p44.webp" width="1920" height="1484" alt="2026 课件 · 第 44 页：黄色 userfaultfd 与用户空间处理缺页的定义" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=44" title="查看英文课件第 44 页（PDF，新标签页）">2026 课件 · 第 44 页</a></div></header>
<div>
<h4 id="p44-title">缺页处理可以交给用户态</h4>
<p>userfaultfd 提供一个接收缺页事件的文件描述符。恢复后的代码第一次访问尚未装入的页时，可由用户态装入相应内容，再继续执行。接口提供处理位置，未承诺远程页一定快。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p45" aria-labelledby="p45-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p45-original" title="2026 课件 · 第 45 页 · 不只为了冷启动"><img src="assets/slides/mit-update-lambda-p45.webp" width="1920" height="1484" alt="2026 课件 · 第 45 页：租户隔离和会话隔离两种拓展示例" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=45" title="查看英文课件第 45 页（PDF，新标签页）">2026 课件 · 第 45 页</a></div></header>
<div>
<h4 id="p45-title">不只为了冷启动</h4>
<p>页上另举多租户不可信代码的隔离，以及 AI agent 的会话隔离。可复用一个干净起点，再分别保留各自写入。需要隔离的具体状态由应用决定；此页没有给出一套完整平台协议。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p46" aria-labelledby="p46-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p46-original" title="2026 课件 · 第 46 页 · 提问分隔页"><img src="assets/slides/mit-update-lambda-p46.webp" width="1920" height="1484" alt="2026 课件 · 第 46 页：三个齿轮形图案下只有 Questions 字样" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=46" title="查看英文课件第 46 页（PDF，新标签页）">2026 课件 · 第 46 页</a></div></header>
<div>
<h4 id="p46-title">提问分隔页</h4>
<p>这里只写 Questions，没有现场问答文本。可以自问：一个依赖库若启动时必定扫完整份数据，按需磁盘加载和初始化快照分别还能省下什么？这是读图练习，不是课堂提问记录。</p>
</div>
</div>
</div>
</section>

### 47–57 · 附页：存一份数据，授权给几个使用者？

<section class="lecture-slide rag-ppt" id="p47" aria-labelledby="p47-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p47-original" title="2026 课件 · 第 47 页 · 纠删编码值得增加复杂性吗？"><img src="assets/slides/mit-update-lambda-p47.webp" width="1920" height="1484" alt="2026 课件 · 第 47 页：附页标题对比 Erasure Coding 与 Complexity" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=47" title="查看英文课件第 47 页（PDF，新标签页）">2026 课件 · 第 47 页</a></div></header>
<div>
<h4 id="p47-title">纠删编码值得增加复杂性吗？</h4>
<p>附页先给出一个权衡，没有附答案。可把论文 §4.1 的好处与 §5 的实现成本并看：少等慢分片要换来分片调度、重构和额外的计算工作。不能推断附页当场都讲过。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p48" aria-labelledby="p48-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p48-original" title="2026 课件 · 第 48 页 · 重看独有块分布"><img src="assets/slides/mit-update-lambda-p48.webp" width="1920" height="1484" alt="2026 课件 · 第 48 页：重新出现最高大小四分位与其余镜像的独有比例累计曲线" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=48" title="查看英文课件第 48 页（PDF，新标签页）">2026 课件 · 第 48 页</a></div></header>
<div>
<h4 id="p48-title">重看独有块分布</h4>
<p>这是第 14 页的分组曲线，仍是上传对象的独有块比例，不是访问热度。若许多镜像都能指向同一块，下一步就必须把「共享表示」和「谁能取到」分开。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p49" aria-labelledby="p49-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p49-original" title="2026 课件 · 第 49 页 · 先列允许的动作"><img src="assets/slides/mit-update-lambda-p49.webp" width="1920" height="1484" alt="2026 课件 · 第 49 页：三组角色依次列出展平器、worker 与其他主体的权限" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=49" title="查看英文课件第 49 页（PDF，新标签页）">2026 课件 · 第 49 页</a></div></header>
<div>
<h4 id="p49-title">先列允许的动作</h4>
<p>确定性展平器能提交块，不应获得读取后端任意已有块的能力；worker 只取当前所运行函数需要的块；其余主体没有这些一般能力。这里限定的是访问范围，展平器当然仍能处理自己的输入。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p50" aria-labelledby="p50-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p50-original" title="2026 课件 · 第 50 页 · 先试用块内容作身份"><img src="assets/slides/mit-update-lambda-p50.webp" width="1920" height="1484" alt="2026 课件 · 第 50 页：Chunk data 方框处于 SHA2 括号内" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=50" title="查看英文课件第 50 页（PDF，新标签页）">2026 课件 · 第 50 页</a></div></header>
<div>
<h4 id="p50-title">先试用块内容作身份</h4>
<p>图把原始块放进摘要函数，结果当名称。相同表示能独立算出同名，便于不同发布者汇合。仅知道名称不应成为读取内容的授权，下一页再问存储表示是什么。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p51" aria-labelledby="p51-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p51-original" title="2026 课件 · 第 51 页 · 改在实际存储的表示上命名"><img src="assets/slides/mit-update-lambda-p51.webp" width="1920" height="1484" alt="2026 课件 · 第 51 页：图将数据、密钥和 IV 放在内部操作，外面再取摘要" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=51" title="查看英文课件第 51 页（PDF，新标签页）">2026 课件 · 第 51 页</a></div></header>
<div>
<h4 id="p51-title">改在实际存储的表示上命名</h4>
<p>现在先有密文，再给它取内容名称。若两次产生的存储字节不同，名称也不会自然合并。要想复用，生成相同表示的范围必须有明确边界。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p52" aria-labelledby="p52-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p52-original" title="2026 课件 · 第 52 页 · 读作去重域的表示选择，不是实现配方"><img src="assets/slides/mit-update-lambda-p52.webp" width="1920" height="1484" alt="2026 课件 · 第 52 页：块密文示意式标注 GCM、内容相关的密钥及 IV" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=52" title="查看英文课件第 52 页（PDF，新标签页）">2026 课件 · 第 52 页</a></div></header>
<div>
<h4 id="p52-title">读作去重域的表示选择，不是实现配方</h4>
<p>示意图强调由内容决定块表示，使域内重复块有机会合并。此页标 AES-GCM，论文 §3.1 的数据块写 AES-CTR，另有清单密钥表的 AES-GCM。保留两种来源，不推断部署迁移，不把图中参数当通用建议。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p53" aria-labelledby="p53-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p53-original" title="2026 课件 · 第 53 页 · 名称落在密文上"><img src="assets/slides/mit-update-lambda-p53.webp" width="1920" height="1484" alt="2026 课件 · 第 53 页：SHA2 的输入从原始数据改成单个密文框" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=53" title="查看英文课件第 53 页（PDF，新标签页）">2026 课件 · 第 53 页</a></div></header>
<div>
<h4 id="p53-title">名称落在密文上</h4>
<p>内层过程收进 chunk ciphertext 这个方框。存储和缓存只需按稳定名称查对象；哪些名称构成一个镜像、各自在哪个偏移，仍须由清单给出。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p54" aria-labelledby="p54-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p54-original" title="2026 课件 · 第 54 页 · 为什么还单独规定对象身份？"><img src="assets/slides/mit-update-lambda-p54.webp" width="1920" height="1484" alt="2026 课件 · 第 54 页：密文命名式下方增加一行关于 GCM 标签的问题" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=54" title="查看英文课件第 54 页（PDF，新标签页）">2026 课件 · 第 54 页</a></div></header>
<div>
<h4 id="p54-title">为什么还单独规定对象身份？</h4>
<p>底部问能否直接用 GCM 标签。按论文的分工读：跨写入者的稳定块身份、一次认证检查、读取授权是不同的职责，不能仅凭其中一种就假定另两种成立。课件没有随页给出现场答案。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p55" aria-labelledby="p55-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p55-original" title="2026 课件 · 第 55 页 · 清单连接逻辑块和物理对象"><img src="assets/slides/mit-update-lambda-p55.webp" width="1920" height="1484" alt="2026 课件 · 第 55 页：客户 KMS 外框包住从第一个到第 N 个块的名称、密钥清单" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=55" title="查看英文课件第 55 页（PDF，新标签页）">2026 课件 · 第 55 页</a></div></header>
<div>
<h4 id="p55-title">清单连接逻辑块和物理对象</h4>
<p>纸张中按块列出名称和相应密钥，外框是客户的 KMS 密钥。对照论文更细的说法：密钥表受保护，整份清单须认证，但回收器仍能识别引用，不需取得每个块的明文。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p56" aria-labelledby="p56-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p56-original" title="2026 课件 · 第 56 页 · 把清单放回第 5 页的调度图"><img src="assets/slides/mit-update-lambda-p56.webp" width="1920" height="1484" alt="2026 课件 · 第 56 页：左侧清单用黄线连接右侧容量管理者及 worker" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=56" title="查看英文课件第 56 页（PDF，新标签页）">2026 课件 · 第 56 页</a></div></header>
<div>
<h4 id="p56-title">把清单放回第 5 页的调度图</h4>
<p>黄线把清单接到 Worker Manager 与 Workers。分配一个函数的执行位置时，也要让相应 worker 能访问该函数的数据。连接示意职责关系，不足以还原完整的授权协议或消息次序。</p>
</div>
</div>
</div>
</section>

<section class="lecture-slide rag-ppt" id="p57" aria-labelledby="p57-title" tabindex="-1">
<div class="slide-copy">
<div class="rag-pair">
<header>
<figure class="diagram" id="p57-original" title="2026 课件 · 第 57 页 · 再按角色检查一次"><img src="assets/slides/mit-update-lambda-p57.webp" width="1920" height="1484" alt="2026 课件 · 第 57 页：附页末尾重列展平器、worker 和其他主体的能力边界" /></figure>
<div><a href="https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf#page=57" title="查看英文课件第 57 页（PDF，新标签页）">2026 课件 · 第 57 页</a></div></header>
<div>
<h4 id="p57-title">再按角色检查一次</h4>
<p>回到第 49 页的三条权限。现在可逐项指出依赖：展平器提交内容，调度决定函数落点，受保护的清单约束 worker 取数。相同块只存一份，不要求各个客户共享同一份完整清单。</p>
</div>
</div>
</div>
</section>

### 迁移题：六取四最多能容忍两台机器离线吗？

<details><summary>展开推演</summary>

先问六个分片是否落在六个独立的节点上。若两台各只存一份，失去它们还剩四份；若一台承载其中三份，只失去这一台就不足四份。编码给出的是正确可用分片数的门槛，不自动等价于节点或可用区的故障预算。

</details>

## 引用与来源

- Marc Brooker、Mike Danilov、Chris Greenwood、Phil Piwonka，**On-demand Container Loading in AWS Lambda**，USENIX ATC 2023，印刷页 315–328。[MIT 指定 PDF](https://pdos.csail.mit.edu/6.824/papers/atc23-brooker.pdf)。完整阅读本地 PDF p1–15：p1 为会议封面，p2–12 为摘要、§1–§7.1、致谢与文献开头，p13–15 为其余参考文献；共 41 条参考文献，未据此声称读过 41 篇外部文献。图 1–11、Listing 1–2 及密码说明均已实际查看页面。
- Marc Brooker，**AWS Lambda (specifically container loading and snapstart)**，[2026 L17 幻灯片](https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf)，共 57 页，包含 p46 Questions 分隔页之后的 p47–57 补充内容。完整阅读不代表这些附页实际在课堂讲过；p46 没有任何可恢复的现场问答。
- [2026 官方课表](https://pdos.csail.mit.edu/6.824/schedule.html)，L17 的实际链接为 `notes/mbrooker_cs_slides_2026.pdf`、`papers/atc23-brooker.pdf`、`questions.html?q=q-lambda&lec=17`。Question 入口只做链接发现，未获取内容，不能当 FAQ。
- 两份 PDF 均为 2026 年 11 月 8 日的本地快照。课件服务器修改日期为 5 月 8 日，晚于课表的 4 月 21 日，不能认作当天投影的逐字记录；论文仍按 2023 年出版物引用。
- 幻灯片明确标注 AWS 保留所有权利；论文可公开访问，但本次未确认公开全文翻译许可。课程网站的许可不延伸到 AWS 课件与外部论文。
- 阅读边界：150 Pb/s 的量级疑点、两份材料的编码／加密模式差异、部分幻灯片图表未给完整测量定义；不据此猜测今日部署。课表无指定录像或 FAQ；性能数值为论文作者报告，并非本地复现。
