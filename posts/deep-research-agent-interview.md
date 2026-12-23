# 两个 Worker 都显示 completed，为什么一个失败了？从 Deep Research 拆解 10 道 Agent 面试题

我在 Deep Research 里做了个小实验，让两个研究分支（Worker）并发执行。A 正常返回，B 一启动就抛出 `TimeoutError`。等调度器收齐结果，我打印了两个任务的状态。

```text
Worker A    completed
Worker B    completed
```

如果面试官问“这次任务的成功率是多少”，你会怎么答？

我又加了一列日志。

```text
            task.state    task.metadata["runtimeStatus"]
Worker A    completed     completed
Worker B    completed     failed
```

两个分支都结束了。按分支执行结果算，只有一个成功。至于用户能否拿到一份有用的报告，光看这张表还回答不了。

这篇文章从这个例子出发，顺着一次研究请求，拆解 10 个 Agent 开发面试问题。代码对应 [Deep Research 的 2036917 版本](https://github.com/Ted0924/deep-research-evalscope/tree/2036917cb67ac5fbed4c0cbf591352bccf40c901)，后端使用 Python 和 AgentScope 2.0.3。文中用本地回放控制工具返回和异常发生的顺序，调度器、状态分叉和结果合并都走项目代码。

## 01　Agent 执行成功，应该看哪个字段？

**先说明你要判断哪一层的成功。** 一个研究请求里，至少有三件事会被叫作“完成”。

| 要回答的问题 | 看哪里 | 能下什么结论 |
|---|---|---|
| 整份研究走到哪一步了？ | 主流程的 `state.status` | 例如 `IN_RESEARCH` 表示还在研究阶段 |
| 某个 Worker 还在执行吗？ | 团队任务的 `task.state` | `completed` 表示这个任务已经结束 |
| 这个分支有没有抛出异常？ | 适配层记录的 `task.metadata["runtimeStatus"]` | `failed` 表示调度器进入了失败分支 |

为什么保留两份状态？项目使用的 AgentScope 版本给原生任务定义了 `pending`、`in_progress`、`completed` 三种状态。适配层把已结束的任务统一标成 `completed`，再把执行结果放进元数据。关键逻辑只有两行。

```python
task.state = "completed" if status in {"completed", "failed"} else status
task.metadata["runtimeStatus"] = status
```

想自己复现的话，在该版本的 `backend-python` 目录中装好项目依赖，运行下面这段代码。它只验证状态映射，无需模型密钥。

```python
from app.infrastructure.agentscope_runtime import AgentScopeRuntimeSession

session = AgentScopeRuntimeSession("demo")
session.replace_tasks([
    {"id": "A", "subject": "查原始框架", "description": "查四个核心功能"},
    {"id": "B", "subject": "查配套指南", "description": "核对两份文件的关系"},
])
for task_id, outcome in [("A", "completed"), ("B", "failed")]:
    session.update_task(task_id, "in_progress")
    session.update_task(task_id, outcome)

for task in session.tasks():
    print(task.id, task.state, task.metadata["runtimeStatus"])
```

还有个更隐蔽的情况。搜索接口正常返回了空列表，Worker 仍可能顺利结束。即使 `runtimeStatus` 也是 `completed`，用户想查的证据仍可能缺失。最后一道题会讲怎么测这一层。

[查看任务状态映射](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/infrastructure/agentscope_runtime.py#L134-L159)

## 02　把一个大问题拆成多个 Agent，具体拆了什么？

这两个 Worker 接到的是同一个研究问题。

> NIST 的生成式 AI 风险指南和原有的 AI 风险管理框架是什么关系？一家已经在用原框架的公司，需要重新设计整套治理流程吗？

我会先让 ScopeAgent 写清研究范围，要求优先使用官方文件。然后由 Supervisor 拆出两条可以独立推进的分支。

- **A 查原始框架。** 找出核心功能、定义和原始出处。
- **B 查配套指南。** 寻找直接说明两份文件关系的原文。

两条分支可以并行。企业如何落地，需要先知道两份文件的关系，我会把这部分留给后面的综合写作。这里最重要的设计判断是**哪些任务之间存在数据依赖**。

如果 B 失败，A 找到的四个定义依然有用，但拿这些定义推断配套指南的定位就越过了证据边界。评审阶段应该把这项缺口留下来。

这也解释了什么时候值得用多 Agent。独立来源可以并行搜集，两个分支也可以分别保留工作记忆。代价是多出规划、评审和汇总调用。如果只查一条定义，一个检索工具通常就够了。

## 03　Worker 之间怎么传消息？一定要用 MsgHub 吗？

这套实现里，研究阶段用函数传参和返回值，报告阶段才有章节间的定向消息。两者要传递的信息不同。

```text
用户问题 → ScopeAgent → research_brief → Supervisor
                                          │
                         ┌────────────────┴────────────────┐
                         ↓                                 ↓
                  ResearchTask A                    ResearchTask B
                  分支 A 独立搜索                    分支 B 独立搜索
                         ↓                                 ↓
                  ResearchResult A                  ResearchResult B
                         └────────────────┬────────────────┘
                                          ↓
                                  汇总、评审、按章写作
```

Supervisor 用 `fork_for_research()` 给每个分支建立独立状态。它们沿用同一个 `research_id`，靠 `agent_task_id` 和 `agent_worker_id` 区分任务和执行者。每个分支的 `search_count` 从 0 开始，搜索结果和研究笔记各自初始化为空。B 不需要接收 A 的每轮对话。

一次搜索结束后，资料沿两条路径流动。

1. **研究结论往上交。** Worker 返回 `ResearchResult` 对象，包含研究发现和分支状态。Supervisor 汇总各分支的发现与 Token 用量。
2. **原始证据留给后续读取。** 网页内容和分支证据包写入 `ResearchContextStore`。写作时，章节可以按自己的问题检索来源。

假如“企业落地”一章需要“指南解读”一章补充出处，系统会收集带 `from_agent`、`to_agent` 和 `instruction` 的消息。修订时，各章读取发给自己的消息和其他章节的关键论断。这里的 Mailbox 只在修订阶段分发请求，并没有把所有 Worker 的对话广播给彼此。

[查看分支状态](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/domain/state.py#L188-L287) · [查看章节消息如何分发](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/report_team.py#L536-L595)

## 04　Function Calling、ReAct 和工作流各管哪一步？

看分支 B 第一次搜索为空时，接下来会发生什么。

**Function Calling** 让模型能表达“我要调用哪个工具，传什么参数”。例如，下面是简化后的工具调用。

```json
{
  "name": "tavilySearch",
  "arguments": {"query": "Profile Link", "maxResults": 3}
}
```

**ReAct 循环**把搜索观察结果交回模型。模型看到没有找到资料，可以换关键词、选择其他工具，也可以直接给出结论。AgentScope 负责运行这个循环，项目将工具执行逻辑注册进去。

**外层工作流**规定研究阶段何时开始、能花多少搜索额度、评审通过后进入哪个阶段。这些边界由程序执行。模型即使连续要求搜索十次，程序也可以在第四次就拒绝。

一个常见追问是，代码里明明有 `researchComplete` 工具，Researcher 为什么不调用它？看[研究员实际注册的工具列表](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/tools.py)就能发现，这个版本只给 Researcher 配了 `thinkTool` 和 `tavilySearch`。工具定义在代码里，并不意味着每个角色都能使用它。

## 05　为什么搜了三次，工具计数却是四次？

我用事实查询模板回放了分支 B。这个模板给每个研究分支 3 次搜索额度。为了说清楚字段变化，这次让 B 正常执行完毕，另一次才注入开头的超时。

| B 的操作 | `search_count` | `researcher_iterations` | 累计 URL 数 | 笔记条数 |
|---|---:|---:|---:|---:|
| 刚创建分支 | 0 | 0 | 0 | 0 |
| 第一次搜索，空结果 | 1 | 1 | 0 | 0 |
| 换关键词，返回 C、D | 2 | 2 | 2 | 2 |
| 再搜索，返回 D、E | 3 | 3 | 3 | 4 |
| 第四次请求被拒绝 | 3 | 4 | 3 | 4 |

这里有三个很适合追问的细节。

- **空结果也占额度。** 调用外部服务前就预留搜索次数，所以第一次返回空列表，`search_count` 依然加一。
- **三个网址可以有四条笔记。** 结果字典按 URL 去重，笔记列表直接追加，D 的两份笔记都保留下来。
- **第四次没有发出网络请求。** 工具执行器返回“已达到搜索配额限制”，随后记录这次工具调用，所以 `researcher_iterations` 仍然加一。调用 `thinkTool` 也会增加这个字段。

调试时还要看清对象。搜索次数累计在研究分支上。`fork_for_search()` 新建的单次搜索子状态里，`search_count` 默认又是 0。盯着子状态打印日志，很容易误判限额失效。

[查看工具分派与搜索结果合并](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/agents.py#L634-L714) · [查看额度判断](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/agents.py#L913-L917)

## 06　一个 Worker 超时，为什么另一个还能返回？

回到开头的故障实验。只写一句 `await asyncio.gather(*jobs)`，能保证我拿到 A 的结果吗？

[Python 文档](https://docs.python.org/zh-cn/3/library/asyncio-task.html#asyncio.gather)说明，默认情况下，`gather` 会把第一个未处理的异常抛给等待它的调用方。其他任务可能仍在运行，但调用方已经拿不到原本期待的完整结果列表。项目把异常处理放进每个分支内部，让失败分支也返回一份带失败原因的结果。

下面把[调度器](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/research_team.py#L35-L93)简化成一个可以独立运行的例子，用 Python 3.11 和标准库就能复现。

```python
import asyncio

async def run(name):
    if name == "B":
        raise TimeoutError("搜索超时")
    await asyncio.sleep(0.01)
    return "已找到原始框架"

async def main():
    slots = asyncio.Semaphore(2)

    async def worker(name):
        async with slots:
            try:
                return name, "completed", await run(name)
            except TimeoutError as exc:
                return name, "failed", str(exc)

    results = await asyncio.gather(worker("A"), worker("B"))
    print(results)

asyncio.run(main())
```

输出为 `[('A', 'completed', '已找到原始框架'), ('B', 'failed', '搜索超时')]`。B 先结束，结果列表仍按传入顺序排列。项目还会按原任务索引排序，以保留计划顺序。

**如果 B 永远不返回呢？** 这时根本没有异常可捕获。信号量只限制并发，无法让卡住的请求自动超时。这个版本给网页摘要设置了超时，整个分支仍缺少统一的截止时间。可以在分支入口加 `asyncio.timeout`，并把剩余时间传给下游请求。

我做过 30 组故障注入，每组 6 个任务，其中 1 个主动抛出 `TimeoutError`。其他 150 个任务都按预期返回。这个实验验证了分支异常隔离。要验证超时控制，还得单独模拟下游一直不响应的情况。

## 07　两个 Worker 同时读同一篇文章，为什么有缓存还会重复调用？

A 和 B 都拿到了同一份官方文档。A 查询缓存时还没有摘要，开始请求模型。B 晚到 20 毫秒，此时 A 还没有写回结果，B 也会遇到缓存未命中。

这里需要区分两种复用。

- 已经算完的摘要放进 `_summary_cache`，后来的请求可以直接取走。
- 正在计算的摘要在 `_inflight` 中登记一个 `Future`。相同键的后续请求等待同一个结果，这种做法常叫 Singleflight。

项目使用规范化后的 URL 和正文哈希作为键，所以同一链接的正文发生变化，会触发重新计算。这是进程内的复用机制，部署多个服务进程时，每个进程各自维护一份。

### 再追问一步，为什么无关网页也慢了？

我用 A、A、B 三次请求做了个小测试。前两次请求同一篇网页，第三次请求另一篇。先让第一次 A 暂停，再送入第二次 A 和 B。结果是两个 A 成功合并，但 B 也得等到第一个 A 恢复才开始计算。

问题出在这几行[摘要缓存代码](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/agents.py#L999-L1027)。

```python
async with self._lock:
    existing = self._inflight.get(key)
    if existing:
        return await existing
```

第二个 A 拿着全局锁等待结果，B 连登记自己的机会都没有。这里可以把查找和创建任务留在锁内，离开锁后再等待共享任务。若允许调用方取消等待，还要考虑取消是否会传播给所有等待者。

我会给这个改动写两条测试。第一条断言同一网页只做一次摘要，第二条断言 A 被暂停期间 B 也能开始计算。只测第一条，恰好就会漏掉这个问题。

这里还有个容易犯的错。如果首个请求在锁内创建了共享任务，其他请求即使在锁外等待，某个等待者被取消时仍可能把取消传给共享任务。可以让每个等待者通过 [`asyncio.shield()`](https://docs.python.org/zh-cn/3/library/asyncio-task.html#asyncio.shield) 等待，并由共享任务完成时的回调清理登记表。这样某个用户放弃等待时，其他用户还能拿到结果。这个改法需要单独测试，下面的数字来自原实现。

### 这项优化到底省了多少？

我把同一篇原文衍生的问题分为一组，在 848 组问题上回放。每组从空缓存开始，用实际缓存代码处理请求，用可计数的本地函数代替模型生成摘要。随后打乱问题，保持各组大小不变，再跑一遍。

这组实验还有个简单的自检办法。每份文段都有固定的标识和正文，组内请求同时发出。把每组请求的文段标识去重再计数，最后相加得到 5,996。它恰好等于开启合并后的实际摘要函数调用数。

| 回放方式 | 关闭缓存与合并 | 开启缓存与合并 | 模拟摘要调用降幅 |
|---|---:|---:|---:|
| 同一原文的问题放在一组 | 9,657 | 5,996 | 37.9% |
| 打乱问题后重新分组 | 9,657 | 9,574 | 0.9% |

两组结果放在一起，才能回答这项优化适合什么场景。**同一时间查相同资料的请求越多，共享摘要越有价值。** 这组实验没有分离缓存和合并请求各自的贡献，也没有测线上账单。

## 08　上下文少放两段，怎么知道有没有丢掉关键信息？

在报告写作阶段，项目先按章节目标筛选网页摘要，再对概览排序，需要核对细节时读取原文摘录。比如写“两份文件的关系”这一章，只拿到四个功能的定义还不够，至少得找到介绍指南用途的那一段。

我另外做了一个离线检索实验，专门看缩短输入后能不能找回目标段落。实验使用 [CMRC 2018](https://github.com/ymcui/cmrc2018) 开发集，把 848 个不同原文段组成候选库，用 3,219 个问题各自所属的原文段作为检索目标。上一题取每道题重排后的前 3 段发起摘要请求，因此有 3,219 × 3 = 9,657 次请求。

先用项目原有的排序函数取前 10 个候选，再给低频匹配词更高的 IDF 权重。中文按相邻双字切分，标题和正文的匹配权重按 3 比 1 计算。最后用 `cl100k_base` 统计选中段落的标题、正文和换行。

| 方案 | 命中原文的问题数 | 目标段落命中率 | 每题平均证据 Token |
|---|---:|---:|---:|
| 原排序取 5 段 | 3,190 | 99.10% | 3,380.5 |
| 原排序取 3 段 | 3,180 | 98.79% | 1,998.5 |
| IDF 重排取 3 段 | 3,191 | 99.13% | 2,002.2 |

最值得讲的是中间一行。只把段落数从 5 减到 3，已经省下大部分 Token，但少命中了 10 道题。保持 3 段预算再加 IDF，能多找回 11 道题。

把第一行和第三行逐题对照，还会看到一个被均值藏起来的现象。**有 6 道题从漏检变成命中，也有 5 道题从命中变成漏检。** 如果那 5 道题恰好涉及关键实验条件，报告仍然可能出错。

所以我会把结论限定为，离线重排取 3 段相比原排序取 5 段，平均证据 Token 减少约 40.8%，整体目标段落命中率接近。IDF 是单独验证的实验方案，主流程仍使用[原有的上下文排序](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/context_retrieval.py#L39-L74)。报告事实准确率需要另外测。

## 09　Reviewer 说证据不够，Agent 就能一直搜下去吗？

假设 B 没找到官方依据，评审建议补查。系统还要判断两件事，评审票数是否达到阈值，以及本轮结束后是否还有预算。

| 模板 | 每轮最多任务数 | 最大并发分支 | 每分支搜索上限 | 总任务上限 | 最大轮次 | 建议继续所需票数 |
|---|---:|---:|---:|---:|---:|---:|
| [事实查询](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/templates/ultra_fact_lookup.json) | 3 | 2 | 3 | 3 | 1 | 2 / 2 |
| [通用研究](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/templates/ultra_default.json) | 6 | 3 | 4 | 12 | 5 | 2 / 3 |

前面的回放用的是事实查询模板。即使两位评审都想补查，最多一轮的配置也会让流程进入写作阶段。缺口可以带入报告，明确哪些问题还没有得到证据支持。

换成通用模板，如果第一轮完成了 6 个任务，评审建议补查，第二轮还有最多 6 个任务的额度。两轮都用满后，累计任务达到 12 个上限，剩下的轮次就不能再用。

还要留意评审本身也可能失败。这个版本里，单个评审返回空结果时，投票默认偏向 `report`。如果证据要求很高，我会把无效评审单独记为弃权，并设置最少有效票数，避免把评审超时当成“证据已经足够”。

[查看评审投票](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/ultra_dynamic.py#L476-L579) · [查看流程如何决定是否继续](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/app/application/pipeline.py#L607-L720)

## 10　最后一份报告有 46 条论断，46 条都带链接，能说准确率 100% 吗？

先看检测代码到底检查了什么。项目的[确定性评估器](https://github.com/Ted0924/deep-research-evalscope/blob/2036917cb67ac5fbed4c0cbf591352bccf40c901/backend-python/evals/evaluators/deterministic.py#L98-L139)遍历论断清单，检查每条论断有没有至少一个非空的引用 URL。假设 46 条都有关联链接，那么**引用可追溯率是 100%**。如果根本没有论断清单，这一项记作不可评估。

现在给一条错误结论附上正确的官方文件链接。比如模型写“新指南已取代原框架”，链接指向真实的指南原文。只检查 URL 的程序仍会让这条记录通过。

我会把验收拆成三道问题。

1. **执行是否可靠？** 哪些分支失败了，哪些是搜索为空，哪些耗尽预算？
2. **结论有没有依据？** 对关键论断取回引用原文，判断原文支持、反驳还是没有提到该结论。
3. **用户的问题答全了吗？** 即使报告里的句子全都正确，如果只介绍了四个功能，却漏了指南与框架的关系，任务依然没有完成。

要验证多 Agent 的价值，可以固定同一批问题、可用资料和总预算，依次比较单 Agent、并行多 Agent、并行加动态评审。分别记录必答点覆盖率、缺少支持的关键论断数、耗时和 Token 消耗。这是我会做的下一组对照，前面的单模块实验还回答不了这个问题。

---

## 面试最后，我会怎么答开头那道题？

> 这次两个分支都结束了，A 正常返回，B 超时，分支成功率是 50%。我先看 B 负责回答什么，再查现有证据能否覆盖它的任务。如果缺了决定结论的官方依据，在预算允许时补查，否则就在报告里明确留下这个问题。最后用引用原文和必答点验收，不能只看任务列表里的两个 completed。

如果你也在做 Agent 项目，试着把一个分支的正常返回改成超时，再改成空列表。对比这两次的任务状态、证据清单和最终报告，你就能看出自己的系统究竟在哪一层发现了问题。
