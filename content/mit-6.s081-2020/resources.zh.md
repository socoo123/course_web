---
source: MIT 6.S081 Fall 2020 课程网站（课表、工具页、实验页）；xv6 教材 rev1
license: 课程网站 CC BY 3.0 US（工具页为中文翻译）；教材 MIT 许可
status: 课表和实验按 Fall 2020；教材沿用 rev1 印刷页码。工具页保留历史命令，未据此安装或运行实验。
---

# 公共资料

**在 shell 里敲 `echo hello > out`，谁把输出从屏幕改到了文件里？** 先在[第 1 讲跟着两张描述符表走一遍](#/c/mit-6.s081-2020/lec/lec01?v=notes&section=out-route)，再看[74:45 的课堂源码](#/c/mit-6.s081-2020/lec/lec01?v=draft&section=s4485)。如果 0 号槽也空着，`open` 还会返回 1 吗？[换个起点检验](#/c/mit-6.s081-2020/lec/lec01?v=notes&section=first-hole)。

查概念时用 `Ctrl+F` 或 `⌘F` 搜中文名、缩写或函数名；开始实验前，先对照[实验分支与日期](#lab-map)。读完文件系统，可以用[第 9、10 章伴读](#book-end)把分散在整门课里的同步规则串起来。

<style>
#xv6-keywords .reading-table :is(th, td):first-child {width:9.25rem; white-space:nowrap}
#xv6-keywords .reading-table a {display:block}
#xv6-keywords .reading-table a span {margin-inline-start:.35em}
#xv6-keywords p a {display:inline-block}
@media (max-width: 640px) {
  #xv6-keywords .reading-table :is(th, td):first-child {width:6.5rem}
  #xv6-keywords .reading-table a span {display:block; margin-inline-start:0}
}
.reading :not(pre) > code {overflow-wrap:anywhere}
</style>

<section id="xv6-keywords" tabindex="-1" aria-label="课程关键词速查">

## 课程关键词速查

### 进程、系统调用与栈

| 讲次 | 关键词与自测 |
|---|---|
| [L1 <span>Unix 接口</span>](#/c/mit-6.s081-2020/lec/lec01?v=notes) | 文件描述符（fd）、管道（pipe）、重定向、`fork`、`exec`、`wait`。<br>子进程换了程序，为什么仍能写进 `out`？ |
| [L2 <span>C 与 GDB</span>](#/c/mit-6.s081-2020/lec/lec02?v=notes) | 指针（pointer）、数组、结构体、断点、`p`、`x`。<br>`p + 1` 跨过几个字节，取决于什么？ |
| [L3 <span>内核组织</span>](#/c/mit-6.s081-2020/lec/lec03?v=notes) | 用户态、内核态、隔离、系统调用（system call）、`ecall`、`syscall`。<br>用户程序能决定内核从哪条指令开始执行吗？ |
| [L5 <span>调用约定</span>](#/c/mit-6.s081-2020/lec/lec05?v=notes) | RISC-V ABI、栈帧（stack frame）、`ra`、`sp`、`fp`。<br>一个函数还要调用别的函数，原返回地址由谁保管？ |
| [L6 <span>陷阱</span>](#/c/mit-6.s081-2020/lec/lec06?v=notes) | trap、`trampoline`、`trapframe`、`stvec`、`sepc`、`sret`。<br>刚进入内核、还没切页表时，为什么能取到下一条指令？ |

动手：[Unix 工具 · util](#/c/mit-6.s081-2020/lab/util?v=guide) · [追踪系统调用 · syscall](#/c/mit-6.s081-2020/lab/syscall?v=guide) · [栈回溯与定时回调 · traps](#/c/mit-6.s081-2020/lab/traps?v=guide)

### 虚拟内存与缺页

| 讲次 | 关键词与自测 |
|---|---|
| [L4 <span>页表</span>](#/c/mit-6.s081-2020/lec/lec04?v=notes) | Sv39、虚拟地址（VA）、物理地址（PA）、页表项（PTE）、TLB、`satp`、`walk`。<br>翻译地址时，哪几位始终不变？ |
| [L7 <span>页表答疑</span>](#/c/mit-6.s081-2020/lec/lec07?v=notes) | 每进程内核页表、`vmprint`、`copyin`、`copyinstr`、`PTE_U`。<br>复制一份映射，是否也复制了物理页？ |
| [L8 <span>缺页异常</span>](#/c/mit-6.s081-2020/lec/lec08?v=notes) | page fault、惰性分配（lazy allocation）、`sbrk`、`scause`、`stval`。<br>补好映射后，为什么要重试原指令？ |
| [L12 <span>写时复制</span>](#/c/mit-6.s081-2020/lec/lec12?v=notes) | copy-on-write（COW）、只读共享、引用计数、`copyout`。<br>同样是只读页，为什么有的能复制后写入，有的必须拒绝？ |
| [L17 <span>文件映射</span>](#/c/mit-6.s081-2020/lec/lec17?v=notes) | 虚拟内存区域（VMA）、`mmap`、`munmap`、`mprotect`、`SIGSEGV`。<br>地址在合法范围里，为什么还会缺页？ |

动手：[页表 · pgtbl](#/c/mit-6.s081-2020/lab/pgtbl?v=guide) · [惰性分配 · lazy](#/c/mit-6.s081-2020/lab/lazy?v=guide) · [写时复制 · cow](#/c/mit-6.s081-2020/lab/cow?v=guide) · [映射文件 · mmap](#/c/mit-6.s081-2020/lab/mmap?v=guide)

**同一次缺页，先判断该做什么。** 已承诺但尚未分配的堆页要补零页；COW 写缺页要让写者得到独占的可写页；文件映射首次访问可能要从文件读入。越界访问或写入真正的只读代码页，不能靠补页放行。

### 中断、调度与并发

| 讲次 | 关键词与自测 |
|---|---|
| [L9 <span>设备中断</span>](#/c/mit-6.s081-2020/lec/lec09?v=notes) | interrupt、PLIC、UART、环形缓冲区。<br>`write` 返回时，字符一定已经发送完了吗？ |
| [L10 <span>多核与锁</span>](#/c/mit-6.s081-2020/lec/lec10?v=notes) | 竞态（race）、自旋锁（spinlock）、原子交换、内存屏障、死锁。<br>关掉本核中断，为什么挡不住另一个核？ |
| [L11 <span>线程切换</span>](#/c/mit-6.s081-2020/lec/lec11?v=notes) | 调度器（scheduler）、上下文切换（context switch）、`swtch`、内核栈。<br>`context` 和 `trapframe` 各自保存哪一次返回？ |
| [L13 <span>睡眠与唤醒</span>](#/c/mit-6.s081-2020/lec/lec13?v=notes) | `sleep`、`wakeup`、等待通道（channel）、丢失唤醒（lost wakeup）。<br>检查完条件再睡，中间的空隙由哪把锁保护？ |
| [L23 <span>RCU</span>](#/c/mit-6.s081-2020/lec/lec23?v=notes) | 读复制更新（read-copy update）、宽限期（grace period）、延迟回收。<br>节点已经从链表摘掉，为什么还不能释放？ |

动手：[用户线程与屏障 · thread](#/c/mit-6.s081-2020/lab/thread?v=guide) · [减少锁竞争 · lock](#/c/mit-6.s081-2020/lab/lock?v=guide)

### 文件系统与崩溃恢复

| 讲次 | 关键词与自测 |
|---|---|
| [L14 <span>文件系统</span>](#/c/mit-6.s081-2020/lec/lec14?v=notes) | 索引节点（inode）、目录项、间接块、`bmap`、块缓存（buffer cache）。<br>文件名删掉以后，已打开的文件还能读吗？ |
| [L15 <span>xv6 日志</span>](#/c/mit-6.s081-2020/lec/lec15?v=notes) | 预写日志（WAL）、事务、提交点、重放（redo）、`log_write`。<br>写完日志数据但还没写提交头就掉电，重启后怎么判断？ |
| [L16 <span>日志性能</span>](#/c/mit-6.s081-2020/lec/lec16?v=notes) | journaling、批量提交（group commit）、检查点（checkpoint）、ordered data、`fsync`。<br>应用返回、日志提交、写回原位是同一时刻吗？ |

动手：[大文件与符号链接 · fs](#/c/mit-6.s081-2020/lab/fs?v=guide)

### 内核设计与隔离

| 讲次 | 关键词与自测 |
|---|---|
| [L18 <span>微内核</span>](#/c/mit-6.s081-2020/lec/lec18?v=notes) | microkernel、进程间通信（IPC）、L4、L4Linux。<br>把服务移到用户态后，一次请求要跨几次保护边界？ |
| [L19 <span>虚拟机</span>](#/c/mit-6.s081-2020/lec/lec19?v=notes) | 虚拟机监控器（VMM）、VM exit、影子页表、扩展页表（EPT）、Dune。<br>客体认为的物理地址，谁再翻译一次？ |
| [L20 <span>Go 内核</span>](#/c/mit-6.s081-2020/lec/lec20?v=notes) | Biscuit、垃圾回收（GC）、内存不足（OOM）、资源预留、MAXLIVE。<br>对象都能正确回收，为什么仍可能耗尽内存？ |
| [L22 <span>Meltdown</span>](#/c/mit-6.s081-2020/lec/lec22?v=notes) | 瞬态执行（transient execution）、缓存侧信道、内核页表隔离（KPTI）。<br>指令结果被撤销，缓存状态也会恢复吗？ |

### 网络与驱动

| 讲次 | 关键词与自测 |
|---|---|
| [L21 <span>网络栈</span>](#/c/mit-6.s081-2020/lec/lec21?v=notes) | Ethernet、ARP、IPv4、UDP、接收活锁（receive livelock）。<br>CPU 忙着接包，为什么应用反而收不到数据？ |
| [L24 <span>网卡答疑</span>](#/c/mit-6.s081-2020/lec/lec24?v=notes) | E1000、DMA、描述符环（descriptor ring）、`mbuf`、TX/RX、完成位 DD。<br>一次中断对应几个包？谁有权复用缓冲区？ |

动手：[网卡收发 · net](#/c/mit-6.s081-2020/lab/net?v=guide)。回看这一讲后半段的 `mmap` 问答时，注意区分共享可见、文件写回与断电后仍然保留。

</section>

## 怎样辨别同名的几份代码

一本书、一场课、一个实验里都可能有 `vm.c`。判断某个函数是否应该存在，先问你正在读哪一份：

| 正在做的事 | 用哪一版 | 别混淆的例子 |
|---|---|---|
| 对照教材的节号、图与习题 | 2020-08-31 的 xv6 RISC-V rev1 | 陷阱章节的 §4.6 单独放在第 8 讲；日志由第 15 讲负责。 |
| 复查教材叙述中的函数 | 2020-08-28 上游快照 `e23d53f` | 代码行号或图注与书中不符时，以具体符号和该版实现为准。 |
| 解释讲者刚才改了什么 | 中文译稿里相应秒数的现场画面 | 第 5 讲的汇编示例、第 12 讲故意留下的错误，不是新克隆的分支应当带有的内容。 |
| 实现题目，判断测试到底断言了什么 | `xv6-labs-2020` 的对应分支 | `pgtbl` 要做每进程内核页表，`lazy` 是单独的实验；不把别年题目或前一分支的解法带过来。 |

**画面的两种定位**：图下的时间是课堂录像的取样秒，点它能从原片该处打开；页号则指课表链接的 PDF 物理页。老师可能回翻，也可能在某页上继续手写，所以页号不是翻页时间。图下的小字解释如何读图，正文才是按时间整理的讲授与问答。

- [第 2 讲](#/c/mit-6.s081-2020/lec/lec02?v=draft)没有课表录像，按 2020 年 C 讲义和 2018 年 6.828 GDB 讲义原页译读。旧例的 `%esp`、`bootasm.S` 和 JOS 目录不是 RV64 的启动环境。
- [第 7 讲](#/c/mit-6.s081-2020/lec/lec07?v=materials)、[第 12 讲](#/c/mit-6.s081-2020/lec/lec12?v=materials)、[第 24 讲](#/c/mit-6.s081-2020/lec/lec24?v=materials)是实验答疑。对应资料页是编者选读的原分支与测试，不冒充课前指定阅读。
- [第 20 讲](#/c/mit-6.s081-2020/lec/lec20?v=draft)的现场投屏与课表 PDF 需分别看页码。[第 23 讲](#/c/mit-6.s081-2020/lec/lec23?v=draft)的实拍是 2020 年手写板书，课表另链 2018 年幻灯片；论文和 FAQ 的版本说明在精读页。

## 教材：xv6 book

课程教材是 *xv6: a simple, Unix-like teaching operating system*（Russ Cox、Frans Kaashoek、Robert Morris 著，2020-08-31 rev1）。全书约 100 页，按内核子系统组织，每章对照 xv6 源码讲解。每讲指定读哪一章，以该讲页面的「指定阅读」为准。

| 章 | 主题 | 起始页 |
|---|---|---|
| 1 | 操作系统接口（Operating system interfaces） | 9 |
| 2 | 操作系统组织（Operating system organization） | 21 |
| 3 | 页表（Page tables） | 29 |
| 4 | 陷阱与系统调用（Traps and system calls） | 41 |
| 5 | 中断与设备驱动（Interrupts and device drivers） | 49 |
| 6 | 锁（Locking） | 55 |
| 7 | 调度（Scheduling） | 67 |
| 8 | 文件系统（File system） | 81 |
| 9 | 再谈并发（Concurrency revisited） | 99 |
| 10 | 总结（Summary） | 103 |

教材按指定阅读分配到各讲的「课程资料」，同一小节只翻译一次：

| 教材范围 | 阅读位置 |
|---|---|
| 第 1 章 | [LEC 1](#/c/mit-6.s081-2020/lec/lec01?v=materials) |
| 第 2、3 章 | [LEC 3](#/c/mit-6.s081-2020/lec/lec03?v=materials)、[LEC 4](#/c/mit-6.s081-2020/lec/lec04?v=materials) |
| 第 4 章（除 §4.6）／§4.6 | [LEC 6](#/c/mit-6.s081-2020/lec/lec06?v=materials)／[LEC 8](#/c/mit-6.s081-2020/lec/lec08?v=materials) |
| 第 5、6 章 | [LEC 9](#/c/mit-6.s081-2020/lec/lec09?v=materials)、[LEC 10](#/c/mit-6.s081-2020/lec/lec10?v=materials) |
| 第 7 章至 §7.4／§7.5–7.10 | [LEC 11](#/c/mit-6.s081-2020/lec/lec11?v=materials)／[LEC 13](#/c/mit-6.s081-2020/lec/lec13?v=materials) |
| 第 8 章非日志部分／§8.4–8.6 日志 | [LEC 14](#/c/mit-6.s081-2020/lec/lec14?v=materials)／[LEC 15](#/c/mit-6.s081-2020/lec/lec15?v=materials) |

页码均指 rev1 印刷页码；不要用新版教材的节号替换本课索引。第 9、10 章不在逐讲指定清单中，见[本页末章选读](#book-end)。实验星级为本站学习难度估计，并非 MIT 官方评分权重；实际耗时取决于 C、汇编和调试基础。

阅读源码时也要区分版本：本站用上游提交 `e23d53f27f6e187732a92a2b4705639d1c260f05`（2020-08-28）辅助核对教材。它不是讲者录课时的修改工作树，也不是 `xv6-labs-2020` 的各实验分支。若课堂画面、教材和代码不同，各讲会在对应位置注明；动手实验仍以题目指定分支为准。

## 实验环境

> 以下译自 2020 年的课程工具页。版本号（QEMU 5.1、Ubuntu 18.04 等）和 Homebrew 安装命令都停留在 2020 年；在新系统上按原样执行可能失败，以最后「检查安装」一节能通过为准。

本课程需要几种工具的 RISC-V 版本：QEMU 5.1、GDB 8.3、GCC 和 Binutils。

课程强烈建议在 Debathena 机器（例如 athena.dialup.mit.edu）上做实验。MIT Athena 的 Linux 机器上，这些工具都在 6.828 locker 里，输入 `add -f 6.828` 即可使用。没有 Debathena 机器的话，可以按下面的说明直接安装工具，或者使用装有 Linux 的虚拟机。

### 使用 Athena（仅限 MIT 账号）

ssh 登录任意一台 Athena dialup 机器，然后加载工具：

```bash
$ ssh {your kerberos}@athena.dialup.mit.edu
$ add -f 6.828
```

### 在 macOS 上安装

先安装开发者工具：

```bash
$ xcode-select --install
```

然后安装 macOS 的包管理器 Homebrew：

```bash
$ /usr/bin/ruby -e "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/master/install)"
```

接着安装 RISC-V 编译工具链：

```bash
$ brew tap riscv/riscv
$ brew install riscv-tools
```

brew 的安装公式可能不会链接到 `/usr/local`。你需要修改 shell 的配置文件（例如 `~/.bashrc`），把相应目录加进 `$PATH`：

```bash
PATH=$PATH:/usr/local/opt/riscv-gnu-toolchain/bin
```

最后安装 QEMU：

```bash
brew install qemu
```

### 通过 APT 安装（Debian / Ubuntu）

确认你的 Debian 版本是 “bullseye” 或 “sid”（在 Ubuntu 上可以运行 `cat /etc/debian_version` 查看），然后执行：

```bash
sudo apt-get install git build-essential gdb-multiarch qemu-system-misc gcc-riscv64-linux-gnu binutils-riscv64-linux-gnu
```

“buster” 自带的 QEMU 版本太旧，需要另外获取。

**qemu-system-misc 的问题：** 目前 qemu-system-misc 包的一次更新破坏了与课程内核的兼容性。如果运行 `make qemu` 后，脚本在下面这行之后卡住：

```text
qemu-system-riscv64 -machine virt -bios none -kernel kernel/kernel -m 128M -smp 3 -nographic -drive file=fs.img,if=none,format=raw,id=x0 -device virtio-blk-device,drive=x0,bus=virtio-mmio-bus.0
```

就需要卸载这个包，改装旧版本：

```bash
$ sudo apt-get remove qemu-system-misc
$ sudo apt-get install qemu-system-misc=1:4.2-3ubuntu6
```

### 在 Arch 上安装

```bash
sudo pacman -S riscv64-linux-gnu-binutils riscv64-linux-gnu-gcc riscv64-linux-gnu-gdb qemu-arch-extra
```

### 其他 Linux 发行版：自己编译工具链

这里假定你在较新的 Ubuntu 上把工具链装到 `/usr/local`。编译需要相当多的磁盘空间（约 9 GiB）；空间不够的话，考虑使用 MIT Athena 机器。

先克隆 RISC-V GNU 编译工具链仓库：

```bash
$ git clone --recursive https://github.com/riscv/riscv-gnu-toolchain
```

确认已安装编译工具链所需的包：

```bash
$ sudo apt-get install autoconf automake autotools-dev curl libmpc-dev libmpfr-dev libgmp-dev gawk build-essential bison flex texinfo gperf libtool patchutils bc zlib1g-dev libexpat-dev
```

配置并编译工具链：

```bash
$ cd riscv-gnu-toolchain
$ ./configure --prefix=/usr/local
$ sudo make
$ cd ..
```

接着下载并解压 QEMU 5.1.0 的源码：

```bash
$ wget https://download.qemu.org/qemu-5.1.0.tar.xz
$ tar xf qemu-5.1.0.tar.xz
```

为 riscv64-softmmu 编译 QEMU：

```bash
$ cd qemu-5.1.0
$ ./configure --disable-kvm --disable-werror --prefix=/usr/local --target-list="riscv64-softmmu"
$ make
$ sudo make install
$ cd ..
```

### Windows：运行 Linux 虚拟机

课程没有测试过，但也许可以通过 Windows Subsystem for Linux（WSL）或自己编译工具得到所需的一切。

更简单的办法可能是用虚拟机运行上面列出的某个操作系统。借助平台虚拟化，Linux 可以和你平时的计算环境共存。安装 Linux 虚拟机分两步：先下载虚拟化平台：

- VirtualBox（Mac、Linux、Windows 免费）
- VMware Player（Linux 和 Windows 免费，需要注册）
- VMware Fusion（MIT 学生可从 IS&T 免费下载）

VirtualBox 稍慢、不够灵活，但免费。

装好虚拟化平台后，下载你选择的 Linux 发行版的启动盘镜像，例如 Ubuntu Desktop。下载得到的文件名类似 `ubuntu-18.04.3-desktop-amd64.iso`。启动虚拟化平台，新建一台 64 位虚拟机，用下载的 Ubuntu 镜像作为启动盘；各平台步骤不同，但都很简单。

### 检查安装

安装完成后，应该能看到下面的结果：

```bash
$ riscv64-unknown-elf-gcc --version
riscv64-unknown-elf-gcc (GCC) 10.1.0
...

$ qemu-system-riscv64 --version
QEMU emulator version 5.1.0
```

还应该能编译并运行 xv6：

```bash
# 在 xv6 目录中
$ make qemu
# ... 大量输出 ...
init: starting sh
$
```

退出 qemu：按 `Ctrl-a x`。

<span id="lab-map" tabindex="-1"></span>

## 实验代码与 11 个实验

所有实验共用一个仓库，每个实验是一个分支。下面的 `$` 是宿主机提示符；退出 QEMU 再评分。**若要保留实验中的磁盘状态，请先在宿主机另存 `fs.img`：`make grade` 会先清理构建产物。**

```bash
$ git clone git://g.csail.mit.edu/xv6-labs-2020
$ cd xv6-labs-2020
$ git checkout util      # 换成对应实验的分支名
$ make qemu
$ make grade             # 在 qemu 外运行，跑本实验全部测试
```

<details><summary>第一次克隆就失败，怎么排除旧服务器的协议兼容问题？</summary>

本次取回官方分支时，默认协议协商未成功，给单次命令加上 `-c protocol.version=0` 后取得了所有分支。若上面的克隆失败，可在新目录重试，不必改全局 Git 设置：

```bash
git -c protocol.version=0 clone git://g.csail.mit.edu/xv6-labs-2020 xv6-labs-fall20
cd xv6-labs-fall20
git checkout util
```

这只改变本次 Git 协议协商，不解决网络禁止 `git://` 的问题。不要关闭 HTTPS 证书检查，也不要把同名的后年仓库当成 2020 分支。`git://` 不校验服务器身份，执行仓库里的构建脚本之前请核对下面的提交号。

</details>

下表列的是 2020 年课表的**发布日 → 截止日**，不是讲次页头的主题关联，也不是你现在的截止时间。短提交号用来辨认各分支的官方起点；自己提交后，`HEAD` 理应会不同。

| 分支与说明 | 发布 → 截止 | 起点 | 从哪里开始排查 |
|---|---|---|---|
| [util](#/c/mit-6.s081-2020/lab/util?v=zh) | 9/02 → 9/10 | `40db4f085b` | [读端等谁关管道](#/c/mit-6.s081-2020/lab/util?v=guide) |
| [syscall](#/c/mit-6.s081-2020/lab/syscall?v=zh) | 9/09 → 9/17 | `8813049eec` | [跟踪位何时生效](#/c/mit-6.s081-2020/lab/syscall?v=guide) |
| [pgtbl](#/c/mit-6.s081-2020/lab/pgtbl?v=zh) | 9/16 → 9/24 | `773d70bb9c` | [两张表谁拥有数据页](#/c/mit-6.s081-2020/lab/pgtbl?v=guide) |
| [traps](#/c/mit-6.s081-2020/lab/traps?v=zh) | 9/23 → 10/01 | `2455162885` | [栈回溯和定时返回](#/c/mit-6.s081-2020/lab/traps?v=guide) |
| [lazy](#/c/mit-6.s081-2020/lab/lazy?v=zh) | 9/30 → 10/08 | `b34ddc999a` | [合法空洞与越界](#/c/mit-6.s081-2020/lab/lazy?v=guide) |
| [cow](#/c/mit-6.s081-2020/lab/cow?v=zh) | 10/07 → 10/15 | `f7e8bfc839` | [共享页何时真正释放](#/c/mit-6.s081-2020/lab/cow?v=guide) |
| [thread](#/c/mit-6.s081-2020/lab/thread?v=zh) | 10/14 → 10/22 | `023d4a1d44` | [用户栈与可重用屏障](#/c/mit-6.s081-2020/lab/thread?v=guide) |
| [lock](#/c/mit-6.s081-2020/lab/lock?v=zh) | 10/21 → 10/29 | `a4eaf20da4` | [跨桶搬移和唯一性](#/c/mit-6.s081-2020/lab/lock?v=guide) |
| [fs](#/c/mit-6.s081-2020/lab/fs?v=zh) | 10/28 → 11/05 | `74a81c619d` | [块号边界与链接](#/c/mit-6.s081-2020/lab/fs?v=guide) |
| [mmap](#/c/mit-6.s081-2020/lab/mmap?v=zh) | 11/04 → 11/19 | `82bc3d5ee6` | [映射区间、偏移和写回](#/c/mit-6.s081-2020/lab/mmap?v=guide) |
| [net](#/c/mit-6.s081-2020/lab/net?v=zh) | 11/18 → 12/08 | `8c336ca9e3` | [描述符归还与收包](#/c/mit-6.s081-2020/lab/net?v=guide) |

### 先证明自己在正确的分支上

切换之前先保存自己的修改。下面以 `pgtbl` 为例，在**宿主机**的仓库目录检查：

```sh
git branch --show-current
cat conf/lab.mk
git rev-parse --short=10 origin/pgtbl
```

正常情况下，前两处分别说明当前分支和 `LAB=pgtbl`，第三处显示最近一次获取的远端起点。若你在自己的工作分支上，名字可以不同，关键是 `conf/lab.mk`、实际祖先和评分脚本相配。只改目录名或只复制一个 `grade-lab-*` 文件并不能切换整套题目。供自学的仓库不需要登录当年的提交系统。

**一条地址要配一份二进制文件。** `make grade` 先调用 `make clean`，再调用对应的评分脚本。若正在分析一次崩溃，除镜像以外，把这轮的日志、ELF、`.asm` 也留在实验目录之外。重新编译的代码位置不一定还能解释上一轮的错误。

### 第一次失败，先找哪条证据？

当年实验建议把难度理解成**单项粗估**：easy 少于一小时，moderate 一到两小时，hard 超过两小时；少数选做连课程团队也只作估计。代码量通常不大，难的是找出第一处不再满足的条件。分几次动手，每次只改变一个条件，保留一份已经能工作的检查点。

| 观察到的现象 | 第一个动作 | 这个动作不能证明什么 |
|---|---|---|
| 地址看似正确，数组却写偏 | 分开记录指针类型、元素宽度和相对字节偏移。看[同一地址的两种步长](#/c/mit-6.s081-2020/lec/lec02?v=notes&section=one-int)。 | 换成另一种指针类型不能修复对齐，也不延长对象寿命。 |
| 打印了异常 PC | 先分清用户态还是内核态。内核查同一轮的 `kernel/kernel.asm`；用户进程查对应的 `user/程序名.asm`。 | 同一个数在另一个地址空间可以对应别的指令；故障指令地址也不等于被访问的地址。 |
| 内核报 panic | 在同一仓库用两终端调试。GDB 中先 `b panic`，再 `c`，停下后 `bt`。 | 这是触发检查的地点，不一定是第一次破坏数据的地点。 |
| 卡在等待或反复重试 | 在调试器里中断并看栈；记录持锁者、等待条件、可能改变它的执行流。 | 看到一个 CPU 正在等，不代表没有别的 CPU 可以推进；也不代表唤醒已经发生。 |
| 单核正常，多核异常 | 先用 `make CPUS=1 qemu` 缩小范围，再恢复实验条件重做；`fs` 的默认值与多个其他实验不同。 | 单核排除了部分并行交错，不能代替并发验收。 |

<details><summary>宿主机、xv6 shell、GDB、QEMU monitor：四个提示符怎么认？</summary>

1. 在宿主机的实验目录运行 `make qemu-gdb`，它会把模拟 CPU 暂停；不要等着这里立即显示 xv6 的 `$`。
2. 在同目录另开终端，运行支持 RV64 的 GDB。只有确认可信后才允许该目录的初始化文件。`make print-gdbport` 是宿主机命令，端口由 Makefile 计算；不用照抄同学的端口。详见[连接与符号表](#/c/mit-6.s081-2020/lec/lec02?v=materials&section=gdb-target)。
3. `(gdb)` 下用 `b main`、`c`、`bt`。普通启动后看到 `init: starting sh` 和 `$`，才是在 xv6 内输入 `ls`、`usertests` 等用户命令的地方。若要核对内核 PC，可在宿主机使用配套 RISC-V 工具链的 `addr2line -e kernel/kernel 地址`。
4. 在 QEMU 控制台先按 `Ctrl-a` 再按 `c` 切到 monitor；再按同一组合返回。历史指导提到 `info mem` 和 `cpu`，具体支持取决于 QEMU 版本与目标，不能把 monitor 输出当作所有进程的统一页表。`Ctrl-a` 后按 `x` 是退出，不是切换。

</details>

## 实验的共同验收与提交步骤

先完成各实验说明中的专用测试，再运行 `make grade`。实验要求回答的问题应写入对应答案文件；2020 页面中的 `answers-lab-name.txt` 是通用模板，具体文件名以该实验说明和分支要求为准。

在实验目录创建 `time.txt`，只写一个整数，表示完成实验所花的小时数。将新增文件加入 Git，并提交最终修改；新增答案文件和 `time.txt` 也需要跟踪，单独使用 `git commit -am ...` 不会添加未跟踪文件。

2020 课程的正式提交使用 `make handin`：

1. 当年注册学生需要先申请 API key，再按提示输入。本地自学跳过此步骤，不要提交或分享凭证。
2. 命令将 key 保存在实验目录的 `myapi.key`；如需更换，删除该文件后重新执行。原页要求文件内容不含换行符。
3. 如果命令列出未提交修改或以 `??` 开头的未跟踪文件，检查实验所需文件是否已全部纳入版本管理；未跟踪文件不会被提交。
4. `make handin` 失败时，原页建议检查 curl 或 Git；也可用 `make tarball` 生成归档，再通过网页上传。
5. 原课程网站提供提交状态查询及已提交代码下载。

这些是原课程的历史提交流程；本地自学重点是完成题目要求与测试，不需要把代码交到 MIT 的历史教学系统。各实验页保留专用命令、问题与选做任务，通用流程集中在此。

<span id="book-end" tabindex="-1"></span>

## 教材收束：一条并发规则能走多远？

**三段代码都拿了锁，为什么一段会造出两份缓存，一段会等自己，一段却必须把锁交给另一个线程？** 这是读完 xv6 后回看同一组源码的问题。以下为 rev1 第 9、10 章的编者选读，不增加原课指定作业。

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

### §9.1　锁的是集合，还是某个成员？（第 99–100 页）

假设每份缓存都有自己的锁。两个进程同时找一个从未缓存的磁盘块，此刻该锁哪一个对象？在对象尚未被指定以前，这个问题没有答案。`kernel/bio.c` 的 `bget` 先在集合锁下决定哪一个槽代表这个块，才轮到那一槽的内容锁。

<form class="rag-reel" id="cache-one-identity" tabindex="-1" aria-labelledby="cache-one-identity-title">
<div class="rag-toolbar">
<strong id="cache-one-identity-title">两把锁都没失效，为什么同一个块还能被改坏？</strong>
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
<figure class="diagram" id="cache-one-identity-full" title="全图 · 先看没有缓存副本的瞬间"><img src="assets/diagrams/cache-one-identity.svg" width="480" height="355" alt="A、B 想要同一个磁盘块。假设起初它不在缓存里。给每个槽一把锁，能阻止它们分别锁住不同的槽吗？" /></figure>
<p><strong>先看没有缓存副本的瞬间</strong>A、B 想要同一个磁盘块。假设起初它不在缓存里。给每个槽一把锁，能阻止它们分别锁住不同的槽吗？</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="cache-one-identity-1" title="1 / 4　先锁住“有哪些块”"><img src="assets/diagrams/cache-one-identity-1.svg" width="480" height="355" alt="A 持有 bcache.lock 扫描。B 不能也在此刻得出“没有副本，我来建一个”的结论。" /></figure>
<p><strong>先锁住“有哪些块”</strong>A 持有 bcache.lock 扫描。B 不能也在此刻得出“没有副本，我来建一个”的结论。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="cache-one-identity-2" title="2 / 4　从未使用的槽中选 X"><img src="assets/diagrams/cache-one-identity-2.svg" width="480" height="355" alt="A 填好设备号、块号，清掉 valid，并把 refcnt 设成 1。即便内容还没读入，其他人也已经能按身份找到它。" /></figure>
<p><strong>从未使用的槽中选 X</strong>A 填好设备号、块号，清掉 valid，并把 refcnt 设成 1。即便内容还没读入，其他人也已经能按身份找到它。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="cache-one-identity-3" title="3 / 4　B 不能再为同一块分配 Y"><img src="assets/diagrams/cache-one-identity-3.svg" width="480" height="355" alt="B 在集合锁下命中 X，增加计数。两人都必须先固定住身份，才能在离开集合锁后去等该槽的睡眠锁。" /></figure>
<p><strong>B 不能再为同一块分配 Y</strong>B 在集合锁下命中 X，增加计数。两人都必须先固定住身份，才能在离开集合锁后去等该槽的睡眠锁。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="cache-one-identity-4" title="4 / 4　再解决“谁能动内容”"><img src="assets/diagrams/cache-one-identity-4.svg" width="480" height="355" alt="X 的睡眠锁串行化数据访问。先取得块锁的一方发现 valid 为零时才去读盘；登记在先不等于一定先拿到块锁。" /></figure>
<p><strong>再解决“谁能动内容”</strong>X 的睡眠锁串行化数据访问。先取得块锁的一方发现 valid 为零时才去读盘；登记在先不等于一定先拿到块锁。</p>
</div>
</div>
</form>

带回[锁实验](#/c/mit-6.s081-2020/lab/lock?v=guide)的检查问题是：**把集合拆成桶以后，查无此块和发布新身份之间，会不会有另一个 CPU 也做出同一决定？** 两把不同的锁即使各自完美互斥，仍可能放过这一错误。

同一小节还给出相反的例子。`yield` 把当前进程标为可运行时，当前核还没离开它的栈；如果此时允许另一核把它选走，两核就能同时用这一份栈。要原子完成的动作跨过了 `swtch`，所以这一轮的 `p->lock` 要交给同一核上的调度器释放。它没有赋予任意 CPU 释放别人自旋锁的特权。再对照 `ilock` 的睡眠锁：线程等待磁盘后可能换核恢复，不能把它和自旋锁混成一个所有权规则。

最后，若锁嵌在对象里，持有锁也不表示可以立即释放对象：另一个等待者可能还要触及锁本身。回看[管道的最后一个写端](#/c/mit-6.s081-2020/lec/lec01?v=notes&section=last-writer)，想想为什么打开端点和正在使用内容是不同的判断。

### §9.2　保持对象活着，不必一直独占它（第 100 页）

`file`、`inode`、`buf` 的计数，以及进程槽的状态，都能在某段时间内阻止对象过早重用。修改计数需要同步；持有计数却不等于独占内容。路径查找正好需要这种区别。

<form class="rag-reel" id="namex-dot" tabindex="-1" aria-labelledby="namex-dot-title">
<div class="rag-toolbar">
<strong id="namex-dot-title">把 a/./b 交给路径查找，为什么不能一直抓着上把锁？</strong>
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
<figure class="diagram" id="namex-dot-full" title="全图 · 注意中间的点号"><img src="assets/diagrams/namex-dot.svg" width="480" height="353" alt="为简明起见，图从已经找到 a 开始。左右两个局部变量可以同时指向同一份 inode，不能想当然地把它们当作父子两个不同对象。" /></figure>
<p><strong>注意中间的点号</strong>为简明起见，图从已经找到 a 开始。左右两个局部变量可以同时指向同一份 inode，不能想当然地把它们当作父子两个不同对象。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="namex-dot-1" title="1 / 4　先锁目录"><img src="assets/diagrams/namex-dot-1.svg" width="480" height="353" alt="namex 为了查目录内容而锁 a。名字 . 在目录里指向自身；若这时再尝试锁住搜索结果，可能会等自己放锁。" /></figure>
<p><strong>先锁目录</strong>namex 为了查目录内容而锁 a。名字 . 在目录里指向自身；若这时再尝试锁住搜索结果，可能会等自己放锁。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="namex-dot-2" title="2 / 4　取到 next 并延长寿命"><img src="assets/diagrams/namex-dot-2.svg" width="480" height="353" alt="dirlookup 带回的是一个持有中的、没有要求调用者再次加锁的结果。此刻 ip 和 next 都能让 a 留在内存中。" /></figure>
<p><strong>取到 next 并延长寿命</strong>dirlookup 带回的是一个持有中的、没有要求调用者再次加锁的结果。此刻 ip 和 next 都能让 a 留在内存中。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="namex-dot-3" title="3 / 4　交接时不带着旧锁"><img src="assets/diagrams/namex-dot-3.svg" width="480" height="353" alt="iunlockput 放开本轮的锁和持有，再把 next 交给下一轮。此刻没有持目录锁，但 inode 没有因这次交接就失去所有持有者。" /></figure>
<p><strong>交接时不带着旧锁</strong>iunlockput 放开本轮的锁和持有，再把 next 交给下一轮。此刻没有持目录锁，但 inode 没有因这次交接就失去所有持有者。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="namex-dot-4" title="4 / 4　下一轮再上锁"><img src="assets/diagrams/namex-dot-4.svg" width="480" height="353" alt="现在可以重新锁住 a，读取其中名为 b 的目录项。图停在取得 b 的持有时。这个协议保证对象寿命，不保证整条路径是同一瞬间的快照。" /></figure>
<p><strong>下一轮再上锁</strong>现在可以重新锁住 a，读取其中名为 b 的目录项。图停在取得 b 的持有时。这个协议保证对象寿命，不保证整条路径是同一瞬间的快照。</p>
</div>
</div>
</form>

换成一页物理内存再问一次。它挂在空闲链时由 `kmem.lock` 保护；被分给管道以后由管道协议协调；在本版普通 `fork` 的私有用户页情形下，则靠独占和交接避免同时写。把它改成 COW 共享页时，最后一个假设已经变了，必须重新解释谁能写、谁能回收。

本节还有一个更短的例子：读取 `mycpu()` 前要避免因定时器中断而切走、换核。它保护的是“这一段执行仍在本核上”的前提，不能据此认为关本核中断等于在所有核间互斥。

### §9.3　没有专用锁，顺序从哪里来？（第 100–101 页）

翻到 `kernel/main.c`：CPU 0 完成共享初始化，执行屏障，再置 `started = 1`；其他 CPU 等到标志改变，执行屏障，再做各核的初始化。`volatile` 让编译器按要求访问这个对象，不能独自替代跨核的发布顺序。教材也指出 `p->parent` 和 `p->killed` 在这个历史版本有未持专用锁的访问；应分别追问写者、生命周期、可能的竞态，不能归纳成“单次读写就不用同步”。

<form class="rag-reel" id="first-publication" tabindex="-1" aria-labelledby="first-publication-title">
<div class="rag-toolbar">
<strong id="first-publication-title">没有给每个用户字节配锁，子进程怎样读到父进程刚写的页？</strong>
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
<figure class="diagram" id="first-publication-full" title="全图 · 分开检查两件事"><img src="assets/diagrams/first-publication.svg" width="480" height="368" alt="一是避免同时改动，二是保证交接后看见先前的写。这里省略调度器的其他扫描，只看第一次选中该子进程的路径。" /></figure>
<p><strong>分开检查两件事</strong>一是避免同时改动，二是保证交接后看见先前的写。这里省略调度器的其他扫描，只看第一次选中该子进程的路径。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="first-publication-1" title="1 / 4　先由父进程独占准备"><img src="assets/diagrams/first-publication-1.svg" width="480" height="368" alt="fork 准备子进程时，父进程掌握新进程槽和相应的进程锁。子进程还不能在另一核开始执行用户代码。" /></figure>
<p><strong>先由父进程独占准备</strong>fork 准备子进程时，父进程掌握新进程槽和相应的进程锁。子进程还不能在另一核开始执行用户代码。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="first-publication-2" title="2 / 4　先完成内容，再改变状态"><img src="assets/diagrams/first-publication-2.svg" width="480" height="368" alt="父进程准备好用户页、保存的寄存器和打开文件等状态，再置 RUNNABLE。另一核即便开始扫描，仍需拿到子进程锁。" /></figure>
<p><strong>先完成内容，再改变状态</strong>父进程准备好用户页、保存的寄存器和打开文件等状态，再置 RUNNABLE。另一核即便开始扫描，仍需拿到子进程锁。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="first-publication-3" title="3 / 4　通过锁交接"><img src="assets/diagrams/first-publication-3.svg" width="480" height="368" alt="2020 spinlock.c 的 release 包含屏障，随后释放锁。箭头表示同步先后，不是把内存内容复制给调度器。" /></figure>
<p><strong>通过锁交接</strong>2020 spinlock.c 的 release 包含屏障，随后释放锁。箭头表示同步先后，不是把内存内容复制给调度器。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="first-publication-4" title="4 / 4　调度器检查完状态才切换"><img src="assets/diagrams/first-publication-4.svg" width="480" height="368" alt="acquire 一侧也有顺序约束。调度器选中它、切到 forkret，之后才返回用户空间。子进程看到准备好的页，不需要在读每个字节前都取同一把锁。" /></figure>
<p><strong>调度器检查完状态才切换</strong>acquire 一侧也有顺序约束。调度器选中它、切到 forkret，之后才返回用户空间。子进程看到准备好的页，不需要在读每个字节前都取同一把锁。</p>
</div>
</div>
</form>

### §9.4–9.5　从正确走向并行（第 101–102 页）

不同管道使用不同的锁；同一条管道的读写即使没有争锁，也可能因为空或满而等待。两个 CPU 可以各持进程锁同时 `swtch`，却会在扫描可运行进程时竞争。同样，两次 `fork` 可能争用 PID 和空闲链，但私有页的复制不必全部串起来。先找出必须串行的那几格，再谈换锁。

<form class="rag-reel" id="two-forks" tabindex="-1" aria-labelledby="two-forks-title">
<div class="rag-toolbar">
<strong id="two-forks-title">两核为什么不一定把执行时间砍半？</strong>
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
<figure class="diagram" id="two-forks-full" title="全图 · 一格只是一个时间单位"><img src="assets/diagrams/two-forks.svg" width="480" height="349" alt="为突出重叠关系，把每次 fork 简化为受同一把锁约束的 2 格准备工作，再做 6 格独立复制。不是 xv6 实测分段。" /></figure>
<p><strong>一格只是一个时间单位</strong>为突出重叠关系，把每次 fork 简化为受同一把锁约束的 2 格准备工作，再做 6 格独立复制。不是 xv6 实测分段。</p>
</div>
<div class="rag-step" style="--at:0s">
<figure class="diagram" id="two-forks-1" title="1 / 4　先算单核基线"><img src="assets/diagrams/two-forks-1.svg" width="480" height="349" alt="一次 8 格。假设没有其他等待和开销，两次总共 16 格。" /></figure>
<p><strong>先算单核基线</strong>一次 8 格。假设没有其他等待和开销，两次总共 16 格。</p>
</div>
<div class="rag-step" style="--at:5s">
<figure class="diagram" id="two-forks-2" title="2 / 4　排开互斥段"><img src="assets/diagrams/two-forks-2.svg" width="480" height="349" alt="A 从第 0 格开始，B 也已就绪，但只能等到第 2 格才得到同一把锁。此时 A 已经可以开始自己的复制。" /></figure>
<p><strong>排开互斥段</strong>A 从第 0 格开始，B 也已就绪，但只能等到第 2 格才得到同一把锁。此时 A 已经可以开始自己的复制。</p>
</div>
<div class="rag-step" style="--at:10s">
<figure class="diagram" id="two-forks-3" title="3 / 4　独立部分可以重叠"><img src="assets/diagrams/two-forks-3.svg" width="480" height="349" alt="A 的复制在区间 [2,8)，B 的在 [4,10)。在 [4,8) 同时执行复制不违反前面的互斥要求。" /></figure>
<p><strong>独立部分可以重叠</strong>A 的复制在区间 [2,8)，B 的在 [4,10)。在 [4,8) 同时执行复制不违反前面的互斥要求。</p>
</div>
<div class="rag-step" style="--at:15s">
<figure class="diagram" id="two-forks-4" title="4 / 4　看最后一项的结束位置"><img src="assets/diagrams/two-forks-4.svg" width="480" height="349" alt="B 在第 10 格结束。加速比是 1.6，而不是 2。若瓶颈换成内存带宽，图里独立复制用时不变的假设也要重审。" /></figure>
<p><strong>看最后一项的结束位置</strong>B 在第 10 格结束。加速比是 1.6，而不是 2。若瓶颈换成内存带宽，图里独立复制用时不变的假设也要重审。</p>
</div>
</div>
</form>

**教材三道习题（中译）**：让不同核能并行读写同一条管道；减少多个核同时寻找可运行进程时的锁竞争；消除 `fork` 中一部分串行执行。它们不是 2020 年 11 个实验以外的必做任务。

<details><summary>自测：同样是“吞吐没变”，怎样区分锁、等待和别的瓶颈？</summary>

先比较不同管道和同一条管道，再改变生产者、消费者的相对速度。锁忙时其他核要取同一把锁；缓冲区空时，读者等的是新数据，给它更细的锁也不会产生数据。如果持锁等待明显减少而总时间不变，再看复制、内存带宽、磁盘或测试本身的串行部分。记录输入、核数、完成量和用时，不能只用失败的原子交换次数代表总吞吐量。

</details>

### 第 10 章　哪些细节可以换掉？（第 103 页）

书末把源码分成两类。第一类直接承载机制，例如特权边界、切换现场、锁交接；少一个关键动作就可能破坏约定。第二类是满足同一约定的某一种选法，例如扫描式调度、磁盘索引布局、日志是否允许多笔事务并发。读一处实现时，先说出换掉它后仍要成立的条件。

<details><summary>结课自测：换一种调度算法，哪几条保证还在？</summary>

可以把线性扫描换成队列，也可以改变公平性策略。不能让一个进程同时在两核恢复同一份内核栈；不能让已经满足条件并按协议唤醒的进程从候选集合中消失；也不能在状态尚未准备好时公开它。对照[线程切换](#/c/mit-6.s081-2020/lec/lec11?v=notes)、[睡眠与唤醒](#/c/mit-6.s081-2020/lec/lec13?v=notes)、[RCU](#/c/mit-6.s081-2020/lec/lec23?v=notes)，分别找出“正在用”“还能被找到”“已经可以回收”的证据。

</details>

## 引用

- MIT 课程团队，[2020 Lab guidance](https://pdos.csail.mit.edu/6.S081/2020/labs/guidance.html)。难度、分段实现和调试建议为中文整理，按 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名；端口、清理与目标文件另核对 `xv6-labs-2020` 各分支的 Makefile。该指导页另链 2019 资料，本课第 2 讲使用的是 2020 课表实际链接的文件。
- 各实验原题：[util](https://pdos.csail.mit.edu/6.S081/2020/labs/util.html)、[syscall](https://pdos.csail.mit.edu/6.S081/2020/labs/syscall.html)、[pgtbl](https://pdos.csail.mit.edu/6.S081/2020/labs/pgtbl.html)、[traps](https://pdos.csail.mit.edu/6.S081/2020/labs/traps.html)、[lazy](https://pdos.csail.mit.edu/6.S081/2020/labs/lazy.html)、[cow](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html)、[thread](https://pdos.csail.mit.edu/6.S081/2020/labs/thread.html)、[lock](https://pdos.csail.mit.edu/6.S081/2020/labs/lock.html)、[fs](https://pdos.csail.mit.edu/6.S081/2020/labs/fs.html)、[mmap](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html)、[net](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html)。分支起点取自 MIT 课程仓库 `git://g.csail.mit.edu/xv6-labs-2020`，与同名 `conf/lab.mk` 和评分脚本相互核对。
- 末章选读：Cox、Kaashoek、Morris，xv6 RISC-V rev1，印刷页 99–103；对照 `e23d53f` 的 `kernel/{bio,fs,main,proc,spinlock,pipe,file}.c`。习题为中译，图例、反例、性能模型为编者推演，非官方测量。教材完整许可见[第 1 讲课程资料](#/c/mit-6.s081-2020/lec/lec01?v=materials&section=references)。
- 课程录像与各自课件保留讲者、课程团队和第三方权利人的原有权利。画面与中文讲解按授权仅供个人非商业学习；课程网站许可不自动延伸至录像或外部论文。

- MIT 6.S081 课程团队，[Fall 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)：讲次、视频、实验链接。关键词按课程主题归组，自测问题由本站整理；实验入口是学习建议，不代表当周发布时间。
- MIT 6.S081 课程团队，[Tools Used in 6.S081](https://pdos.csail.mit.edu/6.S081/2020/tools.html)：本章「实验环境」的原文，页面标注 CC BY 3.0 US；译文保留全部步骤与命令，命令未改动。
- Russ Cox、Frans Kaashoek、Robert Morris，[xv6 教材 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，2020-08-31：目录与页码取自该版 PDF；教材采用 MIT 许可。
- MIT PDOS，[xv6-riscv 固定参考提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，2020-08-28：教材源码核对基准；归档记录见 `sources/code-snapshot.json`。
- 实验列表与分支名取自 2020 课表与课程导航中的实验链接。
- MIT 6.S081 课程团队，[2020 Page tables 实验](https://pdos.csail.mit.edu/6.S081/2020/labs/pgtbl.html)的「Submit the lab」「Time spent」「Submit」：本章共同验收与提交步骤的中文整理，按课程官网 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名；已区分本地自学说明。原提交入口为 `https://6828.scripts.mit.edu/2020/handin.py/`，未验证当前可用性，未实际执行提交或实验测试。
- 已核对 2020 [cow](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html)、[thread](https://pdos.csail.mit.edu/6.S081/2020/labs/thread.html)、[lock](https://pdos.csail.mit.edu/6.S081/2020/labs/lock.html)、[fs](https://pdos.csail.mit.edu/6.S081/2020/labs/fs.html) 的共同提交段，与上述 pgtbl 原文一致；thread 专用的 `answers-thread.txt` 要求保留在该实验说明中。
- 已核对 2020 [mmap](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html)、[net](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html) 的共同提交段，与上述 pgtbl 原文一致；两实验的专用测试、示例输出与选做保留在各自实验说明中。
