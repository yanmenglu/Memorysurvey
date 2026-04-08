# OpenClaw Runtime 完整调研与流程解析

**调研时间**: 2026-04-08 09:42 (GMT+8)  
**版本**: OpenClaw 2026.3.8  
**文档来源**: /home/gem/.npm-global/lib/node_modules/openclaw/docs/

---

## 📋 目录

1. [核心架构概览](#核心架构概览)
2. [Agent Runtime 详解](#agent-runtime-详解)
3. [Agent Loop 生命周期](#agent-loop-生命周期)
4. [Multi-Agent 路由机制](#multi-agent-路由机制)
5. [Sub-Agent 机制](#sub-agent-机制)
6. [ACP Agents](#acp-agents)
7. [Workspace 管理](#workspace-管理)
8. [事件流与生命周期](#事件流与生命周期)
9. [钩子系统](#钩子系统)
10. [配置参考](#配置参考)

---

## 🎯 核心架构概览

### 架构层次

```
┌─────────────────────────────────────────────────────────────┐
│                      Gateway (RPC/CLI)                       │
│                  - agent / agent.wait                        │
│                  - openclaw agent command                    │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                  Agent Runtime (pi-mono)                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │  runEmbeddedPiAgent                                    │  │
│  │  - Session Queue (per-session + global)                │  │
│  │  - Model Resolution + Auth Profile                     │  │
│  │  - pi-agent-core event subscription                    │  │
│  │  - Timeout enforcement → abort on exceed               │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│            subscribeEmbeddedPiSession (事件桥接)            │
│  - tool events         → stream: "tool"                     │
│  - assistant deltas    → stream: "assistant"                │
│  - lifecycle events    → stream: "lifecycle"                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                    Chat Channel Layer                        │
│  - Assistant deltas → chat delta messages                    │
│  - Lifecycle end   → chat final message                      │
│  - Block streaming (optional)                                │
└─────────────────────────────────────────────────────────────┘
```

### 核心组件

**1. Gateway RPC**
- Entry points: `agent` / `agent.wait`
- CLI: `openclaw agent` command

**2. AgentCommand**
- Resolves model + thinking/verbose defaults
- Loads skills snapshot
- Calls `runEmbeddedPiAgent`
- Emits lifecycle end/error

**3. runEmbeddedPiAgent**
- Serializes runs via per-session + global queues
- Resolves model + auth profile
- Builds pi session
- Subscribes to pi events
- Enforces timeout

**4. subscribeEmbeddedPiSession**
- Bridges pi-agent-core events to OpenClaw streams
- Tool/assistant/lifecycle event routing

---

## 🤖 Agent Runtime 详解

### 核心概念

**Agent = 完整的独立智能体**

```python
class Agent:
    def __init__(self, agent_id):
        self.id = agent_id
        self.workspace = "~/.openclaw/workspace-<agentId>"
        self.agent_dir = "~/.openclaw/agents/<agentId>/agent"
        self.sessions = "~/.openclaw/agents/<agentId>/sessions"
        self.auth_profiles = "auth-profiles.json"
```

### 单 Agent vs 多 Agent

**单 Agent 模式（默认）**:
```json5
{
  agents: {
    defaults: {
      workspace: "~/.openclaw/workspace",
      agentDir: "~/.openclaw/agents/main/agent"
    }
  }
}
```

**多 Agent 模式**:
```json5
{
  agents: {
    list: [
      {
        id: "coding",
        workspace: "~/.openclaw/workspace-coding",
        agentDir: "~/.openclaw/agents/coding/agent"
      },
      {
        id: "social",
        workspace: "~/.openclaw/workspace-social",
        agentDir: "~/.openclaw/agents/social/agent"
      }
    ]
  }
}
```

### Workspace 布局

```
~/.openclaw/workspace-<agentId>/
├── AGENTS.md          # 操作指令 + 记忆
├── SOUL.md            # 人格、边界、语调
├── USER.md            # 用户信息
├── IDENTITY.md        # Agent 名称/氛围/emoji
├── TOOLS.md           # 工具备注
├── HEARTBEAT.md       # 心跳检查清单
├── BOOTSTRAP.md       # 首次运行仪式（完成后删除）
├── MEMORY.md          # 长期记忆（仅主会话加载）
├── memory/
│   ├── 2026-04-08.md  # 每日记忆
│   └── ...
└── skills/            # 工作空间特定技能
```

### Bootstrap 文件注入

**注入时机**: 新会话的第一次 turn

```python
def inject_bootstrap_files(workspace):
    files = [
        "AGENTS.md",
        "SOUL.md", 
        "USER.md",
        "IDENTITY.md",
        "TOOLS.md",
        "BOOTSTRAP.md"
    ]
    
    for file in files:
        path = workspace / file
        if path.exists():
            content = read_file(path)
            if file == "BOOTSTRAP.md":
                # 仅首次运行，完成后删除
                inject_to_context(content)
                delete_file(path)
            else:
                # 大文件截断
                if len(content) > max_chars:
                    content = content[:max_chars] + "...[truncated]"
                inject_to_context(content)
        else:
            inject_marker(f"[MISSING] Expected at: {path}")
```

---

## 🔄 Agent Loop 生命周期

### 完整流程

```
┌─────────────────────────────────────────────────────────────┐
│ 1. Entry Point (Gateway RPC / CLI)                          │
│    - Validate params                                         │
│    - Resolve session (sessionKey/sessionId)                  │
│    - Persist session metadata                                │
│    - Return { runId, acceptedAt }                            │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 2. AgentCommand                                             │
│    - Resolve model + thinking/verbose defaults               │
│    - Load skills snapshot                                    │
│    - Call runEmbeddedPiAgent                                 │
│    - Emit lifecycle end/error                                │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 3. runEmbeddedPiAgent                                       │
│    - Serialize runs (per-session + global queue)             │
│    - Resolve model + auth profile                            │
│    - Build pi session                                        │
│    - Subscribe to pi events                                  │
│    - Enforce timeout → abort if exceeded                     │
│    - Return payloads + usage metadata                        │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 4. subscribeEmbeddedPiSession (事件桥接)                    │
│    - tool events         → stream: "tool"                    │
│    - assistant deltas    → stream: "assistant"               │
│    - lifecycle events    → stream: "lifecycle"               │
│      (phase: "start" | "end" | "error")                      │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
┌─────────────────────────────────────────────────────────────┐
│ 5. agent.wait                                               │
│    - Wait for lifecycle end/error                            │
│    - Return { status, startedAt, endedAt, error? }           │
└─────────────────────────────────────────────────────────────┘
```

### Session + Workspace Preparation

```python
def prepare_session(workspace, session_key):
    # 1. 创建 workspace
    if not workspace.exists():
        create_workspace(workspace)
    
    # 2. 加载 skills
    skills = load_skills(
        bundled_skills + 
        managed_skills + 
        workspace_skills
    )
    
    # 3. 注入 bootstrap 文件
    inject_bootstrap_files(workspace)
    
    # 4. 获取 session write lock
    session_manager = SessionManager(session_key)
    session_manager.prepare()
    
    return session_manager
```

### Prompt Assembly

```python
def build_system_prompt(agent, session):
    prompt_parts = [
        openclaw_base_prompt,      # OpenClaw 基础提示
        skills_prompt,              # Skills 提示
        bootstrap_context,          # Bootstrap 文件
        per_run_overrides           # 运行时覆盖
    ]
    
    # 模型限制
    prompt = combine(prompt_parts)
    prompt = enforce_token_limits(prompt, model.max_tokens)
    prompt = reserve_compaction_space(prompt)
    
    return prompt
```

---

## 🔀 Multi-Agent 路由机制

### 路由规则（优先级从高到低）

```
1. peer match (exact DM/group/channel id)
2. parentPeer match (thread inheritance)
3. guildId + roles (Discord role routing)
4. guildId (Discord)
5. teamId (Slack)
6. accountId match for a channel
7. channel-level match (accountId: "*")
8. fallback to default agent (agents.list[].default)
```

### 路由示例

**示例 1: WhatsApp 双号码**

```json5
{
  agents: {
    list: [
      { id: "home", workspace: "~/.openclaw/workspace-home" },
      { id: "work", workspace: "~/.openclaw/workspace-work" }
    ]
  },
  bindings: [
    { agentId: "home", match: { channel: "whatsapp", accountId: "personal" } },
    { agentId: "work", match: { channel: "whatsapp", accountId: "biz" } }
  ]
}
```

**示例 2: Discord 多机器人**

```json5
{
  agents: {
    list: [
      { id: "main", workspace: "~/.openclaw/workspace-main" },
      { id: "coding", workspace: "~/.openclaw/workspace-coding" }
    ]
  },
  bindings: [
    { agentId: "main", match: { channel: "discord", accountId: "default" } },
    { agentId: "coding", match: { channel: "discord", accountId: "coding" } }
  ]
}
```

**示例 3: WhatsApp 单号码多人（DM 分离）**

```json5
{
  agents: {
    list: [
      { id: "alex", workspace: "~/.openclaw/workspace-alex" },
      { id: "mia", workspace: "~/.openclaw/workspace-mia" }
    ]
  },
  bindings: [
    {
      agentId: "alex",
      match: {
        channel: "whatsapp",
        peer: { kind: "direct", id: "+15551230001" }
      }
    },
    {
      agentId: "mia",
      match: {
        channel: "whatsapp",
        peer: { kind: "direct", id: "+15551230002" }
      }
    }
  ]
}
```

---

## 🧪 Sub-Agent 机制

### Sub-Agent vs ACP Agent

| 维度 | Sub-Agent | ACP Agent |
|------|-----------|-----------|
| **Runtime** | OpenClaw native | ACP backend plugin |
| **Session Key** | `agent:<id>:subagent:<uuid>` | `agent:<id>:acp:<uuid>` |
| **Commands** | `/subagents ...` | `/acp ...` |
| **Spawn Tool** | `sessions_spawn` (default) | `sessions_spawn` with `runtime:"acp"` |
| **工具权限** | 受限（无 session tools） | 受 backend 控制 |

### Sub-Agent 生命周期

```
1. Spawn (sessions_spawn)
   ├─ task: "任务描述"
   ├─ agentId: "target-agent" (optional)
   ├─ model: "provider/model" (optional)
   ├─ thinking: "level" (optional)
   ├─ thread: true/false
   └─ mode: "run" / "session"
   ↓
2. Run (background)
   ├─ Session key: agent:<id>:subagent:<uuid>
   ├─ Isolated session
   └─ No session tools by default
   ↓
3. Announce (完成时)
   ├─ Result (assistant reply or latest toolResult)
   ├─ Status (success / error / timeout / unknown)
   ├─ Stats (runtime, tokens, cost)
   └─ Delivery to requester chat
   ↓
4. Auto-Archive (after N minutes)
   └─ Session deleted, transcript renamed
```

### 嵌套 Sub-Agent（深度 2）

**启用配置**:
```json5
{
  agents: {
    defaults: {
      subagents: {
        maxSpawnDepth: 2,           // 允许嵌套 1 层
        maxChildrenPerAgent: 5,     // 每个 agent 最多 5 个子 agent
        maxConcurrent: 8            // 全局并发上限
      }
    }
  }
}
```

**深度层级**:

| Depth | Session Key | Role | Can Spawn? |
|-------|-------------|------|-----------|
| 0 | `agent:<id>:main` | Main agent | Always |
| 1 | `agent:<id>:subagent:<uuid>` | Orchestrator (when depth=2) | Only if `maxSpawnDepth >= 2` |
| 2 | `agent:<id>:subagent:<uuid>:subagent:<uuid>` | Leaf worker | Never |

**工具策略**:
- **Depth 1 (orchestrator)**: 获得 `sessions_spawn`, `subagents`, `sessions_list`, `sessions_history`
- **Depth 2 (leaf worker)**: 无 session tools

---

## 🔌 ACP Agents

### ACP vs Sub-Agent

| Area | ACP Session | Sub-Agent Run |
|------|-------------|---------------|
| **Runtime** | ACP backend plugin (acpx) | OpenClaw native |
| **Session Key** | `agent:<id>:acp:<uuid>` | `agent:<id>:subagent:<uuid>` |
| **Main Commands** | `/acp ...` | `/subagents ...` |
| **Spawn Tool** | `sessions_spawn` with `runtime:"acp"` | `sessions_spawn` (default) |

### ACP 配置

```json5
{
  acp: {
    enabled: true,
    dispatch: { enabled: true },
    backend: "acpx",
    defaultAgent: "codex",
    allowedAgents: ["pi", "claude", "codex", "opencode", "gemini", "kimi"],
    maxConcurrentSessions: 8,
    stream: {
      coalesceIdleMs: 300,
      maxChunkChars: 1200
    },
    runtime: {
      ttlMinutes: 120
    }
  }
}
```

### ACP 命令

| Command | 功能 | 示例 |
|---------|------|------|
| `/acp spawn` | 创建 ACP session | `/acp spawn codex --mode persistent --thread auto` |
| `/acp cancel` | 取消当前 turn | `/acp cancel` |
| `/acp steer` | 发送指导指令 | `/acp steer --session support prioritize failing tests` |
| `/acp close` | 关闭 session | `/acp close` |
| `/acp status` | 查看状态 | `/acp status` |
| `/acp model` | 设置模型 | `/acp model anthropic/claude-opus-4-5` |
| `/acp permissions` | 设置权限策略 | `/acp permissions strict` |
| `/acp timeout` | 设置超时 | `/acp timeout 120` |

### 权限配置

```json5
{
  plugins: {
    entries: {
      acpx: {
        enabled: true,
        config: {
          permissionMode: "approve-all",           // approve-all / approve-reads / deny-all
          nonInteractivePermissions: "fail"        // fail / deny
        }
      }
    }
  }
}
```

---

## 📁 Workspace 管理

### Workspace 结构

```
~/.openclaw/workspace-<agentId>/
├── AGENTS.md          # 操作指令
├── SOUL.md            # 人格
├── USER.md            # 用户信息
├── IDENTITY.md        # Agent 身份
├── TOOLS.md           # 工具备注
├── HEARTBEAT.md       # 心跳检查清单
├── BOOTSTRAP.md       # 首次运行仪式（完成后删除）
├── MEMORY.md          # 长期记忆（仅主会话加载）
├── memory/
│   ├── 2026-04-08.md  # 每日记忆
│   └── ...
├── skills/            # 工作空间特定技能
└── canvas/            # Canvas UI 文件
```

### NOT in Workspace

```
~/.openclaw/
├── openclaw.json      # 配置
├── credentials/       # OAuth tokens, API keys
├── agents/
│   └── <agentId>/
│       ├── agent/
│       │   └── auth-profiles.json
│       └── sessions/  # Session transcripts
└── skills/            # Managed skills
```

### Git Backup（推荐）

```bash
cd ~/.openclaw/workspace
git init
git add AGENTS.md SOUL.md TOOLS.md IDENTITY.md USER.md memory/
git commit -m "Add agent workspace"

# 创建私有远程仓库
gh repo create openclaw-workspace --private --source . --remote origin --push
```

---

## 🌊 事件流与生命周期

### Event Streams

```
1. lifecycle stream
   ├─ phase: "start"
   ├─ phase: "end"
   └─ phase: "error"

2. assistant stream
   └─ Deltas from pi-agent-core

3. tool stream
   ├─ tool start
   ├─ tool update
   └─ tool end
```

### Chat Channel Handling

```
Assistant Deltas
  ↓
Buffer into chat delta messages
  ↓
Lifecycle end/error
  ↓
Emit chat final message
```

### Streaming Modes

**Block Streaming** (optional):
- `agents.defaults.blockStreamingDefault: "off"` (default)
- `agents.defaults.blockStreamingBreak: "text_end" | "message_end"`
- `agents.defaults.blockStreamingChunk: 800-1200 chars`

**Queue Modes**:
- `steer`: Inbound messages injected after each tool call
- `followup`: Held until turn ends
- `collect`: Same as followup

---

## 🎣 钩子系统

### Internal Hooks (Gateway Hooks)

```python
# Agent bootstrap hook
@hook("agent:bootstrap")
def on_agent_bootstrap(context):
    # Add/remove bootstrap context files
    pass

# Command hooks
@hook("command:/new")
def on_new_command(context):
    pass

@hook("command:/reset")
def on_reset_command(context):
    pass
```

### Plugin Hooks (Agent + Gateway Lifecycle)

```python
# Before model resolve
@hook("before_model_resolve")
def before_model_resolve(context):
    # Override provider/model deterministically
    return {"model": "anthropic/claude-opus-4-5"}

# Before prompt build
@hook("before_prompt_build")
def before_prompt_build(context):
    # Inject prependContext / systemPrompt
    return {
        "prependContext": "Today is 2026-04-08",
        "systemPrompt": "Always be concise"
    }

# Before agent start
@hook("before_agent_start")
def before_agent_start(context):
    pass

# Agent end
@hook("agent_end")
def agent_end(context):
    # Inspect final message list
    pass

# Before tool call
@hook("before_tool_call")
def before_tool_call(context):
    # Intercept tool params
    pass

# After tool call
@hook("after_tool_call")
def after_tool_call(context):
    # Intercept tool results
    pass

# Tool result persist
@hook("tool_result_persist")
def tool_result_persist(context):
    # Transform tool results before writing
    pass

# Message lifecycle
@hook("message_received")
def message_received(context):
    pass

@hook("message_sending")
def message_sending(context):
    pass

@hook("message_sent")
def message_sent(context):
    pass

# Session lifecycle
@hook("session_start")
def session_start(context):
    pass

@hook("session_end")
def session_end(context):
    pass

# Gateway lifecycle
@hook("gateway_start")
def gateway_start(context):
    pass

@hook("gateway_stop")
def gateway_stop(context):
    pass
```

### Compaction Hooks

```python
@hook("before_compaction")
def before_compaction(context):
    # Observe or annotate compaction cycle
    pass

@hook("after_compaction")
def after_compaction(context):
    pass
```

---

## ⚙️ 配置参考

### 核心配置

```json5
{
  agents: {
    defaults: {
      workspace: "~/.openclaw/workspace",
      model: "anthropic/claude-sonnet-4-5",
      thinking: "off",
      verbose: "off",
      timeoutSeconds: 600,
      blockStreamingDefault: "off",
      blockStreamingBreak: "text_end",
      blockStreamingChunk: 1000,
      
      subagents: {
        maxSpawnDepth: 2,
        maxChildrenPerAgent: 5,
        maxConcurrent: 8,
        runTimeoutSeconds: 900,
        archiveAfterMinutes: 60,
        model: "anthropic/claude-sonnet-4-5",
        thinking: "off"
      },
      
      sandbox: {
        mode: "off",
        scope: "shared"
      }
    },
    
    list: [
      {
        id: "main",
        default: true,
        workspace: "~/.openclaw/workspace-main"
      }
    ]
  },
  
  bindings: [
    {
      agentId: "main",
      match: { channel: "whatsapp" }
    }
  ],
  
  channels: {
    whatsapp: {
      dmPolicy: "allowlist",
      allowFrom: ["+15551234567"]
    }
  },
  
  acp: {
    enabled: true,
    backend: "acpx",
    defaultAgent: "codex",
    allowedAgents: ["pi", "claude", "codex"],
    maxConcurrentSessions: 8
  }
}
```

### Session 配置

```json5
{
  session: {
    threadBindings: {
      enabled: true,
      idleHours: 24,
      maxAgeHours: 0
    }
  }
}
```

---

## 🎓 关键洞察

### 1. Runtime 核心是 pi-mono

OpenClaw 运行单个嵌入式 agent runtime，来源于 **pi-mono** 代码库：
- ✅ 复用 models/tools
- ❌ 无 pi-coding agent runtime
- ❌ 无 `~/.pi/agent` 或 `<workspace>/.pi` 配置

### 2. Session Queue 是关键

**Per-Session + Global Queue** 确保：
- ✅ 序列化运行（避免 race conditions）
- ✅ Session 历史一致性
- ✅ 工具/session 竞态条件避免

### 3. 三种 Runtime 模式

| Mode | Runtime | Use Case |
|------|---------|----------|
| **Main Agent** | pi-mono | 主要交互 |
| **Sub-Agent** | pi-mono (isolated) | 后台任务、并行工作 |
| **ACP Agent** | External harness | Coding harnesses (Codex, Claude Code, etc.) |

### 4. Workspace 是私有的

- ✅ Treat workspace as **private memory**
- ✅ Put in **private** git repo
- ❌ Do NOT commit secrets
- ❌ Do NOT commit `~/.openclaw/`

### 5. 事件流是核心通信机制

```
pi-agent-core events
  ↓
subscribeEmbeddedPiSession (bridge)
  ↓
OpenClaw streams (tool/assistant/lifecycle)
  ↓
Chat channel (delta/final messages)
```

### 6. 钩子系统提供扩展点

- **Internal hooks**: Gateway 事件驱动脚本
- **Plugin hooks**: Agent/gateway 生命周期扩展

---

## 📊 性能优化

### Token 消耗优化

```json5
{
  agents: {
    defaults: {
      subagents: {
        model: "cheaper-model",      // Sub-agent 使用便宜模型
        thinking: "off"               // 禁用思考
      }
    }
  }
}
```

### 并发控制

```json5
{
  agents: {
    defaults: {
      subagents: {
        maxConcurrent: 8,             // 全局并发上限
        maxChildrenPerAgent: 5        // 每 agent 子 agent 上限
      }
    }
  }
}
```

### 超时控制

```json5
{
  agents: {
    defaults: {
      timeoutSeconds: 600,            // 主 agent 超时
      subagents: {
        runTimeoutSeconds: 900        // Sub-agent 超时
      }
    }
  }
}
```

---

## 🚀 最佳实践

### 1. Workspace 管理

```bash
# 定期提交 workspace 到私有 git
cd ~/.openclaw/workspace
git add .
git commit -m "Update memory"
git push
```

### 2. 多 Agent 隔离

```json5
// 每个 agent 使用独立的 workspace + agentDir
{
  agents: {
    list: [
      {
        id: "personal",
        workspace: "~/.openclaw/workspace-personal"
      },
      {
        id: "work",
        workspace: "~/.openclaw/workspace-work"
      }
    ]
  }
}
```

### 3. Sub-Agent 使用

```python
# 适合并行任务
sessions_spawn(
    task="Research topic A",
    model="cheaper-model",
    thinking="off"
)

# 适合长时任务
sessions_spawn(
    task="Run comprehensive test suite",
    runTimeoutSeconds=1800
)
```

### 4. ACP 使用

```bash
# 启动持久 coding session
/acp spawn codex --mode persistent --thread auto

# 检查状态
/acp status

# 调整参数
/acp model anthropic/claude-opus-4-5
/acp timeout 300
```

---

## 🔧 故障排查

### 常见问题

**1. Session race condition**
- 检查 queue 配置
- 确保使用正确的 sessionKey

**2. Sub-Agent 无响应**
- 检查 `maxConcurrent` 限制
- 查看 `runTimeoutSeconds` 设置

**3. ACP session 失败**
- 检查 backend plugin 安装
- 运行 `/acp doctor`

**4. Workspace 文件丢失**
- 恢复 git 备份
- 重新运行 `openclaw setup`

---

**调研完成时间**: 2026-04-08 09:45 (GMT+8)  
**心情**: 🦞🦞 OpenClaw runtime 架构非常清晰，pi-mono + session queue + event streaming 是核心设计！  
**下一步**: 基于 runtime 架构设计记忆系统的集成方案
