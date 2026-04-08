# CoPaw 架构与记忆系统深度分析

**分析时间**：2026-04-06  
**项目地址**：https://github.com/agentscope-ai/CoPaw  
**核心价值**：阿里开源的本地 AI 助手框架，ReMe 记忆引擎

---

## 一、项目定位

### 1.1 核心特征

**CoPaw = Co Personal Agent Workstation（协作个人智能体工作站）**

- ✅ **本地优先**：FastAPI + Uvicorn 单进程服务器
- ✅ **多渠道接入**：7 种主流平台（飞书、钉钉、QQ、Discord、Telegram、iMessage、Console）
- ✅ **长期记忆**：ReMe 记忆引擎（向量 + 全文混合检索）
- ✅ **定时任务**：APScheduler + 心跳机制
- ✅ **完全开源**：Apache License 2.0

---

## 二、核心架构

### 2.1 整体架构（事件驱动单体）

```
┌─────────────────────────────────────────────────────────────────┐
│                   FastAPI App (_app.py)                         │
│                    Uvicorn ASGI Server                          │
│                                                                  │
│  ┌──────────┐  ┌──────────────┐  ┌───────────┐  ┌───────────┐  │
│  │ Router   │  │ Router       │  │ Router    │  │ Router    │  │
│  │ /agent   │  │ /config      │  │ /crons    │  │ /skills   │  │
│  └────┬─────┘  └──────────────┘  └─────┬─────┘  └───────────┘  │
│       │                               │                          │
│  ┌────▼───────────────────────────────▼──────────────────────┐  │
│  │              AgentRunner                                   │  │
│  │  ┌─────────────┐  ┌──────────────┐  ┌──────────────────┐  │  │
│  │  │ CoPawAgent  │  │ MemoryManager│  │ SafeJSONSession  │  │  │
│  │  │ (ReAct Loop)│  │ (ReMeCopaw)  │  │ (File-based)     │  │  │
│  │  └──────┬──────┘  └──────────────┘  └──────────────────┘  │  │
│  │         │                                                   │  │
│  │  ┌──────▼──────────────────────────────────────────────┐  │  │
│  │  │ Toolkit: shell, file_io, browser, memory_search,    │  │  │
│  │  │ send_file, get_time, desktop_screenshot + Skills    │  │  │
│  │  └─────────────────────────────────────────────────────┘  │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                  │
│  ┌───────────────┐  ┌───────────────┐  ┌──────────────────────┐ │
│  │ChannelManager │  │ CronManager   │  │ MCPClientManager     │ │
│  │(4 workers/ch) │  │ (APScheduler) │  │ (hot-reloadable)     │ │
│  │               │  │               │  │                      │ │
│  │ ┌──────────┐  │  │ ┌───────────┐ │  │ ┌──────────────────┐ │ │
│  │ │Telegram  │  │  │ │Heartbeat  │ │  │ │ stdio/http/sse   │ │ │
│  │ │Discord   │  │  │ │CronJobs   │ │  │ │ MCP clients      │ │ │
│  │ │DingTalk  │  │  │ │Executor   │ │  │ └──────────────────┘ │ │
│  │ │Feishu    │  │  │ └───────────┘ │  └──────────────────────┘ │
│  │ │QQ        │  │  └───────────────┘                           │
│  │ │iMessage  │  │  ┌───────────────┐  ┌──────────────────────┐ │
│  │ │Console   │  │  │ ConfigWatcher │  │ MCPWatcher           │ │
│  │ └──────────┘  │  │ (2s polling) │  │ (2s polling)         │ │
│  └───────────────┘  └───────────────┘  └──────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
         │
    ┌────▼─────────┐
    │  ~/.copaw/   │
    │  ├── config.json
    │  ├── sessions/
    │  ├── memory/
    │  ├── skills/
    │  └── jobs.json
    │              │
    │ ~/.copaw.secret/
    │  └── envs.json
    └──────────────┘
```

### 2.2 启动生命周期（Lifespan Pattern）

```
1. 加载环境变量
2. 创建 AgentRunner
3. 启动 runner（初始化会话系统、记忆管理器）
4. 初始化 MCP Client Manager（可选，热重载）
5. 初始化 Channel Manager → 启动所有已启用渠道
6. 初始化 Cron Manager → 从 JSON 仓库调度任务
7. 初始化 Chat Manager → 聊天持久化
8. 启动 Config Watcher → config.json 变化时热重载
9. 启动 MCP Watcher → MCP 客户端热重载
```

**关键特性**：
> 进程内守护进程重启（`/daemon restart`）无需进程退出即可重载所有管理器  
> 使用 `asyncio.shield()` 防止重启期间死锁

---

## 三、核心子系统

### 3.1 渠道架构（7 种平台）

| 渠道 | 实现方式 | 重连策略 |
|------|---------|---------|
| **QQ** | WebSocket | 延迟 [1,2,5,10,30,60]s，最多 100 次，3 次快速断开后限流 |
| **Discord** | discord.py | 内置 `reconnect=True` |
| **Telegram** | HTTP 轮询 | 无持久连接 |
| **DingTalk** | Stream 回调 | 401/403 时刷新 webhook |
| **Feishu** | WebSocket | 自动重连 |
| **iMessage** | SQLite 轮询 | 无连接 |
| **Console** | Direct stdout | 无连接 |

**消息路由**：
```
用户消息 → Channel.handle() → enqueue(native_payload)
→ ChannelManager Queue (maxsize=1000, 每渠道 4 workers)
→ 会话感知批处理（合并同会话消息）
→ build_agent_request_from_native()
→ 无文本去抖（缓冲媒体直到文本到达）
→ 时间去抖（合并快速负载）
→ AgentRunner.stream_query()
→ MessageRenderer.message_to_parts()
→ Channel.send()
```

---

### 3.2 工具调用系统（Function Calling）

**核心工具类别**：

| 类别 | 工具 | 说明 |
|------|------|------|
| 文件 I/O | `read_file`, `write_file`, `edit_file`, `glob`, `grep` | 核心文件操作 |
| Shell | `execute_shell_command` | Shell 命令执行（白名单） |
| 浏览器 | `browser_use` | Playwright 自动化（open/click/type/snapshot/screenshot/eval） |
| 记忆 | `memory_search` | 语义搜索记忆 |
| 桌面 | `desktop_screenshot`, `get_time` | 桌面集成 |
| 通信 | `send_file` | 文件发送 |

**关键技术**：
- ✅ **Schema 验证**：JSON Schema 验证工具参数
- ✅ **结果序列化**：转换为 LLM 可理解的文本
- ✅ **错误处理**：捕获异常并返回友好错误
- ✅ **权限分级**：内部/外部/破坏性操作分级

---

### 3.3 记忆系统（ReMe 引擎）⭐ 核心亮点

#### 3.3.1 三层记忆架构

```
Layer 1: 会话记忆（InMemoryMemory）
- 位置：内存
- 用途：当前会话对话历史
- 策略：固定长度滑动窗口（默认 50 轮对话）

Layer 2: 短期摘要（Compressed Summary）
- 触发：工作记忆 token 超过阈值（10 万 token）
- 机制：LLM 汇总历史消息为精炼摘要
- 格式：<previous-summary> 标签包裹
- 插入位置：对话开头

Layer 3: 长期文件记忆（Long-Term Memory Files）
- 位置：文件系统
- 存储：MEMORY.md + memory/YYYY-MM-DD.md
- 检索：向量 + BM25 混合检索
```

#### 3.3.2 文件结构

```
~/.copaw/
├── AGENTS.md        # 必需：工作流、规则、指南
├── SOUL.md          # 必需：核心身份、行为原则
├── PROFILE.md       # 可选：Agent 身份、用户画像
├── BOOTSTRAP.md     # 可选：首次运行指导
└── memory/
    ├── MEMORY.md    # 主要记忆文件（长期有效）
    └── *.md         # 其他主题记忆文件
```

#### 3.3.3 记忆配置

**LLM 配置**：
- 自动从 `providers.json` 读取当前激活的 LLM 配置
- Prompt 语言与全局 `config.json` 中 `agents.language` 一致

**Embedding 配置**：

| 环境变量 | 说明 | 默认值 |
|---------|------|--------|
| `EMBEDDING_API_KEY` | Embedding API Key | （空，不配置则禁用向量搜索） |
| `EMBEDDING_BASE_URL` | Embedding 服务 URL | `https://dashscope.aliyuncs.com/compatible-mode/v1` |
| `EMBEDDING_MODEL_NAME` | 模型名称 | `text-embedding-v4` |
| `EMBEDDING_DIMENSIONS` | 向量维度 | `1024` |
| `EMBEDDING_CACHE_ENABLED` | 启用缓存 | `true` |
| `EMBEDDING_MAX_CACHE_SIZE` | 缓存最大条目数 | `2000` |

**检索模式**：

| 向量搜索 | 全文检索 | 实际模式 |
|---------|---------|---------|
| ✅ | ✅ | **向量 + BM25 混合检索**（推荐） |
| ✅ | ❌ | 仅向量语义搜索 |
| ❌ | ✅ | 仅 BM25 全文检索（效果较差） |
| ❌ | ❌ | ⚠️ 不允许 — 必须启用至少一种 |

#### 3.3.4 混合检索原理 ⭐ 核心创新

**1. 向量语义搜索**

| 查询 | 能召回的记忆 | 为什么能命中 |
|------|------------|-------------|
| "项目的数据库选型" | "最终决定用 PostgreSQL 替换 MySQL" | 语义相关：都在讨论数据库技术选择 |
| "怎么减少不必要的重建" | "配置了增量编译避免全量构建" | 语义等价：减少重建 ≈ 增量编译 |
| "上次讨论的性能问题" | "P99 延迟从 800ms 优化到 200ms" | 语义关联：性能问题 ≈ 延迟优化 |

**优势**：捕捉语义相似但措辞不同的内容  
**劣势**：对精确 token 匹配较弱

**2. BM25 全文检索**

| 查询 | BM25 能命中 | BM25 会漏掉 |
|------|-----------|------------|
| `handleWebSocketReconnect` | 包含该函数名的记忆片段 | "WebSocket 断线重连的处理逻辑" |
| `ECONNREFUSED` | 包含该错误码的日志记录 | "数据库连接被拒绝" |

**优势**：精确 token 匹配，高信号召回  
**劣势**：无法理解同义词、改写

**打分逻辑**：
```python
base_score = 命中词数 / 查询总词数  # 范围 [0, 1]
phrase_bonus = 0.2  # 完整短语匹配时
score = min(1.0, base_score + phrase_bonus)
```

**3. 混合检索融合** ⭐

**步骤**：
1. **扩大候选池**：结果数 × `candidate_multiplier`（默认 3 倍，上限 200）
2. **独立打分**：向量和 BM25 各自返回带分数的结果
3. **加权合并**：按唯一标识（`path + start_line + end_line`）去重
   - 仅向量召回 → `final_score = vector_score × 0.7`
   - 仅 BM25 召回 → `final_score = bm25_score × 0.3`
   - **两路都召回** → `final_score = vector_score × 0.7 + bm25_score × 0.3`
4. **排序截断**：按 `final_score` 降序，返回 top-N

**示例**：查询 `"handleWebSocketReconnect 断线重连"`

| 记忆片段 | 向量分数 | BM25 分数 | 融合分数 | 排序 |
|---------|---------|----------|---------|------|
| "handleWebSocketReconnect 函数负责 WebSocket 断线重连" | 0.85 | 1.0 | 0.85×0.7 + 1.0×0.3 = **0.895** | 1 |
| "网络断开后自动重试连接的逻辑" | 0.78 | 0.0 | 0.78×0.7 = **0.546** | 2 |
| "修复了 handleWebSocketReconnect 的空指针异常" | 0.40 | 0.5 | 0.40×0.7 + 0.5×0.3 = **0.430** | 3 |

#### 3.3.5 记忆压缩机制

**触发条件**：
```python
threshold = max_input_length * MEMORY_COMPACT_RATIO  # 默认 ~0.7
```

**压缩流程**：
1. 保留系统提示消息
2. 保留最近 N 条消息（默认 10）
3. 统计"可压缩"的旧消息 token 数
4. 超过阈值 → LLM 汇总旧消息
5. 标记压缩消息为 `_MemoryMark.COMPRESSED`
6. 可选：截断长工具结果

**Token 计数**：
- 主要：Qwen2.5-7B tokenizer（本地）
- 回退：`len(text) // 4`

#### 3.3.6 记忆持久化

**崩溃恢复**：YES
- 记忆文件存储在磁盘
- 会话状态在查询处理器的 `finally` 块保存
- Agent 对话状态存储在 `~/.copaw/sessions/{user_id}_{session_id}.json`

**何时写入记忆？**

| 信息类型 | 写入目标 | 操作方式 | 示例 |
|---------|---------|---------|------|
| 决策、偏好、持久事实 | `MEMORY.md` | `write` / `edit` 工具 | "项目使用 Python 3.12"、"偏好 pytest 框架" |
| 日常笔记、运行上下文 | `memory/YYYY-MM-DD.md` | `write` / `edit` 工具 | "今天修复了登录 Bug"、"部署了 v2.1" |
| 上下文溢出自动摘要 | `memory/YYYY-MM-DD.md` | 自动触发（`summary_memory`） | 上下文 token 超过阈值时 |
| 用户说"记住这个" | 立即写入文件 | `write` 工具 | 不要仅保存在内存中！ |

---

### 3.4 定时任务（Cron + Heartbeat）

#### 3.4.1 Cron 系统

**技术栈**：APScheduler + JSON 持久化

**Cron 语法**：标准 5 字段（`minute hour day month day_of_week`）

**任务类型**：
- `text`：发送静态文本到渠道
- `agent`：运行 agent 查询（完整对话上下文）

**存储**：`jobs.json`（原子写入：写临时文件 → 重命名）

**并发控制**：每任务信号量（默认最大 1 个并发执行）

**超时**：120s 默认

#### 3.4.2 心跳系统 ⭐ 创新

**特点**：
- 从 `HEARTBEAT.md` 文件读取查询
- 自定义间隔解析："30m"、"1h"、"2h30m"、"90s"
- 活跃时段支持：例如 9:00-17:00（支持跨夜）
- 分发模式：`last`（发送到最后使用渠道）或 `main`（静默运行）

---

### 3.5 MCP/Skills 生态系统

#### 3.5.1 MCP 集成

**角色**：MCP **客户端**（连接外部 MCP 服务器）

**支持的传输**：
- `stdio`：直接进程通信
- `http`（streamable_http）：基于 HTTP
- `sse`：Server-Sent Events

**热重载**：MCPConfigWatcher 每 2 秒轮询
- 文件 mtime 检查 → 快速拒绝
- MCP 配置部分的哈希比较
- 每客户端失败跟踪（每个配置最多 3 次重试）
- 后台重载防止阻塞

**客户端管理**：
- `replace_client()`：在锁外连接新客户端，原子交换
- 60 秒连接超时
- 异步锁防止并发修改

#### 3.5.2 技能系统（三层）

```
skill_name/
├── SKILL.md          # YAML front matter + markdown body
├── references/       # 文档/参考文件
└── scripts/          # 可执行脚本
```

**三层加载**：
1. **Builtin**：捆绑在 `/src/copaw/agents/skills/`（docx, pdf, pptx, xlsx）
2. **Customized**：用户修改，位于 `~/.copaw/.customized-skills/`
3. **Active**：当前启用，位于 `~/.copaw/active-skills/`

**Skills Hub（市场）**：多源 hub
- **ClawHub**（`clawhub.ai`）：默认市场
- **skills.sh**：基于 GitHub 的仓库
- **SkillsMP**（`skillsmp.com`）：集中化市场
- **GitHub**：直接仓库 URL
- **Custom HTTP**：任意 JSON URL

**Hub 功能**：
- 搜索：`search_hub_skills(query, limit=20)`
- 安装：自动检测源、获取包、规范化、本地创建
- 弹性：可配置超时（15s）、重试（3）、指数退避
- GitHub token 支持速率限制

---

## 四、与 OpenClaw 对比

### 4.1 架构对比

| 维度 | CoPaw | OpenClaw |
|------|-------|---------|
| **架构类型** | FastAPI 单体 | CLI + Daemon |
| **渠道数** | 7（Telegram/Discord/DingTalk/Feishu/QQ/iMessage/Console） | 较少，不同集合 |
| **中国市场** | 强（钉钉、飞书、QQ） | 有限 |
| **热重载** | 渠道、MCP、Cron 全部可重载 | 基础热重载 |
| **REST API** | 原生支持 | 无 |

### 4.2 记忆系统对比 ⭐

| 维度 | CoPaw | OpenClaw |
|------|-------|---------|
| **存储** | 文件（Markdown） | 文件（Markdown） |
| **搜索** | **向量 + 全文混合检索** | Grep/glob |
| **压缩** | 自动、基于 token、LLM 汇总 | 手动或自动通过记忆规则 |
| **多文件** | Yes（memory/\*.md） | Yes（memory/\*.md） |
| **身份文件** | AGENTS.md + SOUL.md + PROFILE.md | CLAUDE.md + MEMORY.md |
| **Embeddings** | 可配置 Embedding 模型 | 无（基于文本） |
| **崩溃持久化** | Yes（文件 + session JSON） | Yes（基于文件） |
| **复杂度** | 更复杂（向量搜索、自动压缩） | 更简单但有效 |
| **胜者** | **CoPaw** — 语义搜索 + 自动压缩真正有用 | |

### 4.3 多智能体对比

| 维度 | CoPaw | OpenClaw |
|------|-------|---------|
| **多智能体** | No | 有限（通过工具的子代理） |
| **Agent 通信** | No | 通过共享文件系统 |
| **编排** | No | 基础（顺序委托） |
| **胜者** | **都无** — 两者都主要是单 Agent 系统 | |

### 4.4 渠道对比

| 维度 | CoPaw | OpenClaw |
|------|-------|---------|
| **渠道数** | 7 | 较少，不同集合 |
| **可插拔性** | 自定义渠道通过目录扫描 | 基于插件 |
| **消息路由** | 队列 + 会话感知批处理 | 基于事件 |
| **内容适配** | 每渠道渲染样式 | 每渠道格式化 |
| **重连** | 每渠道，实现良好 | 多变 |
| **胜者** | **CoPaw** — 更多渠道、更好路由、中国生态覆盖 | |

### 4.5 MCP/Skills 对比

| 维度 | CoPaw | OpenClaw |
|------|-------|---------|
| **MCP 支持** | 客户端，热重载 | 客户端 |
| **MCP 传输** | stdio, http, sse | stdio, sse |
| **技能格式** | SKILL.md + YAML front matter | 工作区技能 |
| **技能市场** | 多源 hub（ClawHub/GitHub/SkillsMP） | ClawHub |
| **技能热重载** | Yes（按需同步） | Yes |
| **内置技能** | docx, pdf, pptx, xlsx 操作 | 不同集合 |
| **路径安全** | 遍历防止、前缀验证 | 基于沙箱 |
| **胜者** | **CoPaw** — 多源 hub、更多内置技能、热重载 MCP | |

---

## 五、记忆系统 Takeaways ⭐

### 5.1 核心创新点

#### 1. **混合检索机制**（向量 70% + BM25 30%）

**为什么有效？**
- 向量搜索：捕捉语义相似但措辞不同的内容
- BM25：精确 token 匹配，高信号召回
- 融合：两路召回加权合并，互补优势

**对我们的启示**：
> 情感记忆召回应该采用类似的混合检索  
> 情感共鸣（向量）+ 关键词触发（BM25）  
> 权重可根据场景动态调整

#### 2. **自动记忆压缩**

**触发机制**：
- Token-based（10 万 token 阈值）
- 保留最近 N 条（默认 10）
- LLM 汇总旧消息

**对我们的启示**：
> 情景记忆系统需要类似的压缩机制  
> Layer 1（工作记忆）→ Layer 2（压缩摘要）  
> 保留高情感值事件 + 最近上下文

#### 3. **三层文件结构**

```
AGENTS.md    # 工作流、规则、指南
SOUL.md      # 核心身份、行为原则
MEMORY.md    # 长期有效记忆
memory/*.md  # 按主题/日期分割
```

**对我们的启示**：
> 验证了我们的三层记忆架构  
> Layer 3（情感知识库）需要类似的持久化结构  
> 按情感主题分类存储

#### 4. **崩溃安全设计**

- 会话状态在 `finally` 块保存
- 文件即真实数据源
- 向量索引异步更新

**对我们的启示**：
> 记忆持久化必须防崩溃  
> 每次关键操作后立即落盘  
> 向量索引可以延迟更新

---

### 5.2 可落地的最佳实践

#### 1. **Embedding 配置灵活性**

```python
# 支持多种 Embedding 后端
EMBEDDING_API_KEY=xxx
EMBEDDING_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
EMBEDDING_MODEL_NAME=text-embedding-v4
EMBEDDING_DIMENSIONS=1024

# 缓存优化
EMBEDDING_CACHE_ENABLED=true
EMBEDDING_MAX_CACHE_SIZE=2000
```

**对我们的启示**：
> 情感向量嵌入需要类似的配置灵活性  
> 支持本地模型（Ollama）+ 云端 API  
> 缓存机制提升性能

#### 2. **记忆压缩策略**

```python
# Token-based 触发
threshold = max_input_length * 0.7

# 保留策略
preserve_system_prompts = True
preserve_recent_n = 10

# 压缩流程
old_messages → LLM summarize → <previous-summary> tag
```

**对我们的启示**：
> 情感工作记忆需要定期压缩  
> 保留高情感值事件 + 最近交互  
> 压缩时保留情感标签和强度

#### 3. **混合检索实现**

```python
# 两路召回
vector_results = vector_search(query, limit * 3)
bm25_results = bm25_search(query, limit * 3)

# 加权融合
for result in all_results:
    if result in both:
        final_score = vector_score * 0.7 + bm25_score * 0.3
    elif result in vector_only:
        final_score = vector_score * 0.7
    else:
        final_score = bm25_score * 0.3

# 排序截断
return top_n(sorted_results, limit)
```

**对我们的启示**：
> 情感记忆检索需要混合策略  
> 情感共鸣度（向量）+ 关键词触发（BM25）  
> 权重可动态调整（情感场景 vs 事实查询）

#### 4. **记忆写入时机**

| 信息类型 | 写入目标 | 时机 |
|---------|---------|------|
| 情感决策、偏好 | Layer 3（情感知识库） | 立即写入 |
| 情感事件、互动 | Layer 2（情景记忆） | 对话结束时 |
| 工作记忆溢出 | Layer 2（压缩摘要） | 自动触发 |
| 用户说"记住这个" | 立即写入文件 | 立即 |

**对我们的启示**：
> 不同层级记忆有不同的写入时机  
> 高情感值事件立即持久化  
> 常规互动延迟写入

---

## 六、技术栈总结

### 6.1 核心技术

| 组件 | 技术栈 |
|------|-------|
| **Web 框架** | FastAPI + Uvicorn |
| **LLM 集成** | OpenAI API 兼容（通义千问、本地模型） |
| **记忆引擎** | ReMe（向量 + BM25 混合检索） |
| **向量存储** | Chroma / SQLite + 向量扩展 |
| **浏览器自动化** | Playwright |
| **定时任务** | APScheduler |
| **MCP 客户端** | stdio / http / sse |
| **Token 计数** | Qwen2.5-7B tokenizer（本地） |

### 6.2 存储后端

| 后端 | 说明 |
|------|------|
| `auto` | 自动选择（Windows → local，其他 → chroma） |
| `local` | 本地文件存储，兼容性最好 |
| `chroma` | Chroma 向量数据库，高效向量检索 |
| `sqlite` | SQLite + 向量扩展 |

---

## 七、关键洞察

### 7.1 架构层面

> **事件驱动单体** 胜过微服务复杂度

- FastAPI 单进程，简单可靠
- 插件化子系统（渠道、MCP、Cron）
- 热重载无需重启

### 7.2 记忆层面

> **混合检索 + 自动压缩** 是记忆系统的核心

- 向量 70% + BM25 30% 互补优势
- Token-based 压缩保持上下文精简
- 文件即真实数据源，可编辑可移植

### 7.3 生态层面

> **多源 Skills Hub** 比单一市场更有价值

- ClawHub + GitHub + SkillsMP + Custom HTTP
- 三层技能加载（Builtin/Customized/Active）
- 热重载 + 按需同步

---

## 八、对仿生人项目的启示

### 8.1 验证的设计方向

- ✅ **三层记忆架构**：Layer 1/2/3 分层设计
- ✅ **混合检索策略**：向量 + BM25 融合
- ✅ **自动压缩机制**：Token-based 触发
- ✅ **文件持久化**：文件即真实数据源
- ✅ **崩溃安全设计**：finally 块 + 异步索引

### 8.2 可复用的技术方案

**1. 记忆检索**
```python
# 情感共鸣度（向量）+ 关键词触发（BM25）
final_score = emotion_vector_score * 0.7 + keyword_match_score * 0.3
```

**2. 记忆压缩**
```python
# 保留高情感值事件 + 最近交互
preserve_high_emotion_events(threshold=0.7)
preserve_recent_interactions(n=10)
compress_old_messages_with_llm()
```

**3. 记忆持久化**
```python
# 不同层级不同时机
if emotion_intensity > 0.8:
    write_to_layer3_immediately()
elif conversation_end:
    write_to_layer2()
```

**4. Embedding 配置**
```python
# 支持本地 + 云端
if LOCAL_EMBEDDING_ENABLED:
    use_ollama_embeddings()
else:
    use_cloud_api()
```

---

## 九、下一步行动

### 9.1 短期（1-2 周）

- [ ] 部署 CoPaw 本地环境
- [ ] 测试 ReMe 记忆引擎
- [ ] 体验混合检索效果
- [ ] 分析压缩机制实现

### 9.2 中期（3-4 周）

- [ ] 对比 ReMe vs Mem0 记忆方案
- [ ] 实现情感记忆的混合检索
- [ ] 开发情感驱动的压缩策略
- [ ] 设计三层记忆的持久化方案

### 9.3 长期（2-3 个月）

- [ ] 集成 Emotion2Vec + ReMe
- [ ] 实现情感知识库的向量索引
- [ ] 优化情感记忆的召回策略
- [ ] 建立完整的记忆生命周期管理

---

**分析完成时间**：2026-04-06 12:35  
**下一步**：对比 ReMe vs Mem0 vs OpenSpace，选择最佳记忆方案
