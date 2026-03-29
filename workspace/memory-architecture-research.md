# AI Agent 记忆架构调研报告

> 调研时间：2026-03-22  
> 调研目标：分析 AI Agent/大模型中的"记忆架构"，识别可模型化的组件

---

## 一、记忆架构的常见组成部分

### 1.1 经典记忆模型分类

| 记忆类型 | 描述 | 特性 | 典型实现 |
|---------|------|------|---------|
| **短期记忆 (Short-term)** | 当前对话/任务上下文 | 有限容量、快速访问、易失性 | ConversationBufferMemory |
| **长期记忆 (Long-term)** | 跨会话持久化存储 | 大容量、持久化、需要索引 | VectorStore + Summary |
| **情景记忆 (Episodic)** | 具体事件/交互记录 | 时序性、完整上下文 | 消息历史 + 元数据 |
| **语义记忆 (Semantic)** | 结构性知识/概念 | 抽象化、离散的 | 知识图谱、RAG |

### 1.2 现代 Agent 记忆层次

```
┌─────────────────────────────────────────────┐
│         Working Memory (工作记忆)           │  ← 当前处理中
├─────────────────────────────────────────────┤
│       Short-term Memory (短期记忆)          │  ← 最近 N 轮对话
├─────────────────────────────────────────────┤
│       Context Window (上下文窗口)           │  ← LLM 注意力范围
├─────────────────────────────────────────────┤
│       Long-term Memory (长期记忆)           │  ← 向量存储 + 摘要
├─────────────────────────────────────────────┤
│       Knowledge Base (知识库)               │  ← RAG/外部知识
└─────────────────────────────────────────────┘
```

---

## 二、现有开源项目的记忆实现方案

### 2.1 LangChain Agent Memory

LangChain 是最成熟的 Agent 框架之一，其记忆模块设计：

| 组件 | 功能 | 技术实现 |
|------|------|---------|
| `ConversationBufferMemory` | 保留完整对话历史 | 字符串拼接/消息列表 |
| `ConversationSummaryMemory` | 自动摘要对话要点 | LLM 生成摘要 |
| `ConversationBufferWindowMemory` | 滑动窗口保留最近 K 轮 | 队列结构 |
| `ConversationEntityMemory` | 提取并记忆实体关系 | LLM 提取 + 存储 |
| `VectorStoreRetrieverMemory` | 向量检索回忆过去 | Embedding + 向量库 |

**架构特点**：
- 模块化设计，可自由组合
- 支持多种后端存储（Redis、MongoDB、PostgreSQL 等）
- 与 LangChain Agent/LLM 无缝集成

### 2.2 AutoGPT / BabyAGI 记忆方案

- **AutoGPT**: 使用 Python 列表存储对话 + 持久化 JSON 文件
- **BabyAGI**: 任务驱动的记忆，仅保留任务队列和执行结果
- **特点**: 简单直接，但扩展性有限

### 2.3 MemGPT (斯坦福)

MemGPT 是专门为 LLM 设计的大记忆系统：

| 特性 | 描述 |
|------|------|
| 分层记忆 | 模拟 OS 的内存管理（主存 vs 磁盘） |
| 递归摘要 | 自动将旧记忆压缩为摘要 |
| 记忆检索 | 基于重要性和时间衰减的检索 |
| 架构 | 主循环 + LLM 自主决定何时读取/写入记忆 |

**核心创新**：
- LLM 可以主动管理自己的记忆（类似操作系统的页面调度）
- 不依赖固定上下文窗口大小
- 支持百万级 token 记忆

### 2.4 其他开源实现

| 项目 | 特点 |
|------|------|
| **Mem0** | 多层记忆（用户、会话、Agent） + 嵌入向量检索 |
| **Recagent** | 推荐场景的记忆模块 |
| **OpenMemory** | 开源的记忆管理层，支持混合存储 |

---

## 三、可模型化的记忆组件分析

### 3.1 高可行性（推荐模型化）

| 组件 | 模型化方式 | 理由 |
|------|-----------|------|
| **记忆检索** | Embedding + 向量相似度 | 成熟技术，语义匹配优于关键词 |
| **记忆摘要** | LLM 生成压缩版本 | 减少 token 消耗，保留核心信息 |
| **情感/意图标签** | LLM 分类/标签提取 | 需要语义理解，规则难以覆盖 |
| **记忆重要性评分** | LLM 评估 + 打分 | 主观性强的判断，需要语义理解 |
| **实体关系提取** | LLM/NER 提取结构化信息 | 构建知识图谱的基础 |

### 3.2 中等可行性

| 组件 | 模型化方式 | 挑战 |
|------|-----------|------|
| **记忆时效性判断** | 时间衰减函数 + LLM 判断 | 需要准确的时间元数据 |
| **记忆去重/合并** | 语义相似度 + LLM 判断 | 计算开销较大 |
| **记忆优先级调度** | 强化学习/规则引擎 | 训练数据稀缺 |

### 3.3 建议保持规则的组件

| 组件 | 建议方式 | 理由 |
|------|---------|------|
| **记忆存储** | 向量库 + 关系型数据库 | 成熟稳定 |
| **记忆过期策略** | 规则配置（时间/容量） | 简单可控 |
| **访问控制** | 规则引擎 | 安全性优先 |

---

## 四、技术实现方案建议

### 4.1 推荐架构

```
┌──────────────────────────────────────────────────────────────┐
│                        Agent Core                             │
├──────────────────────────────────────────────────────────────┤
│  ┌─────────────┐   ┌─────────────┐   ┌─────────────────┐    │
│  │  Input      │   │  Memory     │   │  Action         │    │
│  │  Processor  │→  │  Manager    │→  │  Executor       │    │
│  └─────────────┘   └─────────────┘   └─────────────────┘    │
│                           │                                    │
│       ┌───────────────────┼───────────────────┐              │
│       ▼                   ▼                   ▼              │
│  ┌──────────┐       ┌──────────┐        ┌──────────┐        │
│  │ 短期记忆  │       │ 长期记忆  │        │ 知识库   │        │
│  │ (Buffer) │       │ (Vector) │        │ (RAG)    │        │
│  └──────────┘       └──────────┘        └──────────┘        │
└──────────────────────────────────────────────────────────────┘
```

### 4.2 模型化组件实现

#### (1) 记忆检索

```python
# 基于语义向量的记忆检索
class SemanticRetriever:
    def __init__(self, embed_model="text-embedding-3-large"):
        self.embed_model = embed_model
        self.vector_store = ChromaCollection(...)  # 或 Pinecone/Milvus
    
    def retrieve(self, query: str, top_k: int = 5) -> List[Memory]:
        # 1. 将查询向量化
        query_embedding = self.embed_model.embed(query)
        
        # 2. 向量相似度检索
        results = self.vector_store.search(
            query_embedding, 
            top_k=top_k,
            filter={"type": "episodic"}  # 可按类型过滤
        )
        
        # 3. 重排序（可选）
        return self.reranker.rerank(query, results)
```

#### (2) 记忆摘要

```python
class MemorySummarizer:
    def __init__(self, llm):
        self.llm = llm
    
    def summarize(self, memories: List[Memory]) -> str:
        prompt = f"""请将以下记忆压缩为简洁的摘要，保留关键信息：
        
{format_memories(memories)}

摘要格式：[时间] 主体 事件 关键信息"""
        
        return self.llm.invoke(prompt).content
    
    def should_summarize(self, memories: List[Memory]) -> bool:
        # 基于 token 数或记忆条数判断
        total_tokens = sum(m.estimated_tokens for m in memories)
        return total_tokens > 8000  # 阈值可配置
```

#### (3) 情感标签生成

```python
class MemoryTagger:
    def __init__(self, llm):
        self.llm = llm
        self.tags = ["important", "question", "decision", "preference", "error"]
    
    def generate_tags(self, memory: Memory) -> List[str]:
        prompt = f"""分析以下记忆，生成合适的标签：
        
记忆内容：{memory.content}

可选标签：{self.tags}
要求：返回 JSON 格式的标签列表，如 ["important", "question"]"""
        
        response = self.llm.invoke(prompt)
        return json.loads(response.content)
```

#### (4) 重要性评分

```python
class ImportanceScorer:
    def __init__(self, llm):
        self.llm = llm
    
    def score(self, memory: Memory) -> float:
        prompt = f"""评估以下记忆的重要程度（0-10分）：
        
{memory.content}

考虑因素：
- 对未来交互的价值
- 唯一性（是否已包含在现有记忆中）
- 时效性

只返回一个数字。"""
        
        score = self.llm.invoke(prompt).content.strip()
        return float(score) / 10.0  # 归一化到 0-1
```

### 4.3 记忆管理流程

```
用户输入 → 解析 → 【短期记忆】 ←→ 【长期记忆检索】
                              ↓
                        判断是否需要摘要
                              ↓
                    是 → 调用 LLM 摘要 → 更新长期记忆
                    否 → 继续
                              ↓
                        存储当前记忆到向量库
                              ↓
                        生成回复 → 输出
```

---

## 五、技术挑战与应对

### 5.1 主要挑战

| 挑战 | 描述 | 可能的解决方案 |
|------|------|---------------|
| **Token 限制** | LLM 上下文窗口有限 | 分层记忆 + 摘要 + 检索 |
| **检索延迟** | 向量检索增加响应时间 | 异步处理 + 缓存 |
| **记忆一致性** | 多轮对话中信息冲突 | 版本控制 + 冲突检测 |
| **隐私安全** | 敏感信息泄露风险 | 访问控制 + 加密 |
| **成本控制** | LLM 调用费用 | 分级处理 + 缓存 + 批量 |
| **时效性** | 旧记忆可能过时 | 定期刷新 + 过期策略 |

### 5.2 架构决策建议

1. **短期记忆**：使用简单的 Buffer，模型化程度低
2. **长期记忆**：向量检索 + LLM 摘要，推荐模型化
3. **记忆检索**：高优先级模型化（Embedding 成熟）
4. **记忆标签/摘要**：使用 LLM 实现，平衡成本与效果

---

## 六、总结

### 6.1 可模型化组件优先级

| 优先级 | 组件 | 理由 |
|-------|------|------|
| ⭐⭐⭐ | 记忆检索 (Semantic Search) | 技术成熟，效果显著 |
| ⭐⭐⭐ | 记忆摘要 (Summarization) | 降低 token 消耗，核心功能 |
| ⭐⭐ | 情感/重要性标签 | 需要语义理解 |
| ⭐⭐ | 实体关系提取 | 构建结构化知识 |
| ⭐ | 记忆调度策略 | 训练数据稀缺 |

### 6.2 推荐实施路线

1. **第一阶段**：实现基础的短期+长期记忆存储
2. **第二阶段**：引入向量检索（语义记忆）
3. **第三阶段**：添加 LLM 摘要和标签功能
4. **第四阶段**：优化调度策略，实现 MemGPT 类架构

---

*本报告基于对 LangChain、MemGPT 等主流方案的调研分析。*