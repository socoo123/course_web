---
source: Jinyuan Li、Maxwell Krohn、David Mazières、Dennis Shasha，Secure Untrusted Data Repository (SUNDR)，OSDI 2004；2021 指定论文、讲义、FAQ，及既有 2026 SUNDR 快照
license: 论文全文译权未确认；本文是自主中文精读与推导，不是全文翻译。2021 课程自有讲义和 FAQ 依课程网站 CC BY 3.0 US 署名，该许可不自动覆盖论文或其他年份材料。
status: 指定正文读至 §3.3.2 末，即 PDF 第 1–5 页及第 6 页 §3.4 之前，Figures 1–5、未编号日志图及相关公式已看实际页面。为核对并发边界另读第 6–7 页 §3.4 开头、§3.4.1 与该页 §3.4.2，未完成整个 §3.4，未读第 8–16 页及后续实现、评测、文献表。两年 PDF 字节相同；2021 讲义 239 行、FAQ 54 行、2026 讲义 306 行全文对照。
---

# SUNDR 精读：把“文件是真的”提升为“观察历史不能被无痕拼接”

翻到 Figure 2 先找 `main.c`，顺着编号走到真正装内容的用户树；再翻到 Figure 3，找出哪一项可以在读完文件后原封不动，哪一项必须前进。最后用 Figure 4 检查：不同用户各自拿到合法的结构，为什么仍可能排不成一条历史？

## 1. 一个系统里，信任可以拆成不同权限

**论文摘要、§1–2，PDF 第 1–2 页；Figure 1。**

SUNDR 面向托管在不可信机器上的网络文件系统。代码仓库是重要动机：项目希望广泛接收开发者提交，但仓库机器容易暴露在漏洞、管理员凭据泄露等风险中。攻破仓库后的麻烦不仅是恢复服务，还包括证明哪些源码没有被修改。

论文不是靠多部署几台服务器、假设其中一定有诚实多数来解决。它把修改授权放在用户密钥上：即使服务器管理员与一个恶意用户串通，也不应因此获得其他用户文件的写权限。

### 1.1 Figure 1 的接口层次

应用的系统调用进入客户端 cache layer，再转换成 security layer 的 fetch／modify；客户端安全层通过 RPC 与服务器交互。服务器分为 block store 和 consistency server。

- **fetch**：获取文件内容，或验证缓存副本是否仍有效。
- **modify**：使新的文件系统状态对其他用户可见。
- **block store**：保存按哈希命名的数据与结构块。
- **consistency server**：协调版本结构和操作次序。

所以“读取应用文件”和“下载用于验证的元数据”不是同一层操作。课堂 54:00–57:00 的问答正来自这个混淆。论文还允许一次 modify 涉及多个文件／目录，不能把课堂的单文件例子当作接口的全部表达能力。

### 1.2 完整性并不承诺保密或可用

服务器仍能看到未加密数据、拒绝应答、删除块，或一直隐藏某些更新。SUNDR 要阻止的是：诚实客户端**接受**未经授权或违反其历史约束的结果。

“收到坏数据后拒绝”是一种完整性成功，并不等于读请求成功完成。FAQ 明确说原系统不提供 confidentiality；加密可以另行设计，但本次没有据此补出一个带密钥撤销与组共享的完整加密文件系统。

## 2. 信任根、公钥分发与本地最后操作

**论文 §2，PDF 第 2 页，含脚注 1、2。**

### 2.1 管存储机器的人，不自动管理所有文件系统

创建文件系统时生成 superuser 公私钥对。公钥可交给服务器，私钥保密；私钥控制根目录。一个服务器可以托管多个根公钥不同的文件系统，因此服务器管理员并不自动拥有所有根目录的签名权。

挂载客户端必须事先获知正确的 superuser 公钥。根目录中由 superuser 拥有的 `.sundr.users` 记录用户公钥和数字 ID，`.sundr.group` 记录组及成员关系。账户建立时用户与 superuser 交换公钥。

这是一个验证链：

1. 从带外获得的可信根公钥开始。
2. 验证根管理的用户／组资料。
3. 确定操作声称的签名者身份以及它是否具有权限。
4. 再接受被该身份合法签署的数据或版本结构。

不能反过来从恶意服务器任取一个公钥，再凭“签名验证成功”宣布身份可信。服务器自己的公钥主要用于防止网络攻击者冒充服务器嫁祸，并不是对抗已被攻破服务器的信任根。

### 2.2 用户移动设备时，只有私钥还不够

论文中的 user 是拥有某个签名密钥并映射到用户 ID 的实体，不必等同于一个自然人或一台机器。客户端必须知道该用户的最后一次操作。

换客户端时，需要带上**私钥和最后操作的版本信息**。否则新机器即使能正确验签，也可能不知道自己曾经走到了哪里，被喂一个更早但签名合法的状态。

另一种使用方法是给不同设备使用不同用户 ID，再用个人组分配权限。论文允许这些 ID 使用同一公钥，但各自的操作序列仍须有明确身份，不能多个设备不协调地冒充同一条单用户序列。

这说明 SUNDR 不是“把全部可信状态都移出客户端”：它削减的是对存储服务器的信任，仍保留可信密钥、代码和本地进度。

## 3. 从串行日志读懂安全语义

**论文 §3、§3.1–3.2，PDF 第 2–4 页；第 3 页两组未编号日志图。**

### 3.1 fetch-modify consistency 与恶意服务器下的退化

服务器诚实时，一次 fetch 应反映在它之前发生的已授权 modify。论文称之为 **fetch-modify consistency**。第 2 页脚注把 happens-before 限定为保留非并发操作的真实先后、同一客户端顺序，并对文件修改与同文件的其他操作排序的无自反偏序。

这不意味着任意两个应用 read 自动属于一个快照事务，也不意味着客户端可以不检查自己的历史锚点。

服务器恶意时，可能把 A 的一次修改对 B 隐藏。若 B 已基于缺失该修改的视图做了自己的操作，服务器要维持骗局，就必须使双方以后的历史继续隔离。一旦试图让双方看见不可兼容的后续操作，协议会拒绝。

换一种正向说法：若诚实 A 接受诚实 B 的某次修改，则到 B 做出该修改为止，两者所承诺的相关历史必须相容，不能各有一份相互冲突的过去又共享同一个后续承诺。

### 3.2 论文 strawman 比课堂概括多了什么

概念方案使用服务器维护的**不可信全局锁**来串行化。诚实服务器保证一个客户端完成后才放下一个进来；恶意服务器可以谎称多个客户端都拿到锁，因此锁不构成安全信任根。

每项 fetch／modify 都有签名，签名承诺整个此前历史。客户端获取锁、下载历史，检查自己的最后一项，检查签名及修改权限，回放状态，再追加并签名、上传、释放锁。

课堂通常说“检查每项签名”；论文 §3.1 已使用“检查每个用户的最新签名”的优化。原因是诚实用户签署新历史之前已经验证此前历史并确认自己的旧操作仍在，新签名递归承诺那个前缀。但这不表示随便验证最后一个人的一张签名就足够：仍需正确用户集合、授权验证、自己的锚点与全部必要历史结构。

第 3 页日志图中，正常历史依次包含 A 读 f2、B 改 f3、A 读 f3、A 改 f2、B 读 f2。攻击者在最后一步对 B 隐瞒 A 最新修改，于是两条日志从共同前缀分叉，一条接 A 的 modify，另一条接 B 的 fetch。两条历史互非前缀。

从此诚实 A 只会签包含自己最新项的扩展，诚实 B 也一样。服务器不能把其中一项搬进另一条历史又让后续签名保持有效。把两条日志最先不同的记录圈出来，后面压缩成版本结构时仍须保住这个区别。

### 3.3 恶意用户没有被密码学变成诚实用户

论文显式允许服务器与某些用户串通。若用户的私钥已经被攻击者掌握，它可以签任意内容，也可以签不兼容历史。协议只保证没有这份权限的攻击者无法冒充诚实用户。

因此证明要限制到诚实用户的历史；被攻破用户原本有权写的文件仍可能被改。一个诚实管理员把攻击者加进可写组，也不会被 SUNDR 神奇撤销。

### 3.4 为什么完全离线的两人无法凭空获得全局新鲜度

论文 §3.2 的例子很小：A 上线、修改文件、离线，B 随后上线读取。若 B 不知道 A 是否来过，服务器返回旧状态，与“A 根本没上线”的情形对 B 完全一样。

所以“保证一定立即发现被隐藏的更新”需要额外信息。论文给出几条增强途径：

- 把很小的 consistency server 放在可信机器上，可得到更强的协调保证，但可信机器可能连接性或可用性较差。
- timestamp box 每五秒写自己的文件；看到其近期更新的客户端能够限制彼此可能被隔离的时间窗口。必须检查**近期**更新，不能看见任意历史时间戳就宣布同步。
- 客户端记录登录／退出和网络地址，发现彼此后直接交换最新操作。若攻击者不能阻断这种通信，分叉难以继续隐藏；若要在通信中断时仍保守保护一致性，就可能暂停访问。

这些改变了信任或通信条件。timestamp box 不会让旧服务器永远可用，也不会在更新缺失时自动分清分叉、网络故障和盒子停机。

## 4. Figures 2、3：把所有权、数据认证与版本关联拆开

**论文 §3.3–3.3.1，PDF 第 4–5 页；Figure 2、Figure 3 实际页面已核验。**

### 4.1 内容寻址证明给定块正确，不证明根是最新的

论文使用 20 字节 SHA-1 作为块句柄。客户端请求已知哈希 h 对应的块 d，重算后检查 `H(d)=h`。相同块可以自然去重，树的父节点则用子节点哈希承诺其内容。

如果攻击者同时替换了**未经认证的根哈希和整棵树**，树内部仍可能完全自洽。因此哈希树的作用是：在根已可信的前提下验证任意路径，不是从无到有证明根的身份或新鲜度。

这里保留的是 2004 年协议使用的 SHA-1 参数与“抗碰撞哈希”假设，不把历史算法名当作今日新系统的安全选型建议。协议推理依赖的性质与具体年代的实现选择需分开。

### 4.2 Figure 2 的四层映射

文件身份是 `〈principal, i-number〉`，principal 可以是用户或组。目录把人读得懂的名字映射到这种身份，而不是把名字直接当全局 inode 编号。

| 结构 | 映射或内容 | 认证作用 |
|---|---|---|
| 目录块 | 名字 → `〈用户或组, i-number〉` | 把命名空间接入已认证文件结构 |
| 用户 i-table | 用户 inode 编号 → inode 的 i-hash | 确定某个用户拥有的文件状态 |
| inode | 元数据、数据／间接块哈希 | 绑定文件结构与数据块 |
| i-handle | i-table B+ 树根哈希，优化后还含小变更日志 | 紧凑承诺 principal 的状态 |

组 i-table 多一层间接寻址：组 inode 编号映射到 `〈用户, 用户 inode 编号〉`。Figure 2 中 `main.c → 〈g,4〉 → 〈u1,2〉`，而 `locore.S → 〈u2,5〉` 直接走用户树。组文件当前由哪个用户版本承载，在组表中决定。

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

<form class="rag-reel" id="inode-names" tabindex="-1" aria-labelledby="inode-names-title">
<div class="rag-toolbar">
<strong id="inode-names-title">目录里两个数字 4、5，能直接拿去同一张表里查吗？</strong>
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
<figure class="diagram" id="inode-names-full" title="全图 · 先读主体，再读编号"><img src="assets/diagrams/inode-names.svg" width="456" height="406" alt="组文件从 g 的四号转到 u1 的二号，另一文件直达 u2 的五号。" /></figure>
<p><strong>先读主体，再读编号</strong>main.c 先走组表，再到 u1；locore.S 已指定 u2，直接走用户表。两条路最后都要查对应用户的 inode。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="inode-names-1" title="1 / 3　读目录项"><img src="assets/diagrams/inode-names-1.svg" width="456" height="406" alt="两个名字分别映射到组四号和用户五号。" /></figure>
<p><strong>读目录项</strong>编号前的主体决定下一张表。不能删掉主体，只拿数字当全局标识。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="inode-names-2" title="2 / 3　展开组项"><img src="assets/diagrams/inode-names-2.svg" width="456" height="406" alt="组编号转成用户和新的编号。" /></figure>
<p><strong>展开组项</strong>g 的 4 号条目保存另一对编号，指向 u1 的 2 号。注意这一步还没有读取文件数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="inode-names-3" title="3 / 3　进入各自的用户表"><img src="assets/diagrams/inode-names-3.svg" width="456" height="406" alt="两边分别到达 u1 和 u2 的用户表。" /></figure>
<p><strong>进入各自的用户表</strong>从用户 i-table 才拿到相应的 inode 哈希。后面再按 inode 的引用验证块。</p>
</div>
</div>
</form>

这样，同一用户对一个已指向自己的组文件连续写入时，可以更新自己的树，而不必每次都改组的 i-handle。权限结构不是“所有人共同签一个谁都能随便改的根”。

B+ 树与 Merkle 树并不冲突：前者描述有序索引的结构，后者描述父节点如何用哈希承诺孩子。SUNDR 的 i-table 正是带这种认证连接的 B+ 树。

### 4.3 Figure 3 的 version structure 不是一串计数而已

一份用户 u 签署的版本结构包含：

- u 的身份及自己的 i-handle；
- 可选的组 i-handle，前提是 u 有相应组权限；
- 覆盖用户和组的版本向量；
- u 的签名，绑定以上各部分。

因此，i-handle 回答“这些文件块具体是什么”，版本向量回答“作出这次承诺时，已见过其他 principal 的哪些操作”。**数据认证和历史关联缺一不可。**

## 5. §3.3.2：VSL 检查为何不能简化为取最大数

**论文 PDF 第 5–6 页，Figure 4、Figure 5 及全部版本公式。**

Serialized SUNDR 仍使用全局锁，只解决“每次传完整历史”的问题，尚未解决并发吞吐。

### 5.1 构造自己的新版本结构

客户端 u 取得每个用户／组最新的 version structure，组成 **VSL，version structure list**。缓存允许省去未变化部分的重复传输，但逻辑检查仍针对完整的必要版本集合。

新结构记为 z。fetch 不改文件内容，因此复制 u 旧的 i-handle；modify 则计算新 i-handle，并纳入需要改变的组句柄。

对任意 principal p，令 $y_p$ 为 VSL 中携带其最新句柄的结构，先取：

$$
z[p]\leftarrow y_p[p].
$$

然后推进自己的操作版本：

$$
z[u]\leftarrow z[u]+1.
$$

如果 z 包含某个组 g 的 i-handle，也推进对应组版本。**纯 fetch 也会增加 u 的版本**，因为它虽不改变数据，却改变了 u 对已观察历史的承诺。

<form class="rag-reel" id="vsl-diagonal" tabindex="-1" aria-labelledby="vsl-diagonal-title">
<div class="rag-toolbar">
<strong id="vsl-diagonal-title">C 读一次文件，三个数分别从哪一行来？</strong>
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
<figure class="diagram" id="vsl-diagonal-full" title="全图 · 取对角线，再推进 C"><img src="assets/diagrams/vsl-diagonal.svg" width="456" height="406" alt="三行三列的对角线为一、一、零，新向量为一、一、一。" /></figure>
<p><strong>取对角线，再推进 C</strong>无组示例中，A1、B1、C0 给出 1、1、0。C 读文件后自己的句柄不变，操作号却变成 1。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vsl-diagonal-1" title="1 / 3　先列已有结构"><img src="assets/diagrams/vsl-diagonal-1.svg" width="456" height="406" alt="A1 为一零零，B1 为一一零，C0 为全零。" /></figure>
<p><strong>先列已有结构</strong>每一行是某个用户签署时的观察。初始 C0 在图中记为全零。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vsl-diagonal-2" title="2 / 3　每列取到对应主体"><img src="assets/diagrams/vsl-diagonal-2.svg" width="456" height="406" alt="蓝色对角线得到一一零。" /></figure>
<p><strong>每列取到对应主体</strong>A 的版本从 A1 的 A 列取，B 和 C 同理。不是在每一列搜最大的数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vsl-diagonal-3" title="3 / 3　推进观察者"><img src="assets/diagrams/vsl-diagonal-3.svg" width="456" height="406" alt="新的一行只有 C 从零变一。" /></figure>
<p><strong>推进观察者</strong>这次是 C 的 fetch，只推进 C。新向量还须与返回列表一起接受检查。</p>
</div>
</div>
</form>

### 5.2 偏序与全序检查是两件事

论文定义逐分量偏序：

$$
x\le y\quad\Longleftrightarrow\quad\forall p,\;x[p]\le y[p].
$$

向量一般不是天然全序。例如 `(3,1)` 与 `(2,2)`：前者 A 分量更大，后者 B 分量更大，互不小于。

客户端要求：

1. VSL 含自己的上一份版本结构。
2. VSL 的所有条目**加上即将签署的 z**，在这个偏序下能够全序排列。
3. 签名与授权验证成立。

通过后才签 z，通过 COMMIT 交给服务器；服务器更新 VSL、退休被替代的句柄条目，最后释放锁。

“加上 z”不能漏。假设 B 的签名结构声称看到 A1，而服务器只给出 A0：A0 与 B 的向量可能仍可比较，但按各 principal 自身最新项组成的新 z 会在 A 分量落后于 B，同时在本次用户分量更大，于是与 B 不可比较。只看返回列表有无一个表面上的“最大向量”，会错过这类隐藏。

<form class="rag-reel" id="vsl-including-z" tabindex="-1" aria-labelledby="vsl-including-z-title">
<div class="rag-toolbar">
<strong id="vsl-including-z-title">只检验旧列表，会漏掉哪一处矛盾？</strong>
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
<figure class="diagram" id="vsl-including-z-full" title="全图 · 旧项之间可比，加入 z 就不可比"><img src="assets/diagrams/vsl-including-z.svg" width="456" height="406" alt="全零与一一零可以排序，增加零一一之后出现不可比的一对。" /></figure>
<p><strong>旧项之间可比，加入 z 就不可比</strong>B1 声明见过 A1，C 拿到的 A 却还在 0。新 z 的 C 分量领先而 A 分量落后，串行检查不通过。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="vsl-including-z-1" title="1 / 3　旧项能排"><img src="assets/diagrams/vsl-including-z-1.svg" width="456" height="406" alt="两个初始项全零，可排在 B1 之前。" /></figure>
<p><strong>旧项能排</strong>沿用上例，只把送给 C 的 A 项换成 A0。A0、C0 都是初态，与 B1 逐分量可比。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="vsl-including-z-2" title="2 / 3　依规则算 C 的新结构"><img src="assets/diagrams/vsl-including-z-2.svg" width="456" height="406" alt="C 准备的新向量为零一一。" /></figure>
<p><strong>依规则算 C 的新结构</strong>来自对应主体的计数是 0、1、0；C 执行本次读后拟签 0、1、1。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="vsl-including-z-3" title="3 / 3　逐列同 B1 对读"><img src="assets/diagrams/vsl-including-z-3.svg" width="456" height="406" alt="红叉标出 B1 与 z 无法排序。" /></figure>
<p><strong>逐列同 B1 对读</strong>B1 的 A 是 1，z 的 A 是 0；C 列恰好反过来。两者无论谁排在前面都不成立。</p>
</div>
</div>
</form>

### 5.3 Figure 4 的实际数值

图中的共同顺序是 A1=`〈A:1〉`、B1=`〈A:1,B:1〉`、A2=`〈A:2,B:1〉`。

随后服务器让 A 产生 A3=`〈A:3,B:1〉`，却对 B 隐藏这一步，让 B 产生 B2=`〈A:2,B:2〉`。两者互不可比。

服务器不能替诚实用户修改这些签名数值。更重要的是，用户此后的签名必须经过自己的旧状态检查与兼容性检查。不能把“向量每个数字最后都能变大”当作允许双方跳到 `(3,2)`：第一次跨越不兼容边界时，客户端就会拒绝服务器提交的组合。

### 5.4 Figure 5：快照根旁边还可带小日志

i-handle 的优化表示不只有纯树根，还可携带一小段对 i-table 的变化。Figure 5 的 $t'_g$ 是近期已计算根的表，应用 $\Delta_1,\Delta_2,\ldots$ 后得到当前 $t_g$。

这不是回到无穷增长的全历史日志，而是用有界的近期变化摊销树重算成本。对刚验证过近版的客户端，也可以应用这些变化，不必为验证没变的缓存文件重新获取大量 i-table 块。FAQ 的性能回答对应此处；“约十周期每字节”的历史估计不是本次测量结果。

## 6. 并发是下一道证明责任，不能删锁就算完成

**2021 讲义末尾有并发问题提示，2021 录像只快速讲了串行版本结构，没有展开完整 update certificates。**

如果直接撤销全局串行约束，两个诚实客户端同时基于旧视图操作，也可能产生不可比较向量。原本用来识别恶意分叉的形状，现在会由正常并发产生，因此需要另一套协议。

为确认这一边界，本次另读 PDF 第 6 页 §3.4 开头、第 6–7 页 §3.4.1，以及第 7 页的 §3.4.2；这属于**超出指定范围的局部核对**，不能代表完整的 Concurrent SUNDR 协议。

这些页面说明：客户端先签 update certificate，预声明下次版本、前一版本结构的哈希以及可选修改，再获取 VSL 和尚未提交的 PVL；不冲突的工作可以重叠，读遇到尚未提交的相关写仍需等待。复杂的组写还必须保留待定操作的证据，避免把本来应该暴露分叉的修改“洗”进另一份已签组状态。

本页只说明“为什么不能省掉这一步”，不据部分页面提供完整可实现协议。第 8–16 页没有读，后续并发细节、实现、性能和故障处理不能标为已完成，也不能引用摘要中的“NFS 相近性能”冒充本次已经核对全部评测。

## 7. 2021 与 2026：相同论文，不同教学展开

### 7.1 两个指定范围分别保留

| 课程快照 | 课表原文 | 依据论文结构落实的范围 |
|---|---|---|
| 2021 L18 | `until Section 3.4` | 到 §3.4 开始之前，即 §3.3.2 末；PDF 第 6 页 Figure 5 说明及随后两行结束处 |
| 2026 L19 | `through the end of Section 3.3.2` | 明确包括 §3.3.2 末，与上述停止边界一致 |

2021 的 until 没写 “through the end of 3.4”。论文第 3 页先列 strawman／Serialized／Concurrent 三阶段，第 4 页明确说 §3.3 仍串行、§3.4 才解决并发；2021 讲义最后又把完整 update certificates 留为“See paper for details”。这些证据支持在 §3.4 标题前停止，不把整个 §3.4 甚至全篇算作课表要求已读。

这是有依据的范围解释，不是把课表原词悄悄改掉。两套原文都保留；额外翻看的并发页也另记，不混入指定完成范围。

### 7.2 快照日期不同，论文字节没有变化

2021 PDF 的 Last-Modified 是 **2021-01-22**；既有 2026 PDF 是 **2026-01-27**。二者 SHA-256 相同：

`b72c3e0b251a0a632fc823138a924e5cde76ff7dcba9b6eaf47480a675e1644d`

都是题名 *Secure Untrusted Data Repository (SUNDR)* 的同一份 16 页论文，并无“2026 新版 SUNDR 协议”。因此以下只比较讲义中问题和例子怎么变了。

2021 讲义内部标题正确写 `6.824 2021 Lecture 18`；2026 写 `6.5840 2026 Lecture 19`。两年编号不同，不能拿后者重编号 2021 录像。2021 讲义和 FAQ 的 Last-Modified 均为 2021-05-06；2026 讲义为 2026-04-28。

### 7.3 真正增加或改变的教学内容

**第一，2026 把密码学基础拆得更明确。** 它先写内容寻址 `k=hash(v)`、读时重算，说明根哈希从哪里来；再解释不可变块与可修改的签名句柄的组合。这有助于辨别“块本身可验证”和“应该信哪个最新根”。2021 则更快从文件签名进入日志。

**第二，案例换成源码与公告。** 2026 用 `x.c` 的安全修复和 `NEWS` 的“漏洞已修复”公告，替代 2021 Zoobar 的认证与支付。要点相同：不能展示依赖较新状态的公告，却提供旧源码。不是新增一种一致性性质。

**第三，2026 展开分叉不能重新合拢的三种拼接失败。** 直接回到真实日志会漏掉 C 的 fetch；把 NEWS 塞到 fetch 前面会违背 C 的前缀承诺；放到后面又不符合 B 的承诺。课堂已经有同类论证，中文译稿保留其真实问答，本页不再复制整段。

**第四，2026 增加三用户向量表。** 正常次序是 A1=`(1,0,0)`、B1=`(1,1,0)`、C1=`(1,1,1)`、B2=`(1,2,1)`。若隐藏 B1 给 C，C1 变成 `(1,0,1)`，与 B1 不可比较。2021 则主要使用 A、B 的 Zoobar 向量例子；精确验证条件统一放在本页 §5。

反过来，2021 的 timestamp box、带外前缀比较、组／所有权细节和并发提示更明确，2026 讲义没有全部重述。因此“新讲义更长”不意味着它严格包含旧讲义的每个要点。

### 7.4 教学简化不能成为额外保证

2026 开头把目标写成服务器不能隐藏更新，后文明确承认它仍可隐藏整条分支；前句是理想目标，不是已实现的新鲜度保证。“服务器只能隐藏／展示”也仅描述通过完整性验证的历史攻击面，服务器当然仍能拒绝服务。

2026 的“读取所有树并合并”是概念图景；论文通过哈希路径和缓存避免每次读取全部文件数据。“每次只推进一个位置”限于其无组的示例；真正协议可能同时推进用户与相关组的计数。小型签名 KV 示意只签 v，不足以单独绑定任意键 k，讲义自己也注明尚不能证明“这是 k 的正确值”。

2021 讲义还残留 “last lecture on messaging” 文字，但实际前一讲是 Memcached；这只能算讲义复用痕迹，不能据此补造缺失的 2021 messaging 课堂。Canonical 链接仅核对了讲义中所列标题／URL，没有额外读取该报道正文。

## 对照题：观察到的版本不同，是否就应拒收？

把上例中的 A0 换回 A1，B1 和 C0 不变。C 的新 z 是多少？哪一行检查会由失败变为通过？

<details><summary>展开推演</summary>

z 变为 `(1,1,1)`。现在 `C0 ≤ A1 ≤ B1 ≤ z`，全序检查可以通过。这里仍假定身份、授权、签名和本地上一项等其他检查也通过。仅仅“各行不同”从来不是拒收条件。

</details>

## 引用与实际阅读范围

- Jinyuan Li、Maxwell Krohn、David Mazières、Dennis Shasha，[*Secure Untrusted Data Repository (SUNDR)*](http://nil.csail.mit.edu/6.824/2021/papers/li-sundr.pdf)，OSDI 2004。指定范围：摘要、§1、§2、§3 引言、§3.1、§3.2、§3.3、§3.3.1、§3.3.2，PDF 第 1–5 页及第 6 页 §3.4 之前。自主精读，不转载论文页面，不声称全文翻译。
- 实际看图／公式：第 2 页 Figure 1 和 happens-before 脚注；第 3 页两组未编号日志图；第 4 页哈希／所有权映射；第 5 页 Figures 2、3 和构造 z 的公式；第 6 页 Figures 4、5、逐分量偏序、全序条件及 §3.4 边界。第 7 页也实际看了 PVL 公式，用于额外局部核对，没有覆盖后续全节。
- [2021 讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-sundr.txt) 239 行和 [FAQ](http://nil.csail.mit.edu/6.824/2021/papers/sundr-faq.txt) 54 行完整读。课程自有文本许可见 2021 首页的 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。FAQ 五题均已纳入：不保密、i-handle 成本、带外检测、历史采用情况、可信服务失守动机；现代采用情况未另验证。
- [2026 讲义](https://pdos.csail.mit.edu/6.824/notes/l-sundr.txt)使用既有 2026-11-08 快照，306 行全文读，与 2021 的 543 行 diff 全读；[2026 论文入口](https://pdos.csail.mit.edu/6.824/papers/li-sundr.pdf)对应本地既有同字节快照。比较沿用上述历史快照，未读 2026 FAQ。
- 目录寻址按论文 Figure 2 重绘；含 C 的串行核对例由编者按 §3.3.2 构造。没有读取论文引用的形式证明或其他外链文献，没有运行 SUNDR 原型及课程实验。
