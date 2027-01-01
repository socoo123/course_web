---
source: MIT 6.S081 Fall 2020 课程网站（课表、工具页、实验页）；xv6 教材 rev1
license: 课程网站 CC BY 3.0 US（工具页为中文翻译）；教材 MIT 许可
status: 工具页为 2020 年原文的翻译，安装步骤未在本机验证
---

# 公共资料

查概念时，按 `Ctrl+F` 或 `⌘F` 搜中文名、英文缩写或函数名。点讲次看笔记，点实验名看指导。第一次读 xv6，可以从一个问题开始：**在 shell 里敲下 `echo hello > out`，谁把屏幕上的输出改到了文件里？**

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

页码均指 rev1 印刷页码；不要用新版教材的节号替换本课索引。第 9、10 章可自行延伸阅读。实验星级为本站学习难度估计，并非 MIT 官方评分权重；实际耗时取决于 C、汇编和调试基础。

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

## 实验代码与 11 个实验

所有实验共用一个仓库，每个实验是一个分支：

```bash
$ git clone git://g.csail.mit.edu/xv6-labs-2020
$ cd xv6-labs-2020
$ git checkout util      # 换成对应实验的分支名
$ make qemu
$ make grade             # 在 qemu 外运行，跑本实验全部测试
```

| 分支 | 实验 | 官方页面 |
|---|---|---|
| `util` | Unix 工具 | [util](https://pdos.csail.mit.edu/6.S081/2020/labs/util.html) |
| `syscall` | 系统调用 | [syscall](https://pdos.csail.mit.edu/6.S081/2020/labs/syscall.html) |
| `pgtbl` | 页表 | [pgtbl](https://pdos.csail.mit.edu/6.S081/2020/labs/pgtbl.html) |
| `traps` | 陷阱 | [traps](https://pdos.csail.mit.edu/6.S081/2020/labs/traps.html) |
| `lazy` | 懒分配 | [lazy](https://pdos.csail.mit.edu/6.S081/2020/labs/lazy.html) |
| `cow` | 写时复制 fork | [cow](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html) |
| `thread` | 多线程 | [thread](https://pdos.csail.mit.edu/6.S081/2020/labs/thread.html) |
| `lock` | 并行与锁 | [lock](https://pdos.csail.mit.edu/6.S081/2020/labs/lock.html) |
| `fs` | 文件系统 | [fs](https://pdos.csail.mit.edu/6.S081/2020/labs/fs.html) |
| `mmap` | 内存映射 | [mmap](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html) |
| `net` | 网卡驱动 | [net](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html) |

动手前建议先读课程的 [Lab guidance](https://pdos.csail.mit.edu/6.S081/2020/labs/guidance.html)，里面有调试技巧和难度说明。

## 实验的共同验收与提交步骤

先完成各实验说明中的专用测试，再运行 `make grade`。实验要求回答的问题应写入对应答案文件；2020 页面中的 `answers-lab-name.txt` 是通用模板，具体文件名以该实验说明和分支要求为准。

在实验目录创建 `time.txt`，只写一个整数，表示完成实验所花的小时数。将新增文件加入 Git，并提交最终修改；新增答案文件和 `time.txt` 也需要跟踪，单独使用 `git commit -am ...` 不会添加未跟踪文件。

2020 课程的正式提交使用 `make handin`：

1. 首次先到课程的提交网站申请 API key，运行命令时按提示输入。
2. 命令将 key 保存在实验目录的 `myapi.key`；如需更换，删除该文件后重新执行。原页要求文件内容不含换行符。
3. 如果命令列出未提交修改或以 `??` 开头的未跟踪文件，检查实验所需文件是否已全部纳入版本管理；未跟踪文件不会被提交。
4. `make handin` 失败时，原页建议检查 curl 或 Git；也可用 `make tarball` 生成归档，再通过网页上传。
5. 原课程网站提供提交状态查询及已提交代码下载。

这些是原课程的历史提交流程；本地自学重点是完成题目要求与测试，不需要把代码交到 MIT 的历史教学系统。各实验页保留专用命令、问题与选做任务，通用流程集中在此。

## 引用

- MIT 6.S081 课程团队，[Fall 2020 课表](https://pdos.csail.mit.edu/6.S081/2020/schedule.html)：讲次、视频、实验链接。关键词按课程主题归组，自测问题由本站整理；实验入口是学习建议，不代表当周发布时间。
- MIT 6.S081 课程团队，[Tools Used in 6.S081](https://pdos.csail.mit.edu/6.S081/2020/tools.html)：本章「实验环境」的原文，页面标注 CC BY 3.0 US；译文保留全部步骤与命令，命令未改动。
- Russ Cox、Frans Kaashoek、Robert Morris，[xv6 教材 rev1](https://pdos.csail.mit.edu/6.S081/2020/xv6/book-riscv-rev1.pdf)，2020-08-31：目录与页码取自该版 PDF；教材采用 MIT 许可。
- MIT PDOS，[xv6-riscv 固定参考提交](https://github.com/mit-pdos/xv6-riscv/tree/e23d53f27f6e187732a92a2b4705639d1c260f05)，2020-08-28：教材源码核对基准；归档记录见 `sources/code-snapshot.json`。
- 实验列表与分支名取自 2020 课表与课程导航中的实验链接。
- MIT 6.S081 课程团队，[2020 Page tables 实验](https://pdos.csail.mit.edu/6.S081/2020/labs/pgtbl.html)的「Submit the lab」「Time spent」「Submit」：本章共同验收与提交步骤的中文整理，按课程官网 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/) 署名；已区分本地自学说明。原提交入口为 `https://6828.scripts.mit.edu/2020/handin.py/`，未验证当前可用性，未实际执行提交或实验测试。
- 已核对 2020 [cow](https://pdos.csail.mit.edu/6.S081/2020/labs/cow.html)、[thread](https://pdos.csail.mit.edu/6.S081/2020/labs/thread.html)、[lock](https://pdos.csail.mit.edu/6.S081/2020/labs/lock.html)、[fs](https://pdos.csail.mit.edu/6.S081/2020/labs/fs.html) 的共同提交段，与上述 pgtbl 原文一致；thread 专用的 `answers-thread.txt` 要求保留在该实验说明中。
- 已核对 2020 [mmap](https://pdos.csail.mit.edu/6.S081/2020/labs/mmap.html)、[net](https://pdos.csail.mit.edu/6.S081/2020/labs/net.html) 的共同提交段，与上述 pgtbl 原文一致；两实验的专用测试、示例输出与选做保留在各自实验说明中。
