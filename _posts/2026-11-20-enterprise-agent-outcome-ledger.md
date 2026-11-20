---
related_posts:
  - /enterprise/agent-business-process-contract/
  - /eval/eval-metrics-beyond-pass-rate/
  - /harness/verification-report-provenance/
layout: post
title: "企业 AI 的 ROI 不在 Token：给 Agent 工作流建立 Outcome Ledger"
description: "从腾讯 2026 年第三季度披露、Agent Runtime 权限控制和 Langfuse 成本治理更新出发，讨论如何把 Agent 使用量、执行成本与可验证业务结果关联起来。"
date: 2026-11-20 08:00:00 +0800
updated: 2026-11-20 08:00:00 +0800
last_modified_at: 2026-11-20 08:00:00 +0800
categories: [Enterprise-AI, Agent-Harness, Agent-Reliability, AI4SE]
permalink: /enterprise/agent-outcome-ledger/
tags: [enterprise-ai, ai-roi, outcome-ledger, agent-harness, ai-eval, observability, quality-gate]
series: agent-harness
series_order: 21
---

腾讯在 2026 年第三季度业绩材料中披露，WorkBuddy 日活跃用户超过 1,000 万，每日 Token 消耗超过 100 万亿；同期云服务收入同比增长 35%，公司将增长归因于 WorkBuddy、MaaS 和 GPU 租赁等需求。

这些数据值得关注，但它们回答的是不同问题：

- 日活和 Token 消耗说明产品使用规模；
- 云服务收入说明一部分 AI 相关需求已经进入商业收入；
- 它们仍然没有回答：一个企业流程由 Agent 完成，平均花费多少？有多少结果真正被业务接受？与人工流程相比，端到端成本和风险是否下降？

**企业 AI 的 ROI 不能从 Token 数量直接推出来。要衡量的是：在相同业务范围和质量要求下，系统完成一个被业务接受的结果，实际消耗了多少资源，又创造了什么可验证的价值。**

本文把这套记录机制称为 **Outcome Ledger（业务结果账本）**。这是一个工程设计模式，不是某个厂商已发布的标准或产品功能。它要解决的问题，是把 Business Process Contract、Agent Run、成本、独立验证和业务结果连接起来。

## 一、先区分三种指标：使用量、执行质量和业务价值

企业 AI 项目经常把三种不同层级的数据放在同一张汇报表里。

| 指标层级 | 典型指标 | 能回答的问题 | 不能直接证明什么 |
| --- | --- | --- | --- |
| 使用量 | DAU、Token、Agent Run、工具调用数 | 有多少人在用、系统处理了多少请求 | 业务是否变好 |
| 执行质量 | Task Success、独立验证通过率、人工接管率、失败率 | Agent 是否按要求完成任务 | 企业是否获得净收益 |
| 业务价值 | 单位已验收结果成本、流程周期、返工率、业务差错、增量吞吐 | 业务流程是否改善 | 价值是否完全由 AI 导致 |

腾讯的业绩材料同时披露了 WorkBuddy 使用规模、云服务收入和 AI 产品经营口径。这比只看模型调用量更接近商业化判断，但仍然不能把三种指标混为一谈。

报告披露的 WorkBuddy 用户量和 Token 消耗量属于公司口径；云服务收入同比增长 35%，也包含 MaaS、GPU 租赁和国际业务等因素，不能直接归因于 WorkBuddy。报告还单独列示剔除新 AI 产品后的经营利润口径，但不能把不同利润口径之间的差额简单解释为某个产品的成本或亏损。

因此，第一条原则是：**使用量是需求信号，执行质量是系统信号，业务价值必须由业务结果和成本共同证明。**

来源：[Tencent 2026 Third Quarter Results，2026-11-18](https://www.tencent.com/wp-content/uploads/2026/11/Tencent-Announces-2026-Third-Quarter-Results.pdf)

## 二、Outcome 必须定义为“业务接受的结果”

Agent 的一次运行结束，不等于业务任务完成。

例如，在 ERP 流程中，Agent 调用了创建接口并收到 HTTP 200，只能说明接口返回成功。它还不能证明：

- 创建的是正确的业务对象；
- 对象字段、金额、组织和关联关系符合规则；
- 单据状态已经进入预期状态；
- 没有产生重复记录或越权副作用；
- 业务流程已经满足后续审批或交付条件。

如果把每一次 Agent Run 都计为一次成功，就会把失败、重试、重复执行和未验收结果也计入产出。

更稳妥的统计单位是 **Accepted Business Outcome**：一个有明确业务对象、完成条件和独立证据，并被业务规则判定为可接受的结果。

建议至少区分以下状态：

| 状态 | 含义 | 是否计入已验收产出 |
| --- | --- | --- |
| VERIFIED | 关键业务断言通过，证据完整 | 是 |
| UNVERIFIED | Agent 声称完成，但证据不足 | 否 |
| FAILED | 业务断言未通过或出现错误副作用 | 否 |
| BLOCKED | 缺少输入、权限或人工审批 | 否 |
| CANCELLED | 任务被取消，结果按策略核验 | 否 |

这里的 VERIFIED 不是 Agent 自己给出的标签。它应由独立验证器根据业务规则、目标系统状态和证据契约产生。

对于一个流程，统计分母也应该明确：是所有进入系统的任务、所有被接受的任务，还是所有满足前置条件的任务。不同分母会得到不同的完成率，不能混用。

## 三、把业务流程、执行和结果放进同一条账目

前一篇《企业 Agent 的真正接口：不是 Prompt，而是业务流程契约》讨论了业务语义、流程、权限和证据如何变成可执行契约。

Outcome Ledger 在此基础上向后延伸：除了知道 Agent 应该怎么做，还要知道这一次执行实际完成了什么、花了多少成本，以及结果是否被接受。

最小关联链可以是：

~~~text
Business Process Contract
          |
          v
     Business Task
          |
          v
       Agent Run
          |
     +----+-----+
     |          |
     v          v
  Cost Data   Trace / Evidence
     |          |
     +----+-----+
          |
          v
  Independent Verification
          |
          v
 Accepted Business Outcome
          |
          v
  Process-level Aggregation
~~~

每次运行至少要关联以下身份：

- <code>business_process_id</code>：业务流程标识；
- <code>process_contract_version</code>：流程规则版本；
- <code>business_object_ref</code>：业务对象的脱敏引用；
- <code>task_id</code> / <code>run_id</code>：任务和执行轮次；
- <code>agent_version</code> / <code>skill_version</code> / <code>harness_version</code>：执行方法版本；
- <code>policy_version</code>：权限策略版本；
- <code>evidence_refs</code>：目标系统记录、Trace、验证报告和审计事件引用；
- <code>outcome_status</code>：独立验证后的业务结果。

如果这些字段没有关联起来，成本、成功率和业务结果就可能来自不同批次、不同规则版本，最后无法解释它们之间的关系。

## 四、成本不能只算模型 Token

一次 Agent 任务的成本，至少包含四类。

### 1. 直接执行成本

- 模型输入、输出和缓存 Token；
- 搜索、浏览器、MCP、API 等外部工具费用；
- Runtime、Sandbox、存储、网络和计算资源；
- 重试、恢复和后台任务消耗。

### 2. 人工介入成本

- 需求澄清和补充业务规则；
- 审批和结果复核；
- 失败后的人工修复；
- 异常任务接管和数据补偿。

### 3. 质量与风险成本

- 生成错误导致的返工；
- 重复写入、错误状态和关联关系修复；
- 未授权操作的调查和处置；
- 业务差错、合规问题和服务中断。

### 4. 平台与集成成本

- 企业系统和身份体系集成；
- Skill、Workflow、Eval 和 Regression 维护；
- 监控、审计、数据治理和安全运营；
- 平台建设成本在评估周期内的合理分摊。

可以先用一个简单口径计算单位已验收结果成本：

~~~text
Cost per Accepted Outcome
  = 评估周期内该流程的总成本
    / 同期 VERIFIED 的业务结果数量
~~~

AI 辅助流程的总成本需要把模型、工具、基础设施、人工复核、返工、异常处理和合理分摊的平台成本都算进去。

人工基线也要使用相同的业务范围和验收标准。不能把人工流程的全部人力成本计入，却把 AI 流程中的人工复核和失败返工排除在外。

如果暂时无法准确分摊固定平台成本，可以同时报告两种口径：

- **边际成本**：当前多处理一个任务增加多少成本；
- **全成本**：将平台、集成、治理和维护成本纳入后的单位结果成本。

二者回答的是不同问题。边际成本适合判断扩大使用量后的成本曲线，全成本更适合判断长期商业价值。

## 五、成本下降不自动等于 ROI

企业 AI 的收益至少要拆成三类。

| 收益类型 | 例子 | 需要什么证据 |
| --- | --- | --- |
| 成本节约 | 减少重复录入、人工核对或返工 | 实际减少的工时、外包费用或运营支出 |
| 产能提升 | 同样人员处理更多业务量 | 业务吞吐、积压量和服务水平变化 |
| 风险降低 | 减少错单、漏审、越权或延迟 | 差错率、损失事件和风险暴露变化 |

需要特别注意“节省时间”的口径。

Agent 将一项任务从 20 分钟缩短到 5 分钟，不代表企业已经节省了 15 分钟的现金成本。如果员工仍然需要全程等待、逐项复核，或者释放出来的时间没有转化为更多有效产出，这只是局部耗时变化。

可以把 ROI 写成：

~~~text
Net Benefit
  = 可归因的成本节约
    + 可归因的增量收益
    + 可合理量化的风险损失减少
    - AI 增量运营成本
    - 评估周期内应分摊的建设与集成成本

ROI
  = Net Benefit
    / AI 建设与运营的增量投入
~~~

公式本身不难，难点在于归因。流程周期变化可能来自业务量、季节性、人员熟练度、规则调整或系统升级。没有对照条件，就不能把所有改善归功于 Agent。

比较时至少要做到：

1. 固定业务范围、对象类型和验收规则；
2. 对任务复杂度、业务量和时间窗口做分层；
3. 保留人工基线或可比较的对照组；
4. 将人工复核、失败和返工全部计入；
5. 同时报告质量和风险，不以速度换取错误率上升。

对于不能随机分组的业务，可以使用相近任务分组或分阶段上线，并明确其归因局限。

## 六、近期产品变化说明哪些账目正在变得可采集

本周有几项产品变化，分别覆盖了 Outcome Ledger 所需要的基础数据，但它们并不意味着完整的业务价值核算已经解决。

### 1. Langfuse：把成本控制细化到 Key 和 User

Langfuse v4.83.0 于 2026 年 11 月 19 日发布，增加 AI Gateway 的 per-key spend limits 和 per-user spend budgets，并提供默认预算配置；同时增加 MCP <code>batchCreateScores</code> 工具。

这说明成本治理和评测结果正在进入同一套运营工具。它可以帮助团队识别谁在消耗预算、哪些运行需要评分，但预算本身不是业务价值，Score 也需要绑定明确的评测对象和规则。

来源：[Langfuse v4.83.0 Release](https://github.com/langfuse/langfuse/releases/tag/v4.83.0)

### 2. Qwen Code：把执行边界和恢复行为纳入 Runtime

Qwen Code v0.27.4 于 2026 年 11 月 15 日发布，包含高风险操作显式授权、临时目录授权、取消事件和有界结束等变化。v0.28.0 于 11 月 17 日发布，进一步加入 Verify PR 的边界声明、状态管理和受授权的过期恢复。

这些变化对 AI4SE 的意义，是 Coding Agent 不再只关心生成代码，也开始显式管理执行边界、授权和任务恢复。它们可以成为 Outcome Ledger 的运行时来源，但不能代替独立业务验收。

来源：[Qwen Code v0.27.4](https://github.com/QwenLM/qwen-code/releases/tag/v0.27.4)；[Qwen Code v0.28.0](https://github.com/QwenLM/qwen-code/releases/tag/v0.28.0)

### 3. Digital.ai：Agent 进入受治理的软件交付流程

Digital.ai 于 2026 年 11 月 18 日发布 Release 26.3，将 AI Agent 与人员、自动化一起纳入软件交付编排，并强调组织策略、审批和审计轨迹。Release MCP Server 允许 Coding Agent 发起、分析和优化 Release，Release Assistant 用于分析流水线和诊断失败。

这说明 AI4SE 的衡量边界正在从“生成了多少代码”延伸到“变更如何经过审批、验证并进入生产”。但这是产品发布信息，不是客户生产效果或 ROI 的独立证明。

来源：[Digital.ai Release 26.3](https://digital.ai/press-releases/digital-ai-release-26-3-brings-ai-agents-into-governed-enterprise-delivery/)

### 4. AWS WorkSpaces：身份和操作回放成为企业 Agent 的治理能力

AWS 于 2026 年 11 月 16 日发布 WorkSpaces for AI Agents 的更新，增加 OIDC 身份提供方支持、On-Behalf-Of 登录，以及 Session Replay。回放将会话截图生成视频并配合动作文字记录，存储在客户自己的 S3 Bucket 中并使用客户密钥加密。

它解决的是“Agent 代表谁操作、实际做了什么”的证据问题。回放可以支持审计，但截图和文字轨迹仍然不能单独证明 ERP 业务对象最终正确，仍需要目标系统状态和业务断言验证。

来源：[AWS：Set up, connect, and govern AI agents faster with Amazon WorkSpaces，2026-11-16](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-workspaces-AI-agents-connect-govern/)

## 七、Outcome Ledger 的最小数据结构

下面给出一个示意结构。字段需要根据具体业务流程调整，不应把它当成通用标准直接套用。

~~~json
{
  "business_process_id": "purchase_request",
  "process_contract_version": "3",
  "business_object_ref": "masked-object-ref",
  "task_id": "task-001",
  "run_id": "run-001",
  "agent_version": "agent-version",
  "skill_version": "skill-hash",
  "policy_version": "policy-version",
  "outcome": {
    "status": "VERIFIED",
    "assertion_refs": [
      "assertion://object-state",
      "assertion://approval-state"
    ],
    "evidence_refs": [
      "trace://run-001",
      "artifact://verification-001"
    ]
  },
  "cost": {
    "model_usage": "metered",
    "tool_cost": "metered",
    "runtime_cost": "allocated",
    "human_review_minutes": 4,
    "rework_minutes": 0,
    "exception_cost": "recorded-separately"
  },
  "measurement": {
    "cohort_id": "ai-assisted-cohort",
    "baseline_id": "manual-baseline-v1",
    "attribution": "matched-cohort"
  }
}
~~~

有三个实现约束：

**第一，成本数据必须可追溯。** 模型和工具费用来自计量系统，人工时间来自实际记录或明确的估算规则，平台成本分摊口径需要固定版本。

**第二，业务结果必须来自独立验证。** Agent 自报的完成状态可以保留为一个字段，但不能作为 VERIFIED 的唯一依据。

**第三，账本不能变成敏感数据仓库。** 业务对象尽量保存脱敏引用，凭据只保留引用标识，不记录密钥；原始 Trace、截图和业务数据遵循各自的权限、脱敏和保留策略。

## 八、怎样从一个 ERP 流程开始验证

不必先建设全公司的统一 ROI 平台。可以从一个边界清晰、业务量稳定、完成条件可查询的 ERP 流程开始。

以一个示意流程为例：

1. 选定业务对象和任务范围，明确哪些单据、组织和状态属于本次评估；
2. 记录人工基线，包括人工处理时间、等待时间、返工、异常和最终验收状态；
3. 绑定 Business Process Contract 版本、Agent、Skill、Harness 和权限策略版本；
4. 每次运行记录模型、工具、Runtime、人工介入和重试成本；
5. 由独立验证器查询 ERP 权威状态，只有满足业务断言的结果才计为 VERIFIED；
6. 按同一口径汇总人工基线与 AI 辅助流程，比较单位已验收结果成本、周期、返工和风险。

最值得先验证的不是“Agent 能否处理更多单据”，而是：

- **结果口径是否一致：** 人工和 Agent 完成的业务对象，是否使用同一套规则和验收标准？
- **成本是否完整：** 人工复核、失败重试、异常补偿和平台成本是否都进入账目？
- **证据是否闭合：** 每个 VERIFIED 结果能否追溯到业务对象、流程规则版本、执行 Trace 和独立验证记录？

如果这三件事做不到，后续得到的 ROI 数字即使看起来很好，也很难用于真实的投资和平台决策。

## 九、平台能力与企业责任的边界

Outcome Ledger 可以沉淀为平台组件，但不能把业务价值定义权交给平台团队或 Agent。

| 平台可以提供 | 企业必须定义 |
| --- | --- |
| Run / Trace / Evidence 关联 | 哪个业务结果才算完成 |
| Token、工具和基础设施计量 | 人工成本与异常成本口径 |
| 预算、告警和 Quality Gate | 风险容忍度和放行规则 |
| Eval / Regression 流水线 | 业务规则和验收断言 |
| Cohort 和报表能力 | 基线、对照组和收益归因 |

因此，平台团队的工作是把数据采集、成本归集、证据绑定和规则执行做成可复用能力；业务负责人定义结果和流程边界；财务或运营确认成本与收益口径；安全和合规团队定义风险控制要求。

这些职责需要协作，但不意味着每家企业都必须采用相同的组织结构。

## 结语：从“用了多少 AI”转向“完成了多少可信的业务结果”

Token、Agent DAU、工具调用和自动化任务数都值得监控，它们能告诉我们系统规模和使用趋势。

但企业最终需要回答的是：**在质量、权限和风险要求不降低的前提下，AI 是否让一个业务流程以更低的总成本、更短的周期或更高的有效吞吐完成了更多被接受的结果？**

Business Process Contract 定义 Agent 应该如何完成任务；Outcome Ledger 记录每次执行实际产生了什么结果、消耗了什么成本，以及证据是否足够。

当两者与 Harness、Eval、Trace、Failure Regression 和 Quality Gate 连起来，企业才有条件把 Agent 的使用规模转化为可核验的业务价值判断。

## 参考资料

- [Tencent 2026 Third Quarter Results（2026-11-18）](https://www.tencent.com/wp-content/uploads/2026/11/Tencent-Announces-2026-Third-Quarter-Results.pdf)
- [Qwen Code v0.27.4 Release（2026-11-15）](https://github.com/QwenLM/qwen-code/releases/tag/v0.27.4)
- [Qwen Code v0.28.0 Release（2026-11-17）](https://github.com/QwenLM/qwen-code/releases/tag/v0.28.0)
- [Amazon WorkSpaces for AI Agents update（2026-11-16）](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-workspaces-AI-agents-connect-govern/)
- [Digital.ai Release 26.3（2026-11-18）](https://digital.ai/press-releases/digital-ai-release-26-3-brings-ai-agents-into-governed-enterprise-delivery/)
- [Langfuse v4.83.0 Release（2026-11-19）](https://github.com/langfuse/langfuse/releases/tag/v4.83.0)
- [企业 Agent 的真正接口：不是 Prompt，而是业务流程契约](/enterprise/agent-business-process-contract/)
- [Eval 指标怎么设计？为什么 Pass Rate 远远不够](/eval/eval-metrics-beyond-pass-rate/)
- [Agent 验证报告不能只写 PASS：把结果绑定到代码、模型与 Skill 快照](/harness/verification-report-provenance/)
