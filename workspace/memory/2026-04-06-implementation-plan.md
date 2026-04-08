# 高情商记忆系统实施计划

**实施时间**：2026-04-06 16:30  
**实施周期**：8 周（56 天）  
**预算**：200 小时  
**核心框架**：Hindsight + Emotion2Vec + 多模态支持

---

## 一、实施路线图总览

```
Week 1-2: Phase 1 - Hindsight 基础集成（15 天）
Week 3-4: Phase 2 - 多模态扩展（14 天）
Week 5-6: Phase 3 - 记忆演化（14 天）
Week 7-8: Phase 4 - 三层闭环（13 天）
```

---

## 二、Phase 1: Hindsight 基础集成（Week 1-2）

### 目标
- ✅ Hindsight 本地部署
- ✅ 六维度数据模型映射
- ✅ 基础检索测试
- ✅ 情感标注集成（Emotion2Vec）

### Day 1-2: 环境准备

**任务清单**：
- [ ] 安装 Docker（如未安装）
- [ ] 安装 PostgreSQL 15+（Hindsight 依赖）
- [ ] 安装 Python 3.9+
- [ ] 安装 Git

**验收标准**：
```bash
docker --version          # Docker version 24.0+
psql --version            # psql 15.0+
python --version          # Python 3.9+
git --version             # git version 2.30+
```

### Day 3-4: Hindsight 部署

**任务清单**：
- [ ] 拉取 Hindsight Docker 镜像
- [ ] 启动 PostgreSQL 容器
- [ ] 启动 Hindsight 服务
- [ ] 测试 Retain/Recall/Reflect 操作

**执行命令**：
```bash
# 1. 拉取镜像
docker pull ghcr.io/vectorize-io/hindsight:latest

# 2. 启动 PostgreSQL
docker run -d \
  --name hindsight-postgres \
  -e POSTGRES_PASSWORD=hindsight123 \
  -e POSTGRES_DB=hindsight \
  -p 5432:5432 \
  postgres:15

# 3. 启动 Hindsight
docker run -d \
  --name hindsight \
  --link hindsight-postgres:postgres \
  -e DATABASE_URL=postgresql://postgres:hindsight123@postgres:5432/hindsight \
  -p 8888:8888 \
  -p 9999:9999 \
  ghcr.io/vectorize-io/hindsight:latest

# 4. 测试连接
curl http://localhost:8888/health
```

**验收标准**：
```bash
# 创建 bank
curl -X POST http://localhost:8888/bank \
  -H "Content-Type: application/json" \
  -d '{"bank_id": "test-bank"}'

# Retain
curl -X POST http://localhost:8888/retain \
  -H "Content-Type: application/json" \
  -d '{
    "bank_id": "test-bank",
    "content": "Alice works at Google",
    "metadata": {"type": "fact", "category": "work"}
  }'

# Recall
curl -X POST http://localhost:8888/recall \
  -H "Content-Type: application/json" \
  -d '{
    "bank_id": "test-bank",
    "query": "Where does Alice work?"
  }'

# Reflect
curl -X POST http://localhost:8888/reflect \
  -H "Content-Type: application/json" \
  -d '{
    "bank_id": "test-bank",
    "query": "总结关于 Alice 的记忆"
  }'
```

### Day 5-6: 六维度数据模型映射

**任务清单**：
- [ ] 创建 user-bank（用户记忆库）
- [ ] 实现 World Facts → 身份/家庭/事实 映射
- [ ] 实现 Experiences → 事件 映射
- [ ] 实现 Entity Summaries → 空间 映射
- [ ] 实现 Mental Models → 群体模式 映射

**数据模型设计**：
```python
# 六维度数据对象
memory_objects = {
    "identity": {
        "type": "world_facts",
        "category": "identity",
        "fields": ["name", "open_id", "department", "location"]
    },
    "family": {
        "type": "world_facts",
        "category": "family",
        "fields": ["members", "relationships", "events"]
    },
    "facts": {
        "type": "world_facts",
        "category": "facts",
        "fields": ["preferences", "habits", "skills"]
    },
    "events": {
        "type": "experiences",
        "category": "events",
        "fields": ["timestamp", "participants", "location", "emotion"]
    },
    "space": {
        "type": "entity_summaries",
        "category": "space",
        "fields": ["location", "layout", "objects", "accessibility"]
    },
    "patterns": {
        "type": "mental_models",
        "category": "patterns",
        "fields": ["interaction_style", "decision_making", "communication"]
    }
}
```

**测试代码**：
```python
import requests

BASE_URL = "http://localhost:8888"

# 创建 user-bank
requests.post(f"{BASE_URL}/bank", json={"bank_id": "user-bank"})

# 存储身份记忆
requests.post(f"{BASE_URL}/retain", json={
    "bank_id": "user-bank",
    "content": "许林夕，算法部，深圳市",
    "metadata": {
        "type": "world_facts",
        "category": "identity",
        "fields": {
            "name": "许林夕",
            "department": "算法部",
            "location": "深圳市"
        }
    }
})

# 检索身份记忆
response = requests.post(f"{BASE_URL}/recall", json={
    "bank_id": "user-bank",
    "query": "许林夕在哪个部门？",
    "metadata_filter": {"type": "world_facts", "category": "identity"}
})

print(response.json())
```

### Day 7-8: TEMPR 检索集成

**任务清单**：
- [ ] 实现 Temporal 检索（时间范围）
- [ ] 实现 Entity 检索（实体过滤）
- [ ] 实现 Meaning 检索（语义相似）
- [ ] 实现 Phrase 检索（关键词精确）
- [ ] 实现 RRF 融合

**检索测试**：
```python
# Temporal 检索（最近 7 天）
response = requests.post(f"{BASE_URL}/recall", json={
    "bank_id": "user-bank",
    "query": "最近的项目进展",
    "time_range": {
        "start": "2026-03-30T00:00:00Z",
        "end": "2026-04-06T23:59:59Z"
    }
})

# Entity 检索（特定用户）
response = requests.post(f"{BASE_URL}/recall", json={
    "bank_id": "user-bank",
    "query": "会议记录",
    "metadata_filter": {
        "participants": "Alice"
    }
})

# Meaning 检索（语义相似）
response = requests.post(f"{BASE_URL}/recall", json={
    "bank_id": "user-bank",
    "query": "工作压力相关的内容",
    "search_type": "semantic"
})

# Phrase 检索（关键词精确）
response = requests.post(f"{BASE_URL}/recall", json={
    "bank_id": "user-bank",
    "query": "仿生人项目",
    "search_type": "exact"
})
```

### Day 9-10: Emotion2Vec 集成

**任务清单**：
- [ ] 安装 FunASR + Emotion2Vec
- [ ] 测试语音情感识别
- [ ] 集成到 Retain 流程（情感标注）
- [ ] 集成到 Recall 流程（情感过滤）

**安装依赖**：
```bash
pip install funasr pyaudio numpy librosa
```

**情感识别测试**：
```python
from funasr import AutoModel

# 加载 Emotion2Vec 模型
model = AutoModel(model="iic/emotion2vec_base")

# 语音情感识别
result = model.generate(input="test_stressed.wav")
print(result)
# 输出：{'emotion': 'stressed', 'intensity': 0.75, 'confidence': 0.88}
```

**集成到 Hindsight**：
```python
def retain_with_emotion(audio_path, text):
    # 1. 情感识别
    emotion_result = emotion2vec.recognize(audio_path)
    
    # 2. 存储到 Hindsight
    response = requests.post(f"{BASE_URL}/retain", json={
        "bank_id": "user-bank",
        "content": text,
        "metadata": {
            "emotion_type": emotion_result["emotion"],
            "emotion_intensity": emotion_result["intensity"],
            "emotion_confidence": emotion_result["confidence"],
            "audio_file": audio_path
        }
    })
    
    return response.json()

# 测试
retain_with_emotion("voice_stressed.wav", "我最近工作压力很大")
```

### Day 11-12: 性能测试

**任务清单**：
- [ ] 测试 Retain 延迟（目标 <150ms）
- [ ] 测试 Recall 延迟（目标 <200ms）
- [ ] 测试 Reflect 延迟（目标 <5s）
- [ ] 测试批量写入（1000 条/批）
- [ ] 测试并发读取（100 QPS）

**性能测试脚本**：
```python
import time
import concurrent.futures

# 1. Retain 延迟测试
def test_retain_latency():
    start = time.time()
    requests.post(f"{BASE_URL}/retain", json={
        "bank_id": "user-bank",
        "content": "测试记忆"
    })
    latency = (time.time() - start) * 1000
    print(f"Retain 延迟: {latency:.2f}ms")
    assert latency < 150, f"Retain 延迟超标: {latency}ms > 150ms"

# 2. Recall 延迟测试
def test_recall_latency():
    start = time.time()
    requests.post(f"{BASE_URL}/recall", json={
        "bank_id": "user-bank",
        "query": "测试"
    })
    latency = (time.time() - start) * 1000
    print(f"Recall 延迟: {latency:.2f}ms")
    assert latency < 200, f"Recall 延迟超标: {latency}ms > 200ms"

# 3. 并发读取测试
def test_concurrent_read():
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
        futures = [executor.submit(test_recall_latency) for _ in range(100)]
        concurrent.futures.wait(futures)
    
    print("并发读取测试完成（100 QPS）")

# 执行测试
test_retain_latency()
test_recall_latency()
test_concurrent_read()
```

### Day 13-15: 文档与部署脚本

**任务清单**：
- [ ] 编写 API 文档
- [ ] 编写部署脚本（`deploy_hindsight.sh`）
- [ ] 编写测试脚本（`test_hindsight.py`）
- [ ] 编写使用示例（`examples/`）
- [ ] 更新 MEMORY.md

**部署脚本**：
```bash
#!/bin/bash
# deploy_hindsight.sh

echo "🚀 开始部署 Hindsight..."

# 1. 启动 PostgreSQL
echo "📦 启动 PostgreSQL..."
docker run -d \
  --name hindsight-postgres \
  -e POSTGRES_PASSWORD=hindsight123 \
  -e POSTGRES_DB=hindsight \
  -p 5432:5432 \
  postgres:15

# 等待 PostgreSQL 启动
sleep 5

# 2. 启动 Hindsight
echo "🧠 启动 Hindsight..."
docker run -d \
  --name hindsight \
  --link hindsight-postgres:postgres \
  -e DATABASE_URL=postgresql://postgres:hindsight123@postgres:5432/hindsight \
  -p 8888:8888 \
  -p 9999:9999 \
  ghcr.io/vectorize-io/hindsight:latest

# 等待 Hindsight 启动
sleep 5

# 3. 健康检查
echo "🔍 健康检查..."
curl -f http://localhost:8888/health || {
  echo "❌ Hindsight 启动失败！"
  exit 1
}

echo "✅ Hindsight 部署成功！"
echo "📝 API 地址: http://localhost:8888"
echo "📊 Dashboard: http://localhost:9999"
```

---

## 三、Phase 2: 多模态扩展（Week 3-4）

### 目标
- ✅ 集成 CLIP（图像嵌入）
- ✅ 集成 Whisper（音频转录）
- ✅ 集成 Video-LLaMA（视频理解）
- ✅ 集成 PyMuPDF（文档解析）
- ✅ 跨模态检索测试

### Week 3: 视觉 + 音频模态

**Day 16-18: CLIP 集成**
```python
# 安装
pip install git+https://github.com/openai/CLIP.git
pip install torch torchvision

# 测试
import clip
import torch

device = "cuda" if torch.cuda.is_available() else "cpu"
model, preprocess = clip.load("ViT-B/32", device=device)

# 图像嵌入
image = preprocess(Image.open("test.jpg")).unsqueeze(0).to(device)
image_features = model.encode_image(image)
```

**Day 19-21: Whisper 集成**
```python
# 安装
pip install openai-whisper

# 测试
import whisper

model = whisper.load_model("base")
result = model.transcribe("audio.mp3")
print(result["text"])
```

### Week 4: 视频 + 文档模态

**Day 22-24: Video-LLaMA 集成**
```python
# 安装（需要 GPU）
pip install video-llama

# 测试
from video_llama import VideoLlama

model = VideoLlama.load("video-llama-2-7b")
summary = model.summarize("video.mp4")
print(summary)
```

**Day 25-28: 文档解析集成**
```python
# 安装
pip install pymupdf python-docx openpyxl python-pptx

# 测试
import fitz  # PyMuPDF

doc = fitz.open("document.pdf")
text = ""
for page in doc:
    text += page.get_text()
print(text)
```

---

## 四、Phase 3: 记忆演化（Week 5-6）

### 目标
- ✅ 实现 Auto Dream（自动化压缩）
- ✅ 实现 Reflect（总结能力）
- ✅ 实现情感驱动演化
- ✅ 实现技能参数优化

### Week 5: Auto Dream + Reflect

**Day 29-31: Auto Dream 实现**
```python
def auto_dream(bank_id, threshold=0.85):
    """
    自动化压缩：相似度 > 85% 的记忆合并
    """
    # 1. 检索所有记忆
    memories = hindsight.recall(bank_id, query="all")
    
    # 2. 聚类相似记忆
    clusters = cluster_memories(memories, threshold=threshold)
    
    # 3. 压缩每个簇
    for cluster in clusters:
        summary = summarize_cluster(cluster)
        
        # 4. 删除原记忆
        for memory in cluster:
            hindsight.delete(memory["id"])
        
        # 5. 存储压缩记忆
        hindsight.retain(bank_id, content=summary)
    
    return len(clusters)
```

**Day 32-35: Reflect 实现**
```python
def reflect(bank_id, query):
    """
    总结记忆：生成高层抽象知识
    """
    # 1. 检索相关记忆
    memories = hindsight.recall(bank_id, query=query)
    
    # 2. LLM 总结
    prompt = f"总结以下记忆：\n{format_memories(memories)}"
    summary = llm.generate(prompt)
    
    # 3. 存储总结
    hindsight.retain(bank_id, content=summary, metadata={
        "type": "reflection",
        "query": query,
        "source_count": len(memories)
    })
    
    return summary
```

### Week 6: 情感驱动演化

**Day 36-42: 情感演化实现**
```python
def evolve_with_emotion(bank_id):
    """
    情感驱动记忆演化
    """
    # 1. 检索高情感记忆（intensity > 0.7）
    high_emotion_memories = hindsight.recall(
        bank_id,
        metadata_filter={"emotion_intensity": {">": 0.7}}
    )
    
    # 2. 生成情感模式
    emotion_patterns = analyze_emotion_patterns(high_emotion_memories)
    
    # 3. 存储情感模式
    for pattern in emotion_patterns:
        hindsight.retain(
            bank_id,
            content=pattern["description"],
            metadata={
                "type": "emotion_pattern",
                "emotion_type": pattern["emotion_type"],
                "frequency": pattern["frequency"]
            }
        )
    
    return len(emotion_patterns)
```

---

## 五、Phase 4: 三层闭环（Week 7-8）

### 目标
- ✅ 实现三层架构（API/Runtime/Infra）
- ✅ 实现情感工作记忆（EWM）
- ✅ 实现情景记忆系统（EMS）
- ✅ 实现情感知识库（EKB）
- ✅ 端到端性能优化（<300ms）

### Week 7: 三层架构实现

**Day 43-46: Layer 1 - EWM**
```python
class EmotionalWorkingMemory:
    """
    情感工作记忆：<1 小时短期缓冲
    """
    def __init__(self, max_size=100):
        self.buffer = []
        self.max_size = max_size
    
    def add(self, content, emotion):
        """添加记忆（FIFO）"""
        self.buffer.append({
            "content": content,
            "emotion": emotion,
            "timestamp": time.time()
        })
        
        # 超过容量，自动清理
        if len(self.buffer) > self.max_size:
            self.buffer.pop(0)
    
    def retrieve(self, query):
        """检索记忆（<80ms）"""
        # 简单相似度匹配
        results = []
        for memory in self.buffer:
            similarity = compute_similarity(query, memory["content"])
            if similarity > 0.7:
                results.append(memory)
        
        return results
```

**Day 47-49: Layer 2 - EMS**
```python
class EpisodicMemorySystem:
    """
    情景记忆系统：持久化存储 + 混合检索
    """
    def __init__(self, hindsight_bank):
        self.bank = hindsight_bank
    
    def store(self, content, emotion, metadata=None):
        """存储记忆（<150ms）"""
        hindsight.retain(
            self.bank,
            content=content,
            metadata={
                "emotion": emotion,
                **metadata
            }
        )
    
    def retrieve(self, query, emotion_filter=None):
        """检索记忆（<200ms）"""
        return hindsight.recall(
            self.bank,
            query=query,
            metadata_filter={"emotion": emotion_filter} if emotion_filter else None
        )
```

### Week 8: 性能优化 + 部署

**Day 50-53: 性能优化**
- [ ] 缓存优化（Redis/LRU）
- [ ] 并行处理（多线程）
- [ ] 索引优化（HNSW 参数调优）
- [ ] 压缩优化（Auto Dream 频率）

**Day 54-56: 生产部署**
- [ ] Docker Compose 配置
- [ ] Nginx 反向代理
- [ ] 日志聚合（ELK）
- [ ] 监控告警（Prometheus + Grafana）

---

## 六、里程碑与验收标准

### Phase 1 完成标准（Day 15）
- ✅ Hindsight 成功部署并运行
- ✅ Retain 延迟 <150ms
- ✅ Recall 延迟 <200ms
- ✅ Emotion2Vec 集成成功
- ✅ 六维度数据模型映射完成

### Phase 2 完成标准（Day 28）
- ✅ CLIP 图像检索可用
- ✅ Whisper 音频转录可用
- ✅ Video-LLaMA 视频理解可用
- ✅ 跨模态检索测试通过
- ✅ Token 预算管理实现

### Phase 3 完成标准（Day 42）
- ✅ Auto Dream 压缩率 >80%
- ✅ Reflect 总结质量 >85%
- ✅ 情感驱动演化测试通过
- ✅ 技能参数优化实现

### Phase 4 完成标准（Day 56）
- ✅ 端到端延迟 <300ms
- ✅ 三层架构完全实现
- ✅ 生产环境部署完成
- ✅ 性能监控大盘上线

---

## 七、风险管理

### 高风险项

**风险 1**：Hindsight 与 Emotion2Vec 集成复杂度高
- **缓解措施**：先单独测试，再逐步集成
- **备选方案**：使用 Python 实现 Emotion2Vec，通过 API 调用

**风险 2**：多模态嵌入模型占用内存大
- **缓解措施**：使用小模型（BGE-small, Whisper-tiny）
- **备选方案**：使用云端 API（OpenAI）

**风险 3**：端到端延迟难以达到 300ms
- **缓解措施**：并行处理、缓存优化
- **备选方案**：降低检索精度（减少 Top-K）

### 中风险项

**风险 4**：Auto Dream 压缩策略不理想
- **缓解措施**：A/B 测试不同阈值
- **备选方案**：手动审核压缩结果

**风险 5**：情感演化算法效果不佳
- **缓解措施**：参考 Claude Code 的演化策略
- **备选方案**：使用规则引擎代替 ML

---

## 八、资源需求

### 硬件需求

| 组件 | 最低配置 | 推荐配置 |
|------|---------|---------|
| **CPU** | 4核 | 8核 |
| **内存** | 16GB | 32GB |
| **存储** | 256GB SSD | 512GB SSD |
| **GPU** | 无 | NVIDIA T4（多模态） |

### 软件需求

- Docker 24.0+
- PostgreSQL 15+
- Python 3.9+
- Rust 1.85+（可选，用于 Memvid）

### API 成本估算

| API | 用量 | 月成本 |
|-----|------|--------|
| **OpenAI Embeddings** | 1M tokens | $0.02 |
| **OpenAI Whisper** | 100 hours | $6.00 |
| **Emotion2Vec（本地）** | 无限 | $0 |
| **总计** | - | **$6-50** |

---

## 九、下一步行动

### 立即行动（Day 1）
1. [ ] 检查 Docker 是否安装
2. [ ] 检查 PostgreSQL 是否安装
3. [ ] 检查 Python 3.9+ 是否安装
4. [ ] 拉取 Hindsight Docker 镜像
5. [ ] 启动 PostgreSQL 容器

### 开始命令
```bash
# 检查环境
docker --version && psql --version && python --version

# 如果环境满足，开始部署
./deploy_hindsight.sh
```

---

**实施计划创建完成！准备开始 Phase 1？** 🚀
