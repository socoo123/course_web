---
source: Stanford CS329Z Fall 2026 · Class Schedule、Logistics、Course Project 及固定版作业说明
license: 本页为原创学习导航；课程网站、录像及外部论文分别保留原有权利。
---

# AI 智能体工程：从一份证据开始

## 先试一讲：答案错了，先改哪一步？

假设你问公司助理：“周五该交哪个版本？”它回答 V1，而一封后续邮件已经把要求改成 V2。现在别急着改提示词。先问三个可以检查的问题：那封更正邮件进索引了吗？它在检索候选里吗？它的正文真的出现在模型收到的上下文里吗？三个问题对应三个不同的修复位置。

1. 打开 [L03 检索增强生成：课程笔记](#/c/stanford-cs329z-2026/lec/lec03?v=notes)，练习用候选列表和最终上下文定位错误。
2. 看 [L03 课堂里的检索实验](#/c/stanford-cs329z-2026/lec/lec03?v=draft&section=p47)：前 20 段里有一段包含答案，为什么还不能算模型答对了？
3. 进入 [HW1 实验说明](#/c/stanford-cs329z-2026/lab/hw1-harness?v=zh) 看官方任务，再用 [HW1 实验指导](#/c/stanford-cs329z-2026/lab/hw1-harness?v=guide) 检查自己的中间结果。**先能解释一条检索结果，再换更复杂的模型。**

在笔记里点「播放」可原位看完整过程；点「上一步」或「下一步」会停在所选画面，读完再点「继续」。想比较两步的结果，点「全图」。[试着找出两次错答首次分歧的那一步](#/c/stanford-cs329z-2026/lec/lec03?v=notes&section=evidence-path)。

笔记中的课堂问题直接跳到中文译稿。读课件时，左边看英文原页，右边读中文译注；窄屏先看图，再往下读。点图放大，点**时间**回到原讲。如果浏览器不支持内嵌 PDF，可点 **PPT 页码**打开官网原件。页码按文件从第一页起数，不一定等于投影片上的印刷数字。只有讲述依据、没有画面依据时，不把发言时间当作翻页时间。

## 从 CS336 接过来的是什么？

CS336 追问“模型怎样学会预测下一个 token”；CS329Z 追问“当模型要用工具做事，谁提供证据、保存状态、判断结果？”如果已经能解释上下文窗口、采样和一次模型调用的输入输出，就可以进入本课。想复习模型本身，可回到[《从零构建语言模型》](#/c/stanford-cs336-2026)。CS336、CS224N/U/V 或同等 NLP 背景是官网列出的可选先修，不要求把它们全部学完。

| 按课表学习 | 练习时保留什么 | 用它回答什么 |
|---|---|---|
| [L01 系统边界](#/c/stanford-cs329z-2026/lec/lec01?v=notes) · [L02 模型](#/c/stanford-cs329z-2026/lec/lec02?v=notes) · [L03 检索](#/c/stanford-cs329z-2026/lec/lec03?v=notes) · [L04 工具](#/c/stanford-cs329z-2026/lec/lec04?v=notes) | 一次调用的输入、检索证据和工具返回值 | 错误进入模型之前就存在，还是生成时才发生？ |
| [L05 编排](#/c/stanford-cs329z-2026/lec/lec05?v=notes) · [L06 设计模式](#/c/stanford-cs329z-2026/lec/lec06?v=notes) · [L07 记忆](#/c/stanford-cs329z-2026/lec/lec07?v=notes) · [L08 多智能体](#/c/stanford-cs329z-2026/lec/lec08?v=notes) · [L09 优化](#/c/stanford-cs329z-2026/lec/lec09?v=notes) | 同一任务在两种设计下的步骤、预算和停止条件 | 是额外步骤起了作用，还是只是花了更多算力？ |
| [L10 终端任务](#/c/stanford-cs329z-2026/lec/lec10?v=notes) · [L11 轨迹](#/c/stanford-cs329z-2026/lec/lec11?v=notes) · [L12 数据质量](#/c/stanford-cs329z-2026/lec/lec12?v=notes) · [L13 基准](#/c/stanford-cs329z-2026/lec/lec13?v=notes) | 样本来源、环境初态、停止条件与判分规则 | 分数反映了目标能力，还是只反映评分器容易满足？ |
| [L14 吴恩达访谈](#/c/stanford-cs329z-2026/lec/lec14?v=notes) · [L15 模型裁判](#/c/stanford-cs329z-2026/lec/lec15?v=notes) · [L16 软件维护评测](#/c/stanford-cs329z-2026/lec/lec16?v=notes) | 人的判断、裁判校准与真实测试结果 | 哪些结论来自实验，哪些仍是经验判断？ |
| [L17 护栏](#/c/stanford-cs329z-2026/lec/lec17?v=notes) · [L18 编码智能体](#/c/stanford-cs329z-2026/lec/lec18?v=notes) · [L19 主动式智能体](#/c/stanford-cs329z-2026/lec/lec19?v=notes) | 权限范围、可见证据、人工介入条件和失败样例 | 系统什么时候应停止，而不是继续行动？ |

本站按课表顺序编号，19 讲里包括两场嘉宾课和一场访谈。**从 L10 起，原站视频标题里的数字不再等于本站讲次**：例如 L10 是 Terminal-Bench 嘉宾课，标题写着 Lecture 10 的数据课是本站 L11。L14 是吴恩达与 Diyi Yang 的炉边访谈；L16 是 SWE-bench 嘉宾课。官网对这两讲都只列录像，不列 Slides；L16 另列了一篇论文。感恩节停课、Demo Day 和最终报告截止日都不是额外讲次。

## 两次作业和一个项目，分别练什么？

**HW1 · 搭建运行框架。** 先处理邮件检索等固定工作流，再让模型在框架中选择工具。[17 道正式题目](#/c/stanford-cs329z-2026/lab/hw1-harness?v=zh)与[逐题指导](#/c/stanford-cs329z-2026/lab/hw1-harness?v=guide)分开。题目与分值看固定版 PDF；接口与边界看源码和测试。纸面 BM25 例与确定性检查不需要付费；`live` 测试涉及外部服务，不能把读完说明当作已通过测试。

**HW2 · 构建评测任务。** [官方交付与评分](#/c/stanford-cs329z-2026/lab/hw2-evals?v=zh)要求你为另一个助理设计可重复、能判分的题，而不是再交一个助理。按[实验指导](#/c/stanford-cs329z-2026/lab/hw2-evals?v=guide)区分环境、参考解、判分与重复运行的波动。`check_submission.py` 检查提交结构，不证明题目测到了目标能力。

**课程项目 · 用证据支持一个设计。** [三阶段要求与评分](#/c/stanford-cs329z-2026/lab/project?v=zh)区分中期录像、期末现场展示与可复现提交。[项目指导](#/c/stanford-cs329z-2026/lab/project?v=guide)从一个可能输给简单基线的问题开始：演示能说明一个样例可用；要论证设计有效，还需成组对照及失败分析。

## 自修时怎样使用考核要求？

两次作业后各有一次个人闭卷 quiz。可以拿自己的实现练习口头解释：“我为什么选这个接口？哪个失败样例会推翻我的判断？”论文视频与四类互评（论文视频、中期演示、HW2 任务、最终演示）是另外的考核，不是第三份作业。

| 口径不同处 | 当季公开材料如何表述 |
|---|---|
| HW2 互评数量 | Logistics 写 2 份；作业说明、课表及互评模板写 3 份。 |
| HW2 互评权重 | Logistics 写总评的 5%；作业说明写 HW2 的 15%。分母不同，不自行换算。 |
| HW2 互评截止 | 作业说明写 12 月 2 日；课表写 12 月 5 日。 |
| 论文视频时长 | Logistics 评分表写 10 分钟；其正文和 handout 写 10–15 分钟。 |

作业和项目代码可用 AI 辅助，但提交者须验证并能解释。三个阶段的项目报告均不得由 AI 代写；可用于头脑风暴或反馈，且每阶段即使未使用也须附 AI 使用披露。终稿还要说明安全、伦理和作者贡献。论文视频不能用 AI 制作幻灯片。

## 引用与来源

- [当季课表、阅读与截止日](https://cs329z.stanford.edu/)；[Logistics：先修、考核与 AI 政策](https://cs329z.stanford.edu/logistics.html)；[课程项目与三个里程碑](https://cs329z.stanford.edu/project.html)。[学校课程目录](https://bulletin.stanford.edu/courses/cs-329z)概述称三次作业；当季课表实际发放两份。
- [HW1 固定版本：环境、测试、类型与 PDF](https://github.com/cs329z/assignment1-harness/tree/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3)；[HW2 固定版本：Harbor 任务、模板与 PDF](https://github.com/cs329z/assignment2-evals/tree/3a649d8da0dc6cb0422e6ce7ce7068c3b98be1db)。starter 的 MIT 不替第三方邮件、外部任务或模型服务授权。
- [Paper Video 官方 handout](https://web.stanford.edu/class/cs329z/assignments/paper_video.pdf)。互评与评分差异对应 Logistics 的 Grading 表、HW2 handout §1.3 与 §5、课表 Deadlines 表以及固定版 `writeup/5_peer_review/peer_review.tex`。
