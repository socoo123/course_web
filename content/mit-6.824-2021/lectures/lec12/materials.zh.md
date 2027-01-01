---
source: Chandramohan A. Thekkath、Timothy Mann、Edward K. Lee，Frangipani: A Scalable Distributed File System，SOSP 1997；2021 课表链接的论文、讲义与 FAQ
license: 未确认论文公开全文翻译许可；本文为自主中文精读，不是全文翻译，不转载论文页面。课程自有讲义／FAQ 的首页许可为 CC BY 3.0 US，不扩展至论文。
status: 完整阅读 14 页论文的摘要、§1–11、致谢与全部 37 项文献表；实际看过含全部 Figures 1–9、Tables 1–3 的页面，并核验布局公式、恢复及租约段落。讲义 337 行、FAQ 309 行全文已读。未读独立 Petal 论文及文献表外链；不声称验证了当年源码或现代文件系统实现。
---

# Frangipani 论文精读：把共享磁盘变成可恢复的共同文件系统

读 Figure 4 时找两个地址：一份是 A 的日志，另一份是所有工作站共用的目录块。前者只有 A 平时往里写，却放在别人也读得到的 Petal 上。为什么不干脆放在 A 的本地盘？

带着“让 A 永远不再开机”读 §4，接着在 §5 找出允许上一任把锁交给下一任的条件。读完再看 §9 的创建测试：同一条写回规则既能解释恢复为什么正确，也能解释小日志为什么拖慢性能。

## 1. 两层结构解决了什么，又把责任交给了谁

**论文摘要、§1–2，PDF 第 1–3 页，Figures 1–3。**

Frangipani 想把一组磁盘和机器变成容易扩展、容易管理的共同文件池。管理员不必随着用户增长不断手工决定某人的目录应该移到哪块磁盘，用户也不必知道某个文件此刻由哪台机器服务。

论文中的 **Frangipani server** 是运行文件系统代码的机器；课堂主要把它叫工作站。它可以同时运行用户应用，也可以专门向远端客户端提供文件服务。“客户端”“服务器”必须结合所在层理解。

| 层／角色 | 负责 | 不负责 |
|---|---|---|
| 应用与 Unix 系统调用 | 通过标准文件接口工作 | 不直接操纵 Petal 块 |
| Frangipani 内核模块 | 命名、目录、inode、缓存、元数据日志、恢复 | 不自己重新实现磁盘块复制 |
| Petal 驱动与服务 | 寻址正确存储节点、故障切换、虚拟磁盘、复制、快照 | 不理解文件权限、目录原子性、Frangipani 锁 |
| 独立锁服务 | 多读单写、冲突撤销、租约、恢复调度 | 不解释文件内容或替应用决定事务边界 |

Figure 1 是逻辑分层；Figure 2 是一种部署：上方运行应用与 Frangipani，下方运行 Petal 和锁服务。它们不是必须分开的物理机器，可以共置。各 Frangipani 实例之间不必直接传数据，只联系 Petal 和锁服务，这一点有助于简化加入、退出和恢复。

### 1.1 信任工作站是实际前提

任何运行 Frangipani 的机器都能读写整个共享虚拟磁盘。只认证“此请求代表哪个用户”并不能防止恶意内核直接修改别人的 inode。论文假设共同管理、可信系统和安全通信，并坦言当时尚未实现讨论中的完整安全措施。

Figure 3 给出另一种部署：可信 Frangipani 服务器向不可信机器导出 NFS、DCE/DFS 或 SMB。外部客户端不直接接触 Petal。这还能解决内核模块难以移植到所有客户端操作系统的问题，但若上层协议自身缓存语义较弱，就可能损失下层的一致视图。

### 1.2 “像本地 Unix”仍有持久性与接口细节

普通文件内容经过内核缓冲池，相关 `fsync`／`sync` 之前不保证已持久化；元数据采用日志，可选同步记录以增强系统调用返回时的持久性。最后访问时间只近似维护，避免每个读取都触发元数据写。

Petal 的可用性条件也不能简写为“有多数就有全部数据”：需要多数 Petal 服务器可以通信，并且每个需要的数据块至少还有一个可访问副本。否则即使配置协议可运行，某些地址范围仍然不可读写。

## 2. 稀疏地址空间怎样简化布局

**论文 §3，PDF 第 4 页，Figure 4 与该页公式。**

Petal 暴露 $2^{64}$ 字节稀疏虚拟地址空间，写入时才分配物理存储，`decommit` 可回收一个范围的物理空间。地址多不等于磁盘免费：实际以 64 KB 粒度提交／回收。

实际页面上的分配区间为

$$
[a\cdot 2^{16},(a+1)\cdot 2^{16}),
$$

即某 64 KB 范围只要有未回收的写入，就占用相应物理空间。文本提取在这里丢失数学符号，以上已对照原页。

Figure 4 把空间分成六类：

1. **参数区**：预留 1 TB，实际只用几 KB。
2. **日志区**：1 TB 虚拟空间分成 256 个服务器日志槽；这不是每台机器写满 1 TB。
3. **分配位图区**：3 TB。各服务器独占一段，分配新对象时尽量不竞争。
4. **inode 区**：1 TB，每 inode 512 字节，可容纳 $2^{31}$ 个。一个 inode 独占一个底层扇区，避免无关 inode 因共享写入粒度而互相争锁。
5. **小数据区**：每块 4 KB，每个文件前 64 KB 使用最多 16 个小块；区域大小 $2^{47}$ 字节，最多 $2^{35}$ 个小块。
6. **大数据区**：每个大文件余下部分预留一个 1 TB 地址范围，按实际写入分配物理空间。

当时布局把“大文件”定义为超过 64 KB 的文件，数量略低于 $2^{24}$；单文件最大为 64 KB 加 1 TB。作者提出可以改变布局提高限制，但不是说当时已经实现无限文件大小。

这种设计用空间换结构简单，也有小文件碎片和 512 字节 inode 的开销。由于物理位置被 Petal 隐藏，上层不能像传统本地文件系统那样精细决定磁盘邻接关系。

## 3. 恢复机制比“有个 WAL”多出哪些约束

**论文 §4，PDF 第 4–5 页。对读 §4 的日志回收条件与 §9 的创建耗时。**

### 3.1 日志先在内存，持久化可以批量进行

每台服务器在 Petal 上有独立 redo log。元数据操作先向本地内存日志追加记录，随后按请求顺序周期性写入 Petal；可以选同步日志模式。只有对应日志已经进入 Petal，正式位置的元数据才能写回。

Unix update daemon 大约每 30 秒写回正式结构。实际每台日志只有 **128 KB**，以环形缓冲区管理，对应两个 64 KB 片段并分布在不同物理磁盘。日志满时回收最老的 25%；若其中操作的正式块尚未写回，必须先完成写回才能覆盖旧记录。

典型记录 80–128 字节，因此一次后台同步周期内约 1000–1600 个修改元数据的操作，就可能使日志提前填满。日志空间直接影响何时被迫写回，进而影响创建文件等操作的延迟。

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

<form class="rag-reel" id="log-budget" tabindex="-1" aria-labelledby="log-budget-title">
<div class="rag-toolbar">
<strong id="log-budget-title">环形日志满了，回收四分之一能再记多少次？</strong>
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
<figure class="diagram" id="log-budget-full" title="全图 · 估算一次回收的空间"><img src="assets/diagrams/log-budget.svg" width="456" height="406" alt="环形日志 16 格，每格 8 KiB，空出最老四格可容纳至多 256 条。" /></figure>
<p><strong>估算一次回收的空间</strong>把 128 KB 按 128 KiB 理解，假设每条都占 128 B，忽略分块和管理开销。16 格是示意，不是论文磁盘格式。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="log-budget-1" title="1 / 3　从总预算开始"><img src="assets/diagrams/log-budget-1.svg" width="456" height="406" alt="整圈占满，每格代表 8 KiB。" /></figure>
<p><strong>从总预算开始</strong>128 × 1024 ÷ 128 = 1024。真实记录大小不一，不能将这个数当作实现承诺。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="log-budget-2" title="2 / 3　圈定最老一批"><img src="assets/diagrams/log-budget-2.svg" width="456" height="406" alt="最老四格占日志的四分之一。" /></figure>
<p><strong>圈定最老一批</strong>把最老的四格染橙。若其对应的正式块还没装好，先写回，不能直接覆盖日志。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="log-budget-3" title="3 / 3　再用腾出的槽"><img src="assets/diagrams/log-budget-3.svg" width="456" height="406" alt="四格释放，余下十二格仍占用。" /></figure>
<p><strong>再用腾出的槽</strong>32 × 1024 ÷ 128 = 256。持续创建文件时，这一批额度用完后可能又要等写回。</p>
</div>
</div>
</form>

### 3.2 如何知道日志在哪里结束

论文明确给每个 **512 字节日志块**附递增序列号；遇到低于前一块的序列号可识别环形日志末尾，即使磁盘控制器可能重排块写，也需要能找到有效日志范围。

它还假设单扇区写失败只留下旧状态或新状态，不留下二者混合。若读取扇区报告 CRC 错误，Petal 复制通常能取回另一份；若两份都丢失或软件损坏数据结构，就需要类似 `fsck` 的修复工具，当时没有实现。

**不能从这些文字推导出完整的跨扇区记录提交格式。** 课堂提出过“记录校验和”或“单独 commit 记录”的常见做法，并明确表示不确定。论文的扇区 CRC 不等于已经描述了每条事务记录的校验和协议。本页不补造源码布局。

### 3.3 为什么恢复不需要合并所有机器的日志

同一块可能先后被不同服务器修改，相关记录散落在各日志中。安全恢复依靠两项配合：

- 旧持有者必须把脏块写到 Petal，才可把锁交给下一人。因此**一个块至多有一份日志含尚未安装完成的修改**。
- 每个 512 字节元数据块保存版本号，每条针对它的日志更新保存新版本。只在日志版本大于块版本时重做，避免旧操作覆盖新持有者的更新。

目录跨多个块时有多个版本号；锁按文件粒度并不意味着版本也只有一个。恢复者隐式继承故障服务器的锁，并独占其日志：它不是绕开所有锁的任意修复进程。恢复完成后才释放原有锁、清空日志，故障服务器可带空日志重启。

还有一个容易漏掉的磁盘布局约束：**曾用于元数据的块释放后，只重新用于元数据。** 若把它改作普通文件内容，用户字节会覆盖版本号，旧日志就可能把任意用户字节误当版本，破坏跳过旧更新的判断。

### 3.4 恢复者自己故障怎么办

锁服务给恢复者一把独占日志锁，确保同一日志同时只有一个恢复者；这把锁也受租约保护。恢复者再故障，之后可以选其他机器重新恢复。块版本让已经完成的部分可跳过，而不是越重试越把历史倒放。

### 3.5 这不是应用数据事务，也不是日志结构文件系统

日志只保护元数据，不保护应用自己文件中的业务不变量。最近用户数据可能只留下部分写；应用应在适当检查点使用 `fsync` 等机制。这里的结构一致性并不保证数据库文件自身总能直接打开。

Frangipani 也不是 log-structured file system：正式结构有自己的固定存储位置，小日志是辅助恢复与性能的机制，不是所有长期数据都只存在日志中。

## 4. 多读单写缓存与多锁操作的完整规则

**论文 §5，PDF 第 5–6 页。**

课堂独占锁例子见中文译稿 24:00–39:00；原论文的读写锁规则如下：

| 权限变化 | 交接前必须完成 | 缓存能否保留 |
|---|---|---|
| 获得读锁 | 之后才读入受保护数据 | 可以缓存干净数据 |
| 释放读锁 | 使相关缓存失效 | 不可作为有效副本继续使用 |
| 获得写锁 | 在独占权限下读入／修改 | 可有脏缓存 |
| 写锁降为读锁 | 先写回脏数据，遵守 WAL 顺序 | 可以保留干净缓存 |
| 释放写锁 | 先写回脏数据，再使缓存失效 | 不再保留有效缓存 |

<form class="rag-reel" id="lock-mode" tabindex="-1" aria-labelledby="lock-mode-title">
<div class="rag-toolbar">
<strong id="lock-mode-title">写锁交给读者时，旧持有者必须扔掉缓存吗？</strong>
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
<figure class="diagram" id="lock-mode-full" title="全图 · 取决于是降级还是释放"><img src="assets/diagrams/lock-mode.svg" width="456" height="406" alt="起初 A 独写；中间 A、B 共享 85；最后 B 独写，A 失效。" /></figure>
<p><strong>取决于是降级还是释放</strong>沿三行往下看：A 先写回并降级，A、B 都可读。之后 B 要独占，A 才必须放掉读锁、使缓存失效。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="lock-mode-1" title="1 / 3　一个写者"><img src="assets/diagrams/lock-mode-1.svg" width="456" height="406" alt="A 有写锁，B 无锁。" /></figure>
<p><strong>一个写者</strong>A 的脏缓存为 85，正式块还是 80。此时 B 不能持有同文件的有效读缓存。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="lock-mode-2" title="2 / 3　写回后降级"><img src="assets/diagrams/lock-mode-2.svg" width="456" height="406" alt="两个读者与 Petal 都是 85。" /></figure>
<p><strong>写回后降级</strong>把 85 送到共享盘，再降级。A 留下的干净 85 可以直接复用，B 获得共享读权限。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="lock-mode-3" title="3 / 3　读者退出"><img src="assets/diagrams/lock-mode-3.svg" width="456" height="406" alt="A 缓存失效，B 开始独占，尚未改变数值。" /></figure>
<p><strong>读者退出</strong>设 B 要改写文件。A 的缓存已经干净，不必重写；先失效并交还读锁，B 才可获得独占权限。</p>
</div>
</div>
</form>

为什么不用缓存直接转发，把脏块从旧持有者送给新持有者？论文不是说这种方案永远不行，而是解释它会让一个未落盘脏块的恢复信息跨多份日志传播。一旦接收者崩溃，恢复和回收旧日志都更复杂。先经共享 Petal 写回，让“交接前完成”成为清晰边界。

### 4.1 锁覆盖范围不只有文件

- 每份日志有独占锁。
- 分配位图按段锁定，减少不同服务器分配新文件时的冲突。
- 未分配的 inode／数据块受相应位图段锁保护。
- 已分配文件、目录或符号链接的一个锁，保护 inode 及其指向的数据。

因此“每文件一把锁”是常用路径，不是锁服务中所有锁的完整分类。

### 4.2 先发现对象，再排序加锁，还要重验

一次操作可能需要多个锁。论文分两阶段：

1. 先查找名字等信息，确定要访问的对象；这一阶段可能临时取得、释放锁。
2. 按 inode 地址排序，依次取得所需锁。
3. 检查第一阶段看到的对象是否在放锁期间被修改；若有变化，释放锁并重来。
4. 否则执行完整操作，在缓存中修改块、产生日志；脏块写回之前仍保留相关锁。

固定顺序避免死锁；重验防止使用已过期的目录查找结果。两项作用不同，不能用“我们有全局锁顺序”代替查找后的有效性检查。

## 5. 分布式锁服务：Paxos 复制了什么

**论文 §6，PDF 第 6–7 页。**

论文记录三代实现，有助于区分架构要求与当前实现：

1. 单机内存锁表：正常路径快，故障会带来较大停顿，但可从 Frangipani 服务器及日志恢复信息。
2. 把每次锁状态改变同步写到 Petal，再向客户端返回：接管较透明，正常路径更慢；作者未完整实现全部故障模式便转向下一代。
3. 分布式锁服务：锁分组分配给服务器，clerk 嵌入 Frangipani，使用异步 request／grant／revoke／release 消息。

Paxos 维护变化不频繁的**全局配置信息**：有哪些锁服务器、哪些锁组由谁服务、哪些 clerk 打开了锁表。不能笼统说“每次普通加锁都在一个全局 Paxos 日志里复制”。当时大约分成一百个 lock group，以组为单位分派。

重分配先让失去锁组的服务器删除相应状态，再让新负责者从相关 clerk 恢复锁状态、通知新地址，以确保每把锁仅由一个服务器负责。增加节点既要平衡负载，又要减少不必要迁移。

sticky lock 会占内存：论文中服务器每锁基本结构 112 字节，另有每个相关 clerk 104 字节；客户端每锁 232 字节。clerk 会丢弃一小时未用的锁，避免无限积累。

### 5.1 租约实际按客户端组织

客户端第一次联系锁服务取得租约，随后得到的锁关联到这份租约；当时默认到期为建立／最后续租后 **30 秒**。课堂“每把锁有租约”可作逻辑简化，不应误解为每把锁都需要单独计时续约。

无法续租时，Frangipani 丢弃锁和缓存。若丢弃了脏缓存，会设置内部错误标记，后续用户请求报错，需卸载文件系统才能清除；这是为了使丢数据不能被悄悄忽略。

多数锁服务器能通信时可继续协调。工作站与锁服务隔离，可能触发恢复；与 Petal 隔离，则无法执行块读写。恢复期间不能仅因“旧租约到期”就先把锁交给新用户——日志还必须先处理完成。

## 6. 租约原型的真实漏洞：发出时合法，抵达时过期

**论文 §6 末，PDF 第 7 页；课堂课后问答 86:00–87:58。**

原型在发出 Petal 写之前检查租约还有效，且至少还有 $t_{margin}$ 的余量；取值为 15 秒。问题是 **Petal 接收写时不检查租约**。

假设检查通过后进程暂停，或请求在网络中延迟超过余量。旧租约已到期，系统已经恢复并把锁授给新工作站，旧写此时才抵达，仍可能覆盖新工作站的数据。论文明确说正常条件下余量足够，但不能绝对排除。

论文提出两个未来修补方向，而不是声称已实现：

- 写请求带 `lease_expiration − margin` 到期时间，Petal 拒绝已经过期的写；要求双方时钟误差不超过 margin。
- 锁服务与 Petal 集成，每次写带租约标识，Petal 拒绝失效租约的请求；这一方案不必靠同步时钟。

这可概括为：授权必须在产生不可逆效果的入口被执行，不能只检查发送者本地状态。恢复日志中的块版本比较不会自动拦截正常路径的迟到写，也不能把“多等 15 秒”当作任意网络延迟下的证明。

## 7. 加减服务器与备份：共享日志还带来运维收益

**论文 §7–8，PDF 第 7–8 页。**

新 Frangipani 服务器只需知道 Petal 虚拟磁盘与锁服务位置，取得租约和日志槽后即可工作，不必改动所有其他工作站。退出最好先写回并释放锁，但直接关机也能走故障恢复流程。这里的简便依赖数据和日志本来就在共享存储，而非每个服务器都私藏独占数据。

Petal 提供只读、写时复制快照。直接做快照得到的是 **crash-consistent** 状态：好比所有 Frangipani 同时失电时磁盘可能留下的状态，包含日志，恢复时需要重放各日志。

论文提出增强版备份屏障：所有修改操作持有一个全局共享锁；备份者请求其独占模式。各服务器收到撤销请求后阻止新的修改系统调用，写回全部脏数据，再放掉共享锁。备份者得独占锁后拍快照，再释放，正常操作恢复。

这样得到文件系统层已整理好的快照，挂载时不必日志恢复，可在线找回文件。文章把这描述为可做的小修改／未来工作，不等同于所有备份功能都已交付；当时 Petal 快照仍只读，可写快照也属后续方向。

FAQ 用“虚拟块号、epoch”映射解释 Petal 写时复制的直觉。本次未读它链接的独立 Petal 论文，不把该解释扩展成另一个系统的完整实现评审。

## 8. 实验：什么扩展了，什么没有

**论文 §9，PDF 第 8–12 页；Tables 1–3、Figures 5–9。所有数字都是论文历史实验，不是本次运行结果。**

### 8.1 实验条件与公平比较

七台 Petal 服务器使用 333 MHz DEC Alpha，每台九块 4.3 GB 磁盘；单盘持续约 6 MB/s，机器经 155 Mbit/s ATM 链路连接交换机。整个 Petal 实验配置读约 100 MB/s，复制写约 43 MB/s。论文计划更大测试床，但没有把计划中的约百个 Petal 节点测量当成已完成。

单机对照使用 DIGITAL AdvFS，目标是比较文件系统代码路径，而非硬件成本。Frangipani 背后共享的 Petal 集群与 AdvFS 本地八块磁盘的资源数量不同，不能从表格得出同价性能比较。

标准测试会把延迟写回的成本挤到后续阶段甚至测试结束后，因此作者在每阶段末尾 **unmount**；当时 DIGITAL Unix 的 `sync` 只排队，不保证返回时全部落盘，不能用它作为同样的计时终点。

### 8.2 Tables 1、2：单位是秒，低为好

第 9 页 Table 1 的 Modified Andrew Benchmark 分创建目录、复制源文件、目录状态、扫描文件、编译五阶段。带 NVRAM 时，AdvFS／Frangipani 的编译时间为 27.7／27.8 秒，扫描为 4.8／2.8 秒，复制为 4.3／4.6 秒。不同阶段有快有慢，结论是整体有竞争力，不是 Frangipani 每项都胜出。

Table 2 的 Connectathon 进一步揭示短板：创建文件和目录、属性设置／读取、目录枚举偏慢。例如创建测试 Frangipani Raw／NVR 为 3.11／2.37 秒，AdvFS 为 0.92／0.80 秒。把日志从 128 KB 加倍，Frangipani 时间降至 0.89／0.86 秒，说明回收日志导致的写回压力很重要。

FAQ 进一步猜测大日志让同一目录多次修改被一次写回吸收，即 write absorption；这是合理解释但 FAQ 自己标作猜测，不是本文额外验证的测量。

读测试 5b 看起来 AdvFS 快得多，却存在缓存失效指令未被正确执行的实现现象：测到了缓存读。用真正冷缓存重测 AdvFS 为约 1.80 秒，与 Frangipani 的约 1.8 秒相近。比较前必须确认测的是同一工作。

### 8.3 Table 3：吞吐、CPU 与读前取

第 10 页 Table 3：

| 项目 | Frangipani | AdvFS |
|---|---:|---:|
| 大文件写吞吐 | 15.3 MB/s | 13.3 MB/s |
| 大文件读吞吐 | 10.3 MB/s | 13.2 MB/s |
| 写 CPU 利用率 | 42% | 80% |
| 读 CPU 利用率 | 25% | 50% |

Frangipani 合并成自然对齐的 64 KB 写，达到链路与 UDP/IP 路径上限约 96%。读前取继承 UFS 算法，作者认为它不如 AdvFS 的实现有效；这是改进判断，不是已经完成的新算法结果。

小文件另测：30 个进程读不同的 8 KB 冷文件，吞吐 6.3 MB/s，CPU 成为瓶颈；同条件底层 4 KB raw 读取约 8 MB/s。不能仅因“有缓存”就推导所有小文件负载都快。

### 8.4 Figures 5–7：独立数据与读共享的扩展

- **Figure 5，第 10 页：** 横轴活跃 Frangipani 数，纵轴是**每台机器完成基准的平均时间**，不是总吞吐。各机器用独立数据集；一台到六台时平均时间只增加约 8%，说明这类工作并发增加没有明显共同瓶颈。横轴画到八，不代表已经测了八台。
- **Figure 6，第 10 页：** 多台机器同时读同一组冷文件；纵轴为总读 MB/s，实线与理想线性虚线比较，测得随机器数近线性增长。共享读锁使“同一文件有多个读者”与该实验兼容。
- **Figure 7，第 11 页：** 每台写不同的大文件；总写吞吐在约 43 MB/s 附近趋平，主要是 Petal 网络路径饱和。复制把每份逻辑数据变成两份底层写，不能把读上限直接当写上限。

讲义把大文件 raw 磁盘带宽写为 336 MB/s，但按同时列出的七台、每台九盘、每盘 6 MB/s 简单相乘是 378 MB/s。论文没有用 336 这个数作为系统结果；这里以其明确实测的 Petal 100／43 MB/s 为准，不自行猜测差额来自哪里。

### 8.5 Figures 8、9：锁竞争会让读前取帮倒忙

第 11 页 Figure 8 让一个写者与多个读者竞争同一个大文件。写者不断被要求降级并写回，读者不断失去读锁并使缓存失效。

开启 read-ahead 时，尚未交给应用的预取数据可能已经被失效，读取工作白做；总读吞吐在两个读者后约 2 MB/s 附近停滞。关闭预取后，吞吐随读者增加继续上升。预取是否有效，取决于数据被实际消费前，缓存权限能保留多久。

<form class="rag-reel" id="unused-prefetch" tabindex="-1" aria-labelledby="unused-prefetch-title">
<div class="rag-toolbar">
<strong id="unused-prefetch-title">Figure 8：怎么把更多磁盘读变成更少的有效读？</strong>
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
<figure class="diagram" id="unused-prefetch-full" title="全图 · 计算应用真正取走的数据"><img src="assets/diagrams/unused-prefetch.svg" width="456" height="406" alt="四个块只有第一个交给应用，另三个在撤锁后失效。" /></figure>
<p><strong>计算应用真正取走的数据</strong>构造一轮四块的预取，不对应论文曲线采样值。若读者刚取一块就失去读锁，四分之三的传输白做了。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="unused-prefetch-1" title="1 / 3　把后续块一起取来"><img src="assets/diagrams/unused-prefetch-1.svg" width="456" height="406" alt="四块都已进入读缓存。" /></figure>
<p><strong>把后续块一起取来</strong>读者握有共享锁，假设预取四个等大数据块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="unused-prefetch-2" title="2 / 3　先消费第一块"><img src="assets/diagrams/unused-prefetch-2.svg" width="456" height="406" alt="第一块通过箭头交付应用。" /></figure>
<p><strong>先消费第一块</strong>应用得到第一块。若能持续持锁，后面的读可能省去往返。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="unused-prefetch-3" title="3 / 3　写者插进来"><img src="assets/diagrams/unused-prefetch-3.svg" width="456" height="406" alt="其余三块划掉，有效利用率为四分之一。" /></figure>
<p><strong>写者插进来</strong>写者要独占；读者使缓存失效。后来重新取得读锁时，不能再把那三块当成当前内容。</p>
</div>
</div>
</form>

Figure 9 在关闭预取的条件下比较 8 KB、16 KB、64 KB 的共享数据量。写者需写回的数据越少，读者越快重新取得锁，因此较小数据量曲线更高。整文件锁仍会使整个相关缓存失效，不会因为只写一点就自动变成块级一致性。

§9.4 最后的写／写共享测试更极端：多个写者改同一文件，每次 64 KB，聚合吞吐从单写者约 15 MB/s 降到两人及以上略高于 1 MB/s。即使写不同偏移，整文件锁仍冲突。作者提出可用字节范围／块锁改善不同区域共享，但同一块高频通信式共享仍非目标负载。

## 9. 相关工作与当时尚未完成的方向

**论文 §10–11，PDF 第 12–14 页。**

比较这些系统时，应问“谁管理共享状态、底层存储怎样扩展、谁负责恢复”，而不只问是否也用了锁：

- Universal/Cambridge File Server 也分层，但底层集中在一个机器，接口也不是 Petal 的分布式块盘。
- NFS 是远程文件协议；论文比较其当时的弱缓存语义，不能外推成所有后来 NFS 版本的统一结论。
- AFS／DCE/DFS 擅长广域名字空间与多行政域；Frangipani 擅长统一管理域内共享池。两种尺度可以组合。
- Echo 有日志、复制和一致缓存，但一个 volume 同时由一台服务器管理，CPU 可能成为瓶颈。
- VMS Cluster 同样把文件代码分散在共享盘上，Frangipani 加上可扩展虚拟盘、日志恢复与更广缓存。
- Spiralog 下层支持散布字节的原子修改，使上层更简单，却把更多复杂性推给存储层；论文比较的版本容量／可用性边界不同。
- Calypso/PJFS 的经验提醒共享单日志可能成为瓶颈，整文件锁也不适合高频并发写共享。
- Shillner–Felten 的共享逻辑盘系统采用有序元数据写而非本论文日志，动态配置、冗余及回收能力不同。
- xFS 与本系统目标最接近，但有每文件 manager、日志结构存储、块级锁，恢复和重配置的完成程度也不同。作者明确不作当时尚不公平的性能对比。

结论中的扩展结果止于实验规模：七个 Petal、六个 Frangipani 节点。部署为日常工作系统、更大规模验证、细粒度锁、完善备份均仍是计划。课上把它作为一个思想清楚的历史设计，并不意味着所有原型限制后来都在当前材料中得到解决。

## 10. 对照 FAQ 与后续事务课程

FAQ 从系统边界补了三个容易混淆的问题：

1. **两层日志不同。** Frangipani 记录文件系统元数据操作；Petal 内部日志用于底层状态。FAQ 对 Petal 具体记录内容有明确猜测语气，本次未读独立 Petal 论文，不把这些猜测写成已核实格式。
2. **块锁不是必然优化。** 工程负载常以整文件协作，改成每块一把锁会增加获取和维护开销；只有工作负载能利用块间并行时才可能受益。
3. **Frangipani 不是把 2PC 隐藏起来。** 它把本次操作所需锁和数据带到一个执行服务器，恢复日志则在共享 Petal。经典跨分片事务的锁、数据、日志分布在各参与者，需要共同决定提交；把协调者与参与者复制，是 Spanner 的另一条恢复路径。FAQ 的“复制消除服务器故障担忧”应理解为容忍规定故障范围，不是失去多数后仍保证进展。

与后续事务专题的联系见 [L13 事务](#/c/mit-6.824-2021/lec/lec13?v=notes)、[L14 Spanner](#/c/mit-6.824-2021/lec/lec14?v=materials)；历史文件系统接口不构成本路线固定 2026 实验的 API。

### 迁移题：两个目录放在同一个文件系统，能各自保留一份本机日志吗？

<details><summary>分别考虑“分开写”和“放在本机”</summary>

论文按服务器拆开日志，不是按目录拆。拆开追加并非问题，问题是故障之后谁还能读到它。若所谓本机日志只在一台断电工作站的私盘上，另一台无法接管半途的目录更新。换成 Petal 上按服务器独占、恢复时可接手的日志，还要加上交锁前写回和逐块版本比较，才能免去把所有日志合并排序的要求。

</details>

## 引用与实际阅读范围

- Chandramohan A. Thekkath、Timothy Mann、Edward K. Lee，[*Frangipani: A Scalable Distributed File System*](http://nil.csail.mit.edu/6.824/2021/papers/thekkath-frangipani.pdf)，SOSP 1997。14 页全文、致谢、37 项文献表均已读；没有读文献表对应外链。第 1 页的 ACM 个人／课堂复制条款不能当作公开网站全文翻译授权，因此本页为自主精读。
- 实际页面核验：第 1 页题名、作者与许可；第 2 页 Figures 1–2；第 3 页 Figure 3；第 4 页 Figure 4、地址分配公式与幂指数；第 5 页恢复版本、日志序号与扇区假设；第 7 页租约余量与两种未来修补；第 9 页 Tables 1–2；第 10 页 Table 3、Figures 5–6；第 11 页 Figures 7–9。全部图表的标签、轴、单位与实验含义均已对照。
- MIT 6.824 Spring 2021 [讲义](http://nil.csail.mit.edu/6.824/2021/notes/l-frangipani.txt)、[FAQ](http://nil.csail.mit.edu/6.824/2021/papers/frangipani-faq.txt)，课程自有文本按首页 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名。讲义标题为 2021 Lecture 12，与课表一致；Last-Modified 2021-04-06 20:48 GMT，与授课同日但不能证明未在课后编辑。论文／FAQ HTTP 修改时间分别为 2021-01-22 09:21:43／09:21:42 GMT，是当前快照的服务器信息，不是论文出版时间。
- 课堂完整顺序与问答见[中文译稿](#/c/mit-6.824-2021/lec/lec12?v=draft)；恢复不变量和练习见[课程笔记](#/c/mit-6.824-2021/lec/lec12?v=notes)。来源哈希与审阅记录位于 `sources/p6-lec12/`。
