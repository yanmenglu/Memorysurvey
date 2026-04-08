# Claude Code 工作流与 Agent 自进化引擎研究

**研究时间**：2026-04-06  
**研究目的**：深入理解 Claude Code 的工作流设计模式，以及 Agent 自进化机制

---

## 一、Claude Code 核心工作流模式

### 1.1 标准五阶段工作流（Research-Plan-Implement）

来源：Deep Work Plugin（5-phase workflow）

```
Brainstorm → Research → Plan → Implement → Test
```

**关键特点**：
- ✅ **严格分离规划与执行**：规划阶段禁止修改代码
- ✅ **证据驱动开发**：每个阶段都有输出文件作为证据
- ✅ **TDD 强制执行**：RED → GREEN → REFACTOR 循环
- ✅ **切片式实现**：将大任务分解为可管理的 slices

**输出文件体系**：
| 文件 | 阶段 | 用途 |
|------|------|------|
| `research.md` | Phase 1 | 代码库深度分析（金字塔原则：结论→证据→细节） |
| `plan.md` | Phase 2 | 详细实现计划（含代码片段、文件路径、权衡分析） |
| `test-results.md` | Phase 4 | 验证结果 |
| `report.md` | 完成后 | 完整会话报告 |
| `quality-gates.md` | Phase 4 | 质量门禁检查 |

---

### 1.2 标注驱动工作流（Annotation-Driven）

来源：9 个月实战经验总结

**核心理念**：
> 绝不让 Claude 在我审阅并批准书面计划之前写一行代码

**流程循环**（1-6 次）：
```
研究 → 规划 → 标注迭代 → Todo清单 → 实现 → 反馈迭代
```

**标注迭代的价值**：
- Markdown 文件成为人机共享的可变状态
- 精确位置的行内笔记（纠正假设、否决方案、注入领域知识）
- 避免"局部能跑、整体会炸"的代码

**典型笔记示例**：
- "use drizzle:generate for migrations, not raw SQL" —— 领域知识注入
- "no — this should be a PATCH, not a PUT" —— 纠正错误假设
- "the queue consumer already handles retries, so this retry logic is redundant" —— 解释性删除

**关键技巧**：
- 添加 `don't implement yet` 防止 Claude 提前跳到实现
- 标注循环是人注入个人判断的通道
- 三轮标注迭代可将泛泛计划变成完美贴合系统的方案

---

### 1.3 多层代理架构（Reverse Engineered）

来源：Claude Code 源码泄露分析

**核心机制**：
- **简单循环**：`while(tool_call)` —— 无 DAGs、无分类器、无 RAG
- **8 大核心工具**：Bash、Read、Edit、Write、Grep、Glob、Task（子代理）、TodoWrite
- **多智能体协调**：Coordinator + Team 系统

**工作流四阶段**：
```
Research → Synthesis → Implementation → Verification
```

**协调器反模式**：
> 不能把综合工作甩回给工人（子代理），必须自己读完所有工人的报告亲自总结

---

## 二、OpenSpace：Agent 自进化引擎

### 2.1 核心价值主张

> Every task makes every agent smarter and more cost-efficient.  
> 每一次任务，让每一个 Agent 更聪明、更省钱。

**解决的根本问题**：
- ❌ 传统 Agent：每次任务从零开始推理
- ❌ 同样的错误重复犯
- ❌ 成功的模式无法复用
- ❌ 技能会"腐烂"（API 更新导致失效）

---

### 2.2 自进化技能的三种模式

**1. AUTO-FIX（自动修复）**
- 触发：技能失效、工具成功率下降
- 机制：原地修复，同一技能新版本

**2. AUTO-IMPROVE（自动改进）**
- 触发：成功执行后分析
- 机制：从父技能派生增强版本

**3. AUTO-LEARN（自动学习）**
- 触发：发现有效的执行模式
- 机制：从成功中提取新的可复用模式

---

### 2.3 实测数据（GDPVal 基准）

**测试环境**：
- 220 个真实专业任务，覆盖 44 种职业
- 选取 50 个任务进行测试
- 后端模型：Qwen 3.5-Plus

**关键结果**：

| 指标 | 数值 | 说明 |
|------|------|------|
| 收入提升 | **4.2×** | vs ClawWork 基线 |
| 价值捕获 | 72.8% | $11,484 / $15,764 |
| 质量提升 | 70.8% | vs 基线 40.8% |
| Token 节省 | **45.9%** | Phase 2 vs Phase 1 |

**核心洞察**：
> Phase 2 用更少的 Token，产生了更好的结果

---

### 2.4 技能分类洞察

Phase 1 自动进化了 165 个技能。

**关键发现**：
> 大多数技能聚焦于**工具可靠性和错误恢复**，而非任务特定知识

| 用途 | 数量 | 来自实际失败 |
|------|------|-------------|
| 文件格式 I/O | 44 | 32/44 |
| 执行恢复 | 29 | 28/29 |
| 文档生成 | 26 | - |
| 质量保证 | 23 | - |
| 任务编排 | 17 | - |
| 领域工作流 | 13 | - |

**重要洞察**：
> Agent 的"智能"不只是领域知识，更是**在混乱现实中可靠执行的能力**

---

### 2.5 多层监控触发机制

进化不是随机的，而是由多层监控触发：

**1. 技能层**
- 应用率、完成率、回退率

**2. 工具调用层**
- 成功率、延迟、标记问题

**3. 代码执行层**
- 执行状态、错误模式

**级联触发**：
单个工具调用失效 → 触发所有依赖该工具的技能进化

---

### 2.6 实战案例：My Daily Monitor

**项目描述**：
- 零人工代码
- 60+ 技能从零进化
- 20+ 实时面板（监控进程、服务器、新闻、市场、邮件、日程）

**进化过程**：

| 阶段 | 发生的事 | 技能数 |
|------|----------|--------|
| 种子 | 分析开源 WorldMonitor | 6 |
| 脚手架 | 生成项目结构 | +8 |
| 构建 | 创建 20+ 面板 | +25 |
| 修复 | 自动修复错误 | +12 FIX |
| 进化 | 派生增强模式 | +15 DERIVED |
| 捕获 | 提取可复用模式 | +8 CAPTURED |

---

## 三、核心学习要点

### 3.1 工作流设计的黄金法则

**1. 规划与执行分离**
- ❌ 错误：扔 prompt → 开计划模式 → 修报错 → 循环
- ✅ 正确：深度研究 → 标注迭代 → 批准后机械执行

**2. 证据驱动开发**
- 每个阶段都有持久化输出文件
- Markdown 文件是人机共享的可变状态
- 计划文档成为真实的项目文档

**3. 标注迭代循环**
- 1-6 轮循环
- 精确位置的行内笔记
- 注入领域知识、纠正假设、否决方案

**4. 切片式实现**
- 大任务分解为可管理的 slices
- 每个 slice 有独立的 TDD 循环
- 自动生成 receipt（测试输出、git diff、spec 检查）

---

### 3.2 Agent 自进化的核心价值

**1. 不重复犯错**
- 失败模式被记录和修复
- 成功模式被提取和复用

**2. 跨 Agent 共享**
- 一个 Agent 的改进 → 所有 Agent 的升级
- 云端技能社区（公开/私有/团队共享）

**3. 成本降低**
- 46% Token 节省（Phase 2 vs Phase 1）
- 相似任务直接调用进化好的技能

**4. 质量提升**
- 4.2 倍收入提升
- 70.8% 质量提升（vs 基线 40.8%）

---

### 3.3 对仿生人项目的启示

**1. 记忆系统架构验证**
- ✅ 多层记忆体系（Layer 1/2/3）方向正确
- ✅ 情感驱动召回机制值得借鉴
- ✅ 失败经验的价值（类似 Hindsight Experience Replay）

**2. 工作流标准化**
- Research → Plan → Implement → Test
- 标注迭代循环
- 证据驱动的质量保证

**3. 自进化机制**
- AUTO-FIX：技能失效时自动修复
- AUTO-IMPROVE：成功模式优化
- AUTO-LEARN：从执行中提取新模式

**4. 技能管理**
- 跨会话持久化
- 版本控制和谱系追踪
- 云端共享和同步

---

### 3.4 可落地的最佳实践

**1. 工作流层面**
```bash
# 启动任务
/deep-work "Implement JWT-based authentication"

# 深度研究
/deep-research --scope=api,data

# 制定计划
/deep-plan

# 标注迭代（1-6 轮）
# 在编辑器中添加行内笔记
# 发回 Claude 更新 plan.md

# 批准后自动实现
type "approve"

# 自动测试和验证
# 自动生成报告
```

**2. 技能进化层面**
```bash
# 集成 OpenSpace
git clone https://github.com/HKUDS/OpenSpace.git
pip install -e .

# 配置 MCP
# 在 Agent 的 MCP 配置中添加 openspace-mcp

# 自动进化
# 系统自动监控、分析、触发进化
```

**3. 记忆系统层面**
- Layer 1: 情感工作记忆（< 1 小时短期缓冲）
- Layer 2: 情景记忆系统（混合检索：语义70% + 情感20% + 时间10%）
- Layer 3: 情感知识库（长期模式、人格模型）

---

## 四、下一步行动

### 4.1 短期（1-2 周）

**1. 验证 Claude Code 工作流**
- [ ] 安装 Deep Work Plugin
- [ ] 运行一个完整的 5-phase 工作流
- [ ] 体验标注迭代循环

**2. 测试 OpenSpace**
- [ ] 本地部署 OpenSpace
- [ ] 运行 My Daily Monitor 案例
- [ ] 分析技能进化过程

**3. 对比分析**
- [ ] 对比 OpenSpace vs Mem0 的记忆机制
- [ ] 对比 Deep Work Plugin vs 标注驱动工作流

---

### 4.2 中期（3-4 周）

**1. 集成到仿生人项目**
- [ ] 将 Research-Plan-Implement 工作流应用到架构设计
- [ ] 设计情感技能的进化机制
- [ ] 实现跨会话的技能持久化

**2. 记忆系统原型**
- [ ] 实现 Layer 1（情感工作记忆）
- [ ] 集成 Emotion2Vec
- [ ] 测试混合检索算法

**3. 工作流自动化**
- [ ] 开发标注迭代的自动化工具
- [ ] 实现质量门禁检查
- [ ] 建立技能版本控制系统

---

### 4.3 长期（2-3 个月）

**1. 完整的自进化系统**
- [ ] 多层监控触发机制
- [ ] AUTO-FIX/AUTO-IMPROVE/AUTO-LEARN 实现
- [ ] 云端技能社区集成

**2. 生产级部署**
- [ ] 性能优化（端到端 < 300ms）
- [ ] 安全机制（确认门控、防循环保护）
- [ ] 可观测性（监控、日志、追踪）

**3. 持续迭代**
- [ ] 收集实际使用数据
- [ ] 优化进化算法
- [ ] 扩展技能库

---

## 五、资源汇总

### 5.1 核心项目

| 项目 | 链接 | 用途 |
|------|------|------|
| Deep Work Plugin | https://github.com/Sungmin-Cho/claude-deep-work | 5-phase 工作流实现 |
| OpenSpace | https://github.com/HKUDS/OpenSpace | Agent 自进化引擎 |
| claude-research-plan-implement | https://github.com/teambrilliant/claude-research-plan-implement | 工作流框架（已归档） |

### 5.2 关键文章

| 文章 | 链接 | 核心价值 |
|------|------|---------|
| 我用 Claude Code 的 9 个月 | https://blog.csdn.net/weixin_48708052/article/details/158313864 | 标注驱动工作流实战 |
| Claude Code 逆向工程 | https://github.com/Yuyz0112/claude-code-reverse | 内部架构分析 |
| 4.2 倍收入提升的 Agent 自进化引擎 | https://mp.weixin.qq.com/s/SuLuEOwi3CxCINhy3xvvcA | OpenSpace 项目介绍 |

### 5.3 相关技术

| 技术 | 用途 | 状态 |
|------|------|------|
| Mem0 | 记忆系统 | 已调研 |
| Chroma | 向量存储 | 已集成 |
| Emotion2Vec | 语音情感识别 | 已调研 |
| Hindsight Experience Replay | 失败经验学习 | 已调研 |

---

## 六、核心洞察

### 6.1 工作流层面

> **规划与执行分离**是成功的关键

- 标注迭代循环注入人类判断
- Markdown 文件是人机共享的可变状态
- 证据驱动开发确保质量

### 6.2 记忆层面

> **不重复犯错**比**更聪明**更重要

- 46% Token 节省来自不重复推理
- 4.2 倍提升来自失败经验的积累
- 技能进化是持续改进的根本

### 6.3 架构层面

> **简单循环**胜过复杂系统

- Claude Code：`while(tool_call)` 无 DAGs
- OpenSpace：发现 → 应用 → 监控 → 分析 → 进化
- 简单机制 + 持续迭代 = 强大系统

---

**研究完成时间**：2026-04-06 09:05  
**下一步**：验证 Deep Work Plugin + OpenSpace 集成方案
