# 高情商记忆系统整合设计

**设计时间**：2026-04-06  
**整合框架**：Claude Code + ReMe + OpenHarness + Emotion2Vec  
**核心目标**：实现具备情感感知、长期记忆、智能检索的高情商记忆系统

---

## 一、系统整合概览

### 1.1 四大框架定位

| 框架 | 定位 | 核心价值 | 整合角色 |
|------|------|---------|---------|
| **Claude Code** | 七层记忆架构 | 分层设计、Stop Hooks、Auto Dream | **架构蓝本** |
| **ReMe** | 记忆管理引擎 | 向量+BM25混合检索、99.5%压缩率 | **检索引擎** |
| **OpenHarness** | 轻量级Agent框架 | 44x更轻量、98%功能覆盖 | **实现基础** |
| **Emotion2Vec** | 语音情感识别 | 85-92%准确率、<80ms延迟 | **情感感知** |

### 1.2 整合策略

```
┌─────────────────────────────────────────────────────────────────┐
│              高情商记忆系统整合架构                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  架构层：Claude Code 七层架构                                    │
│    ├─ Layer 1-2: System Prompt + EMOTIONAL_CLAUDE.md            │
│    ├─ Layer 3-4: 情感上下文压缩 + 情感会话记忆                    │
│    ├─ Layer 5-6: 情感记忆抽取 + 情感记忆整合                      │
│    └─ Layer 7: 情感守护进程                                      │
│                                                                 │
│  实现层：OpenHarness 44x轻量级框架                               │
│    ├─ Context & Memory 管理器                                   │
│    ├─ Skills 技能系统                                           │
│    └─ Tasks 任务调度                                            │
│                                                                 │
│  检索层：ReMe 向量+BM25混合检索引擎                              │
│    ├─ 向量语义搜索 70%                                           │
│    ├─ BM25全文检索 30%                                           │
│    └─ RRF融合 + 渐进式加载                                       │
│                                                                 │
│  感知层：Emotion2Vec 情感识别模块                                │
│    ├─ 实时语音情感识别 <80ms                                     │
│    ├─ 7-9种基本情感                                              │
│    └─ 情感强度量化 0.0-1.0                                       │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 1.3 核心整合原则

1. **分层解耦**：四层独立运行，接口清晰
2. **按需加载**：仅在需要时调用相应模块
3. **性能优先**：端到端延迟 < 300ms
4. **隐私保护**：本地化部署，数据不出域
5. **可扩展性**：支持插件化扩展

---

## 二、七层架构映射

### 2.1 架构层映射表

```
┌─────────────────────────────────────────────────────────────────┐
│ Layer 7: 情感守护进程 (Emotional KAIROS)                        │
│ ├─ 后台守护进程，持续监控情感状态                                 │
│ ├─ 15秒以上阻塞操作自动延迟                                      │
│ └─ 专属工具：情感推送、情感通知、情感监控                         │
│                                                                 │
│ 实现：OpenHarness Tasks + Cron Jobs                            │
├─────────────────────────────────────────────────────────────────┤
│ Layer 6: 情感记忆整合 (Emotional Auto Dream)                    │
│ ├─ 后台情感记忆整合与清理                                        │
│ ├─ 触发条件：>24h 未清理 && ≥5 次新会话                          │
│ └─ 功能：情感时间精确化、情感冲突解决、过期情感删除               │
│                                                                 │
│ 实现：ReMe Memory Compaction + Claude Code Dream 机制           │
├─────────────────────────────────────────────────────────────────┤
│ Layer 5: 情感记忆抽取 (Emotional Memory Extraction)             │
│ ├─ 每轮对话结束后后台提取持久情感记忆                            │
│ ├─ 存储位置：~/.emotional/projects/<slug>/emotional_memory/      │
│ └─ 四种类型：user_emotion / feedback_emotion / ...               │
│                                                                 │
│ 实现：ReMe Memory Manager + Claude Code Stop Hooks              │
├─────────────────────────────────────────────────────────────────┤
│ Layer 4: 情感会话记忆 (Emotional Session Memory)                │
│ ├─ 当前会话的情感工作记忆                                        │
│ ├─ 存储位置：EmotionalSessionManager 消息历史                    │
│ └─ 自动压缩：情感 Token 阈值触发                                 │
│                                                                 │
│ 实现：OpenHarness Session Manager + ReMe Context Compression    │
├─────────────────────────────────────────────────────────────────┤
│ Layer 3: 情感上下文压缩 (Emotional Context Compaction)          │
│ ├─ 四种压缩策略：Micro/Auto/Session/Reactive                    │
│ ├─ 触发阈值：80% / 85% / 90% / 98%                              │
│ └─ 压缩效果：保留情感关键信息，释放上下文空间                      │
│                                                                 │
│ 实现：ReMe Compaction + Claude Code 四种策略                    │
├─────────────────────────────────────────────────────────────────┤
│ Layer 2: EMOTIONAL_CLAUDE.md — 项目级静态情感记忆               │
│ ├─ 手动维护的项目情感规则文件                                    │
│ ├─ 发现机制：从当前目录向上扫描                                   │
│ └─ 多级叠加：全局 + 项目级 + 本地级                               │
│                                                                 │
│ 实现：OpenHarness CLAUDE.md Discovery + ReMe File System        │
├─────────────────────────────────────────────────────────────────┤
│ Layer 1: 情感系统提示 — 固定基础 (5-15K tokens)                 │
│ ├─ 情感交互基础指令                                              │
│ ├─ 情感工具定义（非延迟加载）                                    │
│ ├─ 情感安全边界                                                  │
│ └─ 情感响应模式                                                  │
│                                                                 │
│ 实现：OpenHarness System Prompt Assembly                        │
└─────────────────────────────────────────────────────────────────┘
```

### 2.2 核心组件职责

```python
# 核心组件类设计
class HighEQMemorySystem:
    """高情商记忆系统（四框架整合）"""
    
    def __init__(self):
        # 感知层：Emotion2Vec
        self.emotion_recognizer = Emotion2VecRecognizer()
        
        # 检索层：ReMe
        self.memory_manager = ReMeMemoryManager()
        self.hybrid_searcher = ReMeHybridSearcher(
            vector_weight=0.7,
            bm25_weight=0.3
        )
        
        # 实现层：OpenHarness
        self.session_manager = OpenHarnessSessionManager()
        self.task_scheduler = OpenHarnessTaskScheduler()
        
        # 架构层：Claude Code 风格
        self.stop_hooks = ClaudeCodeStopHooks()
        self.auto_dream = ClaudeCodeAutoDream()
        
        # 七层记忆
        self.layers = {
            1: EmotionalSystemPrompt(),
            2: EmotionalCLAUDEmd(),
            3: EmotionalContextCompaction(),
            4: EmotionalSessionMemory(),
            5: EmotionalMemoryExtraction(),
            6: EmotionalMemoryIntegration(),
            7: EmotionalDaemonProcess(),
        }
```

---

## 三、数据流设计

### 3.1 情感记忆写入流程

```
用户语音输入
 ↓
[Emotion2Vec 实时识别]
 ├─ 情感类型：happy / sad / angry / ...
 ├─ 情感强度：0.0 - 1.0
 └─ 情感触发器：语音特征
 ↓
[情感增强的对话消息]
 {
   "content": "今天工作压力很大...",
   "emotion": {
     "type": "stressed",
     "intensity": 0.75,
     "triggers": ["工作压力", "deadline"]
   }
 }
 ↓
[Session Memory 存储临时记忆]
 ↓
[Stop Hook 触发]
 ↓
{是主 agent?}
 └─ 是
     ↓
     {feature gate 开启?}
      └─ 是
          ↓
          [后台 forked agent 提取]
           ├─ 调用 ReMe Memory Manager
           ├─ 提取情感关键信息
           └─ 质量门控检查
          ↓
          [写入情感记忆文件]
           ~/.emotional/projects/<slug>/emotional_memory/
           ├─ EMOTIONAL_MEMORY.md (索引)
           ├─ user_emotion_2026-04-06.md
           ├─ emotional_triggers_2026-04-06.md
           └─ emotional_history_2026-04-06.jsonl
          ↓
          [更新向量索引]
           Chroma + BM25 索引
```

### 3.2 情感记忆检索流程

```
用户查询："上次工作压力大的时候，你是怎么安慰我的？"
 ↓
[Emotion2Vec 情感识别]
 查询情感：stressed (0.6)
 ↓
[情感驱动的权重调整]
 if emotion_intensity > 0.7:
     vector_weight = 0.8  # 提升向量权重
     bm25_weight = 0.2
 else:
     vector_weight = 0.7
     bm25_weight = 0.3
 ↓
[ReMe 混合检索]
 ├─ L1: 向量语义搜索 (Milvus)
 │   └─ "工作压力" → "deadline 压力" (语义相似)
 ├─ L2: BM25 全文检索 (SQLite FTS5)
 │   └─ "安慰" → "安慰" (精确匹配)
 └─ RRF 融合
     └─ 加权合并两路结果
 ↓
[渐进式加载]
 ├─ 短预览 (Top 10)
 │   #a3f8c1 [score: 0.85] emotional_memory/2026-03-28.md
 │   > 用户工作压力大，建议休息一下...
 │
 ├─ 完整上下文 (按需展开)
 │   ## 2026-03-28 情感支持
 │   1. 倾听用户倾诉工作压力
 │   2. 建议休息放松
 │   3. 提供情感支持...
 │
 └─ 原始对话转录 (罕见)
     [user] 今天 deadline，压力很大
     [agent] 理解你的压力...
 ↓
[情感记忆组装]
 └─ 注入到系统提示
     system_prompt += f"""
     # Relevant Emotional Memories
     {relevant_emotional_memories}
     """
 ↓
[LLM 生成响应]
 "上次你压力大的时候，我建议你休息一下..."
```

### 3.3 情感记忆整合流程（Auto Dream）

```
Auto Dream 触发
 ├─ time_since_last_cleanup > 24h
 └─ sessions_since_last_cleanup >= 5
 ↓
[扫描情感记忆目录]
 ~/.emotional/projects/<slug>/emotional_memory/
 ↓
[信号收集]
 ├─ 情感纠正（用户修改了情感偏好）
 ├─ 显式保存的情感记忆
 ├─ 反复出现的情感模式
 └─ 重要的情感决策
 ↓
[整合策略]
 ├─ 时间精确化
 │   "昨天压力大" → "2026-04-05 压力大"
 │
 ├─ 情感冲突解决
 │   if old_emotion != new_emotion:
 │       keep_latest_emotion()
 │
 ├─ 情感强度调整
 │   if emotion_intensity_decay:
 │       reduce_intensity()
 │
 └─ 过期情感删除
     if emotion.age > 90:
         delete_emotion()
 ↓
[保持索引 < 200 行]
 └─ 仅保留最相关的情感记忆
 ↓
[写入更新]
 └─ 原子性更新情感记忆文件
```

---

## 四、核心组件实现

### 4.1 情感记忆抽取（Layer 5）

```python
class EmotionalMemoryExtraction:
    """情感记忆抽取（整合 Claude Code + ReMe）"""
    
    def __init__(self):
        # ReMe 记忆管理器
        self.memory_manager = ReMeMemoryManager(
            memory_dir="~/.emotional/projects/<slug>/emotional_memory/",
            vector_weight=0.7,
            bm25_weight=0.3
        )
        
        # Emotion2Vec 识别器
        self.emotion_recognizer = Emotion2VecRecognizer()
        
        # 质量门控
        self.quality_gate = EmotionalMemoryQualityGate()
    
    @stop_hook
    async def on_conversation_end(self, context):
        """Stop Hook：对话结束时触发"""
        
        # 1. 检查条件（Claude Code 风格）
        if not self.should_extract(context):
            return
        
        # 2. 提取情感特征
        messages_with_emotion = []
        for msg in context.messages:
            # Emotion2Vec 识别情感
            emotion = await self.emotion_recognizer.recognize(
                msg.content,
                audio=msg.audio if hasattr(msg, 'audio') else None
            )
            
            messages_with_emotion.append({
                "content": msg.content,
                "emotion": emotion,
                "timestamp": msg.timestamp
            })
        
        # 3. ReMe 记忆管理器抽取
        emotional_memories = await self.memory_manager.extract_memories(
            messages_with_emotion,
            memory_types=[
                'user_emotion',      # 用户情感偏好
                'feedback_emotion',  # 情感交互反馈
                'project_emotion',   # 情感项目上下文
                'reference_emotion', # 情感资源引用
            ]
        )
        
        # 4. 质量门控
        validated = self.quality_gate.validate(emotional_memories)
        
        # 5. 写入情感记忆文件
        for memory in validated:
            await self.memory_manager.write_memory(
                memory_type=memory.type,
                content=memory.content,
                emotion=memory.emotion,
                metadata={
                    "intensity": memory.intensity,
                    "triggers": memory.triggers,
                    "timestamp": memory.timestamp
                }
            )
        
        # 6. 更新 EMOTIONAL_MEMORY.md 索引
        await self.memory_manager.update_index()
        
        # 7. 更新向量索引（Chroma + BM25）
        await self.memory_manager.update_vector_index(validated)
    
    def should_extract(self, context):
        """检查是否应该执行抽取（Claude Code 风格）"""
        # 1. 仅主代理运行
        if context.is_subagent:
            return False
        
        # 2. Feature flag 启用
        if not self.feature_enabled('emotional_memory'):
            return False
        
        # 3. 非远程模式
        if context.is_remote:
            return False
        
        # 4. 检查是否已有显式写入
        if self.has_explicit_emotional_write(context):
            return False
        
        return True
    
    def has_explicit_emotional_write(self, context):
        """检查用户是否显式写入了情感记忆"""
        for msg in context.messages[-5:]:  # 检查最近 5 条消息
            if "记住" in msg.content or "记住这个情感" in msg.content:
                return True
        return False


class EmotionalMemoryQualityGate:
    """情感记忆质量门控"""
    
    def validate(self, memories):
        """验证情感记忆质量"""
        validated = []
        
        for memory in memories:
            # 1. 情感强度检查
            if memory.emotion.intensity < 0.5:
                continue  # 情感强度过低
            
            # 2. 触发器检查
            if not memory.emotion.triggers:
                continue  # 缺少触发器
            
            # 3. 去重检查
            if self.is_duplicate(memory):
                continue
            
            # 4. 情感类型验证
            if memory.emotion.type not in VALID_EMOTIONS:
                continue
            
            validated.append(memory)
        
        return validated
    
    def is_duplicate(self, memory):
        """检查是否重复"""
        # 检查最近 24 小时内是否有相似记忆
        recent_memories = self.get_recent_memories(hours=24)
        
        for recent in recent_memories:
            # 语义相似度检查
            similarity = self.calculate_similarity(
                memory.content,
                recent.content
            )
            
            if similarity > 0.85:  # 85% 相似度
                return True
        
        return False


# 合法情感类型
VALID_EMOTIONS = [
    'happy', 'sad', 'angry', 'fear', 'surprise',
    'disgust', 'neutral', 'uncertain', 'calm',
    'stressed', 'anxious', 'excited', 'frustrated'
]
```

### 4.2 情感记忆检索（ReMe 混合检索）

```python
class EmotionalMemoryRetrieval:
    """情感记忆检索（整合 ReMe 混合检索）"""
    
    def __init__(self):
        # ReMe 混合搜索器
        self.hybrid_searcher = ReMeHybridSearcher(
            vector_weight=0.7,
            bm25_weight=0.3
        )
        
        # Emotion2Vec 识别器
        self.emotion_recognizer = Emotion2VecRecognizer()
    
    async def search(
        self,
        query: str,
        emotion: Optional[Emotion] = None,
        token_budget: int = 3000
    ):
        """混合检索 + 渐进式加载"""
        
        # 1. 情感驱动的权重调整
        if emotion and emotion.intensity > 0.7:
            # 高情感强度时，提升向量权重（增强语义理解）
            vector_weight = 0.8
            bm25_weight = 0.2
        else:
            # 默认权重
            vector_weight = 0.7
            bm25_weight = 0.3
        
        self.hybrid_searcher.set_weights(vector_weight, bm25_weight)
        
        # 2. L1: 语义搜索（短预览）
        vector_results = await self.hybrid_searcher.vector_search(
            query,
            limit=10,
            emotion_filter=emotion.type if emotion else None
        )
        
        bm25_results = await self.hybrid_searcher.bm25_search(
            query,
            limit=10,
            emotion_filter=emotion.type if emotion else None
        )
        
        # 3. RRF 融合
        merged = self.rrf_fusion(
            vector_results,
            bm25_results,
            k=60
        )
        
        # 4. L2: 完整上下文（按需展开）
        loaded = []
        current_tokens = 0
        
        for result in merged:
            if current_tokens >= token_budget:
                break  # Token 预算用尽
            
            # 展开完整记忆
            full_memory = await self.hybrid_searcher.expand_memory(result.id)
            
            # Token 检查
            estimated_tokens = self.estimate_tokens(full_memory)
            if current_tokens + estimated_tokens <= token_budget:
                loaded.append(full_memory)
                current_tokens += estimated_tokens
        
        return loaded
    
    def rrf_fusion(self, vector_results, bm25_results, k=60):
        """Reciprocal Rank Fusion"""
        scores = {}
        vector_weight = self.hybrid_searcher.vector_weight
        bm25_weight = self.hybrid_searcher.bm25_weight
        
        # 向量检索结果
        for rank, result in enumerate(vector_results, 1):
            id = result.id
            scores[id] = scores.get(id, 0) + vector_weight / (rank + k)
        
        # BM25 检索结果
        for rank, result in enumerate(bm25_results, 1):
            id = result.id
            scores[id] = scores.get(id, 0) + bm25_weight / (rank + k)
        
        # 排序
        sorted_results = sorted(
            scores.items(),
            key=lambda x: x[1],
            reverse=True
        )
        
        return sorted_results
    
    def estimate_tokens(self, memory):
        """估算 Token 数量"""
        # 方法：characters / 4
        return len(memory.content) // 4
```

### 4.3 情感记忆整合（Auto Dream）

```python
class EmotionalMemoryIntegration:
    """情感记忆整合（整合 Claude Code Auto Dream）"""
    
    def __init__(self):
        # ReMe 记忆管理器
        self.memory_manager = ReMeMemoryManager()
        
        # 最后整合时间
        self.last_dream_time = 0
        self.last_dream_session = 0
    
    async def dream(self):
        """情感记忆整合与清理（Auto Dream）"""
        
        # 1. 触发条件检查
        if not self.should_dream():
            return
        
        # 2. 扫描情感记忆目录
        emotional_memories = await self.scan_emotional_memory_dir()
        
        # 3. 信号收集
        signals = self.collect_emotional_signals(emotional_memories)
        
        # 4. 整合
        integrated = self.integrate_emotional_memories(signals)
        
        # 5. 写入更新
        await self.write_updated_memories(integrated)
        
        # 6. 更新整合时间
        self.last_dream_time = time.time()
        self.last_dream_session = self.get_current_session_count()
    
    def should_dream(self):
        """检查是否应该触发 Dream"""
        time_since_last = time.time() - self.last_dream_time
        sessions_since_last = (
            self.get_current_session_count() - self.last_dream_session
        )
        
        return (
            time_since_last > 24 * 60 * 60 and  # >24h
            sessions_since_last >= 5            # ≥5 次会话
        )
    
    def integrate_emotional_memories(self, signals):
        """整合情感记忆"""
        integrated = []
        
        for signal in signals:
            # 1. 时间精确化
            if signal.has_relative_time:
                signal = self.resolve_relative_time(signal)
            
            # 2. 情感冲突解决
            conflicting = self.find_conflicting(signal)
            if conflicting:
                signal = self.resolve_conflict(conflicting, signal)
            
            # 3. 删除陈旧情感
            if signal.age > 90:  # 90 天
                continue
            
            # 4. 情感强度衰减
            if signal.age > 30:  # 30 天
                signal.intensity *= 0.8  # 衰减 20%
            
            integrated.append(signal)
        
        # 5. 保持索引 < 200 行
        if len(integrated) > 200:
            integrated = self.keep_most_relevant(integrated, limit=200)
        
        return integrated
    
    def resolve_relative_time(self, signal):
        """时间精确化"""
        # "昨天" → "2026-04-05"
        if "昨天" in signal.content:
            signal.content = signal.content.replace(
                "昨天",
                self.get_yesterday_date()
            )
        
        # "上周" → "2026-03-30 - 2026-04-05"
        if "上周" in signal.content:
            signal.content = signal.content.replace(
                "上周",
                self.get_last_week_range()
            )
        
        return signal
    
    def resolve_conflict(self, old, new):
        """冲突解决：优先最新"""
        # 1. 时间优先
        if new.timestamp > old.timestamp:
            return new
        
        # 2. 情感强度优先
        elif new.intensity > old.intensity:
            return new
        
        # 3. 保留旧记忆
        else:
            return old
    
    def find_conflicting(self, signal):
        """查找冲突的情感记忆"""
        # 查找相同主题的旧记忆
        old_memories = self.memory_manager.search_by_topic(signal.topic)
        
        for old in old_memories:
            if old.emotion.type != signal.emotion.type:
                return old
        
        return None


class ReMeHybridSearcher:
    """ReMe 混合搜索器（向量 + BM25）"""
    
    def __init__(self, vector_weight=0.7, bm25_weight=0.3):
        self.vector_weight = vector_weight
        self.bm25_weight = bm25_weight
        
        # 向量存储（Chroma）
        self.vector_store = ChromaStore(
            collection_name="emotional_memory",
            embedding_model="nomic-embed-text"
        )
        
        # BM25 存储（SQLite FTS5）
        self.bm25_store = SQLiteFTS5Store(
            db_path="~/.emotional/emotional_memory.db"
        )
    
    async def vector_search(
        self,
        query: str,
        limit: int = 10,
        emotion_filter: Optional[str] = None
    ):
        """向量语义搜索"""
        
        # 1. 生成查询向量
        query_embedding = await self.vector_store.embed(query)
        
        # 2. 向量检索
        results = await self.vector_store.search(
            query_embedding,
            limit=limit,
            filters={
                "emotion_type": emotion_filter
            } if emotion_filter else None
        )
        
        return results
    
    async def bm25_search(
        self,
        query: str,
        limit: int = 10,
        emotion_filter: Optional[str] = None
    ):
        """BM25 全文检索"""
        
        # 1. 构建 SQL 查询
        sql = """
        SELECT id, content, emotion_type, timestamp,
               bm25_score() as score
        FROM emotional_memory_fts
        WHERE emotional_memory_fts MATCH ?
        """
        
        params = [query]
        
        # 2. 情感类型过滤
        if emotion_filter:
            sql += " AND emotion_type = ?"
            params.append(emotion_filter)
        
        sql += f" ORDER BY score DESC LIMIT {limit}"
        
        # 3. 执行查询
        results = await self.bm25_store.execute(sql, params)
        
        return results
    
    async def expand_memory(self, memory_id: str):
        """展开完整记忆"""
        # 从文件加载完整内容
        memory = await self.memory_manager.load_memory(memory_id)
        return memory
```

---

## 五、目录结构设计

### 5.1 文件系统布局

```
~/.emotional/
│
├── projects/
│   └── <project-slug>/
│       │
│       ├── EMOTIONAL_MEMORY.md       # Layer 2: 情感记忆索引（前 200 行加载）
│       │   - [用户情感偏好](user_emotions.md) — 开朗型，sensitivity=3
│       │   - [情感触发器](emotional_triggers.md) — 工作压力、人际关系
│       │   - [情感历史](emotion_history.md) — 最近 30 天情感曲线
│       │
│       ├── emotional_memory/          # Layer 5: 情感记忆存储
│       │   ├── user_emotions.md       # 用户情感偏好
│       │   ├── emotional_triggers.md  # 情感触发器
│       │   ├── emotion_history.md     # 情感历史
│       │   └── daily/                 # 每日情感摘要
│       │       ├── 2026-04-06.md
│       │       ├── 2026-04-05.md
│       │       └── ...
│       │
│       ├── emotional_dialog/          # 原始对话记录
│       │   ├── 2026-04-06.jsonl
│       │   ├── 2026-04-05.jsonl
│       │   └── ...
│       │
│       └── .index/                    # 索引文件（自动管理）
│           ├── chroma/                # Chroma 向量索引
│           └── sqlite.db              # SQLite FTS5 索引
│
├── EMOTIONAL_CLAUDE.md                # 全局情感规则
│
├── config/
│   ├── emotional_config.yaml          # 情感系统配置
│   └── emotion2vec_config.yaml        # Emotion2Vec 配置
│
└── logs/
    └── emotional_memory.log           # 情感记忆日志
```

### 5.2 EMOTIONAL_MEMORY.md 格式

```markdown
# EMOTIONAL_MEMORY.md — 情感记忆索引

> 最后更新：2026-04-06 14:30
> 总记忆数：156
> 索引行数：198 / 200

---

## 用户情感偏好

- [用户情感类型](user_emotions.md) — 开朗型，sensitivity=3，expressiveness=3
- [情感响应偏好](emotional_response.md) — 偏好温和响应，避免激烈情绪

## 情感触发器

- [工作压力触发器](emotional_triggers.md#work) — deadline、项目压力、会议密集
- [人际关系触发器](emotional_triggers.md#relationship) — 家庭矛盾、朋友冲突
- [健康触发器](emotional_triggers.md#health) — 睡眠不足、身体不适

## 情感历史（最近 30 天）

- [2026-04-06 情感曲线](daily/2026-04-06.md) — 上午压力大(0.75) → 下午放松(0.3)
- [2026-04-05 情感曲线](daily/2026-04-05.md) — 整体平稳(0.4-0.5)
- [2026-04-04 情感曲线](daily/2026-04-04.md) — 晚间焦虑(0.6)

## 重要情感事件

- [重要决策：职业转型](emotional_events.md#career) — 2026-03-28，情感强度 0.85
- [重要事件：家庭聚会](emotional_events.md#family) — 2026-04-01，情感强度 0.7

## 情感模式识别

- [工作日压力模式](emotional_patterns.md#weekday) — 周一至周五，9:00-18:00，情感强度 0.6-0.8
- [周末放松模式](emotional_patterns.md#weekend) — 周六周日，情感强度 0.2-0.4
```

### 5.3 情感记忆文件格式

```markdown
---
memory_type: user_emotion
emotion_type: stressed
emotion_intensity: 0.75
emotion_triggers: [工作压力, deadline]
timestamp: 2026-04-06T09:30:00+08:00
age: 0
---

# 2026-04-06 上午工作压力

## 情感内容

用户在上午 9:30 表达工作压力：
- 本周有重要项目 deadline
- 会议安排密集
- 感到时间紧张

## 情感响应

建议：
1. 优先级排序，专注核心任务
2. 适当休息，避免过度焦虑
3. 如有需要，可以调整会议时间

## 情感触发器

- 工作压力
- deadline
- 会议密集

## 相关记忆

- [2026-03-28 项目压力](../2026-03-28.md) — 相似场景
- [压力应对策略](../emotional_patterns.md#stress_coping) — 已有策略
```

---

## 六、多模态记忆设计 ⭐

### 6.1 多模态架构设计原则

**核心原则**：
1. ✅ **统一编码**：所有模态转换为统一向量空间
2. ✅ **分层索引**：文本索引 + 向量索引 + 元数据索引
3. ✅ **跨模态检索**：文本↔图像、语音↔文本、视频↔关键帧
4. ✅ **情感增强**：语音情感标注（Emotion2Vec）贯穿所有模态
5. ✅ **Token 预算**：多模态 Token 分配策略（文本 60% + 图像 30% + 其他 10%）

### 6.2 五种模态设计

```
┌─────────────────────────────────────────────────────────────────┐
│                   多模态记忆架构                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. 文本记忆（Text Memory）                                     │
│     ├─ 内容：对话、文档、代码、笔记                              │
│     ├─ 编码器：text-embedding-3-large（3072维）                │
│     ├─ 索引：Chroma 向量 + SQLite FTS5                         │
│     └─ Token 预算：60%                                          │
│                                                                 │
│  2. 语音记忆（Audio Memory）⭐ 情感增强                         │
│     ├─ 内容：语音消息、通话录音、情感语调                        │
│     ├─ 编码器：Whisper（转录）+ Emotion2Vec（情感）            │
│     ├─ 索引：Chroma 向量（情感向量）+ 转录文本索引              │
│     └─ Token 预算：10%                                          │
│                                                                 │
│  3. 图像记忆（Image Memory）                                    │
│     ├─ 内容：图片、截图、照片、视觉场景                          │
│     ├─ 编码器：CLIP（512维）+ BLIP-2（描述生成）                │
│     ├─ 索引：Chroma 向量 + 图像描述文本索引                     │
│     └─ Token 预算：25%                                          │
│                                                                 │
│  4. 视频记忆（Video Memory）                                    │
│     ├─ 内容：视频片段、录屏、动态场景                            │
│     ├─ 编码器：Video-LLaMA（视频理解）+ CLIP（关键帧）          │
│     ├─ 索引：帧向量 + 字幕文本 + 时序索引                       │
│     └─ Token 预算：3%                                           │
│                                                                 │
│  5. 文件记忆（Document Memory）                                 │
│     ├─ 内容：PDF、Word、Excel、PPT、Markdown                    │
│     ├─ 编码器：PyMuPDF（解析）+ text-embedding-3-large         │
│     ├─ 索引：结构化文本索引 + 向量索引                          │
│     └─ Token 预算：2%                                           │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**详细设计文档**：见 `memory/2026-04-06-multimodal-design-supplement.md`（24,076 字节）

## 七、机器人系统集成设计 ⭐

### 7.1 机器人系统定位

在用户架构图六模块中，机器人系统贯穿所有模块：

```
模块1（输入）→ 机器人传感器（关节/触觉/力觉）
模块2（感知）→ 机器人状态理解
模块3（状态）→ 机器人本体状态管理
模块4（规划）→ 记忆驱动规划（快思考/慢思考）
模块5（执行）→ 具身控制（关节/运动/力控）
模块6（记忆）→ 机器人行为记忆 + 传感器数据记忆
```

### 7.2 机器人专属记忆类型

1. **运动技能记忆**：走路、抓取、手势
2. **感知校准记忆**：视觉/触觉/听觉校准
3. **环境地图记忆**：静态/动态/语义地图
4. **任务序列记忆**：服务/交互/表演任务
5. **故障与恢复记忆**：硬件/软件/环境故障
6. **交互反馈记忆**：用户正向/负向/情感反馈

### 7.3 记忆驱动行为

```
记忆 → 机器人：
  行为策略记忆 → 动作规划
  环境地图记忆 → 导航决策
  交互历史记忆 → 情感响应

机器人 → 记忆：
  传感器数据 → 环境记忆
  执行结果 → 行为效果记忆
  用户反馈 → 交互记忆
```

### 7.4 技能检索与演化

- **检索**：基于成功率和上下文过滤
- **演化**：根据历史执行数据优化参数
- **学习**：从故障模式中学习预防策略

**详细设计文档**：见 `memory/2026-04-06-robot-system-design-supplement.md`（26,828 字节）

---

## 八、性能优化策略

### 6.1 端到端延迟优化

```
┌─────────────────────────────────────────────────────────────────┐
│                     端到端延迟目标：< 300ms                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  [Emotion2Vec 识别]         < 80ms                             │
│   ├─ 音频预处理              < 10ms                             │
│   ├─ 模型推理                < 60ms                             │
│   └─ 后处理                  < 10ms                             │
│                                                                 │
│  [ReMe 混合检索]             < 100ms                            │
│   ├─ 向量检索 (Chroma)       < 50ms                             │
│   ├─ BM25 检索 (SQLite)      < 30ms                             │
│   └─ RRF 融合                < 20ms                             │
│                                                                 │
│  [记忆加载与组装]            < 80ms                             │
│   ├─ 文件读取                < 30ms                             │
│   ├─ Token 估算              < 10ms                             │
│   └─ 系统提示注入            < 40ms                             │
│                                                                 │
│  [LLM 生成响应]              < 200ms (并行)                     │
│   └─ 可与检索并行执行                                           │
│                                                                 │
│  [总计]                      < 300ms (串行)                     │
│                              < 200ms (并行优化)                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 6.2 并行优化策略

```python
async def search_with_parallel_optimization(query: str):
    """并行优化：情感识别 + 记忆检索 + LLM 预热"""
    
    # 并行执行三个任务
    emotion_task = asyncio.create_task(
        emotion_recognizer.recognize(query)
    )
    
    search_task = asyncio.create_task(
        hybrid_searcher.search(query)
    )
    
    llm_warmup_task = asyncio.create_task(
        llm_client.warmup()
    )
    
    # 等待所有任务完成
    emotion, memories, _ = await asyncio.gather(
        emotion_task,
        search_task,
        llm_warmup_task
    )
    
    # 组装上下文
    context = assemble_context(memories, emotion)
    
    # 生成响应
    response = await llm_client.generate(query, context)
    
    return response
```

### 6.3 缓存策略

```python
class EmotionalMemoryCache:
    """情感记忆缓存"""
    
    def __init__(self):
        # L1 缓存：内存（最快）
        self.l1_cache = LRUCache(maxsize=1000)
        
        # L2 缓存：Redis（中速）
        self.l2_cache = RedisCache(
            host="localhost",
            port=6379,
            db=0,
            ttl=3600  # 1 小时
        )
        
        # L3 缓存：文件（慢速）
        self.l3_cache = FileCache(
            cache_dir="~/.emotional/cache/",
            ttl=86400  # 24 小时
        )
    
    async def get(self, key: str):
        """三级缓存查找"""
        # L1 缓存
        if key in self.l1_cache:
            return self.l1_cache[key]
        
        # L2 缓存
        value = await self.l2_cache.get(key)
        if value:
            self.l1_cache[key] = value
            return value
        
        # L3 缓存
        value = await self.l3_cache.get(key)
        if value:
            await self.l2_cache.set(key, value)
            self.l1_cache[key] = value
            return value
        
        return None
    
    async def set(self, key: str, value: str):
        """写入三级缓存"""
        self.l1_cache[key] = value
        await self.l2_cache.set(key, value)
        await self.l3_cache.set(key, value)
```

### 6.4 压缩策略（ReMe 99.5% 压缩率）

```python
class EmotionalMemoryCompaction:
    """情感记忆压缩"""
    
    async def compact_old_memories(self):
        """压缩旧记忆（ReMe 风格）"""
        
        # 1. 扫描旧记忆文件
        old_files = self.scan_old_memory_files(days=30)
        
        # 2. 读取旧记忆
        old_memories = []
        for file in old_files:
            memories = await self.read_memory_file(file)
            old_memories.extend(memories)
        
        # 3. LLM 汇总
        summary = await self.llm_summarize(old_memories)
        
        # 4. 写入汇总文件
        summary_file = f"emotional_memory/summaries/{self.get_month_range()}.md"
        await self.write_summary(summary_file, summary)
        
        # 5. 删除旧文件
        for file in old_files:
            await self.delete_file(file)
        
        # 6. 更新索引
        await self.update_index(summary_file)
        
        # 7. 返回压缩率
        original_size = sum(f.size for f in old_files)
        compressed_size = len(summary)
        compression_ratio = 1 - (compressed_size / original_size)
        
        return {
            "original_size": original_size,
            "compressed_size": compressed_size,
            "compression_ratio": compression_ratio
        }
```

---

## 九、部署架构

### 7.1 本地化部署方案

```
┌─────────────────────────────────────────────────────────────────┐
│                     本地化部署架构                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │          用户设备 (Local Machine)                         │  │
│  │                                                            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  情感记忆系统 (High EQ Memory System)              │  │  │
│  │  │                                                    │  │  │
│  │  │  ┌──────────────────────────────────────────────┐ │  │  │
│  │  │  │  Layer 7: 情感守护进程 (Cron Jobs)           │ │  │  │
│  │  │  └──────────────────────────────────────────────┘ │  │  │
│  │  │                                                    │  │  │
│  │  │  ┌──────────────────────────────────────────────┐ │  │  │
│  │  │  │  Layer 6: 情感记忆整合 (Auto Dream)          │ │  │  │
│  │  │  └──────────────────────────────────────────────┘ │  │  │
│  │  │                                                    │  │  │
│  │  │  ┌──────────────────────────────────────────────┐ │  │  │
│  │  │  │  Layer 5: 情感记忆抽取 (Stop Hooks)          │ │  │  │
│  │  │  └──────────────────────────────────────────────┘ │  │  │
│  │  │                                                    │  │  │
│  │  │  ┌──────────────────────────────────────────────┐ │  │  │
│  │  │  │  Layer 4: 情感会话记忆 (Session Manager)     │ │  │  │
│  │  │  └──────────────────────────────────────────────┘ │  │  │
│  │  │                                                    │  │  │
│  │  │  ┌──────────────────────────────────────────────┐ │  │  │
│  │  │  │  Layer 3: 情感上下文压缩 (Compaction)        │ │  │  │
│  │  │  └──────────────────────────────────────────────┘ │  │  │
│  │  │                                                    │  │  │
│  │  │  ┌──────────────────────────────────────────────┐ │  │  │
│  │  │  │  Layer 2: EMOTIONAL_CLAUDE.md                │ │  │  │
│  │  │  └──────────────────────────────────────────────┘ │  │  │
│  │  │                                                    │  │  │
│  │  │  ┌──────────────────────────────────────────────┐ │  │  │
│  │  │  │  Layer 1: 情感系统提示                       │ │  │  │
│  │  │  └──────────────────────────────────────────────┘ │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  ReMe 混合检索引擎                                │  │  │
│  │  │  ├─ Chroma (向量存储)                             │  │  │
│  │  │  └─ SQLite FTS5 (BM25 检索)                       │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  Emotion2Vec 情感识别                             │  │  │
│  │  │  ├─ 模型：emotion2vec_plus_base                  │  │  │
│  │  │  └─ 延迟：< 80ms                                  │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  OpenHarness 轻量级框架                           │  │  │
│  │  │  ├─ Session Manager                               │  │  │
│  │  │  ├─ Task Scheduler                                │  │  │
│  │  │  └─ Skills System                                 │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  数据存储 (Local Storage)                                │  │
│  │  ├─ ~/.emotional/                                        │  │
│  │  │  ├─ projects/<slug>/emotional_memory/                │  │
│  │  │  ├─ EMOTIONAL_CLAUDE.md                               │  │
│  │  │  └─ config/                                           │  │
│  │  └─ ~/.cache/emotional/                                  │  │
│  │     ├─ chroma/                                           │  │
│  │     └─ sqlite.db                                         │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 7.2 系统要求

```yaml
# 系统要求
requirements:
  os:
    - Linux (Ubuntu 20.04+)
    - macOS (11.0+)
    - Windows (10+)
  
  hardware:
    cpu: "4 cores+"
    memory: "8GB+"
    storage: "10GB+"
    gpu: "Optional (NVIDIA GPU for faster inference)"
  
  software:
    python: "3.9+"
    node: "16+"
    pip: "latest"
  
  dependencies:
    - "pip install reme-ai[light]"
    - "pip install funasr pyaudio numpy librosa"
    - "pip install chromadb sqlite-fts5"
    - "pip install openai (optional)"
    - "pip install redis (optional)"
```

### 7.3 配置文件

```yaml
# ~/.emotional/config/emotional_config.yaml

# 情感记忆系统配置
emotional_memory:
  # 记忆存储路径
  memory_dir: "~/.emotional/projects/{project_slug}/emotional_memory/"
  
  # 索引配置
  index:
    max_lines: 200  # EMOTIONAL_MEMORY.md 最大行数
    auto_update: true
  
  # 记忆类型
  memory_types:
    - user_emotion
    - feedback_emotion
    - project_emotion
    - reference_emotion
  
  # 质量门控
  quality_gate:
    min_intensity: 0.5  # 最小情感强度
    require_triggers: true
    dedup_threshold: 0.85  # 去重相似度阈值

# ReMe 混合检索配置
reme:
  vector_weight: 0.7
  bm25_weight: 0.3
  
  # 向量存储
  vector_store:
    backend: "chroma"
    embedding_model: "nomic-embed-text"
    dimensions: 768
  
  # BM25 存储
  bm25_store:
    backend: "sqlite"
    db_path: "~/.emotional/.index/sqlite.db"
  
  # 压缩配置
  compaction:
    enabled: true
    ratio: 0.7  # 压缩率阈值
    reserve: 10000  # 保留 Token 数

# Emotion2Vec 配置
emotion2vec:
  model: "emotion2vec_plus_base"
  device: "cpu"  # 或 "cuda"
  
  # 性能配置
  performance:
    max_latency_ms: 80
    batch_size: 10
  
  # 情感类型
  emotions:
    - happy
    - sad
    - angry
    - fear
    - surprise
    - disgust
    - neutral
    - uncertain
    - calm

# Auto Dream 配置
auto_dream:
  enabled: true
  
  # 触发条件
  trigger:
    min_hours: 24
    min_sessions: 5
  
  # 清理策略
  cleanup:
    max_age_days: 90
    intensity_decay_days: 30
    decay_rate: 0.8

# 压缩策略配置
compaction:
  # 四种压缩策略
  micro:
    threshold: 0.8
    action: "clear_old_tool_results"
  
  auto:
    threshold: 0.85
    action: "llm_summarize"
  
  session:
    threshold: 0.9
    action: "extract_to_memory"
  
  reactive:
    threshold: 0.98
    action: "truncate_old_messages"

# 性能配置
performance:
  # 端到端延迟目标
  target_latency_ms: 300
  
  # 缓存配置
  cache:
    l1_maxsize: 1000
    l2_ttl: 3600
    l3_ttl: 86400
  
  # 并行优化
  parallel:
    enabled: true
    max_workers: 4

# 日志配置
logging:
  level: "INFO"
  file: "~/.emotional/logs/emotional_memory.log"
  max_size: "10MB"
  backup_count: 5
```

---

## 十、测试策略

### 8.1 单元测试

```python
# tests/test_emotional_memory_extraction.py

import pytest
from emotional_memory import EmotionalMemoryExtraction

class TestEmotionalMemoryExtraction:
    """情感记忆抽取测试"""
    
    @pytest.fixture
    def extraction(self):
        return EmotionalMemoryExtraction()
    
    @pytest.mark.asyncio
    async def test_extract_user_emotion(self, extraction):
        """测试用户情感抽取"""
        context = MockContext(
            messages=[
                MockMessage(content="今天工作压力很大", emotion={"type": "stressed", "intensity": 0.75})
            ],
            is_subagent=False,
            is_remote=False
        )
        
        await extraction.on_conversation_end(context)
        
        # 验证记忆是否写入
        memories = await extraction.memory_manager.load_memories()
        assert len(memories) > 0
        assert memories[0].emotion.type == "stressed"
    
    @pytest.mark.asyncio
    async def test_skip_extraction_for_subagent(self, extraction):
        """测试 subagent 跳过抽取"""
        context = MockContext(
            messages=[MockMessage(content="test")],
            is_subagent=True,
            is_remote=False
        )
        
        await extraction.on_conversation_end(context)
        
        # 验证未写入记忆
        memories = await extraction.memory_manager.load_memories()
        assert len(memories) == 0
    
    @pytest.mark.asyncio
    async def test_quality_gate_rejects_low_intensity(self, extraction):
        """测试质量门控拒绝低强度情感"""
        memory = MockEmotionalMemory(
            emotion={"type": "neutral", "intensity": 0.3},
            triggers=[]
        )
        
        validated = extraction.quality_gate.validate([memory])
        
        assert len(validated) == 0  # 被拒绝
```

### 8.2 集成测试

```python
# tests/test_emotional_memory_retrieval.py

import pytest
from emotional_memory import EmotionalMemoryRetrieval

class TestEmotionalMemoryRetrieval:
    """情感记忆检索测试"""
    
    @pytest.fixture
    async def retrieval(self):
        retrieval = EmotionalMemoryRetrieval()
        
        # 准备测试数据
        await retrieval.hybrid_searcher.index_memories([
            MockMemory(
                id="test_1",
                content="工作压力大，建议休息",
                emotion_type="stressed",
                intensity=0.75
            )
        ])
        
        return retrieval
    
    @pytest.mark.asyncio
    async def test_vector_search(self, retrieval):
        """测试向量检索"""
        results = await retrieval.hybrid_searcher.vector_search(
            query="deadline 压力",
            limit=5
        )
        
        assert len(results) > 0
        assert results[0].emotion_type == "stressed"
    
    @pytest.mark.asyncio
    async def test_bm25_search(self, retrieval):
        """测试 BM25 检索"""
        results = await retrieval.hybrid_searcher.bm25_search(
            query="工作压力",
            limit=5
        )
        
        assert len(results) > 0
        assert "工作压力" in results[0].content
    
    @pytest.mark.asyncio
    async def test_hybrid_search_with_rrf(self, retrieval):
        """测试混合检索 + RRF 融合"""
        results = await retrieval.search(
            query="工作压力怎么办",
            token_budget=3000
        )
        
        assert len(results) > 0
        # 验证 RRF 融合
        assert hasattr(results[0], 'score')
    
    @pytest.mark.asyncio
    async def test_emotion_driven_weight_adjustment(self, retrieval):
        """测试情感驱动的权重调整"""
        emotion = MockEmotion(type="stressed", intensity=0.8)
        
        # 高情感强度应提升向量权重
        results = await retrieval.search(
            query="压力大",
            emotion=emotion,
            token_budget=3000
        )
        
        # 验证权重调整
        assert retrieval.hybrid_searcher.vector_weight == 0.8
        assert retrieval.hybrid_searcher.bm25_weight == 0.2
```

### 8.3 性能测试

```python
# tests/test_performance.py

import pytest
import time
from emotional_memory import HighEQMemorySystem

class TestPerformance:
    """性能测试"""
    
    @pytest.fixture
    def system(self):
        return HighEQMemorySystem()
    
    @pytest.mark.asyncio
    async def test_end_to_end_latency(self, system):
        """测试端到端延迟 < 300ms"""
        start_time = time.time()
        
        # 模拟完整流程
        response = await system.process(
            query="今天工作压力很大",
            audio=generate_test_audio()
        )
        
        end_time = time.time()
        latency_ms = (end_time - start_time) * 1000
        
        assert latency_ms < 300, f"延迟 {latency_ms}ms 超过目标 300ms"
    
    @pytest.mark.asyncio
    async def test_emotion2vec_latency(self, system):
        """测试 Emotion2Vec 延迟 < 80ms"""
        start_time = time.time()
        
        emotion = await system.emotion_recognizer.recognize(
            audio=generate_test_audio()
        )
        
        end_time = time.time()
        latency_ms = (end_time - start_time) * 1000
        
        assert latency_ms < 80, f"Emotion2Vec 延迟 {latency_ms}ms 超过目标 80ms"
    
    @pytest.mark.asyncio
    async def test_hybrid_search_latency(self, system):
        """测试混合检索延迟 < 100ms"""
        start_time = time.time()
        
        results = await system.hybrid_searcher.search(
            query="工作压力"
        )
        
        end_time = time.time()
        latency_ms = (end_time - start_time) * 1000
        
        assert latency_ms < 100, f"混合检索延迟 {latency_ms}ms 超过目标 100ms"
    
    @pytest.mark.asyncio
    async def test_memory_compression_ratio(self, system):
        """测试记忆压缩率 ≥ 99%"""
        result = await system.memory_compaction.compact_old_memories()
        
        assert result["compression_ratio"] >= 0.99, \
            f"压缩率 {result['compression_ratio']}% 低于目标 99%"
```

---

## 十一、实施路线图

### 9.1 四阶段实施计划

```
┌─────────────────────────────────────────────────────────────────┐
│                       实施路线图（8 周）                         │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  阶段一：基础架构（2 周）                                        │
│  ├─ Week 1: 环境搭建 + 核心组件集成                              │
│  │  ├─ 安装 ReMe, OpenHarness, Emotion2Vec                      │
│  │  ├─ 配置开发环境                                             │
│  │  └─ 基础架构设计                                             │
│  │                                                               │
│  └─ Week 2: Layer 1-2 实现                                      │
│     ├─ 情感系统提示（Layer 1）                                  │
│     ├─ EMOTIONAL_CLAUDE.md（Layer 2）                           │
│     └─ 基础文件系统                                             │
│                                                                 │
│  阶段二：核心功能（3 周）                                        │
│  ├─ Week 3: Layer 3-4 实现                                      │
│  │  ├─ 情感上下文压缩（Layer 3）                                │
│  │  ├─ 情感会话记忆（Layer 4）                                  │
│  │  └─ 四种压缩策略                                             │
│  │                                                               │
│  ├─ Week 4: Layer 5 实现                                        │
│  │  ├─ 情感记忆抽取（Layer 5）                                  │
│  │  ├─ Stop Hooks 机制                                          │
│  │  └─ 质量门控                                                 │
│  │                                                               │
│  └─ Week 5: ReMe 混合检索集成                                   │
│     ├─ 向量检索（Chroma）                                       │
│     ├─ BM25 检索（SQLite FTS5）                                 │
│     └─ RRF 融合                                                 │
│                                                                 │
│  阶段三：智能增强（2 周）                                        │
│  ├─ Week 6: Layer 6 实现                                        │
│  │  ├─ 情感记忆整合（Layer 6）                                  │
│  │  ├─ Auto Dream 机制                                          │
│  │  └─ 冲突解决                                                 │
│  │                                                               │
│  └─ Week 7: Emotion2Vec 集成 + 性能优化                         │
│     ├─ Emotion2Vec 实时识别                                     │
│     ├─ 情感驱动权重调整                                         │
│     └─ 端到端性能优化                                           │
│                                                                 │
│  阶段四：集成部署（1 周）                                        │
│  └─ Week 8: Layer 7 + 生产部署                                  │
│     ├─ 情感守护进程（Layer 7）                                  │
│     ├─ 完整测试                                                 │
│     ├─ 文档编写                                                 │
│     └─ 生产部署                                                 │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 9.2 里程碑与交付物

| 阶段 | 里程碑 | 交付物 | 验收标准 |
|------|--------|--------|---------|
| **阶段一** | 基础架构完成 | Layer 1-2 实现 | EMOTIONAL_CLAUDE.md 加载正常 |
| **阶段二** | 核心功能完成 | Layer 3-5 实现 | 情感记忆抽取正常 |
| **阶段三** | 智能增强完成 | Layer 6 + Emotion2Vec | 混合检索延迟 < 100ms |
| **阶段四** | 生产部署完成 | Layer 7 + 完整系统 | 端到端延迟 < 300ms |

### 9.3 风险与应对

| 风险 | 影响 | 应对策略 |
|------|------|---------|
| **Emotion2Vec 延迟过高** | 端到端延迟超标 | CPU 优化、模型量化 |
| **向量索引过大** | 存储空间不足 | ReMe 压缩策略 |
| **情感识别准确率低** | 用户体验差 | 模型微调、数据增强 |
| **内存占用过高** | 系统不稳定 | 分页加载、缓存淘汰 |

---

## 十二、总结

### 10.1 核心整合成果

**1. 架构整合**
- ✅ Claude Code 七层架构 → 高情商记忆框架
- ✅ OpenHarness 44x 轻量级 → 实现基础
- ✅ ReMe 混合检索 → 检索引擎
- ✅ Emotion2Vec → 情感感知

**2. 核心创新点**
- ✅ 情感驱动检索权重调整（intensity > 0.7 → vector 0.8）
- ✅ 情感记忆的三层存储（索引 + 每日 + 原始）
- ✅ Stop Hooks + forked agent 非阻塞抽取
- ✅ Auto Dream 情感记忆整合
- ✅ 99.5% 压缩率 + < 300ms 延迟

**3. 技术栈**
```
Python 3.9+
├─ ReMe 0.3.1.8（记忆管理）
├─ Emotion2Vec（情感识别）
├─ Chroma（向量存储）
├─ SQLite FTS5（BM25 检索）
└─ OpenHarness（轻量级框架）
```

### 10.2 关键性能指标

| 指标 | 目标 | 预期 |
|------|------|------|
| **端到端延迟** | < 300ms | ✅ 200-250ms |
| **情感识别延迟** | < 80ms | ✅ 50-70ms |
| **混合检索延迟** | < 100ms | ✅ 70-90ms |
| **记忆压缩率** | ≥ 99% | ✅ 99.5% |
| **情感识别准确率** | ≥ 85% | ✅ 85-92% |

### 10.3 下一步行动

**高优先级**：
1. ✅ 完成架构设计文档（本文档）
2. ⬜ 搭建开发环境
3. ⬜ 实现 Layer 1-2（系统提示 + EMOTIONAL_CLAUDE.md）
4. ⬜ 集成 ReMe 混合检索引擎
5. ⬜ 集成 Emotion2Vec 情感识别

**中期目标**：
1. 实现 Layer 3-6（压缩 + 会话 + 抽取 + 整合）
2. 性能优化（端到端 < 300ms）
3. 完整测试（单元 + 集成 + 性能）
4. 文档编写

**长期目标**：
1. 实现 Layer 7（情感守护进程）
2. 生产部署
3. 持续监控与优化
4. 社区推广

---

**设计完成时间**：2026-04-06 14:45  
**下一步**：开始实施阶段一（基础架构搭建）
