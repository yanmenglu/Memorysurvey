# OpenHarness 学习使用指南

**学习时间**：2026-04-06  
**项目地址**：https://github.com/HKUDS/OpenHarness  
**核心价值**：44x 轻量级开源 Agent Harness 实现

---

## 一、项目核心定位

### 1.1 什么是 Agent Harness？

> **Agent Harness 是包裹 LLM 使其成为功能性 Agent 的完整基础设施**  
> 模型提供智能，Harness 提供手、眼、记忆和安全边界

**OpenHarness 特点**：
- ✅ **44x 更轻量**：11,733 行代码 vs Claude Code 512,664 行
- ✅ **98% 工具覆盖**：43 种工具 vs Claude Code ~44 种
- ✅ **完全开源**：MIT 许可，社区驱动
- ✅ **兼容生态**：支持 anthropics/skills + claude-code/plugins

---

## 二、核心架构（10 大子系统）

```
openharness/
  engine/          # 🧠 Agent Loop — 核心循环
  tools/           # 🔧 43 Tools — 文件/Shell/搜索/Web/MCP
  skills/          # 📚 Knowledge — 按需加载的 .md 文件
  plugins/         # 🔌 Extensions — 命令/钩子/Agent/MCP
  permissions/     # 🛡️ Safety — 多级权限+路径规则
  hooks/           # ⚡ Lifecycle — PreToolUse/PostToolUse
  commands/        # 💬 54 Commands — /help, /commit, /plan
  mcp/             # 🌐 MCP — Model Context Protocol 客户端
  memory/          # 🧠 Memory — 跨会话持久化知识
  tasks/           # 📋 Tasks — 后台任务管理
  coordinator/     # 🤝 Multi-Agent — 子代理生成和协调
  prompts/         # 📝 Context — 系统提示组装
  config/          # ⚙️ Settings — 多层配置
  ui/              # 🖥️ React TUI — 终端 UI
```

---

## 三、快速开始

### 3.1 环境准备

**前置要求**：
- Python 3.10+
- uv（Python 包管理器）
- Node.js 18+（可选，用于 React TUI）
- LLM API Key（Anthropic/Kimi/其他）

### 3.2 一键安装

```bash
# 克隆仓库
git clone https://github.com/HKUDS/OpenHarness.git
cd OpenHarness

# 安装依赖
uv sync --extra dev

# 配置 API Key（示例：使用 Kimi）
export ANTHROPIC_BASE_URL=https://api.moonshot.cn/anthropic
export ANTHROPIC_API_KEY=your_kimi_api_key
export ANTHROPIC_MODEL=kimi-k2.5

# 启动（两种方式）
oh                    # 如果激活了 venv
uv run oh             # 不激活 venv
```

### 3.3 快速测试

```bash
# 单次提示
oh -p "Inspect this repository and list the top 3 refactors"

# JSON 输出（用于程序化使用）
oh -p "List all functions in main.py" --output-format json

# 流式 JSON 事件（实时流）
oh -p "Fix the bug" --output-format stream-json
```

---

## 四、核心功能详解

### 4.1 Agent Loop（核心循环）

**核心机制**：
```python
while True:
    response = await api.stream(messages, tools)
    
    if response.stop_reason != "tool_use":
        break  # 模型完成
    
    for tool_call in response.tool_uses:
        # 权限检查 → Hook → 执行 → Hook → 结果
        result = await harness.execute_tool(tool_call)
    
    messages.append(tool_results)
    # 循环继续 — 模型看到结果，决定下一步行动
```

**关键洞察**：
> **模型决定做什么，Harness 处理怎么做 — 安全、高效、可观测**

---

### 4.2 工具系统（43+ Tools）

| 类别 | 工具 | 说明 |
|------|------|------|
| 文件 I/O | Bash, Read, Write, Edit, Glob, Grep | 核心文件操作（带权限检查） |
| 搜索 | WebFetch, WebSearch, ToolSearch, LSP | Web 和代码搜索 |
| Notebook | NotebookEdit | Jupyter notebook 单元编辑 |
| Agent | Agent, SendMessage, TeamCreate/Delete | 子代理生成和协调 |
| Task | TaskCreate/Get/List/Update/Stop/Output | 后台任务管理 |
| MCP | MCPTool, ListMcpResources, ReadMcpResource | MCP 协议集成 |
| Mode | EnterPlanMode, ExitPlanMode, Worktree | 工作流模式切换 |
| Schedule | CronCreate/List/Delete, RemoteTrigger | 定时和远程执行 |
| Meta | Skill, Config, Brief, Sleep, AskUser | 知识加载、配置、交互 |

**每个工具的特性**：
- ✅ Pydantic 输入验证（结构化、类型安全）
- ✅ 自描述 JSON Schema（模型自动理解工具）
- ✅ 权限集成（每次执行前检查）
- ✅ Hook 支持（PreToolUse/PostToolUse 生命周期事件）

---

### 4.3 技能系统（Skills）

**核心理念**：按需加载知识 — 只在模型需要时加载

**内置技能**：
- `commit`：创建干净、结构化的 git 提交
- `review`：审查代码的 bug、安全问题、质量
- `debug`：系统化诊断和修复 bug
- `plan`：编码前设计实现计划
- `test`：编写和运行测试
- `simplify`：重构代码使其更简洁可维护
- `pdf`：PDF 处理（来自 anthropics/skills）
- `xlsx`：Excel 操作（来自 anthropics/skills）
- ... **40+ 更多**

**兼容性**：
> ✅ 完全兼容 `anthropics/skills` — 复制 `.md` 文件到 `~/.openharness/skills/` 即可

---

### 4.4 插件系统（Plugins）

**兼容性**：
> ✅ 兼容 `claude-code/plugins`（已测试 12 个官方插件）

**插件类型**：

| 插件 | 类型 | 功能 |
|------|------|------|
| commit-commands | Commands | Git commit、push、PR 工作流 |
| security-guidance | Hooks | 文件编辑的安全警告 |
| hookify | Commands + Agents | 创建自定义行为钩子 |
| feature-dev | Commands | 特性开发工作流 |
| code-review | Agents | 多代理 PR 审查 |
| pr-review-toolkit | Agents | 专业化 PR 审查 Agent |

**插件管理命令**：
```bash
oh plugin list              # 列出插件
oh plugin install <source>  # 安装插件
oh plugin enable <name>     # 启用插件
```

---

### 4.5 权限系统（Permissions）

**多级安全控制**：

| 模式 | 行为 | 使用场景 |
|------|------|---------|
| Default | 写入/执行前询问 | 日常开发 |
| Auto | 允许所有操作 | 沙箱环境 |
| Plan Mode | 阻止所有写入 | 大型重构、先审查 |

**路径级规则示例**：
```json
{
  "permission": {
    "mode": "default",
    "path_rules": [{"pattern": "/etc/*", "allow": false}],
    "denied_commands": ["rm -rf /", "DROP TABLE *"]
  }
}
```

---

### 4.6 记忆系统（Memory）

**三层记忆**：
1. **CLAUDE.md**：项目级上下文（自动发现和注入）
2. **MEMORY.md**：持久化跨会话知识
3. **Context Compression**：自动压缩（Auto-Compact）

**会话管理**：
- Session Resume（会话恢复）
- History（历史记录）

---

### 4.7 多智能体协调（Swarm Coordination）

**核心能力**：
- ✅ Subagent Spawning & Delegation（子代理生成和委托）
- ✅ Team Registry & Task Management（团队注册和任务管理）
- ✅ Background Task Lifecycle（后台任务生命周期）
- ✅ ClawTeam 集成（Roadmap）

---

## 五、终端 UI（React TUI）

**交互式体验**：
- **命令选择器**：输入 `/` → 箭头键选择 → Enter
- **权限对话框**：交互式 y/n，带工具详情
- **模式切换器**：`/permissions` → 从列表选择
- **会话恢复**：`/resume` → 从历史选择
- **动画加载器**：工具执行时的实时反馈
- **键盘快捷键**：底部显示，上下文感知

---

## 六、CLI 完整参数

```bash
oh [OPTIONS] COMMAND [ARGS]

# 会话相关
-c/--continue          # 继续上次会话
-r/--resume            # 恢复历史会话
-n/--name              # 命名会话

# 模型相关
-m/--model             # 指定模型
--effort               # 努力级别
--max-turns            # 最大轮次

# 输出相关
-p/--print             # 打印输出
--output-format        # text|json|stream-json

# 权限相关
--permission-mode      # 权限模式
--dangerously-skip-permissions  # 跳过权限检查

# 上下文相关
-s/--system-prompt     # 系统提示
--append-system-prompt # 追加系统提示
--settings             # 设置文件

# 高级选项
-d/--debug             # 调试模式
--mcp-config           # MCP 配置
--bare                 # 裸模式

# 子命令
oh mcp                 # MCP 管理
oh plugin              # 插件管理
oh auth                # 认证管理
```

---

## 七、Provider 兼容性

| Provider | 检测信号 | 认证方式 | 说明 |
|----------|---------|---------|------|
| Anthropic | 默认（无自定义 BASE_URL） | API Key | 默认 Claude 配置 |
| Moonshot / Kimi | BASE_URL 包含 `moonshot` 或模型以 `kimi` 开头 | API Key | 通过 Anthropic 兼容端点 |
| Vertex-compatible | BASE_URL 包含 `vertex` 或 `aiplatform` | GCP | 适合 Vertex 上的 Anthropic 风格网关 |
| Bedrock-compatible | BASE_URL 包含 `bedrock` | AWS | 适合 Bedrock 风格部署 |
| Generic | 任何其他显式 ANTHROPIC_BASE_URL | API Key | 适合代理和内部网关 |

---

## 八、扩展开发

### 8.1 添加自定义工具

```python
from pydantic import BaseModel, Field
from openharness.tools.base import BaseTool, ToolExecutionContext, ToolResult

class MyToolInput(BaseModel):
    query: str = Field(description="Search query")

class MyTool(BaseTool):
    name = "my_tool"
    description = "Does something useful"
    input_model = MyToolInput

    async def execute(self, arguments: MyToolInput, context: ToolExecutionContext) -> ToolResult:
        return ToolResult(output=f"Result for: {arguments.query}")
```

### 8.2 添加自定义技能

创建 `~/.openharness/skills/my-skill.md`：

```markdown
---
name: my-skill
description: Expert guidance for my specific domain
---

# My Skill

## When to use
Use when the user asks about [your domain].

## Workflow
1. Step one
2. Step two
...
```

### 8.3 添加插件

创建 `.openharness/plugins/my-plugin/.claude-plugin/plugin.json`：

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "My custom plugin"
}
```

在 `commands/*.md` 添加命令，`hooks/hooks.json` 添加钩子，`agents/*.md` 添加 Agent。

---

## 九、测试覆盖

| 套件 | 测试数 | 状态 |
|------|--------|------|
| Unit + Integration | 114 | ✅ 全部通过 |
| CLI Flags E2E | 6 | ✅ 真实模型调用 |
| Harness Features E2E | 9 | ✅ 重试、技能、并行、权限 |
| React TUI E2E | 3 | ✅ 欢迎、对话、状态 |
| TUI Interactions E2E | 4 | ✅ 命令、权限、快捷键 |
| Real Skills + Plugins | 12 | ✅ anthropics/skills + claude-code/plugins |

**运行测试**：
```bash
uv run pytest -q                           # 114 unit/integration
python scripts/test_harness_features.py     # Harness E2E
python scripts/test_real_skills_plugins.py  # Real plugins E2E
```

---

## 十、实战应用场景

### 10.1 展示案例（Showcase）

**适用场景**：
1. **仓库编码助手**：读取代码、修补文件、本地运行检查
2. **无头脚本工具**：`json` 和 `stream-json` 输出用于自动化流程
3. **插件和技能测试床**：实验 Claude 风格扩展
4. **多智能体原型 Harness**：任务委托和后台执行
5. **Provider 比较沙箱**：跨 Anthropic 兼容后端对比

**详细示例**：见 `docs/SHOWCASE.md`

---

### 10.2 与其他项目的对比

| 对比维度 | Claude Code | OpenHarness |
|----------|-------------|-------------|
| 代码量 | 512,664 行 | 11,733 行（**44x 轻量**） |
| 文件数 | 1,884 | 163 |
| 语言 | TypeScript | Python |
| 工具数 | ~44 | 43（98%） |
| 命令数 | ~88 | 54（61%） |
| Skills 兼容 | ✅ | ✅ anthropics/skills |
| Plugins 兼容 | ✅ | ✅ claude-code/plugins |
| 测试 | — | 114 unit + 6 E2E |

**核心优势**：
> 利用 Python 的力量，纯粹专注于 Harness 架构 — 剥离企业开销（遥测、OAuth 复杂性、数百个 React 组件）

---

## 十一、对仿生人项目的价值

### 11.1 架构验证

**验证了我们的方向**：
- ✅ Agent Loop 简单循环机制
- ✅ 多层记忆系统（CLAUDE.md + MEMORY.md）
- ✅ 技能按需加载（.md 文件）
- ✅ 插件生态系统（Commands + Hooks + Agents）
- ✅ 多智能体协调（Subagent + Team）

### 11.2 可复用的设计模式

**1. 工具系统设计**：
- Pydantic 输入验证
- JSON Schema 自描述
- 权限 + Hook 集成

**2. 记忆系统**：
- 跨会话持久化
- 自动压缩
- 会话恢复

**3. 插件架构**：
- 热插拔
- 标准化格式（.md + JSON）
- 多类型支持（Commands/Hooks/Agents）

**4. 测试策略**：
- Unit + Integration + E2E
- 真实模型调用测试
- 真实插件/技能测试

---

## 十二、下一步学习路径

### 12.1 短期（1-2 周）

**1. 本地部署和测试**
```bash
# 克隆并安装
git clone https://github.com/HKUDS/OpenHarness.git
cd OpenHarness
uv sync --extra dev

# 运行测试验证
uv run pytest -q

# 启动并测试基础功能
oh -p "Explain the architecture of this codebase"
```

**2. 体验核心功能**
- [ ] 测试 43 种工具
- [ ] 加载 anthropics/skills
- [ ] 安装 claude-code/plugins
- [ ] 体验 React TUI

**3. 源码阅读**
- [ ] `engine/` — Agent Loop 实现
- [ ] `tools/` — 工具系统设计
- [ ] `skills/` — 技能加载机制
- [ ] `memory/` — 记忆系统实现

---

### 12.2 中期（3-4 周）

**1. 自定义扩展开发**
- [ ] 开发自定义工具（如情感分析工具）
- [ ] 创建领域技能（仿生人交互技能）
- [ ] 实现自定义插件（情感记忆钩子）

**2. 与现有系统集成**
- [ ] 对比 OpenHarness vs Mem0 的记忆机制
- [ ] 研究多智能体协调的实现细节
- [ ] 设计与仿生人架构的集成方案

**3. 性能测试**
- [ ] Token 消耗对比
- [ ] 响应延迟测试
- [ ] 多智能体协调性能

---

### 12.3 长期（2-3 个月）

**1. 架构优化**
- [ ] 将 OpenHarness 的轻量化设计应用到仿生人项目
- [ ] 实现类似的插件生态系统
- [ ] 建立完整的测试体系

**2. 创新融合**
- [ ] 集成 Emotion2Vec 情感识别
- [ ] 实现情感驱动的技能加载
- [ ] 开发情感记忆的 Hook 系统

**3. 社区贡献**
- [ ] 贡献情感计算相关的工具
- [ ] 分享仿生人交互的技能
- [ ] 发布多智能体协调的插件

---

## 十三、关键洞察

### 13.1 架构层面

> **简单循环**胜过复杂系统

- OpenHarness：`while(True)` 无 DAGs
- Claude Code：`while(tool_call)` 无 DAGs
- **简单机制 + 持续迭代 = 强大系统**

### 13.2 生态层面

> **兼容性**是成功的关键

- ✅ 兼容 anthropics/skills
- ✅ 兼容 claude-code/plugins
- ✅ 标准 Markdown + JSON 格式

### 13.3 测试层面

> **真实测试**比完美设计更重要

- 114 unit + 6 E2E 测试
- 真实模型调用
- 真实插件/技能验证

---

## 十四、资源汇总

### 14.1 官方资源

| 资源 | 链接 |
|------|------|
| GitHub 仓库 | https://github.com/HKUDS/OpenHarness |
| 文档 | `docs/` 目录 |
| Showcase | `docs/SHOWCASE.md` |
| 贡献指南 | `CONTRIBUTING.md` |
| 变更日志 | `CHANGELOG.md` |

### 14.2 相关项目

| 项目 | 用途 |
|------|------|
| anthropics/skills | 技能库（兼容） |
| claude-code/plugins | 插件库（兼容） |
| ClawTeam | 多智能体协调（Roadmap） |

---

## 十五、总结

### 核心价值

> **OpenHarness 是一个可检查、可适应的轻量级 Harness**  
> 适合研究和实际工作流集成

### 关键学习点

1. **轻量化设计**：44x 更轻量，但功能覆盖 98%
2. **模块化架构**：10 大子系统，清晰分离
3. **生态兼容**：完全兼容 Claude Code 生态
4. **测试驱动**：完整的测试体系保证质量
5. **社区驱动**：MIT 许可，开放贡献

### 对仿生人项目的启示

- ✅ 验证了简单循环 + 多层架构的设计方向
- ✅ 提供了可复用的插件/技能/工具设计模式
- ✅ 展示了轻量化实现的可能性
- ✅ 给出了完整的测试策略参考

---

**学习完成时间**：2026-04-06 09:10  
**下一步**：本地部署 OpenHarness，体验核心功能
