---
source: Lecture 4 英文自动字幕、官方 l-vm.txt、xv6 book rev1 第 3 章、固定 2020 源码
video: Frans Kaashoek · Page Tables · 93:05
license: 示意图与算例为编者整理；教材、源码和课表板书的署名分列页底。
status: 按 2020 年 Sv39 与 xv6 地址布局推算三级翻译、跨页复制和栈边界，未运行模拟器。
---

# 第 4 讲 · 跨过 0x1fff，下一字节在哪里？

**用户要从 `0x1ffe` 复制 6 字节。已知第一个字节在物理地址 `0x81a00ffe`，能不能从这里一次取完？** 如果你预测最后一个字节是 `0x81a01003`，先看两张相邻的虚拟页分别落在了哪里。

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
.reading .rag-reel :is(.rag-frames,.rag-controls,.rag-toolbar) {overflow-wrap:anywhere}
.rag-frames img {display:block;width:100%;height:auto}
</style>

<form class="rag-reel" id="split-copy" tabindex="-1" aria-labelledby="split-copy-title">
<div class="rag-toolbar">
<strong id="split-copy-title">从 0x1ffe 开始读 6 字节，能只查一次表吗？</strong>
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
<figure class="diagram" id="split-copy-full" title="全图 · 连续的只有上面一排"><img src="assets/diagrams/split-copy.svg" width="480" height="360" alt="两张相邻的虚拟页映射到不相邻的物理页。黄色块放大了页尾与页首，数字是本次需要的字节数。" /></figure>
<p><strong>连续的只有上面一排</strong>两张相邻的虚拟页映射到不相邻的物理页。黄色块放大了页尾与页首，数字是本次需要的字节数。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="split-copy-1" title="1 / 3　先量离页界有多远"><img src="assets/diagrams/split-copy-1.svg" width="480" height="360" alt="按 4 KiB 向下对齐得到 0x1000，偏移为 0xffe。第一页里只剩两个字节，不能直接读取六个。" /></figure>
<p><strong>先量离页界有多远</strong>按 4 KiB 向下对齐得到 0x1000，偏移为 0xffe。第一页里只剩两个字节，不能直接读取六个。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="split-copy-2" title="2 / 3　用第一页的基址"><img src="assets/diagrams/split-copy-2.svg" width="480" height="360" alt="假定查得物理页基址 0x81a00000。加上偏移，先复制到该页末尾，目的缓冲区向前推进 2。" /></figure>
<p><strong>用第一页的基址</strong>假定查得物理页基址 0x81a00000。加上偏移，先复制到该页末尾，目的缓冲区向前推进 2。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="split-copy-3" title="3 / 3　下一页重新翻译"><img src="assets/diagrams/split-copy-3.svg" width="480" height="360" alt="源 VA 变成 0x2000，偏移归零，物理页基址变为 0x80600000。后四个字节来自这里，不是上一物理页的邻居。" /></figure>
<p><strong>下一页重新翻译</strong>源 VA 变成 0x2000，偏移归零，物理页基址变为 0x80600000。后四个字节来自这里，不是上一物理页的邻居。</p>
</div>
</div>
</form>

这次真正的末字节是 `0x80600003`。若第二页根本没有用户映射，`copyin` 会在第二轮返回 −1，第一轮已经写进目的缓冲区的两字节并不会自动撤销。先带着这个反例回到 [09:00 两个程序的同一个地址](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t0540) 和 [21:00 页号与偏移](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t1260)。

## 1. 谁决定 0x1000 属于谁？

| 对象 | 它是什么 | 常见误解 |
|---|---|---|
| 虚拟地址 VA | 当前地址空间中的一个数值名字 | 以为 `0x1000` 在所有进程中指向同一位置 |
| 物理地址 PA | 翻译后送给内存/设备系统的地址 | 以为每个有效 PA 都对应 DRAM |
| 页表 PTE 所在的内存 | 保存映射规则的数据结构 | 把 PTE 的地址与 PTE 指向的数据页地址混为一谈 |

进程 A 和 B 都可以访问 VA `0x1000`，但 A 的页表把它映射到物理页 P，B 的页表把它映射到 Q。只要 A 没有指向 Q 的可用用户映射，A 不能仅靠改变指针数值访问 B 的私有页。

隔离因此依赖两件事一起成立：**内核建立正确映射；用户不能改页表或自行写 `satp`。** 单有一张“翻译表”不自动保证安全。

对照 [06:00 越界写](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t0360)、[15:00 MMU 怎样找表](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t0900)、[18:00 谁有权换表](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t1080)。物理地址到手后，板级硬件才决定它通向 DRAM 还是设备寄存器，见 [54:00 物理地址空间](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t3240) 和 [60:00 设备路由](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t3600)。

## 2. 一次 Sv39 翻译，真正变化的是哪几位？

以 xv6 使用的 4 KiB 页为例：

```text
VA 低 39 位： [ L2:9 ][ L1:9 ][ L0:9 ][ offset:12 ]
                            查表
PA：         [       叶项 PPN:44       ][ offset:12 ]
```

页内偏移不翻译，只随目标页一起移动。因此 VA `0x1234` 与同一页中的 VA `0x1235` 翻译后也相邻。跨过页边界后，下一页的物理位置可以完全不相邻。

<form class="rag-reel" id="walk-bytes" tabindex="-1" aria-labelledby="walk-bytes-title">
<div class="rag-toolbar">
<strong id="walk-bytes-title">索引乘 8、页号乘 4096、偏移原样拼接：各用在哪儿？</strong>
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
<figure class="diagram" id="walk-bytes-full" title="全图 · 追踪一次没有命中 TLB 的读"><img src="assets/diagrams/walk-bytes.svg" width="480" height="360" alt="左列是 PTE 本身所在的物理地址，右列是读出并解码后的页基址。假定各级有效、叶项准许这次访问。" /></figure>
<p><strong>追踪一次没有命中 TLB 的读</strong>左列是 PTE 本身所在的物理地址，右列是读出并解码后的页基址。假定各级有效、叶项准许这次访问。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="walk-bytes-1" title="1 / 4　根表的 1 号槽"><img src="assets/diagrams/walk-bytes-1.svg" width="480" height="360" alt="根页物理基址是 0x81000000。第一个索引为 1，取基址之后 8 字节处的项。解码结果是一张 L1 页表。" /></figure>
<p><strong>根表的 1 号槽</strong>根页物理基址是 0x81000000。第一个索引为 1，取基址之后 8 字节处的项。解码结果是一张 L1 页表。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="walk-bytes-2" title="2 / 4　中间表的 2 号槽"><img src="assets/diagrams/walk-bytes-2.svg" width="480" height="360" alt="新基址已经按页对齐。索引 2 贡献 16 字节，即 0x10；此处解码得到下一张表的基址。" /></figure>
<p><strong>中间表的 2 号槽</strong>新基址已经按页对齐。索引 2 贡献 16 字节，即 0x10；此处解码得到下一张表的基址。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="walk-bytes-3" title="3 / 4　底层表的 3 号槽"><img src="assets/diagrams/walk-bytes-3.svg" width="480" height="360" alt="加 24 字节，即 0x18。这里才是目标页的叶项；检查权限后，取出物理页号并在低端补十二个零。" /></figure>
<p><strong>底层表的 3 号槽</strong>加 24 字节，即 0x18。这里才是目标页的叶项；检查权限后，取出物理页号并在低端补十二个零。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="walk-bytes-4" title="4 / 4　接上最初的偏移"><img src="assets/diagrams/walk-bytes-4.svg" width="480" height="360" alt="目标页基址 0x82345000 加原偏移 0x678，得到 0x82345678。中间页号已经完成选路，不再参与拼接。" /></figure>
<p><strong>接上最初的偏移</strong>目标页基址 0x82345000 加原偏移 0x678，得到 0x82345678。中间页号已经完成选路，不再参与拼接。</p>
</div>
</div>
</form>

### 自己验算一次：三个 9 位字段都不为零

按 `riscv.h:342–345`，每次把所选字段移到最低端，再与 `0x1ff` 做按位与。反过来拼，`(1 << 30) + (2 << 21) + (3 << 12) + 0x678 = 0x40403678`。这也说明为什么不能把十六进制串每隔几位直接切开：9 位不是 4 的整数倍。

| 步骤 | 本次访问的物理地址 | 此处存的值 | 下一步用什么 |
|---|---|---|---|
| 根表 L2 | `0x81000000 + 8` | `0x2048d001` | 指向 L1 的 `0x81234000` |
| L1 | `0x81234000 + 16` | `0x20515801` | 指向 L0 的 `0x81456000` |
| L0 | `0x81456000 + 24` | `0x208d1417` | 指向数据页 `0x82345000` |
| 读数据 | `0x82345000 + 0x678` | 取决于程序写入的内容 | 不再把它当 PTE 解码 |

表中用的是首次访问前的自拟编码，假定硬件可按需更新 A/D。`PTE2PA` 先右移 **10** 位去掉标志区，再左移 **12** 位还原对齐的页基址。`0x17 = V|R|W|U`，因此这次用户读允许，取指却不允许。此例不含大页；若根物理页号是 `0x81000`，xv6 用 Sv39 模式、ASID 0 构造的 `satp` 是 `0x8000000000081000`，也不是根页字节地址。

### 位数核对表

| 量 | 本讲数值 | 由来 |
|---|---:|---|
| 页大小 | 4096 字节 | $2^{12}$ |
| PTE 大小 | 8 字节 | 64 位 |
| 一页页表项数 | 512 | $4096/8=2^9$ |
| 虚拟页号字段 | 27 位 | $9+9+9$ |
| Sv39 有效地址容量 | 512 GiB | $2^{39}$ 字节，规范地址分低/高两个区间 |
| xv6 低半区上界 `MAXVA` | 256 GiB | $2^{38}$，最高地址不含上界 |
| PPN | 44 位 | PTE 的位 53–10 |
| PA 格式宽度 | 56 位 | $44+12$，不代表实际装了这么多 RAM |

**高 25 位不是任意垃圾。** Sv39 要求它们等于位 38；xv6 只用位 38 为 0 的低半区。教材与课堂用“不使用高 25 位”简化说明时，要补上这个约束。

### 为什么是树，而不是大数组？

逻辑单级表需要 $2^{27}$ 项，每项 8 字节，即 **1 GiB/进程**。一个只用一页数据的小程序也承担这个代价，不合理。

三级表只为存在映射的分支分配页表页。若只映射 VA 0 所在的一页，管理结构需要根、中间、底层各一页，总共 **12 KiB**；数据页另外占 4 KiB。

每层单个表项所覆盖的虚拟范围依次是：

- L2 一项覆盖 $512\times512\times4096=1$ GiB。
- L1 一项覆盖 $512\times4096=2$ MiB。
- L0 一项覆盖 4 KiB。

“覆盖”表示这条分支有能力描述多大范围，不表示已经为它分配相应数量的数据页。多级页表的收益是**不用的子树可以不存在**。

<form class="rag-reel" id="sparse-cost" tabindex="-1" aria-labelledby="sparse-cost-title">
<div class="rag-toolbar">
<strong id="sparse-cost-title">三个页表页够用多久？</strong>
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
<figure class="diagram" id="sparse-cost-full" title="全图 · 只数真正出现的表页"><img src="assets/diagrams/sparse-cost.svg" width="480" height="360" alt="每个方框是一整页表，框内数字是通往它的上一级索引。右侧圆点各是一张独立数据页。仅计算这四处映射。" /></figure>
<p><strong>只数真正出现的表页</strong>每个方框是一整页表，框内数字是通往它的上一级索引。右侧圆点各是一张独立数据页。仅计算这四处映射。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sparse-cost-1" title="1 / 4　从空树开始映射 0"><img src="assets/diagrams/sparse-cost-1.svg" width="480" height="360" alt="根表、根的第 0 个分支、下一级的第 0 个分支共三张表页。L0 的第 0 个槽指向第一张数据页。" /></figure>
<p><strong>从空树开始映射 0</strong>根表、根的第 0 个分支、下一级的第 0 个分支共三张表页。L0 的第 0 个槽指向第一张数据页。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sparse-cost-2" title="2 / 4　加入 VA 4096"><img src="assets/diagrams/sparse-cost-2.svg" width="480" height="360" alt="只有最低 9 位索引从 0 变成 1。原来的 L0 表还有空位，所以只加一张数据页。" /></figure>
<p><strong>加入 VA 4096</strong>只有最低 9 位索引从 0 变成 1。原来的 L0 表还有空位，所以只加一张数据页。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sparse-cost-3" title="3 / 4　加入 VA 0x200000"><img src="assets/diagrams/sparse-cost-3.svg" width="480" height="360" alt="此时索引是 0、1、0。仍复用根的第 0 条分支，但这张 L1 表的第 1 项需要一张新的 L0 表。" /></figure>
<p><strong>加入 VA 0x200000</strong>此时索引是 0、1、0。仍复用根的第 0 条分支，但这张 L1 表的第 1 项需要一张新的 L0 表。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sparse-cost-4" title="4 / 4　加入 VA 0x40000000"><img src="assets/diagrams/sparse-cost-4.svg" width="480" height="360" alt="索引是 1、0、0，根换了分支。新增一张 L1 和一张 L0，合计六张表页，不能把跨度 1 GiB 都算成占用。" /></figure>
<p><strong>加入 VA 0x40000000</strong>索引是 1、0、0，根换了分支。新增一张 L1 和一张 L0，合计六张表页，不能把跨度 1 GiB 都算成占用。</p>
</div>
</div>
</form>

对只装 4 KiB 叶项、没有残留空表的非空树，记 `N₂` 为实际用到的不同 L2 索引数，`N₂₁` 为不同 `(L2,L1)` 前缀数。表页数就是 **1 + N₂ + N₂₁**。图中依次为 `1 + 2 + 3 = 6`；若四个数据页全在同一 2 MiB 区间，就只需 `1 + 1 + 1 = 3`。真正决定成本的是前缀共享程度。对照 [30:00 单级表的代价](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t1800)、[33:00 三张表页](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t1980)、[90:00 课后对稀疏树的追问](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t5400)，再看[教材图 3.1、3.2](#/c/mit-6.s081-2020/lec/lec04?v=materials)的逻辑数组和实际树。

## 3. 追一次 UART 映射，比背三个层级更有效

课堂设备地址为 `UART0 = 0x10000000`，内核让它恒等映射到同一个 PA。

用 `PX(level, va)` 的定义手算：

$$
L2=(VA\gg30)\mathbin{\&}511=0
$$
$$
L1=(VA\gg21)\mathbin{\&}511=128,
\qquad L0=(VA\gg12)\mathbin{\&}511=0
$$

所以路径是根表第 0 项 → 中间表第 128 项 → 底层表第 0 项。课堂打印恰好显示这一条路径，叶项 `flags=0x7` 即 `V|R|W`。对照 [72:00 构造 UART 映射](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t4320) 和 [75:00 打印标志](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t4500)。把 `0x10000000` 右移 12 再左移 10，得到 `0x04000000`；初建叶项为 `0x04000007`。上两级的 `flags=1` 是合法分支，不是“允许读写的空白页”。

每一级要分清两次操作：

1. 由非叶 PTE 的 PPN 计算下一层页表基址：`PPN << 12`。
2. 在那张表里按当前 9 位索引选 PTE；一个 PTE 占 8 字节。

**中间层绝不能加 VA 的页内偏移。** 该偏移只在最终数据页内使用。三个 PPN 也不会共同拼成一个数据页号；前两个指向页表，最后一个才指向目标页。

### 如果我把 UART 的地址直接交给用户程序呢？

<form class="rag-reel" id="permission-gates" tabindex="-1" aria-labelledby="permission-gates-title">
<div class="rag-toolbar">
<strong id="permission-gates-title">同一张有效叶项，为什么能取指却不能写？</strong>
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
<figure class="diagram" id="permission-gates-full" title="全图 · 每行是一次独立判断"><img src="assets/diagrams/permission-gates.svg" width="480" height="360" alt="按逻辑条件从左向右读，不表示硬件内部流水顺序。上两行是一张自拟用户代码页，下两行是这版 xv6 的两类栈保护页。" /></figure>
<p><strong>每行是一次独立判断</strong>按逻辑条件从左向右读，不表示硬件内部流水顺序。上两行是一张自拟用户代码页，下两行是这版 xv6 的两类栈保护页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="permission-gates-1" title="1 / 4　取指经过三道检查"><img src="assets/diagrams/permission-gates-1.svg" width="480" height="360" alt="用户代码页有效且 U 为 1，设置 X 允许取指。这里假定地址规范、上级表项合法，且不考虑其他物理访问限制。" /></figure>
<p><strong>取指经过三道检查</strong>用户代码页有效且 U 为 1，设置 X 允许取指。这里假定地址规范、上级表项合法，且不考虑其他物理访问限制。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="permission-gates-2" title="2 / 4　改为用户写入"><img src="assets/diagrams/permission-gates-2.svg" width="480" height="360" alt="仍是刚才那一页。W 为 0，所以即使读和执行都允许，用户 store 也会产生页故障。" /></figure>
<p><strong>改为用户写入</strong>仍是刚才那一页。W 为 0，所以即使读和执行都允许，用户 store 也会产生页故障。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="permission-gates-3" title="3 / 4　换成用户栈下方那一页"><img src="assets/diagrams/permission-gates-3.svg" width="480" height="360" alt="exec 先分配物理页，再清 U。有效位还在，但 U 模式在这里无权读取；物理页没有消失。" /></figure>
<p><strong>换成用户栈下方那一页</strong>exec 先分配物理页，再清 U。有效位还在，但 U 模式在这里无权读取；物理页没有消失。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="permission-gates-4" title="4 / 4　换成内核栈下方的空洞"><img src="assets/diagrams/permission-gates-4.svg" width="480" height="360" alt="用内核页表查这个保护区时没有有效映射。即使处于 S 模式也不能凭空通过这次翻译。" /></figure>
<p><strong>换成内核栈下方的空洞</strong>用内核页表查这个保护区时没有有效映射。即使处于 S 模式也不能凭空通过这次翻译。</p>
</div>
</div>
</form>

就算把这条内核叶项原样摆到用户页表，它也没有 `PTE_U`。现实中还要先问用户页表有没有这条路径。反过来，`V=1,U=1` 也不是读写执行的通行证。

- **先辨认表项类型。** `V=0` 的无效项或 `R=0,W=1` 的保留组合不能拿来翻译。合法项中，`R=X=0` 表示下级表，走到 L0 还没有叶项也会失败；`R=1` 或 `X=1` 才可能是叶项。高层叶项有额外物理对齐条件，不能套用上面的普通 4 KiB 算法。
- **再检查模式和操作。** U 模式需要 U；取指看 X，写看 W，普通读看 R（这里按 `MXR=0`）。S 模式也不能执行 U 页上的代码；经用户映射读写 U 页还受 `SUM` 等约束。图里的检查是逻辑条件，不是对硬件时序的猜测。
- **辨别故障地址。** 对本例的用户写保护故障，查看 `scause` 区分取指、读、写页故障（分别为 12、13、15），用 `sepc` 找触发指令，在平台提供相应值时用 `stval` 找故障 VA。不要把存储指令自身的 PC 当作它想写的地址。

回看 [36:00 各权限位](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t2160) 和 [39:00 页表本身为什么用 PA](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t2340)。图中只读可执行的用户代码页是为了比较权限而假设的，**不是这版 `uvmalloc` 的默认值**。

## 4. 软件 walk 和硬件翻译不是同一个调用

| 场景 | 谁做 | 返回/产生什么 |
|---|---|---|
| 用户 load/store、取指 | 硬件 MMU/TLB | 物理访问，或异常 |
| 建立/检查映射 | 内核 `walk` | 最底层某个 PTE 的**地址**，或空指针 |
| 找用户页的物理基址 | 内核 `walkaddr` | 检查 V/U 后取出的 PA 页基址，或 0 |
| 写入一段映射 | 内核 `mappages` | 修改 PTE；不分配目标数据页本身 |

`walk(..., alloc=1)` 可以创建缺失的**中间页表页**，不是承诺为用户分配数据页。即便它成功返回一个 PTE 指针，这个叶项也可能尚未有效，正等着 `mappages` 填写。

<form class="rag-reel" id="slot-or-page" tabindex="-1" aria-labelledby="slot-or-page-title">
<div class="rag-toolbar">
<strong id="slot-or-page-title">walk 返回成功，为什么访问还会失败？</strong>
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
<figure class="diagram" id="slot-or-page-full" title="全图 · 先区分“有这个格子”和“格里有映射”"><img src="assets/diagrams/slot-or-page.svg" width="480" height="360" alt="假设图中只显示每张表开头三个槽。上级有效项指向新表；最右侧只有填写叶项后，才指向已有的数据页。" /></figure>
<p><strong>先区分“有这个格子”和“格里有映射”</strong>假设图中只显示每张表开头三个槽。上级有效项指向新表；最右侧只有填写叶项后，才指向已有的数据页。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="slot-or-page-1" title="1 / 4　只查，不建"><img src="assets/diagrams/slot-or-page-1.svg" width="480" height="360" alt="空根表的第 0 项无效。walk 的 alloc 为 0 就在这里停下，连叶槽的位置都没有。" /></figure>
<p><strong>只查，不建</strong>空根表的第 0 项无效。walk 的 alloc 为 0 就在这里停下，连叶槽的位置都没有。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="slot-or-page-2" title="2 / 4　允许创建路径"><img src="assets/diagrams/slot-or-page-2.svg" width="480" height="360" alt="换成 alloc 为 1。分配一页并清零，编码它的物理页号，根的第 0 项只置 V，指向下级表。" /></figure>
<p><strong>允许创建路径</strong>换成 alloc 为 1。分配一页并清零，编码它的物理页号，根的第 0 项只置 V，指向下级表。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="slot-or-page-3" title="3 / 4　指针非空，叶项仍空"><img src="assets/diagrams/slot-or-page-3.svg" width="480" height="360" alt="同法再建一张 L0 表。walk 返回第 1 个叶槽的地址，这时读取槽内容仍得到 0。硬件不能据此访问数据。" /></figure>
<p><strong>指针非空，叶项仍空</strong>同法再建一张 L0 表。walk 返回第 1 个叶槽的地址，这时读取槽内容仍得到 0。硬件不能据此访问数据。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="slot-or-page-4" title="4 / 4　由调用者填写叶项"><img src="assets/diagrams/slot-or-page-4.svg" width="480" height="360" alt="mappages 把传进来的目标 PA 编码到槽中，合上权限和 V。上两次分配都为了页表，并没有替调用者分配目标页。" /></figure>
<p><strong>由调用者填写叶项</strong>mappages 把传进来的目标 PA 编码到槽中，合上权限和 V。上两次分配都为了页表，并没有替调用者分配目标页。</p>
</div>
</div>
</form>

硬件走到无效项则产生 page fault，不会自己调用 `kalloc`。是否分配内存、恢复指令或者终止进程，是内核异常处理策略。

另一个问题是 `copyin/copyout`：内核正在用内核页表，用户传来的 VA 不一定在这张表中有正确映射。因此代码用用户页表找 PA，再通过内核的直接映射访问同一物理内存。它没有把用户整数强制转换成指针后直接解引用。

回到开头的 6 字节：`vm.c:380–399` 中每轮取 `min(还要复制的字节数, 4096 − 本页偏移)`。地址 `0x1ffe` 先给出 `min(6,2)=2`，再对 `0x2000` 取得 `min(4,4096)=4`。这里有两次软件页表查询，而不是一条跨页 CPU 指令的硬件时序。

**不能拿 `walkaddr` 当完整权限模拟器。** 该快照查范围、路径、V 和 U，不用 R/W/X 检查这次具体操作；`copyout` 通过内核的可写直接映射写数据，不能据它成功断言用户 store 也获准。`walk` 自身遇 `va >= MAXVA` 会 panic，`walkaddr` 则提前返回 0。对照 [48:00 软件走表的用途](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t2880)、[81:00 返回的是哪个槽](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t4860)、[84:00 缺表时怎么办](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t5040)、[87:00 把 PA 当指针](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t5220) 与[教材 §3.5 的分配器](#/c/mit-6.s081-2020/lec/lec04?v=materials&section=free-page)。

## 5. 恒等映射不是关闭 MMU

开启分页后，即使指针数值来自一个 PTE 的 PA，内核普通访存仍会把它当作 VA 翻译。xv6 能直接解引用这个数值，是因为在 RAM 的直接映射范围中有：

$$
\operatorname{translate}_{kernel}(x)=x
$$

这条等式只对已经建立恒等映射的范围成立，不对任意 64 位整数成立，也不对内核高地址栈成立。

### 启动的关键瞬间

`kvminit` 把树建立在内存中，`kvminithart` 才写入编码后的 `satp` 并执行 `sfence.vma`。写 `satp` 后连下一条指令的取址也改用新页表，内核代码恒等映射使它仍取到正确指令。

TLB 缓存可能仍包含旧翻译，所以**改内存里的 PTE**与**使处理器不再使用旧翻译**是两件事。不能把重写 `satp` 当作自动完成全部刷新。[42:00 走表代价](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t2520)、[45:00 旧翻译](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t2700) 与 [78:00 切表后的下一条指令](#/c/mit-6.s081-2020/lec/lec04?v=draft&section=t4680)分别回答性能、一致性和取指连续性。

<form class="rag-reel" id="tlb-lifetime" tabindex="-1" aria-labelledby="tlb-lifetime-title">
<div class="rag-toolbar">
<strong id="tlb-lifetime-title">PTE 已经指向 Q，处理器为何还可能使用 P？</strong>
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
<figure class="diagram" id="tlb-lifetime-full" title="全图 · 页表和翻译缓存是两个现场"><img src="assets/diagrams/tlb-lifetime.svg" width="480" height="360" alt="红色虚线是应当淘汰的旧路径。图只讨论一个 hart 的普通映射，不表示 sfence.vma 自动处理了其他 hart。" /></figure>
<p><strong>页表和翻译缓存是两个现场</strong>红色虚线是应当淘汰的旧路径。图只讨论一个 hart 的普通映射，不表示 sfence.vma 自动处理了其他 hart。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="tlb-lifetime-1" title="1 / 4　先填入旧翻译"><img src="assets/diagrams/tlb-lifetime-1.svg" width="480" height="360" alt="v 最初映射到 P。硬件走表后缓存这条翻译，后续访问可能直接查到 P。" /></figure>
<p><strong>先填入旧翻译</strong>v 最初映射到 P。硬件走表后缓存这条翻译，后续访问可能直接查到 P。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="tlb-lifetime-2" title="2 / 4　只改内存页表"><img src="assets/diagrams/tlb-lifetime-2.svg" width="480" height="360" alt="内核把叶项改为 Q。若缺少所需同步，TLB 仍可能给出 P。此时若把 P 交给别人，旧访问可能破坏新主人的数据。" /></figure>
<p><strong>只改内存页表</strong>内核把叶项改为 Q。若缺少所需同步，TLB 仍可能给出 P。此时若把 P 交给别人，旧访问可能破坏新主人的数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="tlb-lifetime-3" title="3 / 4　执行本核所需的同步"><img src="assets/diagrams/tlb-lifetime-3.svg" width="480" height="360" alt="本例采用全范围 sfence.vma。旧翻译失效，之后再访问 v 时可以从页表取得 Q；不是栅栏主动替每个地址走表。" /></figure>
<p><strong>执行本核所需的同步</strong>本例采用全范围 sfence.vma。旧翻译失效，之后再访问 v 时可以从页表取得 Q；不是栅栏主动替每个地址走表。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="tlb-lifetime-4" title="4 / 4　重新缓存后"><img src="assets/diagrams/tlb-lifetime-4.svg" width="480" height="360" alt="现在同一地址可命中新翻译，落到 Q。需要保护的是旧翻译的整个有效期，并不只是写 PTE 的那一刻。" /></figure>
<p><strong>重新缓存后</strong>现在同一地址可命中新翻译，落到 Q。需要保护的是旧翻译的整个有效期，并不只是写 PTE 的那一刻。</p>
</div>
</div>
</form>

这里以普通的映射更换说明风险，不声称课堂现场做过 P→Q 改写。该版 `vm.c:53–57` 写入 `satp` 后执行本地 `sfence.vma`，`trampoline.S` 的两次换表路径也有相应指令。若别的 hart 也能沿旧路径使用该页，就得另行协调它们，在安全前不能把旧页随便交给别人。一次 TLB 未命中可能触发走表，**不等于**一次 page fault。

### 内核映射的三个用途

| 安排 | 获得什么 | 代价/限制 |
|---|---|---|
| RAM 与设备直接映射 | PA 数值可方便地作为内核 VA 使用 | 必须明确哪些范围真实存在并已映射 |
| 代码 RX、数据 RW | 捕获写代码或从数据执行等错误 | 权限仍须正确维护 |
| 高地址内核栈 + 无效保护页 | 越界时更可能立即 fault | 不能把高地址栈 VA 当作同数值 PA |

Trampoline 同一物理页还拥有高地址映射和直接映射；映射多个别名并不复制物理内容。其进出陷阱用途留到后续课程。

## 6. 对照 2020 版本，避免被图里的旧细节带偏

完整教材译文保留原图，并在相应位置解释差异。这里给出做题和读代码时应采用的结论：

| 问题 | 2020 固定源码中的事实 | 精读位置 |
|---|---|---|
| RAM 管理上界 | `0x80000000 + 128 MiB = 0x88000000` | 课程资料 §3.2；原图写 `0x86400000` |
| 普通用户页权限 | 此版 `uvmalloc` 使用 R/W/X/U，`mappages` 加 V | 课程资料 §3.6 |
| 用户栈保护页 | 已分配物理页，清 U；并非清 V | 课程资料 §3.6 |
| 内核栈保护页 | 不建立有效映射 | 课程资料 §3.2 |
| 初始 argc/argv | `a0`/`a1` 传入，栈保存参数字符串和指针数组 | 课程资料 §3.6、§3.8；原图有旧式栈槽 |
| `etext` 与 `end` | 前者是代码结束边界，后者是内核映像之后的位置 | 课程资料 §3.3、§3.5 |
| Sv39 大页 | 2 MiB 或 1 GiB；基础页 4 KiB | 课程资料 §3.9 |

**映射不是分配。** 内核把直到 `PHYSTOP` 的 RAM 直接映射后，空闲页仍然可以留在 `kalloc` 链表中。映射只使它们可寻址，不代表全都成了内核专用对象或已经给了用户。

## 7. 指定阅读补足了什么？

正式视频在内核页表启用处收束，余下部分是课后问答。官方提纲中的完整用户页表创建、`sbrk` 和 `exec` 没有逐项演示，按教材阅读：

- **§3.4–3.5：** 物理页分配器把 `struct run` 放在空闲页本身，避免另找内存管理空闲内存。
- **§3.6–3.7：** 用户页表与内存增长；`sbrk` 的字节级接口落到整页分配，`proc->sz` 与已分配页数不是同一数量。
- **§3.8：**`exec` 先建立新页表、装入 ELF、设置栈，确认全部成功后才替换旧映像。这个顺序保证失败时仍有原程序可以接收 -1。
- **§3.9–3.10：** 真实系统的布局、大页、分配器权衡，以及六道完整习题。

从[两次 sbrk(1) 的不同结果](#/c/mit-6.s081-2020/lec/lec04?v=materials&section=break-edge)和[图 3.4 的初始栈复算](#/c/mit-6.s081-2020/lec/lec04?v=materials&section=image-stack)检验这些结论。要做实验请另读 [Lab pgtbl 原题](#/c/mit-6.s081-2020/lab/pgtbl?v=zh)，不要把课堂里的 `vmprint` 当作起点代码已有的功能。

## 自测：能否说明“为什么”？

<details><summary>只有一个用户数据页，为什么可能已经用了四个物理页？</summary>

限定只考虑该映射、且不计 trapframe/trampoline 等其他结构：数据页 1 页，三级页表路径各 1 页，共 4 页。不能把三个页表页当成用户数据页，也不能把这个最小示例当作实际 xv6 进程的完整占用。

</details>

<details><summary>walk 返回非空，就说明用户可以读该地址吗？</summary>

不说明。非空只说明找到了叶项槽位；还要看 V、U 与相应访问权限。`walk` 返回的是 PTE 地址，不是“访问已经获准”的证明。

</details>

<details><summary>内核栈 VA 很高，是否意味着机器必须装同样大的 RAM？</summary>

不需要。高 VA 可以映射到低处某个已分配物理页。地址空间是命名范围，实际 RAM 占用由真正分配的物理页决定。

</details>

<details><summary>把叶项 PA 改了，为什么程序仍可能访问旧页？</summary>

CPU 可能命中旧 TLB 翻译。必须按平台要求使旧翻译失效；本版用 `sfence.vma`。当前 hart 的刷新也不等于其他 hart 自动刷新。

</details>

<details><summary>sbrk(1) 是否必然多分配一页？</summary>

不一定。若原大小尚未到当前已分配页的边界，增加一个字节可能不需要新页；若越过页边界，需要分配新数据页，并可能需要新页表页。应结合调用前的 `sz` 与页表检查，不只看参数 1。

</details>

<details><summary>为什么 exec 不能先释放旧页表，省出内存再创建新映像？</summary>

如果中途读取 ELF、分配或复制参数失败，就失去了返回原程序的环境。此版采用先准备、后替换的顺序，失败时释放新映像，保留旧映像。

</details>

<details><summary>把算例的 0x40403678 改成 0x40404678，三级访问有哪些确定变化？</summary>

L2 和 L1 不变，L0 索引从 3 增成 4，读叶槽的地址加 8 到 `0x81456020`。偏移仍是 `0x678`。没有该槽的内容，就不知道目标页是否存在，更不知道 PA。

</details>

<details><summary>若开头 6 字节复制的第二页仅清掉 U 位，成功还是失败？</summary>

第一轮仍能复制两个字节。第二轮 `walkaddr` 拒绝 U 为 0 的页，`copyin` 返回 −1。不能假设接收区还是调用前的内容，也不能根据返回码误认发生了硬件页故障。

</details>

## 来源与覆盖

- [中文译稿](#/c/mit-6.s081-2020/lec/lec04?v=draft)：93:05 视频字幕全读后的自主译述，含课后问答；真实截图只放该页。未逐句听音。
- [课程资料](#/c/mit-6.s081-2020/lec/lec04?v=materials)：xv6 rev1 第 3 章导言、§3.1–3.10 全文中文译文，含原图、六道习题与版本校注。
- MIT 6.S081 Fall 2020，[官方课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)、[课堂提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm.txt)、[课堂板书存档](https://pdos.csail.mit.edu/6.S081/2020/lec/l-vm-boards.pdf)。提纲作为核对来源，不重复翻译；其中 `walkpgdir`、`PTE_P` 等旧术语不沿用到 RISC-V 实现。
- [xv6 源码固定提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，2020 参考快照，核对 `vm.c`、`memlayout.h`、`riscv.h`、`kalloc.c`、`exec.c`、`proc.c`。没有把后来版本的权限或函数签名套回本学期。
- [教材 rev1 第 3 章](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)采用 MIT 许可，全文见课程资料。课程网站为 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。Sv39 的规范地址、权限和栅栏条件可与 [RISC-V 特权规范的 S 模式章节](https://docs.riscv.org/reference/isa/priv/supervisor.html)对读；这里不把新扩展套到 2020 快照。分步图及跨页、稀疏树、非恒等映射等算例为编者绘制和推导，非实测、非特定实验分支。未运行 xv6、GDB 或实验。
