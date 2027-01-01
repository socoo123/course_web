---
source: MIT 6.S081 Fall 2020 · Xv6 and Unix utilities · xv6-labs-2020/util 40db4f0
license: 原实验 CC BY 3.0 US；源码 MIT；中文推导、排查例和动画为编者自拟
status: 已对照 2020 util 分支和评分脚本；未运行 xv6 或评分。
---

# 五个 Unix 工具：从一条命令查到最后一个字节

**`primes` 已经打印了 `prime 31`，为什么 `$` 迟迟不回来？** 最后一个数只证明数据到达了，不能证明每个读者都知道“后面没有了”。换到 `xargs`，三次 `hello` 也不能证明命令真的运行了三次。这两处都要把**屏幕上的字**和**进程之间实际发生的事**分开检查。

[实验说明](#/c/mit-6.s081-2020/lab/util?v=zh)给出原题、完整提示和提交步骤。以下按 `xv6-labs-2020` 的 `util` 分支讲排查方法。动画与小输入均为编者示例，不是实测记录或新增评分要求。

## 1. 在哪个提示符下运行？

首次取得仓库时，原课在宿主机使用以下命令。已在实验仓库里的读者只需保留好当前分支的改动，再按需切换，不必再克隆。环境说明见[同学期工具页](https://pdos.csail.mit.edu/6.S081/2020/tools.html)。

```sh
git clone git://g.csail.mit.edu/xv6-labs-2020
cd xv6-labs-2020
git checkout util
make qemu
```

看到 `init: starting sh` 和 `$` 后，命令交给 **xv6 的 shell**。先运行 `ls` 和 `echo hello`，再按 `Ctrl-p` 看进程表。想回到宿主机，先按 `Ctrl-a`，松开，再按 `x`。在 macOS 或 Linux 自带的 shell 里运行 `sleep 10`，测不到这里的任何代码。

### 如果 shell 说 exec 失败

先在 xv6 中用 `ls` 区分“文件不在镜像里”和“文件存在但不能执行”。以第一个工具为例，按这条链检查：

| 观察位置 | 要看什么 |
|---|---|
| `user/sleep.c`、`user/user.h` | 用户程序有 `main`，只用本分支提供的接口。`exit` 需要一个整数状态。 |
| 宿主机的 `Makefile` | `UPROGS` 中的目标名遵循 `$U/_echo` 的写法；列表续行符有没有把新增项落在变量外？ |
| 宿主机的 `user/_sleep` | `_%` 规则把用户对象和 `ULIB` 链接起来。若缺系统调用符号，对照 `user/usys.pl` 生成的 `user/usys.S`。 |
| `fs.img` → xv6 的 `ls` | `mkfs/mkfs.c` 去掉 `user/` 和文件名前的 `_`，所以在 xv6 输入 `sleep`，不输入 `_sleep`。 |

后四个工具也各自经过这条链。`xargstest.sh` 由 `UEXTRA` 加入镜像，不是一个要编译的程序。**退出 QEMU 不等于重建镜像**：只要 `fs.img` 被复用，上次造的目录就还在。反过来，宿主机的 `make clean` 会删除镜像，`make grade` 也先执行清理；不要把待交源码只存在虚拟机里。

课堂对照：[第 1 讲 36:00，编译运行与 copy](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t2160)；[第 1 章精读，系统调用接口](#/c/mit-6.s081-2020/lec/lec01?v=materials)。

## 2. sleep：已经过了 40 个 tick，还要睡 3 个吗？

`user/sleep.c` 的输入是字符串。先对照 `user/echo.c` 区分程序名和第一个实参：只输入 `sleep` 时，`argc` 仍为 1。此时应报错并结束，不能把缺失的参数交给 `atoi`。`user/ulib.c` 的 `atoi` 只累积开头连续的十进制数字，例如 `12x` 会得到 12；原题没有另定复杂的输入校验规则。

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

<form class="rag-reel" id="sleep-clock" tabindex="-1" aria-labelledby="sleep-clock-title">
<div class="rag-toolbar">
<strong id="sleep-clock-title">哪一次唤醒能结束 sleep？</strong>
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
<figure class="diagram" id="sleep-clock-full" title="全图 · 看相对时间"><img src="assets/diagrams/sleep-clock.svg" width="488" height="362" alt="假定请求 3 个 tick，进入内核时 ticks 已是 40。横线标出计数变化，三格代表要等过的间隔。" /></figure>
<p><strong>看相对时间</strong>假定请求 3 个 tick，进入内核时 ticks 已是 40。横线标出计数变化，三格代表要等过的间隔。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sleep-clock-1" title="1 / 4　记下基线"><img src="assets/diagrams/sleep-clock-1.svg" width="488" height="362" alt="40 已经大于 3，为什么还要睡？目标是经历三个新间隔，不能用开机以来的总数直接比较。" /></figure>
<p><strong>记下基线</strong>40 已经大于 3，为什么还要睡？目标是经历三个新间隔，不能用开机以来的总数直接比较。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sleep-clock-2" title="2 / 4　第一次重查"><img src="assets/diagrams/sleep-clock-2.svg" width="488" height="362" alt="假定每次唤醒都立刻得到调度。计数到 41，只过了一个 tick。" /></figure>
<p><strong>第一次重查</strong>假定每次唤醒都立刻得到调度。计数到 41，只过了一个 tick。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sleep-clock-3" title="3 / 4　又醒了一次"><img src="assets/diagrams/sleep-clock-3.svg" width="488" height="362" alt="42 与起点相差 2。唤醒只是再检查条件的机会，不代表系统调用已返回。" /></figure>
<p><strong>又醒了一次</strong>42 与起点相差 2。唤醒只是再检查条件的机会，不代表系统调用已返回。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sleep-clock-4" title="4 / 4　满足等待条件"><img src="assets/diagrams/sleep-clock-4.svg" width="488" height="362" alt="到 43 差值才够。现实中若到 44 才获调度，条件也成立；不能只认恰好相等。" /></figure>
<p><strong>满足等待条件</strong>到 43 差值才够。现实中若到 44 才获调度，条件也成立；不能只认恰好相等。</p>
</div>
</div>
</form>

用户程序调用的是 `user/user.h` 声明的 `sleep(int)`；内核 `kernel/sysproc.c:sys_sleep` 取出参数，在 `tickslock` 保护下记住 `ticks0`，等待 `ticks - ticks0` 足够大。里面那个带**通道和锁**的 `sleep` 是内核调度原语，不是给用户调用的第二个 API。`kernel/trap.c:clockintr` 增加 `ticks` 并唤醒在此等待的进程；此版 `devintr` 只让 CPU 0 做这次全局计数。参数单位是 tick，不是秒，也不应自己忙等。

**在 xv6 中依次试：** `sleep`，`echo alive`，`sleep 0`，`sleep 10`。第一条应有错误提示，第二条应能继续执行；最后两条用于比较“立即满足条件”和“需要等待”。有停顿但评分里的 `makes syscall` 失败，优先检查是否真的调用了现成的系统调用。若每次都立即回来，先看传入的整数是不是来自 `argv[0]`。

<details><summary>只输入 sleep 与输入 sleep 0，为什么不能走同一条错误路径？</summary>

前者压根没有数字字符串，题目要求提示错误。后者提供了实参，等待差值一开始就不小于 0，内核无须等待。只看转换结果是不是 0 会混淆这两种情况。

</details>

## 3. pingpong：谁能从哪条管道读？

`user/pingpong.c` 要求两个进程**真的往返一个字节**。`kernel/sysfile.c:sys_pipe` 交回的两个编号中，位置 0 是读端，位置 1 是写端；这两个**数组下标**不是进程里固定的 fd 号。`fork` 后两份 `ofile` 中相应的 fd 指向同一批 `struct file`，不是两份独立的管道缓冲区。

<form class="rag-reel" id="ping-route" tabindex="-1" aria-labelledby="ping-route-title">
<div class="rag-toolbar">
<strong id="ping-route-title">如果父进程先运行，它会读回自己写的字节吗？</strong>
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
<figure class="diagram" id="ping-route-full" title="全图 · 把时间和方向画在一起"><img src="assets/diagrams/ping-route.svg" width="488" height="362" alt="A 只从父到子，B 只从子到父。图上的 x 是同一个字节的去程与回程，不是两条打印消息。" /></figure>
<p><strong>把时间和方向画在一起</strong>A 只从父到子，B 只从子到父。图上的 x 是同一个字节的去程与回程，不是两条打印消息。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="ping-route-1" title="1 / 4　盘点八个句柄"><img src="assets/diagrams/ping-route-1.svg" width="488" height="362" alt="建好两条管道再 fork。两张表各有四个管道描述符，指向相同的四个端点。" /></figure>
<p><strong>盘点八个句柄</strong>建好两条管道再 fork。两张表各有四个管道描述符，指向相同的四个端点。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="ping-route-2" title="2 / 4　父进程先跑"><img src="assets/diagrams/ping-route-2.svg" width="488" height="362" alt="父写 A，却从 B 读。即使子进程从未被调度，父也不能从 B 取回 A 中的数据。" /></figure>
<p><strong>父进程先跑</strong>父写 A，却从 B 读。即使子进程从未被调度，父也不能从 B 取回 A 中的数据。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="ping-route-3" title="3 / 4　子进程取得字节"><img src="assets/diagrams/ping-route-3.svg" width="488" height="362" alt="C 从 A 读到 x，打印自己的 PID 和 ping，随后经 B 把 x 写回。" /></figure>
<p><strong>子进程取得字节</strong>C 从 A 读到 x，打印自己的 PID 和 ping，随后经 B 把 x 写回。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="ping-route-4" title="4 / 4　打印回信"><img src="assets/diagrams/ping-route-4.svg" width="488" height="362" alt="P 从 B 读到同一个 x，再打印自己的 PID 和 pong。顺序来自数据依赖，不来自 PID 大小。" /></figure>
<p><strong>打印回信</strong>P 从 B 读到同一个 x，再打印自己的 PID 和 pong。顺序来自数据依赖，不来自 PID 大小。</p>
</div>
</div>
</form>

先给每个 `read` 记下三件事：期待来自哪个进程、哪个端点、多少字节。发送前把字节设成一个可辨认的值，例如 `0x51`。调试时可临时把实际的 `getpid()`、方向、返回长度和字节值写到 fd 2；**只有返回 1 才说明这次真的得到了它**。别把调试行留在最终输出中。单字节不带 `\0`，不能直接作为 `%s` 参数。

| 观察 | 区分原因的最小操作 |
|---|---|
| `pong` 偶尔先于 `ping` | 想象父进程连续运行到第一次读：若它能拿回自己刚写的字节，就混用了方向。不能靠 `sleep` 修顺序。 |
| 一行也不出 | 对照两个进程的第一步；若双方都先读，两个空管道都不会凭空产生字节。再查 `pipe`、`fork` 是否失败。 |
| 两行 PID 相同或出现 0 | 区分 `fork` 在子进程里的返回值、父进程拿到的子 PID 和调用者自己的 `getpid()`。 |
| 两行都有，但读长度为 0 或负数 | 前者先查对方是否没写就关了，后者先查 fd 是否还有效、方向是否反了。打印文字不能代替长度检查。 |

运行 `pingpong` 后再运行 `echo OK`。参考[第 1 讲 57:00，描述符表复制](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t3420)和[第 3 讲 06:00，继承管道端点](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t0360)。

<details><summary>父进程已经关了 A 的读端，子进程还能用自己的 A 读端吗？</summary>

能。关闭的是父进程表里的一个句柄。`fork` 通过 `filedup` 增加底层文件的计数，`fileclose` 要等计数降到 0 才调用 `pipeclose` 关闭那一端。这正是下一题会卡在 EOF 的原因。

</details>

## 4. primes：用最后一次 read 区分空管道和 EOF

`user/primes.c` 的供数进程送入 **2 到 35，含两端**。先把上界临时缩到 9，检查每一级到底看见了什么，再把上界还原。设某一级之前的筛已经消去了所有更小素数的倍数。若送到本级的首数是合数，它一定有更小的素因子，本应早已被挡住。这解释了为什么该数可以成为新一级的素数，而不需要额外做一次全表试除。

<form class="rag-reel" id="sieve-flow" tabindex="-1" aria-labelledby="sieve-flow-title">
<div class="rag-toolbar">
<strong id="sieve-flow-title">最后一个素数已经打印，为什么 shell 还在等？</strong>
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
<figure class="diagram" id="sieve-flow-full" title="全图 · 缩小到四个素数"><img src="assets/diagrams/sieve-flow.svg" width="488" height="362" alt="上方是输入，中间是逐级建立的筛，底部是回收方向。图中省去了只负责供数的首进程。" /></figure>
<p><strong>缩小到四个素数</strong>上方是输入，中间是逐级建立的筛，底部是回收方向。图中省去了只负责供数的首进程。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="sieve-flow-1" title="1 / 4　首数成为筛子"><img src="assets/diagrams/sieve-flow-1.svg" width="488" height="362" alt="第一个筛读到 2，打印它，只向右送 3、5、7、9。写完之后要让读者最终看见流结束。" /></figure>
<p><strong>首数成为筛子</strong>第一个筛读到 2，打印它，只向右送 3、5、7、9。写完之后要让读者最终看见流结束。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="sieve-flow-2" title="2 / 4　右邻居取得 3"><img src="assets/diagrams/sieve-flow-2.svg" width="488" height="362" alt="这一关拿走 3，再过滤掉 9。如果下游仍收到 9，先查这一关读到的是哪个整数。" /></figure>
<p><strong>右邻居取得 3</strong>这一关拿走 3，再过滤掉 9。如果下游仍收到 9，先查这一关读到的是哪个整数。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="sieve-flow-3" title="3 / 4　还剩一个候选"><img src="assets/diagrams/sieve-flow-3.svg" width="488" height="362" alt="5 已经通过了前两关，7 又通过了 5 这一关。只有确有后续工作时才需要下一级。" /></figure>
<p><strong>还剩一个候选</strong>5 已经通过了前两关，7 又通过了 5 这一关。只有确有后续工作时才需要下一级。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="sieve-flow-4" title="4 / 4　收尾不是再写一个数字"><img src="assets/diagrams/sieve-flow-4.svg" width="488" height="362" alt="最后一级要读到 EOF 才能确认无后续。若它还握着左边管道的写端，就可能永远等自己关掉它。" /></figure>
<p><strong>收尾不是再写一个数字</strong>最后一级要读到 EOF 才能确认无后续。若它还握着左边管道的写端，就可能永远等自己关掉它。</p>
</div>
</div>
</form>

### 数字没有丢，为什么还退不出？

考虑一条管道、一个供数者、一个读者。`fork` 之后读者**也继承了写端**。假设缓冲区已读空，供数者也已关写端，但读者还留着自己的写端。`kernel/file.c:fileclose` 此时不会把最后一个写端关掉。`kernel/pipe.c:piperead` 看到 `nread == nwrite` 且 `writeopen` 为真，就继续睡眠。等待读者退出的供数者也被卡住。排查时给每条管道列出所有持有者，别漏掉在随后一次 `fork` 中继承它的更远后代。

对正长度、有效缓冲区的一次正常读取，先看这张表：

| 管道状态 | 这次 read 能看到什么 |
|---|---|
| 有数据，最后一个写端已关 | 先取得缓冲中的数据，不能抢先丢掉尾数。 |
| 空，但至少一个写端仍开着 | 没有新数据也没有关闭事件时会等待。 |
| 空，写端全关 | 返回 0，说明这条输入流真的结束。 |

**用三个现象定位：**

1. **数不对。** 按原题建议，一次传 4 字节的 `int`。从 2 到 35 共 34 个数，首条管道的数据量应是 136 字节；若把整数和十进制文本混用，先在第一个接收点看实际长度与值。管道是字节流，没有消息边界；不要把任意正返回值都当成一整个整数。
2. **到中途就少了后半段。** 此版 `NOFILE = 16`、`NPROC = 64`。假设每代都保留所有旧端点，继承 3 个标准 fd 和 6 对管道就有 15 个 fd，再建一对需要 17 个槽。记录每次 `pipe`、`fork` 的返回值。这个例子里 `PIPESIZE = 512`，即使首管道的全部 136 字节都能容下，也解决不了 fd 耗尽。
3. **数齐了，提示符时早时晚。** 对照 `primes` 后的 `echo OK`，检查 11 行素数都在下一条命令之前。`wait` 只回收直接孩子，不替你等待整棵树。每一级都要想清楚：我等的孩子还有没有在等我关闭的输出？谁能保证孩子返回时它自己的下游已经结束？卡住时可按 `Ctrl-p` 看剩下哪些进程，再回到那条边的读、写、关闭与等待记录。

<details><summary>若输入只剩 2 和 4，是否一定要再造一个筛 3 的进程？</summary>

不需要。2 成为本级素数，4 被它挡住。没有可转发的候选，不需要空的下一级。这个小输入能暴露“还没读到整数，就启动下一级或打印未初始化变量”的问题。

</details>

## 5. find：目录项不是以零结尾的路径

`user/find.c` 有两个不同的问题：**这个名字是否匹配？这个对象能否继续向下读？** `kernel/fs.h` 的 `struct dirent` 只有一个 `ushort inum` 和 14 字节的 `name`，不是路径，也不直接记录文件类型。读 `user/ls.c` 时重点看目录分支，不要把为了列对齐而补空格的 `fmtname` 用作匹配函数。

<form class="rag-reel" id="find-path" tabindex="-1" aria-labelledby="find-path-title">
<div class="rag-toolbar">
<strong id="find-path-title">从 a 退出来，再进 c 时路径里还应有 a 吗？</strong>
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
<figure class="diagram" id="find-path-full" title="全图 · 匹配名字，输出路径"><img src="assets/diagrams/find-path.svg" width="488" height="362" alt="蓝色目录有两个子树，三个文件同名。浅色的 bb 不能因前缀相同而命中。这里只示意一种访问次序。" /></figure>
<p><strong>匹配名字，输出路径</strong>蓝色目录有两个子树，三个文件同名。浅色的 bb 不能因前缀相同而命中。这里只示意一种访问次序。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="find-path-1" title="1 / 4　根目录里的 b"><img src="assets/diagrams/find-path-1.svg" width="488" height="362" alt="检查最后一段时比较 b；打印时仍需保留调用者给出的起点，得到 ./b。" /></figure>
<p><strong>根目录里的 b</strong>检查最后一段时比较 b；打印时仍需保留调用者给出的起点，得到 ./b。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="find-path-2" title="2 / 4　进入目录 a"><img src="assets/diagrams/find-path-2.svg" width="488" height="362" alt="父层留在自己的目录位置，子层把前缀扩展为 ./a/，找到 ./a/b。" /></figure>
<p><strong>进入目录 a</strong>父层留在自己的目录位置，子层把前缀扩展为 ./a/，找到 ./a/b。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="find-path-3" title="3 / 4　试一个近似名"><img src="assets/diagrams/find-path-3.svg" width="488" height="362" alt="同一目录再遇到 bb。子串查找会误报，比较完整名字则不会。" /></figure>
<p><strong>试一个近似名</strong>同一目录再遇到 bb。子串查找会误报，比较完整名字则不会。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="find-path-4" title="4 / 4　退回再进入兄弟目录"><img src="assets/diagrams/find-path-4.svg" width="488" height="362" alt="先撤去 a/ 这一段。若结果中出现 ./a/c/b，查路径缓冲区或递归返回时的长度。" /></figure>
<p><strong>退回再进入兄弟目录</strong>先撤去 a/ 这一段。若结果中出现 ./a/c/b，查路径缓冲区或递归返回时的长度。</p>
</div>
</div>
</form>

从 `ls` 抄到纸上的应是约束，而不是输出格式：

- 一个完整目录项是 16 字节；只处理读满的记录，`inum == 0` 是空槽。不要向 `.` 和 `..` 递归。判定是否继续下降要看取到的 `stat` 类型，不能用名字猜。
- 14 字节全满时，`name` 内没有位置再放 `\0`。比较前保证有边界；`strcmp` 返回 0 才表示内容相同。`==` 比的是地址，拿整个 `./a/b` 去和 `b` 比也不会相等。
- 长度为 L 的前缀若还需要一个 `/`，最坏要容纳 `L + 1 + 14 + 1` 字节。还要受系统调用 `MAXPATH = 128` 的限制；例如 L = 113 时，上式是 129，哪怕局部缓冲区像 `ls` 一样有 512 字节，也不能保证这个路径能传给内核。
- 递归返回后保留父路径和目录读取位置。检查 `open`、`fstat`、`read` 的失败分支；打开成功后不能漏关。每层都保留一个 fd 或大块局部数组，深目录还会碰到 fd 或用户栈上限。不要把“目录里只有三个文件”误当成“递归最多三层”。

**先在没有这些名字的 xv6 目录里试：**

```sh
mkdir u
mkdir u/a
mkdir u/c
echo > u/b
echo > u/a/b
echo > u/a/bb
echo > u/c/b
find u b
echo > u/abcdefghijklmn
find u abcdefghijklmn
```

第一次应只得到 `u/b`、`u/a/b`、`u/c/b` 这三条路径，比较集合即可。第二次用满 14 字节，专查终止符。再试 `find u absent`，不应输出匹配项。若要把结果送入管道，诊断消息走 fd 2，不要混进 fd 1。目录与 inode 的区别见[第 14 讲 42:00](#/c/mit-6.s081-2020/lec/lec14?v=draft&section=t2520)。

<details><summary>只跳过 .. 而不跳过 .，为什么有时不是立刻报错，而是最后才出现路径过长？</summary>

`.` 又指向自己。路径文字不断变成长一段的 `u/././…`，实际进入的却仍是同一目录。缓冲区、栈或 fd 哪个先耗尽，决定了最后看到的错误。

</details>

## 6. xargs：屏幕上有三个 hello，究竟 exec 了几次？

`user/xargs.c` 要按**行**调用命令，同一行可以有多个参数。`xargs echo tag` 中的固定部分是 `echo` 和 `tag`。先在 xv6 跑下面两组对照；这里用的是本分支 `sh` 已支持的括号、分号和管道，不依赖宿主机的 `printf`、引号展开或 `xargs -n`。

```sh
(echo a b; echo c) | xargs echo tag
echo a b | xargs echo tag
```

前者应该依次得到 `tag a b`、`tag c`，后者只得到 `tag a b`。如果得到 `tag a`、`tag b`，说明错把分词边界当成了执行边界；如果只得到 `tag a b c`，说明把两行合并执行了。

<form class="rag-reel" id="xargs-vector" tabindex="-1" aria-labelledby="xargs-vector-title">
<div class="rag-toolbar">
<strong id="xargs-vector-title">输入从两个词变成一个词，哪个槽位必须失效？</strong>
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
<figure class="diagram" id="xargs-vector-full" title="全图 · 先看两份 argv"><img src="assets/diagrams/xargs-vector.svg" width="488" height="362" alt="上方按字节读入。下方每行是一份参数向量；“空”表示空指针，不表示长度为零的字符串。" /></figure>
<p><strong>先看两份 argv</strong>上方按字节读入。下方每行是一份参数向量；“空”表示空指针，不表示长度为零的字符串。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="xargs-vector-1" title="1 / 4　第一行收齐"><img src="assets/diagrams/xargs-vector-1.svg" width="488" height="362" alt="空格把 a 和 b 分开，换行结束本轮。固定前缀是 echo、tag，不含 xargs 本身。" /></figure>
<p><strong>第一行收齐</strong>空格把 a 和 b 分开，换行结束本轮。固定前缀是 echo、tag，不含 xargs 本身。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="xargs-vector-2" title="2 / 4　执行第一份向量"><img src="assets/diagrams/xargs-vector-2.svg" width="488" height="362" alt="两个新参数各指向一个完整的 C 字符串。向量末尾还有一个空指针，子进程据此执行命令。" /></figure>
<p><strong>执行第一份向量</strong>两个新参数各指向一个完整的 C 字符串。向量末尾还有一个空指针，子进程据此执行命令。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="xargs-vector-3" title="3 / 4　回到父进程"><img src="assets/diagrams/xargs-vector-3.svg" width="488" height="362" alt="父进程等待后继续读。第二行只有 c，复用向量时应重新从固定前缀的末尾开始。" /></figure>
<p><strong>回到父进程</strong>父进程等待后继续读。第二行只有 c，复用向量时应重新从固定前缀的末尾开始。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="xargs-vector-4" title="4 / 4　让旧尾巴消失"><img src="assets/diagrams/xargs-vector-4.svg" width="488" height="362" alt="原来指向 b 的位置现在是空指针。再往后的槽位不会被本次 exec 当成实参。" /></figure>
<p><strong>让旧尾巴消失</strong>原来指向 b 的位置现在是空指针。再往后的槽位不会被本次 exec 当成实参。</p>
</div>
</div>
</form>

### 一行里有三种不同的结束标记

1. `\n` 在输入流中划分行。一次 `read` 不一定对应一行；原题建议一次读一个字符。区分取到字符、EOF 与错误。最后一行无换行、空行、引号和转义等细节，原题没有给出完整的宿主机兼容规则。额外处理时不要把 EOF 自身当成一条新命令。
2. `\0` 结束每个 C 字符串。`echo` 会在参数间补空格，所以看见 `a b` 并不能证明它收到了两个参数。不妨在 xv6 里先 `echo A > qa`、`echo B > qb`，再 `echo qa qb | xargs cat`。正确拆词时 `cat` 打开两个文件；若把整行交给一个参数，它会找名为 `qa qb` 的文件。
3. 空指针结束 `argv`。本分支 `kernel/sysfile.c:sys_exec` 用 `MAXARG = 32` 个槽，**读取终止指针前**也检查索引；所以向这个入口传递的非空参数连程序名在内至多 31 个。固定部分占 2 个时，另有至多 29 个非空槽。字符串存储、对齐和新程序的一页栈另有限制。`user/sh.c` 的 `MAXARGS = 10` 是解析 shell 命令的另一层限制，不是 `exec` 的界限。

### 让父进程继续读下一行

成功的 `exec` 会替换调用者的用户映像；若替换的是读取输入的父进程，第二行就没有人处理。按原题让每行在子进程里执行，父进程等待。若 `exec` 返回了，检查失败报告及子进程是否误入父进程的读取循环。再问一句：执行的命令本身会不会读 fd 0？子进程也继承这个 fd，若命令消费标准输入，就可能读走后面的行。以上示例中的 `echo`、指定文件的 `cat` 和 `grep` 不需要那样做。见[第 1 讲 60:00，exec 与参数数组](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=t3600)及[第 3 讲 03:00，xargs 与管道](#/c/mit-6.s081-2020/lec/lec03?v=draft&section=t0180)。

**联调时把故障隔开。** 在干净镜像内执行 `sh < xargstest.sh`。脚本创建 `a/b`、`c/b`、`b`，每个写一行 `hello`，再运行 `find . b | xargs grep hello`。出现异常就依次运行 `find . b`、`grep hello a/b`、`find . b | xargs echo path`。第一步看路径集合，第二步查数据，第三步数 `path` 出现几次。前面的 `u` 树若还留着，`find . b` 会多出结果；这也是单独造目录而不直接污染官方样例的理由。脚本中的多枚 `$` 来自 `sh` 仍逐次打印提示符。

<details><summary>把三个文件名合在一次 grep 里，也可能得到三次 hello 吗？</summary>

会。`user/grep.c` 在有文件参数时会逐个打开它们。脚本只数 `hello`，因此还要用带固定前缀的 `echo` 对照实验，才能直接区分一次调用和逐行调用。

</details>

## 7. 评分脚本实际看什么

回到宿主机实验目录。单独检查时可运行 `./grade-lab-util sleep` 或 `make GRADEFLAGS=sleep grade`，将过滤词换为相应工具名即可。后者先清理镜像。`gradelib.py` 按测试标题做不区分大小写的子串筛选；`r.match` 逐行匹配正则，通常不保证行序，也不自动拒绝额外输出。最终仍应运行不带过滤词的 `make grade`。

| `grade-lab-util` 项目 | 分值 | 脚本观察与仍需人工确认的地方 |
|---|---:|---|
| `sleep, no arguments`、`returns`、`makes syscall` | 5 + 5 + 10 | 前两次都运行无参 `sleep`，后者接 `echo OK`。脚本排除执行失败等模式，并不可靠验证错误提示文字。第三次在 `sys_sleep` 设断点，检查 `sleep 10` 而不应走到 `FAIL`；不是壁钟计时。 |
| `pingpong` | 20 | 查两种带十进制 PID 的完整行及后续 `OK`。真实交换、方向和顺序按题意另查。 |
| `primes` | 20 | 查 `prime` 后的 2、3、5、7、11、13、17、19、23、29、31 及 `OK`。要再检查顺序、重复、管道筛法与所有后代的退出。 |
| `find, in current directory`、`recursive` | 10 + 10 | 随机名字；分别查起点下的文件和分布在两个子树、两个深度的三条路径。另试相似名以排除误报。 |
| `xargs` | 19 | 运行 `sh < xargstest.sh`，再发 `echo DONE`，对收集的输出数 `hello`，要求正好 3 次。 |
| `time` | 1 | `time.txt` 去掉首尾空白后必须只含十进制数字，按原题填写实际耗时的整数小时数。 |

脚本列项合计 100 分，不等于整门课程的考核。原课程还安排实验面谈。提交前确保新文件已纳入 Git；历史 `make handin` 流程见[实验说明](#/c/mit-6.s081-2020/lab/util?v=zh)。

### 选做时先证明缺的是哪一部分

- `uptime`：在 `sleep 3` 前后观察 tick 差；由于两次命令本身也要调度，别把差值固定成 3。
- 正则 `find`：用 `b`、`bb` 比较普通名字、非锚定匹配与 `^b$`；`user/grep.c` 只有有限的运算符。
- shell：先试 `echo a; echo b`、`(echo a; echo b) | wc` 看现有列表和括号行为。再用 `sh < xargstest.sh` 区分文件输入与交互提示，用后台命令检查等待；补全与历史还要界定输入编辑发生在 shell 还是控制台。这些都是原题选做方向，不是上述五项的依赖。

## 来源与许可

- MIT 6.S081 Fall 2020 课程团队，[Lab: Xv6 and Unix utilities](https://pdos.csail.mit.edu/6.S081/2020/labs/util.html)，[CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。原题与完整译文见[实验说明](#/c/mit-6.s081-2020/lab/util?v=zh)。本页把任务重排为诊断问题；算例、反例、图与自测为编者创作。
- `git://g.csail.mit.edu/xv6-labs-2020`，`util`，`40db4f085bf3b28df45858ff8bbf084743b2c03c`。可在该版本按文件和函数名复核：`Makefile`、`grade-lab-util`、`gradelib.py`、`user/xargstest.sh`、`user/{sh,ls,grep,ulib}.c`、`kernel/{sysproc,sysfile,pipe,file,proc,exec}.c`、`kernel/{fs,param}.h`。xv6 源码版权归 Frans Kaashoek、Robert Morris、Russ Cox 与 MIT，按仓库 `LICENSE`（MIT）授权。
- 上述命令供读者执行。评分判据来自静态阅读，未运行 QEMU、评分脚本或提交服务。
