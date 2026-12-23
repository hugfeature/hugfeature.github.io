---
layout: page
title: 关于 runtime质量论
description: hugfeature 的技术笔记与开源实验，关注 AI Engineering Reliability、Agent Harness、AI Testing 与 AI Eval。
permalink: /about/
eyebrow: ABOUT
---
我是 **hugfeature**，有测试开发背景，目前关注 **AI Engineering Reliability / Agent Reliability**。

这里研究 AI 系统从生成、执行、验证到交付过程中的可靠性问题，记录真实项目中的方法、实验、失败案例与可复用工具。

## 我关注的问题

- **执行受控**：Agent Harness 如何管理工具调用、状态、权限与异常。
- **结果可验证**：AI Testing / AI Eval 如何连接 Trace、Evidence 与独立验证。
- **失败可回归**：如何把真实失败沉淀为 Failure Corpus、Regression 与 Quality Gate。

## 从哪里开始阅读

如果你也遇到过 AI 说“做完了”，用起来却不对的情况，建议先读两篇复盘。

- [AI 说 App 做好了，我装上却收不到通知](/reliability/ai-app-built-but-not-working/)。从锁屏等待和覆盖升级这两条路径，看看交付时遗漏了什么。
- [我让 Agent 测业务，它却给自己写了 3 万行测试代码](/harness/agent-testing-itself/)。这次连我设计的多 Agent 协作流程，也给了它偏离目标的机会。

想自己动手，可以从 [Agent Harness](/harness/) 看执行过程，或从 [AI Eval](/eval/) 看怎样设计评测。也可以直接浏览[全部文章](/archive/)。

## 开源项目

{% for project in site.data.projects %}
- [{{ project.name }}]({{ project.url }})：{{ project.description }}
{% endfor %}

## 找到我

- GitHub：[hugfeature](https://github.com/hugfeature)
- 公众号：**runtime质量论**
- 订阅：[RSS / Atom]({{ '/feed.xml' | relative_url }})

欢迎通过[网站 GitHub Issues](https://github.com/hugfeature/hugfeature.github.io/issues)反馈文章问题或交流实践。
