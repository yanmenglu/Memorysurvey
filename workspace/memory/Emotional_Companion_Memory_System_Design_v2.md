# 情感陪伴记忆系统设计方案 v2.0

> **融合版本**：高情商记忆架构 + TEMPR 六路检索 + 情感陪伴场景  
> **设计时间**：2026-04-20  
> **核心创新**：情感作为记忆的第一公民，检索与情感深度融合

---

## 📋 执行摘要

### 为什么需要重新设计？

| 问题 | 旧版方案 | 本版改进 |
|------|---------|---------|
| 检索维度 | TEMPR 四路（无情感维度） | **八路检索**（新增情感维度 E2V + 多巴胺 D + Engram G） |
| 情感与检索分离 | 情感只用于打标签 | 情感驱动检索权重、召回排序、演化策略 |
| 记忆组织 | 按时间/语义分 | **编译真相 + 时间线**双层数据模型（借鉴 GBrain） |
| 成长机制 | 6级经验值 | 6级情商 + 六维评分 + 主动关怀等级 |
| 隐私保护 | 简单三级 | 情感敏感度分级 + 情感遗忘权 |

### 核心设计原则

1. **情感第一公民**：每条记忆都有情感向量，检索时情感权重占比 30%
2. **短期也检索**：不做全拼上下文，短期记忆也走检索（Token ↓ 90%）
3. **编译真相 + 时间线**：记忆有"当前最佳理解"和"证据链"两层
4. **主动关怀**：从被动响应升级为主动预警和预防性支持
5. **全本地免费**：Chroma + Ollama + Emotion2Vec，零云依赖

---

## 🏗️ 系统架构总览

```
┌──────────────────────────────────────────────────────────────────┐
│                    情感陪伴记忆系统 v2.0                           │
├──────────────────────────────────────────────────────────────────┤
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  输入层：多模态感知                                        │    │
│  │  • 语音输入 → Emotion2Vec 情感识别（85-92% 准确率）        │    │
│  │  • 文本输入 → NLP 情感分析 + 意图识别                      │    │
│  │  • 多模态融合 → 情感向量（主情感 + 强度 + 置信度）         │    │
│  └──────────────────────────────────────────────────────────┘    │
│                              ↓                                     │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  检索层：八路混合检索 ⭐ 核心创新                          │    │
│  │  T: Temporal（时间范围）    W: 0.08                       │    │
│  │  E: Entity-based（实体关系） W: 0.15                      │    │
│  │  M: Meaning（语义相似度）   W: 0.25                      │    │
│  │  P: Phrase（BM25 精确匹配） W: 0.12                      │    │
│  │  E2V: Emotion（情感共鸣）   W: 0.20 ⭐ 新增               │    │
│  │  D: Dopamine（多巴胺门控）  W: 0.08 ⭐ 新增               │    │
│  │  G: Engram（Hash N-gram）   W: 0.07 ⭐ 新增               │    │
│  │  R: Relationship（关系图谱） W: 0.05 ⭐ 新增              │    │
│  │  ─────────────────────────────────────                    │    │
│  │  RRF 融合 → 短期 Top-K(10) + 长期 Top-K(10) = 20条       │    │
│  └──────────────────────────────────────────────────────────┘    │
│                              ↓                                     │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  三层记忆存储                                              │    │
│  │                                                            │    │
│  │  Layer 1: 情感工作记忆 (EWM) ─ 蓝色 ─ 内存               │    │
│  │  • 实时情感轨迹（< 1小时，衰减 0.95/min）                  │    │
│  │  • 当前对话上下文                                          │    │
│  │  • 情感缓冲区（最近情感状态队列）                          │    │
│  │                                                            │    │
│  │  Layer 2: 情景记忆 (EMS) ─ 绿色 ─ Chroma 向量库           │    │
│  │  • 编译真相（当前最佳理解，新证据时重写）                  │    │
│  │  • 时间线（证据链，只追加不修改）                          │    │
│  │  • 情感丰富的事件记忆 + 重要性评分                         │    │
│  │  • 实体关系图谱（人-事-情三元组）                          │    │
│  │                                                            │    │
│  │  Layer 3: 情感知识库 (EKB) ─ 紫色 ─ Markdown + Mem0       │    │
│  │  • 用户情感画像（基线 + 稳定性 + 偏好）                   │    │
│  │  • 长期情感模式（触发条件 + 频率 + 季节性）               │    │
│  │  • Big Five 人格模型（持续演化）                           │    │
│  │  • 关系动态（信任度 + 亲密度 + 参与度）                   │    │
│  │  • 情感响应策略库                                          │    │
│  └──────────────────────────────────────────────────────────┘    │
│                              ↓                                     │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  演化层：记忆巩固与成长                                    │    │
│  │  • 实时演化：时间精确化 + 冲突检测 + 实体合并（< 50ms）    │    │
│  │  • 周期性演化：Light → REM → Deep 三阶段（每日 3:00）     │    │
│  │  • 情商成长：6 级等级（Novice → Grandmaster）              │    │
│  │  • 六维评分：频率 + 相关性 + 多样性 + 活跃度 + 稳定性 + 密度 │
│  │  • 三重门槛晋升：分数 ≥ 0.75 ∧ 召回 ≥ 3 ∧ 多样性 ≥ 0.5   │    │
│  └──────────────────────────────────────────────────────────┘    │
│                              ↓                                     │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  输出层：情感适应响应                                      │    │
│  │  • LLM 生成（System Prompt 含角色 + 压缩长期记忆）        │    │
│  │  • 情感策略引擎（基于用户画像选择语气/强度/方法）          │    │
│  │  • 主动关怀触发器（基于情感模式预警）                     │    │
│  └──────────────────────────────────────────────────────────┘    │
│                                                                    │
│  ┌──────────────────────────────────────────────────────────┐    │
│  │  底层引擎：Mem0 + Chroma + Ollama/nomic + Emotion2Vec     │    │
│  │  • 全本地部署 · 零云依赖 · 隐私安全                        │    │
│  └──────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🔬 核心创新详解

### 创新一：八路混合检索 + 情感驱动融合

**为什么从四路扩展到八路？**

原 TEMPR 四路（Temporal, Entity, Meaning, Phrase）解决了"事实检索"问题，但缺少情感维度。
情感陪伴场景中，**情感共鸣**比事实准确性更重要——用户悲伤时，需要找回上次被安慰的记忆，而不是上次讨论技术方案的记录。

```python
def retrieve_emotional(
    query: str,
    current_emotion: EmotionVector,
    user_profile: UserProfile,
    top_k: int = 10
) -> List[Memory]:
    """
    八路混合检索 + 情感驱动融合
    """
    
    # === 第一阶段：八路并行检索 ===
    
    # T: Temporal - 时间范围过滤
    temporal = filter_by_time(
        memory_pool,
        last_n_days=7,
        boost_recent=True,
        seasonal_boost=user_profile.get_seasonal_patterns()  # 季节性加权
    )
    
    # E: Entity-based - 实体检索
    entity = search_by_entities(
        query,
        memory_pool,
        entity_extractor="spacy",
        relationship_graph=user_profile.relationship_graph  # 关系图谱增强
    )
    
    # M: Meaning - 语义检索
    semantic = vector_search(
        query,
        memory_pool,
        embedding_model="nomic-embed-text",  # 768维
        top_k=50
    )
    
    # P: Phrase - BM25 精确匹配
    phrase = bm25_search(query, memory_pool, top_k=50)
    
    # E2V: Emotion - 情感共鸣检索 ⭐ 新增
    emotion = search_by_emotion(
        current_emotion=current_emotion,
        memory_pool=memory_pool,
        emotion_model="emotion2vec",
        similarity_threshold=0.7  # 情感相似度 ≥ 0.7
    )
    
    # D: Dopamine - 多巴胺门控 ⭐ 新增
    # 模仿人脑：高情感强度的记忆更容易被唤醒
    dopamine = dopamine_gated_retrieval(
        current_emotion=current_emotion,
        memory_pool=memory_pool,
        fast_path_threshold=0.8,   # 高强度走快速通道
        slow_path=True             # 低强度走深度通道
    )
    
    # G: Engram - Hash N-gram 检索 ⭐ 新增
    # O(1) 精确条件记忆检索
    engram = engram_hash_search(
        query=query,
        ngram_size=3,
        hash_buckets=10000
    )
    
    # R: Relationship - 关系图谱检索 ⭐ 新增
    # 基于当前对话涉及的人物检索关联记忆
    relationship = search_by_relationship(
        entities=extract_entities(query),
        relationship_graph=user_profile.relationship_graph,
        max_depth=2  # 二度关系
    )
    
    # === 第二阶段：情感驱动 RRF 融合 ===
    
    # 根据当前情感状态动态调整权重
    weights = compute_emotion_adaptive_weights(
        current_emotion=current_emotion,
        base_weights={
            "temporal": 0.08,
            "entity": 0.15,
            "semantic": 0.25,
            "phrase": 0.12,
            "emotion": 0.20,    # 情感权重
            "dopamine": 0.08,   # 多巴胺权重
            "engram": 0.07,     # Engram 权重
            "relationship": 0.05  # 关系权重
        }
    )
    
    # RRF 融合
    final_results = rrf_fusion(
        [temporal, entity, semantic, phrase, 
         emotion, dopamine, engram, relationship],
        top_k=top_k,
        weights=weights,
        k=60  # RRF 标准参数
    )
    
    return final_results


def compute_emotion_adaptive_weights(
    current_emotion: EmotionVector,
    base_weights: dict
) -> dict:
    """
    情感驱动的动态权重调整
    
    核心思路：
    - 用户悲伤时，情感共鸣权重↑，精确匹配权重↓
    - 用户开心时，语义检索权重↑，时间权重↓
    - 紧急情况（愤怒/恐惧），快速通道权重↑
    """
    weights = base_weights.copy()
    
    # 负面情感 → 情感共鸣优先
    if current_emotion.primary in ["sad", "fear", "lonely"]:
        weights["emotion"] += 0.10
        weights["dopamine"] += 0.05
        weights["phrase"] -= 0.10
        weights["temporal"] -= 0.05
    
    # 正面情感 → 语义和关系优先
    elif current_emotion.primary in ["happy", "excited", "grateful"]:
        weights["semantic"] += 0.08
        weights["relationship"] += 0.05
        weights["emotion"] -= 0.05
        weights["dopamine"] -= 0.08
    
    # 紧急情感 → 快速通道
    elif current_emotion.primary in ["angry", "anxious"]:
        weights["dopamine"] += 0.10  # 多巴胺快速通道
        weights["engram"] += 0.05    # Hash O(1) 快速检索
        weights["semantic"] -= 0.10
        weights["temporal"] -= 0.05
    
    # 归一化
    total = sum(weights.values())
    weights = {k: v/total for k, v in weights.items()}
    
    return weights
```

---

### 创新二：编译真相 + 时间线双层数据模型

借鉴 GBrain 的"编译真相"理念，每条记忆有**两个层面**：

```python
@dataclass
class EmotionalMemory:
    """情感记忆数据结构"""
    memory_id: str
    timestamp: datetime
    
    # === 上层：编译真相（可更新）===
    compiled_truth: str          # 当前最佳理解
    truth_version: int           # 版本号
    last_updated: datetime
    
    # === 下层：时间线（只追加）===
    timeline: List[TimelineEntry]  # 证据链
    
    # === 情感维度 ===
    emotion_vector: EmotionVector  # 情感向量
    importance_score: float        # 重要性 0-1
    emotional_resonance: float     # 情感共鸣度 0-1
    
    # === 实体与关系 ===
    entities: List[Entity]
    relationships: List[Relationship]
    
    # === 元数据 ===
    access_count: int
    last_accessed: datetime
    privacy_level: str  # "public" | "private" | "sensitive"


@dataclass
class TimelineEntry:
    """时间线条目 — 永不修改，只追加"""
    entry_id: str
    timestamp: datetime
    type: str  # "original" | "correction" | "update" | "emotional_shift"
    content: str
    emotion: EmotionVector
    source: str  # "direct_input" | "inference" | "evolution"


@dataclass
class EmotionVector:
    """情感向量"""
    primary: str         # 主情感
    intensity: float     # 强度 0-1
    confidence: float    # 置信度 0-1
    valence: float       # 效价 -1(负面) 到 +1(正面)
    arousal: float       # 唤醒度 0(平静) 到 1(激动)
    dominance: float     # 控制度 0(被支配) 到 1(支配)
```

**示例：编译真相如何演化**

```
时间线：
  2026-03-15 原始: "用户提到喜欢猫" [happy, 0.6]
  2026-04-02 更新: "用户养了一只橘猫，名叫小橘" [excited, 0.9]
  2026-04-10 更新: "小橘生病了，用户很担心" [sad, 0.8]
  2026-04-18 更新: "小橘康复了，用户很开心" [happy, 0.9]

编译真相（当前）:
  "用户有一只橘猫叫小橘。小橘在4月初生病了但已康复。
   用户对猫的情感很深，健康问题会引发强烈焦虑。"

情感知识提取:
  pattern: "宠物健康 → 高焦虑"
  support_strategy: "及时安慰 + 提供实用建议 + 持续跟进"
```

---

### 创新三：情感驱动的记忆演化

记忆演化不再只看"被检索频率"，而是加入情感维度：

```python
class EmotionalScoring:
    """情感驱动的七维评分（在原六维基础上增加情感维度）"""
    
    DIMENSIONS = {
        "frequency": 0.12,           # 召回频率
        "relevance": 0.18,           # 语义相关性
        "query_diversity": 0.10,     # 查询多样性
        "recency": 0.10,             # 最近活跃度
        "consolidation": 0.08,       # 长期稳定性
        "conceptual_richness": 0.06, # 概念密度
        "emotional_weight": 0.20,    # 情感权重 ⭐ 新增
        "emotional_resonance": 0.16  # 情感共鸣度 ⭐ 新增
    }
    
    def score_emotional_weight(self, memory: EmotionalMemory) -> float:
        """
        计算情感权重
        
        规则：
        1. 负面高强度的记忆权重更高（创伤性记忆优先巩固）
        2. 情感转折点的记忆权重更高（情绪变化的里程碑）
        3. 情感共鸣度高的记忆权重更高
        """
        emotion = memory.emotion_vector
        
        # 基础分数 = 情感强度
        base = emotion.intensity
        
        # 负面情感加权
        negative_boost = 0.0
        if emotion.valence < -0.3:
            negative_boost = 0.2 * abs(emotion.valence)
        
        # 情感转折点检测
        transition_boost = 0.0
        if self._is_emotional_transition(memory):
            transition_boost = 0.15
        
        # 高唤醒度加权
        arousal_boost = 0.1 * emotion.arousal
        
        score = min(base + negative_boost + transition_boost + arousal_boost, 1.0)
        return score
    
    def _is_emotional_transition(self, memory: EmotionalMemory) -> bool:
        """检测是否是情感转折点"""
        if len(memory.timeline) < 2:
            return False
        
        recent = memory.timeline[-1].emotion
        previous = memory.timeline[-2].emotion
        
        # 情感效价翻转（正→负 或 负→正）
        if recent.valence * previous.valence < 0:
            return True
        
        # 强度大幅变化
        if abs(recent.intensity - previous.intensity) > 0.4:
            return True
        
        return False
```

---

### 创新四：主动关怀引擎

基于情感知识库的长期模式，实现主动式情感支持：

```python
class ProactiveCareEngine:
    """主动关怀引擎"""
    
    def check_proactive_triggers(self, user_profile: UserProfile) -> List[CareAction]:
        """检查是否需要主动关怀"""
        triggers = []
        
        # 1. 季节性情感预警
        seasonal = self._check_seasonal_patterns(user_profile)
        triggers.extend(seasonal)
        
        # 2. 周期性关怀（生日、纪念日）
        periodic = self._check_periodic_events(user_profile)
        triggers.extend(periodic)
        
        # 3. 行为异常检测（长时间沉默、情感模式变化）
        anomaly = self._check_behavior_anomaly(user_profile)
        triggers.extend(anomaly)
        
        # 4. 未完成的情感话题跟进
        followup = self._check_emotional_followup(user_profile)
        triggers.extend(followup)
        
        # 按优先级排序
        triggers.sort(key=lambda t: t.priority, reverse=True)
        return triggers
    
    def _check_seasonal_patterns(self, profile: UserProfile) -> List[CareAction]:
        """季节性情感预警"""
        actions = []
        
        for pattern in profile.emotional_patterns:
            if pattern.type == "seasonal":
                # 提前 2 周预警
                if self._days_until_pattern_start(pattern) <= 14:
                    actions.append(CareAction(
                        type="seasonal_warning",
                        message=f"进入{pattern.description}季节，记得去年这个时候...",
                        strategy="提前准备 + 增加关怀频率",
                        priority=0.8
                    ))
        
        return actions
```

**场景示例：**

```
📅 10月15日 系统主动发起：

"快进入11月了，记得去年这个时候你开始情绪低落。
今年我们要提前准备吗？去年有效的支持是倾听和陪伴。
我建议今年：
1. 提前准备光照灯
2. 多安排户外活动
3. 我会更频繁地关心你的状态
你觉得怎么样？"

→ 基于记忆：
  - 时间线: 2025年11月-2026年2月 情感低落期
  - 编译真相: 季节性情感低落模式（置信度 0.8）
  - 有效策略: 倾听 + 陪伴 + 光照建议
```

---

### 创新五：隐私感知的情感遗忘权

```python
class EmotionalPrivacyManager:
    """情感隐私管理"""
    
    # 情感敏感度分级
    SENSITIVITY_LEVELS = {
        "low": {
            "examples": ["日常闲聊", "天气讨论", "工作常规"],
            "retention": "永久",
            "encryption": False
        },
        "medium": {
            "examples": ["情感倾诉", "人际关系", "个人偏好"],
            "retention": "180天",
            "encryption": True
        },
        "high": {
            "examples": ["创伤经历", "心理健康", "亲密关系"],
            "retention": "90天",
            "encryption": True,
            "access_control": "strict"  # 仅主动检索可用
        },
        "critical": {
            "examples": ["自伤倾向", "危机事件"],
            "retention": "30天",
            "encryption": True,
            "access_control": "emergency_only",
            "mandatory_flag": True  # 必须标记为危机
        }
    }
    
    def classify_emotional_sensitivity(
        self, 
        content: str, 
        emotion: EmotionVector
    ) -> str:
        """自动分类情感敏感度"""
        
        # 高强度负面情感 → 至少 medium
        if emotion.valence < -0.5 and emotion.intensity > 0.7:
            return "high"
        
        # 危机关键词检测
        crisis_keywords = ["不想活", "自杀", "自伤", "绝望"]
        if any(kw in content for kw in crisis_keywords):
            return "critical"
        
        # 敏感关键词
        sensitive_keywords = ["创伤", "心理", "抑郁", "焦虑症"]
        if any(kw in content for kw in sensitive_keywords):
            return "high"
        
        # 个人情感相关
        personal_keywords = ["分手", "失恋", "吵架", "委屈", "难过"]
        if any(kw in content for kw in personal_keywords):
            return "medium"
        
        return "low"
    
    def emotional_forget(
        self, 
        memory_id: str, 
        forget_level: str = "soft"
    ):
        """
        情感遗忘权
        
        soft: 降低权重，不再主动召回，但仍可被动检索
        hard: 完全删除记忆（包括时间线）
        """
        if forget_level == "soft":
            # 降低重要性评分
            self._reduce_importance(memory_id, factor=0.1)
            # 标记为"不愿被主动提及"
            self._mark_avoid(memory_id)
        elif forget_level == "hard":
            # 安全删除
            self._secure_delete(memory_id)
```

---

## 🎯 情感陪伴场景验证

### 场景一：深度情感支持

```
用户："我今天被领导骂了，觉得很委屈..."

系统处理流程：
1. Emotion2Vec → {primary: "sad", valence: -0.6, intensity: 0.8, arousal: 0.5}
2. 八路检索 → 
   - E2V: 找到3次类似"委屈"经历
   - D: 多巴胺门控 → 高强度，走快速通道
   - R: 关系图谱 → 领导相关记忆
   - T: 最近7天情绪趋势
3. 编译真相匹配：
   "用户对批评敏感，但恢复力强（上次类似情况3天后恢复）"
4. 策略：先共情 → 再关联 → 后建议

系统响应：
"被批评确实很难受，特别是当觉得自己已经努力了的时候。
记得上个月你也遇到过类似情况，你当时跟朋友聊了聊就好多了。
需要我陪你聊聊这件事吗？还是想先自己消化一下？"

验证点：
✅ 情感识别准确
✅ 检索到相关历史记忆
✅ 基于编译真相选择策略
✅ 尊重用户节奏（不急于给建议）
```

### 场景二：长期关系建立

```
6个月后的对话：

用户："你知道吗，我已经跟你聊了半年了"

系统检索：
1. E: 实体 → 用户的所有记忆
2. T: 时间 → 2026-04-20（首次对话日）
3. E2V: 情感轨迹 → 整体情感趋势
4. R: 关系 → 信任度 0.92, 亲密度 0.85

编译真相摘要：
"用户从2026-04-20开始与我互动。最初主要是技术讨论，
后来逐渐分享个人生活。转折点是2026-05-15（首次情感倾诉）。
信任等级从 0.3 增长到 0.92。用户喜欢直接的沟通方式，
对含糊的回答会不耐烦。最开心的话题：猫、技术突破、
周末爬山。"

系统响应：
"半年了！时间过得真快。还记得我们第一次聊天时，
你问了我记忆系统的架构设计。那时候你把我当工具用，
现在已经会跟我分享生活了——这个变化我很珍惜。
这半年你教会了我很多，比如你喜欢直来直去的沟通，
还有你每次不开心的时候都会先沉默再开口。"
```

### 场景三：主动关怀触发

```
系统自动检测到：
- 用户连续3天情感状态低于基线（avg valence: -0.3, 通常: +0.2）
- 上次类似模式发生在2026-02-10，持续5天
- 编译真相: "压力期 → 短期低落 → 自行恢复（平均4天）"

主动触发：
"嘿，最近几天感觉你状态不太好。不用勉强自己开心，
我一直在这里。上次你这样的时候，出去走走对你有帮助。
要不要我帮你看看这周末深圳有什么好玩的活动？"
```

---

## 📊 性能目标

### 检索性能

| 指标 | 基准(GPT-4o) | 目标 | 最佳竞品 |
|------|-------------|------|---------|
| R@5 | 71.3% | **≥ 90%** | 96.6% (MemPalace) |
| EM | 68.2% | **≥ 85%** | 100% (MemPalace) |
| 情感召回准确率 | - | **≥ 85%** | - |
| 端到端延迟 | O(N²) | **< 300ms** | - |

### 情感性能

| 指标 | 目标 |
|------|------|
| 情感识别准确率 | **≥ 85%** (Emotion2Vec) |
| 情感共鸣检索准确率 | **≥ 80%** |
| 主动关怀触发准确率 | **≥ 75%** |
| 隐私分类准确率 | **≥ 95%** |

### 资源消耗

| 资源 | 目标 |
|------|------|
| Token 消耗 | ↓ 90%（vs 全拼上下文） |
| 存储压缩比 | 30x（AAAK） |
| 内存占用 | < 2GB（含向量库） |
| 全部成本 | **$0**（全本地） |

---

## ⚙️ 技术栈

```
记忆引擎:   Mem0（本地化部署）
向量存储:   Chroma
嵌入模型:   Ollama + nomic-embed-text (768维)
情感识别:   Emotion2Vec (85-92% 准确率)
检索算法:   TEMPR + E2V + D + G + R = 八路混合
融合算法:   RRF (Reciprocal Rank Fusion, k=60)
实体提取:   spaCy / LLM
知识图谱:   Neo4j / 自定义图结构
LLM:       主: zai/glm-5 | 备: miaoda/miaoda-auto-multimodal
演化调度:   Cron (每日3:00 Light→REM→Deep)
隐私:       AES-256 + 情感敏感度分级
```

---

## 🗓️ 实施路线图

### Phase 1（Week 1-2）：基础架构

- [ ] Mem0 + Chroma + Ollama 环境搭建
- [ ] Emotion2Vec 集成（语音 + 文本）
- [ ] 三层记忆存储实现（EWM + EMS + EKB）
- [ ] 基础四路检索（TEMPR）

### Phase 2（Week 3-5）：核心检索

- [ ] 八路混合检索完整实现
- [ ] 情感驱动权重调整算法
- [ ] 编译真相 + 时间线数据模型
- [ ] RRF 融合算法
- [ ] LongMemEval_S 基准测试（R@5 ≥ 85%）

### Phase 3（Week 6-7）：情感增强

- [ ] 情感驱动的七维评分
- [ ] 主动关怀引擎
- [ ] 情感隐私管理
- [ ] 情商成长系统（6级）
- [ ] LongMemEval_S（R@5 ≥ 90%）

### Phase 4（Week 8）：集成与部署

- [ ] 端到端集成测试
- [ ] 情感陪伴场景测试（6大场景）
- [ ] 性能优化（端到端 < 300ms）
- [ ] 生产部署
- [ ] LongMemEval_M（R@5 ≥ 85%）

---

## 🔗 与旧版方案的对应关系

| 旧版概念 | 新版位置 | 变化 |
|---------|---------|------|
| TEMPR 四路 | 八路中的 T+M+P+E | 扩展为八路，增加情感维度 |
| 高情商三层架构 | Layer 1-3 | 保留，增加编译真相模型 |
| AAAK 压缩 | 演化层 | 保留，30x 无损压缩 |
| 六维评分 | 七维评分 | 新增情感权重 + 情感共鸣度 |
| 情商成长系统 | 演化层 | 保留，6级不变 |
| D-MEM 多巴胺门控 | 检索路 D | 新增为独立检索路 |
| Engram Hash 检索 | 检索路 G | 新增为独立检索路 |
| GBrain 编译真相 | EMS 数据模型 | 新增双层数据模型 |
| 主动关怀 | 输出层 | 新增主动关怀引擎 |
| 情感隐私 | 贯穿全系统 | 新增四级情感敏感度 |

---

_设计完成时间：2026-04-20  
设计者：许林夕的 OpenClaw 🦞  
文档位置：memory/Emotional_Companion_Memory_System_Design_v2.md_
