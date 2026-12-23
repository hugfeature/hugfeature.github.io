---
layout: page
title: AI Eval：从大模型评测到 Agent Reliability
description: 换个模型，一次生成的测试用例从几十条变成几百条。哪些能执行，漏掉了什么，一次误判会造成多大影响？带着这些问题来设计评测。
eyebrow: SERIES / 02
permalink: /eval/
groups:
  - start: 1
    name: 明确这次评测要做的决定
  - start: 4
    name: 选样本、定标准、看结果
  - start: 8
    name: 从一次失败到持续回归
  - start: 11
    name: 把评测用到测试用例生成
---

## 从哪里开始

- **用例全过，计算仍然出错。** 先试试[让两种算法算出不同的金额](/eval/calculation-test-oracles-and-data/)。文末附有示例数据和脚本，再看[怎样选一组能区分好坏的样本](/eval/how-to-build-business-eval-dataset/)。
- **需求有缺口，生成流程卡住。** 先判断[哪些内容还能交付](/eval/test-case-gates-with-incomplete-requirements/)，再沿着[一条缺失的申请规则](/eval/test-case-gate-dependency-scope/)找到真正受影响的用例。
- **想换模型。** 先看[排行榜为什么不能替你选型](/eval/why-leaderboard-is-not-enough/)，再读[同一个任务多试几次，成功率应该怎么算](/eval/eval-metrics-beyond-pass-rate/)。
- **结果正确，过程却出了问题。** 用[执行记录检查越权和漏步](/eval/agent-trace-grading/)。如果还没有记录，先回 [Agent Harness 系列](/harness/) 看怎样取证。

{% include series-directory.html track='ai-eval' groups=page.groups %}
