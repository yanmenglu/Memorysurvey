# 高情商记忆架构设计 - 基于 Mem0

> 设计时间：2026-04-02  
> 设计目的：为仿生人项目构建具备情感智能的记忆系统  
> 底层框架：Mem0（本地化部署）

---

## 一、设计理念

### 1.1 什么是"高情商记忆"？

**核心定义**：
高情商记忆系统不仅记住"发生了什么"，还要理解"情感如何"、"为何重要"、"如何响应"。

**与传统记忆的区别**：

| 维度 | 传统记忆 | 高情商记忆 |
|------|---------|-----------|
| **内容** | 事实、事件 | 事实 + 情感 + 上下文 |
| **召回** | 关键词匹配 | 情感共鸣 + 语义关联 |
| **组织** | 时间线/标签 | 情感维度 + 关系图谱 |
| **响应** | 提取信息 | 情感适应 + 个性化 |

---

### 1.2 设计原则

1. **情感优先**：情感是记忆的核心维度
2. **上下文丰富**：记忆包含完整的情境信息
3. **动态适应**：根据互动历史调整响应策略
4. **隐私保护**：敏感情感记忆分级存储
5. **持续成长**：情商随互动经验提升

---

## 二、架构总览

### 2.1 三层记忆架构

```
┌─────────────────────────────────────────────────────────────┐
│                      高情商记忆系统                           │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │          Layer 1: 情感工作记忆 (EWM)                 │    │
│  │  • 当前对话情感状态                                   │    │
│  │  • 实时情感追踪（Emotion2Vec）                        │    │
│  │  • 短期情感缓冲（< 1小时）                            │    │
│  └─────────────────────────────────────────────────────┘    │
│                           ↓                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │       Layer 2: 情景记忆系统 (EMS)                    │    │
│  │  • 情感丰富的事件记忆                                 │    │
│  │  • 对话历史 + 情感标签                                │    │
│  │  • 关系图谱（人-事-情）                               │    │
│  └─────────────────────────────────────────────────────┘    │
│                           ↓                                   │
│  ┌─────────────────────────────────────────────────────┐    │
│  │        Layer 3: 情感知识库 (EKB)                     │    │
│  │  • 长期情感模式                                       │    │
│  │  • 用户偏好与习惯                                     │    │
│  │  • 情感驱动的人格模型                                 │    │
│  └─────────────────────────────────────────────────────┘    │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                           ↓
          ┌────────────────────────────────┐
          │      Mem0 底层存储引擎          │
          │  • 向量化存储（Chroma）         │
          │  • 情感嵌入（Emotion2Vec）      │
          │  • 语义检索（混合检索）          │
          └────────────────────────────────┘
```

---

## 三、核心模块设计

### 3.1 Layer 1: 情感工作记忆 (Emotional Working Memory, EWM)

**功能**：管理当前对话的实时情感状态

**数据结构**：
```json
{
  "session_id": "session_20260402_121200",
  "timestamp": "2026-04-02T12:12:00",
  "current_emotion": {
    "primary": "happy",
    "intensity": 0.8,
    "confidence": 0.92
  },
  "emotion_trajectory": [
    {"time": "12:10:00", "emotion": "neutral", "intensity": 0.5},
    {"time": "12:11:00", "emotion": "curious", "intensity": 0.7},
    {"time": "12:12:00", "emotion": "happy", "intensity": 0.8}
  ],
  "context": {
    "topic": "记忆架构设计",
    "user_engagement": "high",
    "dialogue_turn": 3
  },
  "decay_factor": 0.95  // 每分钟衰减
}
```

**技术实现**：
```python
from dataclasses import dataclass
from datetime import datetime
from typing import List

@dataclass
class EmotionalState:
    primary: str  # 主要情感
    intensity: float  # 情感强度 0-1
    confidence: float  # 识别置信度 0-1
    timestamp: datetime

class EmotionalWorkingMemory:
    def __init__(self, max_duration_minutes=60):
        self.buffer = []
        self.max_duration = max_duration_minutes
        self.current_state = None
    
    def update_emotion(self, audio_input, text_input):
        """实时更新情感状态"""
        # 1. 语音情感识别（Emotion2Vec）
        voice_emotion = self._detect_voice_emotion(audio_input)
        
        # 2. 文本情感分析
        text_emotion = self._detect_text_emotion(text_input)
        
        # 3. 多模态融合
        fused_emotion = self._fuse_emotions(voice_emotion, text_emotion)
        
        # 4. 更新当前状态
        self.current_state = EmotionalState(
            primary=fused_emotion['emotion'],
            intensity=fused_emotion['intensity'],
            confidence=fused_emotion['confidence'],
            timestamp=datetime.now()
        )
        
        # 5. 记录轨迹
        self.buffer.append(self.current_state)
        
        # 6. 应用衰减
        self._apply_decay()
        
        return self.current_state
    
    def get_emotion_trend(self, minutes=5):
        """获取情感趋势（过去N分钟）"""
        cutoff = datetime.now() - timedelta(minutes=minutes)
        recent = [s for s in self.buffer if s.timestamp > cutoff]
        
        if not recent:
            return None
        
        # 分析趋势
        intensities = [s.intensity for s in recent]
        return {
            "trend": "increasing" if intensities[-1] > intensities[0] else "decreasing",
            "avg_intensity": sum(intensities) / len(intensities),
            "dominant_emotion": max(set(s.primary for s in recent), 
                                   key=lambda e: sum(1 for s in recent if s.primary == e))
        }
```

---

### 3.2 Layer 2: 情景记忆系统 (Episodic Memory System, EMS)

**功能**：存储情感丰富的对话事件和关系

**数据结构**：
```json
{
  "memory_id": "ep_20260402_121200_001",
  "timestamp": "2026-04-02T12:12:00",
  "type": "conversation",
  "content": {
    "user_input": "设计一个高情商的记忆架构",
    "agent_response": "我建议采用三层架构...",
    "summary": "讨论记忆架构设计方案"
  },
  "emotional_context": {
    "user_emotion": {"primary": "curious", "intensity": 0.8},
    "agent_emotion": {"primary": "enthusiastic", "intensity": 0.9},
    "emotional_resonance": 0.85  // 情感共鸣度
  },
  "importance_score": 0.9,
  "tags": ["架构设计", "情感智能", "mem0"],
  "entities": [
    {"type": "person", "name": "许林夕", "role": "user"},
    {"type": "concept", "name": "高情商记忆", "relation": "discussed"}
  ],
  "access_count": 1,
  "last_accessed": "2026-04-02T12:12:00"
}
```

**技术实现**：
```python
import mem0
from typing import Dict, List, Optional

class EpisodicMemorySystem:
    def __init__(self, mem0_client):
        self.mem0 = mem0_client
        self.emotion_weights = {
            'happy': 1.2,
            'sad': 1.5,  # 负面情感权重更高
            'angry': 1.3,
            'fear': 1.4,
            'neutral': 1.0
        }
    
    def store_episode(self, episode: Dict, emotional_context: Dict):
        """存储情景记忆"""
        # 1. 计算重要性得分
        importance = self._calculate_importance(episode, emotional_context)
        
        # 2. 提取实体和关系
        entities = self._extract_entities(episode)
        
        # 3. 构建记忆对象
        memory_obj = {
            **episode,
            "emotional_context": emotional_context,
            "importance_score": importance,
            "entities": entities,
            "created_at": datetime.now().isoformat()
        }
        
        # 4. 向量化存储到 Mem0
        memory_id = self.mem0.add(
            content=memory_obj['content']['summary'],
            metadata={
                "type": "episodic",
                "emotions": emotional_context,
                "importance": importance,
                "entities": entities
            },
            user_id="user_001"
        )
        
        return memory_id
    
    def recall_by_emotion(self, target_emotion: str, top_k=5):
        """基于情感召回记忆"""
        # 查询包含特定情感的记忆
        results = self.mem0.search(
            query=f"情感:{target_emotion}",
            user_id="user_001",
            limit=top_k * 2
        )
        
        # 按情感相似度和重要性排序
        scored_results = []
        for result in results:
            emotion_match = self._emotion_similarity(
                result['metadata']['emotions']['user_emotion']['primary'],
                target_emotion
            )
            score = emotion_match * result['metadata']['importance']
            scored_results.append((score, result))
        
        # 返回 Top-K
        scored_results.sort(key=lambda x: x[0], reverse=True)
        return [r[1] for r in scored_results[:top_k]]
    
    def _calculate_importance(self, episode, emotional_context):
        """计算记忆重要性得分"""
        base_score = 0.5
        
        # 情感强度加权
        emotion_intensity = emotional_context['user_emotion']['intensity']
        emotion_type = emotional_context['user_emotion']['primary']
        emotion_weight = self.emotion_weights.get(emotion_type, 1.0)
        
        # 情感共鸣度加权
        resonance = emotional_context.get('emotional_resonance', 0.5)
        
        # 实体数量（涉及的人物/概念越多越重要）
        entity_count = len(episode.get('entities', []))
        
        # 综合得分
        importance = (base_score + 
                     emotion_intensity * emotion_weight * 0.3 +
                     resonance * 0.2 +
                     min(entity_count * 0.05, 0.2))
        
        return min(importance, 1.0)  # 限制在 [0, 1]
```

---

### 3.3 Layer 3: 情感知识库 (Emotional Knowledge Base, EKB)

**功能**：长期情感模式、用户画像、人格模型

**数据结构**：
```json
{
  "user_profile": {
    "user_id": "user_001",
    "name": "许林夕",
    "emotional_baseline": {
      "dominant_emotions": ["curious", "enthusiastic", "focused"],
      "avg_intensity": 0.75,
      "emotional_stability": 0.85
    },
    "preferences": {
      "communication_style": "direct_and_friendly",
      "emotional_support_needs": "high",
      "topics_of_interest": ["AI", "机器人", "记忆系统"]
    },
    "relationship_dynamics": {
      "trust_level": 0.9,
      "engagement_level": 0.85,
      "emotional_bond": 0.8
    }
  },
  "emotional_patterns": [
    {
      "pattern_id": "pattern_001",
      "trigger": "讨论技术方案",
      "typical_emotion": "enthusiastic",
      "intensity_range": [0.7, 0.9],
      "frequency": "high",
      "last_occurrence": "2026-04-02"
    }
  ],
  "personality_model": {
    "openness": 0.9,
    "conscientiousness": 0.85,
    "extraversion": 0.7,
    "agreeableness": 0.8,
    "neuroticism": 0.3
  }
}
```

**技术实现**：
```python
class EmotionalKnowledgeBase:
    def __init__(self, mem0_client):
        self.mem0 = mem0_client
        self.user_profile = None
    
    def update_user_profile(self, episodic_memories: List[Dict]):
        """根据情景记忆更新用户画像"""
        # 1. 分析情感模式
        emotion_distribution = self._analyze_emotion_distribution(episodic_memories)
        
        # 2. 提取偏好
        preferences = self._extract_preferences(episodic_memories)
        
        # 3. 更新关系动态
        relationship = self._update_relationship_dynamics(episodic_memories)
        
        # 4. 构建人格模型（Big Five）
        personality = self._infer_personality(episodic_memories)
        
        # 5. 存储到 Mem0
        profile = {
            "emotional_baseline": emotion_distribution,
            "preferences": preferences,
            "relationship_dynamics": relationship,
            "personality_model": personality,
            "last_updated": datetime.now().isoformat()
        }
        
        self.mem0.update_user_profile("user_001", profile)
        self.user_profile = profile
        
        return profile
    
    def get_emotional_strategy(self, current_emotion: str):
        """根据用户画像和当前情感生成响应策略"""
        if not self.user_profile:
            return self._default_strategy()
        
        # 1. 获取用户偏好
        comm_style = self.user_profile['preferences']['communication_style']
        
        # 2. 根据情感调整策略
        if current_emotion == 'sad':
            return {
                "tone": "empathetic",
                "approach": "supportive",
                "intensity": "moderate",
                "suggestions": ["acknowledge feelings", "offer help"]
            }
        elif current_emotion == 'happy':
            return {
                "tone": "enthusiastic",
                "approach": "collaborative",
                "intensity": "high",
                "suggestions": ["celebrate", "explore ideas"]
            }
        elif current_emotion == 'angry':
            return {
                "tone": "calm",
                "approach": "listening",
                "intensity": "low",
                "suggestions": ["validate concerns", "problem-solving"]
            }
        else:  # neutral
            return {
                "tone": "friendly",
                "approach": "balanced",
                "intensity": "moderate",
                "suggestions": ["engage", "inform"]
            }
```

---

## 四、基于 Mem0 的技术实现

### 4.1 Mem0 本地化部署架构

```python
import mem0
from chromadb import Client as ChromaClient

class HighEQMemorySystem:
    def __init__(self, config):
        # 1. 初始化 Mem0 本地实例
        self.mem0_client = mem0.MemoryClient(
            api_key=None,  # 本地模式，无需API key
            local_config={
                "vector_store": {
                    "provider": "chroma",
                    "config": {
                        "collection_name": "high_eq_memory",
                        "path": "./memory_db/chroma"
                    }
                },
                "embedder": {
                    "provider": "ollama",
                    "config": {
                        "model": "nomic-embed-text"
                    }
                },
                "llm": {
                    "provider": "ollama",
                    "config": {
                        "model": "llama3"
                    }
                }
            }
        )
        
        # 2. 初始化情感识别模块
        from funasr import AutoModel
        self.emotion_detector = AutoModel(model="iic/emotion2vec_plus_large")
        
        # 3. 初始化三层记忆
        self.working_memory = EmotionalWorkingMemory()
        self.episodic_memory = EpisodicMemorySystem(self.mem0_client)
        self.knowledge_base = EmotionalKnowledgeBase(self.mem0_client)
    
    def process_interaction(self, user_input, audio_input=None):
        """处理用户交互"""
        # 1. 情感识别
        emotional_state = self.working_memory.update_emotion(
            audio_input, user_input
        )
        
        # 2. 召回相关记忆
        relevant_memories = self._recall_relevant_memories(
            user_input, emotional_state
        )
        
        # 3. 生成响应策略
        strategy = self.knowledge_base.get_emotional_strategy(
            emotional_state.primary
        )
        
        # 4. 存储本次交互
        episode = {
            "user_input": user_input,
            "emotional_state": emotional_state,
            "relevant_memories": relevant_memories,
            "strategy": strategy
        }
        
        memory_id = self.episodic_memory.store_episode(
            episode,
            {
                "user_emotion": {
                    "primary": emotional_state.primary,
                    "intensity": emotional_state.intensity
                }
            }
        )
        
        # 5. 更新长期知识库（定期）
        if self._should_update_knowledge_base():
            recent_memories = self._get_recent_memories(hours=24)
            self.knowledge_base.update_user_profile(recent_memories)
        
        return {
            "memory_id": memory_id,
            "strategy": strategy,
            "emotional_state": emotional_state
        }
```

---

### 4.2 混合检索策略

```python
class HybridRetrieval:
    """混合检索：语义 + 情感 + 时间"""
    
    def __init__(self, mem0_client):
        self.mem0 = mem0_client
    
    def retrieve(self, query, current_emotion, top_k=10):
        # 1. 语义检索（Mem0 向量搜索）
        semantic_results = self.mem0.search(
            query=query,
            user_id="user_001",
            limit=top_k * 2
        )
        
        # 2. 情感过滤（优先相似情感）
        emotion_filtered = self._filter_by_emotion(
            semantic_results, current_emotion
        )
        
        # 3. 时间衰减（近期记忆权重更高）
        time_weighted = self._apply_time_decay(emotion_filtered)
        
        # 4. 综合排序
        final_results = self._rank_results(time_weighted, top_k)
        
        return final_results
    
    def _filter_by_emotion(self, results, target_emotion):
        """情感相似度过滤"""
        emotion_similarity = {
            ('happy', 'enthusiastic'): 0.9,
            ('sad', 'fear'): 0.8,
            ('angry', 'frustrated'): 0.85,
            ('neutral', 'curious'): 0.7
        }
        
        filtered = []
        for result in results:
            memory_emotion = result['metadata'].get('emotions', {}).get('user_emotion', {})
            mem_emo = memory_emotion.get('primary', 'neutral')
            
            # 计算情感相似度
            if mem_emo == target_emotion:
                similarity = 1.0
            else:
                key = tuple(sorted([mem_emo, target_emotion]))
                similarity = emotion_similarity.get(key, 0.5)
            
            result['emotion_similarity'] = similarity
            filtered.append(result)
        
        return filtered
    
    def _apply_time_decay(self, results, half_life_days=30):
        """时间衰减"""
        from datetime import datetime, timedelta
        
        weighted = []
        for result in results:
            created_at = datetime.fromisoformat(result['metadata']['created_at'])
            days_old = (datetime.now() - created_at).days
            
            # 指数衰减
            decay = 2 ** (-days_old / half_life_days)
            result['time_weight'] = decay
            
            weighted.append(result)
        
        return weighted
    
    def _rank_results(self, results, top_k):
        """综合排序"""
        scored = []
        for result in results:
            # 综合得分 = 语义相似度 * 0.4 + 情感相似度 * 0.3 + 时间权重 * 0.2 + 重要性 * 0.1
            score = (
                result.get('score', 0.5) * 0.4 +
                result.get('emotion_similarity', 0.5) * 0.3 +
                result.get('time_weight', 0.5) * 0.2 +
                result.get('metadata', {}).get('importance', 0.5) * 0.1
            )
            scored.append((score, result))
        
        # 排序并返回 Top-K
        scored.sort(key=lambda x: x[0], reverse=True)
        return [r[1] for r in scored[:top_k]]
```

---

## 五、情商成长机制

### 5.1 情商等级系统

```python
class EQGrowthSystem:
    """情商成长系统"""
    
    LEVELS = {
        1: {"name": "Novice", "exp_required": 0, "abilities": ["basic_emotion_detection"]},
        2: {"name": "Apprentice", "exp_required": 100, "abilities": ["emotion_context_awareness"]},
        3: {"name": "Journeyman", "exp_required": 500, "abilities": ["empathetic_response"]},
        4: {"name": "Expert", "exp_required": 1500, "abilities": ["emotional_pattern_recognition"]},
        5: {"name": "Master", "exp_required": 5000, "abilities": ["proactive_emotional_support"]},
        6: {"name": "Grandmaster", "exp_required": 15000, "abilities": ["emotional_intelligence_coaching"]}
    }
    
    def __init__(self):
        self.current_level = 1
        self.current_exp = 0
    
    def gain_experience(self, interaction_quality, emotional_resonance):
        """获得经验值"""
        # 经验值 = 互动质量 * 情感共鸣度 * 10
        exp_gained = interaction_quality * emotional_resonance * 10
        self.current_exp += exp_gained
        
        # 检查升级
        if self._should_level_up():
            self._level_up()
        
        return {
            "exp_gained": exp_gained,
            "current_exp": self.current_exp,
            "current_level": self.current_level
        }
    
    def _should_level_up(self):
        """检查是否升级"""
        next_level = self.current_level + 1
        if next_level in self.LEVELS:
            return self.current_exp >= self.LEVELS[next_level]['exp_required']
        return False
    
    def _level_up(self):
        """升级"""
        self.current_level += 1
        new_abilities = self.LEVELS[self.current_level]['abilities']
        
        # 解锁新能力
        for ability in new_abilities:
            self._unlock_ability(ability)
        
        return {
            "new_level": self.current_level,
            "new_abilities": new_abilities
        }
```

---

## 六、隐私与安全

### 6.1 分级存储策略

```python
class PrivacyAwareStorage:
    """隐私感知的存储策略"""
    
    PRIVACY_LEVELS = {
        "public": {"encryption": False, "retention_days": 365},
        "private": {"encryption": True, "retention_days": 180},
        "sensitive": {"encryption": True, "retention_days": 90, "access_control": "strict"}
    }
    
    def classify_memory(self, memory_content):
        """自动分类记忆敏感度"""
        # 检测敏感关键词
        sensitive_keywords = ["密码", "财务", "健康", "私密"]
        
        content_str = str(memory_content).lower()
        
        if any(kw in content_str for kw in sensitive_keywords):
            return "sensitive"
        elif "个人信息" in content_str or "隐私" in content_str:
            return "private"
        else:
            return "public"
    
    def store_with_privacy(self, memory_content, privacy_level=None):
        """根据隐私级别存储"""
        if not privacy_level:
            privacy_level = self.classify_memory(memory_content)
        
        config = self.PRIVACY_LEVELS[privacy_level]
        
        if config['encryption']:
            memory_content = self._encrypt(memory_content)
        
        # 存储到 Mem0
        memory_id = self.mem0.add(
            content=memory_content,
            metadata={
                "privacy_level": privacy_level,
                "retention_until": (datetime.now() + timedelta(days=config['retention_days'])).isoformat()
            }
        )
        
        return memory_id
```

---

## 七、实施路线图

### 阶段一：基础架构（2周）

**目标**：搭建三层记忆框架

- [ ] 安装 Mem0 本地环境
- [ ] 配置 Ollama + Chroma
- [ ] 实现 Layer 1（情感工作记忆）
- [ ] 集成 Emotion2Vec

**交付物**：
- 可运行的记忆系统原型
- 实时情感识别Demo

---

### 阶段二：核心功能（3周）

**目标**：完善记忆存储与召回

- [ ] 实现 Layer 2（情景记忆）
- [ ] 开发混合检索算法
- [ ] 构建实体关系图谱
- [ ] 情感驱动的召回测试

**交付物**：
- 完整的记忆管理系统
- 情感召回Demo

---

### 阶段三：智能增强（2周）

**目标**：情商成长与个性化

- [ ] 实现 Layer 3（情感知识库）
- [ ] 用户画像建模
- [ ] 情商成长系统
- [ ] 个性化响应策略

**交付物**：
- 智能情感助手
- 用户画像Dashboard

---

### 阶段四：集成部署（1周）

**目标**：与仿生人系统集成

- [ ] API接口开发
- [ ] 性能优化（目标 < 100ms）
- [ ] 隐私安全测试
- [ ] 生产环境部署

**交付物**：
- 生产级高情商记忆系统
- 完整文档

---

## 八、性能目标

### 8.1 响应时间

| 操作 | 目标延迟 | 优化方案 |
|------|---------|---------|
| **情感识别** | < 80ms | Emotion2Vec + ONNX |
| **记忆存储** | < 150ms | 异步写入 + 批处理 |
| **记忆召回** | < 200ms | 混合检索 + 缓存 |
| **策略生成** | < 50ms | 规则引擎 + 缓存 |

---

### 8.2 存储容量

| 存储类型 | 容量估算 | 存储方案 |
|---------|---------|---------|
| **情感工作记忆** | < 1MB | 内存 |
| **情景记忆** | 1-10GB | Chroma向量库 |
| **情感知识库** | < 100MB | JSON + Mem0 |

---

## 九、总结

### 核心创新点

1. ✅ **情感驱动**：情感作为记忆的核心维度
2. ✅ **三层架构**：工作记忆 + 情景记忆 + 知识库
3. ✅ **混合检索**：语义 + 情感 + 时间多维度
4. ✅ **情商成长**：基于经验的等级系统
5. ✅ **隐私保护**：分级存储与加密

### 技术栈

- **记忆引擎**：Mem0（本地化）
- **向量存储**：Chroma
- **嵌入模型**：Ollama + nomic-embed-text
- **情感识别**：Emotion2Vec
- **大语言模型**：Llama3（可选）

### 预期效果

- **情感识别准确率**：85-92%
- **记忆召回相关性**：> 80%
- **响应延迟**：< 300ms（端到端）
- **情商成长速度**：每100次互动升1级

---

**设计完成时间**：2026-04-02 12:15  
**设计者**：许林夕的 OpenClaw  
**文档位置**：`memory/High_EQ_Memory_Architecture_Design.md`
