# OpenHarness 记忆架构深度调研

**调研时间**：2026-04-06  
**项目地址**：https://github.com/HKUDS/OpenHarness  
**核心价值**：44x 轻量级开源 Agent Harness 实现

---

## 一、OpenHarness 记忆架构概览

### 1.1 核心设计理念

> **Agent Harness = LLM + Infrastructure**  
> 模型提供智能，Harness 提供手、眼、记忆、安全边界

**记忆系统的定位**：
```
Agent Harness = Tools + Knowledge + Observation + Action + Permissions + Memory
```

### 1.2 记忆架构（Context & Memory）

**四大核心组件**：

| 组件 | 功能 | 实现 |
|------|------|------|
| **CLAUDE.md Discovery & Injection** | 自动发现和注入项目上下文 | 文件系统扫描 + 自动注入 |
| **Context Compression (Auto-Compact)** | 上下文压缩 | Token-based 触发 + LLM 汇总 |
| **MEMORY.md Persistent Memory** | 持久化跨会话记忆 | Markdown 文件存储 |
| **Session Resume & History** | 会话恢复和历史 | JSON 序列化 + 文件持久化 |

---

## 二、记忆系统架构详解

### 2.1 目录结构

```
openharness/
  memory/          # 🧠 Memory — persistent cross-session knowledge
  prompts/         # 📝 Context — system prompt assembly, CLAUDE.md, skills
  tasks/           # 📋 Tasks — background task management
```

**用户工作区结构**：

```
project_root/
├── CLAUDE.md          # 项目级上下文（自动发现和注入）
├── MEMORY.md          # 持久化跨会话记忆
├── .openharness/
│   ├── sessions/      # 会话历史
│   ├── memory/        # 记忆文件
│   ├── skills/        # 技能文件
│   └── config/        # 配置文件
└── ...
```

### 2.2 CLAUDE.md Discovery & Injection

**发现机制**：

```python
# 从项目根目录向上扫描，找到 CLAUDE.md
def discover_claude_md(start_path: str) -> str | None:
    current = Path(start_path).resolve()
    while current != current.parent:
        claude_md = current / "CLAUDE.md"
        if claude_md.exists():
            return str(claude_md)
        current = current.parent
    return None
```

**注入机制**：

```python
# 在系统提示中自动注入 CLAUDE.md 内容
system_prompt = f"""
{base_system_prompt}

# Project Context
{claude_md_content}
"""
```

**关键特性**：
- ✅ **自动发现**：无需配置，自动扫描项目目录
- ✅ **上下文注入**：在每次对话开始时自动加载
- ✅ **多层叠加**：支持多个 CLAUDE.md 文件（项目级 + 全局级）

### 2.3 Context Compression (Auto-Compact)

**触发条件**：

```python
# Token-based 触发
threshold = max_input_length * 0.7  # 默认 70% 窗口

# 检查上下文大小
current_tokens = count_tokens(messages)
if current_tokens > threshold:
    # 触发压缩
    compressed_messages = compact_messages(messages)
```

**压缩策略**：

```python
# 保留系统提示 + 最近 N 条消息
preserve_system_prompts = True
preserve_recent_n = 10

# LLM 汇总旧消息
summary = await llm.summarize(old_messages)
compressed_messages = [
    system_prompt,
    {"role": "assistant", "content": f"<previous-summary>\n{summary}\n</previous-summary>"},
    *recent_messages
]
```

**压缩效果**：
- 典型场景：100K+ tokens → 10K tokens
- 压缩率：**90%**

### 2.4 MEMORY.md Persistent Memory

**持久化机制**：

```python
# 跨会话持久化
memory_file = project_root / "MEMORY.md"

# 读取记忆
def load_memory() -> str:
    if memory_file.exists():
        return memory_file.read_text()
    return ""

# 写入记忆
def save_memory(content: str):
    memory_file.write_text(content)
```

**记忆结构**：

```markdown
# MEMORY.md - Long-term Memory

## User Preferences
- Preferred language: Python
- Code style: Black formatter
- Test framework: pytest

## Project Context
- Architecture: Microservices
- Database: PostgreSQL
- Cache: Redis

## Key Decisions
- 2026-04-01: Use FastAPI instead of Flask
- 2026-04-03: Adopt hexagonal architecture

## Important Files
- `/src/api/main.py`: API entry point
- `/src/core/domain.py`: Domain models
```

**关键特性**：
- ✅ **跨会话持久化**：重启后自动加载
- ✅ **可编辑**：用户可以直接编辑
- ✅ **可版本控制**：支持 Git 管理
- ✅ **可移植**：复制文件即可迁移

### 2.5 Session Resume & History

**会话持久化**：

```python
# 会话序列化
session_file = sessions_dir / f"{session_id}.json"

def save_session(messages: list[dict]):
    with open(session_file, "w") as f:
        json.dump(messages, f, indent=2)

def load_session(session_id: str) -> list[dict]:
    with open(session_file, "r") as f:
        return json.load(f)
```

**会话恢复**：

```bash
# 恢复上次会话
oh -c  # or --continue

# 恢复历史会话
oh -r  # or --resume
```

**关键特性**：
- ✅ **自动保存**：每次对话后自动持久化
- ✅ **快速恢复**：一键恢复上次会话
- ✅ **历史浏览**：支持浏览和选择历史会话

---

## 三、记忆的抽取机制

### 3.1 被动抽取（Passive Extraction）

**触发方式**：用户显式指令

```bash
# 用户指令
"记住这个：我们使用 PostgreSQL 数据库"

# Agent 执行
write_file("MEMORY.md", "- Database: PostgreSQL\n")
```

**抽取流程**：

```
用户指令
 ↓
[Agent 识别记忆意图]
 ↓
[判断记忆类型]
 ├─ 用户偏好 → MEMORY.md
 ├─ 项目配置 → CLAUDE.md
 └─ 技术决策 → MEMORY.md
 ↓
[写入文件]
```

**关键特点**：
- ✅ **用户主导**：用户明确指定要记住什么
- ✅ **精准控制**：避免无关信息污染
- ✅ **可审查**：用户可以审查和编辑记忆

### 3.2 主动抽取（Active Extraction）

**触发方式**：Agent 自动识别

```python
# Agent 在对话中识别重要信息
if is_important_decision(content):
    # 自动抽取并存储
    memory_entry = extract_decision(content)
    update_memory_file(memory_entry)
```

**识别规则**：

| 信息类型 | 识别模式 | 存储位置 |
|---------|---------|---------|
| **技术决策** | "我们决定用..."、"最终选择..." | MEMORY.md |
| **用户偏好** | "我喜欢..."、"习惯用..." | MEMORY.md |
| **项目约束** | "必须..."、"不能..." | CLAUDE.md |
| **关键文件** | 文件路径 + 功能描述 | MEMORY.md |

**关键特点**：
- ⚠️ **自动识别**：Agent 自动判断重要性
- ⚠️ **可能误判**：可能存储无关信息
- ✅ **可审查**：用户可以后续编辑

### 3.3 压缩抽取（Compression Extraction）

**触发方式**：上下文压缩时

```python
# Auto-Compact 触发时
if needs_compression(messages):
    # LLM 汇总历史消息
    summary = await llm.summarize(old_messages)
    
    # 抽取关键信息
    key_info = extract_key_information(summary)
    
    # 存储到 MEMORY.md
    update_memory_file(key_info)
```

**抽取流程**：

```
历史消息（100K+ tokens）
 ↓
[LLM 汇总]
 ↓
结构化摘要（10K tokens）
 ├─ Goal: 用户目标
 ├─ Constraints: 约束条件
 ├─ Progress: 任务进展
 ├─ Key Decisions: 关键决策
 └─ Next Steps: 下一步计划
 ↓
[抽取关键信息]
 ↓
[存储到 MEMORY.md]
```

**关键特点**：
- ✅ **自动触发**：基于 Token 阈值
- ✅ **保留关键**：LLM 智能提取重要信息
- ✅ **避免丢失**：压缩时不会丢失关键上下文

---

## 四、记忆的迭代机制

### 4.1 记忆更新（Memory Update）

**更新触发**：

| 触发条件 | 更新方式 | 示例 |
|---------|---------|------|
| **新信息** | 追加 | 新增用户偏好 |
| **信息变更** | 修改 | 数据库从 MySQL 改为 PostgreSQL |
| **信息过时** | 删除 | 移除已弃用的技术栈 |

**更新流程**：

```python
# 检查记忆是否存在
if memory_exists(key):
    # 读取现有记忆
    old_memory = read_memory(key)
    
    # 判断是否需要更新
    if is_conflicting(old_memory, new_memory):
        # 解决冲突（优先新信息）
        updated_memory = resolve_conflict(old_memory, new_memory)
        write_memory(key, updated_memory)
    else:
        # 追加新信息
        append_memory(key, new_memory)
else:
    # 创建新记忆
    write_memory(key, new_memory)
```

### 4.2 记忆演化（Memory Evolution）

**演化模式**：

```
Initial Memory (Day 1)
 ├─ "使用 Flask 框架"
 └─ "数据库：SQLite"

Updated Memory (Day 7)
 ├─ "使用 FastAPI 框架"  ← 决策变更
 ├─ "数据库：PostgreSQL"  ← 技术升级
 └─ "缓存：Redis"  ← 新增需求

Evolved Memory (Day 30)
 ├─ "使用 FastAPI + SQLAlchemy"
 ├─ "数据库：PostgreSQL (主) + Redis (缓存)"
 ├─ "消息队列：RabbitMQ"  ← 架构演进
 └─ "容器化：Docker + Kubernetes"  ← 部署优化
```

**演化规则**：
- ✅ **增量更新**：新信息追加，不删除旧信息（除非冲突）
- ✅ **版本记录**：通过 Git 记录每次变更
- ✅ **冲突解决**：优先最新信息，保留历史上下文

### 4.3 记忆清理（Memory Cleanup）

**清理触发**：

```python
# 定期清理（可选）
def cleanup_memory():
    memory = read_memory()
    
    # 移除过时信息
    memory = remove_outdated_info(memory)
    
    # 合并重复信息
    memory = merge_duplicates(memory)
    
    # 压缩冗余描述
    memory = compress_redundancy(memory)
    
    write_memory(memory)
```

**清理规则**：
- 🗑️ **过时信息**：已弃用的技术栈、已完成的任务
- 🔄 **重复信息**：相同内容的不同表述
- ✂️ **冗余描述**：过于详细的实现细节

### 4.4 记忆迁移（Memory Migration）

**迁移场景**：

| 场景 | 迁移方式 | 说明 |
|------|---------|------|
| **项目切换** | 复制 CLAUDE.md | 复用项目配置 |
| **团队协作** | Git 合并 | 共享团队记忆 |
| **环境迁移** | 打包 .openharness/ | 迁移完整记忆 |

**迁移流程**：

```bash
# 导出记忆
tar -czf memory_backup.tar.gz \
  CLAUDE.md \
  MEMORY.md \
  .openharness/

# 导入记忆（在新环境）
tar -xzf memory_backup.tar.gz
```

---

## 五、与其他框架对比

### 5.1 记忆系统对比

| 维度 | OpenHarness | CoPaw (ReMe) | OpenClaw |
|------|------------|--------------|---------|
| **存储方式** | Markdown 文件 | Markdown + 向量索引 | Markdown 文件 |
| **检索方式** | 文本 grep | **向量 + BM25 混合** | 文本 grep |
| **压缩机制** | Token-based LLM 汇总 | Token-based LLM 汇总 | 手动/自动 |
| **持久化** | 跨会话（MEMORY.md） | 跨会话（MEMORY.md） | 跨会话（MEMORY.md） |
| **版本控制** | Git 友好 | Git 友好 | Git 友好 |
| **可编辑性** | ✅ 直接编辑 | ✅ 直接编辑 | ✅ 直接编辑 |
| **轻量级** | ✅ 11K 行代码 | ❌ 功能丰富 | ❌ 功能丰富 |

### 5.2 架构对比

| 维度 | OpenHarness | CoPaw | OpenClaw |
|------|------------|-------|---------|
| **代码量** | 11,733 行 | 较大 | 较大 |
| **语言** | Python | Python | TypeScript |
| **框架类型** | CLI + Daemon | FastAPI 单体 | CLI + Daemon |
| **测试覆盖** | 114 unit + 6 E2E | 未知 | 未知 |
| **文档质量** | 高 | 高 | 高 |

---

## 六、核心 Takeaways

### 6.1 记忆架构的启示

#### 1. **文件即记忆**（Memory as Files）

> Markdown 文件可读、可编辑、可版本控制、可移植

**直接应用**：
```python
# 情感记忆文件化
EMOTIONAL_MEMORY.md  # Layer 3: 情感知识库
emotional_memory/YYYY-MM-DD.md  # Layer 2: 情景记忆
```

#### 2. **自动发现和注入**（Discovery & Injection）

> 无需配置，自动扫描项目目录，注入上下文

**直接应用**：
```python
# 情感上下文自动注入
def discover_emotional_context():
    # 扫描 EMOTIONAL_CLAUDE.md
    # 注入到系统提示
    pass
```

#### 3. **Token-based 压缩**（Auto-Compact）

> 基于阈值自动触发，LLM 智能汇总

**直接应用**：
```python
# 情感工作记忆压缩
threshold = max_tokens * 0.7
if current_tokens > threshold:
    summary = llm.summarize_with_emotion_labels(old_messages)
```

#### 4. **多层叠加**（Multi-layer Injection）

> 项目级 + 全局级上下文叠加

**直接应用**：
```python
# 情感上下文叠加
project_emotion_ctx = load("EMOTIONAL_CLAUDE.md")
global_emotion_ctx = load("~/.emotional/CLAUDE.md")
full_ctx = merge(project_emotion_ctx, global_emotion_ctx)
```

### 6.2 记忆抽取的启示

#### 1. **被动抽取 + 用户主导**

> 用户明确指定要记住什么，避免污染

**直接应用**：
```python
# 情感记忆被动抽取
if user_says("记住我的情感偏好"):
    emotion_pref = extract_emotion_preference(content)
    write_to_emotional_memory(emotion_pref)
```

#### 2. **压缩时自动抽取**

> 上下文压缩时，LLM 智能提取关键信息

**直接应用**：
```python
# 情感记忆压缩抽取
def compact_with_emotion_extraction(messages):
    summary = llm.summarize(messages)
    emotion_events = extract_emotion_events(summary)
    save_to_layer2(emotion_events)
    return compressed_messages
```

#### 3. **结构化摘要**

> Goal / Constraints / Progress / Key Decisions / Next Steps

**直接应用**：
```markdown
## 情感摘要结构
- Emotional Goal: 用户情感目标
- Emotional Constraints: 情感约束
- Emotional Progress: 情感进展
- Key Emotional Events: 关键情感事件
- Next Emotional Actions: 下一步情感行动
```

### 6.3 记忆迭代的启示

#### 1. **增量更新 + 冲突解决**

> 新信息追加，冲突时优先最新

**直接应用**：
```python
# 情感记忆增量更新
def update_emotional_memory(new_emotion):
    old = read_emotional_memory()
    if is_conflicting(old, new_emotion):
        resolved = resolve_emotion_conflict(old, new_emotion)
    else:
        resolved = merge(old, new_emotion)
    write_emotional_memory(resolved)
```

#### 2. **版本控制 + 历史追溯**

> Git 记录每次变更，支持回滚

**直接应用**：
```bash
# 情感记忆 Git 管理
git add EMOTIONAL_MEMORY.md
git commit -m "Update emotional preferences"
git log EMOTIONAL_MEMORY.md  # 追溯历史
```

#### 3. **定期清理 + 冗余压缩**

> 移除过时信息，合并重复内容

**直接应用**：
```python
# 情感记忆定期清理
def cleanup_emotional_memory():
    memory = read_emotional_memory()
    memory = remove_outdated_emotions(memory)
    memory = merge_similar_emotions(memory)
    write_emotional_memory(memory)
```

---

## 七、对情感记忆系统的应用

### 7.1 三层记忆架构映射

**OpenHarness → 情感记忆系统**

```
OpenHarness                    情感记忆系统
────────────────────────────────────────────────
CLAUDE.md                  →   EMOTIONAL_CLAUDE.md
                               - 情感交互规则
                               - 情感响应策略
                               - 情感边界定义

MEMORY.md                  →   EMOTIONAL_MEMORY.md
                               - 用户情感偏好
                               - 人格模型（Big Five）
                               - 长期情感模式

Session Resume             →   Emotional Session Resume
                               - 情感工作记忆恢复
                               - 情感上下文重建
```

### 7.2 记忆抽取流程设计

```
情感事件发生
 ↓
[识别情感类型]
 ├─ 高情感值事件（> 0.8）→ 立即存储到 Layer 3
 ├─ 中情感值事件（0.5-0.8）→ 存储到 Layer 2
 └─ 低情感值事件（< 0.5）→ 仅保留在 Layer 1
 ↓
[情感标签标注]
 ├─ 情感类型（快乐/悲伤/愤怒...）
 ├─ 情感强度（0.0-1.0）
 └─ 情感触发器（关键词/场景）
 ↓
[存储到文件]
```

### 7.3 记忆迭代机制设计

```
新情感事件
 ↓
[检查是否冲突]
 ├─ 冲突 → [情感状态演化]
 │         ├─ 更新人格模型
 │         └─ 记录情感变化轨迹
 └─ 不冲突 → [追加记忆]
             └─ 保留历史情感记录
 ↓
[定期清理]
 ├─ 移除过期情感事件（> 90 天）
 └─ 合并相似情感模式
```

### 7.4 实现示例

```python
# 情感记忆管理器（基于 OpenHarness 架构）
class EmotionalMemoryManager:
    def __init__(self, working_dir: str):
        self.emotional_claude_md = working_dir / "EMOTIONAL_CLAUDE.md"
        self.emotional_memory_md = working_dir / "EMOTIONAL_MEMORY.md"
        self.emotional_memory_dir = working_dir / "emotional_memory"
    
    async def discover_emotional_context(self) -> str:
        """自动发现和加载情感上下文"""
        if self.emotional_claude_md.exists():
            return self.emotional_claude_md.read_text()
        return ""
    
    async def extract_emotion(self, message: dict) -> dict | None:
        """抽取情感信息"""
        # 使用 Emotion2Vec 识别情感
        emotion = await emotion2vec.analyze(message["content"])
        
        if emotion["intensity"] > 0.8:
            # 高情感值事件 → 立即存储到 Layer 3
            await self.save_to_layer3(emotion)
        elif emotion["intensity"] > 0.5:
            # 中情感值事件 → 存储到 Layer 2
            await self.save_to_layer2(emotion)
        
        return emotion
    
    async def compact_emotional_memory(self, messages: list[dict]):
        """压缩情感工作记忆"""
        # 检查阈值
        current_tokens = count_tokens(messages)
        if current_tokens > max_tokens * 0.7:
            # LLM 汇总 + 情感标注
            summary = await llm.summarize_with_emotions(messages)
            
            # 抽取关键情感事件
            emotion_events = extract_emotion_events(summary)
            
            # 存储到 Layer 2
            await self.save_to_layer2(emotion_events)
            
            return compress_messages(messages, summary)
        
        return messages
    
    async def update_emotional_memory(self, new_emotion: dict):
        """更新情感记忆（增量 + 冲突解决）"""
        old_memory = await self.load_emotional_memory()
        
        if is_conflicting(old_memory, new_emotion):
            # 情感状态演化
            resolved = resolve_emotion_conflict(old_memory, new_emotion)
            await self.log_emotion_evolution(old_memory, resolved)
        else:
            # 追加记忆
            resolved = merge(old_memory, new_emotion)
        
        await self.save_emotional_memory(resolved)
```

---

## 八、总结

### 8.1 核心优势

1. **轻量级设计**：44x 更轻量，11K 行代码
2. **文件即记忆**：Markdown 文件可读、可编辑、可移植
3. **自动发现和注入**：无需配置，自动加载上下文
4. **Token-based 压缩**：智能汇总，避免上下文溢出
5. **跨会话持久化**：MEMORY.md 保存长期记忆

### 8.2 对情感记忆的价值

**验证的设计方向**：
- ✅ 文件型记忆存储
- ✅ 多层叠加注入
- ✅ Token-based 压缩
- ✅ 被动 + 主动抽取
- ✅ 增量更新 + 冲突解决

**可复用的技术方案**：
- ✅ CLAUDE.md 发现和注入机制
- ✅ Context Compression 的 LLM 汇总策略
- ✅ Session Resume 的序列化方案
- ✅ 记忆更新和演化的冲突解决逻辑

### 8.3 下一步行动

**高优先级**：
1. 实现 `EmotionalMemoryManager` 类
2. 集成 Emotion2Vec 情感识别
3. 设计情感记忆的三层文件结构
4. 测试情感记忆的抽取和迭代机制

**中期目标**：
1. 结合 ReMe 的向量 + BM25 检索
2. 实现情感记忆的压缩策略
3. 建立情感记忆的清理机制
4. 测试端到端性能（< 300ms）

---

**调研完成时间**：2026-04-06 12:45  
**下一步**：集成 OpenHarness + ReMe + Emotion2Vec，实现高情商记忆系统
