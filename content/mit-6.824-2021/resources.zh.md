---
source: MIT 6.824 Spring 2021 官方课表与课程信息；MIT 6.5840 Spring 2026 官方课表、实验页与固定代码
status: 主讲采用 2021 年课堂原片与英文自动字幕，画面按教学节点截取，未逐句核音。L6、L8 为无录像的实验答疑。2026 年书面课件和实验另行标注，Go 的 CACM 文章仅列原文链接。
license: 本站为非商业自学整理。课堂画面和课件归各自权利人，原作者及原件链接见各讲页底。论文、教材与实验的许可分别标注。
---

# 分布式系统：公共资料与学习路线

## 怎样学这门课

**机器交回了三份报告，为什么三天的日志还没算完？** 先在 [第 1 讲的进站记录](#/c/mit-6.824-2021/lec/lec01?v=notes&section=arrival-book) 点一次「播放」。看到第三份报告时停住，按日期数一遍，再回到 [老师写下的那个问号](#/c/mit-6.824-2021/lec/lec01?v=draft&section=s4185)。

接下来把“同一件事做了两次”换成一次 RPC、一条复制日志、一次分片交接。每换一层，都要重新判断：**谁知道它已经做完？拿什么证明？失败以后谁能再做？**

这条路线贯穿五个实验：**MapReduce → 单机 KV 与锁 → Raft → 复制 KV → 分片 KV**。读论文时抓住问题、机制、不变量与故障情境；写实验时把不变量落实到状态、并发边界和测试。

- **课程与视频**：2021 年 6.824，保留官方 L1–L21 编号。L6、L8 是实验答疑，课表未列视频；L15 有上下两段；L21 是项目展示。
- **动手实验**：全部采用 2026 年 6.5840，同一个仓库与固定提交，逐步复用自己的实现。
- **Updates**：两项实验桥接与六项专题选读。Chain Replication、SUNDR 已在 2021 主线中，相关 2026 阅读入口归入对应讲次，不另设重复章节。
- **三种材料**：笔记用小例子和可步进的图解推导；中文译稿按原片顺序穿插课堂画面，点图可放大，点时间回到原片；课程资料用来精读论文和指定章节。课段时间与画面取样点不一定相同。

## 先挑一个问题试读

| 如果你想弄清楚…… | 自己先推一遍 | 对照原课堂 |
|---|---|---|
| 谁在等谁，为什么两边都不动了？ | [两项工作，一个工人](#/c/mit-6.824-2021/lec/lec10?v=notes&section=work-deadlock) | [Russ Cox 的死锁栈 · 第 54 页](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p54) |
| 一条记录重试以后，还能按行计数吗？ | [GFS 追加](#/c/mit-6.824-2021/lec/lec03?v=notes&section=append-again) | [一个副本失败之后](#/c/mit-6.824-2021/lec/lec03?v=draft&section=t2907) |
| 旧任期的条目已经在多数机器上，为什么还不能宣布提交？ | [只数本任期的票](#/c/mit-6.824-2021/lec/lec07?v=notes&section=count-current-term) | [Raft 图 8 的中间状态](#/c/mit-6.824-2021/lec/lec07?v=draft&section=s1305) |
| 没有新写，为什么两次读还会倒退？ | [重排两次读与一次写](#/c/mit-6.824-2021/lec/update-linearizability?v=notes&section=history-window) | [ZooKeeper 的会话顺序](#/c/mit-6.824-2021/lec/lec09?v=draft&section=t2160) |
| 参与者答应提交之后，等不到消息怎么办？ | [协调者沉默了](#/c/mit-6.824-2021/lec/lec13?v=notes&section=silent-vote) | [另一个事务也在等锁](#/c/mit-6.824-2021/lec/lec13?v=draft&section=s4065) |
| 同一时钟读数下，快照还会漏掉数据吗？ | [时钟与副本进度](#/c/mit-6.824-2021/lec/lec14?v=notes&section=replica-lag) | [时间戳 10 还没到](#/c/mit-6.824-2021/lec/lec14?v=draft&section=s2415) |
| 写锁都拿到了，为什么还要查读过的值？ | [FaRM 交叉写](#/c/mit-6.824-2021/lec/lec15?v=notes&section=skew-cycle) | [续讲里的验证失败](#/c/mit-6.824-2021/lec/lec15?v=draft&section=sb0750) |
| 服务还能读，是否说明也能在线扩容？ | [项目展示的八个问题](#/c/mit-6.824-2021/lec/lec21?v=notes) | [9P 演示之后的追问](#/c/mit-6.824-2021/lec/lec21?v=draft&section=t3240) |

## 先走完五个实验

以下是编者建议的自学顺序；“核心 / 选读”、难度星级与实验工时不是 MIT 官方评价。

| 阶段 | 先读什么 | 动手目标 | 过关时应能解释 |
|---|---|---|---|
| 0 · Go 准备 | [L2 RPC 与线程](#/c/mit-6.824-2021/lec/lec02?v=notes)、按需提前读 [L10 Go 嘉宾课](#/c/mit-6.824-2021/lec/lec10?v=notes) | goroutine、channel、mutex/cond、RPC、race detector | 哪些状态被共享？锁保护哪个不变量？ |
| 1 · 调度与重试 | [L1 MapReduce](#/c/mit-6.824-2021/lec/lec01?v=notes)、L2 | [Lab 1 MapReduce](#/c/mit-6.824-2021/lab/mr?v=zh) | 慢 worker 与宕机为何难以区分？重派何时安全？ |
| 2 · RPC 语义 | [线性一致性](#/c/mit-6.824-2021/lec/update-linearizability?v=notes)、L2/L10 | [Lab 2 KV 与锁](#/c/mit-6.824-2021/lab/kvsrv?v=zh) | versioned Put、ErrVersion 与 ErrMaybe 的区别？ |
| 3 · 复制与共识 | [L3 GFS](#/c/mit-6.824-2021/lec/lec03?v=notes)、[L4 主备](#/c/mit-6.824-2021/lec/lec04?v=notes)、[L5](#/c/mit-6.824-2021/lec/lec05?v=notes) / [L7 Raft](#/c/mit-6.824-2021/lec/lec07?v=notes) | [Lab 3 Raft A–D](#/c/mit-6.824-2021/lab/raft?v=zh) | 选举、日志匹配、提交、持久化和快照维护什么？ |
| 4 · 从日志到服务 | [L9 ZooKeeper](#/c/mit-6.824-2021/lec/lec09?v=notes)、[实验衔接](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes)的 RSM 部分 | [Lab 4 KV Raft A–C](#/c/mit-6.824-2021/lab/kvraft?v=zh) | Start 返回、提交、应用与回复有何区别？ |
| 5 · 分片闭环 | [实验衔接 §9–15](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes)；扩展读 [L13 事务](#/c/mit-6.824-2021/lec/lec13?v=notes)、[L14 Spanner](#/c/mit-6.824-2021/lec/lec14?v=notes) | [Lab 5 Sharded KV A–C](#/c/mit-6.824-2021/lab/shardkv?v=zh)，D 为官方开放扩展、路线进阶项 | 迁移中如何保持单一服务权，并恢复中断的配置变更？ |

Lab 5 基础部分实现分片迁移与控制器协调；跨分片事务和 2PC 属于开放扩展方向。分片配置变更不等于 Raft 成员变更。

## 用四个案例检验不变量

完成实验主线后，把“谁有权服务、何时可见、失败后凭什么继续”带到四个系统里：

| 案例 | 先问的问题 | 与实验主线的连接 |
|---|---|---|
| [L11 链式复制](#/c/mit-6.824-2021/lec/lec11?v=notes) | 写入沿链前进时，为什么读尾节点；故障重配后如何保持顺序？ | 对照 Raft 多数提交与分片迁移中的服务权交接 |
| [L12 Frangipani](#/c/mit-6.824-2021/lec/lec12?v=notes) | 把锁交给下一台文件服务器以前，脏缓存和日志分别要满足什么条件？ | 将互斥、缓存新鲜度、持久恢复分开推理 |
| [L15 FaRM](#/c/mit-6.824-2021/lec/lec15?v=notes) | 不在执行期锁住所有读，提交前怎样排除冲突并保证故障后统一决定？ | 在 L13 事务与 L14 Spanner 之后比较 OCC、复制和原子提交 |
| [L17 Memcached](#/c/mit-6.824-2021/lec/lec17?v=notes) | 数据库已更新，为什么缓存还会变旧；谁有资格回填？ | 区分缓存失效、回填许可与复制 KV 的线性一致性契约 |

这些案例用于分析设计取舍；2026 实验接口仍以固定代码和实验指导为准。

## 从重算走向不可信环境

四个兴趣专题可以沿两个问题展开：丢失的状态能否重建；面对不可信的参与者，哪些事实仍可验证？

| 专题 | 学习时抓住的问题 | 连接已有内容 |
|---|---|---|
| [L16 Spark](#/c/mit-6.824-2021/lec/lec16?v=notes) | 什么样的计算适合用 lineage 重算，而不是逐次复制所有中间写？ | 从 L1 MapReduce 进入迭代计算，对照 L15 FaRM 的可变事务状态 |
| [L18 SUNDR](#/c/mit-6.824-2021/lec/lec18?v=notes) | 服务器会撒谎时，签名能证明什么；为何仍会有彼此分开的历史？ | 对照 L12 Frangipani 的可信存储与锁服务假设 |
| [L19 Bitcoin](#/c/mit-6.824-2021/lec/lec19?v=notes) | 开放成员环境怎样决定双花冲突；交易有效与所在历史获采用有何区别？ | 对照 Raft 的固定成员多数与 SUNDR 的分叉约束 |
| [L20 Blockstack](#/c/mit-6.824-2021/lec/lec20?v=notes) | 链确定名字归谁后，文件内容、新鲜度和可用性由谁负责？ | 将 L19 的历史选择与命名、链外存储的职责分开 |

学习顺序可取 Spark 独立阅读，SUNDR → Bitcoin → Blockstack 连读。Blockstack 以指定的 **2016 论文**为准；Spark 可接着对照 [Ray 的任务、对象所有权与恢复](#/c/mit-6.824-2021/lec/update-ray?v=notes)。[L21 项目展示](#/c/mit-6.824-2021/lec/lec21?v=notes)则用八个项目检验设计与证据，当天指定的 AnalogicFS 阅读独立放在课程资料中。

## 固定版本与开发目录

```bash
git clone git://g.csail.mit.edu/6.5840-golabs-2026 6.5840
cd 6.5840
git switch -c study-2026 513cac0aef010750fc74688da8a395974a83cf7a
cd src
go version
```

要求 **Go 1.22 或更新版本**；固定提交的 `src/go.mod` 声明 `go 1.22`，模块名 `6.5840`。该提交作者与提交时间为 `2026-02-13 16:36:14 -0500`，提交说明 `update`。官网实验页使用 2026-11-08 快照；接口以已核对的代码与页面为准。

五个实验共享 `study-2026` 工作分支，不逐实验切换分支。官网建议学期内拉取更新，而本路线固定提交以便复现；升级时应同时更新代码、要求快照与映射。

### 实现入口与验收

**实验页通用命令框中的 `make qemu`、`make grade` 不适用于本课程。** 下列命令全部在实验仓库 `src/` 中执行；Makefile 先构建必要程序，再运行默认带 `-race` 的 Go 测试。

| 实验 | 实现入口（相对 `src/`） | 命令 / 测试位置 |
|---|---|---|
| Lab 1 | `mr/{coordinator,worker,rpc}.go` | `make mr`；`mr/mr_test.go` |
| Lab 2 | `kvsrv1/{client,server}.go`、`kvsrv1/lock/lock.go` | `make kvsrv1`、`make lock1`；`kvsrv1/kvsrv_test.go`、`kvsrv1/lock/lock_test.go` |
| Lab 3 | `raft1/raft.go`、接口 `raftapi/raftapi.go` | `make raft1`；`raft1/raft_test.go` |
| Lab 4 | `kvraft1/rsm/rsm.go`、`kvraft1/{client,server}.go` | `make rsm1`、`make kvraft1`；各包的测试文件 |
| Lab 5 | `shardkv1/client.go`、`shardctrler/shardctrler.go`、`shardgrp/{server,client}.go` | `make shardkv`；`shardkv1/shardkv_test.go` |

单阶段示例：`make RUN="-run 3A" raft1`，按需替换为 `3B` / `3C` / `3D`。Lab 4A 用 `make RUN="-run 4A" rsm1`，4B 用 `make RUN="-run 4B" kvraft1`，4C 分别对 `rsm1` 与 `kvraft1` 筛选。Lab 5 可用 `make RUN="-run 5A" shardkv`，替换为 `5B` / `5C`；5D 自行设计测试，没有通用 `5D` 目标。

这些是实现后的验收入口；取得骨架、编译成功和教程产出均不代表实验通过。

## 2021 → 2026 实验对照

| 2021 课内实验 | 本路线 2026 实验 | 接口变化 |
|---|---|---|
| Lab 1 MapReduce | Lab 1 MapReduce | socket 显式传参；使用 `make mr`，不套旧 `test-mr.sh` |
| 无独立同名实验 | Lab 2 KV Server + lock | 版本化 Get/Put、ErrMaybe |
| Lab 2 Raft | Lab 3 Raft A–D | `raft1` / `raftapi` / `tester1`；D 为日志压缩 |
| Lab 3 KV Raft | Lab 4 KV Raft A–C | A 通用 RSM；B 版本化 KV；C 双层快照 |
| Lab 4 Sharded KV | Lab 5 Sharded KV A–D | 控制器驱动迁移、恢复与并发；D 开放扩展 |

此表仅表示主题对应，不表示旧代码和测试兼容。2021 L6/L8 是当年 Lab 1 / Lab 2 A+B 的实验 Q&A，无需补看答疑视频；学习时直接使用本路线 [2026 Lab 1 实验指导](#/c/mit-6.824-2021/lab/mr?v=guide)与 [2026 Lab 3 实验指导](#/c/mit-6.824-2021/lab/raft?v=guide)。

想先看一次跨实验的完整推演，可以从[读到相同版本的两个上锁者](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-lock-race)走到 [RSM 的等待者](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-waiter)，最后看[分片迁移中怎样移交服务权](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes&section=lab-transfer)。

### 跨实验接口速查

- **MapReduce**：`MakeCoordinator(sockname, files, nReduce)`；`Worker(sockname, mapf, reducef)`。进程入口也接收 socket 参数。
- **KV**：`Get(key) (string, rpc.Tversion, rpc.Err)`；`Put(key, value, version) rpc.Err`。版本匹配才写入并递增；首次 RPC 得到 ErrVersion 表示未执行，重发后则可能应返回 ErrMaybe。
- **Raft**：`Start`、`GetState`、`Snapshot`、`PersistBytes`；经 `raftapi.ApplyMsg` 交付。持久化方法是 `tester1.Persister.Save(raftstate, snapshot)`，骨架旧注释中的 `SaveStateAndSnapshot` 不是该提交的方法名。
- **RSM**：`Submit(req any) (rpc.Err, any)`；服务实现 `DoOp(any)`、`Snapshot()`、`Restore([]byte)`，Lab 4/5 复用。
- **分片**：控制器提供 `InitConfig`、`Query`、`ChangeConfigTo`、`InitController`；分片组提供 `FreezeShard`、`InstallShard`、`DeleteShard`。迁移配置号 `Num` 与键版本号不同。
- **依赖**：Lab 5 控制器用 Lab 2 KV 存配置，分片组用 Lab 4 RSM 与 Lab 3 Raft。把配置存储也改成复制 KV 是 5D 扩展之一。

## Updates 与共享阅读

| 条目 | 对应 2026 内容 | 学习连接 |
|---|---|---|
| [线性一致性](#/c/mit-6.824-2021/lec/update-linearizability?v=notes) | L8、Lab 2 | KV 与锁之前必读 |
| [RSM、KV 与分片衔接](#/c/mit-6.824-2021/lec/update-lab-bridge?v=notes) | Lab 2–5；编者导读 | RSM、版本化 KV、快照，以及冻结／安装／删除、控制器恢复与并发目标选择 |
| [Paxos](#/c/mit-6.824-2021/lec/update-paxos?v=notes) | L4 | 对照 L5/L7 Raft：多数交集怎样继承旧决定，持久化与选主各负责什么 |
| [Go 模式](#/c/mit-6.824-2021/lec/update-go-patterns?v=notes) | L5 Russ Cox | 对照 L10 幻灯片，已有模式回链；语言和工程环境的阅读集中于本专题资料 |
| [验证](#/c/mit-6.824-2021/lec/update-verification?v=notes) | L15 IronFleet | 从 RSM 不变量走向协议模型、实现 refinement 和有条件的活性证明 |
| [AWS Lambda](#/c/mit-6.824-2021/lec/update-lambda?v=notes) | L17 Marc Brooker | 从启动关键路径理解工作集、按需加载、共享缓存与隔离 |
| [Ray](#/c/mit-6.824-2021/lec/update-ray?v=notes) | L18 | 对照 L16 Spark：任务与对象的依赖、所有权、回收和恢复条件 |
| [实用拜占庭容错](#/c/mit-6.824-2021/lec/update-bft?v=notes) | L21 Derek Leung | 固定成员的恶意行为容错；把认证、prepared、提交、换届与检查点分开 |

**课件按学期分开看。** 2021 年原课中，[Russ Cox 的 Go 课件](#/c/mit-6.824-2021/lec/lec10?v=draft&section=p01)有 78 页；其余课堂看当年录下的板书、代码、论文批注或项目投屏。2026 年课表另有三份独立课件：[Go 模式 · 73 页](#/c/mit-6.824-2021/lec/update-go-patterns?v=materials&section=p01)、[Lambda · 57 页](#/c/mit-6.824-2021/lec/update-lambda?v=materials&section=p01)、[PBFT · 23 页](#/c/mit-6.824-2021/lec/update-bft?v=materials&section=p01)。这些增补没有对应录像，直接读「课程资料」里的原页与译注。

2026 年链式复制与 SUNDR 使用的论文与 2021 年相同。两版讲义的差别见 [L11 课程资料 §7](#/c/mit-6.824-2021/lec/lec11?v=materials) 和 [L18 课程资料 §7](#/c/mit-6.824-2021/lec/lec18?v=materials)；指定阅读范围以对应年度为准。2026 L10 Raft 问答可在做 Lab 3 时补读。

四个专题可以从三个问题串起来：**Paxos** 在换提案者时怎样保住已选值；**IronFleet** 怎样把协议层的论证一直连接到可执行代码；**PBFT** 在副本可能撒谎时，哪些证据仍可被下一届继承。**Go 模式** 则回到实现端，检查共享状态、通信与终止之间的责任。它们是理解上的拓展，不增加五个实验的提交要求。论文精读分别集中于各专题的课程资料，读完不代表已运行协议、证明器或实验。

**MapReduce (2004)** 由 [L1 课程资料](#/c/mit-6.824-2021/lec/lec01?v=materials)集中精读。**Raft extended (2014)** 由 [L5 课程资料](#/c/mit-6.824-2021/lec/lec05?v=materials)集中展开：L5 读至 §5 末，L7 读 §7 至末、跳过 §6；L7 不再建第二份论文正文。Lab 3 不实现成员变更，Lab 4 回看快照。论文的请求编号去重与免日志读是阅读主题，2026 实验仍以版本化 Put、实际索引和恢复契约为准。**事务**指定章节放 L13，**线性一致性**论文至 §3.1 放对应 Updates。

Go 的共享工具入口为 A Tour of Go、The Go Memory Model、race detector 文档；动态网页应对照所用工具链，不当作 2021 原文。L2 的 Go Tour 是共享入门入口，不在各讲重复翻译；L2 讲义／代码与 L10 幻灯片均随课堂译稿走读，不再制作重复的 materials 标签。

排查并发时，先用 `-race` 检查实际执行中的冲突访问；观察阻塞可看 goroutine 栈。在 Unix 上 `Ctrl-\` 会让程序打印栈并退出；导入 `net/http/pprof` 的 HTTP 服务可通过 `/debug/pprof/goroutine` 查看在线栈。具体模式见 [L10](#/c/mit-6.824-2021/lec/lec10?v=notes)。Go 1.22 循环变量和 Go 1.23 timer 的变化均在该讲标注，不将 2021 经验直接当作所有新版本语义。

阅读时区分 replication / sharding、retry / at-most-once、commit / apply、term / version / configuration number，以及 snapshot / persistence。先完成 [Lab 2 的可靠 KV 与锁](#/c/mit-6.824-2021/lab/kvsrv?v=guide)，再加入重试与 ErrMaybe；一致性定义在 Updates，具体实现思路在实验指导。

## 引用与来源

### 课程与视频

- MIT 6.824 Spring 2021：[官方课表](http://nil.csail.mit.edu/6.824/2021/schedule.html)、[课程信息](http://nil.csail.mit.edu/6.824/2021/general.html)。课程讲师 Frans Kaashoek；L10 嘉宾 Russ Cox。
- 官方课表所列 20 条录像来自 MIT 6.824: Distributed Systems，原片元数据均标注 CC Attribution，未注明具体版本。L15 FaRM 的两段分别从零计时，页头打开第一条，续讲可从译稿中的图下时间进入。

| 条目 | 实际视频标题 | 时长 / 上传日 | 已获取英文自动字幕 |
|---|---|---|---|
| [L1](https://www.youtube.com/watch?v=WtZ7pcRSkOA) | Lecture 1: Introduction | 79:08 / 2021-02-16 | 1906 条 |
| [L2](https://www.youtube.com/watch?v=oZR76REwSyA) | Lecture 2: RPC and Threads | 67:07 / 2021-02-18 | 1898 条 |
| [L3](https://www.youtube.com/watch?v=6ETFk1-53qU) | Lecture 3: GFS | 66:17 / 2021-02-23 | 1860 条 |
| [L4](https://www.youtube.com/watch?v=gXiDmq1zDq4) | Lecture 4: Primary-Backup Replication | 93:00 / 2021-02-25 | 2484 条，含课后问答 |
| [L5](https://www.youtube.com/watch?v=R2-9bsKmEbo) | Lecture 5: Fault Tolerance: Raft (1) | 99:22 / 2021-03-02 | 2426 条 |
| [L7](https://www.youtube.com/watch?v=h3JiQ_lnkE8) | Lecture 7: Fault Tolerance: Raft (2) | 108:46 / 2021-03-11 | 2732 条 |
| [L9](https://www.youtube.com/watch?v=HYTDDLo2vSE) | Lecture 9: Zookeeper | 82:50 / 2021-03-18 | 2239 条，含课后问答 |
| [L10](https://www.youtube.com/watch?v=IdCbMO0Ey9I) | Lecture 10: Guest Lecture on Go: Russ Cox | 95:27 / 2021-03-25 | 3145 条，含课后问答 |
| [L11](https://www.youtube.com/watch?v=1uUcW-Mqg5o) | Lecture 11: Chain Replication | 94:19 / 2021-03-30 | 2360 条，36 段译述 |
| [L12](https://www.youtube.com/watch?v=jPrUxfIcWWs) | Lecture 12: Cache Consistency: Frangipani | 87:58 / 2021-04-06 | 2198 条，33 段译述 |
| [L13](https://www.youtube.com/watch?v=B6btpukqHpM) | Lecture 13: Distributed Transactions | 81:29 / 2021-04-08 | 1893 条，含课后问答 |
| [L14](https://www.youtube.com/watch?v=ZulDvY429B8) | Lecture 14: Spanner | 97:09 / 2021-04-15 | 2326 条，含课后问答 |
| [L15 第一条](https://www.youtube.com/watch?v=07xsfL5E8Ck) | Lecture 15: Optimistic Concurrency Control (FaRM) | 94:37 / 2021-04-27 | 2459 条，33 段译述 |
| [L15 续集](https://www.youtube.com/watch?v=XwU4jKhBxws) | Lecture 15 continued: Optimistic Concurrency Control (FaRM) pt. 2 | 27:57 / 2021-04-30 | 711 条，12 段独立时间轴 |
| [L16](https://www.youtube.com/watch?v=qXb5rDGqFdc) | Lecture 16: Big Data: Spark | 78:48 / 2021-04-30 | 2026 条，30 段译述；课表日期为 4 月 29 日 |
| [L17](https://www.youtube.com/watch?v=eYZg0YJtFEE) | Lecture 17: Cache Consistency: Memcached at Facebook | 104:15 / 2021-05-04 | 2535 条，38 段译述 |
| [L18](https://www.youtube.com/watch?v=FxwjSs_xSBM) | Lecture 18: Fork Consistency, SUNDR | 91:04 / 2021-05-06 | 2149 条，35 段译述 |
| [L19](https://www.youtube.com/watch?v=yB6m8EjAqPU) | Lecture 19: Peer-to-Peeer: Bitcoin（原题拼写） | 82:44 / 2021-05-11 | 2163 条，33 段译述 |
| [L20](https://www.youtube.com/watch?v=DnyBPxo3B6I) | Lecture 20: Blockstack | 89:43 / 2021-05-18 | 2363 条，34 段译述 |
| [L21](https://www.youtube.com/watch?v=bu41Qt9G5Qo) | Lecture 21: Project Presentations | 98:00 / 2021-05-20 | 2829 条，43 段译述 |

课堂按英文自动字幕和原片画面译述，不是逐句听写。板书和投屏按教学节点取帧，裁去无关边框与会议小窗，不补画被挡住的笔迹。分组讨论没有录下的内容、共享中断和未答清的问题在对应讲次说明；项目展示只记录现场可见结果和报告者的说法，不等于独立复现。

### 2021 指定阅读入口

| 讲次 | 指定阅读或课堂材料 |
|---|---|
| L1 | [MapReduce (2004)](http://nil.csail.mit.edu/6.824/2021/papers/mapreduce.pdf) |
| L2 | [Go tutorial](http://tour.golang.org/)、[crawler.go](http://nil.csail.mit.edu/6.824/2021/notes/crawler.go)、[kv.go](http://nil.csail.mit.edu/6.824/2021/notes/kv.go)、[vote examples](http://nil.csail.mit.edu/6.824/2021/notes/condvar.tar.gz) |
| L3 | [GFS (2003)](http://nil.csail.mit.edu/6.824/2021/papers/gfs.pdf) |
| L4 | [Fault-Tolerant Virtual Machines (2010)](http://nil.csail.mit.edu/6.824/2021/papers/vm-ft.pdf) |
| L5 / L7 | [Raft extended (2014)](http://nil.csail.mit.edu/6.824/2021/papers/raft-extended.pdf) |
| L6 / L8 | 实验答疑，课表无指定论文、讲义或录像 |
| L9 | [ZooKeeper (2010)](http://nil.csail.mit.edu/6.824/2021/papers/zookeeper.pdf) |
| L10 | [Russ Cox 幻灯片](https://swtch.com/mit-6824-go-2021.pdf) |
| L11 | [Chain Replication (2004)](http://nil.csail.mit.edu/6.824/2021/papers/cr-osdi04.pdf) |
| L12 | [Frangipani](http://nil.csail.mit.edu/6.824/2021/papers/thekkath-frangipani.pdf) |
| L13 | [6.033 Chapter 9](https://ocw.mit.edu/resources/res-6-004-principles-of-computer-system-design-an-introduction-spring-2009/online-textbook/)：§9.1.5、§9.1.6、§9.5.2、§9.5.3、§9.6.3 |
| L14 | [Spanner (2012)](http://nil.csail.mit.edu/6.824/2021/papers/spanner.pdf) |
| L15 | [FaRM (2015)](http://nil.csail.mit.edu/6.824/2021/papers/farm-2015.pdf) |
| L16 | [Spark (2012)](http://nil.csail.mit.edu/6.824/2021/papers/zaharia-spark.pdf) |
| L17 | [Memcached (2013)](http://nil.csail.mit.edu/6.824/2021/papers/memcache-fb.pdf) |
| L18 | [SUNDR (2004)](http://nil.csail.mit.edu/6.824/2021/papers/li-sundr.pdf)，课表范围原文：until Section 3.4 |
| L19 | [Bitcoin (2008)](http://nil.csail.mit.edu/6.824/2021/papers/bitcoin.pdf)、[Michael Nielsen 协议说明](http://www.michaelnielsen.org/ddi/how-the-bitcoin-protocol-actually-works) |
| L20 | [BlockStack (2016)](http://nil.csail.mit.edu/6.824/2021/papers/blockstack-atc16.pdf) |
| L21 | [AnalogicFS experience paper](http://nil.csail.mit.edu/6.824/2021/papers/katabi-analogicfs.pdf) |

### 实验与新版补充

- MIT 6.5840 Spring 2026：[课表](https://pdos.csail.mit.edu/6.824/schedule.html)、[Go 环境](https://pdos.csail.mit.edu/6.824/labs/go.html)；课表与既有讲义采用 2026-11-08 快照，后续新增来源按各自实际抓取时间固定，无年份 URL 不保证长期不变。
- 实验要求：[Lab 1](https://pdos.csail.mit.edu/6.824/labs/lab-mr.html)、[Lab 2](https://pdos.csail.mit.edu/6.824/labs/lab-kvsrv1.html)、[Lab 3](https://pdos.csail.mit.edu/6.824/labs/lab-raft1.html)、[Lab 4](https://pdos.csail.mit.edu/6.824/labs/lab-kvraft1.html)、[Lab 5](https://pdos.csail.mit.edu/6.824/labs/lab-shard1.html)。
- Go：[Tour](https://go.dev/tour/)、[Memory Model](https://go.dev/ref/mem)、[Race Detector](https://go.dev/doc/articles/race_detector)。
- Go 版本校注：[Go 1.22 语言变更](https://go.dev/doc/go1.22)、[Go 1.23 Timer Channel Changes](https://go.dev/wiki/Go123Timer)，已针对循环变量与 timer 回收规则读取；不等于已通读所有 Go 文档。
- 线性一致性共享阅读：[论文](https://pdos.csail.mit.edu/6.824/papers/p463-herlihy.pdf)至 §3.1、[FAQ](https://pdos.csail.mit.edu/6.824/papers/linearizability-faq.txt)，分别集中于 Updates 的课程资料与笔记。
- 新版讲义：[Paxos](https://pdos.csail.mit.edu/6.824/notes/l-paxos.txt)、[Go patterns](https://pdos.csail.mit.edu/6.824/notes/Go-MIT6824-2026.pdf)、[线性一致性](https://pdos.csail.mit.edu/6.824/notes/l-linearizability.txt)、[Raft 问答](https://pdos.csail.mit.edu/6.824/notes/l-raft-QA.txt)、[Chain Replication](https://pdos.csail.mit.edu/6.824/notes/l-cr.txt)、[验证](https://pdos.csail.mit.edu/6.824/notes/l-ironfleet.txt)、[Lambda](https://pdos.csail.mit.edu/6.824/notes/mbrooker_cs_slides_2026.pdf)、[Ray](https://pdos.csail.mit.edu/6.824/notes/l-ray.txt)、[SUNDR](https://pdos.csail.mit.edu/6.824/notes/l-sundr.txt)、[BFT](https://pdos.csail.mit.edu/6.824/notes/l-bft.txt)。论文入口见各讲元数据与官方课表。

### 版本与署名

- MIT [2021 课程首页](http://nil.csail.mit.edu/6.824/2021/)与 [2026 课程首页](https://pdos.csail.mit.edu/6.824/)对课程自有文字标注 [CC BY 3.0 US](https://creativecommons.org/licenses/by/3.0/us/)。本站中文整理、校注和示意图与原件分开；不把这一许可套给嘉宾幻灯片、外链论文、教材或录像。
- L3、L4、L5、L7、L9、L11 的讲义是 2021 课表链接的版本，部分页首仍印着 2020 年，另有讲义在课后修订。课堂图像以 2021 年各讲原片为准，不用讲义日期推定上课画面。
- L10 采用 [Russ Cox 2021 年课件](https://swtch.com/mit-6824-go-2021.pdf)。书面增补采用 2026 年课表中的 Russ Cox、Marc Brooker 和 [Derek Leung](https://pdos.csail.mit.edu/6.824/notes/65840-pbft.pdf)三份课件。部分文件在课后更新，按所链接的 PDF 物理页对读，不推定每页都在课堂展示。
- L13 用 [MIT 教材 v5.0](https://ocw.mit.edu/courses/res-6-004-principles-of-computer-system-design-an-introduction-spring-2009/pages/online-textbook/) 指定的五节及后续勘误，按教材本身的 [CC BY-NC-SA 3.0 US](https://creativecommons.org/licenses/by-nc-sa/3.0/us/) 处理。L18 的 SUNDR 主读范围止于 §3.3.2。L19 的 Nielsen 文章原址不可用，改读 [UBC 保存的 2013 年文章快照](https://www.cs.ubc.ca/~bestchai/teaching/cs538b_2014w2/how-bitcoin-actually-works.pdf)，不含原网站评论。L21 的 AnalogicFS 是另读的趣味伪论文，不是学生项目。
