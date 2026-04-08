---
name: spec-kit
description: "Spec Kit - Spec-Driven Development 工具包。支持 14+ AI 编码助手，实现从规范到代码的完整工作流。触发词：spec kit、speckit、spec-driven development、SDD、规范驱动开发、AI coding agent、specify cli"
---

# Spec Kit - Spec-Driven Development 工具包

## 🎯 核心概念

**Spec-Driven Development (SDD)** 是一种颠覆传统软件开发的方法论：
- **传统方式**: 代码是王，规范只是脚手架
- **SDD 方式**: 规范变得可执行，直接生成可工作的实现

### 核心哲学

> **"Specifications become executable, directly generating working implementations."**

**核心价值**:
1. **Intent-driven development** - 规范定义"做什么"（what），再考虑"怎么做"（how）
2. **Rich specification creation** - 使用防护栏和组织原则创建丰富的规范
3. **Multi-step refinement** - 多步精炼，而非一次性代码生成
4. **Heavy reliance on AI** - 高度依赖先进 AI 模型能力

---

## ⚡ 快速开始

### 1. 安装 Specify CLI

```bash
# 推荐方式：持久化安装（安装一次，到处可用）
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git

# 或者一次性使用（不安装）
uvx --from git+https://github.com/github/spec-kit.git specify init <PROJECT_NAME>
```

**升级 Specify CLI**:
```bash
uv tool install specify-cli --force --from git+https://github.com/github/spec-kit.git
```

### 2. 初始化项目

```bash
# 基础初始化
specify init my-project

# 指定 AI 助手
specify init my-project --ai claude

# 在当前目录初始化
specify init . --ai claude

# 强制合并到非空目录
specify init --here --force --ai claude
```

### 3. 使用 Slash Commands

在你的 AI 助手中使用以下命令：

| 命令 | 描述 |
|------|------|
| `/speckit.constitution` | 创建或更新项目指导原则 |
| `/speckit.specify` | 定义要构建的内容（需求和用户故事） |
| `/speckit.plan` | 创建技术实现计划 |
| `/speckit.tasks` | 生成可执行的任务列表 |
| `/speckit.implement` | 执行所有任务并构建功能 |

### 4. 完整工作流示例

```
# 步骤 1: 建立项目原则
/speckit.constitution Create principles focused on code quality, testing standards, user experience consistency, and performance requirements

# 步骤 2: 定义要构建的内容
/speckit.specify Build an application that can help me organize my photos in separate photo albums. Albums are grouped by date and can be re-organized by dragging and dropping on the main page. Albums are never in other nested albums. Within each album, photos are previewed in a tile-like interface.

# 步骤 3: 创建技术计划
/speckit.plan The application uses Vite with minimal number of libraries. Use vanilla HTML, CSS, and JavaScript as much as possible. Images are not uploaded anywhere and metadata is stored in a local SQLite database.

# 步骤 4: 生成任务列表
/speckit.tasks

# 步骤 5: 执行实现
/speckit.implement
```

---

## 🤖 支持的 AI Agents（14+）

### CLI-Based Agents

| Agent | CLI Tool | 目录 | 格式 | 状态 |
|-------|----------|------|------|------|
| **Claude Code** | `claude` | `.claude/commands/` | Markdown | ✅ 完全支持 |
| **Gemini CLI** | `gemini` | `.gemini/commands/` | TOML | ✅ 完全支持 |
| **Cursor** | `cursor-agent` | `.cursor/commands/` | Markdown | ✅ 完全支持 |
| **Qwen Code** | `qwen` | `.qwen/commands/` | TOML | ✅ 完全支持 |
| **OpenCode** | `opencode` | `.opencode/commands/` | Markdown | ✅ 完全支持 |
| **Codex** | `codex` | `.codex/commands/` | Markdown | ✅ 完全支持 |
| **SHAI** | `shai` | `.shai/commands/` | Markdown | ✅ 完全支持 |
| **Qoder** | `qoder` | `.qoder/commands/` | Markdown | ✅ 完全支持 |
| **Amazon Q** | `q` | `.amazonq/prompts/` | Markdown | ⚠️ 部分支持 |
| **Amp** | `amp` | `.agents/commands/` | Markdown | ✅ 完全支持 |

### IDE-Based Agents

| Agent | 目录 | 格式 | 状态 |
|-------|------|------|------|
| **GitHub Copilot** | `.github/agents/` | Markdown | ✅ 完全支持 |
| **Windsurf** | `.windsurf/workflows/` | Markdown | ✅ 完全支持 |
| **Kilocode** | `.kilocode/commands/` | Markdown | ✅ 完全支持 |
| **Auggie** | `.auggie/commands/` | Markdown | ✅ 完全支持 |

---

## 📚 核心命令详解

### `/speckit.constitution` - 项目指导原则

**目的**: 创建项目的"宪法" - 核心原则和开发指南

**使用时机**: 项目开始时，或需要调整项目方向时

**示例**:
```
/speckit.constitution Create principles focused on:
- Code quality: Clean architecture, separation of concerns
- Testing standards: Unit tests, integration tests, E2E tests
- User experience: Accessibility, responsive design
- Performance: Load time < 3s, API response < 200ms
```

**生成内容**:
- 项目核心价值观
- 开发标准
- 技术决策指南
- 质量要求

---

### `/speckit.specify` - 定义需求

**目的**: 详细描述要构建的内容（需求和用户故事）

**使用时机**: constitution 确定后，开始规划具体功能时

**示例**:
```
/speckit.specify Build a photo album application where:
- Users can create, edit, and delete albums
- Albums are organized by date
- Photos can be dragged and dropped between albums
- Support batch upload and delete
- Preview photos in a grid layout
- No nested albums (flat structure only)
```

**生成内容**:
- 功能需求
- 用户故事
- 接受标准
- 边界条件

---

### `/speckit.plan` - 技术实现计划

**目的**: 根据需求创建详细的技术实现方案

**使用时机**: specify 完成后，开始编码前

**示例**:
```
/speckit.plan 
Tech stack:
- Frontend: Vite + vanilla JS (minimal dependencies)
- Backend: Node.js + Express
- Database: SQLite (local storage)
- File handling: No uploads, local file system only
- Testing: Vitest for unit tests, Playwright for E2E
```

**生成内容**:
- 技术栈选择
- 架构设计
- 数据模型
- API 设计
- 文件结构

---

### `/speckit.tasks` - 任务分解

**目的**: 将实现计划分解为可执行的任务列表

**使用时机**: plan 确定后，开始实施前

**示例**:
```
/speckit.tasks
```

**生成内容**:
- 任务列表（带优先级）
- 依赖关系
- 预估时间
- 验收标准

---

### `/speckit.implement` - 执行实现

**目的**: 执行所有任务，构建完整功能

**使用时机**: tasks 生成后

**示例**:
```
/speckit.implement
```

**执行过程**:
- 按顺序执行任务
- 生成代码文件
- 创建测试文件
- 配置文件
- 文档

---

### 可选命令

| 命令 | 描述 | 使用时机 |
|------|------|---------|
| `/speckit.clarify` | 澄清不明确的区域 | plan 之前（原 quizme） |
| `/speckit.analyze` | 跨制品一致性分析 | tasks 后，implement 前 |
| `/speckit.checklist` | 生成质量检查清单 | 需要验证需求完整性时 |

---

## 🔧 Specify CLI 完整参考

### Commands

| 命令 | 描述 |
|------|------|
| `init` | 从最新模板初始化新的 Specify 项目 |
| `check` | 检查已安装的工具 |

### `specify init` 参数

| 参数/选项 | 类型 | 描述 |
|----------|------|------|
| `<project-name>` | 参数 | 项目目录名称（使用 `--here` 或 `.` 时可选） |
| `--ai` | 选项 | AI 助手选择：claude, gemini, copilot, cursor-agent, qwen, opencode, codex, windsurf, kilocode, auggie, roo, codebuddy, amp, shai, q, bob, qoder |
| `--script` | 选项 | 脚本变体：sh (bash/zsh) 或 ps (PowerShell) |
| `--ignore-agent-tools` | 标志 | 跳过 AI agent 工具检查 |
| `--no-git` | 标志 | 跳过 git 仓库初始化 |
| `--here` | 标志 | 在当前目录初始化（而非创建新目录） |
| `--force` | 标志 | 强制合并/覆盖（跳过确认） |
| `--skip-tls` | 标志 | 跳过 SSL/TLS 验证（不推荐） |
| `--debug` | 标志 | 启用详细调试输出 |
| `--github-token` | 选项 | GitHub API token（或设置 GH_TOKEN/GITHUB_TOKEN 环境变量） |

### 示例命令

```bash
# 基础初始化
specify init my-project

# 指定 AI 助手
specify init my-project --ai claude
specify init my-project --ai cursor-agent
specify init my-project --ai qoder

# 在当前目录初始化
specify init . --ai claude
specify init --here --ai copilot

# 强制合并到非空目录
specify init . --force --ai claude
specify init --here --force --ai gemini

# 使用 PowerShell 脚本（Windows）
specify init my-project --ai copilot --script ps

# 跳过 git 初始化
specify init my-project --ai claude --no-git

# 调试模式
specify init my-project --ai claude --debug

# 使用 GitHub token
specify init my-project --ai claude --github-token ghp_your_token_here
```

### 环境变量

| 变量 | 描述 |
|------|------|
| `SPECIFY_FEATURE` | 覆盖非 Git 仓库的特性检测。设置为特性目录名（如 `001-photo-albums`）以便在特定特性上工作。必须在 agent 上下文中设置，然后才能使用 `/speckit.plan` 或后续命令。 |

---

## 🌟 开发阶段

| 阶段 | 重点 | 关键活动 |
|------|------|---------|
| **0-to-1 开发** ("Greenfield") | 从零生成 | 从高层需求开始<br>生成规范<br>规划实施步骤<br>构建生产级应用 |
| **创意探索** | 并行实现 | 探索多样化解决方案<br>支持多种技术栈和架构<br>实验 UX 模式 |
| **迭代增强** ("Brownfield") | 现代化改造 | 迭代添加功能<br>现代化遗留系统<br>调整流程 |

---

## 🎯 实验目标

### 技术独立性
- 使用多样化技术栈创建应用
- 验证 Spec-Driven Development 是流程，不依赖特定技术、编程语言或框架

### 企业约束
- 演示关键任务应用开发
- 纳入组织约束（云提供商、技术栈、工程实践）
- 支持企业设计系统和合规要求

### 用户中心开发
- 为不同用户群体和偏好构建应用
- 支持各种开发方法（从 vibe-coding 到 AI-native 开发）

### 创意与迭代流程
- 验证并行实现探索概念
- 提供稳健的迭代功能开发工作流
- 扩展流程以处理升级和现代化任务

---

## 📋 前置要求

- **操作系统**: Linux/macOS/Windows
- **AI 编码 agent**: Claude Code, Gemini CLI, Cursor, 或其他支持的 agent
- **uv**: 用于包管理（安装 Specify CLI）
- **git**: 版本控制
- **GitHub 账户**: 用于访问模板（可选，但推荐）

---

## 📖 最佳实践

### 1. 从小开始
- 先用简单项目熟悉流程
- 逐步增加复杂度
- 充分利用 `/speckit.clarify` 澄清不确定的地方

### 2. 迭代精炼
- 不要期望一次性完美
- 使用 `/speckit.analyze` 检查一致性
- 根据需要调整 constitution

### 3. 充分描述需求
- `/speckit.specify` 越详细，结果越好
- 包含边界条件和异常处理
- 描述用户体验期望

### 4. 技术栈选择
- 选择熟悉的技术栈
- 考虑团队技能
- 明确约束条件

### 5. 任务分解
- 任务粒度适中（每个任务 1-4 小时）
- 明确依赖关系
- 设置优先级

---

## 🐛 常见问题

### Q: Specify CLI 安装失败？

**A**: 确保 uv 已安装：
```bash
# 安装 uv
curl -LsSf https://astral.sh/uv/install.sh | sh

# 重新安装 Specify CLI
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
```

### Q: 找不到 AI agent 工具？

**A**: 使用 `--ignore-agent-tools` 跳过检查：
```bash
specify init my-project --ai claude --ignore-agent-tools
```

### Q: 如何更新到最新版本？

**A**: 使用 `--force` 重新安装：
```bash
uv tool install specify-cli --force --from git+https://github.com/github/spec-kit.git
```

### Q: 支持我的 AI agent 吗？

**A**: 查看上方"支持的 AI Agents"列表。如果不在列表中，可以在 GitHub 上提交 issue。

### Q: 如何处理多个特性？

**A**: 使用 `SPECIFY_FEATURE` 环境变量：
```bash
export SPECIFY_FEATURE=001-photo-albums
/speckit.plan
```

### Q: 生成的代码质量如何？

**A**: 质量取决于：
- `/speckit.constitution` 的完整性
- `/speckit.specify` 的详细程度
- `/speckit.plan` 的技术选择
- AI model 的能力

建议始终进行代码审查和测试。

---

## 📚 学习资源

### 官方文档
- [README.md](https://github.com/github/spec-kit/blob/main/README.md) - 概览和快速开始
- [GETTING_STARTED.md](https://github.com/github/spec-kit/blob/main/GETTING_STARTED.md) - 详细的分步指南
- [AGENTS.md](https://github.com/github/spec-kit/blob/main/AGENTS.md) - AI agent 集成详情

### 视频教程
- [Spec Kit 演示视频](https://github.com/github/spec-kit#video-overview) - 观看实际操作

### 社区
- [GitHub Issues](https://github.com/github/spec-kit/issues) - 提交问题和建议
- [Pull Requests](https://github.com/github/spec-kit/pulls) - 贡献代码

---

## 🎁 核心优势

✅ **流程标准化** - 统一的开发流程，无论使用哪种 AI agent
✅ **质量保证** - 通过结构化流程提高代码质量
✅ **知识积累** - Constitution 和 spec 成为团队知识库
✅ **可重复性** - 相似项目可复用 specs 和 plans
✅ **协作友好** - 规范文档便于团队协作和审查
✅ **多工具支持** - 支持 14+ AI 编码助手
✅ **开源免费** - MIT 许可证，完全开源
✅ **持续更新** - GitHub 团队维护，定期更新

---

## 🚀 进阶用法

### 1. 并行实现探索

对于重要功能，可以生成多个技术方案：

```bash
# 方案 A: 使用 React
specify init feature-a-react --ai claude
cd feature-a-react
/speckit.plan Use React with TypeScript, Tailwind CSS, and React Query

# 方案 B: 使用 Vue
specify init feature-b-vue --ai claude
cd feature-b-vue
/speckit.plan Use Vue 3 with Composition API, Pinia, and VueUse

# 方案 C: 使用 vanilla JS
specify init feature-c-vanilla --ai claude
cd feature-c-vanilla
/speckit.plan Use vanilla JavaScript with minimal dependencies
```

### 2. Brownfield 现代化

将遗留系统迁移到现代架构：

```
/speckit.constitution Modernize legacy PHP application to Node.js microservices

/speckit.specify Migrate user authentication module from PHP to Node.js with:
- OAuth 2.0 support
- JWT tokens
- Redis session storage
- Backward compatibility with existing user database

/speckit.plan Migration strategy:
- Phase 1: Parallel run (both systems active)
- Phase 2: Gradual traffic shift
- Phase 3: Legacy system deprecation
```

### 3. 企业级约束

纳入企业约束和合规要求：

```
/speckit.constitution Build healthcare application with:
- HIPAA compliance
- SOC 2 Type II certification requirements
- GDPR data protection
- Audit logging for all data access
- Role-based access control (RBAC)
- Data encryption at rest and in transit
```

---

## 📝 总结

**Spec Kit** 是一个革命性的工具包，通过 **Spec-Driven Development** 方法论，帮助你：
1. ✅ 从清晰的规范开始，而非直接编码
2. ✅ 使用结构化流程（constitution → specify → plan → tasks → implement）
3. ✅ 支持多种 AI 编码助手（14+）
4. ✅ 提高代码质量和可维护性
5. ✅ 便于团队协作和知识积累

**立即开始**:
```bash
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git
specify init my-first-spec-project --ai claude
```

---

**创建时间**: 2026-04-05
**GitHub**: https://github.com/github/spec-kit
**许可证**: MIT
**维护者**: GitHub
