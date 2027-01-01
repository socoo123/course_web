---
source: 编者选读 · MIT xv6-labs-2020，cow 分支 f7e8bfc8393ac6e43ba2dd48e021ba68ce827d8b，2020-10-02
license: xv6 软件 MIT 许可全文见页尾；释读、算例与动画为编者所作
status: 课表未列指定阅读。选读 cow 起始分支中的测试和评分条件，不把课堂修补当成起始代码。
---

# 第 12 讲 · 读 cowtest：一次“通过”究竟证明了什么？

2020 年 10 月 19 日的课表只有答疑与提问作业，**没有指定阅读**。这是编者选读，不是另加的作业。以下从 `cow` 起点原样摘录三段**用户测试**，看它们向内核施加什么压力、能发现哪些错误、哪些现象仍要靠别的证据判断。实现步骤和提交要求另见[实验页](#/c/mit-6.s081-2020/lab/cow?v=zh)，课堂现场排错见[笔记](#/c/mit-6.s081-2020/lec/lec12?v=notes)。

先读 `user/cowtest.c:180` 起的 `main`。顺序是两次 `simpletest()`、三次 `threetest()`、一次 `filetest()`，然后才打印 `ALL COW TESTS PASSED`。原程序在**同一进程**里连续调用它们，第二次不是清空内存后再试一次。这让上一轮的泄漏有机会影响下一轮。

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

## 1. simpletest：如果真的复制，最少要多少页？

**原程序 · `user/cowtest.c:12–47`，函数整体。** 同读 `kernel/memlayout.h` 中 KERNBASE、PHYSTOP 和 `kernel/vm.c:309` 起的 `uvmcopy`；课堂入口 [06:00](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t0360)。

```c
void
simpletest()
{
  uint64 phys_size = PHYSTOP - KERNBASE;
  int sz = (phys_size / 3) * 2;

  printf("simple: ");
  
  char *p = sbrk(sz);
  if(p == (char*)0xffffffffffffffffL){
    printf("sbrk(%d) failed\n", sz);
    exit(-1);
  }

  for(char *q = p; q < p + sz; q += 4096){
    *(int*)q = getpid();
  }

  int pid = fork();
  if(pid < 0){
    printf("fork() failed\n");
    exit(-1);
  }

  if(pid == 0)
    exit(0);

  wait(0);

  if(sbrk(-sz) == (char*)0xffffffffffffffffL){
    printf("sbrk(-%d) failed\n", sz);
    exit(-1);
  }

  printf("ok\n");
}
```

**编者演算。** `PHYSTOP - KERNBASE` 是地址区间长度，既不是当前空闲量，也不是以物理地址零为基准的页号。分支给的是 128 MiB，即 134217728 字节。测试先做整数除法，再乘二：

$$
s=2\lfloor134217728/3\rfloor=89478484
  =21845\times4096+1364.
$$

`q < p + sz` 是严格小于。从 `p` 起，第 0 步写了，最后第 21845 步仍写，合计 **21846 次**；每次写一个 `int`，不是把整页涂满。以页对齐的堆起点计算，末尾 1364 字节仍要占一页。即使不依赖对齐，跨距 4096 也保证这些落点分属不同页。

<form class="rag-reel" id="simple-budget" tabindex="-1" aria-labelledby="simple-budget-title">
<div class="rag-toolbar">
<strong id="simple-budget-title">不用启动 xv6，能否预测原版 fork 的结局？</strong>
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
<figure class="diagram" id="simple-budget-full" title="全图 · 整段内存也不够"><img src="assets/diagrams/simple-budget.svg" width="480" height="360" alt="蓝条代表父新申请的区间，红条代表立即复制它的额外空间。红色虚线是物理内存上限。" /></figure>
<p><strong>整段内存也不够</strong>蓝条代表父新申请的区间，红条代表立即复制它的额外空间。红色虚线是物理内存上限。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="simple-budget-1" title="1 / 4　建立最宽松的预算"><img src="assets/diagrams/simple-budget-1.svg" width="480" height="360" alt="暂不扣内核、栈、页表和现有进程，只拿 PHYSTOP 减 KERNBASE，得到 32768 页。" /></figure>
<p><strong>建立最宽松的预算</strong>暂不扣内核、栈、页表和现有进程，只拿 PHYSTOP 减 KERNBASE，得到 32768 页。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="simple-budget-2" title="2 / 4　父先申请"><img src="assets/diagrams/simple-budget-2.svg" width="480" height="360" alt="按测试中的整数顺序得到 89478484 字节。从对齐的堆起点每隔一页写一次，共触及 21846 页。" /></figure>
<p><strong>父先申请</strong>按测试中的整数顺序得到 89478484 字节。从对齐的堆起点每隔一页写一次，共触及 21846 页。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="simple-budget-3" title="3 / 4　假设 fork 仍完整复制"><img src="assets/diagrams/simple-budget-3.svg" width="480" height="360" alt="这一个区间就需要 43692 页，比最宽预算还多 10924 页。若 sbrk 已成功，完整复制必然失败。" /></figure>
<p><strong>假设 fork 仍完整复制</strong>这一个区间就需要 43692 页，比最宽预算还多 10924 页。若 sbrk 已成功，完整复制必然失败。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="simple-budget-4" title="4 / 4　换成共享再比较"><img src="assets/diagrams/simple-budget-4.svg" width="480" height="360" alt="两个页表可以指向同一批数据页。反证不再成立，但不能从这一项推断所有额外分配一定成功。" /></figure>
<p><strong>换成共享再比较</strong>两个页表可以指向同一批数据页。反证不再成立，但不能从这一项推断所有额外分配一定成功。</p>
</div>
</div>
</form>

分支原有的 `uvmalloc` 已在扩堆时分配页；这里逐页触碰不是要你合入 lazy 实验。`uvmcopy` 在每页调用分配、`memmove(..., PGSIZE)` 和建立映射。它不只付了有效字节的成本，还按整页复制。子进程拿到 0 立即 `exit(0)`，不遍历这片新堆；真正验证的是父能完成分配、fork 不返回负数、父能缩堆并再次推进。`wait(0)` 没有收集或判断孩子的退出码，`sbrk(-sz)` 的成功也不等价于“每个物理页都确实归还了”。

<details><summary>反推：两轮都能申请同样多的空间，能否证明没有泄漏一页？</summary>

不能。只要剩余空间大于下一轮峰值，少量泄漏就可能被余量掩盖。两轮主要排除的是足以让第二轮申请失败的大规模遗留；还要区分未回收的用户页、页表页和其他分配器对象。

</details>

## 2. threetest：三个进程并没有做同一种检查

**原程序 · `user/cowtest.c:53` 起，函数整体。** 对照 [60:00 课堂的重复运行](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3600)。先看谁调用第二次 `fork`，再看每个 `exit` 前到底检查过什么。

```c
void
threetest()
{
  uint64 phys_size = PHYSTOP - KERNBASE;
  int sz = phys_size / 4;
  int pid1, pid2;

  printf("three: ");
  
  char *p = sbrk(sz);
  if(p == (char*)0xffffffffffffffffL){
    printf("sbrk(%d) failed\n", sz);
    exit(-1);
  }

  pid1 = fork();
  if(pid1 < 0){
    printf("fork failed\n");
    exit(-1);
  }
  if(pid1 == 0){
    pid2 = fork();
    if(pid2 < 0){
      printf("fork failed");
      exit(-1);
    }
    if(pid2 == 0){
      for(char *q = p; q < p + (sz/5)*4; q += 4096){
        *(int*)q = getpid();
      }
      for(char *q = p; q < p + (sz/5)*4; q += 4096){
        if(*(int*)q != getpid()){
          printf("wrong content\n");
          exit(-1);
        }
      }
      exit(-1);
    }
    for(char *q = p; q < p + (sz/2); q += 4096){
      *(int*)q = 9999;
    }
    exit(0);
  }

  for(char *q = p; q < p + sz; q += 4096){
    *(int*)q = getpid();
  }

  wait(0);

  sleep(1);

  for(char *q = p; q < p + sz; q += 4096){
    if(*(int*)q != getpid()){
      printf("wrong content\n");
      exit(-1);
    }
  }

  if(sbrk(-sz) == (char*)0xffffffffffffffffL){
    printf("sbrk(-%d) failed\n", sz);
    exit(-1);
  }

  printf("ok\n");
}
```

**编者演算。** `sz = 33554432`，恰好 8192 页。孙进程上界先除 5 再乘 4，得 `26843544`；`6553 × 4096 = 26841088` 还小于上界，`6554 × 4096 = 26845184` 则已经越界。于是覆盖前缀不是 6553 页，而是 6554 页。

<form class="rag-reel" id="three-regions" tabindex="-1" aria-labelledby="three-regions-title">
<div class="rag-toolbar">
<strong id="three-regions-title">threetest 到底让哪几页承受三方写入？</strong>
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
<figure class="diagram" id="three-regions-full" title="全图 · 三条覆盖带"><img src="assets/diagrams/three-regions.svg" width="480" height="360" alt="各条表示源程序会在哪些页的开头写一个整数，不是把整个前缀写满，也不是一张内存常驻量曲线。" /></figure>
<p><strong>三条覆盖带</strong>各条表示源程序会在哪些页的开头写一个整数，不是把整个前缀写满，也不是一张内存常驻量曲线。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="three-regions-1" title="1 / 4　从同一段堆开始"><img src="assets/diagrams/three-regions-1.svg" width="480" height="360" alt="先申请 32 MiB，随后出现三代。以下按角色叠加操作范围，不表示真实先后顺序。" /></figure>
<p><strong>从同一段堆开始</strong>先申请 32 MiB，随后出现三代。以下按角色叠加操作范围，不表示真实先后顺序。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="three-regions-2" title="2 / 4　叠上父的范围"><img src="assets/diagrams/three-regions-2.svg" width="480" height="360" alt="父对 8192 页逐页写自己的 PID，等待直接孩子后还要逐页读回核对。" /></figure>
<p><strong>叠上父的范围</strong>父对 8192 页逐页写自己的 PID，等待直接孩子后还要逐页读回核对。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="three-regions-3" title="3 / 4　叠上子的范围"><img src="assets/diagrams/three-regions-3.svg" width="480" height="360" alt="直接子进程写前 4096 页，值为 9999。这个数用来和另两方的 PID 区分。" /></figure>
<p><strong>叠上子的范围</strong>直接子进程写前 4096 页，值为 9999。这个数用来和另两方的 PID 区分。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="three-regions-4" title="4 / 4　再叠上孙的范围"><img src="assets/diagrams/three-regions-4.svg" width="480" height="360" alt="孙写后立刻遍历同一前缀验证。最后一个下标为 6553，进入了第 6554 页，不能把覆盖页数向下取整。" /></figure>
<p><strong>再叠上孙的范围</strong>孙写后立刻遍历同一前缀验证。最后一个下标为 6553，进入了第 6554 页，不能把覆盖页数向下取整。</p>
</div>
</div>
</form>

| 相对页号（左闭右开） | 页数 | 向每页首个整数写入的角色 |
|---|---:|---|
| `[0,4096)` | 4096 | 父 PID、子 9999、孙 PID |
| `[4096,6554)` | 2458 | 父 PID、孙 PID |
| `[6554,8192)` | 1638 | 仅父 PID |

由此得到 $4096\times3+2458\times2+1638=18842$ 次页首整数写入。这不是要求 18842 次缺页，也不是额外分配 18842 页。三个进程没有同步起跑；父可能在第二次 fork **之前**就写过一部分，先离开的使用者也会改变页面的共享状态。

**读退出路径比读 `ok` 更重要。**

- 孙写后自查 PID。发现不符会打印 `wrong content`，没有发现错误也仍然走 `exit(-1)`；这确实是起点原文，不能擅改为 0。直接子进程写 9999 后就退出，并没有读回 9999，也没有 `wait` 孙。
- 父的 `wait(0)` 等的是直接孩子而不是孙，后面的 `sleep(1)` 不是等待孙结束的同步屏障。孙被交给 init 的路径要连读 `kernel/proc.c` 中的 `reparent/exit/wait` 与 `user/init.c` 的内层循环。这里只能据此说明谁负责回收，不能预言一条具体打印出现在哪个字符之后。
- 父检查自己那份页首 PID 是否保存，再缩堆、打印 `ok`。所以不能把一个父进程的 `three: ok` 当作“三个进程都返回零、每个字节均已比对”的证明。

<details><summary>如果只看子进程改写 9999 的循环，能确定有多少个页的其余 4092 字节被验证了吗？</summary>

这个循环没有验证任何字节。父、孙的检查也只读取各自遍历位置上的一个整数。一个只正确复制页首四字节的错误实现会破坏其他数据；这几段比对本身不能穷尽这种错误。

</details>

## 3. filetest：两次 sleep 放在 read 两边，分别给了谁机会？

**原程序 · `user/cowtest.c:120–178`，全局数组和函数。** 对照 [63:00 `read` 的返回](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3780) 和 [66:00 `fds` 的来历](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=t3960)。

```c
char junk1[4096];
int fds[2];
char junk2[4096];
char buf[4096];
char junk3[4096];

// test whether copyout() simulates COW faults.
void
filetest()
{
  printf("file: ");
  
  buf[0] = 99;

  for(int i = 0; i < 4; i++){
    if(pipe(fds) != 0){
      printf("pipe() failed\n");
      exit(-1);
    }
    int pid = fork();
    if(pid < 0){
      printf("fork failed\n");
      exit(-1);
    }
    if(pid == 0){
      sleep(1);
      if(read(fds[0], buf, sizeof(i)) != sizeof(i)){
        printf("error: read failed\n");
        exit(1);
      }
      sleep(1);
      int j = *(int*)buf;
      if(j != i){
        printf("error: read the wrong value\n");
        exit(1);
      }
      exit(0);
    }
    if(write(fds[1], &i, sizeof(i)) != sizeof(i)){
      printf("error: write failed\n");
      exit(-1);
    }
  }

  int xstatus = 0;
  for(int i = 0; i < 4; i++) {
    wait(&xstatus);
    if(xstatus != 0) {
      exit(1);
    }
  }

  if(buf[0] != 99){
    printf("error: child overwrote parent\n");
    exit(1);
  }

  printf("ok\n");
}
```

**编者释读。** 先标出四处内核与用户空间的边界。不要从变量声明顺序断言某两个数组一定有指定页号；`junk` 是隔离布局的线索，实际地址要从本次链接结果判断。

| 操作 | 用户空间的哪一项被读或写 | 到内核哪一段找证据 |
|---|---|---|
| 父 `pipe(fds)` | 内核写回两个 `int` | `sysfile.c:458` 起，先装 `ofile`，再分别 `copyout`，失败清槽并关闭对象 |
| 父 `write(fds[1], &i, sizeof(i))` | 内核读本轮 `i` | `pipe.c:77` 起的 `pipewrite`，从用户拷入 |
| 子 `read(fds[0], buf, sizeof(i))` | 先消费用户提供的 fd 值，随后才可能向 `buf` 写数据 | `sysfile.c:70` 先查 `argfd`；`pipe.c:103` 起的 `piperead` 逐字节 `copyout` |
| 父 `wait(&xstatus)` | 内核向父写回退出状态 | `proc.c:398` 起；找到僵尸后先复制状态，再 `freeproc` |

第一次 `sleep(1)` 在取 `fds[0]` 前，增加父跑到后续 `pipe` 的机会。第二次在 `read` 之后、读出 `j` 之前，给别的子进程改动错误共享的 `buf` 留出机会。**两次都只是扩大交错机会，没有强制顺序。** 想象两个极小的反例：

1. `fds` 存在串写，`buf` 完全隔离。早期子拿最后一对中的读端号，本进程没这个槽；`read` 在检查长度以前就可能失败。
2. `fds` 各自正确，`buf` 却仍共享。子 0、子 1 都成功读到四字节，子 1 后写入整数 1。子 0 稍后比较 `j != i`，可以在没有短读的情况下报错。即使四个孩子都碰巧及时比较，父还会查 `buf[0]` 是否仍是 99。

这比 `three` 多了对孩子退出状态的判断。反过来，父只查自己缓冲区的第一个字节，不意味着整页未被篡改；四个 `wait` 的返回 PID 也没有逐个验明。

## 4. usertests：能处理有效 COW 页，还要会拒绝错误地址

**原程序定位。** `user/usertests.c:26–110` 中，`copyin` 拿 `0x80000000LL` 和 `0xffffffffffffffff` 当作写系统调用的来源；`copyout` 把同样的数当作 `read` 的目的地址。后者既读 `README`，也先向管道写一个 `x` 再读，避免“根本没有数据”掩盖问题。两次请求长度都是 8192，实际可读量却不一定有 8192。

<form class="rag-reel" id="pointer-probes" tabindex="-1" aria-labelledby="pointer-probes-title">
<div class="rag-toolbar">
<strong id="pointer-probes-title">同样不该写，哪种地址会先触发 walk 的断言？</strong>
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
<figure class="diagram" id="pointer-probes-full" title="全图 · 一次测试的两条拒绝路径"><img src="assets/diagrams/pointer-probes.svg" width="480" height="360" alt="左侧是这个短小测试未映射的用户地址，右侧超过 xv6 接受的虚拟地址范围。两者应在不同层被拦截。" /></figure>
<p><strong>一次测试的两条拒绝路径</strong>左侧是这个短小测试未映射的用户地址，右侧超过 xv6 接受的虚拟地址范围。两者应在不同层被拦截。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="pointer-probes-1" title="1 / 4　先看较小的地址"><img src="assets/diagrams/pointer-probes-1.svg" width="480" height="360" alt="0x80000000 与内核物理布局中的常量相等，却在这里充当用户地址。小于上界并不等于有效。" /></figure>
<p><strong>先看较小的地址</strong>0x80000000 与内核物理布局中的常量相等，却在这里充当用户地址。小于上界并不等于有效。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="pointer-probes-2" title="2 / 4　走用户页表"><img src="assets/diagrams/pointer-probes-2.svg" width="480" height="360" alt="页表路径可能不存在，也可能没有有效用户叶项。原版 walkaddr 把这些情形都报告为失败。" /></figure>
<p><strong>走用户页表</strong>页表路径可能不存在，也可能没有有效用户叶项。原版 walkaddr 把这些情形都报告为失败。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="pointer-probes-3" title="3 / 4　再换成全 1"><img src="assets/diagrams/pointer-probes-3.svg" width="480" height="360" alt="即使向下按页对齐，结果也远大于 MAXVA。直接调用 walk 会在第一轮页表索引前 panic。" /></figure>
<p><strong>再换成全 1</strong>即使向下按页对齐，结果也远大于 MAXVA。直接调用 walk 会在第一轮页表索引前 panic。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="pointer-probes-4" title="4 / 4　区分输入错误与内核错误"><img src="assets/diagrams/pointer-probes-4.svg" width="480" height="360" alt="walkaddr 先检查上界。外部传入的坏指针不应触发 walk 针对内核调用者的前提断言。" /></figure>
<p><strong>区分输入错误与内核错误</strong>walkaddr 先检查上界。外部传入的坏指针不应触发 walk 针对内核调用者的前提断言。</p>
</div>
</div>
</form>

**编者释读。** `kernel/riscv.h` 中 `MAXVA = 1L << (9+9+9+12−1)`，即 `0x4000000000`。`kernel/vm.c:72` 的 `walk` 和 `:95` 的 `walkaddr` 在上界处分别 panic 和返回 0；`:355` 起原 `copyout` 对翻译失败返回 −1。到了系统调用层，`copyout` 测试用的是 `n > 0` 才报错，不是要求所有路径都精确等于 −1。比如 `piperead` 复制第一个字节失败时可返回 0。`copyin` 写普通文件则检查 `n >= 0`，写控制台和管道检查 `n > 0`。一处结果不能替另一处定标准。

再读 `user/usertests.c:2573` 之后的 `countfree/run/main`：计数用子进程一次申请一页、写最后一字节、经管道送回一个 `x`；父统计收到多少个字节。每项测试另 fork 子进程，按退出状态报告 OK 或 FAILED。常规整轮还比较前后两次可取得的页数。这个计数是**在当前环境中可申请并报告的页数**，不是直接读取空闲链表，也不能替代每条引用的正确性证明。

<details><summary>为什么 <code>usertests copyout</code> 的一条 OK 不能证明 <code>filetest</code> 一定成功？</summary>

前者重点问坏目的地址能否被拒绝；后者反复向有效、可能仍与他人共享的目的地址写回。一个实现可以拒绝所有明显的非法指针，同时把合法结果写到错误的物理页。

</details>

## 5. 把示例输出和脚本的匹配条件分开

官方实验网页给的示例在 `three:` 后穿插了 `zombie!`。这个分支的 `user/init.c` 对回收的非 shell 孩子走空分支；`grade-lab-cow:14–26` 则按多行正则核对整行 `simple: ok` 恰好两次、整行 `three: ok` 恰好三次，并匹配 `file: ok`。**不要为了贴合网页示意给程序补打印。** 这也说明在结果行中间插调试信息会改变脚本看见的内容。

`grade-lab-cow:28–49` 给 `usertests` 运行设置 300 秒超时，匹配 `ALL TESTS PASSED`，并查看 `copyin → copyout → copyinstr1` 之间的输出。两个小检查虽然 Python 函数同名，`gradelib.py` 的装饰器会把每个包装函数加入 `TESTS`。这里说明的是这个提交的取证方式，不是为别的年份重定验收标准。[80:15 的课堂终端](#/c/mit-6.s081-2020/lec/lec12?v=draft&section=s4815)确实显示了 `usertests` 的结束标志；这不等于从实验起点直接运行就能通过，也不是本地评分记录。

## 来源、版本与许可

- [MIT Fall 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html) LEC 12、[官方 COW 实验](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html)、[实验指导](#/c/mit-6.s081-2020/lab/cow?v=guide)。本页为独立的测试阅读，不是教材译章。
- 源码来自 `git://g.csail.mit.edu/xv6-labs-2020`，`cow` 起点 `f7e8bfc8393ac6e43ba2dd48e021ba68ce827d8b`，2020-10-02。可在保有该对象的仓库用 `git show f7e8bfc:user/cowtest.c` 对照原文；其他文件同理。未把教材核对树或课堂改写当成实验起点。未运行测试、评分或课堂演示。
- 用户测试上方的函数原文保留英文标识与注释；其余释读、推导和示意图由编者编写。下列许可证来自同提交根目录 `LICENSE`，不延伸到课堂视频。

<details><summary>xv6 软件 MIT 许可原文</summary>

```text
The xv6 software is:

Copyright (c) 2006-2019 Frans Kaashoek, Robert Morris, Russ Cox,
                        Massachusetts Institute of Technology

Permission is hereby granted, free of charge, to any person obtaining
a copy of this software and associated documentation files (the
"Software"), to deal in the Software without restriction, including
without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to
permit persons to whom the Software is furnished to do so, subject to
the following conditions:

The above copyright notice and this permission notice shall be
included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE
LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION
OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION
WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```

</details>
