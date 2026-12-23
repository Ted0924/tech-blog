# Ted 的技术博客

[博客首页](https://ted0924.github.io/tech-blog/) · [18 个专题，180 道 Agent 面试问答](https://ted0924.github.io/tech-blog/#/guide)

我在这里记录开发 AI Agent 时遇到的问题，用源码、可运行的例子和对照实验解释设计取舍。

## Agent 开发面试指南

### [01　两个 Worker 都显示 completed，为什么一个失败了？从 Deep Research 拆解 10 道 Agent 面试题](./posts/deep-research-agent-interview.md)

让两个研究分支同时运行，一个正常返回，另一个抛出超时异常。打开任务列表，两个分支却都显示 `completed`。如果你负责这个系统，会怎样判断用户最终收到的报告是否可信？

这篇文章从一次故障回放开始，沿着一条研究请求追踪三个问题。

- **谁决定下一步？** 从 Supervisor 拆题到 Researcher 调用工具，分清工作流、ReAct 和 Function Calling 的职责。
- **并发真的更快吗？** 两个相同请求共享了一次网页摘要，为什么第三个无关请求也被挡住了？
- **省下的 Token 有代价吗？** 对照 3,219 道题，看看整体命中率几乎不变时，哪些问题仍然漏掉了关键证据。

[阅读全文](./posts/deep-research-agent-interview.md) · [对照项目源码](https://github.com/Ted0924/deep-research-evalscope/tree/2036917cb67ac5fbed4c0cbf591352bccf40c901) · [作者主页](https://github.com/Ted0924)
