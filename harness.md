---
layout: page
title: Agent Harness：从入门到 Reliability
description: Agent 提交了一笔订单，页面却超时了。再点一次可能重复下单，直接退出又可能漏单。这里讨论怎样控制执行、查证结果，以及任务中断后从哪里接手。
eyebrow: SERIES / 01
permalink: /harness/
groups:
  - start: 1
    name: 先弄清谁在控制执行
  - start: 4
    name: 动手跑一次工具调用
  - start: 8
    name: 检查权限、重试和执行证据
  - start: 13
    name: 把失败变成回归用例
  - start: 16
    name: 长任务怎么停、怎么恢复
  - start: 20
    name: 回到真实业务验收
---

## 从哪里开始

- **先看一次跑偏的任务。** [我让 Agent 测业务，它却忙着给自己写测试](/harness/agent-testing-itself/)。再看[怎样约定验收证据](/harness/agent-evidence-contract/)，判断那份报告究竟能证明什么。
- **准备自己写一个 Agent。** 先读[运行时要管哪些事](/harness/what-is-agent-harness/)，再用 Python [写一个最小的执行循环](/harness/build-minimal-agent-harness/)。可以先跳过工具选型。
- **后台任务跑了一夜。** 用[重复验证的复盘](/harness/verification-loops-and-budget-exhaustion/)确定还要不要继续，再查[任务中断后怎样安全恢复](/harness/long-running-agent-runtime-contract/)。
- **已经能执行，想比较两个版本。** 转到 [模型和 Agent 分别要评什么](/eval/model-eval-vs-agent-eval/)，或者直接读 [AI Eval 系列](/eval/)。

{% include series-directory.html track='agent-harness' groups=page.groups %}

## 常见问题

### 已经用了框架，还需要考虑 Harness 吗？

先查框架在一次写入超时后会做什么。它可能会保留会话、记录异常，但只有业务系统知道订单有没有创建。把这一步核实放进执行流程，才知道能不能重试。

### 固定流程和 Agent 能放在一起吗？

可以。以采购收货为例，查找满足条件的单据可以交给 Agent。执行前检查权限、执行后按凭证复核数量，可由确定的程序完成。

### 怎样判断自己缺少哪一层？

找一条最近的失败记录。如果说不清做过什么，先补执行记录。如果知道做了什么，却不知道业务是否成功，先找独立的判断依据。如果两者都齐了，还在反复犯同一个错，就把这条记录做成回归用例。
