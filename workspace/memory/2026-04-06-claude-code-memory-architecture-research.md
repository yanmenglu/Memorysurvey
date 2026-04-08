# Claude Code 记忆架构深度调研

**调研时间**：2026-04-06  
**项目地址**：https://github.com/anthropics/claude-code  
**核心价值**：AI 编程助手的记忆系统标杆实现

---

## 一、记忆架构概览

### 1.1 七层记忆架构（源码泄露分析）

> 2025年9月，Claude Code v2.1.88 意外发布了一个 59.8 MB 的 source map 文件，包含了完整的 512,000 行 TypeScript 源码。从中分析出了七层记忆架构。

```
┌─────────────────────────────────────────────────────────────────┐
│ Layer 7: KAIROS (Unreleased) — Always-on Daemon Mode           │
│ ├─ 后台守护进程，持续监控项目                                     │
│ ├─ 15秒以上阻塞操作自动延迟                                      │
│ └─ 专属工具：推送文件、发送通知、监控 PR                          │
├─────────────────────────────────────────────────────────────────┤
│ Layer 6: Auto Dream — Memory Consolidation                      │
│ ├─ 后台记忆整合与清理                                            │
│ ├─ 触发条件：>24h 未清理 && ≥5 次新会话                          │
│ └─ 功能：时间精确化、冲突解决、过期删除                           │
├─────────────────────────────────────────────────────────────────┤
│ Layer 5: Auto Memory Extraction — Persistent Long-term Memory   │
│ ├─ 每轮对话结束后后台提取持久记忆                                 │
│ ├─ 存储位置：~/.claude/projects/<slug>/memory/                   │
│ └─ 四种类型：user / feedback / project / reference               │
├─────────────────────────────────────────────────────────────────┤
│ Layer 4: Session Memory — In-Session Working Memory             │
│ ├─ 当前会话的工作记忆                                            │
│ ├─ 存储位置：QueryEngine 消息历史                                │
│ └─ 自动压缩：Token 阈值触发                                      │
├─────────────────────────────────────────────────────────────────┤
│ Layer 3: Context Compaction — Auto/Micro/Session/Reactive       │
│ ├─ 四种压缩策略：Micro-Compact / Auto-Compact / Session / Reactive│
│ ├─ 触发阈值：80% / 85% / 90% / 98%                              │
│ └─ 压缩效果：保留关键信息，释放上下文空间                          │
├─────────────────────────────────────────────────────────────────┤
│ Layer 2: CLAUDE.md — Project-level Static Memory                │
│ ├─ 手动维护的项目规则文件                                        │
│ ├─ 发现机制：从当前目录向上扫描                                   │
│ └─ 多级叠加：全局 ~/.claude/CLAUDE.md + 项目级 + 本地级           │
├─────────────────────────────────────────────────────────────────┤
│ Layer 1: System Prompt — Fixed Foundation (5-15K tokens)        │
│ ├─ 基础 CLI 指令                                                 │
│ ├─ 工具定义（非延迟加载）                                        │
│ ├─ MCP 服务器指令                                                │
│ └─ 模式特定指导                                                  │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 四层官方记忆系统（已发布）

| 层级 | 名称 | 触发时机 | 存储位置 | 持久性 |
|------|------|---------|---------|--------|
| **Layer 1** | CLAUDE.md | 会话开始 | 项目根目录 | 跨会话 |
| **Layer 2** | Auto Memory Extraction | 每轮对话后 | `~/.claude/projects/<slug>/memory/` | 跨会话 |
| **Layer 3** | Auto Dream | >24h && ≥5 次会话 | 后台 forked agent | 跨会话 |
| **Layer 4** | KAIROS（未发布） | 后台守护进程 | 持续运行 | 跨会话 |

---

## 二、记忆抽取机制

### 2.1 抽取触发：Stop Hooks

**触发时机**：每次 query loop 结束（模型产出最终回答，无 tool call）

**执行流程**：

```
stopHooks 触发
 ↓
{是主 agent?}
 ├─ 否 → [跳过]（subagent 不执行记忆抽取）
 └─ 是
     ↓
     {feature gate 开启?}
      ├─ 否 → [跳过]
      └─ 是
          ↓
          {autoMemory 已启用?}
           ├─ 否 → [跳过]
           └─ 是
               ↓
               {非远程模式?}
                ├─ 否 → [跳过]
                └─ 是
                    ↓
                    [检查是否已有显式写入]
                     ├─ 是 → [跳过]（避免覆盖用户主动意图）
                     └─ 否
                         ↓
                         [执行记忆抽取]
                          ↓
                          executeExtractMemories(context, appendSystemMessage)
```

**关键检查**：
```typescript
// 如果主代理在对话中已经直接写了记忆文件，跳过自动提取
if (hasMemoryWritesSince(lastMemoryMessageUuid)) {
  // 推进游标但不执行提取——避免覆盖用户显式保存的记忆
  lastMemoryMessageUuid = currentMessageUuid;
  return;
}
```

### 2.2 抽取执行：executeExtractMemories

**核心组件**：

```typescript
async function executeExtractMemories(
  context: QueryEngineContext,
  appendSystemMessage: (msg: string) => void
): Promise<void> {
  // 1. 获取对话历史
  const messages = context.messages;
  
  // 2. 调用后台 forked agent
  const extractedMemories = await forkedAgent.extractMemories(messages);
  
  // 3. 写入记忆文件
  for (const memory of extractedMemories) {
    await writeMemoryFile(memory);
  }
  
  // 4. 更新 MEMORY.md 索引
  await updateMemoryIndex();
}
```

**记忆类型**（`src/memdir/memoryTypes.ts`）：

```typescript
type MemoryType =
  | 'user'       // 用户信息：角色、偏好、知识背景
  | 'feedback'   // 用户反馈：做什么、不做什么
  | 'project'    // 项目信息：目标、约束、决策
  | 'reference'  // 外部资源引用
```

**记忆文件格式**：

```markdown
---
name: User Role
description: Senior engineer, prefers terse responses
type: user
---

User is a senior backend engineer with 10 years Go experience.
New to the React frontend in this repo.
```

### 2.3 抽取触发条件

| 触发条件 | 执行动作 | 示例 |
|---------|---------|------|
| **用户明确指令** | 直接写文件 | "记住：我们的 API 使用 JWT 认证" |
| **用户纠正行为** | 自动提取 | "不要这样做" |
| **用户确认非显而易见的选择** | 自动提取 | "好的，就这样" |
| **Stop Hook 触发** | 后台提取 | 每轮对话后自动执行 |

**关键特性**：
- ✅ **用户主导优先**：如果用户显式写入记忆，跳过自动提取
- ✅ **后台非阻塞**：forked agent 异步执行，不阻塞主会话
- ✅ **质量门控**：LLM 拒绝低质量抽取

---

## 三、记忆迭代机制

### 3.1 Auto Dream：记忆整合与清理

**触发条件**：
```typescript
// 两个条件同时满足
if (timeSinceLastCleanup > 24 * 60 * 60 * 1000 && // >24h
    sessionsSinceLastCleanup >= 5) {              // ≥5 次会话
  triggerAutoDream();
}

// 或用户手动触发
// 用户输入："dream"
```

**执行流程**：

```
Auto Dream 触发
 ↓
[扫描记忆目录]
 ├─ 读取 MEMORY.md 索引
 └─ 加载所有记忆文件
 ↓
[信号收集]
 ├─ 搜索高价值信息
 │   ├─ 用户纠正
 │   ├─ 显式保存
 │   ├─ 反复出现的主题
 │   └─ 重要决策
 └─ 模式匹配（非逐字读取）
 ↓
[整合]
 ├─ 时间精确化
 │   └─ "昨天" → "2026-04-05"
 ├─ 冲突解决
 │   ├─ PostgreSQL vs MySQL → 保留最新
 │   └─ 删除过期引用
 ├─ 删除陈旧条目
 │   ├─ 引用已删除文件的条目
 │   └─ 已完成任务的相关条目
 └─ 保持 MEMORY.md < 200 行
 ↓
[写入更新]
 └─ 原子性更新记忆文件
```

**Dream Agent 系统提示**：

```
You are performing a dream — a reflective pass over your memory files.
Consolidate, clean, and organize memories while the user is idle.
```

### 3.2 记忆演化规则

**增量更新**：
```typescript
// 检查记忆是否存在
if (memoryExists(key)) {
  const oldMemory = readMemory(key);
  
  // 判断是否冲突
  if (isConflicting(oldMemory, newMemory)) {
    // 冲突解决：保留最新信息
    const resolved = resolveConflict(oldMemory, newMemory);
    writeMemory(key, resolved);
    logEvolution(oldMemory, resolved);
  } else {
    // 追加新信息
    appendMemory(key, newMemory);
  }
} else {
  // 创建新记忆
  writeMemory(key, newMemory);
}
```

**演化示例**：

```
Day 1: "使用 Flask 框架"
 ↓
Day 7: "使用 FastAPI 框架"  ← 决策变更
       "数据库：PostgreSQL"  ← 技术升级
 ↓
Day 30: "FastAPI + SQLAlchemy"
        "PostgreSQL + Redis"  ← 架构演进
        "Docker + Kubernetes"  ← 部署优化
```

### 3.3 冲突解决策略

| 冲突类型 | 解决策略 | 说明 |
|---------|---------|------|
| **时间冲突** | 优先最新 | "昨天" vs "前天" → 保留最新 |
| **技术栈冲突** | 优先最新 | Flask vs FastAPI → FastAPI |
| **配置冲突** | 优先最新 | Redis 6379 vs 6380 → 6380 |
| **偏好冲突** | 用户确认 | 需要用户确认新的偏好 |

**冲突检测逻辑**：

```typescript
function isConflicting(old: Memory, new: Memory): boolean {
  // 检查相同主题的不同值
  if (old.topic === new.topic && old.value !== new.value) {
    return true;
  }
  
  // 检查时间相关性（旧记忆超过 30 天）
  if (Date.now() - old.timestamp > 30 * 24 * 60 * 60 * 1000) {
    return true;
  }
  
  return false;
}
```

---

## 四、记忆检索机制

### 4.1 原生检索：Grep-only

**实现方式**：
```typescript
// Claude Code 原生记忆检索使用 grep（精确关键词匹配）
async function findRelevantMemories(
  query: string,
  memories: Memory[]
): Promise<Memory[]> {
  return memories.filter(memory =>
    memory.content.includes(query) ||  // 精确匹配
    memory.keywords.some(kw => query.includes(kw))
  );
}
```

**局限性**：
- ❌ **无语义理解**：无法理解同义词、改写
- ❌ **200 行索引上限**：MEMORY.md 仅前 200 行被加载
- ❌ **无混合检索**：仅有 grep，无向量搜索

**示例**：
```
查询："deploy-time port conflicts"
记忆："docker-compose port mapping"
结果：❌ 无法召回（措辞不同）
```

### 4.2 社区增强：Hybrid Search（混合检索）

**向量 70% + BM25 30%**（memsearch 实现）

**检索流程**：

```
用户查询："How did we fix that Redis timeout last week?"
 ↓
[L1: 语义搜索 — 短预览]
 ├─ 向量检索（Milvus） → Top 10 结果
 │   └─ 捕捉语义相似但措辞不同的内容
 ├─ BM25 检索 → Top 10 结果
 │   └─ 精确关键词匹配
 └─ RRF（Reciprocal Rank Fusion）融合
     └─ 加权合并两路结果
 ↓
[L2: 完整上下文 — 展开特定结果]
 └─ memsearch expand a3f8c1
     └─ 加载完整记忆内容
 ↓
[L3: 原始对话转录]
 └─ 拉取原始交互记录
     └─ 保留所有工具调用
```

**L1 检索结果示例**：

```
┌─ L1 search results ────────────────────────────┐
│                                                 │
│  #a3f8c1 [score: 0.85] memory/2026-03-28.md    │
│  > Redis port conflict during deploy, default   │
│    6379 occupied, switched to 6380...           │
│                                                 │
│  #b7e2d4 [score: 0.72] memory/2026-03-25.md    │
│  > Auth module rewrite complete, JWT replaced   │
│    with session tokens...                       │
│                                                 │
└─────────────────────────────────────────────────┘
```

**L2 展开结果示例**：

```
┌─ L2 expanded result ───────────────────────────┐
│                                                 │
│  ## 2026-03-28 Deploy troubleshooting           │
│                                                 │
│  Redis port conflict resolution:                │
│  1. docker-compose up → Redis container failed  │
│  2. Host port 6379 occupied                     │
│  3. Changed docker-compose.yml: "6380:6379"     │
│  4. Updated .env: REDIS_PORT=6380               │
│  5. Updated config/database.py connection       │
│                                                 │
│  [source: memory/2026-03-28.md lines: 42-55]  │
└─────────────────────────────────────────────────┘
```

**检索对比**：

| 检索方式 | 查询 | 能召回 | 为什么 |
|---------|------|--------|--------|
| **Grep** | "port conflicts" | "docker-compose port mapping" | ❌ 措辞不同 |
| **向量** | "port conflicts" | "docker-compose port mapping" | ✅ 语义相似 |
| **BM25** | "handleTimeout" | "handleTimeout 函数" | ✅ 精确匹配 |
| **混合** | 以上所有 | 以上所有 | ✅ 互补优势 |

### 4.3 相关性搜索策略

**Token 预算管理**：

```typescript
// 渐进式检索：根据相关度和 token 预算决定加载深度
function progressiveRetrieval(
  query: string,
  tokenBudget: number
): Memory[] {
  // 1. 短预览（L1）
  const previews = searchMemories(query, maxResults: 20);
  
  // 2. 根据相关性分数排序
  const sorted = previews.sort((a, b) => b.score - a.score);
  
  // 3. 逐个展开，直到 token 预算用尽
  const loaded: Memory[] = [];
  let currentTokens = 0;
  
  for (const preview of sorted) {
    if (currentTokens + preview.estimatedTokens > tokenBudget) {
      break;  // 预算用尽
    }
    
    const fullMemory = expandMemory(preview.id);
    loaded.push(fullMemory);
    currentTokens += fullMemory.tokens;
  }
  
  return loaded;
}
```

---

## 五、记忆组装机制

### 5.1 CLAUDE.md 发现与注入

**发现机制**（`src/utils/claudemd.ts`）：

```typescript
async function getMemoryFiles(): Promise<string[]> {
  const files = [];
  let dir = process.cwd();

  // 从当前目录向上查找
  while (dir !== path.dirname(dir)) {
    const claudeMd = path.join(dir, 'CLAUDE.md');
    if (await fileExists(claudeMd)) {
      files.push(claudeMd);
    }
    dir = path.dirname(dir);
  }

  // 检查全局配置
  const globalClaudeMd = path.join(os.homedir(), '.claude', 'CLAUDE.md');
  if (await fileExists(globalClaudeMd)) {
    files.push(globalClaudeMd);
  }

  return files;
}
```

**多级叠加**：

```
~/.claude/CLAUDE.md          # 全局配置（所有项目共享）
/project/CLAUDE.md           # 项目级配置
/project/src/CLAUDE.md       # 子目录级配置（更具体）
/project/src/auth/CLAUDE.md  # 模块级配置（最具体）
```

**注入到系统提示**：

```typescript
function buildSystemPrompt(claudeMdContents: string[]): string {
  return `
${baseSystemPrompt}

# Project Context
${claudeMdContents.join('\n\n---\n\n')}
`;
}
```

### 5.2 Memory.md 索引加载

**索引结构**：

```
~/.claude/projects/<project-slug>/memory/
├── MEMORY.md          ◄── 索引文件（前 200 行加载到系统提示）
│   One-line pointers to memory files
├── user_role.md       ◄── 用户角色信息
├── feedback_testing.md ◄── 测试相关反馈
├── project_auth.md    ◄── 项目认证上下文
└── reference_docs.md  ◄── 外部文档引用
```

**MEMORY.md 示例**（每行 ≤150 字符）：

```markdown
- [User role](user_role.md) — Backend engineer, strong Go, new to React
- [Testing rule](feedback_testing.md) — No mocking the database in integration tests
- [Auth rewrite](project_auth_rewrite.md) — Compliance-driven, not tech debt
- [Bug tracker](reference_linear.md) — Pipeline bugs → Linear INGEST
```

**选择性加载**：

```typescript
async function loadRelevantMemories(
  query: string,
  memoryIndex: string[]
): Promise<Memory[]> {
  const loaded: Memory[] = [];
  
  for (const pointer of memoryIndex.slice(0, 200)) {  // 仅前 200 行
    // 1. 相关性检查
    const relevance = calculateRelevance(query, pointer);
    
    if (relevance > 0.8) {
      // 高相关性 → 完整加载
      const fullMemory = await loadMemoryFile(pointer.path);
      loaded.push(fullMemory);
    } else if (relevance > 0.5) {
      // 中相关性 → 加载摘要
      const summary = await loadMemorySummary(pointer.path);
      loaded.push(summary);
    }
    // 低相关性 → 不加载
  }
  
  return loaded;
}
```

### 5.3 上下文预算管理

**200K Token 预算分配**：

```
┌─────────────────────────────────────────────────────┐
│ CONTEXT WINDOW (200K tokens)                       │
│                                                     │
│ ┌────────────────────────────────────────────────┐ │
│ │ SYSTEM PROMPT (5-15K)                          │ │
│ │ • Tool definitions                              │ │
│ │ • Safety instructions                           │ │
│ │ • Behavioral guidelines                         │ │
│ ├────────────────────────────────────────────────┤ │
│ │ CLAUDE.md FILES (1-10K)                        │ │
│ │ • Global ~/.claude/CLAUDE.md                    │ │
│ │ • Project /CLAUDE.md                            │ │
│ │ • Local /.claude/CLAUDE.md                      │ │
│ ├────────────────────────────────────────────────┤ │
│ │ MEMORY.md INDEX (~5K)                          │ │
│ │ • 前 200 行记忆指针                              │ │
│ │ • 按需加载具体记忆文件                           │ │
│ ├────────────────────────────────────────────────┤ │
│ │ CONVERSATION MESSAGES (variable)               │ │
│ │ • User prompts                                  │ │
│ │ • Assistant responses                           │ │
│ │ • Tool call records                             │ │
│ ├────────────────────────────────────────────────┤ │
│ │ TOOL RESULTS (variable)                         │ │
│ │ • File contents from Read                       │ │
│ │ • Command outputs from Bash                     │ │
│ │ • Search results from Grep                      │ │
│ ├────────────────────────────────────────────────┤ │
│ │ RESERVED FOR OUTPUT (20-45K)                   │ │
│ │ • Claude's thinking                             │ │
│ │ • Generated code/text                           │ │
│ └────────────────────────────────────────────────┘ │
│                                                     │
│ USABLE = Total - System - Reserved ≈ 140-150K      │
└─────────────────────────────────────────────────────┘
```

**Token 计数方法**：

| 方法 | 准确率 | 速度 | 使用场景 |
|------|-------|------|---------|
| **API token count** | 精确 | 慢（API 调用） | 压缩前决策 |
| **characters / 4** | ~85% | 即时 | 新消息估算 |
| **characters / 2** | ~85% (JSON) | 即时 | JSON 密集内容 |
| **Fixed 2000** | N/A | 即时 | 图片/文档 |

### 5.4 上下文压缩策略

**四种压缩策略**（渐进式触发）：

```
Token usage ──────────────────────────────────────────▶

0%      80%        85%        90%        98%      100%
│        │          │          │          │         │
│ Normal │ Micro-   │ Auto-    │ Session  │ BLOCK   │
│ oper-  │ compact  │ compact  │ memory   │ (hard   │
│ ation  │ (clear   │ (full    │ compact  │ stop)   │
│        │ old      │ summary  │ (extract │         │
│        │ tool     │ of old   │ to       │         │
│        │ results) │ msgs)    │ memory)  │         │
```

**1. Micro-Compact（手术式）**

```typescript
// 清除旧工具结果：[Old tool result content cleared]
// 目标：FileRead, Bash, Grep, Glob, WebSearch, WebFetch, FileEdit, FileWrite
// 时间基准：清除超过阈值的结果
// 信息损失：最小 — 仅移除原始工具输出
```

**2. Auto-Compact（完整汇总）**

```typescript
// 触发阈值：~167K tokens (200K - 20K reserve - 13K buffer)
// 流程：
//   1. 执行 pre-compact hooks
//   2. 从旧消息中移除图片
//   3. 发送旧消息到模型进行汇总
//   4. 用压缩边界标记替换汇总部分
//   5. 重新注入关键上下文（技能、附件）
//   6. 执行 post-compact hooks
// 断路器：最多 3 次连续失败后放弃
```

**3. Session Memory Compact（实验性）**

```typescript
// 提取关键信息到持久化会话记忆
// 保留：至少 10K tokens，上限 40K tokens
// 维护：API 不变量（tool_use/tool_result 对）
```

**4. Reactive Compact（最后手段）**

```typescript
// 触发：API 的 `prompt_too_long` 错误
// 动作：截断最旧的消息组
// 重试：减少上下文后重试
```

---

## 六、核心 Takeaways

### 6.1 记忆架构的启示

#### 1. **七层分层设计**

> 从亚毫秒级 token 剪枝到数小时后台梦境，分层解决记忆问题

**直接应用**：
```
Layer 1: System Prompt (5-15K tokens) → 固定基础
Layer 2: CLAUDE.md (1-10K) → 项目静态记忆
Layer 3: Context Compaction → 动态压缩
Layer 4: Session Memory → 会话工作记忆
Layer 5: Auto Memory Extraction → 持久长期记忆
Layer 6: Auto Dream → 记忆整合清理
Layer 7: KAIROS → 持续守护进程
```

#### 2. **用户主导 + 自动提取的双轨机制**

> 用户显式写入优先，避免自动化逻辑覆盖用户意图

**直接应用**：
```python
# 情感记忆抽取
if user_explicitly_saves:
    # 跳过自动提取
    pass
else:
    # 后台 forked agent 提取
    extract_emotional_memories(messages)
```

#### 3. **Stop Hooks 触发时机**

> 每轮对话结束后触发，非阻塞执行

**直接应用**：
```python
# 情感记忆 Stop Hook
@stop_hook
def extract_emotional_memories_on_stop(context):
    if is_main_agent() and feature_enabled():
        forked_agent.extract(context.messages)
```

#### 4. **MEMORY.md 索引 + 按需加载**

> 前 200 行索引加载到系统提示，具体文件按需加载

**直接应用**：
```markdown
# EMOTIONAL_MEMORY.md (索引)
- [用户情感偏好](user_emotions.md) — 开朗型，sensitivity=3
- [情感触发器](emotional_triggers.md) — 工作压力、人际关系
- [情感历史](emotion_history.md) — 最近 30 天情感曲线
```

### 6.2 记忆抽取的启示

#### 1. **四种记忆类型**

> user / feedback / project / reference

**直接应用**：
```typescript
type EmotionalMemoryType =
  | 'user_emotion'     // 用户情感偏好
  | 'feedback_emotion' // 情感交互反馈
  | 'project_emotion'  // 情感项目上下文
  | 'reference_emotion' // 情感资源引用
```

#### 2. **质量门控**

> LLM 拒绝低质量抽取，保证记忆质量

**直接应用**：
```python
# 情感记忆质量检查
def quality_gate(emotional_memory):
    if emotional_memory.intensity < 0.5:
        reject("情感强度过低")
    if not emotional_memory.has_clear_trigger:
        reject("缺少明确触发器")
    if emotional_memory.is_duplicate:
        reject("重复记忆")
```

#### 3. **后台非阻塞**

> Forked agent 异步执行，不阻塞主会话

**直接应用**：
```python
# 情感记忆后台抽取
async def extract_emotional_memories_background(messages):
    # 创建 forked agent
    forked_agent = create_forked_agent()
    
    # 异步执行
    task = asyncio.create_task(
        forked_agent.extract(messages)
    )
    
    # 立即返回，不等待结果
    return task
```

### 6.3 记忆迭代的启示

#### 1. **Auto Dream 定期清理**

> >24h && ≥5 次会话后触发，整合陈旧记忆

**直接应用**：
```python
# 情感记忆 Dream
def emotional_dream():
    # 时间精确化
    "昨天" → "2026-04-05"
    
    # 冲突解决
    if old_emotion != new_emotion:
        keep_latest_emotion()
    
    # 删除陈旧情感
    if emotion.age > 90:
        delete_emotion()
```

#### 2. **冲突解决：优先最新**

> 时间、技术栈、配置冲突均优先最新信息

**直接应用**：
```python
# 情感冲突解决
def resolve_emotion_conflict(old, new):
    if old.topic == new.topic:
        # 保留最新情感
        return new if new.timestamp > old.timestamp else old
    
    # 保留高情感值
    return new if new.intensity > old.intensity else old
```

#### 3. **版本控制友好**

> Markdown 文件支持 Git 管理

**直接应用**：
```bash
# 情感记忆 Git 管理
git add emotional_memory/
git commit -m "Update emotional preferences"
git log emotional_memory/EMOTIONAL_MEMORY.md
```

### 6.4 记忆检索的启示

#### 1. **Grep-only 的局限性**

> 无语义理解、200 行上限、无混合检索

**改进方向**：
- ✅ 采用混合检索（向量 + BM25）
- ✅ 提升索引上限或采用分页
- ✅ 引入语义理解

#### 2. **混合检索的优势**

> 向量捕捉语义，BM25 捕捉精确，融合互补

**直接应用**：
```python
# 情感记忆混合检索
def hybrid_emotional_search(query):
    # 向量检索（情感共鸣）
    vector_results = vector_search(query, weight=0.7)
    
    # BM25 检索（关键词触发）
    bm25_results = bm25_search(query, weight=0.3)
    
    # RRF 融合
    return rrf_fusion(vector_results, bm25_results)
```

#### 3. **三阶段检索策略**

> L1 (短预览) → L2 (完整上下文) → L3 (原始转录)

**直接应用**：
```python
# 情感记忆三阶段检索
def emotional_search(query):
    # L1: 短预览（Top 10）
    previews = search_emotional_memories(query, limit=10)
    
    # L2: 展开特定结果
    if need_full_context:
        full = expand_emotional_memory(previews[0].id)
    
    # L3: 原始对话（罕见情况）
    if need_raw_transcript:
        raw = load_raw_conversation(full.session_id)
    
    return results
```

### 6.5 记忆组装的启示

#### 1. **多级 CLAUDE.md 叠加**

> 全局 + 项目级 + 本地级

**直接应用**：
```
~/.emotional/EMOTIONAL_CLAUDE.md     # 全局情感规则
/project/EMOTIONAL_CLAUDE.md          # 项目情感规则
/project/src/EMOTIONAL_CLAUDE.md      # 模块情感规则
```

#### 2. **选择性加载**

> 相关性 > 0.8 完整加载，> 0.5 摘要，否则不加载

**直接应用**：
```python
# 情感记忆选择性加载
def load_emotional_memory(query, pointer):
    relevance = calculate_relevance(query, pointer)
    
    if relevance > 0.8:
        return load_full_emotional_memory(pointer)
    elif relevance > 0.5:
        return load_emotional_memory_summary(pointer)
    else:
        return None
```

#### 3. **Token 预算管理**

> System (5-15K) + CLAUDE.md (1-10K) + Memory (~5K) + Reserved (20-45K)

**直接应用**：
```python
# 情感上下文预算
EMOTIONAL_BUDGET = {
    "system_prompt": 10000,      # 10K
    "emotional_claude_md": 5000, # 5K
    "emotional_memory_index": 3000, # 3K
    "conversation": 120000,      # 120K
    "reserved_output": 30000,    # 30K
}
```

#### 4. **四种压缩策略**

> Micro → Auto → Session → Reactive

**直接应用**：
```python
# 情感记忆压缩
if token_usage > 0.8:
    micro_compact_emotional_results()
elif token_usage > 0.85:
    auto_compact_emotional_messages()
elif token_usage > 0.9:
    extract_emotional_memories_to_disk()
elif token_usage > 0.98:
    reactive_compact_emotional_context()
```

---

## 七、对情感记忆系统的应用

### 7.1 七层架构映射

**Claude Code → 情感记忆系统**

```
Claude Code Layer              情感记忆系统 Layer
──────────────────────────────────────────────────────
Layer 1: System Prompt      →  情感系统提示（5-15K）
                               - 情感交互规则
                               - 情感响应策略

Layer 2: CLAUDE.md          →  EMOTIONAL_CLAUDE.md
                               - 情感边界定义
                               - 情感偏好设置

Layer 3: Context Compaction →  情感上下文压缩
                               - Micro: 清除旧情感结果
                               - Auto: 汇总旧情感消息
                               - Session: 提取情感到磁盘
                               - Reactive: 截断旧情感上下文

Layer 4: Session Memory     →  情感会话记忆
                               - 当前情感工作记忆
                               - 最近 N 轮情感交互

Layer 5: Auto Extraction    →  情感记忆自动抽取
                               - Stop Hook 触发
                               - 后台 forked agent
                               - 四种情感类型

Layer 6: Auto Dream         →  情感记忆整合
                               - 情感冲突解决
                               - 情感时间精确化
                               - 过期情感清理

Layer 7: KAIROS             →  情感守护进程
                               - 持续监控情感状态
                               - 主动情感干预
```

### 7.2 情感记忆抽取实现

```python
class EmotionalMemoryExtraction:
    """情感记忆抽取（基于 Claude Code 架构）"""
    
    @stop_hook
    async def on_conversation_end(self, context):
        """Stop Hook：对话结束时触发"""
        # 检查条件
        if not self.should_extract(context):
            return
        
        # 后台 forked agent 抽取
        forked_agent = self.create_forked_agent()
        emotional_memories = await forked_agent.extract(
            context.messages,
            memory_types=[
                'user_emotion',      # 用户情感偏好
                'feedback_emotion',  # 情感交互反馈
                'project_emotion',   # 情感项目上下文
                'reference_emotion', # 情感资源引用
            ]
        )
        
        # 质量门控
        validated = self.quality_gate(emotional_memories)
        
        # 写入记忆文件
        for memory in validated:
            await self.write_emotional_memory(memory)
        
        # 更新索引
        await self.update_emotional_memory_index()
    
    def should_extract(self, context):
        """检查是否应该执行抽取"""
        # 1. 仅主代理运行
        if context.is_subagent:
            return False
        
        # 2. Feature flag 启用
        if not self.feature_enabled('emotional_memory'):
            return False
        
        # 3. 非远程模式
        if context.is_remote:
            return False
        
        # 4. 检查是否已有显式写入
        if self.has_explicit_emotional_write(context):
            return False
        
        return True
    
    def quality_gate(self, memories):
        """质量门控：过滤低质量记忆"""
        validated = []
        
        for memory in memories:
            # 情感强度检查
            if memory.intensity < 0.5:
                continue
            
            # 触发器检查
            if not memory.has_clear_trigger:
                continue
            
            # 去重检查
            if self.is_duplicate(memory):
                continue
            
            validated.append(memory)
        
        return validated
```

### 7.3 情感记忆检索实现

```python
class EmotionalMemoryRetrieval:
    """情感记忆检索（混合检索）"""
    
    async def search(self, query: str, token_budget: int = 3000):
        """混合检索 + 渐进式加载"""
        
        # L1: 语义搜索 — 短预览
        vector_results = await self.vector_search(query, limit=10)
        bm25_results = await self.bm25_search(query, limit=10)
        
        # RRF 融合
        merged = self.rrf_fusion(
            vector_results,
            bm25_results,
            vector_weight=0.7,
            bm25_weight=0.3
        )
        
        # L2: 完整上下文（按需展开）
        loaded = []
        current_tokens = 0
        
        for result in merged:
            if current_tokens >= token_budget:
                break
            
            # 展开完整记忆
            full_memory = await self.expand_emotional_memory(result.id)
            
            # Token 检查
            estimated_tokens = self.estimate_tokens(full_memory)
            if current_tokens + estimated_tokens <= token_budget:
                loaded.append(full_memory)
                current_tokens += estimated_tokens
        
        return loaded
    
    def rrf_fusion(self, vector_results, bm25_results, k=60):
        """Reciprocal Rank Fusion"""
        scores = {}
        
        # 向量检索结果
        for rank, result in enumerate(vector_results, 1):
            id = result.id
            scores[id] = scores.get(id, 0) + vector_weight / (rank + k)
        
        # BM25 检索结果
        for rank, result in enumerate(bm25_results, 1):
            id = result.id
            scores[id] = scores.get(id, 0) + bm25_weight / (rank + k)
        
        # 排序
        sorted_results = sorted(scores.items(), key=lambda x: x[1], reverse=True)
        
        return sorted_results
```

### 7.4 情感记忆迭代实现

```python
class EmotionalMemoryIteration:
    """情感记忆迭代（Auto Dream）"""
    
    async def dream(self):
        """情感记忆整合与清理"""
        
        # 触发条件检查
        if not self.should_dream():
            return
        
        # 扫描记忆目录
        emotional_memories = await self.scan_emotional_memory_dir()
        
        # 信号收集
        signals = self.collect_emotional_signals(emotional_memories)
        
        # 整合
        integrated = self.integrate_emotional_memories(signals)
        
        # 写入更新
        await self.write_updated_memories(integrated)
    
    def should_dream(self):
        """检查是否应该触发 Dream"""
        time_since_last = time.time() - self.last_dream_time
        sessions_since_last = self.session_count - self.last_dream_session
        
        return time_since_last > 24 * 60 * 60 and sessions_since_last >= 5
    
    def integrate_emotional_memories(self, signals):
        """整合情感记忆"""
        integrated = []
        
        for signal in signals:
            # 时间精确化
            if signal.has_relative_time:
                signal = self.resolve_relative_time(signal)
            
            # 冲突解决
            conflicting = self.find_conflicting(signal)
            if conflicting:
                signal = self.resolve_conflict(conflicting, signal)
            
            # 删除陈旧情感
            if signal.age > 90:  # 90 天
                continue
            
            integrated.append(signal)
        
        # 保持索引 < 200 行
        if len(integrated) > 200:
            integrated = self.keep_most_relevant(integrated, limit=200)
        
        return integrated
    
    def resolve_conflict(self, old, new):
        """冲突解决：优先最新"""
        if new.timestamp > old.timestamp:
            return new
        elif new.intensity > old.intensity:
            return new
        else:
            return old
```

---

## 八、总结

### 8.1 核心优势

1. **七层分层架构**：从亚毫秒到数小时的完整记忆解决方案
2. **双轨抽取机制**：用户主导 + 自动提取，避免覆盖
3. **Stop Hooks 触发**：非阻塞后台执行，保证性能
4. **四种记忆类型**：user / feedback / project / reference
5. **Auto Dream 整合**：定期清理，保持记忆新鲜
6. **多级叠加注入**：全局 + 项目级 + 本地级

### 8.2 核心局限

1. **Grep-only 检索**：无语义理解，无混合检索
2. **200 行索引上限**：长期项目记忆会丢失
3. **无跨工具共享**：记忆锁定在 Claude Code 内
4. **仅保存摘要**：丢失调试步骤和推理过程

### 8.3 对情感记忆的价值

**验证的设计方向**：
- ✅ 七层分层架构
- ✅ Stop Hooks 触发机制
- ✅ 双轨抽取（用户主导 + 自动）
- ✅ 四种记忆类型
- ✅ Auto Dream 整合
- ✅ 多级叠加注入

**可复用的技术方案**：
- ✅ CLAUDE.md 发现和注入机制
- ✅ Stop Hooks 后台 forked agent
- ✅ MEMORY.md 索引 + 按需加载
- ✅ 四种压缩策略（Micro/Auto/Session/Reactive）
- ✅ 冲突解决：优先最新
- ✅ Token 预算管理

**需要改进的方向**：
- ⚠️ 引入混合检索（向量 + BM25）
- ⚠️ 提升索引上限（>200 行）
- ⚠️ 实现跨工具共享
- ⚠️ 保留推理过程，不仅是摘要

### 8.4 下一步行动

**高优先级**：
1. 实现 `EmotionalMemoryExtraction` 类（Stop Hooks）
2. 实现 `EmotionalMemoryRetrieval` 类（混合检索）
3. 实现 `EmotionalMemoryIteration` 类（Auto Dream）
4. 设计七层情感记忆架构

**中期目标**：
1. 集成 Emotion2Vec 情感识别
2. 实现情感记忆的压缩策略
3. 建立情感记忆的清理机制
4. 测试端到端性能（< 300ms）

---

**调研完成时间**：2026-04-06 14:30  
**下一步**：整合 Claude Code + ReMe + OpenHarness，实现完整的高情商记忆系统
