---
source: Frans Kaashoek，MIT 6.S081 Fall 2020 LEC 14；rev1 文件系统非日志部分及固定源码 e23d53f
video: File Systems · 85:38
license: 编者中文笔记与机制图；教材 MIT 许可见课程资料，课堂实拍按授权用于个人非商业学习。
status: 块号、目录与打开文件的例子按不同生命周期推演，不是磁盘轨迹复现。
---

# 第 14 讲 · 写了三个字节，为什么会出现十一条块记录？

`echo hi > x`，假设 `x` 还不存在。你也许会猜：写入 `h`、`i` 和换行，所以盘上改三次。课堂打印的却是：

```text
33  33  46  32  33
45  595 595 33
595 33
```

先别给两个 595 分配两个字母。要想解释这张单子，得先弄清三件事：**名字放在哪里，文件里的偏移怎么变成盘块号，两个线程为什么不能各拿一份块副本。** 下面沿一个普通文件走到块缓存，最后回到这 11 条记录。打印位置在 `log_write`，它不是硬件的物理写入记录。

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

## 1. 文件名消失以后，还能找到原来的字节吗？

[09:00 从 open 推断状态](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t0540) · [12:00 删掉名字后仍可写](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t0720) · [15:00 硬链接](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t0900) · [资料 §8.8、§8.13–8.14](#/c/mit-6.s081-2020/lec/lec14?v=materials)

从一个更短的问题开始。只有 `x` 这个名字，`open` 得 fd 3，再 `dup` 得 fd 4。现在 `unlink("x")`，再向 4 写数据。这需要重新查根目录里的 `x` 吗？

<form class="rag-reel" id="unlink-open" tabindex="-1" aria-labelledby="unlink-open-title">
<div class="rag-toolbar">
<strong id="unlink-open-title">删掉唯一名字，为什么已有 fd 仍然能读？</strong>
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
<figure class="diagram" id="unlink-open-full" title="全图 · 沿仍然存在的边走"><img src="assets/diagrams/unlink-open.svg" width="480" height="380" alt="只取普通文件 18，没有其他名字或临时引用。橙色是打开路径，蓝色是目录路径，它们有不同的寿命。" /></figure>
<p><strong>沿仍然存在的边走</strong>只取普通文件 18，没有其他名字或临时引用。橙色是打开路径，蓝色是目录路径，它们有不同的寿命。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="unlink-open-1" title="1 / 4　打开 x"><img src="assets/diagrams/unlink-open-1.svg" width="480" height="380" alt="名字已存在，open 新建一个打开文件对象，把返回的 fd 3 接到它。这个对象持有 inode 的一份内存引用。" /></figure>
<p><strong>打开 x</strong>名字已存在，open 新建一个打开文件对象，把返回的 fd 3 接到它。这个对象持有 inode 的一份内存引用。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="unlink-open-2" title="2 / 4　复制描述符"><img src="assets/diagrams/unlink-open-2.svg" width="480" height="380" alt="dup 再给一个槽 4。增加的是打开文件对象的 ref；它仍只用一个 ip 指针持有 inode。" /></figure>
<p><strong>复制描述符</strong>dup 再给一个槽 4。增加的是打开文件对象的 ref；它仍只用一个 ip 指针持有 inode。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="unlink-open-3" title="3 / 4　删除最后的名字"><img src="assets/diagrams/unlink-open-3.svg" width="480" height="380" alt="unlink 使 nlink 归零。重新按名字找不到旧对象，但已有 fd 仍沿打开路径到达它。" /></figure>
<p><strong>删除最后的名字</strong>unlink 使 nlink 归零。重新按名字找不到旧对象，但已有 fd 仍沿打开路径到达它。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="unlink-open-4" title="4 / 4　顺次关闭两个 fd"><img src="assets/diagrams/unlink-open-4.svg" width="480" height="380" alt="第一个 close 使打开对象少一份引用。最后一个 close 才放下 ip；没有其他持有者时可以截断、回收。" /></figure>
<p><strong>顺次关闭两个 fd</strong>第一个 close 使打开对象少一份引用。最后一个 close 才放下 ip；没有其他持有者时可以截断、回收。</p>
</div>
</div>
</form>

| 哪种“文件”？ | 实际怎样定位 | 什么时候不再需要它？ |
|---|---|---|
| 目录项 | 当前目录内容中的 `name → inum` | 删除这个名字时清槽 |
| 磁盘 inode | 按设备和 inode 编号定位槽；含 `type/nlink/size/addrs` | 普通文件的最后名字和内存使用者都消失后可回收 |
| 内存 inode | `dev/inum` 标识，另有 `ref/lock/valid` 与磁盘字段的副本 | `iget/idup` 取得，`iput` 放下；无引用后可复用 |
| 打开文件对象 | `struct file` 保存模式、`ip`、偏移 `off` | `filealloc/filedup/fileclose` 维护 `file.ref` |

fd 还在这四层之外，只是当前进程 `ofile[]` 的索引。`link` 多一个名字，`dup` 或 `fork` 能多一份指向同一打开对象的引用，独立 `open` 另建一个打开对象。`inode.ref` 还可能包括当前目录、查找和 `exec` 的临时引用；它不是进程数，也不能从 `nlink` 推出来。目录另有规则，例如创建子目录会为 `..` 增加父目录的链接计数，却不为新目录自己的 `.` 再加一次。

<details><summary>把名字路径与打开路径并排看</summary>

![名字路径与打开路径汇合到 inode](assets/identity.svg)

文件系统通过目录项找 inode，应用也能沿已有 fd 找到同一对象。图中计数分属于不同层。

</details>

**做一次有区分力的读。** 文件内容是 `abcd`，在 unlink 前把它独立打开两次为 F、G，再给 F 做一个别名 H。F 先读两字节得 `ab`；接着 H 读一字节得 `c`，G 读一字节仍得 `a`。若 `x` 被删除后又被别人创建成新文件，旧 fd 也不会自动转向同名新对象。

## 2. 从编号 18 到偏移 8000，要换几次单位？

[21:00 sector 和 block](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t1260) · [27:00 课堂磁盘布局](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t1620) · [30:00 inode 编号换算](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t1800) · [42:00 偏移 8000](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t2520)

xv6 把盘看成块数组；该版 `BSIZE=1024`，`virtio_disk_rw` 用 `blockno × (BSIZE/512)` 算起始扇区。盘块 595 对应扇区 1190 和 1191。设备可以异步完成请求，调用线程在等待期间把 CPU 交出去；同步返回的一次 `bread` 不等于设备立即完成，更不保证每次都访问硬件。

| 课堂镜像中的块号 | 内容 | 用这个范围能推断什么？ |
|---|---|---|
| 0、1 | 引导保留、超级块 | `-kernel` 让 QEMU 直接加载内核，不能由块 0 推断内核放进了这个镜像 |
| 2–31 | 日志区域 | 共 30 块，本讲只用其边界 |
| 32–44 | 磁盘 inode 区 | 每个 64 字节，每块 16 个；13 块可容纳 200 个槽 |
| 45 | 位图 | 每位对应一个盘块，包括已占用的元数据块 |
| 46–999 | 数据区 | 共 954 块，还要容纳目录内容、间接块和初始程序 |

这些是课堂的 **1000 块镜像**，不是所有 xv6 变体的常数。实际计算读超级块中的 `inodestart`、`bmapstart` 等字段。`dinode` 的 4 个 short、1 个 uint、13 个 uint 地址合计 $8+4+52=64$ 字节。inode 18 这个例子落在块 $32+\lfloor18/16\rfloor=33$，块内起点 $(18\bmod16)\times64=128$ 字节。10 仍在块 32，17 已在 33。**盘上 `dinode` 自己不再存一个编号**，编号由位置给出；[84:00 的宽度追问](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t5040)针对的是 `dirent.inum` 为 16 位而内存 `inode.inum` 为 32 位。

找到 inode 后，还要把文件字节偏移 $o$ 拆成逻辑块和块内字节：

$$q=\lfloor o/1024\rfloor,\qquad r=o\bmod1024.$$

课堂的 $8000=7\times1024+832$，查 `addrs[7]` 得到真正的盘块号，再取偏移 832。**不是读磁盘块 7**。若一段读取恰好从第 12 个直接块的最后一字节开始呢？

<form class="rag-reel" id="direct-boundary" tabindex="-1" aria-labelledby="direct-boundary-title">
<div class="rag-toolbar">
<strong id="direct-boundary-title">偏移 12287 开始读 4 字节，会经过哪些块？</strong>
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
<figure class="diagram" id="direct-boundary-full" title="全图 · 按文件坐标切成两段"><img src="assets/diagrams/direct-boundary.svg" width="480" height="394" alt="假设文件足够长，直接槽 11 指向 90，间接入口指向 300，它的首项为 77。上面只画边界附近八个字节。" /></figure>
<p><strong>按文件坐标切成两段</strong>假设文件足够长，直接槽 11 指向 90，间接入口指向 300，它的首项为 77。上面只画边界附近八个字节。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="direct-boundary-1" title="1 / 4　先求商和余数"><img src="assets/diagrams/direct-boundary-1.svg" width="480" height="394" alt="起点的商是 11，仍属最后一个直接块。余数已经是 1023，直接地址数组用零起始下标。" /></figure>
<p><strong>先求商和余数</strong>起点的商是 11，仍属最后一个直接块。余数已经是 1023，直接地址数组用零起始下标。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="direct-boundary-2" title="2 / 4　第一段到此为止"><img src="assets/diagrams/direct-boundary-2.svg" width="480" height="394" alt="从数据块 90 只取最后一字节 A。下一个文件偏移是 12288，不能把磁盘块号也机械地加一。" /></figure>
<p><strong>第一段到此为止</strong>从数据块 90 只取最后一字节 A。下一个文件偏移是 12288，不能把磁盘块号也机械地加一。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="direct-boundary-3" title="3 / 4　下一段要多查一层"><img src="assets/diagrams/direct-boundary-3.svg" width="480" height="394" alt="逻辑块 12 对应间接表下标 0。块 300 装的是地址表，表里的 77 才是数据块号。" /></figure>
<p><strong>下一段要多查一层</strong>逻辑块 12 对应间接表下标 0。块 300 装的是地址表，表里的 77 才是数据块号。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="direct-boundary-4" title="4 / 4　重新拼成文件顺序"><img src="assets/diagrams/direct-boundary-4.svg" width="480" height="394" alt="从 77 的开头取 BCD。这里数的是需要查的对象，不是断言磁盘实际完成了三次 I/O。" /></figure>
<p><strong>重新拼成文件顺序</strong>从 77 的开头取 BCD。这里数的是需要查的对象，不是断言磁盘实际完成了三次 I/O。</p>
</div>
</div>
</form>

每轮最多读 $\min(\text{剩余长度},1024-r)$ 字节，读到 EOF 还需先缩短请求。`q < 12` 直接查槽，否则先减 12，再用 `addrs[12]` 指向的间接块查表。一个块号 4 字节，一张表容纳 256 项，所以原始格式最大数据长度为

$$(12+1024/4)\times1024=274432\ \text{字节}=268\ \text{KiB}.$$

最后可寻址字节的偏移是 274431，落在间接项 255、块内 1023。满文件另需一个间接块存表，它不计入用户长度。32 位盘块号的取值空间也不是单文件的容量，层数和入口数还约束了能走到哪些块。要扩层，磁盘格式、查找/分配与 `itrunc` 回收三处都要认识它，见 [36:00 上限](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t2160) 与 [fs 实验指导](#/c/mit-6.s081-2020/lab/fs?v=guide)。

## 3. 目录里的 x 只有 16 字节，为什么不能只切字符串？

[45:00 逐级查 `/y/x`](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t2700) · [48:00 类型检查](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t2880) · [教材 §8.11–8.12](#/c/mit-6.s081-2020/lec/lec14?v=materials)

目录也是带块映射的 inode，但其类型是 `T_DIR`，内容按 16 字节一项解释。2 字节 `inum` 加 14 字节 `name`，即每块 64 个槽；`inum=0` 是空槽，名字若恰为 14 字节不需要尾随 NUL。这里是字节上限，不能当作能放 14 个任意汉字。相对路径从当前目录开始，绝对路径从根开始；每个中间分量都得确认是目录。

<form class="rag-reel" id="walk-directory" tabindex="-1" aria-labelledby="walk-directory-title">
<div class="rag-toolbar">
<strong id="walk-directory-title">namei 和 nameiparent 在哪里分手？</strong>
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
<figure class="diagram" id="walk-directory-full" title="全图 · 一条路径，两个停止点"><img src="assets/diagrams/walk-directory.svg" width="480" height="382" alt="当前目录的内容决定下一步编号。假设 y 是目录 7，x 是普通文件 18。图示不是某个 fs.img 的实测目录。" /></figure>
<p><strong>一条路径，两个停止点</strong>当前目录的内容决定下一步编号。假设 y 是目录 7，x 是普通文件 18。图示不是某个 fs.img 的实测目录。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="walk-directory-1" title="1 / 4　选起点"><img src="assets/diagrams/walk-directory-1.svg" width="480" height="382" alt="路径首字节为斜杠，取得根 inode 1。锁住并检查类型后，才能把内容当目录项扫描。" /></figure>
<p><strong>选起点</strong>路径首字节为斜杠，取得根 inode 1。锁住并检查类型后，才能把内容当目录项扫描。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="walk-directory-2" title="2 / 4　走过 y"><img src="assets/diagrams/walk-directory-2.svg" width="480" height="382" alt="找到 y 对应 7，dirlookup 先经 iget 拿到引用。当前目录仍锁住，此时不必同时取得下一把锁。" /></figure>
<p><strong>走过 y</strong>找到 y 对应 7，dirlookup 先经 iget 拿到引用。当前目录仍锁住，此时不必同时取得下一把锁。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="walk-directory-3" title="3 / 4　准备处理 x"><img src="assets/diagrams/walk-directory-3.svg" width="480" height="382" alt="交还根，再锁 7。如果调用的是 nameiparent，到最后分量就返回解锁后的目录 7 和名字 x。" /></figure>
<p><strong>准备处理 x</strong>交还根，再锁 7。如果调用的是 nameiparent，到最后分量就返回解锁后的目录 7 和名字 x。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="walk-directory-4" title="4 / 4　查到文件"><img src="assets/diagrams/walk-directory-4.svg" width="480" height="382" alt="namei 继续搜索 x，取得 18 的引用后交还目录 7。它返回未加锁的目标，使用内容前还得 ilock。" /></figure>
<p><strong>查到文件</strong>namei 继续搜索 x，取得 18 的引用后交还目录 7。它返回未加锁的目标，使用内容前还得 ilock。</p>
</div>
</div>
</form>

如果查找 `.`，下一项就是正在锁住的目录。若 `dirlookup` 已经帮你加下一把锁，就可能把自己锁死。若连引用也不拿，等放开当前目录锁再去找对象，别人可以在空隙里删掉名字、回收再复用槽。`iget` 与 `ilock` 分开正是为了同时避免这两个错误：**先固定下一对象的身份，再放当前锁与引用，使用下一对象前才锁它。**

这不是整个目录树的快照。其他进程可以在查找的不同阶段修改名字；获得引用只保证手中对象不因名字删除而消失。`nameiparent` 也只交回父目录和最后分量，不担保该名字已存在或一定能创建。这部分并发推理由教材补足，课堂只展开了逐级查找。

## 4. 把 echo 的 11 条记录逐组还原

[51:00 完整轨迹](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t3060) · [54:00 两次 33](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t3240) · [57:00 目录和位图](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t3420) · [60:00 两次 595](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t3600) · [63:00 打印点](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t3780)

`>` 把标准输出重定向到目标，创建或打开在 `echo` 写以前就发生。固定版 `user/echo.c` 对每个参数按 `strlen(argv[i])` 一次写入，最后一个参数之后再写换行。参数只有 `hi` 时，对内容是 **2 字节 + 1 字节** 两次 write。

<form class="rag-reel" id="eleven-writes" tabindex="-1" aria-labelledby="eleven-writes-title">
<div class="rag-toolbar">
<strong id="eleven-writes-title">为什么写 hi 的那一组有两个 595？</strong>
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
<figure class="diagram" id="eleven-writes-full" title="全图 · 把轨迹还给调用者"><img src="assets/diagrams/eleven-writes.svg" width="480" height="382" alt="数字按课堂打印分组。下方划线的一对 595 是同一块的两个逻辑动作，不是两个不同的数据块。" /></figure>
<p><strong>把轨迹还给调用者</strong>数字按课堂打印分组。下方划线的一对 595 是同一块的两个逻辑动作，不是两个不同的数据块。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="eleven-writes-1" title="1 / 4　先创建并打开"><img src="assets/diagrams/eleven-writes-1.svg" width="480" height="382" alt="块 33 给新 inode，块 46 装目录项，块 32 装根 inode。按固定源码，最后的 33 可由截断路径解释。" /></figure>
<p><strong>先创建并打开</strong>块 33 给新 inode，块 46 装目录项，块 32 装根 inode。按固定源码，最后的 33 可由截断路径解释。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="eleven-writes-2" title="2 / 4　首次分配数据块"><img src="assets/diagrams/eleven-writes-2.svg" width="480" height="382" alt="位图块 45 对应的位变为已占用。balloc 还要先清零这块新分配的 595，留下第一条 595。" /></figure>
<p><strong>首次分配数据块</strong>位图块 45 对应的位变为已占用。balloc 还要先清零这块新分配的 595，留下第一条 595。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="eleven-writes-3" title="3 / 4　紧接着写入 hi"><img src="assets/diagrams/eleven-writes-3.svg" width="480" height="382" alt="按同版 echo 源码，一个参数调用一次 write。writei 把 hi 放入 595，再把地址和长度更新到 inode。" /></figure>
<p><strong>紧接着写入 hi</strong>按同版 echo 源码，一个参数调用一次 write。writei 把 hi 放入 595，再把地址和长度更新到 inode。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="eleven-writes-4" title="4 / 4　另一次写换行"><img src="assets/diagrams/eleven-writes-4.svg" width="480" height="382" alt="第三个字节仍在第一块内，无需再找空闲块。新长度要记录到 inode，又出现 33。" /></figure>
<p><strong>另一次写换行</strong>第三个字节仍在第一块内，无需再找空闲块。新长度要记录到 inode，又出现 33。</p>
</div>
</div>
</form>

| 记录 | 课堂位置能告诉我们什么？ | 提纲与固定 `e23d53f` 源码给出的解释 |
|---|---|---|
| `33 33` | 命中新文件所在 inode 块 | `ialloc` 占用空槽、写类型；`create` 填字段并令 `nlink=1`，再 `iupdate` |
| `46 32` | 根目录内容与根 inode | `dirlink → writei` 写入 16 字节目录项，更新父 inode 的磁盘表示 |
| `33` | 又碰到新文件的 inode | `O_TRUNC → itrunc → iupdate`，即使原来就是空文件 |
| `45 595 595 33` | 第一次数据写入 | 位图中对应的位置为 1、新块清零、写整段 `hi`、更新地址 `addrs[0]=595` 及 `size=2` |
| `595 33` | 第二次写沿用同一数据块 | 写 `\n`，更新长度为 3 |

两点值得保留原先的分歧。第一，课堂一度把两个 595 猜成先写 `h` 再写 `i`，但提纲与参考代码符合**先 `bzero`、再 `writei`**；只看重复块号无法识别调用者。提纲这一行括号另有 `524`，与本行主编号及打印轨迹的 595 不合，不能当成另一次访问。第二，课堂把 32 解释为目录增长，**但记录本身不能证明 size 增长**。固定 `mkfs` 会把根目录尺寸扩到块边界，`dirlink` 可复用 `inum=0` 的空槽；该版 `writei` 对非零请求会更新 inode，即使长度没有增加。要判别是哪一种，得再观察写入位置和旧 `size`。

数一遍：$5+4+2=11$ 条，去重只有 `{32,33,45,46,595}` 五个块。十一、五、两个 write、三个字节是四种统计口径，都不是物理落盘次数。反过来做删除也不只是逆放这些动作：删除名字清目录项并减 `nlink`，最后使用者放手时才释放数据块和 inode。

## 5. 每个 buf 都有锁，为何还要保证同一块只有一个 buf？

[66:00 块缓存与两层锁](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t3960) · [69:00 空隙问题](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t4140) · [72:00 其他线程怎样看见新值](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t4320)

刚才算出的 18 号 inode 从块 33 的偏移 128 开始，19 号从 192 开始，两个 64 字节区间完全不相交。若按 inode 看，两个线程各改各的没有数据重叠；若按底层**整块写回**看，结论正好相反。

<form class="rag-reel" id="double-cache" tabindex="-1" aria-labelledby="double-cache-title">
<div class="rag-toolbar">
<strong id="double-cache-title">两个线程改不同的 inode，怎么还会互相覆盖？</strong>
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
<figure class="diagram" id="double-cache-full" title="全图 · 放大块里相邻的两项"><img src="assets/diagrams/double-cache.svg" width="480" height="375" alt="故意假设同一个磁盘块能取得两份独立可写的缓存副本。只显示 16 个 inode 槽中的两个，旧、新代表两个版本。" /></figure>
<p><strong>放大块里相邻的两项</strong>故意假设同一个磁盘块能取得两份独立可写的缓存副本。只显示 16 个 inode 槽中的两个，旧、新代表两个版本。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="double-cache-1" title="1 / 4　两个线程分别读"><img src="assets/diagrams/double-cache-1.svg" width="480" height="375" alt="18 和 19 都在块 33。A、B 若可以各自锁住一份副本，彼此都读到两个旧值。" /></figure>
<p><strong>两个线程分别读</strong>18 和 19 都在块 33。A、B 若可以各自锁住一份副本，彼此都读到两个旧值。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="double-cache-2" title="2 / 4　各改一处"><img src="assets/diagrams/double-cache-2.svg" width="480" height="375" alt="A 只改 18，B 只改 19。两把内容锁都没被违反，但没有哪份副本同时含有两个新值。" /></figure>
<p><strong>各改一处</strong>A 只改 18，B 只改 19。两把内容锁都没被违反，但没有哪份副本同时含有两个新值。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="double-cache-3" title="3 / 4　A 先写回"><img src="assets/diagrams/double-cache-3.svg" width="480" height="375" alt="一次写回的单位是块。A 连同自己那份旧的 19 一起写出，当前结果暂时可以解释。" /></figure>
<p><strong>A 先写回</strong>一次写回的单位是块。A 连同自己那份旧的 19 一起写出，当前结果暂时可以解释。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="double-cache-4" title="4 / 4　B 再写回"><img src="assets/diagrams/double-cache-4.svg" width="480" height="375" alt="B 的 19 虽然是新的，18 却还是旧的。观察块 33，A 的成果消失了。这说明唯一副本是同步前提。" /></figure>
<p><strong>B 再写回</strong>B 的 19 虽然是新的，18 却还是旧的。观察块 33，A 的成果消失了。这说明唯一副本是同步前提。</p>
</div>
</div>
</form>

`bget` 查找的是 `(dev, blockno)`。从第一轮判断是否存在到未命中后的第二轮登记新身份，必须处在同一个 `bcache.lock` 临界区。若查完先松锁再安装，A 和 B 都可能得到“不存在”的结果并各建一份，以上反例就成立。缓存不仅省读盘，它还让同一设备上的同一块拥有唯一的同步位置。

## 6. refcnt 已经大于 0，为什么还要等另一把锁？

[75:00 为什么不能自旋等磁盘](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t4500) · [78:00 LRU](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t4680) · [81:00 brelse 先解哪把锁](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t4860)

| 机制 | 保护什么 | 不保证什么 |
|---|---|---|
| `bcache.lock` | 身份、查找与改派、计数和链表 | 不能拿着它跨越可能睡眠的磁盘 I/O |
| `b->refcnt > 0` | 还不能改派这个槽 | 此人已独占块内字节 |
| `b->lock` 睡眠锁 | 获得锁的执行者可以独占内容 | 单凭这把锁阻止另建副本 |
| `valid` | 字节是否已经对应当前身份 | 设备是否仍在处理本次请求，那是 `disk` 字段 |

<form class="rag-reel" id="pin-before-sleep" tabindex="-1" aria-labelledby="pin-before-sleep-title">
<div class="rag-toolbar">
<strong id="pin-before-sleep-title">释放 bcache.lock 到拿到睡眠锁之间，谁保护块号？</strong>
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
<figure class="diagram" id="pin-before-sleep-full" title="全图 · 箭头分成两类"><img src="assets/diagrams/pin-before-sleep.svg" width="480" height="380" alt="左格数已持引用，右格表示谁能动内容。这里只追踪 A、B 两个普通使用者，没有其他固定请求。" /></figure>
<p><strong>箭头分成两类</strong>左格数已持引用，右格表示谁能动内容。这里只追踪 A、B 两个普通使用者，没有其他固定请求。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pin-before-sleep-1" title="1 / 4　A 先进入"><img src="assets/diagrams/pin-before-sleep-1.svg" width="480" height="380" alt="A 已从 bread 拿到缓冲区。只要这份引用在，别的未命中查找就不能拿它装其他块。" /></figure>
<p><strong>A 先进入</strong>A 已从 bread 拿到缓冲区。只要这份引用在，别的未命中查找就不能拿它装其他块。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pin-before-sleep-2" title="2 / 4　B 命中但还没拿到内容"><img src="assets/diagrams/pin-before-sleep-2.svg" width="480" height="380" alt="B 在缓存锁下确认身份并加计数，然后放缓存锁，才尝试获取睡眠锁。内容可能仍被 A 更新。" /></figure>
<p><strong>B 命中但还没拿到内容</strong>B 在缓存锁下确认身份并加计数，然后放缓存锁，才尝试获取睡眠锁。内容可能仍被 A 更新。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pin-before-sleep-3" title="3 / 4　所有权交给 B"><img src="assets/diagrams/pin-before-sleep-3.svg" width="480" height="380" alt="选择一种合法顺序：A 先放内容锁、再减到 1，随后 B 获得睡眠锁。B 看到的是同一份已更新的内容。" /></figure>
<p><strong>所有权交给 B</strong>选择一种合法顺序：A 先放内容锁、再减到 1，随后 B 获得睡眠锁。B 看到的是同一份已更新的内容。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pin-before-sleep-4" title="4 / 4　最后一个使用者离开"><img src="assets/diagrams/pin-before-sleep-4.svg" width="480" height="380" alt="B 释放内容锁并在缓存锁下减为 0，这次 brelse 才把条目移到表头。内容有效不等于有人在用。" /></figure>
<p><strong>最后一个使用者离开</strong>B 释放内容锁并在缓存锁下减为 0，这次 brelse 才把条目移到表头。内容有效不等于有人在用。</p>
</div>
</div>
</form>

命中时先加引用，再放缓存锁，最后才等内容；**名字相同的 buf 能从等待前稳定到等待后，不保证字节也不变**。反向看 `brelse`，先放内容锁到减引用之间，自己那一份还算着，别人即使已经进入内容临界区也不会让块被意外改派。只有这次 `brelse` 把计数减到 0 时才移到表头。找牺牲者从尾往前，还得跳过所有在用项，[资料页用四格 LRU 算一次](#/c/mit-6.s081-2020/lec/lec14?v=materials)。

睡眠锁内部仍有短期自旋锁，但逻辑持有者可以等待磁盘；若把普通自旋锁拿过整段等待，就与调度规则冲突。设备完成后是谁通知了谁，可回看[第 13 讲等待协议](#/c/mit-6.s081-2020/lec/lec13?v=notes)。

### 运行时没有竞争，断电后就一定正确吗？

不一定。新数据块若被 inode 指向却仍在位图中标为空闲，会被再次分配；锁不能替你在断电后完成余下动作。另一个更隐蔽的例子是开头 `unlink` 后的文件：没有名字，但仍被打开，是合法状态。此时断电，内存引用消失，最后一次 `iput` 没有机会执行。rev1 没有全盘扫描回收或持久孤儿列表，空间可能泄漏。这个区别在教材 §8.9，不能把它误归为本视频已经讲完的恢复算法。

## 自测：用不变量回答

<details><summary>1. open 后 unlink 唯一文件名，磁盘空间是否马上释放？</summary>

不会。`nlink` 可以变成 0，但打开文件仍维持 inode 引用。最后使用者 `iput` 才可能截断并释放；对应用来说通常是最后一个相关打开文件对象被关闭时。还要区分 `file.ref` 与 inode 引用数。

</details>

<details><summary>2. 两次独立 open 同一文件，与一次 open 再 dup，有什么区别？</summary>

两次 open 得到两个 `struct file`，偏移独立；dup 让多个 fd 指向同一个 `struct file`，共享偏移。两种情况都可以指向同一个 inode，所以文件内容是同一份。

</details>

<details><summary>3. 偏移 13000 在哪一块？需要哪些信息才能给出真实磁盘块号？</summary>

$13000=12\times1024+712$，所以查间接块的第 0 项，块内偏移 712。还需要目标 inode 的间接块地址及该间接块里的实际条目；仅靠偏移不能推断具体磁盘块号。

</details>

<details><summary>4. 已经给每个 buf 加锁，为什么还可能丢更新？</summary>

若同一磁盘块被缓存成两个 buf，锁也分成两把，无法互斥。两个旧副本各修改不同字节，后一次整块写回仍可能覆盖前一次结果。必须同时保证副本唯一性。

</details>

<details><summary>5. refcnt 已经大于0，为什么还要拿睡眠锁？</summary>

引用计数只阻止缓冲区被回收改派，不阻止其他引用者读写内容。拿到睡眠锁才具有独占内容访问权。

</details>

<details><summary>6. namex 先释放父目录锁，再锁下一 inode，会不会用到已经释放的对象？</summary>

`dirlookup` 返回前已经用 `iget` 持有下一 inode 的引用；父目录锁释放后，别人可以 unlink 名字，却不能在仍有引用时回收目标。若反过来先锁 next，查找 `.` 可能自锁死。

</details>

<details><summary>7. LRU 链表头部是否一定可以回收？尾部是否一定空闲？</summary>

都不是。头尾表示相对使用次序，可回收还必须满足 `refcnt == 0`。`bget` 从尾部向前找第一个符合条件者；不能只取尾部而跳过引用检查。

</details>

<details><summary>8. 日志已经保证更新原子性，为什么还会留下孤儿 inode？</summary>

“删名字但保留打开文件”本来就是合法、可提交状态；崩溃丢掉了内存中的打开引用，却没有正常执行最后 `iput`。原子日志不会自行发现所有无名且不再使用的文件；还需恢复扫描或持久孤儿列表等机制，rev1 未实现。

</details>

<details><summary>9. 从日志中只看到 46、32，能否推出根目录恰好增大了 16 字节？</summary>

不能。若旧目录第 5 个槽是空槽，写到偏移 64 就可复用它，长度不一定变；若没有空槽且在末尾追加，才会增长。两种情形的 `writei` 都可能触发父 inode 更新。应比较写入偏移与旧长度，而不只看块号。

</details>

## 继续读哪一条路径？

[本讲资料](#/c/mit-6.s081-2020/lec/lec14?v=materials)保留非日志部分完整译文、图 8.1–8.3 和 11 道习题。提纲另准备了 `rm x`、完整的 `namex` 并发分析、双重拷贝与缓存内存配额，课堂没有全部展开。崩溃时怎样处理多块更新见[第 15 讲](#/c/mit-6.s081-2020/lec/lec15?v=notes)；扩展文件和符号链接见 [fs 实验](#/c/mit-6.s081-2020/lab/fs?v=zh)，减少块缓存锁竞争见 [lock 实验](#/c/mit-6.s081-2020/lab/lock?v=guide)。

## 来源、版本与许可

- [MIT 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html) 10 月 26 日，Frans Kaashoek，[File Systems](https://www.youtube.com/watch?v=ADzLv1nRtR8)。课堂现象据译稿与存档资料，未重新核音；视频许可未明确。[官方文字提纲](https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.txt)与[板书](https://pdos.csail.mit.edu/6.S081/2020/lec/l-fs.pdf)为历史 URL 存档，服务器报告 2025 年修改时间，不把它们当成课堂现场源码。
- [教材 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，第 8 章导言、§8.1–8.3、§8.7–8.16；MIT 许可全文在资料页。[固定源码 e23d53f](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)：`kernel/bio.c`、`fs.c`、`fs.h`、`sysfile.c`、`file.c`、`file.h`、`virtio_disk.c`，另对照 `mkfs/mkfs.c`、`user/echo.c`。不是录课工作树或实验分支。
- 机制图为编者自绘，示例编号与课堂打印分开标注。未运行 xv6、实验或重放磁盘轨迹。
