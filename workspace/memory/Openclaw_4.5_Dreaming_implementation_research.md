# OpenClaw 4.5 Dreaming（梦境记忆）实现方式调研报告

调研时间：2026-04-07 22:00
调研目的：深入理解 OpenClaw 4.5 的 Dreaming 记忆进化系统
关键词：OpenClaw, Dreaming, 三阶段协作模型, 记忆晋升, 六维评分

---

## 📋 执行摘要

OpenClaw v2026.4.5 引入了**实验性的记忆巩固机制** —— **Dreaming（梦境）**，模拟人类睡眠的三个阶段，在后台自动将短期记忆中的强信号晋升为长期记忆。

**核心价值**：解决传统 AI Agent 的"失忆"痛点，通过自动化记忆晋升，只保留真正重要的内容。

---

## 🎯 核心问题

### 传统 AI Agent 的痛点

❌ **手动整理记忆太累**：需要用户手动告诉 AI 记住某些内容  
❌ **噪音太多**：什么都被记住，MEMORY.md 堆满零散片段  
❌ **不可解释**：不知道 AI 为什么记住/没记住某条  
❌ **上下文丢失**：对话压缩后重要信息消失  

### Dreaming 的解决方案

✅ **后台自动晋升**：AI 在"睡梦"中自动完成记忆整理  
✅ **六维评分 + 三重门槛**：只留真正重要的精华  
✅ **DREAMS.md 完整记录**：可审查、可解释  
✅ **防止上下文丢失**：在压缩前自动保存重要信息  

---

## 🏗 架构设计

### 三阶段协作模型

Dreaming 系统将记忆提取分为三个协作阶段，模拟人类睡眠周期：

```
┌─────────────────────────────────────────────────────────────┐
│                    Dreaming 三阶段协作模型                    │
├─────────────────────────────────────────────────────────────┤
│  Light Phase（浅睡阶段）：整理素材                      │
│  ├─ 摄入近期的 memory/YYYY-MM-DD.md 内容                │
│  ├─ 去重、暂存候选行                                    │
│  ├─ 记录强化信号                                        │
│  └─ ❌ 不写入 MEMORY.md，只做整理                        │
├─────────────────────────────────────────────────────────────┤
│  REM Phase（快速眼动阶段）：提取模式 ⭐                  │
│  ├─ 从短期痕迹中提取主题和模式                          │
│  ├─ 生成反思摘要                                        │
│  ├─ 记录 REM 强化信号                                   │
│  └─ ❌ 不写入 MEMORY.md，只做反思                        │
├─────────────────────────────────────────────────────────────┤
│  Deep Phase（深睡阶段）：晋升记忆 ⭐⭐⭐                │
│  ├─ 对候选进行六维加权评分                              │
│  ├─ 通过三个门槛（分数、召回次数、查询多样性）          │
│  ├─ ✅ 写入 MEMORY.md（唯一写入阶段）                    │
│  └─ 生成晋升报告                                        │
└─────────────────────────────────────────────────────────────┘
```

### 与旧版的区别

| 方面 | 旧版（< 4.5） | 新版（v4.5） |
|------|-------------|------------|
| **配置** | 四种独立模式（off/core/rem/deep）| `enabled: true` + 自动协作 |
| **阶段关系** | 独立模式，互斥 | 协作关系，顺序执行 |
| **输出** | 无独立文件 | DREAMS.md 可审查 |
| **评分** | 四维信号 | 六维信号 + 阶段加成 |
| **UI** | 无 | Dreams UI 标签页 |
| **核心变化** | 从"选一个模式"变成"启用后自动跑三阶段" | 更简单，也更科学 |

---

## 🔬 核心实现

### 1. Light Phase（浅睡阶段）：整理素材

**职责**：扫描近期对话，去重并暂存候选记忆

**工作流程**：
```
1. 读取近期的 memory/YYYY-MM-DD.md 文件
2. 去重：识别重复内容
3. 暂存候选行
4. 记录强化信号（recency boost）
5. 不写入 MEMORY.md（仅暂存）
```

**输出**：
- 候选清单（暂存在 `.dreams/light/` 目录）
- Light 强化信号

**示例**：
```
## Light Sleep - 暂存候选
- 候选: 12 条
- 去重后: 8 条
- 强化信号: 5 条（高频出现）
```

---

### 2. REM Phase（快速眼动阶段）：提取模式

**职责**：从短期痕迹中提取主题、模式和反思

**工作流程**：
```
1. 读取 Light 阶段的候选清单
2. 提取主题（如：OpenClaw 配置、记忆系统）
3. 识别模式（如：用户偏好本地方案）
4. 生成反思摘要
5. 记录 REM 强化信号
6. 不写入 MEMORY.md（仅反思）
```

**输出**：
- 主题识别
- 模式提取
- 反思摘要
- REM 强化信号

**示例**：
```
## REM Sleep - 模式识别
- 主题: OpenClaw 配置、记忆系统
- 模式: 用户偏好本地方案
- 反思: 用户多次拒绝付费方案，倾向本地部署
```

---

### 3. Deep Phase（深睡阶段）：晋升记忆 ⭐ 核心阶段

**职责**：对候选记忆进行多维度评分，通过门槛后写入长期记忆

**六维加权评分算法**：

| 信号 | 权重 | 含义 |
|------|------|------|
| **Frequency** | 24% | 被召回的次数（重复出现频率） |
| **Relevance** | 30% | 平均召回质量（语义相关性） |
| **Query diversity** | 15% | 从多少不同查询中浮现（场景多样性） |
| **Recency** | 15% | 时间衰减后的新鲜度（最近活跃度） |
| **Consolidation** | 10% | 多日重复出现强度（长期稳定性） |
| **Conceptual richness** | 6% | 概念标签密度（信息密度） |

**三重门槛**（必须同时满足）：
1. **minScore**：综合分数达标（如 ≥ 0.75）
2. **minRecallCount**：被召回足够多次（如 ≥ 3 次）
3. **minUniqueQueries**：从足够多不同场景浮现（如 ≥ 2 个查询）

**工作流程**：
```
1. 读取 Light + REM 阶段的候选清单和强化信号
2. 计算六维加权分数：
   score = 0.24 * frequency + 0.30 * relevance + 0.15 * diversity 
         + 0.15 * recency + 0.10 * consolidation + 0.06 * richness
3. 检查三重门槛：
   if (score >= minScore && recallCount >= minRecallCount && uniqueQueries >= minUniqueQueries):
       ✅ 晋升到 MEMORY.md
   else:
       ❌ 暂不晋升
4. 写入 MEMORY.md（唯一写入阶段）
5. 生成晋升报告
```

**输出**：
- ✅ 晋升的记忆条目
- ❌ 未晋升的原因
- DREAMS.md 记录

**示例**：
```
## Deep Sleep - 记忆晋升
- 晋升: 2 条
  1. "用户偏好免费方案，拒绝不必要付费" (score: 0.82)
  2. "本地 embedding 可行，已验证" (score: 0.79)
- 拒绝: 3 条
  1. "今天天气不错" (score: 0.45, 相关性低)
  2. "用户说想喝咖啡" (score: 0.62, 召回次数不足)
  3. "会议时间改到下午" (score: 0.58, 一次性信息)
```

---

## 📊 评分算法详解

### 六维信号的含义与计算

#### 1. Frequency（召回频率）- 24%

**定义**：内容被召回的次数

**计算**：
```python
frequency = recall_count / max_recall_count
```

**含义**：重复出现的内容更可能是重要的用户偏好或核心决策

---

#### 2. Relevance（语义相关性）- 30% ⭐ 最高权重

**定义**：平均召回质量

**计算**：
```python
relevance = avg(similarity_scores)  # 来自向量搜索的相似度分数
```

**含义**：语义相关性高的内容更可能是核心知识

---

#### 3. Query Diversity（查询多样性）- 15%

**定义**：从多少不同查询中浮现

**计算**：
```python
diversity = unique_queries / total_unique_queries
```

**含义**：从多个不同场景浮现的内容更可能是通用知识，而非特定上下文

---

#### 4. Recency（最近活跃度）- 15%

**定义**：时间衰减后的新鲜度

**计算**：
```python
recency = exp(-lambda * (now - last_recall_time))
# lambda: 衰减系数（默认 0.5）
```

**含义**：最近活跃的内容更可能是当前相关的知识

---

#### 5. Consolidation（长期稳定性）- 10%

**定义**：多日重复出现强度

**计算**：
```python
consolidation = unique_days / total_days
```

**含义**：跨多日重复出现的内容更可能是持久偏好，而非一时想法

---

#### 6. Conceptual Richness（概念密度）- 6%

**定义**：概念标签密度

**计算**：
```python
richness = concept_tags_count / max_tags
```

**含义**：概念丰富的内容更可能是深度知识，而非碎片信息

---

### 综合评分公式

```python
final_score = (0.24 * frequency 
              + 0.30 * relevance 
              + 0.15 * diversity 
              + 0.15 * recency 
              + 0.10 * consolidation 
              + 0.06 * richness)

# 阶段加成
if light_boost:
    final_score *= 1.05
if rem_boost:
    final_score *= 1.10
```

---

## 📁 输出文件

### 1. 机器状态文件（`.dreams/` 目录）

**用途**：给系统使用

**内容**：
- `light/`：Light 阶段的候选清单、强化信号
- `rem/`：REM 阶段的主题、模式、反思
- `deep/`：Deep 阶段的评分结果、晋升记录
- `checkpoints/`：阶段检查点（断点续传）
- `locks/`：锁文件（防止并发冲突）

---

### 2. 人类可读文件（`DREAMS.md`）⭐ 重要

**用途**：给用户审查

**格式**：
```markdown
# Dreaming 记录

## 2026-04-07 Light Sleep
- 暂存候选: 12 条
- 去重后: 8 条
- 强化信号: 5 条（高频出现）

## 2026-04-07 REM Sleep
- 主题: OpenClaw 配置、记忆系统
- 模式: 用户偏好本地方案
- 反思: 用户多次拒绝付费方案，倾向本地部署

## 2026-04-07 Deep Sleep
- 晋升: 2 条
  1. "用户偏好免费方案，拒绝不必要付费" (score: 0.82)
     - 频率: 5 次
     - 相关性: 0.89
     - 多样性: 3 个查询
     - 近期: 2 天前
     - 稳定性: 3 天重复
     - 概念密度: 4 个标签
  
  2. "本地 embedding 可行，已验证" (score: 0.79)
     - 频率: 4 次
     - 相关性: 0.85
     - 多样性: 2 个查询
     - 近期: 1 天前
     - 稳定性: 2 天重复
     - 概念密度: 3 个标签

- 拒绝: 3 条
  1. "今天天气不错" (score: 0.45)
     - 原因: 相关性低（0.32），一次性信息
  
  2. "用户说想喝咖啡" (score: 0.62)
     - 原因: 召回次数不足（2 < 3）
  
  3. "会议时间改到下午" (score: 0.58)
     - 原因: 一次性信息，无长期价值
```

**查看方式**：
- 直接打开 `DREAMS.md` 文件
- 在 OpenClaw 的 **Dreams UI 标签页** 查看

---

## ⚙️ 配置与使用

### 1. 最简配置

```json
{
  "plugins": {
    "entries": {
      "memory-core": {
        "config": {
          "dreaming": {
            "enabled": true
          }
        }
      }
    }
  }
}
```

**默认行为**：凌晨 3 点运行一次

---

### 2. 自定义调度

```json
{
  "plugins": {
    "entries": {
      "memory-core": {
        "config": {
          "dreaming": {
            "enabled": true,
            "timezone": "Asia/Shanghai",
            "frequency": "0 */6 * * *"  // 每 6 小时运行一次
          }
        }
      }
    }
  }
}
```

**cron 表达式说明**：
- `0 3 * * *`：每天凌晨 3 点（默认）
- `0 */6 * * *`：每 6 小时
- `0 0,6,12,18 * * *`：每天 0、6、12、18 点

---

### 3. 评分门槛配置

```json
{
  "dreaming": {
    "enabled": true,
    "thresholds": {
      "minScore": 0.75,           // 最低综合分数
      "minRecallCount": 3,        // 最低召回次数
      "minUniqueQueries": 2       // 最低查询多样性
    }
  }
}
```

**调整建议**：
- **更严格**：`minScore: 0.85, minRecallCount: 5, minUniqueQueries: 3`
- **更宽松**：`minScore: 0.65, minRecallCount: 2, minUniqueQueries: 1`

---

### 4. 阶段加成配置

```json
{
  "dreaming": {
    "enabled": true,
    "boosts": {
      "lightBoost": 1.05,   // Light 阶段加成 5%
      "remBoost": 1.10      // REM 阶段加成 10%
    }
  }
}
```

---

## 🛠️ CLI 命令

### 常用命令

```bash
# 查看 Dreaming 状态
openclaw memory status --deep

# 预览记忆晋升候选（不写入 MEMORY.md）
openclaw memory promote

# 执行记忆晋升（写入 MEMORY.md）
openclaw memory promote --apply

# 解释某条记忆为什么晋升/不晋升
openclaw memory promote-explain "用户偏好"

# 预览 REM 反思
openclaw memory rem-harness
```

### Slash 命令（在对话中使用）

```
/dreaming status    # 查看状态
/dreaming on        # 启用 Dreaming
/dreaming off       # 禁用 Dreaming
```

---

## 📈 实际效果

### 启用 Dreaming 一周后

**❌ 传统 MEMORY.md**：
```markdown
- 用户说想喝咖啡
- 今天天气不错
- 会议时间改到下午
- 用户提到喜欢吃面条
- OpenClaw 版本升级了
- ...（堆满零散片段，有用的找不到）
```

**✅ Dreaming 后的 MEMORY.md**：
```markdown
## 用户偏好

- 用户偏好免费方案，拒绝不必要付费
- 本地 embedding 可行，已验证
- 偏好简洁回复，不喜欢冗长解释
- 倾向于本地部署，避免云端依赖

## 技术决策

- 使用 SQLite 作为向量存储（已验证可行）
- 采用混合检索（embedding + FTS）
- 时间衰减半衰期设为 30 天

## 关键结论

- OpenClaw 4.5 的 Dreaming 系统有效
- 六维评分算法优于简单的频率统计
- 三重门槛防止噪音晋升
```

---

## 🔍 技术实现细节

### 1. 与现有记忆系统的集成

**Dreaming 的位置**：
```
Agent 工作流程:
┌──────────────────────────────────────────────┐
│  1. 会话开始 → 加载 MEMORY.md + 近期日记   │
│  2. 对话中 → 使用 memory_search 检索记忆   │
│  3. 会话结束 → 自动刷新记忆到日记          │
│  4. 后台定时 → Dreaming 系统运行 ⭐        │
│     ├─ Light: 整理近期日记                │
│     ├─ REM: 提取模式和主题                │
│     └─ Deep: 晋升到 MEMORY.md             │
└──────────────────────────────────────────────┘
```

---

### 2. 数据流

```
短期记忆（memory/YYYY-MM-DD.md）
    ↓
Light Phase（去重、暂存）
    ↓
REM Phase（提取模式、主题）
    ↓
Deep Phase（六维评分 + 三重门槛）
    ↓
长期记忆（MEMORY.md）
```

---

### 3. 防止冲突

**锁文件机制**：
- `.dreams/locks/promotion.lock`：晋升时加锁
- 防止多个 Dreaming 进程同时修改 MEMORY.md
- 避免重复晋升同一内容

---

### 4. 断点续传

**检查点机制**：
- `.dreams/checkpoints/`：保存每个阶段的进度
- 如果 Dreaming 中断，下次从中断处继续
- 避免重复计算

---

## 🎯 与其他系统的对比

### vs. Claude Code 的 Auto Dream

| 方面 | Claude Code Auto Dream | OpenClaw Dreaming |
|------|----------------------|-------------------|
| **触发方式** | 对话压缩后自动运行 | 定时调度（cron） |
| **阶段** | 单一阶段（清理）| 三阶段协作（整理→反思→晋升）|
| **评分** | 简单频率 | 六维加权算法 |
| **输出** | 无独立文件 | DREAMS.md 可审查 |
| **门槛** | 单一阈值 | 三重门槛（分数+召回+多样性）|
| **可解释性** | 低 | 高（详细记录晋升原因）|

---

### vs. Hindsight 的 Reflect

| 方面 | Hindsight Reflect | OpenClaw Dreaming |
|------|------------------|-------------------|
| **时机** | 实时（每次检索后）| 周期性（定时运行）|
| **重点** | 更新信念、检测冲突 | 晋升记忆、提取模式 |
| **输出** | 更新 MEMORY.md | 写入 MEMORY.md + DREAMS.md |
| **适用场景** | 长期对话系统 | 长期对话系统 |
| **可审查性** | 中等 | 高 |

---

### vs. Hermes 的 Periodic Nudges

| 方面 | Hermes Nudges | OpenClaw Dreaming |
|------|--------------|-------------------|
| **机制** | Agent 主动提醒自己 | 后台自动运行 |
| **触发** | 对话结束时 | 定时调度 |
| **目的** | 提醒持久化重要信息 | 自动晋升记忆 |
| **输出** | 建议写入 MEMORY.md | 直接写入 MEMORY.md |

---

## 💡 核心创新点

### 1. 三阶段协作模型 ⭐⭐⭐⭐⭐

**创新**：从独立模式变成协作流水线

**价值**：
- Light：轻量整理，快速扫描
- REM：深度反思，提取模式
- Deep：严格评分，只留精华

**类比**：像人类睡眠周期（浅睡→做梦→深睡）

---

### 2. 六维加权评分 ⭐⭐⭐⭐⭐

**创新**：多维度综合评分，而非单一标准

**价值**：
- 不是"出现多就晋升"
- 考虑频率、相关性、多样性、时效性、稳定性、信息密度
- 权重可配置，适应不同场景

---

### 3. 三重门槛 ⭐⭐⭐⭐

**创新**：必须同时满足三个条件

**价值**：
- 防止噪音晋升
- 保证晋升的记忆真正重要
- 从多个角度验证重要性

---

### 4. 可审查性 ⭐⭐⭐⭐⭐

**创新**：DREAMS.md 完整记录晋升过程

**价值**：
- 人类可审查
- 可解释为什么晋升/不晋升
- 建立信任

---

### 5. 防冲突机制 ⭐⭐⭐

**创新**：锁文件 + 检查点

**价值**：
- 防止并发冲突
- 支持断点续传
- 提升稳定性

---

## 🚀 应用场景

### 1. 长期对话系统

**问题**：
- 对话历史压缩后重要信息丢失
- MEMORY.md 堆满噪音

**Dreaming 解决**：
- 自动识别重要信息
- 只保留真正重要的内容
- 防止上下文丢失

---

### 2. AI Agent 助手

**问题**：
- 用户需要手动告诉 AI 记住某些内容
- 不知道 AI 为什么记住/没记住某条

**Dreaming 解决**：
- 后台自动晋升
- DREAMS.md 记录晋升原因
- 可审查、可解释

---

### 3. 个人知识管理

**问题**：
- 日记堆满碎片信息
- 难以提取长期规律

**Dreaming 解决**：
- REM 阶段提取模式和主题
- 自动识别长期偏好
- 知识演化追踪

---

## 📊 性能与限制

### 性能指标

| 指标 | 数值 |
|------|------|
| **Light Phase 耗时** | < 5 秒（读取近期日记） |
| **REM Phase 耗时** | < 10 秒（LLM 调用） |
| **Deep Phase 耗时** | < 15 秒（评分 + 写入） |
| **总耗时** | < 30 秒（完整三阶段） |
| **内存占用** | < 100 MB |
| **磁盘占用** | < 10 MB（.dreams 目录） |

---

### 限制

1. **需要历史数据**：
   - 刚启用时效果不明显
   - 需要至少 3-7 天的日记数据

2. **依赖 embedding 提供商**：
   - 需要 OpenAI/Gemini/Voyage/Mistral/Ollama API
   - 无 embedding 时只能使用 Light Phase

3. **评分阈值敏感**：
   - 阈值太高：晋升太少
   - 阈值太低：噪音太多
   - 需要根据场景调整

4. **定时调度限制**：
   - 机器睡眠时不运行
   - 需要保持在线

---

## 🎓 启发与借鉴

### 对模块6设计的启示

#### 1. 三阶段思想

**借鉴点**：
```
OpenClaw Dreaming:
  Light（整理） → REM（反思） → Deep（晋升）

模块6 可以采用:
  Ingest（摄入） → Reflect（反思） → Consolidate（固化）
  
或者:
  Extract（提取） → Pattern（模式） → Store（存储）
```

---

#### 2. 六维评分

**借鉴点**：
```
OpenClaw: 六维加权评分
模块6: 可以采用类似的多维评分

建议维度:
1. 情感强度（emotion intensity）
2. 召回频率（recall frequency）
3. 时间衰减（temporal decay）
4. 关系深度（relationship depth）
5. 情感一致性（emotion consistency）
6. 概念丰富度（conceptual richness）
```

---

#### 3. 三重门槛

**借鉴点**：
```
OpenClaw: 分数 + 召回次数 + 查询多样性
模块6: 可以采用

建议门槛:
1. 情感强度 ≥ 0.7
2. 召回次数 ≥ 3
3. 时间跨度 ≥ 2 天
```

---

#### 4. 可审查性

**借鉴点**：
```
OpenClaw: DREAMS.md 完整记录
模块6: 应该有类似的审查文件

建议:
- emotional_memory/.dreams/（机器状态）
- EMOTIONAL_DREAMS.md（人类可读）
```

---

#### 5. 防冲突机制

**借鉴点**：
```
OpenClaw: 锁文件 + 检查点
模块6: 应该实现类似机制

建议:
- .locks/promotion.lock
- .checkpoints/light.json
- .checkpoints/rem.json
- .checkpoints/deep.json
```

---

## 📚 相关资源

### 官方文档
- OpenClaw 官方文档：https://openclaw-docs.beaverslab.xyz/zh/concepts/memory
- OpenClaw GitHub：https://github.com/openclaw/openclaw

### 技术博客
- 你的龙虾会"做梦"吗？OpenClaw Dreaming 三阶段让记忆自动进化
- OpenClaw 架构分析（三）：Memory 实现分析
- OpenClaw 2026.4.5 强势反击：AI 睡眠记忆系统加持

### 社区讨论
- NPM: openclawdreams（OpenClawDreams 插件）
- GitHub Issues: Dreaming 功能讨论

---

## 🎯 总结

### 核心价值

OpenClaw 4.5 的 Dreaming 系统通过**三阶段协作模型 + 六维评分 + 三重门槛**，解决了传统 AI Agent 的"失忆"痛点：

1. **后台自动晋升**：无需用户手动整理
2. **六维评分**：多维度评估，只留精华
3. **三重门槛**：防止噪音晋升
4. **可审查性**：DREAMS.md 完整记录
5. **防止上下文丢失**：在压缩前自动保存

### 关键创新

1. ⭐⭐⭐⭐⭐ **三阶段协作模型**（Light → REM → Deep）
2. ⭐⭐⭐⭐⭐ **六维加权评分**（多维度综合评估）
3. ⭐⭐⭐⭐ **三重门槛**（分数 + 召回 + 多样性）
4. ⭐⭐⭐⭐⭐ **可审查性**（DREAMS.md 完整记录）
5. ⭐⭐⭐ **防冲突机制**（锁文件 + 检查点）

### 对模块6的启示

- ✅ 采用三阶段思想（摄入 → 反思 → 固化）
- ✅ 使用多维评分（情感强度 + 召回频率 + 时间衰减 + ...）
- ✅ 设置三重门槛（防止噪音晋升）
- ✅ 提供可审查文件（EMOTIONAL_DREAMS.md）
- ✅ 实现防冲突机制（锁 + 检查点）

---

_调研完成时间：2026-04-07 22:00_  
_文档大小：~35KB_
