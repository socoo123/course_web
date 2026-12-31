---
source: Stanford CS336 Spring 2026 官网、Stanford Online 当季录像、固定版讲义和作业；学习路线与图解由本站编写。
license: 本页为编者自主学习导航，不是官方讲义译文；外链材料分别核实许可，不据公开访问推定全文翻译权。
status: 时间定位来自当季字幕，不代表已逐句听校。论文阅读范围见各归属页，不宣称复现论文实验。第 18 讲尚缺可核实的课堂来源。
---

# 从零构建语言模型：公共资料与学习路线

## 从一条可解释的训练闭环开始

给定文本，怎样把它变成 token、变成批次、变成预测下一个 token 的概率，再变成可重复的训练与评测？先把这条闭环写清楚，再讨论模型能做多大、数据怎样选、GPU 怎样跑得更快。

本路线以 **2026 年五份官方作业**串起模型、系统、缩放规律、数据和后训练。课程保留官方 L01–L19 编号，其中 L18、L19 为嘉宾课；8 个「先修」与 16 个「专题」是编者补充，不是新增的 Stanford 讲次。侧栏按建议学习顺序穿插这些条目，不伪造官方周次。

第一次读，先在**课程笔记**里猜结果，再点图旁的「下一步」核对。比如[六个头共用两组记录](#/c/stanford-cs336-2026/lec/lec03?v=notes&section=kv-share)，先数查询有几条，再数缓存有几份。关上推导也能做这道题。想检验自己是否真的懂了，换一个长度或一个输入，试着说出图上哪些数字会变。

- **中文译稿**按发言顺序保留例子、追问和纠正。小节时间定位讲述；“预览约”表示在那个时点见到了相关内容，不一定是首次换页。点图放大，图下读中文译注，点时间回到原片。
  - 有 PPT 的讲次直接读英文原页，例如[第 3 讲的 Transformer 结构图](#/c/stanford-cs336-2026/lec/lec03?v=draft&section=p03)。点页码打开官方 PDF。
  - 编程课按事件展示讲义原图、代码与运行记录。先看[第 6 讲的三组 GELU 计时](#/c/stanford-cs336-2026/lec/lec06?v=draft&section=race)，再对照下面的课堂截图。讲义经过修订，读数不一定相同。
  - 第 19 讲没有配套讲义，直接看[原片里两组吞吐量的柱状图](#/c/stanford-cs336-2026/lec/lec19?v=draft&section=cpd-result)。[第 10 讲的投机解码演示](#/c/stanford-cs336-2026/lec/lec10?v=draft&section=draft-proposal)也可以逐张看草稿如何变成最后的回答。
- **课程资料**回答课外阅读中的具体问题。试着在[“猫追球”里先分配份额再遮住答案](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=attention-read)，看看答案没有被直接读到，为什么仍会影响结果。获准译文、编者解释和自拟实验分别标注。
- **实验说明 / 实验指导**分别列出要求与调试思路，不给完整实现。先修和专题是自学读物，没有虚构的课堂译稿；[量化与微调](#/c/stanford-cs336-2026/lec/ext11?v=materials)另有两篇论文精读。

### 对照英文讲义时，先看链接里的单位

- 链接末尾是 `#page=32`，表示从封面开始数的第 32 个 PDF 页面。老师可能回翻、跳过某页或分几次揭示一张图。要找发言，请用译稿的小节时间，别把页码顺序当成上课顺序。
- 链接里有 `trace` 和 `step`，打开的是程序执行记录。先看高亮行，再看当时的变量。同一行在循环里会出现多次，**行号相同不表示变量相同**。例如第 1 讲的合并表每轮都长一项；官网的 `step` 从 0 开始计数，不是录像秒数。
- 第 2 讲请选 **recording version** 对照录像。当前版的改动不会倒过来改变讲者当时看见的结果。遇到注释和运行值不符，先按单位复算，再看讲者有没有当场更正。

## 先修自检

如果还不能独立写出小型神经网络的训练循环，先学习站内[《动手学深度学习》](#/c/d2l-pytorch-2021)。已有基础者按下表自检，不必为了顺序把所有桥接从头重学。

| 进入位置 | 编者桥接 | 自检目标 |
|---|---|---|
| L01 前 | [Python 实验工程基础](#/c/stanford-cs336-2026/lec/bridge04?v=notes) | 读到两行却数出零个字符，能[沿文件游标找错](#/c/stanford-cs336-2026/lec/bridge04?v=notes&section=py-cursor)，用[运行记录](#/c/stanford-cs336-2026/lec/bridge04?v=notes&section=py-rerun)复查输入 |
| L01 前 | [概率、信息论与语言建模](#/c/stanford-cs336-2026/lec/bridge02?v=notes) | 同一句话的概率都是一成，能解释[为什么困惑度不同](#/c/stanford-cs336-2026/lec/bridge02?v=notes&section=byte-base) |
| L02 前 | [线性代数与张量形状](#/c/stanford-cs336-2026/lec/bridge01?v=notes) | 报表形状没变，能[从多卖的一杯茶定位错轴](#/c/stanford-cs336-2026/lec/bridge01?v=notes&section=spot-delta)，说清乘法、广播和归约各动哪一栏 |
| L02 前 | [PyTorch 的内存语义](#/c/stanford-cs336-2026/lec/bridge05?v=notes) | 能[沿步长找出展平失败的原因](#/c/stanford-cs336-2026/lec/bridge05?v=notes&section=flat-fail)，预判[改一格时谁会跟着变](#/c/stanford-cs336-2026/lec/bridge05?v=notes&section=flat-copy) |
| L02 前 | [浮点数与数值稳定性](#/c/stanford-cs336-2026/lec/bridge07?v=notes) | 能解释[为什么 1001 和 999 会打平](#/c/stanford-cs336-2026/lec/bridge07?v=notes&section=score-grid)，区分存储时舍入与[求和时溢出](#/c/stanford-cs336-2026/lec/bridge07?v=notes&section=sum-width) |
| L02 前 | [资源估算与实验纪律](#/c/stanford-cs336-2026/lec/bridge08?v=notes) | 权重只占 2 MiB，能[找出超过 13 MiB 的时刻](#/c/stanford-cs336-2026/lec/bridge08?v=notes&section=peak-live)，说清[计时器在等什么](#/c/stanford-cs336-2026/lec/bridge08?v=notes&section=async-clock) |
| L03 前 | [反向传播与自动微分](#/c/stanford-cs336-2026/lec/bridge03?v=notes) | 总分仍是 28，能[查出哪条回路断了](#/c/stanford-cs336-2026/lec/bridge03?v=notes&section=bp-cut)，区分零梯度、没有梯度和[上轮留下的梯度](#/c/stanford-cs336-2026/lec/bridge03?v=notes&section=bp-buffer) |
| L03 前 | [自回归模型训练闭环](#/c/stanford-cs336-2026/lec/bridge06?v=notes) | 能[改一个未来词检查泄漏](#/c/stanford-cs336-2026/lec/bridge06?v=notes&section=future-test)，解释[只恢复权重会丢掉什么](#/c/stanford-cs336-2026/lec/bridge06?v=notes&section=resume-mark) |

官网要求熟练 Python、深度学习与 PyTorch、基本系统优化知识，以及微积分、线性代数、概率统计。桥接用于补缺，不把高实现强度的课程变成无需基础的入门课。

## 主线与动手顺序

| 阶段 | 官方讲次 | 动手连接 | 学完要回答的问题 |
|---|---|---|---|
| 模型闭环 | [L01 分词](#/c/stanford-cs336-2026/lec/lec01?v=notes)、[L02 PyTorch 与资源核算](#/c/stanford-cs336-2026/lec/lec02?v=notes)、[L03 架构](#/c/stanford-cs336-2026/lec/lec03?v=notes)、[L04 Attention 替代与 MoE](#/c/stanford-cs336-2026/lec/lec04?v=notes) | [A1 完整说明](#/c/stanford-cs336-2026/lab/a1-basics?v=zh) / [概念与调试指导](#/c/stanford-cs336-2026/lab/a1-basics?v=guide) | 从文本到 loss 的每一步是什么，模型和优化器状态如何保存？ |
| 训练系统 | [L05 GPU / TPU](#/c/stanford-cs336-2026/lec/lec05?v=notes)、[L06 Kernel / Triton](#/c/stanford-cs336-2026/lec/lec06?v=notes)、[L07](#/c/stanford-cs336-2026/lec/lec07?v=notes) / [L08 并行训练](#/c/stanford-cs336-2026/lec/lec08?v=notes) | [A2 完整说明](#/c/stanford-cs336-2026/lab/a2-systems?v=zh) / [概念与诊断指导](#/c/stanford-cs336-2026/lab/a2-systems?v=guide) | 瓶颈在计算、内存还是通信；优化前后是否仍算同一个东西？ |
| 预算与评测 | [L09](#/c/stanford-cs336-2026/lec/lec09?v=notes) / [L11 Scaling Laws](#/c/stanford-cs336-2026/lec/lec11?v=notes)、[L10 推理](#/c/stanford-cs336-2026/lec/lec10?v=notes)、[L12 评测](#/c/stanford-cs336-2026/lec/lec12?v=notes) | [A3 完整说明](#/c/stanford-cs336-2026/lab/a3-scaling?v=zh) / [概念与实验设计指导](#/c/stanford-cs336-2026/lab/a3-scaling?v=guide) | 有限预算下怎样分配模型与数据，外推证据和评测协议是什么？ |
| 数据流水线 | [L13 数据来源](#/c/stanford-cs336-2026/lec/lec13?v=notes)、[L14 数据处理](#/c/stanford-cs336-2026/lec/lec14?v=notes)、[数据配方与污染审计](#/c/stanford-cs336-2026/lec/ext13?v=notes) | [A4 完整说明](#/c/stanford-cs336-2026/lab/a4-data?v=zh) / [概念与自查指导](#/c/stanford-cs336-2026/lab/a4-data?v=guide) | 过滤、去重与混合改变了什么，污染审计能排除哪些风险、仍留下哪些未知？ |
| 后训练 | [L15 SFT / RLHF](#/c/stanford-cs336-2026/lec/lec15?v=notes)、[L16 RLVR](#/c/stanford-cs336-2026/lec/lec16?v=notes)、[L17 对齐与多模态](#/c/stanford-cs336-2026/lec/lec17?v=notes) | A5 推理：[说明](#/c/stanford-cs336-2026/lab/a5-reasoning?v=zh) / [概念指导](#/c/stanford-cs336-2026/lab/a5-reasoning?v=guide)；安全选做：[说明](#/c/stanford-cs336-2026/lab/a5-safety-optional?v=zh) / [概念指导](#/c/stanford-cs336-2026/lab/a5-safety-optional?v=guide) | 学习信号来自示范、偏好还是可验证奖励；奖励变高意味着什么，图像特征怎样接入语言模型？ |
| 研究练习 | [L19 Dan Fu 嘉宾课](#/c/stanford-cs336-2026/lec/lec19?v=notes)、[技术报告与源码阅读方法](#/c/stanford-cs336-2026/lec/ext16?v=notes) | 自拟综合项目：[说明](#/c/stanford-cs336-2026/lab/capstone?v=zh) / [研究指导](#/c/stanford-cs336-2026/lab/capstone?v=guide) | 能否用清楚的对照实验支持一个有限结论，而非只展示最好的一次结果？ |

L09 → L10 → L11 → L12 仍按官方顺序学习；表中把两次 Scaling Laws 合在同一问题下。嘉宾课只沿用官网姓名，实际主题依据对应录像核实，不凭嘉宾研究方向猜写；研究练习不以取得所有嘉宾录像为前提。

### 官方作业和自拟项目的边界

五份必做作业是 **A1–A5**。A5 安全对齐是同一作业的 **Optional Part 2**，不是 Assignment 6；自拟综合项目也不是官方作业。为了沿用站点的数字实验页头，A5 两个入口都用 `LAB 5`，自拟项目用 `LAB 0` 并在标题、目标中明示身份。

难度星级、学习顺序和“核心 / 选读”是编者建议，不是 Stanford 评分权重。页面课程进度不计选读；实验任务进度会包含选做和自拟项目，表示个人阅读与实践勾选，不代表官方成绩。A1–A5入口按固定讲义的正式任务编号导航；字母子问、交付物、约束与测试合同在各实验说明逐项展开，自拟项目另用编者任务。

自拟项目分两条线：一条用自己训练的小模型研究数据、架构或优化；另一条选有相应基础能力的开放模型研究后训练。不要把 TinyStories 上的小模型直接当成已经具备 GSM8K 数学解题能力的基座。

### 用可交付证据收尾，而非把页面读完

选择下面一种终点，不必把“学完课程”理解为必须复现所有论文或购买原规模算力：

| 学习终点 | 应独立交出的证据 | 不能据此声称 |
|---|---|---|
| 理解训练闭环 | 一张自己核对过形状、标签、掩码、梯度、恢复状态的训练账本；能解释每个状态为何存在 | 已实现或通过五份官方作业 |
| 理解系统取舍 | 为同一工作负载列计算、内存、通信与延迟约束；若有测量，保留环境、预热、样本与失败运行 | 估算就是实测吞吐；换硬件仍可直接比较性能 |
| 评判论文结论 | 按 ext16 把一条主张连到固定版本、指标分母、实现合同与实验条件，指出尚缺哪一段证据 | 读过摘要等于精读全文；静态读过测试等于运行通过 |
| 完成自拟研究 | 从综合项目两条路线选一条，交出公平基线、一个主变化、预算、跨种子结果及可复现报告；负结果同样可交付 | TinyStories 小模型天然会做 GSM8K；单次最高分就是可靠改进 |

先用 [L12 的评测问题](#/c/stanford-cs336-2026/lec/lec12?v=notes)检查指标与数据分割，再用 [ext16 的证据链](#/c/stanford-cs336-2026/lec/ext16?v=notes)检查结论依据，最后进入[自拟项目研究指导](#/c/stanford-cs336-2026/lab/capstone?v=guide)。若预算或权限不足，交出明确标为“设计与机制学习”的工件，不能把未运行的实验填成结果。

## 深挖专题怎么选

| 读完主线 | 编者专题 | 聚焦的问题 |
|---|---|---|
| L02–L03 | [稳定计算与梯度诊断](#/c/stanford-cs336-2026/lec/ext01?v=notes)、[优化器与训练动态](#/c/stanford-cs336-2026/lec/ext02?v=notes) | 损失没变，[更新量为什么小了百倍](#/c/stanford-cs336-2026/lec/ext01?v=notes&section=dx-scale)？梯度转向了，[参数为什么还往回走](#/c/stanford-cs336-2026/lec/ext02?v=notes&section=opt-turn)？ |
| L03–L04 | [位置编码与长上下文](#/c/stanford-cs336-2026/lec/ext03?v=notes) | 续算两格时，[掩码的台阶从哪一列开始](#/c/stanford-cs336-2026/lec/ext03?v=notes&section=chunk-edge)？怎样[分开测长度和距离](#/c/stanford-cs336-2026/lec/ext03?v=notes&section=length-gap)？ |
| L04、L10 | [Attention 的资源账本](#/c/stanford-cs336-2026/lec/ext04?v=notes) | [整块跳过和算完再遮](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=causal-work)省的乘法一样多吗？[共享 KV](#/c/stanford-cs336-2026/lec/ext04?v=notes&section=group-store)又省了哪一笔？ |
| L05–L06 | [FlashAttention 数学推导](#/c/stanford-cs336-2026/lec/ext05?v=notes)、[GPU 性能分析方法](#/c/stanford-cs336-2026/lec/ext06?v=notes) | 只见半行，[怎样把旧结果换到新刻度](#/c/stanford-cs336-2026/lec/ext05?v=notes&section=fa-scale)？内核快了一倍，[整步为什么仍要 16 毫秒](#/c/stanford-cs336-2026/lec/ext06?v=notes&section=trace-path)？ |
| L07–L08 | [集合通信算法](#/c/stanford-cs336-2026/lec/ext07?v=notes)、[分片训练与恢复](#/c/stanford-cs336-2026/lec/ext08?v=notes)、[MoE 的系统问题](#/c/stanford-cs336-2026/lec/ext09?v=notes) | [沿环传完的和](#/c/stanford-cs336-2026/lec/ext07?v=notes&section=cc-reduce)、[重启后的参数](#/c/stanford-cs336-2026/lec/ext08?v=notes&section=sh-reshard)和[两个同名词元的输出](#/c/stanford-cs336-2026/lec/ext09?v=notes&section=moe-return)，分别该交给谁？ |
| L10 | [推理服务与 KV 内存管理](#/c/stanford-cs336-2026/lec/ext10?v=notes) | 两个请求[从共享到分叉](#/c/stanford-cs336-2026/lec/ext10?v=notes&section=kv-copy-on-write)，第三个请求[还要等多久](#/c/stanford-cs336-2026/lec/ext10?v=notes&section=serve-gaps)？ |
| L10 后可独立阅读，L15 再回用 | [量化与参数高效微调](#/c/stanford-cs336-2026/lec/ext11?v=notes) | 冻结的权重[为什么还要参与反向](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=back-route)？[合并再量化](#/c/stanford-cs336-2026/lec/ext11?v=notes&section=merge-grid)还能得到同样的分数吗？ |
| L09、L11 | [Scaling Laws 的统计方法](#/c/stanford-cs336-2026/lec/ext12?v=notes) | 两条线[都穿过已知点](#/c/stanford-cs336-2026/lec/ext12?v=notes&section=fork)，下一笔钱花在哪里？[拿新点重拟合](#/c/stanford-cs336-2026/lec/ext12?v=notes&section=refit)后还能用它打分吗？ |
| L12–L14 | [数据配方与污染审计](#/c/stanford-cs336-2026/lec/ext13?v=notes) | [换一下去重和过滤的顺序](#/c/stanford-cs336-2026/lec/ext13?v=notes&section=recipe-order)，哪篇会消失？[抽查一百次都没命中](#/c/stanford-cs336-2026/lec/ext13?v=notes&section=zero)，能排除多少污染？ |
| L15–L16 | [后训练目标统一推导](#/c/stanford-cs336-2026/lec/ext14?v=notes) | 同一句指路回答，[为什么既变多又变少](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=route-roles)？[改用每词平均](#/c/stanford-cs336-2026/lec/ext14?v=notes&section=pair-length)会让胜负翻转吗？ |
| L17 | [多模态连接方式](#/c/stanford-cs336-2026/lec/ext15?v=notes) | 模型把取餐号当成了金额。是[候选里没有正确答案](#/c/stanford-cs336-2026/lec/ext15?v=notes&section=missing-total)，还是[压缩时丢了细节](#/c/stanford-cs336-2026/lec/ext15?v=notes&section=thin-grid)？ |
| L03、L08、L10、L16 | [技术报告与源码阅读方法](#/c/stanford-cs336-2026/lec/ext16?v=notes) | [同样四张答卷](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=six-ballots)怎么得出三个分数？写进配置的采样参数[真的发出去了吗](#/c/stanford-cs336-2026/lec/ext16?v=notes&section=forward-field)？ |

如果需要复习内存层级、锁与并发，可回看[操作系统工程](#/c/mit-6.s081-2020)；分析多机通信、故障和恢复时，可对照[分布式系统](#/c/mit-6.824-2021)。这两门课提供思考工具，但训练并行不等同于 Raft 共识。

## 共享环境与实验纪律

### 把代码版本、运行环境和数据分开记录

每份作业有自己的官方仓库，不假定它们共用一个环境或一个提交。开始实验前，按该仓库的说明建立隔离环境，使用其声明的 Python 与依赖版本，并记录：

1. 仓库 URL、完整提交 SHA、讲义版本及本地改动。
2. Python、PyTorch、加速器运行时与驱动版本；设备型号、设备数量和可用内存。
3. 数据来源、版本、许可、处理脚本、训练 / 验证 / 测试划分和 tokenizer 版本。
4. 随机种子、配置、有效训练 token 数、精度、并行方式与 checkpoint 路径。
5. 结果指标、测量方法、实际耗时，以及失败和中断记录。

先检查已有环境，而不是直接复制其他课程的安装命令。下面只是信息采集命令，不安装依赖，也不代替作业测试：

```bash
python --version
git --version
# 仅在已安装 PyTorch 的实验环境内执行：
python -c "import torch; print(torch.__version__); print('CUDA available:', torch.cuda.is_available())"
# 仅在有 NVIDIA GPU 与相应驱动的主机执行：
nvidia-smi
```

不要把 `cuda.is_available()` 为真当成性能或多卡通信验收；为假也不等于所有 CPU 学习实验都不能做。Apple Silicon 的 MPS 后端不是 CUDA / Triton 实验的等价替代。具体依赖安装、训练和评分命令分别属于各作业的固定版本说明；xv6 的 `make qemu`、`make grade` 不适用于 CS336。

### 先查正确性，再花算力

官网建议先在 CPU 上调试正确性，再用作业推荐数量的 GPU 做训练或性能测量。本站把两种运行路径分开：

| 路径 | 可以说明什么 | 不能声称什么 |
|---|---|---|
| 官方规模实验 | 在指定数据、模型、硬件和评测协议下完成题目要求 | 不能以另一种硬件的一次结果替代全部官方测量 |
| 低资源教学实验（编者补充） | 用小形状、小数据或短运行验证局部机制与接口 | 不能据此声称完成官方规模训练、复现论文质量或获得正式成绩 |

开始长训练前，先估算内存和时间，写下预算上限与停止条件。记录峰值内存、吞吐、训练 token 数和精度，不只记最终 loss。GPU 测时需考虑异步执行、预热和同步；这些细节在系统专题展开，不在这里重复实验教程。

校内 Modal workspace 只供正式选课学生，需 Stanford Google 登录和邀请；公开自学账号不带校内集群、共享卷、Slack 或 Gradescope 权限。A3 训练 API 还要求已登记的 Stanford ID 及校内网络 / VPN，不能把任意学号或合成数据练习当成真实 API 的替代。

模型套餐额度不等于 GPU 预算。云算力价格会变化，本页不把官网历史报价当成当前报价；不自动购买、开机或启动收费训练。

### 固定基线与校外边界

| 作业 | 已核讲义版本 | 官方规模或参考配置 | 校外学习边界 |
|---|---|---|---|
| A1 | Spring 2026 · 26.0.3 | 单 B200 参考训练；BPE 主要消耗 CPU / RAM | 有官方低资源路线，但 token 预算与验收目标不同，不算原规模等效完成 |
| A2 | Spring 2026 · 26.1.3 | 通信实验最高 6 GPU；8B 训练 step 排行榜用两张 B200 | CPU / Gloo 可调正确性，不能替代 CUDA / Triton / NCCL 性能证据；Triton 后向为选做 |
| A3 | Spring 2026 · 26.0.5 | 单 B200；12 GPU 小时探索，预测 48 GPU 小时最终配置 | 合成数据仅 Part 1；自建路径需自备计算、数据、存储和服务，README 的 standalone 路径存在静态代码冲突，尚未运行验证 |
| A4 | Spring 2026 · 26.0.1 | 约430M固定模型，8×B200，$2^{33}$训练tokens；CC-MAIN-2026-17中2500个原始WET经英语过滤、每4文件合并 | 13任务/71分；小样本是教学改编。offline-only仍会下载，SUNET导入检查、只读课程卷、本地Furu返回路径与远端软链不同，未运行验证 |
| A5 正篇 | Spring 2026 · 26.0.0 | OLMo-2-0425-1B base + GSM8K；helper 配置双 B200 | 28任务／90分；标准、算法变体及off-policy比较各要求4随机种子。测试文件按题设用作验证集，不是未参与调参的独立测试 |
| A5 选做 | Spring 2026 · 26.0.0 | Llama 3.1 8B 的 SFT / DPO；本地 Llama 3.3 70B 评委，GPT-4 Turbo 预生成对照 | 16任务／61分，整份选做。Llama需要访问审批；2026精确SFT混合文件校外可达性与字节一致性未核实 |

这些是固定讲义 / 配置的要求或参考设置，**不是本机实测、最低显存保证或已获计算额度**。集群通用指南建议同时不超过 3 张 GPU，而具体作业有更多卡的配置；应向教学团队确认安排，不擅自开机，也不自行缩小后声称满足官方规模。

各仓库独立建环境：A1/A2 当前锁定 NumPy 2.4.4、PyTorch 2.11.0，A4 要求 NumPy <2，A3 服务端使用 JAX / CUDA 13；A5 使用 Python 3.12、PyTorch 2.10.0、vLLM 0.19.1 和特定 Linux wheel。不要合并成一个“通用安装命令”，也不要承诺 Apple Silicon 能执行原规模 GPU 任务。具体依赖与完整提交 SHA 保存在来源清单。

### 用问题引导实现

先用小输入验证形状、概率归一化、梯度和保存恢复，再扩大实验。阅读论文时记录“问题—机制—假设—证据—局限”；实验指导只提供分阶段提示和失败分析。

官方 AI 政策允许概念与库 API 层面的辅助，但禁止用 AI 实现任何作业或排行榜实验代码，并要求关闭 AI 自动补全。本站只提供解释与调试思路；实现和实验代码由学习者独立完成，不把现成解答当作学习成果。

## 术语与符号约定

术语第一次出现时同时写中文和英文；接口、变量、公式符号及论文原题不擅自翻译。不同论文若使用不同符号，保留原记号并列映射，不把本页的约定强套到原文。

| 记号或术语 | 本路线的默认含义 | 容易混淆的边界 |
|---|---|---|
| token / tokenizer | 词元 / 分词器 | token 不必是词、汉字或单个字符；字节级方案另行说明 |
| $B, T, V$ | 批大小、序列长度、词表大小 | $B$ 必须说明是单设备 microbatch 还是全局有效批大小 |
| $d_{\mathrm{model}}, h, d_h$ | 隐藏维度、注意力头数、每头维度 | 典型布局可用 $[B,T,d_{\mathrm{model}}]$，转置后的轴顺序要另写 |
| $N, D, C$ | 参数量、训练 token 数、计算量 | MoE 的总参数与激活参数分开；数据集大小不等于重复训练后的 token 数 |
| FLOPs / FLOP/s | 浮点运算数量 / 每秒浮点运算数 | 是否把乘加计为两次运算需明确；不要把计算量当吞吐 |
| byte / GiB | 字节 / $2^{30}$ 字节 | 与十进制 GB、元素个数和参数个数分开 |
| arithmetic intensity | 算术强度，单位通常是 FLOP/byte | 必须说明统计哪个存储层级的数据搬运 |
| activation / gradient / optimizer state | 激活 / 梯度 / 优化器状态 | 显存不只有模型权重；梯度累积也不等于保留全部历史计算图 |
| loss / perplexity | 损失 / 困惑度 | 必须说明归约、掩码、对数底及 tokenizer；不同分词器不能直接比较数值 |
| prefill / decode / KV cache | 提示处理 / 自回归生成 / 键值缓存 | 训练激活与推理 KV cache 是不同内存项 |
| DP / TP / PP | 数据并行 / 张量并行 / 流水线并行 | 状态分片与计算划分分别说明；不靠缩写代替通信图 |
| SFT / RLHF / RLVR | 监督微调 / 人类反馈强化学习 / 可验证奖励强化学习 | 人类偏好与可执行验证器提供的学习信号不同 |
| DPO / GRPO | Direct Preference Optimization / Group Relative Policy Optimization | 保留目标和估计器约定，不仅凭算法名称判断具体实现 |
| 当前策略 / 行为策略 / reference | 被优化模型 / 产生rollout的分布 / 用于相对约束的参照 | old与reference不是同一角色；DPO的SFT参照冻结，部分RL算法会另按周期更新参照 |
| reward / advantage / loss reduction | 奖励 / 相对权重 / token与序列归约 | 减组均值、除组标准差、按长度平均是不同操作；全同奖励组不因分母很小就产生无限更新 |
| checkpoint | 训练检查点 | 恢复训练可能还需要优化器、调度器、随机数及数据进度，不等于只保存权重 |

## 从一个反例查到课外阅读

下表是编者选读。先把问题里的条件固定，再打开图解；各页末尾给出查阅的原文位置和版本。文档版本用于核对规则，不代表授课电脑的安装版本。

| 想不通的地方 | 先动哪一步 | 对照什么 |
|---|---|---|
| L01　“瓷”有两个编号，为什么一个也解不出来？ | [先接字节，再读文字](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=pieces)；再试[最低顺位与最长前缀](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=rank) | RFC 3629、tiktoken 0.12.0；[Sennrich 等人的字符与词尾](#/c/stanford-cs336-2026/lec/lec01?v=materials&section=word-end)用的是另一套起始单位 |
| L02　输出都是 9，为什么反向会算出 6 和 10？ | [改一次重放时的偏移](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=replay-drift)；再查[哪些值需要留到反向](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=save-life) | PyTorch 2.15 的自动微分、重算与混合精度；布局问题另看 [einops 并轴顺序](#/c/stanford-cs336-2026/lec/lec02?v=materials&section=pack-order) |
| L03　旧键还在，换一块输入后得分为何变了？ | [让新查询从零计数](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=cache-offset)，再让键和查询一起换原点 | RoFormer 的[共同平移](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=rope-shift)；对照 [Transformer 里的加法位置](#/c/stanford-cs336-2026/lec/lec03?v=materials&section=addition-shift) |
| L04　只改乙的记录，甲的读数为什么也变了？ | [移动斜着的键](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=tilt)，再看[同一块里连写两次](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=block) | Gated Delta Networks 的定向改写与整体衰减 |
| L04　没被选中的专家，还能影响输出吗？ | 对照[全体分母](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=switch-gate)和[只改名单的偏置](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=bias) | Switch Transformers 与 DeepSeek-V3 的路由规则不同；V3 的[缓存](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=latent)和[多步预测](#/c/stanford-cs336-2026/lec/lec04?v=materials&section=depth)另算 |
| L05　每组线程多读一段，总流量会同比增加吗？ | [把两组请求错开一个数](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=sector-overlap)，再看[分块和尾波](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=two-cliffs) | NVIDIA CUDA 13.5、矩阵乘法指南；[四位数的分组与缩放](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=four-bit)按厂商格式对照 |
| L05　一次乘加做完，整行结果就到齐了吗？ | [跟着两行输入穿过阵列](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=pulse-array)，再读[利用率与吞吐量](#/c/stanford-cs336-2026/lec/lec05?v=materials&section=counter-gap) | Jouppi 等人的初代推理 TPU 和 Google Cloud 描述的现代芯片不是同一代设备 |
| L06　两半各算出 4 和 8，合起来怎么会是 7？ | [把旧权重换到新刻度](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=running-mass)，再[把方向写反](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=move-peak) | 两篇 FlashAttention 论文；换成[查询在外层](#/c/stanford-cs336-2026/lec/lec06?v=materials&section=q-outer)后，哪一片要多读几次？ |
| L07　两张卡都交回四个数，能证明通信对了吗？ | [沿行发、沿列收](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=split-ledger)，再试[只颠倒一侧的调用顺序](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=slot-order) | PyTorch 2.9 分布式接口、DDP 和 NCCL；[跨流等待](#/c/stanford-cs336-2026/lec/lec07?v=materials&section=wait-edge)与[带宽折算](#/c/stanford-cs336-2026/lec/lec07?v=notes&section=byte-scale)分开查 |
| L08　把 B 交给别人更新，这张卡还得算 B 的梯度吗？ | [看 B 何时由 20 变成 17](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=gather)，再[只改传输精度](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=wire) | ZeRO 的模型状态、临时缓冲与通信字节要分开算；[理论上限与实测](#/c/stanford-cs336-2026/lec/lec08?v=materials&section=results)也在不同列 |
| L09　试过的模型里 10 亿参数最好，为什么还要试 11.2 亿？ | [分清测到的点和拟合的谷底](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=vertex)，再[改变服务次数](#/c/stanford-cs336-2026/lec/lec09?v=materials&section=lifetime) | Chinchilla 的三种估计都先固定训练预算，部署后的每次开销要另算 |
| L10　两个乘客共用六个词的开头，只剩一块空地，够两边接着写吗？ | [先复制，再分头写](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=cow)；一人离开，[哪些块能收回](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=refs)？ | PagedAttention 的块表与引用计数；[整组换出](#/c/stanford-cs336-2026/lec/lec10?v=materials&section=evict)不等于丢掉已生成的词 |
| L11　拿到一份训练存档，重用的是已经走过的步数，还是调出来的设置？ | [三次收尾共用一段训练](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=cool-budget)，再试[换成四倍宽](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-one-step) | Hägele 等人的冷却实验与 Yang 等人的 μTransfer；[同一笔调参费](#/c/stanford-cs336-2026/lec/lec11?v=materials&section=mu-proxy)可以买几次尝试？ |
| L12　题没换，模型没换，准确率能从 79.1% 变成 30.2% 吗？ | 先拆开[题目、适配和指标](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=design)，再[换一种递交选项的办法](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=adapter) | HELM；[校准误差](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=calibration)也会随分箱而变 |
| L12　裁判两次都选左边，算意见一致吗？ | [先交换次序](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=swap)，再[按回答身份汇总](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=balanced) | Zheng 等人的 MT-Bench 判胜规则与 Wang 等人的位置平衡计分 |
| L12　模型偏爱原题顺序，或什么也没做就通过了，先查哪一项？ | [把有前后关系的题打乱](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=shuffle)；再看[两条路径、同一个末态](#/c/stanford-cs336-2026/lec/lec12?v=materials&section=no-op) | Oren 等人的污染检验先问题序能否互换，Zhu 等人的智能体评测检查表先问判分漏了什么 |
| L13　两条记录都是同一个网址，能拿来测抽取器漏了多少字吗？ | [核对土星词条的时间和回指](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=saturn)，再看[索引还在，原件却不在](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=missing-file) | Common Crawl 的存档与勘误、WARC 1.1。能定位记录，不等于能取得那次响应 |
| L13　总共才读了库存的八分之一，为什么百科能读超过一遍？ | [把 300B 分给六个子库](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=gopher-mix)，再[把剩下的 95% 分给四库](#/c/stanford-cs336-2026/lec/lec13?v=materials&section=weights) | Gopher 表 2 和图 A4 的配比不能逐项对齐。按表估算的遍数不等于训练日志 |
| L14　25 行里有 3 行以标点结尾，删还是留？ | [把文档放在 0.12 的边界上](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-boundary)，再查[三条规则会不会删掉同一篇](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-union) | FineWeb 的候选规则与最后采用的规则；[分桶去重](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=fw-chance)还要看每桶装几项 |
| L14　最后一道筛子留了一成，为什么一千篇只剩十四篇？ | [从原始文档数逐步扣除](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-flow)，再[改一次保留比例](#/c/stanford-cs336-2026/lec/lec14?v=materials&section=dc-top) | DataComp-LM 图 4 和表 5。文章数、词元数和下游分数分别看 |
| L15　模型只有四成机会写出 W，怎么会有六成多的机会选它？ | [把当前和参考的赔率放在一起](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=relative-odds)，再[给没参加比较的答案让出位置](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=free-mass) | DPO 的偏好概率不是生成概率；[改用每词平均](#/c/stanford-cs336-2026/lec/lec15?v=materials&section=length-flip)甚至会翻转胜负 |
| L16　两份答卷的平均分是 3，还是 2.5？ | [先让每份卷子一票，再让每个格子一票](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=math-average)，再试[整条裁剪和逐词裁剪](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=ratio-level) | DeepSeekMath 和 DeepSeek-R1 的公式；评测时也要分清[单次答对和多数票胜出](#/c/stanford-cs336-2026/lec/lec16?v=materials&section=vote-eight) |
| L17　两张图都选对了文字，反过来怎么还会错？ | [把同一张表转过来按列选图](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=joint-pressure)，再试[把两个提示合成一个方向](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=prompt-mean) | CLIP 在候选里选；LLaVA 要直接写答案。先看[出题的教师能看见什么](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=teacher-view)，再找[学生要预测的格子](#/c/stanford-cs336-2026/lec/lec17?v=materials&section=answer-shift) |
| L19　缓存命中了，为什么还要等？ | [跟三次请求看状态存在哪儿](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=cpd-path)，再让[已命中和未命中各占一半](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=preble-branch) | Together 的 CPD 分配预填资源；Preble 给请求选副本。再往下看 Hazy Research 的 Megakernel [如何等到一块数据就开工](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=chunk-ready) |
| L19　把负数反复相乘，状态一定会缩小吗？ | [从同一个负二出发，追两条轨迹](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=parcae-decay) | Parcae 先把连续参数变成每轮的乘子。[固定训练预算再看输赢](#/c/stanford-cs336-2026/lec/lec19?v=materials&section=core-flip)，循环也并非总能胜出 |

## 论文只在一个位置展开

同一篇论文只在一页展开。要找具体公式、图表或许可，点「正文归属」，看页底的原文定位。A2 明确推荐两篇 FlashAttention，并要求针对 ZeRO stage 1 做比较；A3 推荐熟悉 Chinchilla 方法。课堂举例或作业采用某种算法，不等于要求读完相应论文。FineWeb 不等于 A4 引用的 RefinedWeb，DataComp-LM 也不是 A4 指定阅读。

| 论文 | 正文归属 | 共享使用 |
|---|---|---|
| Attention Is All You Need；RoFormer | [L03 课程资料](#/c/stanford-cs336-2026/lec/lec03?v=materials) | L04、位置编码专题 |
| FlashAttention；FlashAttention-2 | [L06 课程资料](#/c/stanford-cs336-2026/lec/lec06?v=materials) | 数学推导专题、A2 |
| ZeRO | [L08 课程资料](#/c/stanford-cs336-2026/lec/lec08?v=materials) | 分片训练专题、A2 |
| Training Compute-Optimal Large Language Models | [L09 课程资料](#/c/stanford-cs336-2026/lec/lec09?v=materials) | L11、统计专题、A3 |
| Efficient Memory Management for Large Language Model Serving with PagedAttention | [L10 课程资料](#/c/stanford-cs336-2026/lec/lec10?v=materials) | 推理服务专题 |
| The FineWeb Datasets；DataComp-LM | [L14 课程资料](#/c/stanford-cs336-2026/lec/lec14?v=materials) | L12–L13、数据审计专题、A4 |
| LoRA；QLoRA | [量化与参数高效微调专题的课程资料](#/c/stanford-cs336-2026/lec/ext11?v=materials) | L10、L15；从[同样的参数预算怎样分](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=spend-eight)到[表 4 的八组对照](#/c/stanford-cs336-2026/lec/ext11?v=materials&section=mmlu-pairs) |
| Direct Preference Optimization | [L15 课程资料](#/c/stanford-cs336-2026/lec/lec15?v=materials) | 后训练目标专题、A5 官方选做 |
| DeepSeekMath；DeepSeek-R1 | [L16 课程资料](#/c/stanford-cs336-2026/lec/lec16?v=materials) | 后训练目标专题、A5 推理强化学习 |
| Learning Transferable Visual Models From Natural Language Supervision（CLIP）；Visual Instruction Tuning（LLaVA） | [L17 课程资料](#/c/stanford-cs336-2026/lec/lec17?v=materials) | 多模态专题 |

获准全文或章节翻译时，保留作者、版本、许可、原文定位和修改说明；许可不明时采用自主中文精读和必要有限短引，明确不称完整译文。课堂讲义已经讲过的内容随译稿整理，不在课程资料再展开一次；课上未讲到的阅读才单独定位。

上表中 PagedAttention、FineWeb、DataComp-LM、QLoRA、DPO、LLaVA 的固定版本明确使用 CC BY 4.0，可按署名、版本与修改说明等条件翻译。RoFormer 使用 CC BY-NC-ND 4.0，不能据此公开翻译改编；其余论文的 arXiv 分发许可也不等于公众翻译许可。补充选读另按所用版本核实。比如 Switch Transformers 的期刊版在论文首页明确授予 CC BY 4.0，不能只看 arXiv 的记录。论文许可不自动覆盖模型、训练数据和第三方图像。DeepSeek-R1 采用 2026 年 v2，不能套用 2025 年 v1 的节号。

## 引用与来源

- Stanford CS336 教学团队，[2026 官方课程主页与课表](https://cs336.stanford.edu/)。2026-12-31 复核：19 讲中，6 月 1 日列 Daniel Selsam，6 月 3 日列 Dan Fu。两位嘉宾的课件栏均为空，[官方讲义仓库](https://github.com/stanford-cs336/lectures)也未找到对应文件。学习顺序、桥接、专题、星级、符号表和综合项目由本站编者整理。
- [Stanford Online 当季播放列表](https://www.youtube.com/playlist?list=PLoROMvodv4rMqXOcazWaTUHhq-yembLCV)的 18 条公开视频依次是 L01–L17 和 [Dan Fu 的 L19](https://www.youtube.com/watch?v=9EEm4iMAF5s)。列表末项显示 71:41，页头采用单片元数据的 71:40。未找到可核实的 L18 录像，不据此断言从未录制。
- 18 条录像共 29,279 条有效字幕。中文译稿为自主译述，未逐句听校或通看全部录像；抽样预览不能证明两次抽样之间的画面，无字幕不等于静音。平台标注的字幕类型也不是听校证明。
- [讲义仓库固定快照](https://github.com/stanford-cs336/lectures/tree/de53a9f979a6ee35f7d13a5e1aadee5ea1afc58e)收录 L01–L17，另有独立的 L02 录制版。该提交晚于授课，不保证与当日画面完全一致。可在官方查看器直接看 [L01 的第三次合并记录](https://cs336.stanford.edu/lectures/?trace=lecture_01&step=497)和 [L02 录制版的 ReLU 算术强度](https://cs336.stanford.edu/lectures/?trace=lecture_02_recording&step=274)。后者的变量是 0.25；如果读到注释里的 1/2，别漏算写回。
- 固定作业仓库：[A1](https://github.com/stanford-cs336/assignment1-basics/tree/a158843b20107949f1a8d7df1b05cd33b9166712)、[A2](https://github.com/stanford-cs336/assignment2-systems/tree/ca8bc81a59b70516f7ebb2da4808daade877c736)、[A3](https://github.com/stanford-cs336/assignment3-scaling/tree/03e9372992e913061b9e78b5cfcb62ad8a87de35)、[A4](https://github.com/stanford-cs336/assignment4-data/tree/0555bea66369872d912652debf10b115ca0688c8)、[A5](https://github.com/stanford-cs336/assignment5-alignment/tree/c2734a26308710949fe13226960a1e8cece94b7e)。五份正篇已由 PDF 内文核实 Spring 2026；A1 README 遗留的2025标题不是讲义年份。A1–A4 有 MIT 许可；A5 未找到明确作业许可证，第三方材料不能继承代码许可。
- A5 官网的旧选做路径已失效。采用从固定仓库发现并核对封面的 [2026 补充讲义](https://github.com/stanford-cs336/assignment5-alignment/blob/c2734a26308710949fe13226960a1e8cece94b7e/cs336_spring2026_assignment5_supplement_safety_rlhf.pdf)（Spring 2026，26.0.0）；另行固定的2025旧版只作对照，不能搬用其 Together 路径、硬件预算或测试接口。
- [2026 集群指南](https://docs.google.com/document/d/1cHE0iKVyXLJ3XpIs2XuXTmZ-HMmPk2hIPeCvy-AydMg/edit)与 [AI 政策](https://docs.google.com/document/d/1SZAlExB1qAc9izHt54gwunNpjKE6wXb8Y7yA_e-baK8/edit)已读取公开正文并存快照；指南公开不等于获得集群资格。未创建账号、获取凭据或运行云任务。
- [Spring 2025 历史官网](https://cs336.stanford.edu/spring2025/)单独存档，只读取历史页身份元数据，不与2026共用视频时间轴。当前首页仍为动态页面，获取日期与哈希见快照记录。
- 各讲的时间索引、阅读范围与许可说明见页底。八讲展示 496 张英文课件原页，九讲展示 552 张程序讲义图及 32 张编者重绘图；另有 132 张课堂截图，其中 98 张来自第 19 讲。课件、录像和所引图表归各自权利人。原始 PDF、执行记录文件、整部录像、缩略预览及字幕文件不随站点发布。
