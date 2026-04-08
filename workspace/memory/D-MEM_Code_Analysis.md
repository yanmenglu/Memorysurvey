# D-MEM 代码结构深度分析

**分析时间**: 2026-04-08 08:50 (GMT+8)  
**GitHub**: https://github.com/london-and-tequila/dmem  
**代码行数**: ~1500 行（核心模块）  
**语言**: Python 3  
**依赖**: sentence-transformers, rank-bm25, scikit-learn, litellm

---

## 🎯 核心架构概览

```
用户输入
  ↓
CriticRouter.compute_rpe()
  ├─ Surprise（Embedding 相似度，0 LLM 成本）
  └─ Utility（轻量级 LLM，~50 tokens）
  ↓
RPE 分数 → 三级路由
  ├─ RPE < 0.3 → SKIP（存储到 STM Buffer，0 LLM）
  ├─ 0.3 ≤ RPE < 0.7 → CONSTRUCT_ONLY（1 LLM，不演化）
  └─ RPE ≥ 0.7 → FULL_EVOLUTION（多 LLM，完整演化）
  ↓
检索（RRF + Shadow Buffer fallback）
  ↓
生成回复
```

---

## 🔍 CriticRouter 详解

### 核心代码（dmem.py）

```python
class CriticRouter:
    def __init__(self,
                 retriever: SimpleEmbeddingRetriever,
                 llm_controller: LLMController,
                 theta_low: float = 0.3,      # SKIP 阈值
                 theta_high: float = 0.7,     # FULL_EVOLUTION 阈值
                 alpha: float = 0.6,          # Surprise 权重
                 mode: str = 'rpe',           # 模式选择
                 warmup_turns: int = 10):     # 冷启动轮次
        self.retriever = retriever
        self.llm_controller = llm_controller
        self.theta_low = theta_low
        self.theta_high = theta_high
        self.alpha = alpha
        self.mode = mode
        self.warmup_turns = warmup_turns
        self._sim_window = deque(maxlen=50)  # Z-score 归一化窗口
```

### 1. Surprise 计算（零 LLM 成本）⭐

```python
def _compute_surprise(self, content: str) -> float:
    """Z-score normalized surprise to counter embedding anisotropy."""
    # 1. 查询 embedding
    query_emb = self.retriever.model.encode([content])
    
    # 2. 计算与历史记忆的最大相似度
    sims = cosine_similarity(query_emb, self.retriever.embeddings)[0]
    raw_sim = float(np.max(sims))
    
    # 3. 滑动窗口归一化（解决 embedding 各向异性）
    self._sim_window.append(raw_sim)
    mu = float(np.mean(self._sim_window))
    sigma = float(np.std(self._sim_window))
    
    # 4. Z-score 标准化
    z = (mu - raw_sim) / max(sigma, 0.01)
    
    # 5. Sigmoid 转换到 [0, 1]
    surprise = 1.0 / (1.0 + math.exp(-z))
    return surprise
```

**关键创新**：
- ✅ **零 LLM 成本**：仅使用本地 SentenceTransformer
- ✅ **Z-score 归一化**：解决 embedding 空间的各向异性问题
- ✅ **滑动窗口**：动态适应数据分布（50 个历史记录）

### 2. Utility 计算（~50 tokens）⭐

```python
def _compute_utility(self, content: str) -> float:
    """Lightweight LLM call: lifecycle classification → score."""
    prompt = (
        "Classify this utterance's long-term memory value for an AI assistant.\n\n"
        f"Utterance: '{content}'\n\n"
        "Lifecycle:\n"
        "  TRANSIENT — pure filler with zero informational content "
        "(greetings, 'ok', 'lol', 'brb', 'thanks', backchannel, weather small-talk)\n"
        "  SHORT_TERM — days-to-weeks relevance (plans, temporary tasks, daily activities)\n"
        "  PERSISTENT — months+ (preferences, relationships, skills, life events)\n\n"
        "Score 0-10. If TRANSIENT, score MUST be 0."
    )
    
    # JSON Schema 强制约束
    response_format = {
        "type": "json_schema",
        "json_schema": {
            "name": "utility",
            "schema": {
                "type": "object",
                "properties": {
                    "lifecycle": {
                        "type": "string",
                        "enum": ["TRANSIENT", "SHORT_TERM", "PERSISTENT"]
                    },
                    "score": {"type": "integer"}
                },
                "required": ["lifecycle", "score"],
                "additionalProperties": False,
            },
            "strict": True,
        },
    }
    
    # LLM 调用
    raw = self.llm_controller.llm.get_completion(
        prompt, response_format=response_format, temperature=0.0
    )
    parsed = json.loads(raw)
    
    # TRANSIENT → 直接返回 0
    if parsed.get("lifecycle") == "TRANSIENT":
        return 0.0
    
    score = parsed.get("score", 5)
    return max(0.0, min(1.0, score / 10.0))
```

**关键特性**：
- ✅ **三类生命周期**：TRANSIENT / SHORT_TERM / PERSISTENT
- ✅ **TRANSIENT 硬截断**：填充语直接 0 分，跳过所有后续处理
- ✅ **JSON Schema 约束**：强制 LLM 输出结构化数据
- ✅ **低成本**：仅 ~50 tokens（vs 传统数百 tokens）

### 3. RPE 组合策略

```python
def compute_rpe(self, content: str) -> Tuple[float, str]:
    """Return (rpe_score, tier) where tier ∈ {SKIP, CONSTRUCT_ONLY, FULL_EVOLUTION}."""
    
    # 冷启动：前 10 轮强制 CONSTRUCT_ONLY
    if self._turn_count <= self.warmup_turns:
        return 0.5, 'CONSTRUCT_ONLY'
    
    if self.mode == 'rpe_v3':  # 最佳模式 ⭐
        utility = self._compute_utility(content)
        
        # 硬截断：TRANSIENT → 跳过，0 surprise 成本
        if utility < 0.05:
            return 0.0, 'SKIP'
        
        surprise = self._compute_surprise(content)
        beta = 0.4  # 低 utility 的补偿
        rpe = min(1.0, utility * (surprise + beta))
    
    elif self.mode == 'rpe':  # 原始模式
        surprise = self._compute_surprise(content)
        utility = self._compute_utility(content)
        rpe = self.alpha * surprise + (1 - self.alpha) * utility
    
    tier = self._route(rpe)
    return rpe, tier
```

**三种模式对比**：

| 模式 | 公式 | 特点 | Token 成本 |
|------|------|------|----------|
| `rpe`（原始） | α * S + (1-α) * U | 线性组合 | 中 |
| `rpe_v2` | U * (S + 0.1) | Utility 主导 | 中 |
| `rpe_v3` ⭐ | U * (S + 0.4), U < 0.05 → 0 | TRANSIENT 硬截断 | **最低** |

**推荐**：`rpe_v3`（论文使用的最佳模式）

---

## 🧠 DopamineMemorySystem 详解

### 三层架构

```python
class DopamineMemorySystem(AgenticMemorySystem):
    def __init__(self, ...):
        super().__init__(...)
        
        # 1. Critic Router（门控机制）
        self.router = CriticRouter(...)
        
        # 2. STM Buffer（短期记忆）
        self.stm_buffer: deque = deque(maxlen=200)
        self.stm_embeddings = None  # 并行的 embedding
        
        # 3. LTM（长期记忆，继承自 AgenticMemorySystem）
        self.memories = {}
        
        # 4. 统计追踪
        self.routing_stats = {
            'skip': 0, 'construct': 0, 'evolve': 0,
            'per_step': [],
        }
```

### add_note 核心逻辑

```python
def add_note(self, content: str, time: str = None, **kwargs) -> Optional[str]:
    """RPE-gated add_note with 3 tiers."""
    
    # 1. 计算 RPE 和路由层级
    rpe, tier = self.router.compute_rpe(content)
    
    if tier == 'SKIP':
        # Tier 1: 存储到 STM Buffer（0 LLM 成本）
        self.stm_buffer.append(content)
        
        # 本地编码 embedding（0 LLM 成本）
        emb = self.router.retriever.model.encode([content])
        if self.stm_embeddings is None:
            self.stm_embeddings = emb
        else:
            self.stm_embeddings = np.vstack([self.stm_embeddings, emb])
        
        # 同步 deque eviction
        while len(self.stm_embeddings) > len(self.stm_buffer):
            self.stm_embeddings = self.stm_embeddings[1:]
        
        self.routing_stats['skip'] += 1
        note_id = None
    
    elif tier == 'CONSTRUCT_ONLY':
        # Tier 2: 分析内容（1 LLM），但不演化
        note = MemoryNote(content=content, llm_controller=self.llm_controller, ...)
        self.memories[note.id] = note
        
        # 更新检索索引
        doc = f"content:{note.content} context:{note.context} keywords:{...}"
        self.retriever.add_documents([doc])
        self.bm25_corpus_tokens.append(simple_tokenize(doc.lower()))
        
        self.routing_stats['construct'] += 1
        note_id = note.id
    
    else:  # FULL_EVOLUTION
        # Tier 3: 完整 A-MEM 流程（多 LLM）
        note_id = super().add_note(content, time=time, **kwargs)
        self.routing_stats['evolve'] += 1
    
    return note_id
```

### Shadow Buffer 检索机制 ⭐

```python
def find_related_memories_raw(self, query: str, k: int = 5) -> str:
    """Graph retrieval (RRF fusion) + STM shadow buffer fallback."""
    
    # 1. 语义检索 Top-K
    _, scores = self.retriever.search(query, k)
    max_score = float(scores[0]) if len(scores) > 0 else 0.0
    
    # 2. 父类 RRF 融合 + 时间排序
    memory_str = super().find_related_memories_raw(query, k)
    
    # 3. Shadow Buffer fallback：低置信度时搜索跳过的内容 ⭐
    if (max_score < 0.35 and self.stm_embeddings is not None 
            and len(self.stm_buffer) > 0):
        
        query_emb = self.router.retriever.model.encode([query])
        stm_sims = cosine_similarity(query_emb, self.stm_embeddings)[0]
        stm_top = np.argsort(stm_sims)[-min(3, len(self.stm_buffer)):][::-1]
        
        stm_items = list(self.stm_buffer)
        hits = [stm_items[idx] for idx in stm_top if stm_sims[idx] > 0.2]
        
        if hits:
            memory_str += "\n--- Recent skipped context ---\n"
            memory_str += "\n".join(hits) + "\n"
    
    return memory_str
```

**关键创新**：
- ✅ **O(1) 访问**：STM Buffer 是 deque，常数时间
- ✅ **低置信度触发**：max_score < 0.35 时启用
- ✅ **语义召回**：即使被跳过，仍可通过语义相似度召回
- ✅ **可解释性**：明确标记 "--- Recent skipped context ---"

---

## 🔍 AgenticMemorySystem 基础功能

### 记忆演化机制（Slow Path）

```python
def process_memory(self, note: MemoryNote) -> bool:
    """Process a memory note and return an evolution label."""
    
    # 1. 找到相关记忆
    neighbor_memory, indices = self.find_related_memories(note.content, k=5)
    
    # 2. 构建演化 prompt
    prompt = self.evolution_system_prompt.format(
        context=note.context,
        content=note.content,
        keywords=note.keywords,
        nearest_neighbors_memories=neighbor_memory,
        neighbor_number=len(indices)
    )
    
    # 3. LLM 决策
    response = self.llm_controller.llm.get_completion(prompt, ...)
    response_json = json.loads(response)
    
    # 4. 执行演化动作
    if response_json["should_evolve"]:
        for action in response_json["actions"]:
            if action == "strengthen":
                # 建立连接
                note.links.extend(response_json["suggested_connections"])
                note.tags = response_json["tags_to_update"]
            
            elif action == "update_neighbor":
                # 回溯更新历史节点
                for i in range(len(indices)):
                    memorytmp = self.memories[notes_id[indices[i]]]
                    memorytmp.tags = new_tags_neighborhood[i]
                    memorytmp.context = new_context_neighborhood[i]
    
    return should_evolve, note
```

### RRF 融合检索

```python
def find_related_memories_raw(self, query: str, k: int = 5) -> str:
    """Find related memories using RRF fusion (semantic + BM25) + temporal sort."""
    
    # 1. 语义检索
    indices_sem, scores_sem = self.retriever.search(query, k * 2)
    
    # 2. BM25 检索
    bm25_scores = self.bm25_index.get_scores(simple_tokenize(query.lower()))
    indices_bm25 = np.argsort(bm25_scores)[-k * 2:][::-1].tolist()
    
    # 3. RRF 融合：score = Σ 1/(rank + 60)
    rrf = {}
    for rank, idx in enumerate(indices_sem):
        rrf[int(idx)] = rrf.get(int(idx), 0) + 1.0 / (rank + 60)
    for rank, idx in enumerate(indices_bm25):
        rrf[int(idx)] = rrf.get(int(idx), 0) + 1.0 / (rank + 60)
    
    # 4. 取 Top-K
    fused = sorted(rrf, key=rrf.get, reverse=True)[:k]
    
    # 5. 时间排序
    fused_sorted = sorted(fused, key=lambda i: all_memories[i].timestamp)
    
    return memory_str
```

---

## 📊 性能追踪系统

### TokenTracker（全局单例）

```python
class TokenTracker:
    _instance = None  # 单例模式
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        self._initialized = True
        self.total_prompt_tokens = 0
        self.total_completion_tokens = 0
        self.call_count = 0
        self.per_call_log = []
        self._turn_checkpoint = 0
    
    def record(self, prompt_tokens: int, completion_tokens: int, latency_ms: float):
        self.total_prompt_tokens += prompt_tokens
        self.total_completion_tokens += completion_tokens
        self.call_count += 1
        self.per_call_log.append({
            'timestamp': time.time(),
            'prompt_tokens': prompt_tokens,
            'completion_tokens': completion_tokens,
            'latency_ms': latency_ms,
        })
    
    @property
    def total_tokens(self) -> int:
        return self.total_prompt_tokens + self.total_completion_tokens
```

**关键特性**：
- ✅ **全局追踪**：跨所有 LLM 调用（A-MEM, D-MEM, MemGPT）
- ✅ **延迟监控**：记录每次调用的延迟
- ✅ **检查点机制**：支持 per-turn 统计

### Routing Stats

```python
def get_routing_summary(self) -> dict:
    total = (self.routing_stats['skip'] +
             self.routing_stats['construct'] +
             self.routing_stats['evolve'])
    
    return {
        'total_turns': total,
        'skip': self.routing_stats['skip'],
        'construct': self.routing_stats['construct'],
        'evolve': self.routing_stats['evolve'],
        'skip_pct': self.routing_stats['skip'] / max(total, 1) * 100,
        'construct_pct': self.routing_stats['construct'] / max(total, 1) * 100,
        'evolve_pct': self.routing_stats['evolve'] / max(total, 1) * 100,
        'store_size': len(self.memories),
        'per_step': self.routing_stats['per_step'],
    }
```

---

## 🧪 评估指标（utils.py）

### 核心指标

```python
def calculate_metrics(prediction: str, reference: str) -> Dict[str, float]:
    """Calculate comprehensive evaluation metrics."""
    
    # 1. Exact Match
    exact_match = int(prediction.lower() == reference.lower())
    
    # 2. Token F1
    pred_tokens = set(simple_tokenize(prediction))
    ref_tokens = set(simple_tokenize(reference))
    common_tokens = pred_tokens & ref_tokens
    precision = len(common_tokens) / len(pred_tokens)
    recall = len(common_tokens) / len(ref_tokens)
    f1 = 2 * precision * recall / (precision + recall)
    
    # 3. ROUGE (1, 2, L)
    rouge_scores = calculate_rouge_scores(prediction, reference)
    
    # 4. BLEU (1-4)
    bleu_scores = calculate_bleu_scores(prediction, reference)
    
    # 5. BERTScore
    bert_scores = calculate_bert_scores(prediction, reference)
    
    # 6. METEOR
    meteor = calculate_meteor_score(prediction, reference)
    
    # 7. SentenceBERT Similarity
    sbert_similarity = calculate_sentence_similarity(prediction, reference)
    
    return {
        "exact_match": exact_match,
        "f1": f1,
        **rouge_scores,
        **bleu_scores,
        **bert_scores,
        "meteor": meteor,
        "sbert_similarity": sbert_similarity
    }
```

---

## 💡 关键设计模式

### 1. **多巴胺门控机制**（核心创新）

**生物学启发**：
- VTA（腹侧被盖区）计算 RPE（奖励预测误差）
- 高 RPE → 多巴胺释放 → LTP（长期增强）
- 低 RPE → 绕过记忆巩固

**D-MEM 实现**：
```python
RPE = α * Surprise + (1-α) * Utility

if RPE < θ_low:
    # Fast Path: 存储到 STM Buffer（O(1)）
elif RPE < θ_high:
    # Medium Path: 构建节点，但不演化（1 LLM）
else:
    # Slow Path: 完整演化（多 LLM）
```

### 2. **Z-score 归一化**（解决 Embedding 各向异性）

```python
# 滑动窗口统计
mu = mean(recent_similarities)
sigma = std(recent_similarities)

# Z-score 标准化
z = (mu - raw_sim) / max(sigma, 0.01)

# Sigmoid 转换
surprise = 1.0 / (1.0 + exp(-z))
```

### 3. **Shadow Buffer Fallback**（可解释性）

```python
if max_score < 0.35:  # 低置信度
    # 搜索被跳过的内容
    hits = search_stm_buffer(query)
    memory_str += "--- Recent skipped context ---\n"
    memory_str += hits
```

### 4. **RRF 融合**（多路检索）

```python
# 语义检索 + BM25 检索
for rank, idx in enumerate(semantic_results):
    rrf[idx] += 1.0 / (rank + 60)

for rank, idx in enumerate(bm25_results):
    rrf[idx] += 1.0 / (rank + 60)

# 取 Top-K
final_results = sorted(rrf, key=rrf.get, reverse=True)[:k]
```

---

## 📦 代码结构

```
/tmp/dmem/
├── code/
│   ├── dmem.py                    # ⭐ 核心实现（CriticRouter + DopamineMemorySystem）
│   ├── memory_layer.py            # 基础记忆系统（AgenticMemorySystem + MemoryNote）
│   ├── memory_layer_robust.py     # 鲁棒性记忆层
│   ├── utils.py                   # 评估指标
│   ├── llm_cache.py               # LLM 缓存
│   ├── load_dataset.py            # 数据集加载
│   ├── dmem_test.py               # 测试脚本
│   └── analyze_dmem_results.py    # 结果分析
├── scripts/
│   ├── run_eval.py                # 评估脚本
│   ├── fig1_locomo_noise.py       # 图表生成
│   ├── noise_generator_llm.py     # 噪声生成
│   └── analyze_graph.py           # 图分析
├── data/
│   └── locomo_noise/              # LoCoMo-Noise 数据集（75% 噪声）
├── results/
│   └── dmem/                      # 实验结果
│       └── graphs/                # 可视化图表
└── logs/                          # 日志文件
```

---

## 🚀 关键发现总结

### 1. **Token 消耗优化**

| 路由层级 | LLM 调用 | Token 成本 | 触发条件 |
|---------|---------|----------|---------|
| **SKIP** | 0 次 | ~0 | RPE < 0.3 |
| **CONSTRUCT_ONLY** | 1 次 | ~100 | 0.3 ≤ RPE < 0.7 |
| **FULL_EVOLUTION** | 多次 | ~500+ | RPE ≥ 0.7 |

**论文结果**：↓ 80% Token 消耗

### 2. **写延迟优化**

```python
# A-MEM（同步全演化）
每轮写延迟 = O(N²)  # N 是记忆节点数

# D-MEM（选择性演化）
平均写延迟 = O(1)   # 大部分走 Fast Path
```

### 3. **噪声鲁棒性**

**LoCoMo-Noise 基准**：
- 75% 噪声注入（Filler 40% + Status 30% + Tangent 30%）
- D-MEM 性能下降：**仅 1.5%**
- 传统系统下降：**7.2%**

### 4. **最佳实践**

**推荐配置**：
```python
DopamineMemorySystem(
    theta_low=0.3,      # SKIP 阈值
    theta_high=0.7,     # FULL_EVOLUTION 阈值
    alpha=0.6,          # Surprise 权重
    rpe_mode='rpe_v3',  # 最佳模式 ⭐
    warmup_turns=10,    # 冷启动轮次
)
```

---

## 📊 与我们方案的整合点

### P0 优先级（立即整合）

1. ✅ **CriticRouter 机制**
   - Surprise 计算（Z-score 归一化）
   - Utility 计算（TRANSIENT 硬截断）
   - RPE 组合（rpe_v3 模式）

2. ✅ **Shadow Buffer（O(1)）**
   - 短期快速访问（deque(maxlen=200)）
   - 低置信度 fallback
   - 可解释性标记

3. ✅ **TokenTracker**
   - 全局单例
   - 延迟监控
   - 检查点机制

### P1 优先级（后续整合）

1. ✅ **TEMPR + D-MEM 融合**
   ```
   六路混合架构：
     ├─ 检索层（TEMPR 四路）
     │   ├─ T: Temporal
     │   ├─ E: Entity
     │   ├─ M: Meaning（核心）
     │   └─ P: Phrase（BM25）
     │
     ├─ 写入层（D-MEM 门控）
     │   ├─ Critic Router（评估 RPE）
     │   ├─ Fast Path（O(1)）
     │   └─ Slow Path（O(N)）
     │
     └─ 核心检索（Engram O(1)）
         └─ Hash N-gram
   ```

2. ✅ **LoCoMo-Noise 基准测试**
   - 75% 噪声注入
   - 三类噪声（Filler/Status/Tangent）
   - 对比 A-MEM 基线

---

## 🎓 可复用代码片段

### 1. Z-score 归一化

```python
from collections import deque
import numpy as np

class SurpriseCalculator:
    def __init__(self, window_size=50):
        self.window = deque(maxlen=window_size)
    
    def compute(self, raw_similarity):
        self.window.append(raw_similarity)
        
        if len(self.window) < 5:
            return 1.0  # 冷启动
        
        mu = np.mean(self.window)
        sigma = np.std(self.window)
        z = (mu - raw_similarity) / max(sigma, 0.01)
        surprise = 1.0 / (1.0 + np.exp(-z))  # sigmoid
        return surprise
```

### 2. TRANSIENT 硬截断

```python
def compute_utility_v3(content: str, llm_controller):
    utility = _compute_utility(content, llm_controller)
    
    # TRANSIENT 硬截断
    if utility < 0.05:
        return 0.0, 'SKIP'  # 跳过 surprise 计算
    
    surprise = _compute_surprise(content)
    beta = 0.4  # 低 utility 补偿
    rpe = min(1.0, utility * (surprise + beta))
    
    return rpe, route(rpe)
```

### 3. Shadow Buffer Fallback

```python
def retrieve_with_shadow(query: str, stm_buffer, stm_embeddings, threshold=0.35):
    # 主检索
    results, scores = main_retriever.search(query, k=5)
    
    # Shadow Buffer fallback
    if scores[0] < threshold and stm_embeddings is not None:
        query_emb = encode(query)
        sims = cosine_similarity(query_emb, stm_embeddings)[0]
        top_indices = np.argsort(sims)[-3:][::-1]
        
        hits = [stm_buffer[i] for i in top_indices if sims[i] > 0.2]
        if hits:
            results += ["--- Recent skipped context ---"] + hits
    
    return results
```

---

## 📚 相关资源

**GitHub 仓库**：
- https://github.com/london-and-tequila/dmem

**论文**：
- arXiv:2603.14597v1（D-MEM 主论文）

**依赖库**：
- sentence-transformers
- rank-bm25
- scikit-learn
- litellm
- rouge-score
- bert-score
- nltk

**基准测试**：
- LoCoMo-Noise（75% 噪声）

---

**代码分析完成时间**: 2026-04-08 08:50 (GMT+8)  
**心情**: 🦞🦞 D-MEM 的代码结构非常清晰，Z-score 归一化和 Shadow Buffer 是关键创新，可以立即复用！  
**下一步**: 实现 CriticRouter + Shadow Buffer，整合到我们的六路检索架构
