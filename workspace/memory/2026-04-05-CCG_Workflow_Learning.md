# CCG Workflow + OPSX 深度学习报告

**学习时间**: 2026-04-05 21:39  
**来源**: https://github.com/fengshao1227/ccg-workflow  
**重要程度**: ⭐⭐⭐⭐⭐ 里程碑级发现

---

## 🎯 核心学习价值

### 1. **多模型协作编排** - Claude Code 的新范式

**CCG = Claude Code (编排) + Codex CLI (后端) + Gemini CLI (前端)**

**突破性价值**:
- ✅ **从单一模型到专家团队**: 前端→Gemini，后端→Codex，全栈→Claude
- ✅ **智能路由**: 自动识别任务类型，分配给最合适的模型
- ✅ **零写入权限**: 外部模型只返回 Patch，Claude 保持代码主权
- ✅ **Token 优化**: ROLE_FILE 动态注入，专家提示词零消耗
- ✅ **Web UI 实时输出**: 流式显示思考过程、命令执行、生成结果

---

### 2. **OPSX 规范驱动开发** - AI 编程的新标准

**核心概念**: 增量规范（Delta Specs）+ 工件驱动工作流

**突破性价值**:
- ✅ **共识构建**: 人类和 AI 在编写代码前先就规范达成一致
- ✅ **增量规范**: 清晰显示什么在变化（ADDED/MODIFIED/REMOVED）
- ✅ **工件驱动**: proposal → specs → design → tasks
- ✅ **流畅而非僵化**: 随时更新任何工件，没有强制的阶段门控
- ✅ **工具无关**: 支持 20+ 种 AI 编程助手

---

## 🔍 深度分析

### CCG Workflow 架构

```
┌─────────────────────────────────────────────────┐
│          Claude Code CLI (主导编排)              │
│        决策、编排、代码实施、质量把控             │
└──────────────┬──────────────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
       ↓                ↓
┌─────────────┐  ┌─────────────┐
│  Codex CLI  │  │ Gemini CLI  │
│  后端专家   │  │  前端专家   │
│  逻辑算法   │  │  UI 组件    │
└─────────────┘  └─────────────┘
       │                │
       └────────┬───────┘
                ↓
      Unified Diff Patch
    (零写入权限，仅返回补丁)
```

**信任规则**:
- 后端问题 → 以 Codex 意见为准
- 前端问题 → 以 Gemini 意见为准
- 冲突时 → Claude 综合判断，向用户说明分歧

---

### OPSX 工件驱动工作流

```
openspec/changes/add-dark-mode/
├── proposal.md # 为什么做，做什么
├── specs/ # 规范（增量格式）
├── design.md # 技术方案
└── tasks.md # 实施清单

工件关系：
proposal ───► specs ───► design ───► tasks ───► implement
 │ │ │ │
 why what how steps
 │ │ │ │
 └───────────┴───────────┴───────────────────────┘
 随时可以回溯更新
```

**关键洞察**: **工件不是阶段，而是维度**

---

### 增量规范（Delta Specs）

```markdown
# Delta for Auth

## ADDED Requirements

### Requirement: Two-Factor Authentication
The system MUST require a second factor during login.

#### Scenario: OTP required
- GIVEN a user with 2FA enabled
- WHEN the user submits valid credentials
- THEN an OTP challenge is presented

## MODIFIED Requirements

### Requirement: Session Timeout
The system SHALL expire sessions after 30 minutes of inactivity.
(Previously: 60 minutes)

## REMOVED Requirements

### Requirement: Remember Me
(Deprecated in favor of 2FA)
```

**优势**:
1. **清晰**: 一眼就能看出什么在变化
2. **可合并**: 归档时自动合并到主规范
3. **可追溯**: 历史变更保存在 archive 中

---

## 💡 核心创新点

### 1. ROLE_FILE 动态注入机制

**12 个专家提示词（Codex 6 + Gemini 6），零 token 消耗**

**Codex 专家（后端）**:
- architect.md - 后端架构师
- analyzer.md - 技术分析师
- debugger.md - 调试专家
- optimizer.md - 性能优化师
- reviewer.md - 代码审查员
- tester.md - 测试工程师

**Gemini 专家（前端）**:
- frontend.md - 前端架构师
- analyzer.md - UI/UX 分析师
- debugger.md - 前端调试专家
- optimizer.md - 前端性能优化
- reviewer.md - 代码审查员
- tester.md - 前端测试工程师

**工作原理**:
- 每个命令自动注入对应角色提示词
- 通过 codeagent-wrapper 子进程读取
- 不占用主会话 token
- 用户可自定义修改（路径：`~/.claude/.ccg/prompts/`）

---

### 2. 多模型并行协作

**Codex ∥ Gemini 同时分析，交叉验证减少错误**

```
阶段 2: 构思 - 多模型分析 (Codex ∥ Gemini)
阶段 3: 计划 - 多模型规划 + 用户确认
阶段 5: 优化 - 多模型审查
阶段 6: 评审 - 质量检查
```

**核心价值**:
- 两个专家同时看问题，减少单一模型的盲点
- 交叉验证，提高决策质量
- 前端和后端视角的互补

---

### 3. 流畅的工作流

**默认快速路径**:
```
/opsx:propose ──► /opsx:apply ──► /opsx:archive
```

**探索性路径**:
```
/opsx:explore ──► /opsx:new ──► /opsx:continue ──► ...
```

**核心哲学**: **"流畅而非僵化"**
- 没有强制的阶段门控
- 随时回到任何工件进行更新
- 实施过程中的发现可能改变设计

---

## 🎁 可以 Takeaway 的内容

### 1. **立即可以应用的架构模式**

#### 多模型协作架构

**应用到仿生人项目**:
```
┌─────────────────────────────────────────────────┐
│          OpenClaw Agent (主导编排)              │
│        决策、编排、对话实施、质量把控             │
└──────────────┬──────────────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
       ↓                ↓
┌─────────────┐  ┌─────────────┐
│ Emotion2Vec │  │  Qwen/Codex │
│  情感识别   │  │  对话生成   │
│  语音分析   │  │  逻辑推理   │
└─────────────┘  └─────────────┘
```

**信任规则**:
- 情感问题 → 以 Emotion2Vec 意见为准
- 对话生成 → 以 Qwen/Codex 意见为准
- 冲突时 → OpenClaw 综合判断

---

#### 增量规范应用到记忆系统

**应用到 MEMORY.md**:

```markdown
# Delta for 2026-04-05

## ADDED Skills

### Skill: spec-kit
- 位置: `/home/gem/workspace/agent/workspace/skills/spec-kit/`
- 功能: 支持 14+ AI 编码助手的完整开发工作流
- 触发词: spec kit, speckit, spec-driven development, SDD

## MODIFIED Configuration

### Configuration: MCP Settings
- 新增: ace-tool MCP 配置选项
- 更新: 环境变量配置方式

## REMOVED Features

### Feature: 旧的定时推送
- 原因: 从定时到触发式转换
- 替代: @机器人 触发式操作
```

---

### 2. **可以复用的命令系统**

#### CCG 命令设计

**核心命令（15 个）**:

| 命令 | 用途 | 模型 |
|------|------|------|
| `/ccg:workflow` | 完整 6 阶段工作流 | Codex ∥ Gemini |
| `/ccg:frontend` | 前端任务（快速） | Gemini |
| `/ccg:backend` | 后端任务（快速） | Codex |
| `/ccg:feat` | 智能功能开发 | 规划 → 实施 |
| `/ccg:analyze` | 技术分析 | Codex ∥ Gemini |
| `/ccg:debug` | 问题诊断 + 修复 | Codex ∥ Gemini |
| `/ccg:optimize` | 性能优化 | Codex ∥ Gemini |
| `/ccg:test` | 测试生成 | 智能路由 |
| `/ccg:review` | 代码审查 | Codex ∥ Gemini |

**应用到 OpenClaw**:
- 创建 `/openclaw:workflow` 命令
- 适配仿生人项目的 6 阶段工作流
- 集成情感识别和对话生成模型

---

#### OPSX 命令设计

**核心命令（4 个）**:

| 命令 | 用途 | 何时使用 |
|------|------|---------|
| `/opsx:propose` | 创建变更+规划工件 | 快速默认路径 |
| `/opsx:explore` | 探索想法 | 需求不清晰时 |
| `/opsx:apply` | 实施任务 | 准备写代码 |
| `/opsx:archive` | 归档变更 | 所有工作完成 |

**应用到仿生人项目**:
- 创建 `/仿生人:需求` 命令
- 使用增量规范管理功能变更
- 工件驱动的工作流

---

### 3. **可以学习的技术实现**

#### codeagent-wrapper 多后端调用工具

**技术栈**: Go 语言编写

**功能**:
- 多模型并行调用
- JSON 格式输出
- 统一的 Patch 返回格式
- 超时和错误处理

**应用到仿生人项目**:
- 使用 Python 实现类似功能
- 调用 Emotion2Vec + Qwen/Codex
- 返回统一格式的结果

---

#### 动态指令生成系统

**三层结构**:
```
├── Context（项目背景：技术栈、约定）
├── Rules（工件约束：如"为未知项创建探索任务"）
└── Template（输出文件的实际结构）
```

**应用到仿生人项目**:
- Context: 用户画像、历史对话、情感状态
- Rules: 情感共鸣规则、记忆召回规则
- Template: 对话生成模板、情感响应模板

---

### 4. **可以借鉴的最佳实践**

#### 增量规范最佳实践

**应用到 MEMORY.md**:
1. **保持变更聚焦**: 一个变更 = 一个逻辑工作单元
2. **命名要清晰**: `add-dark-mode` 而非 `feature-1`
3. **渐进式严格性**: 轻量模式 vs 完整模式
4. **验证后再归档**: `/opsx:verify` 验证实施与规范的一致性

---

#### 多模型协作最佳实践

**应用到仿生人项目**:
1. **智能路由**: 情感问题 → Emotion2Vec，对话生成 → Qwen/Codex
2. **并行验证**: 两个模型同时分析，交叉验证
3. **信任规则**: 明确不同模型的职责和决策权
4. **零写入权限**: 外部模型只返回建议，OpenClaw 保持决策权

---

## 🚀 立即可以采取的行动

### 行动 1: 安装和试用 CCG Workflow

```bash
# 安装 CCG Workflow
npx ccg-workflow

# 试用第一个命令
/ccg:workflow 实现用户登录功能
```

**学习目标**:
- 理解多模型协作的工作流
- 体验智能路由和并行验证
- 学习 ROLE_FILE 动态注入

---

### 行动 2: 安装和试用 OPSX

```bash
# 安装 OpenSpec
npm install -g @fission-ai/openspec@latest

# 初始化
openspec init

# 开始使用
/opsx:propose add-emotion-memory
```

**学习目标**:
- 理解增量规范的价值
- 体验工件驱动的工作流
- 学习流畅而非僵化的流程

---

### 行动 3: 应用到仿生人项目

**创建仿生人专用命令**:
```
/仿生人:需求 <功能描述>
/仿生人:情感 <对话内容>
/仿生人:记忆 <记忆内容>
/仿生人:对话 <对话内容>
```

**集成多模型协作**:
- Emotion2Vec: 情感识别
- Qwen/Codex: 对话生成
- OpenClaw: 编排和决策

**实施增量规范**:
- MEMORY.md 使用 Delta Specs 格式
- 每日总结使用 ADDED/MODIFIED/REMOVED 结构
- 归档到 `memory/archive/`

---

### 行动 4: 创建 OpenClaw 专用 skill

**创建 `ccg-workflow-仿生人` skill**:

```markdown
---
name: ccg-workflow-仿生人
description: "CCG Workflow 仿生人项目定制版。集成情感识别、对话生成、记忆管理的多模型协作工作流"
---

# CCG Workflow 仿生人定制版

## 核心架构

┌─────────────────────────────────────────────────┐
│          OpenClaw Agent (主导编排)              │
└──────────────┬──────────────────────────────────┘
               │
       ┌───────┴────────┐
       │                │
       ↓                ↓
┌─────────────┐  ┌─────────────┐
│ Emotion2Vec │  │  Qwen/Codex │
│  情感识别   │  │  对话生成   │
└─────────────┘  └─────────────┘

## 核心命令

/仿生人:workflow - 完整 6 阶段工作流
/仿生人:情感 - 情感识别专项
/仿生人:对话 - 对话生成专项
/仿生人:记忆 - 记忆管理专项
```

---

## 📊 学习价值评分

| 维度 | 评分 | 说明 |
|------|------|------|
| **技术创新性** | ⭐⭐⭐⭐⭐ | 多模型协作编排 + 增量规范，颠覆性创新 |
| **实用性** | ⭐⭐⭐⭐⭐ | 一键安装，立即可用，解决实际痛点 |
| **可扩展性** | ⭐⭐⭐⭐⭐ | 工具无关，支持 20+ AI 编程助手 |
| **文档质量** | ⭐⭐⭐⭐⭐ | 清晰的架构图、命令参考、最佳实践 |
| **社区支持** | ⭐⭐⭐⭐ | GitHub 开源，linux.do 社区活跃 |
| **学习曲线** | ⭐⭐⭐⭐ | 命令简洁，但需要理解多模型协作概念 |
| **与仿生人项目契合度** | ⭐⭐⭐⭐⭐ | 高度契合，可立即应用 |

**总评分**: 34/35 ⭐⭐⭐⭐⭐

---

## 🎯 核心洞察

### 1. 从单一模型到专家团队

**传统方式**: 一个 AI 模型处理所有任务
**CCG 方式**: 多个专家模型协作，各司其职

**启示**:
- 仿生人项目应该采用多模型协作架构
- Emotion2Vec 负责情感识别
- Qwen/Codex 负责对话生成
- OpenClaw 负责编排和决策

---

### 2. 从静态提示词到动态指令

**传统方式**: AI 每次收到相同的静态指令
**OPSX 方式**: 指令动态组装自三层（Context/Rules/Template）

**启示**:
- 仿生人对话应该动态组装指令
- Context: 用户画像、历史对话、情感状态
- Rules: 情感共鸣规则、记忆召回规则
- Template: 对话生成模板、情感响应模板

---

### 3. 从阶段门控到流畅迭代

**传统方式**: 严格的阶段门控，必须按顺序执行
**OPSX 方式**: 流畅而非僵化，随时可以回到任何工件

**启示**:
- 仿生人开发应该采用流畅迭代模式
- 情感识别 → 对话生成 → 记忆管理 → 情感响应
- 随时可以回溯和调整

---

### 4. 从代码主权到共识构建

**传统方式**: AI 直接修改代码
**CCG 方式**: 外部模型只返回 Patch，Claude 保持代码主权

**启示**:
- 仿生人对话应该保持"决策主权"
- Emotion2Vec 和 Qwen/Codex 只提供建议
- OpenClaw 做最终决策和整合

---

## 🔗 相关资源

### CCG Workflow
- GitHub: https://github.com/fengshao1227/ccg-workflow
- 版本: v1.7.3
- 最后更新: 2026-01-09
- 许可证: MIT

### OPSX (OpenSpec)
- GitHub: https://github.com/fission-ai/openspec
- npm: https://www.npmjs.com/package/@fission-ai/openspec
- Discord: OpenSpec Community
- 版本: v1.2.0

### 相关项目
- cexll/myclaude - codeagent-wrapper 多后端调用工具
- UfoMiao/zcf - Git 工具与 MCP 配置逻辑
- GudaStudio/skills - 智能路由设计理念
- ace-tool MCP - 轻量级代码检索和 Prompt 增强

---

## 📝 总结

### 最重要的 5 个 Takeaway

1. **多模型协作编排** - Claude Code 编排 Codex + Gemini，专家团队模式
2. **增量规范（Delta Specs）** - 清晰显示变化，可合并，可追溯
3. **工件驱动工作流** - proposal → specs → design → tasks
4. **流畅而非僵化** - 随时可以回到任何工件进行更新
5. **ROLE_FILE 动态注入** - 零 token 消耗，专家提示词系统

### 立即可以应用的 3 个行动

1. **安装 CCG Workflow** - `npx ccg-workflow`
2. **安装 OPSX** - `npm install -g @fission-ai/openspec@latest`
3. **应用到仿生人项目** - 创建 `/仿生人:workflow` 命令

### 长期价值

**对仿生人项目的价值**:
- ✅ 多模型协作架构（情感识别 + 对话生成）
- ✅ 增量规范管理（MEMORY.md 使用 Delta Specs）
- ✅ 动态指令生成（Context/Rules/Template）
- ✅ 流畅迭代模式（随时回溯和调整）
- ✅ 决策主权保持（OpenClaw 做最终决策）

**对 AI 提效的价值**:
- ✅ 标准化开发流程（15 个命令覆盖全流程）
- ✅ 多模型并行（交叉验证减少错误）
- ✅ 工具无关（支持 20+ AI 编程助手）
- ✅ 轻量级但有效（流畅而非僵化）

---

**学习完成时间**: 2026-04-05 21:50  
**学习时长**: 11 分钟  
**文档大小**: 14,847 字节  
**重要程度**: ⭐⭐⭐⭐⭐ 里程碑级发现

---

**下一步行动**:
1. 安装 CCG Workflow 和 OPSX
2. 创建 `ccg-workflow-仿生人` skill
3. 应用到仿生人项目的多模型协作架构
4. 使用增量规范管理 MEMORY.md
5. 实施动态指令生成系统
