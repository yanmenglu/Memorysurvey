# 多模态记忆系统架构图解析

**来源**：用户提供的架构图  
**解析时间**：2026-04-06 14:18  
**适用场景**：具身智能、虚拟人交互、机器人交互、多模态对话系统

---

## 一、六模块架构总览

```
┌─────────────────────────────────────────────────────────────────┐
│                   智能交互系统六模块架构                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  模块1：输入（触发与信息源）                                     │
│    ├─ 1.1 用户语音/面部/姿态/文本                               │
│    ├─ 1.2 环境变化/传感器触发                                   │
│    └─ 1.3 定时/周期性任务                                       │
│           ↓                                                     │
│  模块2：多模态感知（理解输入信息）                               │
│    ├─ 2.1 主交互对象识别                                        │
│    ├─ 2.2 交互空间与环境状态理解                                │
│    ├─ 2.3 姿态表情与社交信号理解                                │
│    ├─ 2.4 说话状态与音频内容理解                                │
│    └─ 2.5 情绪与角色状态理解                                    │
│           ↓                                                     │
│  模块3：世界状态管理（维护系统/环境/交互状态）                   │
│    ├─ 3.1 状态融合与维护                                        │
│    ├─ 3.2 本体状态管理                                          │
│    ├─ 3.3 环境状态管理                                          │
│    └─ 3.4 交互对象状态管理                                      │
│           ↓                                                     │
│  模块4：任务规划与策略（决策与规划）                             │
│    ├─ 4.1 快思考（即时决策）                                    │
│    ├─ 4.2 上下文理解与介入决策                                  │
│    ├─ 4.3 交互目标确定与规划                                    │
│    ├─ 4.4 表达与动作规划                                        │
│    └─ 4.5 执行反馈与重规划                                      │
│           ↓                                                     │
│  模块5：编排控制与工具（执行与工具调用）                         │
│    ├─ 5.1 表达生成与行为编排                                    │
│    ├─ 5.2 具身控制                                              │
│    ├─ 5.3 虚拟人控制                                            │
│    ├─ 5.4 本体状态更新                                          │
│    └─ 5.5 工具集（知识检索/Skill/网络/文件）                    │
│           ↓                                                     │
│  模块6：记忆系统（记忆增强与演化）⭐                             │
│    ├─ 6.1 记忆API（入口）                                       │
│    ├─ 6.2 记忆Runtime（运行时）                                 │
│    └─ 6.3 记忆Infra（底座）                                     │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

---

## 二、模块6：记忆系统详解 ⭐

### 6.1 记忆API（入口层）

**功能**：提供记忆交互的统一接口

```
┌─────────────────────────────────────────────────────────────────┐
│                     6.1 记忆API（入口）                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  记忆交互接口：                                                 │
│  ├─ recall(query, filters) → List[Memory]                      │
│  ├─ store(memory_data) → MemoryID                              │
│  ├─ update(memory_id, updates) → Memory                        │
│  └─ delete(memory_id) → bool                                   │
│                                                                 │
│  记忆触发接口：                                                 │
│  ├─ trigger_extraction(context) → ExtractionTask               │
│  ├─ trigger_consolidation() → ConsolidationTask                │
│  └─ trigger_evolution() → EvolutionTask                        │
│                                                                 │
│  记忆初始化/重置接口：                                          │
│  ├─ init_memory_bank(user_id, config) → BankID                 │
│  ├─ reset_memory_bank(bank_id) → bool                          │
│  └─ backup_memory(bank_id) → BackupID                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**与模块4（任务规划）的交互**：
```python
# 模块4 在决策时调用记忆API
memories = memory_api.recall(
    query=current_context,
    filters={"user_id": user.id, "time_range": "last_7_days"}
)

# 模块4 执行后将结果存入记忆
memory_api.store({
    "user_id": user.id,
    "content": decision_result,
    "metadata": {...},
    "timestamp": now()
})
```

### 6.2 记忆Runtime（运行时层）

**功能**：处理记忆的生命周期管理

```
┌─────────────────────────────────────────────────────────────────┐
│                   6.2 记忆Runtime（运行时）                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  记忆任务决策：                                                 │
│  ├─ 何时用记忆？（触发条件）                                    │
│  │   ├─ 用户提问相关历史                                        │
│  │   ├─ 重复任务/偏好                                           │
│  │   └─ 上下文相似性匹配                                        │
│  └─ 用哪类记忆？（记忆类型选择）                                │
│      ├─ 事实记忆（Facts）                                       │
│      ├─ 经历记忆（Experiences）                                 │
│      └─ 模式记忆（Patterns）                                    │
│                                                                 │
│  记忆存入/更新：                                                │
│  ├─ 实体抽取（人/地/物/组织）                                   │
│  ├─ 关系抽取（关系图谱构建）                                    │
│  ├─ 时间标准化（相对 → 绝对）                                   │
│  ├─ 情感标注（Emotion2Vec）                                     │
│  └─ 多模态索引（向量+BM25+图+时序）                             │
│                                                                 │
│  记忆召回/组装：                                                │
│  ├─ 多路并行检索（TEMPR）                                       │
│  │   ├─ T: Temporal（时间）                                     │
│  │   ├─ E: Entity-based（实体）                                 │
│  │   ├─ M: Meaning（语义）                                      │
│  │   └─ P: Phrase（短语/BM25）                                  │
│  ├─ RRF 融合（Reciprocal Rank Fusion）                         │
│  ├─ Cross-Encoder 重排序                                        │
│  └─ Token 预算裁剪                                              │
│                                                                 │
│  记忆渲染/修复：                                                │
│  ├─ 记忆补全（缺失信息推断）                                    │
│  ├─ 冲突检测（矛盾记忆识别）                                    │
│  ├─ 置信度更新（新证据到达）                                    │
│  └─ 情感修正（情感状态纠正）                                    │
│                                                                 │
│  记忆压缩/演化：                                                │
│  ├─ 压缩策略：                                                  │
│  │   ├─ Micro: 80%（单次对话）                                 │
│  │   ├─ Auto: 85%（自动触发）                                  │
│  │   ├─ Session: 90%（会话结束）                               │
│  │   └─ Reactive: 98%（用户主导）                              │
│  ├─ 演化策略：                                                  │
│  │   ├─ 时间精确化（模糊 → 精确）                               │
│  │   ├─ 冲突解决（保留最新/最可靠）                             │
│  │   ├─ 过期删除（>30天无访问）                                 │
│  │   └─ 模式学习（从历史中学习 Mental Models）                  │
│  └─ 触发条件：                                                  │
│      ├─ >24h 且 ≥5 次会话（Auto Dream）                        │
│      ├─ Token 超限（Reactive）                                 │
│      └─ 用户显式请求（User-initiated）                         │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**关键设计模式**：

1. **三阶段记忆生命周期**
   ```
   存入（Retain）→ 召回（Recall）→ 演化（Evolve）
        ↓              ↓               ↓
   结构化抽取      多路检索        压缩/学习
   实体消解        RRF融合         Mental Models
   多模态索引      Token裁剪       过期清理
   ```

2. **动态记忆类型选择**
   ```python
   def select_memory_type(context):
       if context.is_factual_query:
           return "facts"
       elif context.is_experience_query:
           return "experiences"
       elif context.is_pattern_query:
           return "patterns"
       else:
           return "all"
   ```

3. **情感驱动的记忆标注**
   ```python
   # 在记忆存入时，自动标注情感
   emotion = emotion2vec.recognize(memory.content)
   memory.metadata["emotion_type"] = emotion.type
   memory.metadata["emotion_intensity"] = emotion.intensity
   
   # 在记忆召回时，情感共鸣优先
   if user_emotion.intensity > 0.7:
       memories = recall_with_emotion_boost(memories, user_emotion)
   ```

### 6.3 记忆Infra（底座层）

**功能**：提供记忆存储、检索、管理的基础设施

```
┌─────────────────────────────────────────────────────────────────┐
│                    6.3 记忆Infra（底座）                        │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  记忆基础能力：                                                 │
│  ├─ 模糊检索（Approximate Search）                              │
│  │   ├─ 向量检索：Chroma / Faiss                               │
│  │   ├─ BM25 检索：SQLite FTS5 / Elasticsearch                 │
│  │   ├─ 图谱检索：Neo4j / NetworkX                             │
│  │   └─ 时序检索：时间戳索引                                   │
│  ├─ 多用户管理：                                                │
│  │   ├─ 租户隔离（tenant_id）                                   │
│  │   ├─ 权限控制（ACL）                                         │
│  │   └─ 资源配额（quota）                                       │
│  └─ 备份/恢复：                                                 │
│      ├─ 定期快照（snapshot）                                    │
│      ├─ 增量备份（incremental）                                 │
│      └─ 灾难恢复（disaster recovery）                           │
│                                                                 │
│  记忆数据对象：                                                 │
│  ├─ 身份与关系（Identity & Relationships）                      │
│  │   ├─ 用户画像：姓名、职业、偏好                             │
│  │   ├─ 社交关系：家庭成员、同事、朋友                         │
│  │   └─ 角色定位：教师、学生、父母、子女                       │
│  ├─ 家庭结构（Family Structure）                                │
│  │   ├─ 家庭成员：姓名、关系、生日                             │
│  │   ├─ 家庭规则：作息、饮食、习惯                             │
│  │   └─ 家庭事件：聚会、旅行、纪念日                           │
│  ├─ 事实与偏好（Facts & Preferences）                           │
│  │   ├─ 客观事实：工作地点、通勤路线                           │
│  │   ├─ 个人偏好：饮食、音乐、运动                             │
│  │   └─ 隐私信息：疾病、财务、秘密                             │
│  ├─ 空间与环境（Space & Environment）                           │
│  │   ├─ 家庭环境：房间布局、设备位置                           │
│  │   ├─ 工作环境：办公室、会议室                               │
│  │   └─ 环境约束：噪音、光线、温度                             │
│  ├─ 群体互动模式（Group Interaction Patterns）                  │
│  │   ├─ 沟通模式：谁和谁经常交流                               │
│  │   ├─ 决策模式：谁主导、谁执行                               │
│  │   └─ 冲突模式：常见矛盾、解决方案                           │
│  └─ 事件与任务（Events & Tasks）                                │
│      ├─ 历史事件：生日、婚礼、会议                             │
│      ├─ 周期任务：每天、每周、每月                             │
│      └─ 待办事项：购物、约会、项目                             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**关键设计模式**：

1. **六维度记忆数据模型**
   ```
   身份与关系 → 谁（Who）
   家庭结构 → 家庭（Family）
   事实与偏好 → 什么（What）
   空间与环境 → 哪里（Where）
   群体互动模式 → 如何（How）
   事件与任务 → 何时（When）
   ```

2. **多租户隔离**
   ```python
   # 每个用户独立的记忆库
   bank_id = f"user-{user_id}"
   
   # 跨租户查询被拒绝
   if request.tenant_id != memory.tenant_id:
       raise PermissionError("Cross-tenant access denied")
   ```

3. **多模态记忆存储**
   ```python
   # 文本记忆
   text_memory = {
       "type": "text",
       "content": "Alice works at Google",
       "embedding": embed(content),
       "metadata": {...}
   }
   
   # 图像记忆
   image_memory = {
       "type": "image",
       "content": "description of image",
       "embedding": clip_embed(image),
       "file_path": "/path/to/image.jpg",
       "metadata": {...}
   }
   
   # 语音记忆
   audio_memory = {
       "type": "audio",
       "content": "transcription",
       "embedding": embed(transcription),
       "emotion": emotion2vec(audio),
       "file_path": "/path/to/audio.wav",
       "metadata": {...}
   }
   ```

---

## 三、模块间关系（数据流与控制流）

### 3.1 状态闭环

```
模块5（执行）
   ↓ 状态更新
模块3（状态管理）
   ↓ 结构化状态
模块4（规划）
   ↓ 新规划
模块5（执行）
```

**示例**：
```python
# 模块5 执行动作
action_result = execute_action(action_plan)

# 模块5 更新状态
world_state.update(action_result)

# 模块3 融合状态
structured_state = world_state.fuse()

# 模块4 根据新状态重新规划
new_plan = planner.replan(structured_state)
```

### 3.2 工具闭环

```
模块4（规划）
   ↓ 调用工具
模块5（工具执行）
   ↓ 返回结果
模块4（重规划）
```

**示例**：
```python
# 模块4 决定调用工具
tool_call = planner.decide_tool_call()

# 模块5 执行工具
tool_result = tool_executor.execute(tool_call)

# 模块4 根据结果重规划
if tool_result.success:
    next_step = planner.next_step()
else:
    fallback_plan = planner.fallback()
```

### 3.3 记忆闭环 ⭐

```
模块6（记忆）
   ↓ 记忆支撑决策
模块4（规划）
   ↓ 执行结果存入记忆
模块6（记忆演化）
   ↓ 记忆更丰富
模块4（下次决策更好）
```

**示例**：
```python
# 模块4 决策前，从记忆读取
memories = memory_api.recall(context)
decision = planner.decide(context, memories)

# 模块4 执行后，将结果存入记忆
memory_api.store({
    "decision": decision,
    "result": execution_result,
    "feedback": user_feedback
})

# 模块6 后台演化（Auto Dream）
memory_runtime.evolve()

# 下次决策时，记忆更丰富
better_memories = memory_api.recall(context)
better_decision = planner.decide(context, better_memories)
```

---

## 四、与现有调研的整合

### 4.1 与 Hindsight 的对应关系

| 架构图模块 | Hindsight 对应 | 整合建议 |
|-----------|---------------|---------|
| **6.1 记忆API** | Hindsight Client API | 直接采用 Hindsight API |
| **6.2 记忆Runtime** | Retain/Recall/Reflect | 采用 Hindsight 三大操作 |
| **6.3 记忆Infra** | 四层记忆网络 + TEMPR | 采用 Hindsight 底座 |
| **记忆数据对象** | World/Experiences/Summaries/Mental Models | 映射到六维度模型 |

**映射关系**：
```
架构图的六维度模型 → Hindsight 四层网络

身份与关系 → Entity Summaries
家庭结构 → Entity Summaries
事实与偏好 → World Facts
空间与环境 → World Facts
群体互动模式 → Mental Models
事件与任务 → Experiences
```

### 4.2 与 ReMe 的对应关系

| 架构图功能 | ReMe 对应 | 整合建议 |
|-----------|----------|---------|
| **模糊检索** | 向量+BM25混合检索 | 采用 ReMe 检索引擎 |
| **记忆压缩** | 99.5% 压缩率 | 采用 ReMe 压缩策略 |
| **多模态索引** | Memory as Files | 采用 ReMe 文件型存储 |
| **记忆演化** | Auto Compaction | 采用 ReMe 自动压缩 |

### 4.3 与 Claude Code 的对应关系

| 架构图功能 | Claude Code 对应 | 整合建议 |
|-----------|----------------|---------|
| **记忆存入/更新** | Stop Hooks + forked agent | 采用非阻塞抽取 |
| **记忆压缩** | 四种压缩策略 | 采用 Claude Code 压缩策略 |
| **记忆召回** | Grep-only + 混合检索 | 采用 Claude Code 检索策略 |
| **记忆演化** | Auto Dream | 采用 Claude Dream 机制 |

### 4.4 与 Emotion2Vec 的对应关系

| 架构图功能 | Emotion2Vec 对应 | 整合建议 |
|-----------|-----------------|---------|
| **情感标注** | 语音情感识别 | 在记忆存入时标注情感 |
| **情感召回** | 情感共鸣度 | 在检索时情感加权 |
| **情感演化** | 情感模式学习 | 在演化时学习情感模式 |

---

## 五、核心 Takeaways

### 5.1 记忆系统三大层次

```
API 层（入口）
 ├─ 统一接口：recall/store/update/delete
 ├─ 触发接口：extraction/consolidation/evolution
 └─ 管理接口：init/reset/backup

Runtime 层（运行时）
 ├─ 任务决策：何时用、用哪类
 ├─ 存入更新：抽取、标注、索引
 ├─ 召回组装：检索、融合、裁剪
 ├─ 渲染修复：补全、检测、修正
 └─ 压缩演化：策略、触发、执行

Infra 层（底座）
 ├─ 基础能力：检索、管理、备份
 └─ 数据对象：六维度模型
```

### 5.2 记忆数据六维度

```
身份与关系 → Who（谁）
家庭结构 → Family（家庭）
事实与偏好 → What（什么）
空间与环境 → Where（哪里）
群体互动模式 → How（如何）
事件与任务 → When（何时）
```

### 5.3 三大闭环机制

```
状态闭环：执行 → 状态更新 → 规划调整 → 执行
工具闭环：规划 → 工具调用 → 结果返回 → 重规划
记忆闭环：记忆支撑 → 决策执行 → 结果存入 → 记忆演化
```

### 5.4 多模态记忆设计

```
文本记忆：embedding + metadata
图像记忆：CLIP embedding + file_path + description
语音记忆：embedding + emotion + transcription + file_path
视频记忆：frame embeddings + subtitle + timestamp
文件记忆：text embedding + structured_data
```

---

## 六、实施建议

### 6.1 技术栈选型

```
记忆API层：
 ├─ Hindsight Client API（推荐）
 └─ Mem0 API（备选）

记忆Runtime层：
 ├─ Hindsight Runtime（Retain/Recall/Reflect）
 ├─ ReMe 压缩策略
 └─ Claude Code Stop Hooks

记忆Infra层：
 ├─ 向量存储：Chroma
 ├─ BM25 索引：SQLite FTS5
 ├─ 图谱存储：Neo4j / NetworkX
 └─ 文件存储：本地文件系统
```

### 6.2 实施路线图

**阶段一（2周）**：基础架构
- 实现 6.1 记忆API（基于 Hindsight）
- 实现记忆数据对象（六维度模型）
- 搭建多模态索引（文本+图像）

**阶段二（3周）**：核心功能
- 实现 6.2 记忆Runtime（存入/召回/压缩）
- 集成 ReMe 混合检索
- 集成 Emotion2Vec 情感标注

**阶段三（2周）**：智能增强
- 实现记忆演化机制
- 实现三大闭环（状态/工具/记忆）
- 优化端到端性能

**阶段四（1周）**：生产部署
- 多租户隔离
- 备份/恢复
- 监控/告警
- 文档编写

---

**解析完成时间**：2026-04-06 14:25  
**下一步**：整合架构图设计到高情商记忆系统，开始实施阶段一
