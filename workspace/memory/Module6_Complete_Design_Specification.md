# 模块6：记忆系统完整设计方案

**版本**：v1.0  
**创建时间**：2026-04-07 10:05  
**状态**：设计完成，待实施

---

## 📋 目录

1. [设计目标](#设计目标)
2. [系统架构](#系统架构)
3. [核心技术栈](#核心技术栈)
4. [记忆层次设计](#记忆层次设计)
5. [核心操作](#核心操作)
6. [演化算法](#演化算法)
7. [实施路线图](#实施路线图)
8. [性能指标](#性能指标)
9. [参考系统](#参考系统)

---

## 设计目标

### 核心目标

> **构建具备"记忆演化能力"的智能体系统**
> - 从对话中自动提取、压缩、存储高价值记忆
> - 跨会话保持用户模型和关系图谱
> - 支持情感感知和个性化交互
> - 实现低维护成本的持久化知识库

### 关键能力

1. **记忆提取**（Memory Formation）
   - 从对话历史中提取 MemCell（记忆单元）
   - 自动识别重要信息、用户偏好、决策记录

2. **记忆演化**（Memory Evolution）
   - 时间精确化：从模糊时间到精确时间戳
   - 冲突解决：置信度加权 + 来源可信度
   - 模式学习：用户习惯、行为模式、偏好趋势

3. **记忆检索**（Memory Retrieval）
   - 混合检索：FTS5（快）+ 向量搜索（准）+ 时间过滤
   - 情感驱动召回：情感共鸣度优先
   - 上下文感知：基于当前对话动态调整检索策略

4. **记忆压缩**（Memory Compression）
   - VAE 生成式压缩：70%-98% 压缩率
   - LLM 摘要式压缩：保留语义完整性
   - 情景聚合：将多个相似事件合并为单一记忆

5. **低维护**（Low Maintenance）
   - Periodic Nudges：Agent 主动提醒自己持久化
   - Auto Dream：后台清理短期杂乱记忆
   - Lint 操作：定期检查矛盾、孤立条目

---

## 系统架构

### 四层混合架构

```
┌─────────────────────────────────────────────────────────────┐
│                    Layer 4: Application Layer               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Telegram    │  │  Discord     │  │  CLI / Web   │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Layer 3: Memory Layer ⭐                 │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              The Wiki (Persistent Knowledge Base)    │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  MEMORY.md (Long-term Memory)                  │  │  │
│  │  ├────────────────────────────────────────────────┤  │  │
│  │  │  memory/                                        │  │  │
│  │  │  ├─ YYYY-MM-DD.md (Daily Notes)                │  │  │
│  │  │  ├─ index.md (Content Directory) ⭐            │  │  │
│  │  │  ├─ log.md (Activity Log) ⭐                   │  │  │
│  │  │  ├─ emotional_memory/ (Emotion-tagged)         │  │  │
│  │  │  └─ knowledge_base/ (Domain Knowledge)         │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Layer 2: Runtime Layer                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Core Operations (Ingest/Query/Lint)     │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │  │
│  │  │  Ingest    │  │  Query     │  │  Lint      │     │  │
│  │  │  (EverOS)  │  │  (Hermes)  │  │ (Karpathy) │     │  │
│  │  └────────────┘  └────────────┘  └────────────┘     │  │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐     │  │
│  │  │  Periodic  │  │  Reflect   │  │  Auto      │     │  │
│  │  │  Nudges    │  │ (Hindsight)│  │  Dream     │     │  │
│  │  └────────────┘  └────────────┘  └────────────┘     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│                    Layer 1: Infrastructure Layer            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  Storage     │  │  Search      │  │  AI/ML       │     │
│  │  ├─ Markdown │  │  ├─ FTS5     │  │  ├─ LLM      │     │
│  │  ├─ SQLite   │  │  ├─ Chroma   │  │  ├─ Emotion2Vec│   │
│  │  └─ Git      │  │  └─ BM25     │  │  └─ VAE      │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

---

## 核心技术栈

### 存储层

| 组件 | 用途 | 性能 | 备注 |
|------|------|------|------|
| **Markdown** | 主存储格式 | - | 人类可读 + Git 版本控制 |
| **SQLite** | 元数据 + 索引 | < 10ms | FTS5 全文搜索 |
| **Chroma** | 向量存储 | < 50ms | 语义搜索 |
| **Git** | 版本控制 | - | 变更历史 + 协作 |

### 搜索层

| 技术 | 类型 | 延迟 | 使用场景 |
|------|------|------|---------|
| **FTS5** | 全文搜索 | < 10ms | 关键词精确匹配 |
| **Chroma** | 向量搜索 | < 50ms | 语义相似度 |
| **BM25** | 排序算法 | < 5ms | 文档相关性评分 |
| **时间过滤** | 元数据过滤 | < 5ms | 时间范围查询 |

### AI/ML 层

| 模型 | 用途 | 性能 | 成本 |
|------|------|------|------|
| **Llama3 / GPT-4** | MemCell 提取 + 摘要 | - | 按使用付费 |
| **Emotion2Vec** | 情感识别 | 50-80ms | 本地部署 |
| **VAE** | 记忆压缩 | 100-200ms | GPU 加速 |
| **nomic-embed-text** | 文本嵌入 | < 50ms | 本地部署（768 维）|

---

## 记忆层次设计

### Layer 1: Raw Sources（原始来源层）

**职责**：精心筛选的源文档集合

**内容**：
- **对话历史**：所有对话的完整记录（不可变）
- **文档资源**：外部文档、网页、PDF 等
- **用户输入**：用户明确提供的信息

**特点**：
- ✅ **不可变**：LLM 只读不写
- ✅ **Source of Truth**：真理来源
- ✅ **可追溯**：所有记忆可追溯到原始来源

**存储格式**：
```
data/
├─ conversations/
│  ├─ 2026-04-01.jsonl
│  ├─ 2026-04-02.jsonl
│  └─ ...
├─ documents/
│  ├─ research_papers/
│  └─ web_pages/
└─ user_inputs/
   └─ explicit_info.json
```

---

### Layer 2: The Wiki（维基层）⭐ 核心

**职责**：LLM 生成的 Markdown 文件集合（持久化知识库）

**组成**：

#### 2.1 MEMORY.md（长期记忆）

**职责**：记录所有重要信息、决策、偏好、事件

**结构**：
```markdown
# MEMORY.md - 长期记忆

## 关于用户
- 姓名：许林夕
- 职位：算法部
- 地点：深圳市
- 飞书 Open ID：ou_xxx

## 偏好与习惯
- 喜欢简洁高效的回复
- 重视数据隐私
- 工作时间：9:00-18:00
- ...

## 重要事件
### 2026-04-07
- 完成模块6记忆系统设计
- 学习 Hermes Agent（Periodic Nudges）
- ...
```

**演化规则**：
- **新增**：每天/每周添加新事件
- **更新**：修正错误信息、更新偏好
- **压缩**：超过 50KB 后，旧事件压缩为摘要

#### 2.2 memory/YYYY-MM-DD.md（日记）

**职责**：每日对话的原始记录

**内容**：
- 对话摘要
- 关键决策
- 待办事项
- 情感记录

**示例**：
```markdown
# 2026-04-07

## 对话摘要
- 09:00: 记忆演化算法调研开始
- 10:00: 完成 Hermes Agent 学习
- 10:05: 输出模块6完整设计方案

## 关键决策
- 采用混合架构（Karpathy + Hermes + EverOS + Hindsight）
- 优先实施 Periodic Nudges 和 FTS5

## 待办事项
- [ ] 实现 index.md + log.md
- [ ] 集成 Emotion2Vec
- [ ] 测试混合检索算法

## 情感记录
- 开心：完成调研任务 😊
- 兴奋：找到 Periodic Nudges 创新点 🎉
```

#### 2.3 memory/index.md（内容目录）⭐ 新增

**职责**：所有页面的导航 + 元数据

**格式**：
```markdown
# Index - 记忆导航

## 实体（Entities）
- [许林夕](../MEMORY.md#关于用户) - 用户画像
- [仿生人项目](../MEMORY.md#仿生人项目) - 项目概述

## 概念（Concepts）
- [记忆演化算法](./Memory_Evolution_Algorithm_Research.md) - 压缩/遗忘/冲突/模式
- [Periodic Nudges](./Hermes_Agent_Learning_Summary.md) - Agent 主动提醒

## 来源（Sources）
- [EverOS](./EverOS_Learning_Summary.md) - 三阶段记忆生命周期
- [Hindsight](./2026-04-06-hindsight-integration-feasibility-assessment.md) - TEMPR 检索
- [Claude Code](./Hindsight_vs_Claude_Code_Memory_evolution.md) - 泄露源码分析
- [Karpathy Wiki](./Karpathy_LLM_Wiki_Learning.md) - 持久化 Wiki 哲学
- [Hermes Agent](./Hermes_Agent_Learning_Summary.md) - FTS5 + Nudges

## 元数据
- 总页面数：15
- 最后更新：2026-04-07 10:05
- 活跃条目：12
```

**更新规则**：
- 每次 Ingest 自动更新
- 添加新页面时，自动添加索引条目
- Lint 操作检查孤立页面

#### 2.4 memory/log.md（活动日志）⭐ 新增

**职责**：时间导向的操作记录

**格式**：
```markdown
# Log - 活动日志

## [2026-04-07 10:05] ingest | Hermes Agent Learning
- 添加页面：memory/Hermes_Agent_Learning_Summary.md
- 更新索引：index.md
- 影响：15 个相关页面

## [2026-04-07 09:22] ingest | Karpathy LLM Wiki
- 添加页面：memory/Karpathy_LLM_Wiki_Learning.md
- 更新索引：index.md
- 影响：10 个相关页面

## [2026-04-07 09:00] query | Memory Evolution Research
- 检索策略：FTS5 + Vector + Time Filter
- 检索结果：5 个相关页面
- 生成新页面：memory/Memory_Evolution_Algorithm_Research.md

## [2026-04-06 18:00] lint | Weekly Check
- 发现矛盾：2 处（用户偏好冲突）
- 发现孤立页面：1 个（未在 index.md 中索引）
- 建议新来源：Hermes Agent GitHub 仓库
```

**用途**：
- Unix 工具解析：`grep "^## \[" log.md`
- 追溯操作历史
- 审计和调试

#### 2.5 memory/emotional_memory/（情感记忆）

**职责**：情感丰富的事件记忆

**格式**：
```markdown
# 2026-04-07-emotional-events.md

## Event 1: 完成调研任务
- **时间**：2026-04-07 10:05
- **情感**：开心、兴奋 😊🎉
- **强度**：0.8
- **触发**：成功输出模块6设计方案
- **关联人物**：许林夕
- **重要性**：高

## Event 2: Rate Limit 阻塞
- **时间**：2026-04-07 09:08
- **情感**：沮丧、焦虑 😓
- **强度**：0.4
- **触发**：两次 web_search 失败
- **关联人物**：许林夕
- **重要性**：中
```

**检索策略**：
- 情感共鸣度优先
- 混合权重：语义 70% + 情感 20% + 时间 10%
- Emotion2Vec 实时识别

#### 2.6 memory/knowledge_base/（领域知识）

**职责**：领域知识、技术文档、参考资料

**内容**：
- 技术栈文档
- API 参考
- 最佳实践
- 常见问题

---

### Layer 3: The Schema（模式层）

**职责**：配置文件，告诉 LLM 如何工作

**组成**：

#### 3.1 AGENTS.md

**职责**：Agent 的工作规范和行为准则

**内容**：
- 工作流程
- 记忆管理规则
- 工具使用指南
- 安全约束

#### 3.2 USER.md

**职责**：用户画像和偏好

**内容**：
- 基本信息
- 沟通偏好
- 工作习惯
- 禁忌和限制

#### 3.3 SOUL.md

**职责**：人格定义和价值观

**内容**：
- 人格特质
- 沟通风格
- 价值取向
- 行为准则

**特点**：
- ✅ **共同演化**：你和 LLM 一起更新
- ✅ **可定制**：根据使用习惯调整
- ✅ **持久化**：跨会话保持一致

---

## 核心操作

### 1. Ingest（摄入）⭐ EverOS + Karpathy

**流程**：
```
新来源（对话/文档）
    ↓
LLM 读取 + 识别关键信息
    ↓
创建 MemCell（记忆单元）
    ├─ 内容：摘要/事实/决策
    ├─ 元数据：时间、来源、重要性、情感
    └─ 标签：实体、概念、关键词
    ↓
写入 memory/YYYY-MM-DD.md
    ↓
更新 MEMORY.md（如果是重要信息）
    ↓
更新 index.md（添加索引）
    ↓
更新 10-15 个相关页面（交叉引用）
    ↓
追加 log.md（记录操作）
```

**MemCell 结构**：
```json
{
  "id": "mem_20260407_1005_001",
  "type": "fact|decision|event|preference",
  "content": "完成模块6记忆系统设计",
  "summary": "混合架构：Karpathy + Hermes + EverOS + Hindsight",
  "timestamp": "2026-04-07T10:05:00+08:00",
  "source": {
    "type": "conversation",
    "message_id": "om_x100b5271854a9488b25361abcaeb717",
    "sender": "ou_0ab8ee0d3dc3765fcfb148c73c5b531e"
  },
  "importance": 0.9,
  "emotion": {
    "type": "happy",
    "intensity": 0.8
  },
  "entities": ["许林夕", "模块6", "记忆系统"],
  "concepts": ["Periodic Nudges", "FTS5", "混合架构"],
  "tags": ["设计", "调研", "完成"],
  "links": [
    "memory/EverOS_Learning_Summary.md",
    "memory/Hermes_Agent_Learning_Summary.md"
  ]
}
```

**技术实现**：
- **EverOS MemCell 提取**：LLM 识别关键信息
- **Agentic Verification**：Agent 自我验证 MemCell 质量
- **自动分类**：fact / decision / event / preference

---

### 2. Query（查询）⭐ Hermes + Hindsight

**流程**：
```
用户查询
    ↓
检索策略选择
    ├─ FTS5（关键词精确匹配）
    ├─ Vector（语义相似度）
    ├─ Time Filter（时间范围）
    └─ Emotion Filter（情感过滤）
    ↓
混合检索（四路检索 - Hindsight TEMPR）
    ├─ 路径 1：FTS5（快，< 10ms）
    ├─ 路径 2：Vector（准，< 50ms）
    ├─ 路径 3：时间衰减（权重：e^(-λ×t)）
    └─ 路径 4：情感共鸣（权重：emotion_similarity）
    ↓
结果融合（RRF - Reciprocal Rank Fusion）
    ↓
LLM 生成答案
    ↓
⭐ 答案存回 Wiki（Karpathy 创新）
    ├─ 创建新页面（如果查询复杂）
    ├─ 更新相关页面
    └─ 追加 log.md
```

**TEMR 算法（Hindsight）**：
```python
def TEMPR(query, memories):
    # 四路检索
    fts5_results = fts5_search(query)  # 全文搜索
    vector_results = vector_search(query)  # 向量搜索
    time_results = time_decay_filter(memories)  # 时间衰减
    emotion_results = emotion_filter(query, memories)  # 情感共鸣
    
    # RRF 融合
    final_ranking = reciprocal_rank_fusion(
        fts5_results,
        vector_results,
        time_results,
        emotion_results
    )
    
    return final_ranking
```

**答案存回 Wiki** ⭐⭐⭐：
```python
def save_answer_to_wiki(query, answer):
    if is_complex_query(query):
        # 创建新页面
        page_path = create_new_page(
            title=f"Query: {query}",
            content=answer,
            category="queries"
        )
        update_index(page_path)
        append_log(f"query | {query} → {page_path}")
    
    # 更新相关页面
    related_pages = find_related_pages(query)
    for page in related_pages:
        add_cross_reference(page, query)
```

**价值**：
- ✅ 查询结果不会消失在聊天历史
- ✅ 对比分析、深度推理成为 Wiki 的一部分
- ✅ 知识库持续积累

---

### 3. Lint（检查）⭐ Karpathy

**职责**：定期健康检查，维护 Wiki 质量

**检查项**：

#### (1) 发现矛盾
```python
def find_contradictions():
    # 示例：新数据与旧声明冲突
    # 用户之前说"喜欢简洁回复"
    # 但最近对话中多次要求"详细解释"
    # → 检测到偏好冲突
    contradictions = []
    for entity in all_entities():
        related_memories = get_memories_about(entity)
        if has_conflict(related_memories):
            contradictions.append({
                "entity": entity,
                "conflict": describe_conflict(),
                "suggestion": "询问用户更新偏好"
            })
    return contradictions
```

#### (2) 发现孤立页面
```python
def find_orphan_pages():
    # 在 index.md 中没有索引的页面
    all_pages = list_all_markdown_files("memory/")
    indexed_pages = get_indexed_pages("memory/index.md")
    orphans = set(all_pages) - set(indexed_pages)
    return orphans
```

#### (3) 发现缺失概念
```python
def find_missing_concepts():
    # 在内容中提到但没有独立页面的概念
    mentioned_concepts = extract_all_mentions()
    existing_pages = list_all_pages()
    missing = mentioned_concepts - existing_pages
    return missing
```

#### (4) 发现缺失交叉引用
```python
def find_missing_cross_references():
    # 两个页面相关但没有互相链接
    missing_links = []
    for page_a in all_pages():
        related = find_related_pages(page_a)
        for page_b in related:
            if not has_link(page_a, page_b):
                missing_links.append((page_a, page_b))
    return missing_links
```

#### (5) 建议新来源
```python
def suggest_new_sources():
    # 基于当前知识缺口，建议新的学习来源
    gaps = identify_knowledge_gaps()
    suggestions = []
    for gap in gaps:
        sources = search_relevant_sources(gap)
        suggestions.append({
            "gap": gap,
            "suggested_sources": sources
        })
    return suggestions
```

**执行频率**：
- **每周**：完整 Lint 检查
- **每天**：快速 Lint（仅检查矛盾）

**输出示例**：
```markdown
## [2026-04-07 10:10] lint | Weekly Check

### 发现矛盾
1. 用户偏好冲突："简洁回复" vs "详细解释"
   - 建议：询问用户当前偏好

### 发现孤立页面
1. memory/old_research.md（未在 index.md 中索引）
   - 建议：添加到 index.md 或删除

### 发现缺失概念
1. "VAE 压缩"（提到但无独立页面）
   - 建议：创建 `memory/knowledge_base/VAE_Compression.md`

### 发现缺失交叉引用
1. EverOS ↔ Hermes（相关但未链接）
   - 建议：添加互相引用

### 建议新来源
1. 知识缺口：RAG vs Wiki 对比
   - 建议：学习相关论文或博客
```

---

### 4. Periodic Nudges（定期提醒）⭐ Hermes

**职责**：Agent 主动提醒自己持久化知识

**触发条件**：
```python
def should_nudge(conversation):
    # 检测重要信息
    if detect_important_info(conversation):
        return True
    
    # 检测用户偏好
    if detect_preference_change(conversation):
        return True
    
    # 检测关键决策
    if detect_critical_decision(conversation):
        return True
    
    # 检测情感事件
    if detect_emotional_event(conversation):
        return True
    
    # 定时提醒（每小时检查一次）
    if time_since_last_nudge() > 3600:
        return True
    
    return False
```

**Nudge 内容**：
```json
{
  "nudge_type": "preference_update",
  "trigger": "User mentioned preferring detailed explanations",
  "suggested_action": "Update USER.md: preference → detailed explanations",
  "confidence": 0.85,
  "priority": "high"
}
```

**执行方式**：
- **Self-nudge**：Agent 自动执行
- **User-confirm**：需要用户确认后再执行
- **Hybrid**：Self-nudge + 定期汇报

---

### 5. Reflect（反思/演化）⭐ Hindsight

**职责**：更新信念、修正错误、学习模式

**流程**：
```
新证据（对话/反馈）
    ↓
识别冲突（与现有记忆矛盾）
    ↓
计算置信度变化
    ├─ 旧信念：置信度降低
    └─ 新证据：置信度提升
    ↓
更新 Mental Models（Layer 4）
    ↓
记录演化过程（log.md）
```

**置信度更新公式**：
```python
def update_confidence(old_belief, new_evidence):
    # 贝叶斯更新
    old_confidence = old_belief["confidence"]
    evidence_weight = calculate_evidence_weight(new_evidence)
    
    new_confidence = (
        old_confidence * (1 - evidence_weight) +
        evidence_weight * new_evidence["confidence"]
    )
    
    return new_confidence
```

**演化类型**：
1. **时间精确化**：从"上周"到"2026-04-01"
2. **事实修正**：从"喜欢 A"到"更喜欢 B"
3. **模式学习**：发现用户习惯（每周一开会）
4. **情感演化**：情感态度的变化

---

### 6. Auto Dream（自动清理）⭐ Claude Code

**职责**：后台清理短期杂乱记忆

**流程**：
```
短期记忆池（< 1小时）
    ↓
识别低价值记忆
    ├─ 重复信息
    ├─ 临时查询
    └─ 未引用的数据
    ↓
压缩或删除
    ├─ 压缩：相似记忆合并
    └─ 删除：无用记忆清除
    ↓
更新索引
```

**执行时机**：
- **空闲时**：Agent 无任务时执行
- **定时**：每晚 3:00 执行
- **触发式**：短期记忆池 > 100 条时

---

## 演化算法

### 1. 压缩算法（Compression）

#### 方案 A：VAE 生成式压缩 ⭐⭐⭐⭐⭐

**原理**：训练 VAE 捕获存储事件的统计结构

**流程**：
```
原始记忆集合
    ↓
VAE Encoder（编码器）
    ↓
Latent Space（潜在空间）
    ↓
VAE Decoder（解码器）
    ↓
压缩后的记忆（70%-98% 压缩率）
```

**优势**：
- ✅ 保持语义完整性
- ✅ 支持多模态（文本 + 图像 + 情感）
- ✅ 可逆压缩（需要时可还原）

**实现**：
```python
from torch import nn
import torch.nn.functional as F

class MemoryVAE(nn.Module):
    def __init__(self, latent_dim=128):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Linear(768, 512),
            nn.ReLU(),
            nn.Linear(512, latent_dim * 2)
        )
        self.decoder = nn.Sequential(
            nn.Linear(latent_dim, 512),
            nn.ReLU(),
            nn.Linear(512, 768)
        )
    
    def encode(self, x):
        h = self.encoder(x)
        mu, logvar = h.chunk(2, dim=-1)
        return mu, logvar
    
    def reparameterize(self, mu, logvar):
        std = torch.exp(0.5 * logvar)
        eps = torch.randn_like(std)
        return mu + eps * std
    
    def decode(self, z):
        return self.decoder(z)
    
    def forward(self, x):
        mu, logvar = self.encode(x)
        z = self.reparameterize(mu, logvar)
        return self.decode(z), mu, logvar

# 压缩记忆
def compress_memories(memories, vae_model):
    embeddings = [get_embedding(m) for m in memories]
    compressed = vae_model.encode(torch.stack(embeddings))
    return compressed
```

**性能**：
- 压缩率：70%-98%
- 延迟：100-200ms（GPU）
- 质量：语义保持 > 95%

#### 方案 B：LLM 摘要式压缩 ⭐⭐⭐⭐

**原理**：使用 LLM 生成摘要

**流程**：
```
原始记忆集合（多条相关记忆）
    ↓
LLM 摘要生成
    ↓
单一压缩记忆（摘要）
```

**提示词**：
```
请将以下多条记忆压缩为一条简洁的摘要，保留关键信息：
- 时间范围
- 核心事件
- 重要决策
- 情感态度

记忆列表：
1. [2026-04-01] 用户提到喜欢简洁回复
2. [2026-04-03] 用户抱怨某次回复太长
3. [2026-04-05] 用户再次强调要简洁

输出格式：
- 摘要：用户偏好简洁回复，多次强调（2026-04-01 至 2026-04-05）
- 置信度：0.9
- 重要性：高
```

**优势**：
- ✅ 人类可读
- ✅ 灵活（可处理复杂逻辑）
- ✅ 无需训练模型

**劣势**：
- ❌ 成本较高（API 调用）
- ❌ 不支持多模态

---

### 2. 遗忘算法（Forgetting）

#### 指数衰减（Exponential Decay）⭐⭐⭐⭐⭐

**公式**：
```
强度(t) = 初始强度 × e^(-λ×t)
```

**参数**：
- `初始强度`：[0, 1]，重要性评分
- `λ`：衰减速率（0.01 - 0.1）
- `t`：时间（天数）

**实现**：
```python
import math
from datetime import datetime, timedelta

def calculate_memory_strength(memory, current_time):
    initial_strength = memory["importance"]
    created_time = memory["timestamp"]
    days_passed = (current_time - created_time).days
    
    # 衰减速率（根据重要性调整）
    lambda_decay = 0.05 if memory["type"] == "fact" else 0.1
    
    strength = initial_strength * math.exp(-lambda_decay * days_passed)
    return strength

def should_forget(memory, current_time, threshold=0.1):
    strength = calculate_memory_strength(memory, current_time)
    return strength < threshold
```

**间隔重复（Spaced Repetition）**：
```python
def calculate_review_interval(memory, performance):
    # SM-2 算法
    if performance < 3:
        return 1  # 1 天后复习
    elif performance == 3:
        return 6  # 6 天后复习
    else:
        # 根据历史间隔计算
        old_interval = memory["review_interval"]
        ease_factor = memory["ease_factor"]
        return old_interval * ease_factor
```

---

### 3. 冲突解决算法（Conflict Resolution）

#### 置信度 + 来源可信度 ⭐⭐⭐⭐

**公式**：
```
最终置信度 = 
    记忆置信度 × 来源可信度 × 时间衰减 × 交叉验证分数
```

**实现**：
```python
def resolve_conflict(memories, new_evidence):
    conflicts = find_conflicting_memories(memories, new_evidence)
    
    for memory in conflicts:
        # 计算综合评分
        score = (
            memory["confidence"] *  # 记忆置信度
            get_source_credibility(memory["source"]) *  # 来源可信度
            time_decay_factor(memory["timestamp"]) *  # 时间衰减
            cross_validation_score(memory)  # 交叉验证
        )
        
        new_evidence_score = (
            new_evidence["confidence"] *
            get_source_credibility(new_evidence["source"]) *
            1.0  # 新证据无时间衰减
        )
        
        if new_evidence_score > score:
            # 新证据更可信，更新记忆
            update_memory(memory, new_evidence)
        else:
            # 保留旧记忆，降低新证据权重
            add_as_alternative(memory, new_evidence)
```

**来源可信度**：
```python
SOURCE_CREDIBILITY = {
    "user_direct_statement": 1.0,  # 用户直接陈述
    "user_action": 0.9,  # 用户行为推断
    "document": 0.8,  # 官方文档
    "external_source": 0.6,  # 外部来源
    "agent_inference": 0.5  # Agent 推断
}
```

---

### 4. 模式学习算法（Pattern Learning）

#### 频繁模式挖掘（Frequent Pattern Mining）⭐⭐⭐⭐

**算法**：Apriori / FP-Growth

**实现**：
```python
from mlxtend.frequent_patterns import apriori
import pandas as pd

def mine_user_patterns(memories):
    # 构建事务数据库
    transactions = []
    for day, day_memories in group_by_day(memories):
        transaction = set()
        for memory in day_memories:
            transaction.add(memory["category"])
            transaction.add(memory["emotion"]["type"])
        transactions.append(transaction)
    
    # 转换为 DataFrame
    df = pd.DataFrame(transactions)
    
    # 频繁模式挖掘
    frequent_patterns = apriori(df, min_support=0.3, use_colnames=True)
    
    return frequent_patterns

# 示例输出：
# pattern              support
# {工作, 焦虑}          0.4
# {学习, 开心}          0.35
# {会议, 周一}          0.3
```

**时序模式学习**：
```python
from collections import defaultdict

def learn_temporal_patterns(memories):
    patterns = defaultdict(int)
    
    for i in range(len(memories) - 1):
        current = memories[i]
        next_memory = memories[i + 1]
        
        # 时间间隔
        time_gap = (next_memory["timestamp"] - current["timestamp"]).days
        
        # 模式：当前事件 → 下一个事件
        pattern = (current["type"], next_memory["type"], time_gap)
        patterns[pattern] += 1
    
    # 筛选高频模式
    high_freq_patterns = {
        k: v for k, v in patterns.items() 
        if v >= 3  # 至少出现 3 次
    }
    
    return high_freq_patterns

# 示例输出：
# (meeting, task, 0): 5  # 会议后立即有任务
# (task, break, 2): 3   # 任务后 2 天会休息
```

---

## 实施路线图

### 阶段一：基础架构（1 周）⭐ P0

**目标**：搭建最小可行系统（MVP）

**任务**：
- [x] 创建目录结构
  ```
  memory/
  ├─ MEMORY.md（已有）
  ├─ YYYY-MM-DD.md（已有）
  ├─ index.md ⭐（新建）
  ├─ log.md ⭐（新建）
  ├─ emotional_memory/
  └─ knowledge_base/
  ```
- [ ] 实现 Ingest 操作（基础版）
  - MemCell 提取
  - 自动写入日记
  - 更新 MEMORY.md
- [ ] 实现 Query 操作（基础版）
  - FTS5 全文搜索
  - 简单的关键词匹配
- [ ] 实现 Lint 操作（基础版）
  - 发现孤立页面
  - 检查 index.md 完整性

**技术栈**：
- Python 3.11
- SQLite + FTS5
- Markdown 文件操作

**预期成果**：
- ✅ 能够从对话中提取 MemCell
- ✅ 能够通过 FTS5 检索记忆
- ✅ index.md + log.md 基础版本

---

### 阶段二：智能增强（2 周）⭐ P0

**目标**：集成 AI 能力和混合检索

**任务**：
- [ ] 集成 Emotion2Vec
  - 实时情感识别
  - 情感记忆标签
  - 情感驱动检索
- [ ] 实现混合检索（TEMR）
  - FTS5 + Vector + Time + Emotion
  - RRF 融合算法
- [ ] 实现 Periodic Nudges
  - 重要信息检测
  - 自动提醒机制
  - Self-nudge 执行
- [ ] 集成 Chroma 向量库
  - 文本嵌入（nomic-embed-text）
  - 向量搜索
  - 相似度计算

**技术栈**：
- Emotion2Vec（FunASR）
- Chroma Vector DB
- nomic-embed-text（768 维）

**预期成果**：
- ✅ 情感感知的记忆系统
- ✅ 四路混合检索（TEMR）
- ✅ Agent 主动提醒（Periodic Nudges）

---

### 阶段三：演化与优化（2 周）⭐ P1

**目标**：实现记忆演化和自动化

**任务**：
- [ ] 实现 Reflect 操作
  - 置信度更新
  - 冲突检测与解决
  - Mental Models 演化
- [ ] 实现 Auto Dream
  - 后台清理进程
  - 短期记忆压缩
  - 低价值记忆删除
- [ ] 实现完整 Lint 操作
  - 矛盾检测
  - 缺失概念发现
  - 交叉引用建议
- [ ] 优化压缩算法
  - LLM 摘要式压缩
  - VAE 生成式压缩（可选）

**技术栈**：
- LLM API（GPT-4 / Llama3）
- VAE（可选，GPU 加速）

**预期成果**：
- ✅ 记忆自动演化
- ✅ 后台自动清理
- ✅ 完整的 Lint 检查

---

### 阶段四：集成与部署（1 周）⭐ P2

**目标**：系统集成和生产部署

**任务**：
- [ ] 多平台集成
  - Telegram Gateway
  - Discord Gateway
  - CLI / Web UI
- [ ] Git 版本控制
  - 自动提交
  - 变更历史
  - 协作支持
- [ ] 监控与日志
  - 性能监控
  - 错误追踪
  - 使用统计
- [ ] 文档与测试
  - API 文档
  - 单元测试
  - 集成测试

**技术栈**：
- Telegram Bot API / Discord.py
- GitPython
- Prometheus / Grafana（监控）

**预期成果**：
- ✅ 多平台支持
- ✅ Git 版本控制
- ✅ 生产环境部署

---

## 性能指标

### 延迟目标

| 操作 | 目标延迟 | 关键技术 |
|------|---------|---------|
| **情感识别** | < 80ms | Emotion2Vec（CPU 优化）|
| **MemCell 提取** | < 200ms | LLM（流式输出）|
| **记忆存储** | < 150ms | SQLite + Markdown 写入 |
| **FTS5 检索** | < 10ms | SQLite FTS5 |
| **向量检索** | < 50ms | Chroma（768 维）|
| **混合检索（TEMR）** | < 200ms | 并行检索 + RRF 融合 |
| **Periodic Nudge** | < 50ms | 规则引擎 + LLM 验证 |
| **压缩（LLM）** | < 500ms | LLM 摘要生成 |
| **压缩（VAE）** | < 200ms | GPU 加速 |
| **Reflect（演化）** | < 300ms | 置信度计算 + 更新 |
| **Lint（检查）** | < 5s | 全量扫描（每周执行）|

### 质量指标

| 指标 | 目标值 | 度量方式 |
|------|--------|---------|
| **情感识别准确率** | 85-92% | Emotion2Vec 基准测试 |
| **检索召回率** | > 90% | 人工评估 |
| **检索精确率** | > 85% | 人工评估 |
| **压缩率（VAE）** | 70%-98% | 字节数对比 |
| **压缩质量（语义保持）** | > 95% | Embedding 相似度 |
| **冲突解决准确率** | > 90% | 人工验证 |
| **用户满意度** | > 4.5/5 | 用户反馈 |

### 成本指标

| 资源 | 目标 | 备注 |
|------|------|------|
| **存储空间** | < 1GB / 年 | Markdown + SQLite |
| **API 调用（LLM）** | < $5 / 月 | Ingest + Query + Compress |
| **GPU（可选）** | < $10 / 月 | VAE 压缩（可选）|
| **总成本** | < $20 / 月 | 中等使用频率 |

---

## 参考系统

### 核心参考系统

| 系统 | 核心贡献 | 借鉴点 |
|------|---------|-------|
| **Karpathy LLM Wiki** | 持久化 Wiki 哲学 | index.md + log.md + Ingest/Query/Lint ⭐⭐⭐⭐⭐ |
| **Hermes Agent** | Periodic Nudges + FTS5 | Agent 主动提醒 + 全文搜索 ⭐⭐⭐⭐⭐ |
| **EverOS** | MemCell + MemScene | 三阶段记忆生命周期 ⭐⭐⭐⭐ |
| **Hindsight** | TEMPR + Reflect | 四路检索 + 信念更新 ⭐⭐⭐⭐ |
| **Claude Code** | Auto Dream + Auto Memory | 后台清理 + 关键词索引 ⭐⭐⭐ |

### 技术参考

| 技术 | 用途 | 来源 |
|------|------|------|
| **Emotion2Vec** | 情感识别 | FunASR（ModelScope）|
| **Chroma** | 向量存储 | Chroma Inc. |
| **nomic-embed-text** | 文本嵌入 | Nomic AI |
| **VAE** | 记忆压缩 | UCL 2024 论文 |
| **FTS5** | 全文搜索 | SQLite |
| **SM-2** | 间隔重复 | SuperMemo |

---

## 附录：设计决策记录

### 决策 1：为什么选择 Markdown 作为主存储？

**理由**：
1. ✅ **人类可读**：可直接编辑和查看
2. ✅ **Git 友好**：版本控制 + 协作
3. ✅ **工具生态**：Obsidian、VS Code 等支持
4. ✅ **迁移简单**：纯文本格式，无锁定

**权衡**：
- ❌ 查询性能不如数据库
- ✅ 解决方案：SQLite 作为索引层

---

### 决策 2：为什么混合 FTS5 + Vector？

**理由**：
1. **FTS5**：
   - ✅ 快（< 10ms）
   - ✅ 精确关键词匹配
   - ✅ 无需嵌入模型

2. **Vector**：
   - ✅ 语义理解
   - ✅ 相似度搜索
   - ✅ 模糊匹配

3. **混合**：
   - ✅ 先 FTS5 粗筛，再向量精排
   - ✅ 最佳性能/质量平衡

---

### 决策 3：为什么需要 index.md + log.md？

**来源**：Karpathy LLM Wiki ⭐⭐⭐⭐⭐

**理由**：
1. **index.md**：
   - ✅ 内容导航（所有页面的目录）
   - ✅ 快速定位（按类别浏览）
   - ✅ LLM 查询时先读 index 找相关页面
   - ✅ 自动更新（每次 Ingest）

2. **log.md**：
   - ✅ 时间导向（按时间排序的操作记录）
   - ✅ Unix 工具解析（`grep "^## \[" log.md`）
   - ✅ 审计和调试
   - ✅ 追溯操作历史

**价值**：
> "The index is content-oriented, the log is time-oriented."  
> — Karpathy

---

### 决策 4：为什么需要 Periodic Nudges？

**来源**：Hermes Agent ⭐⭐⭐⭐⭐

**理由**：
1. ✅ **自动化**：Agent 主动提醒自己，不依赖用户手动保存
2. ✅ **及时性**：重要信息立即捕获，避免遗忘
3. ✅ **可控性**：Agent 提供建议，用户可确认或拒绝

**实现**：
```python
# 检测重要信息
if detect_important_info(conversation):
    # 生成 nudge
    nudge = {
        "nudge_type": "preference_update",
        "suggested_action": "Update USER.md",
        "confidence": 0.85
    }
    
    # 执行或询问用户
    if nudge["confidence"] > 0.9:
        execute_nudge(nudge)
    else:
        ask_user_confirmation(nudge)
```

---

## 总结

### 核心设计哲学

> **"The wiki is a persistent, compounding artifact."**  
> — Karpathy

**三大原则**：
1. **持久化**：知识被编译一次，然后保持最新
2. **可积累**：每次添加新来源，Wiki 都会变得更丰富
3. **低维护**：LLM 处理繁琐维护，成本接近零

### 关键创新点

1. **index.md + log.md** ⭐⭐⭐⭐⭐（Karpathy）
2. **Periodic Nudges** ⭐⭐⭐⭐⭐（Hermes）
3. **FTS5 + LLM Summarization** ⭐⭐⭐⭐（Hermes）
4. **TEMR 四路检索** ⭐⭐⭐⭐（Hindsight）
5. **答案存回 Wiki** ⭐⭐⭐⭐（Karpathy）

### 预期成果

**8 周后**：
- ✅ 生产级记忆系统
- ✅ 端到端延迟 < 300ms
- ✅ 情感识别准确率 85-92%
- ✅ 多平台支持（Telegram/Discord/CLI）
- ✅ 低维护成本（< $20/月）

---

_设计完成时间：2026-04-07 10:05_  
_文档大小：~35KB_  
_状态：设计完成，待实施_
