# Claude Code 记忆机制深度调研报告

> 调研时间：2026-04-02  
> 调研目标：深入理解 Claude Code 的记忆系统架构，为本地 memory 系统提供参考

---

## 一、核心设计理念

### 1.1 设计目标
- **解决上下文限制**：应对长对话或复杂任务中上下文窗口有限的问题
- **跨会话知识积累**：支持不同会话间的记忆持久化，避免重复信息输入
- **分层记忆管理**：针对不同时间尺度（会话内、跨会话、Agent级）设计记忆子系统

### 1.2 三大核心价值
1. **持久化存储**：跨会话、跨项目保留信息
2. **智能召回**：基于语义而非关键词的记忆检索
3. **自动压缩**：将大量上下文压缩为高密度记忆片段（如 5000 tokens → 200 tokens）

---

## 二、记忆系统架构

### 2.1 三层记忆子系统

| 子系统           | 作用域         | 触发方式                          | 核心文件/路径                              |
|------------------|----------------|-----------------------------------|--------------------------------------------|
| **Auto Memory**  | 跨会话持久化   | 系统 Prompt 构建 + 查询时智能召回 | `src/memdir/`<br>`~/.claude/projects/<项目>/memory/MEMORY.md` |
| **Extract Memories** | 跨会话持久化 | Query Loop 结束时后台 Fork 进程   | `src/services/extractMemories/`            |
| **会话内记忆**   | 单次会话上下文 | 实时交互中动态维护               | -                                          |

### 2.2 扩展层次（部分实现）

1. **Agent 级记忆**：跨 Agent 共享经验，支持多智能体协作
2. **工作记忆（Working Memory）**：当前活跃的任务上下文，实时更新
3. **归档记忆（Archive Memory）**：磁盘存储的历史完整记录，可快速调用

### 2.3 核心文件结构

```
~/.claude/projects/<project-path>/
├── memory/
│   ├── MEMORY.md           # 主记忆文件
│   ├── index.json          # 索引文件
│   └── *.md                # 其他记忆片段
├── CLAUDE.md              # 规则与指令（Git 跟踪）
└── CLAUDE.local.md        # 私人配置（Git 忽略）
```

---

## 三、关键技术实现

### 3.1 存储机制

**Markdown 文件存储**
- 纯文本 Markdown 格式，易于版本控制和人工审查
- 按项目隔离，避免冲突
- 支持手动编辑和自动生成

**MCP 协议（Model Context Protocol）**
- 标准化接口，确保与 Claude Desktop/Code 无缝集成
- 支持多种存储后端（SQLite、Neo4j、LanceDB、pgvector）

### 3.2 检索机制

**语义搜索**
- 基于向量嵌入（Ollama `nomic-embed-text`、Voyage AI）
- 混合评分：70% 余弦相似度 + 30% BM25 关键词搜索
- 返回结果包含文件路径和行号

**自动索引**
- 代码库文件自动索引
- 历史会话记录提取（JSONL → Markdown）
- 技能效果追踪

### 3.3 记忆生命周期

```
SessionStart → 注入记忆
    ↓
UserPromptSubmit → 检索相关记忆
    ↓
ToolExecution → 记录关键操作
    ↓
SessionEnd → 提取并压缩记忆
```

---

## 四、开源项目与工具

### 4.1 官方/社区项目

| 项目名称 | 开发者 | 核心特性 | 技术栈 |
|---------|--------|---------|--------|
| **claude-code-agentic-semantic-memory-system-mcp** | tristan-mcinnis | MCP 服务器，持久化语义记忆 | MCP |
| **claude-code-semantic-memory** | zacdcook | 历史会话提取，自动注入上下文 | Python |
| **codex-memory** | crates.io | 三级存储（Working/Warm/Cold） | pgvector, MCP |
| **claude-mem** | vm-wylbur | 项目级组织，Ollama 嵌入 | Ollama, SQLite |
| **cortex-claude** | robertogogoni | 自动提取与回忆，复合学习（LADS） | Native Plugin |
| **sqlite-memory-mcp** | npmjs.com | SQLite + FTS5，跨项目共享 | SQLite, MCP |
| **@indokq/memory-mcp** | npmjs.com | LanceDB + Voyage AI，代码库搜索 | LanceDB, Voyage AI |
| **claude-code-memory** | ViralV00d00 | Neo4j 知识图谱，关系映射 | Neo4j |
| **pmem-project-memory-tool** | avanrossum | 本地 RAG 索引，无外部 API | RAG |

### 4.2 Mem0 项目

**核心特性**
- 开源通用记忆层，专为 AI 应用设计
- 多粒度记忆管理（User/Session/Agent 三级）
- LOCOMO 基准测试比 OpenAI Memory 高 26% 准确率
- Token 用量降低 90%，响应速度提升 91%

**技术栈**
- Python/TypeScript/JavaScript SDK
- 云托管 + 本地部署双模式
- 默认使用 Chroma 向量数据库
- 本地存储为 `.sqlite3` 文件

**GitHub 仓库**
- 主仓库：[mem0ai/mem0](https://github.com/mem0ai/mem0)
- MCP 服务器：[mem0ai/mem0-mcp](https://github.com/mem0ai/mem0-mcp)
- npm 包：[@pinkpixel/mem0-mcp](https://www.npmjs.com/package/@pinkpixel/mem0-mcp)

---

## 五、如何构建自定义记忆系统

### 5.1 技术选型建议

**存储层**
- **轻量级**：SQLite + FTS5（全文搜索）
- **向量搜索**：LanceDB、pgvector、Chroma
- **知识图谱**：Neo4j（关系型记忆）

**嵌入模型**
- **本地部署**：Ollama `nomic-embed-text`
- **云服务**：Voyage AI、OpenAI Embeddings

**协议与接口**
- **MCP 协议**：标准化接口，兼容多平台
- **REST API**：轻量级服务端

### 5.2 实施步骤

#### 步骤 1：搭建 MCP 服务

```bash
# 安装依赖
pip install mem0ai  # 或使用 memory-mcp

# 初始化数据库
python scripts/index.py

# 启动服务
python -m memory_mcp.server
```

#### 步骤 2：配置 Claude Code

创建 `.mcp.json` 或修改 `~/.claude/settings.json`：

```json
{
  "mcpServers": [
    {
      "name": "memory-mcp",
      "command": "python -m memory_mcp.server",
      "args": []
    }
  ]
}
```

#### 步骤 3：集成到开发工具

**Claude Desktop**
```bash
python install.py --claude-desktop
```

**Cursor IDE**
```json
// ~/.cursor/mcp.json
{
  "mcpServers": [
    {"name": "memory-mcp", "command": "python -m memory_mcp.server"}
  ]
}
```

### 5.3 本地部署 Mem0

**基础安装**
```bash
pip install mem0ai
```

**配置本地服务器**
```toml
[mem0]
enabled = true
host = "http://localhost:8000"
# 无需 API key
```

**MCP 服务器部署**
```bash
npm install -g @pinkpixel/mem0-mcp
# 或源码部署
git clone https://github.com/pinkpixel-dev/mem0-mcp
cd mem0-mcp
npm install && npm run build
```

**启动 UI（可选）**
```bash
cd ui && pnpm install && pnpm dev
# 访问 http://localhost:3000
```

---

## 六、最佳实践与设计模式

### 6.1 分层存储策略

```
工作记忆（Working） → 温记忆（Warm） → 冷记忆（Cold）
   ↓ 实时访问           ↓ 定期归档         ↓ 长期存储
   ↓ 高性能             ↓ 中等性能         ↓ 低成本
```

### 6.2 记忆压缩算法

**输入**：5000 tokens 会话上下文  
**处理**：
1. 提取关键决策和上下文
2. 识别重要实体和关系
3. 压缩为结构化摘要

**输出**：200 tokens 高密度记忆片段

### 6.3 智能召回机制

**混合检索**
- 70% 语义相似度（向量搜索）
- 30% 关键词匹配（BM25）
- 按时间衰减权重

**上下文注入**
- SessionStart：注入项目级记忆
- UserPromptSubmit：检索相关记忆
- ToolExecution：记录操作上下文

---

## 七、应用场景与优化建议

### 7.1 适用场景

1. **长期项目开发**
   - 保留技术决策和架构演变
   - 跨会话上下文连续性
   - 团队知识共享

2. **个性化 AI 助手**
   - 用户偏好学习
   - 身份信息记忆
   - 交互习惯适应

3. **复杂任务编排**
   - 多步骤任务跟踪
   - 中间结果缓存
   - 错误恢复机制

### 7.2 性能优化

**存储优化**
- 分层存储降低复杂度（O(N²) → O(N)）
- 定期归档冷数据
- 索引优化（FTS5、向量索引）

**检索优化**
- 混合检索提升准确率
- 缓存热点记忆
- 并行查询加速

**资源管理**
- 监控本地资源使用
- 限制最大记忆容量
- 定期清理过期记忆

---

## 八、与现有系统集成

### 8.1 与 OpenClaw 的集成方案

**技术栈选择**
- **存储**：SQLite + Chroma（向量搜索）
- **嵌入**：Ollama `nomic-embed-text`（本地）
- **协议**：MCP 标准

**集成步骤**
1. 部署 MCP 记忆服务
2. 配置 OpenClaw 连接 MCP
3. 迁移现有 MEMORY.md 到新系统
4. 测试跨会话记忆检索

### 8.2 数据迁移策略

**从云端 Mem0 到本地**
1. 导出云端记忆数据
2. 转换为 Markdown 格式
3. 导入本地 SQLite 数据库
4. 建立向量索引

**保持向后兼容**
- 保留 MEMORY.md 文件作为备份
- 支持从 Markdown 导入
- 提供数据同步工具

---

## 九、关键学习资源

### 9.1 GitHub 仓库

**核心项目**
- [mem0ai/mem0](https://github.com/mem0ai/mem0) - Mem0 主仓库
- [mem0ai/mem0-mcp](https://github.com/mem0ai/mem0-mcp) - MCP 服务器
- [pinkpixel-dev/mem0-mcp](https://github.com/pinkpixel-dev/mem0-mcp) - npm 包

**社区实现**
- [tristan-mcinnis/claude-code-agentic-semantic-memory-system-mcp](https://github.com/tristan-mcinnis/claude-code-agentic-semantic-memory-system-mcp)
- [zacdcook/claude-code-semantic-memory](https://github.com/zacdcook/claude-code-semantic-memory)

### 9.2 文档与教程

**官方文档**
- [Mem0 Documentation](https://docs.mem0.ai/)
- [MCP Protocol Specification](https://modelcontextprotocol.io/)
- [Claude Code Memory Guide](https://docs.anthropic.com/claude/docs/memory)

**社区资源**
- [Mem0 Local Setup Guide](https://github.com/marctjones/idlergear/wiki/Mem0-Local-Setup)
- [Building Custom Memory Systems](https://github.com/avanrossum/pmem-project-memory-tool)

---

## 十、下一步行动计划

### 10.1 短期任务（本周）

1. **环境准备**
   - [ ] 安装 Mem0 本地环境
   - [ ] 配置 Ollama 嵌入模型
   - [ ] 搭建 MCP 服务器

2. **原型验证**
   - [ ] 测试基本记忆存储和检索
   - [ ] 验证跨会话持久化
   - [ ] 评估性能和准确率

### 10.2 中期任务（本月）

1. **系统集成**
   - [ ] 与 OpenClaw 集成
   - [ ] 迁移现有 MEMORY.md
   - [ ] 建立数据同步机制

2. **功能增强**
   - [ ] 实现分层存储
   - [ ] 优化检索算法
   - [ ] 添加记忆压缩

### 10.3 长期规划

1. **性能优化**
   - [ ] 分布式存储
   - [ ] 智能缓存
   - [ ] 自动归档

2. **功能扩展**
   - [ ] 多模态记忆（图像、音频）
   - [ ] 协作记忆（团队共享）
   - [ ] 记忆分析和可视化

---

## 十一、总结

Claude Code 的记忆系统通过**分层架构、语义检索、自动压缩与持久化存储**，有效解决了 AI 在长周期任务中的上下文管理问题。其核心设计理念包括：

1. **Markdown 文件存储**：简单可靠，易于版本控制
2. **MCP 协议标准化**：确保跨平台兼容性
3. **混合检索机制**：结合语义和关键词搜索
4. **分层存储策略**：平衡性能和成本

对于本地 memory 系统的构建，建议：
- **技术栈**：SQLite + Chroma + Ollama + MCP
- **部署方式**：先本地测试，再集成到生产环境
- **数据迁移**：保留向后兼容，逐步迁移
- **性能优化**：分层存储 + 智能缓存 + 定期归档

通过本次调研，我们已经掌握了 Claude Code 记忆系统的核心原理和实现方法，可以为本地 memory 系统的设计和实施提供有力参考。

---

_调研完成时间：2026-04-02_  
_下次更新：根据原型验证结果调整方案_
