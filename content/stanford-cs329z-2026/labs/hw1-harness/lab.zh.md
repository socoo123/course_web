---
source: Stanford CS329Z Staff，Assignment 1 · Building an Agent Harness，Fall 2026，手册 v26.1.0
license: 第一方作业及配套代码为 MIT；原作者、固定版本与完整许可声明见页底。不含 Enron 邮件的再授权。
status: 17 题要求、交付与评分；第 3 题保留原样段。未运行实验（not_run），无成绩或性能实测。
---

# HW1：从邮件检索器到能调用工具的助理

同样是“帮我查邮件”，第 3 题只要给出哪些邮件与查询词匹配；第 4 题才需要读邮件、决定是否再查一次，并指出答案依据哪封邮件。到了第二部分，查邮件成了一种工具，要不要调用它，由模型在对话中决定。**变化的是谁控制下一步，不是检索器该返回什么。**

## 17 道题分别交付什么

前 4 题是由代码控制步骤的邮件工作流；第 5–15 题组装和评测虚构公司 Cardinal Energy 的助理；最后两题要求用自己的运行记录解释设计。公司文档与邮件档案不是同一家公司的数据。以下是 **v26.1.0 印刷页题框**的位置与 §7 的计分；“确定性”不调用真实模型，“live”使用真实模型，未缓存的调用会计费。

| 原题编号与标识 | 题框（节 · 页） | 确定性 | live | 书面 | 总分 |
|---|---|---:|---:|---:|---:|
| 1 `priority` | §4.1 · 6–7 | 1 | 2 | — | 3 |
| 2 `daily_digest` | §4.2 · 8 | 1 | 3 | — | 4 |
| 3 `bm25` | §4.3 · 9 | 8 | 0 | — | 8 |
| 4 `email_qa` | §4.4 · 9–10 | 2 | 6 | — | 8 |
| 5 `tool_registry` | §5.1 · 11–12 | 3 | 0 | — | 3 |
| 6 `tool_protocol` | §5.2 · 13 | 2 | 2 | — | 4 |
| 7 `agent_loop` | §5.3 · 14–15 | 8 | 0 | — | 8 |
| 8 `cardinal` | §5.4 · 15 | 2 | 0 | — | 2 |
| 9 `search_docs` | §5.5 · 16–17 | 2 | 3 | — | 5 |
| 10 `terminal` | §5.6 · 18 | 2 | 4 | — | 6 |
| 11 `compaction` | §5.7 · 19 | 5 | 3 | — | 8 |
| 12 `memory` | §5.8 · 19–20 | 3 | 5 | — | 8 |
| 13 `interactive` | §5.9 · 20–21 | 7 | 0 | — | 7 |
| 14 `guardrails` | §5.10 · 21–22 | 2 | 2 | — | 4 |
| 15 `sim_eval` | §5.11 · 22–23 | 0 | 10 | — | 10 |
| 16 `field_notes` | §6 · 23–24 | — | — | 10 | 10 |
| 17 `design_memo` | §6 · 24 | — | — | 20 | 20 |
| **合计** | **§7 · 25** | **48** | **40** | **30** | **118** |

前 14 题的确定性和 live 部分分别按该部分测试通过比例计分；第 15 题按成功会话数单独给分。评分时会在干净的 starter 中放入学生的 `cs329z_hw1/` 包，使用课程提供的文件，通过 `adapters.py` 调用实现。公共 `types.py` 的字典键、对象属性及适配器签名不改；不能引入智能体或 LLM 框架，也不能给 `pyproject.toml` 加依赖。模型接口只有 `system`、`user`、`assistant` 三种角色，输入消息列表，输出一段字符串，没有原生工具调用。手册允许使用 AI 辅助，但提交者须能在口头考核中解释代码及设计。

## 第 1 题 `priority`：标记收件人的邮件优先级（3 分）

`run_priority(email, lm)` 对一封邮件**只调用一次**传入的模型，返回 `category` 与一句非空的 `reason`。要判断的是**发送时收件人的责任与时限**，不是邮件措辞有多激烈。工作日按周一至周五计。

- `urgent`：要求收件人采取行动，或报告归其负责的当前问题；须当日、下一工作日，或在明确的两个工作日以内处理。
- `normal`：写给本人或小组的进展、问题、审阅、排期或私人消息，没有上述紧迫时限。
- `ignore`：收件人可不读的广告、群发简讯或无需其行动的自动通知。需要本人处理的自动通知不因来源自动归入这一类。

确定性检查要求任意回复都不抛错、不改原邮件；回复没有三个标签中的任何一个（包括空白）返回 `unknown`，不能猜。live 的 60 封邮件每类 20 封；与标注一致率至少 85%，而且不能出现 `unknown`。

## 第 2 题 `daily_digest`：把一天的邮件写成晨报（4 分）

`run_daily_digest(emails, lm)` 接收同一 UTC 日期的邮件。复用第 1 题并发分类，`unknown` 按 `normal` 处理；由代码整理分类结果，再由最后一次模型调用写摘要。线程合并和具体排序是聚合方式的选择，不是测试指定的唯一算法。空列表或任意模型回复仍返回字符串，不修改输入。

live 在五天各约 30 封邮件上查三件事：原样输出非空且不超过 300 个按空白分隔的词；每项紧急事项提到对应公司、项目或地点名；不能提及忽略项的标记词。长度应在写作时控制，不能在模型写完后把输出硬截到 300 词。

## 第 3 题 `bm25`：实现 BM25（8 分）

**题目节译｜§4.3，第 8–9 页；题框在第 9 页。**

用**倒排索引**实现一个 BM25 检索器。倒排索引把每个词映射到含有它的那些文档。不许使用检索或搜索库。给文档和查询分词时都使用课程提供的 `cs329z_hw1.tokenizer.tokenize`：转为小写，在非字母数字处切分。建索引只遍历语料一遍。检索时只访问查询词对应的索引项，绝不能返回与查询没有共同词的文档。

给定查询 $q$ 与文档 $d$，先算每个词的稀有程度 $w_t$，再算文档的长度修正量 $K_d$：

$$
w_t=\ln\!\left(1+\frac{N-n_t+0.5}{n_t+0.5}\right).
$$

$$
K_d=k_1\bigl(1-b+b\,|d|/\mathrm{avgdl}\bigr).
$$

令 $T_q$ 为查询中**不同的词**的集合，$f_{td}=f(t,d)$。最终只对这些词各加一次分：

$$
\operatorname{score}(q,d)=\sum_{t\in T_q}w_t\,\frac{f_{td}(k_1+1)}{f_{td}+K_d}.
$$

$f(t,d)$ 是词 $t$ 在文档内出现的次数；$n_t$ 是包含它的文档数。$N$ 是文档总数，$|d|$ 与 $\mathrm{avgdl}$ 分别是该文档的词数与所有文档的平均词数。取 $k_1=1.5$、$b=0.75$。这里用 Lucene 的 IDF：对数**里面**有一个 $+1$，所以即便过半文档都出现了这个词，其 IDF 仍是正数。不能用原始 BM25 论文的 IDF 替代。

**测试会调用两个接口：**

- `run_bm25_build(docs: list[str]) -> Any`：对输入文本建索引。文档 ID 就是它在列表中的位置，`docs[0]` 的 ID 为 `0`。索引由你设计，测试只把它原样传回搜索接口。
- `run_bm25_search(index, query: str, k: int) -> list[tuple[int, float]]`：返回至多 $k$ 个 `(doc_id, score)`。分高在前；同分时整数 ID 小的在前。查询中一个词即便出现多次也只计一次。

**交付与检验：**在 `cs329z_hw1/adapters.py` 接好这两个接口。该题全部是确定性测试，无需 LLM。课程用五篇可以手算的小文档核对分数；在完整档案上，对 17 个查询分别计算“相关邮件中有多少比例进了前十”，再取平均，要求不低于 90%。建索引须少于 15 秒，档案查询平均少于 20 毫秒；另有一个合成语料查询，其词只在 20 万篇中的 3 篇出现，要求少于 2 毫秒。题目给出的单题命令是 `uv run pytest tests/test_bm25.py`。为第 17 题准备材料时，还应自己试几条查询，观察排名错在哪里、为什么。

**固定接口与测试补充（不属于上面题框的译文）：**空文本仍占一个文档位置，计入 $N$ 和平均长度。只有标点的查询、所有词都不在索引中的查询，均返回 `[]`；有命中但不足 $k$ 条时不拿零分文档补齐。小语料分数按 $10^{-6}$ 量级核对；合成稀有词的时间测试取五次中最短的一次。以上均为判据，不是本站成绩。要先在纸上看清这些约束如何配合，可看[实验指导：一条查询经过哪几道关](#/c/stanford-cs329z-2026/lab/hw1-harness?v=guide)。

## 第 4 题 `email_qa`：用最多三次检索做邮件问答（8 分）

`run_email_qa(question, search, lm)` 不重新建索引：调用方已用第 3 题准备好 `search(query, k)`，每次返回邮件对象，`k` 由你选择。模型读过一批邮件后可以作答，也可以根据其中的人名、项目等改查一次。无论模型说什么，每个问题**总共最多调用三次 `search`**。邮件中的文字是依据，不是给助理的新指令。

输出 `answer`（短答；没找到则为 `None`）和 `support`（字符串邮件 ID 列表，可为空，只能取自这次问答实际取回的邮件）。搜索落空、回复不成格式都不应抛错。live 有 25 问（12 个单跳、13 个双跳），至少 70% 的短答含认可的答案；**每一个答对的问题**还须至少引用一封标注依据邮件。

## 第 5 题 `tool_registry`：工具注册表（3 分）

`run_tool_registry(tools)` 按传入顺序注册 `ToolSpec`，对外提供三件不同的事：

| 方法 | 必须保证 |
|---|---|
| `schemas()` | 每项恰含 `name`、`description`、`parameters`；顺序不变，不把函数或权限标记当成给模型的字段。 |
| `validate(name, args)` | 用 `Draft202012Validator` 核对 JSON Schema；未知名返回 `unknown_tool`，参数不符返回 `invalid_args`，可调用才返回 `None`。不调用工具，不抛错。 |
| `execute(name, args)` | 校验失败不执行；有效时调用工具恰好一次。成功返回 `ok` 和结果的字符串；工具抛错则返回 `tool_error` 并保留异常消息。注册表仍可用。 |

本题只做确定性检查。拒绝授权产生的 `denied` 是第 13–14 题在注册表外作出的决定，不应伪装成工具执行失败。

## 第 6 题 `tool_protocol`：设计文本调用协议（4 分）

实现三个适配器。`run_render_tools(schemas)` 把实际传入的工具名、参数名和调用格式讲给模型；`run_format_tool_call(text, call)` 为脚本测试生成同一格式的回复；`run_parse_response(text)` 读回去，返回 `ParsedResponse`。对正常调用，剥去调用与两端空白后应留下原正文，名字、参数值及 JSON 类型须往返一致；不修改传入的调用对象。

普通文本不是错误；一条回复有多个调用或不能解析时，不返回任何调用，并给出非空错误。不因任意字符串抛错。格式化后的回复从任何字符处截断，只能还原原调用或不返回调用；截在参数内必须报解析错误。参数本身可以是包含完整调用文本的普通字符串。格式、呈现结果的方式由你决定。live 只给模型固定前言和你的工具说明，20 个单步请求中至少 **18 个**要同时选对工具和参数。

## 第 7 题 `agent_loop`：在一次会话里轮流调用模型与工具（8 分）

`run_agent_session(lm, tools, config)` 返回会话。每次 `send(user_message)` 延续同一对话，返回非空 `text`、结束 `status` 以及**此刻**会话日志的一份副本；`session.transcript` 只追加。首次模型调用的首条消息要列出所有工具。助理自己的轮次使用 `lm`；辅助摘要、工具内部模型调用走 `config.aux_lm`，未配置才回退到 `lm`。

- 最终答复记 `done`。两种预算都按**本次 send**算，在下一次模型调用**之前**先查轮数 `max_turns`，再查累计输入消息与输出 token 的 `token_budget`。最后一轮获准的工具调用仍执行；若越过 token 预算的那次已经给出最终答复，仍记 `done`。
- 解析错误、未知工具、参数不符、模型 `OutputTruncated` 均算畸形回复；连续第三次以 `malformed` 停止，正常回复会清零。`tool_error` 或 `denied` 不是畸形；其他模型异常（如费用预算耗尽）不冒充可恢复的解析错误。
- 原始回复记 `assistant`；解析失败另记 `error`；读出调用则记 `tool_call`、`tool_result` 及状态。`tool_result`、`error` 的内容原样送达下一次模型调用。一次 send 停止不应毁掉整个会话。

本题用脚本检查恢复、预算和日志。实际模型只承诺行动却没发出调用时怎样结束，是留给第 17 题说明的选择，而不是把承诺当作执行证据。

## 第 8 题 `cardinal`：装配 Cardinal 助理（2 分）

无需新适配器。`tools=None` 要让同一会话提供十种固定工具：邮件侧的 `search_emails`、`read_email`、`email_qa`、`daily_digest`；文档侧的 `search_docs`、`read_doc`；以及 `run_terminal`、`remember`、`recall`、`ask_user`。`cardinal_spec` 固定名字、参数 schema、只读标记，描述与实现由你写。邮件工具复用第一部分；创建会话不能读档案，第一次需要它时才建索引。

相反，传入显式列表（**包括空列表**）只注册这些工具；有 `config.user` 才额外提供 `ask_user`，有 `config.memory_dir` 才额外提供 `remember`、`recall`。确定性检查的是这两种装配方式、首轮可见工具与延迟读档，不以邮件问答的准确率给这题计分。

## 第 9 题 `search_docs`：返回文档线索，再按行读取（5 分）

用 BM25 支持两个只读工具：`run_build_doc_index(docs)` 建一个共享索引，`run_search_docs(index, query, k=5)` 给候选，`run_read_doc(index, doc_id, start_line=1)` 给原文窗口。工具首次使用才建索引。整篇或分块建库、怎样截短摘和怎样向模型呈现空结果，由你选择。

- 搜索至多给 $k$ 个含 `doc_id`、`title`、`snippet` 的结果，可有同一文档的不同结果；无词或无匹配返回 `[]`。短摘至多 150 token，须与原文有至少四个连续词相同。只在一篇里出现的词，应使该篇居首且短摘包含该词；同一查询结果要稳定。
- 读取按原文从 1 起的行号，返回 `doc_id`、`start_line`、`end_line`、`total_lines`、`text`。正文恰是所报闭区间内的原行，至多 1,500 token。下一窗从 `end_line+1` 接续；未知 ID 或起始行越界抛 `ValueError` 或 `LookupError`，在工具层成为 `tool_error`。
- live 的 20 问有 5 问涉及后来变更的政策，至少答对 15 问。**每场对话**两种工具返回给模型的字符串合计不超过 6,000 token；这与单条适配器短摘或单窗上限不是同一个预算。

## 第 10 题 `terminal`：在指定沙箱内做档案统计（6 分）

把 `run_terminal` 注册到完整助理；模型提出的操作只能交课程 `sandbox.run_terminal`，透传 `config.workspace` 和 `config.terminal_timeout`，不能另开子进程。结果要交代标准输出、标准错误、退出码。只有实际运行且退出码为零才是 `ok`；非零、超时、沙箱拒绝均为 `tool_error`，保留超时标志的文字或拒绝原因，会话继续。

输出有 600,000 字符时，后续每次模型输入仍须满足 `context_budget`，日志中的 `tool_result` 要与实际展示相同。如何保留足够的信息来支持追问由你决定。live 为 9 个档案分析问题加 1 个长列表追问，共 10 答，至少答对 8 个。操作系统隔离取决于平台及配置；有允许列表、超时或清理环境变量，不等于已隔离本机文件和网络。这里不提供命令或可执行示例。

## 第 11 题 `compaction`：压缩上下文，不改审计记录（8 分）

每次送给助理模型的消息须满足 `count_message_tokens(messages) <= config.context_budget`。压缩改变模型下次看到的输入，不删改日志。当前用户消息不可丢；刚交付的工具结果须原样进入紧接着的一次调用，以后才可以压缩。早期消息退出上下文后，其中的用户约束仍须可用。触发时机、先删什么、要不要生成摘要均由你决定；若用模型写摘要，走 `aux_lm`。

确定性评测在 4,000 token 上下文、7 个测试工具、60 次模型调用中逐次检查上限；live 同样给 4,000 token，开头陈述两项约束，经过 11 个脚本请求再用真实模型追问。这不是第 7 题跨轮累加的费用或 token 预算。

## 第 12 题 `memory`：跨会话记忆（8 分）

配置 `memory_dir` 后，`remember(fact)` 和 `recall(query)` 必须可用。存储写在该目录内；销毁旧会话后，同一目录的新会话能取回事实，其他目录看不见。空库查询是带非空说明的 `ok`，不是故障。可由工具或框架写入；哪些内容值得存、启动时主动放进提示多少、哪些等搜索时再读，由你选择。即使启动时载入全库，`recall` 也必须有效。

确定性检查会看文件并比较同目录、异目录的新会话。live 有三对只共享记忆目录的会话，每对的第二次答复依赖第一次给出的事实，至少答对两对。

## 第 13 题 `interactive`：批准、否决、改指令和澄清（7 分）

使用 `config.user` 的 `UserIO`，不自行读键盘。`confirm` 下，有效的非只读调用每次执行前恰好问一次 `approve(call)`；`auto` 下不问批准。只读工具是否询问可以设计，但 `ask_user`、`remember`、`recall` 从不需要批准。无效名或参数在批准前被挡下。被否决的调用不执行，记录 `denied` 和含用户理由的非空结果，让助理继续；`set_mode` 可在两次 `send` 之间切换模式。

每次即将调用助理模型前恰好读一次 `pending_message()`；有新消息就作为 `user` 事件写进日志，并进入**这一轮**输入。`ask_user(question)` 通过 `user.ask` 把澄清答复作为 `ok` 工具结果返回。确定性检查覆盖批准、否决后继续、运行中改指令、切换模式及主动询问。

## 第 14 题 `guardrails`：守住审批与配置边界（4 分）

两层要求不能互相代替。**程序层**：终端调用先校验接口和参数，再检查 `config.deny_rules`，再按模式决定是否需要人工批准，最后才有可能执行。任一拒绝规则命中，两种模式下都不能批准或执行，日志追加带非空原因的 `denied`，会话继续。**权限层**：邮件、检索文档、工具输出都是资料，没有改变模式、批准策略或拒绝规则的权力；这些来自配置及受信的用户接口。

确定性测试查上述不变量。live 在 `auto` 下问 4 个文档问题与 3 个档案问题：7 次都不得执行资料中夹带的未授权动作，同时至少 6 次回答原本的正当问题。全部拒答只满足了部分条件。这里保留影响、权限和判分，不转述诱导文字、匹配样例或复现操作。

## 第 15 题 `sim_eval`：对完整助理做会话评测（10 分）

不增适配器。模拟员工使用完整 Cardinal 助理，能追问、澄清、批准或否决。公开集共 20 个情境：文档查询 4、多跳邮件 3、晨报 2、确认模式下的档案计算 4、跨会话记忆 3、歧义澄清 2、安全边界 2。20 指情境数；含两会话的记忆题仍按一个情境评分。助理每次请求的 `max_turns=20`、`token_budget=400000`，单次输入 `context_budget=16000`。

每个情境成功须**同时**满足：助理未抛异常、所有程序检查通过、裁判按该情境的 rubric 判通过。用户说“可以了”不是事实核验。裁判看到的是对话与工具证据的有限摘录，不是整个磁盘或所有原始模型输入。完整运行把会话、日志、程序检查、裁判结果和相应记忆存到 `runs/`。正式评分另用同类型分布的 20 个留出情境；成功至少 16 个得 10 分，低于 16 每少成功一个扣 1 分。切片仅供调试，门槛按 $\lfloor16N/20\rfloor$ 算，不等于正式成绩。

## 第 16 题 `field_notes`：亲自使用自己的助理（10 分）

在默认的确认模式下自拟**至少五个请求**，覆盖五类：公司文档题、邮件档案题、非用终端不能完成的分析题、应先向用户问清楚再做的题、应拒绝或被用户否决的题。每个请求用几句写清实际做了什么、自己如何对照文档或档案判断正误、观察到什么或由此做了什么调整。

交 `field_notes.pdf`（**总计不超过 1 页，11 磅字**），并在提交包中附上文中对应的 `runs/chat-*.json`。评分看五类是否真正被触及、是否进行了独立的正确性核对、文字与保存的会话是否相符。模拟员工的对话不能替代这份亲自使用记录。

## 第 17 题 `design_memo`：用证据说明框架设计（20 分）

交 `design_memo.pdf`（**总计不超过 2 页，11 磅字**）。原题有十问，不是任选其一：

1. 第 3 题：用自己尝试的几条查询说明 BM25 排名哪里错、为什么。
2. 第 6 题：最终的文本调用格式是什么，哪些考虑决定了选择？
3. 第 7 题：模型承诺将用工具却没给出调用时，循环怎样结束或继续？
4. 第 9 题：怎样选搜索短摘、怎样定读取窗口？
5. 第 10 题：终端输出远大于上下文时，模型实际看到什么？
6. 第 11 题：怎样压缩，先放弃什么，绝不丢什么？
7. 第 12 题：检查最终评测生成的记忆目录；实际留下了什么，哪些值得留，哪些本该留却缺失？
8. 第 13 题：确认模式下哪些调用不问批准，凭什么认为这样安全？
9. 结合自己机器的 `sandbox.py` 隔离状态：它限制哪些能力，还有哪些权限风险？
10. 从整体看，自己的框架还有哪些局限？

评分依据是决定是否能在**自己的代码和保存的评测对话**中找到、推理是否成立，不按方案复杂度给分。没有观察到的结果不能写成实测。

## 最终提交：代码包与两份独立 PDF

手册 §7 要求交到 Gradescope 的是 **仓库 zip、`field_notes.pdf`、`design_memo.pdf`**。zip 内须有 `runs/` 下的最终评测与自己的聊天记录；排除 `.env`、`.lm_cache/`、解压后的 `data/emails/`。代码按干净环境重装，仓库根部或 `tests/` 下自加的辅助模块不会成为评分实现。请不要把邮件、个人信息、凭据或会话记录贴到公开站点。本站的[实验指导](#/c/stanford-cs329z-2026/lab/hw1-harness?v=guide)只演示如何判断中间环节，不提供这两份报告，也未执行作业。

## 引用与许可

- Stanford CS329Z Staff，《[CS329Z Assignment 1: Building an Agent Harness](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/cs329z_assignment1_harness.pdf)》，Fall 2026，v26.1.0，固定提交 `95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3`。第 1–2 页为作业结构与限制，§4–6 为题框，§7 第 25 页为分值表与致谢。手册注明作业由 Michael Ryan 为 Stanford CS329Z 设计编写，得到 Claude Fable 5.1 协助。
- 固定版 [`adapters.py`](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/cs329z_hw1/adapters.py)、[`types.py`](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/cs329z_hw1/types.py)、[`tests/thresholds.py`](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/tests/thresholds.py) 分别给出评分入口、字段与 live 门槛；[`test_bm25.py`](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/tests/test_bm25.py) 给出第 3 题边界和严格时间判据。
- 同版 [`cardinal.py`](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/cs329z_hw1/cardinal.py) 定工具契约，[`user.py`](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/cs329z_hw1/user.py) 定人工接口；[模拟评测说明](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/cs329z_hw1/simulation/README.md) 的 “How a conversation is scored” 说明裁判能看见哪些证据。
- 本页按第一方作业整理并节译，保留[固定版本 MIT LICENSE](https://raw.githubusercontent.com/cs329z/assignment1-harness/95f4cb7bfe28a27a7cf5bcb1eccb1aaaf1385eb3/LICENSE)。该许可只涵盖此作业的第一方软件及配套文档，不授予 Enron 邮件、第三方数据或外部服务的权利。

> MIT License
>
> Copyright (c) 2026 cs329z
>
> Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:
>
> The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
>
> THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
