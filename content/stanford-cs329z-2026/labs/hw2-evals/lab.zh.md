---
source: Stanford CS329Z Staff，Assignment 2 · Building an Evaluation Task，Fall 2026，v26.1.0；固定 starter 3a649d8da0。
license: 官方作业自有文档与代码为 MIT；作者和完整声明见页底。外部基准、任务、镜像、模型与学生作品不在此授权内。
status: 7 道编号题、原创任务与互评的要求和计分已对照固定版。未运行实验（not_run）；无实测成绩，不含学生提交。
---

# HW2：构建一个可验证的评测任务

HW1 交的是能做事的助理；HW2 交的是**一道能分辨助理有没有做好事情的题**。在 Harbor 中，模型先看到问题，在给定环境里多轮行动；结束后，验证器（verifier）检查它留下的状态并给分。参考解（oracle）也走这条判分路径。参考解拿满分只能说明这条路径走得通，不能说明它会拒绝错误答案。

## 交付地图：两次提交，四部分共 100 分

| 手册部分 | 分值（分母是 HW2 的 100 分） | 交什么 |
|---|---:|---|
| §2 Basics · 第 1–2 题 | 5 | Docker 与 Harbor 的环境记录、书面回答 |
| §3 Run Example Tasks · 第 3–7 题 | 10 | 四个例题 job 的产物、轨迹问答、三张图及解释 |
| §4 Create Your Own Task | 70 | **一道**原创 Harbor 任务、一次成功 oracle 和全部五次模型尝试的产物、一页报告 |
| §5 Peer Review | 15 | 按手册分别评三道非本人任务，合为一个 PDF **另交**；与课表、Logistics 的口径差异见下文 |

PDF 给 §2、§3 的**整节分数，没有拆到每一道编号题**。§4 和 §5 另有细则，不是第 8、9 题。第一次由 Gradescope 的 GitHub 集成接收**私有仓库**快照，不建公开 fork；交 §2–4。课表记 11 月 1 日发放，11 月 23 日 23:59（太平洋时间）交任务。第二次只向独立的 Peer Review 作业交 `peer_review.pdf`，不是把 PDF 塞回第一次的快照。手册允许使用 AI 工具，但提交者须自己验证并能在口头测验中解释所有设计与代码。

## §2 基础环境：第 1–2 题（共 5 分）

两题都写入 `writeup/2_basics/responses.md`。Docker 提供被测环境；Harbor 启动评测、安排验证并存档；mini-SWE-agent 是供模型在环境中行动的框架。这三者的版本与作用不能互相替代。

| 编号 · 原题标识 | 原题位置 | 必须能从回答中核对什么 |
|---|---|---|
| 1 `docker-setup` · 设置 Docker | §2.2.1，p.4 | 拉取 `ubuntu:22.04`，启动交互容器，保留实际命令和**在容器内**确认操作系统的输出；不是宿主机的系统信息。 |
| 2 `harbor-setup` · 设置 Harbor | §2.2.2，p.4 | 安装固定依赖，记录 Harbor 版本和 Docker 客户端与服务端能通信的输出；从 Harbor 帮助辨认启动评测、浏览已完成结果的命令。本题不启动评测。 |

固定包要求宿主 Python `>=3.12,<3.14`，`uv.lock` 锁 Harbor `0.18.0` 与 matplotlib `3.11.2`；容器内的 `pinned_agent:MiniSweAgent` 则锁 Python `3.12`、mini-SWE-agent `2.4.6` 等依赖，手册要求用它，不改该文件。模型实验使用 Gemini 3.8 Flash（Gemini 或 OpenRouter 渠道），需要 API 额度；本地 `.env` 不提交。旧仓名 `assignment2-harness` 还出现在 PDF §2.1 和包名中；课表旧入口重定向到 `assignment2-evals`，不是两份作业。

## §3 三种任务，四次运行：第 3–7 题（共 10 分）

第 3–6 题的 job 都归入 `writeup/3_run_example_tasks/artifacts/`；回答放同级 `responses.md`，**每个小问 3–5 句**。HumanEval 做两次（oracle、模型），SWE-bench Verified 和 Terminal-Bench 2.1 各一次（模型）。第 7 题比较的是后三条**模型**轨迹所对应的三种任务，不把 oracle 当第四个模型样本。

**第 3 题 `run-example-task` · 运行参考解（§3.1，pp.5–6）。** 阅读 starter 中 `tasks/humaneval-0/` 的任务描述、元数据、初始环境、验证入口和参考解。用 oracle 走一遍完整评测，保留 `humaneval-oracle`，从验证日志核对满分。分别解释：（1）哪些文件工作时可见，哪些只在验证阶段可见，为什么要隔开；（2）从帮助中各举两种非 oracle 的代理框架、两种非 Docker 的环境后端，并区分角色；（3）代理停止后，哪个文件被执行、私有测试从哪来、分数如何返回给 Harbor。

**第 4 题 `run-example-agent` · 换成真正的代理（§3.1，pp.6–7）。** 同一道 HumanEval 题、同一套验证器，换固定框架与指定模型；保存 `humaneval-agent`。分别回答：代理针对哪些文件采取了哪些操作；轨迹里哪一步决定帮助或妨碍了结果（引用具体步）；对照最终解与验证日志，所得 reward 能不能代表解的质量。

**第 5 题 `run-swebench-agent` · 仓库级问题（§3.2，pp.7–9）。** 指定实例是 SWE-bench Verified 的 `django__django-11099`（Harbor 修订 `@2`）。先看 issue、代码库和验证环境，再保留 `swebench-django-11099` 的一次模型尝试。该镜像只有 x86_64 版本；Apple Silicon 需以 `linux/amd64` 模拟，首次构建可能慢。分别解释：怎样定位并改动代码；哪一处用到了独立函数题没有的仓库上下文；与 HumanEval 相比，理解、修改或验证难在哪里；日志支持怎样评价最终 reward。

**第 6 题 `run-terminal-bench-agent` · 开放式终端任务（§3.3，pp.9–10）。** 手册指定 Terminal-Bench 2.1 的一项困难任务，由同一套模型和框架尝试一次，产物名 `terminal-bench-model-extraction`。作业要求分析尝试，并不要求一定成功。四问分别看：代理依据了哪些信息、采取什么总体策略；一处实质进展和一处停滞；验证器除了标量分还有哪些证据、能否看出部分进度；开放环境怎样影响计划、检验假设与纠错。这里仅说明评测对象和证据要求，不提供模型提取的方法、操作命令或外部任务下载入口。

**第 7 题 `analyze-trajectories` · 分析轨迹（§3.4，pp.10–11）。** 用三项模型任务的真实记录作**三张独立可读的 PNG**，放 `writeup/3_run_example_tasks/`，不是 `artifacts/`。从下列七项选三项；空白模板要求保留对应文件名、删去未选的四项。每图在 `responses.md` 用 2–3 句写测量对象、计算方法、从比较得到的结论。

| 固定文件名 | 所比较的量或判断 |
|---|---|
| `effort-distribution.png` | 查看、修改、测试、调试等活动怎样分配 |
| `bash-command-usage.png` | 三条轨迹的命令工具及使用模式有何差异 |
| `exploration-to-implementation.png` | 怎样定义并识别由探索转入实现的时刻 |
| `repeated-effort.png` | 哪些重复活动没有带来可见进展 |
| `context-consulted.png` | 查阅了多少上下文、是什么类型 |
| `failure-recovery.png` | 哪种失败之后出现了怎样的恢复行为 |
| `custom-analysis.png` | 自定义一种可测属性，并解释为什么值得比较 |

手册举过其他描述性图名，但固定检查器只从上表七个名字里计数；图的意义仍按度量是否清楚、是否忠于产物、解释是否有根据来评判。

## §4 独立建题：任务、证据与报告（70 分）

**建题（§§4.1–4.2，p.12）。** 在 `tasks/<task-id>/` 放一项原创任务：问题陈述 `instruction.md`、任务配置 `task.toml`、环境及初始素材、验证入口 `tests/test.sh`、参考解 `solution/solve.sh`。干净检出后须能建立环境；结构检查要求有 `environment/Dockerfile`，或由 `task.toml` 指定预构建 `docker_image`。任务应有现实动机，必须让代理观察、行动并根据反馈调整；困难不能来自含糊的题意或脆弱的设施。用同一验证器检查参考解，并用错误、不完整及不同实现的正确解校验它判的是不是题面要的结果。

**冻结与尝试（§4.3，p.13）。** 定稿后让固定 mini-SWE-agent 与 Gemini 3.8 Flash 在**同一 job 做五次独立尝试，并发度为 1**。全交，不挑最好的一条。在任务目录下保留 `artifacts/<task-id>-oracle/`（一次，reward 为 1）和 `artifacts/<task-id>-gemini/`（五次）。课程组另会按相同模型、框架与设置再做五次。

**一页报告（§4.4，p.13）。** 从 `writeup/4_create_tasks/report.tex` 起稿，成品为任务目录内的 `report.pdf`。交代测哪种能力、环境和起始素材、怎样构造和判分、五次各自的结果、最有解释力的一次成败。空表按尝试列 verifier reward、耗时、tokens 或费用；还要求在可复现性、能力、判分一致性、难度四轴上各自评 1–5 并简述理由。报告写自己的观察，不用推测填空。

| §4.5 评分项（pp.13–14） | 分值 | 得分依据 |
|---|---:|---|
| 可复现性 | 10 | 从所交提交建立环境；同一验证器给 oracle 满分；参考解和五次模型产物齐备。 |
| 目标能力 | 15 | 能力具体、有现实用途；不能靠一次简单操作蒙对，成功确实需要多轮工作。 |
| 题面与验证器一致 | 15 | 题面每项要求都测，所测均已说明或可明确推知；初始状态／什么也不做得 0；错误与缺项受罚，另一种正确解也能通过。不是只验文件存在或搜源码关键词。reward 在 $[0,1]$，可二元、离散或连续。 |
| 难度 | 20 | 5 分看五次中成功不超过两次；15 分看失败能否归因于目标能力，而不是歧义、隐藏假定或人为限制。 |
| 报告 | 10 | 五次结果完整、准确，并能据证据解释。 |

**五次指谁的？** §4.3 明说课程组的新五次决定经验难度，提交者的五次用来支持报告；§4.5 的 5 分阈值原文却指“你的五次”。两处并列保留，不断言任一组可取代另一组，也不从一次成功演示推算难度分。

## §5 互评：正式流程与三处不同口径

按手册 §5（p.15），提交截止后，课程组冻结仓库并分配三项非本人任务。评者读题面、环境、验证器、参考解和报告，检查五次轨迹及验证结果；是否亲自再跑可选。每份评语按空白模板写能力摘要；对可复现性、目标能力、题面与验证器一致性、难度、报告五维各给 1–5 及理由；至少定位一个文件、验证项或轨迹事件，指出最强处，再提一项可执行改进。手册给**每份 5 分**：摘要准确 1、具体证据与判断 2、可用改进 1、完整清晰 1。不要求与老师评分相同。三份合编 `peer_review.pdf`；本站只解读公开空表。

| 事项 | 固定 handout／starter | 当季官网 2026-12-09 快照 |
|---|---|---|
| 份数 | §1.3、§5 写 3；`peer_review.tex` 设 Review 1、2、3。 | 课表 Deadlines 写 3 项；Logistics 的 HW2 互评评分行写 2 项。 |
| 权重 | §1.3、§5.3 写 HW2 的 15%（15/100）。 | Logistics 单列**课程总评**的 5%（2 份各 2.5%）；分母不同，不折算。 |
| 互评截止 | §1.4 写 12 月 2 日（周三），未写时刻。 | 课表 Deadlines 写 12 月 5 日（周六）23:59，太平洋时间。 |

Logistics 的 HW2 概述还提到给现成代理设计评测套件、至少一项模型裁判；此处的作业清单按实际发放的固定 handout，**不额外加一道模型裁判题**。

想检查自己的证据能否支撑结论，可转到[实验指导：从一份有歧义的分数倒查](#/c/stanford-cs329z-2026/lab/hw2-evals?v=guide)。

## 引用与许可

- John Yang 为 Stanford CS329Z 设计编写本作业，致谢页注明 Claude Opus 5.5 协助，并致谢 Michael Ryan、Diyi Yang、Shreyas Sharma、Anantharaman Iyer。[固定 handout v26.1.0](https://github.com/cs329z/assignment2-evals/blob/3a649d8da0dc6cb0422e6ce7ce7068c3b98be1db/cs329z_assignment2_evaluation.pdf)：§§1–5 与 p.17 Acknowledgements。本页为中文编排，未收录第三方任务、参考解或学生作品。
- [固定 starter、环境与空白模板](https://github.com/cs329z/assignment2-evals/tree/3a649d8da0dc6cb0422e6ce7ce7068c3b98be1db)；[结构检查器](https://github.com/cs329z/assignment2-evals/blob/3a649d8da0dc6cb0422e6ce7ce7068c3b98be1db/check_submission.py)；[容器内代理锁定](https://github.com/cs329z/assignment2-evals/blob/3a649d8da0dc6cb0422e6ce7ce7068c3b98be1db/pinned_agent.py)。课表使用的[旧发布入口](https://github.com/cs329z/assignment2-harness)与固定 starter 对应同一次发放。
- [当季课表 · Deadlines](https://cs329z.stanford.edu/#deadlines)；[Logistics · Coursework 和 Grading](https://cs329z.stanford.edu/logistics.html)。上述差异不代表本站已核实课堂最后采用哪种口径。
- [固定版 MIT License](https://github.com/cs329z/assignment2-evals/blob/3a649d8da0dc6cb0422e6ce7ce7068c3b98be1db/LICENSE)，仅适用于 starter 自有代码与配套文档：

> MIT License
>
> Copyright (c) 2026 Stanford CS329Z course staff (Michael Ryan, John Yang, and Diyi Yang)
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
