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

### 6.3 多模态编码器配置

#### 6.3.1 文本编码器

```python
# 文本编码器配置
TEXT_ENCODER_CONFIG = {
    "provider": "openai",
    "model": "text-embedding-3-large",
    "dimensions": 3072,
    "max_tokens": 8191,
    "batch_size": 2048,
    "cost_per_1k_tokens": 0.00013,  # $0.13 / 1M tokens
}
```

#### 6.3.2 语音编码器（Emotion2Vec + Whisper）⭐

```python
# 语音编码器配置
AUDIO_ENCODER_CONFIG = {
    "transcription": {
        "provider": "openai",
        "model": "whisper-1",
        "language": "zh",
        "cost_per_minute": 0.006,  # $0.006 / minute
    },
    "emotion": {
        "provider": "funasr",
        "model": "emotion2vec_base",
        "emotions": [
            "happy", "sad", "angry", "fear", "surprise",
            "disgust", "neutral", "uncertain", "calm",
            "stressed", "anxious", "excited", "frustrated"
        ],
        "accuracy": 0.85,  # 85-92% 准确率
        "latency_ms": 80,  # <80ms 延迟
    },
}

# 语音情感标注流程
def process_audio_memory(audio_path):
    # 1. 转录文本
    transcription = whisper.transcribe(audio_path)
    
    # 2. 情感识别
    emotion = emotion2vec.recognize(audio_path)
    # emotion = {
    #     "type": "stressed",
    #     "intensity": 0.75,
    #     "confidence": 0.88
    # }
    
    # 3. 向量化
    text_embedding = text_encoder.encode(transcription)
    emotion_embedding = emotion2vec.encode(emotion)
    
    return {
        "transcription": transcription,
        "emotion": emotion,
        "text_embedding": text_embedding,
        "emotion_embedding": emotion_embedding,
        "file_path": audio_path,
    }
```

#### 6.3.3 图像编码器（CLIP + BLIP-2）

```python
# 图像编码器配置
IMAGE_ENCODER_CONFIG = {
    "provider": "openai",
    "clip": {
        "model": "clip-vit-large-patch14",
        "dimensions": 512,
        "max_resolution": 224,
    },
    "description": {
        "provider": "salesforce",
        "model": "blip2-opt-2.7b",
        "max_length": 100,
    },
    "ocr": {
        "provider": "tesseract",
        "languages": ["chi_sim", "eng"],
    },
}

# 图像记忆处理流程
def process_image_memory(image_path):
    # 1. CLIP 向量化
    clip_embedding = clip.encode_image(image_path)
    
    # 2. 图像描述生成
    description = blip2.generate_caption(image_path)
    # description = "Alice 在办公室工作，表情专注"
    
    # 3. OCR 文本提取（可选）
    ocr_text = tesseract.extract_text(image_path)
    
    # 4. 文本向量化
    description_embedding = text_encoder.encode(description)
    
    return {
        "clip_embedding": clip_embedding,
        "description": description,
        "ocr_text": ocr_text,
        "description_embedding": description_embedding,
        "file_path": image_path,
    }
```

#### 6.3.4 视频编码器（Video-LLaMA + CLIP）

```python
# 视频编码器配置
VIDEO_ENCODER_CONFIG = {
    "provider": "damo",
    "video_llama": {
        "model": "video-llama-2-7b-finetuned",
        "max_frames": 100,
        "fps": 1,  # 每秒采样 1 帧
    },
    "clip": {
        "model": "clip-vit-large-patch14",
        "dimensions": 512,
    },
    "subtitle": {
        "provider": "whisper",
        "model": "whisper-1",
    },
}

# 视频记忆处理流程
def process_video_memory(video_path):
    # 1. 关键帧提取
    key_frames = extract_key_frames(video_path, fps=1, max_frames=100)
    
    # 2. 帧向量化（CLIP）
    frame_embeddings = [clip.encode_image(frame) for frame in key_frames]
    
    # 3. 视频理解（Video-LLaMA）
    video_summary = video_llama.summarize(video_path)
    # video_summary = "Alice 在会议室做项目演示，情绪激动，手势频繁"
    
    # 4. 字幕转录
    subtitle = whisper.transcribe(video_path)
    
    # 5. 文本向量化
    summary_embedding = text_encoder.encode(video_summary)
    subtitle_embedding = text_encoder.encode(subtitle)
    
    return {
        "frame_embeddings": frame_embeddings,
        "video_summary": video_summary,
        "subtitle": subtitle,
        "summary_embedding": summary_embedding,
        "subtitle_embedding": subtitle_embedding,
        "file_path": video_path,
        "duration": get_video_duration(video_path),
    }
```

#### 6.3.5 文件编码器（PyMuPDF + 结构化解析）

```python
# 文件编码器配置
DOCUMENT_ENCODER_CONFIG = {
    "parser": {
        "pdf": "pymupdf",
        "word": "python-docx",
        "excel": "openpyxl",
        "ppt": "python-pptx",
        "markdown": "markdown",
    },
    "text_encoder": {
        "provider": "openai",
        "model": "text-embedding-3-large",
    },
    "structure_extraction": True,
}

# 文件记忆处理流程
def process_document_memory(file_path):
    # 1. 文件类型识别
    file_type = detect_file_type(file_path)
    
    # 2. 内容解析
    if file_type == "pdf":
        content = pymupdf.extract_text(file_path)
        structure = pymupdf.extract_structure(file_path)
    elif file_type == "word":
        content = docx.extract_text(file_path)
        structure = docx.extract_structure(file_path)
    # ...
    
    # 3. 结构化数据提取
    structured_data = {
        "title": structure["title"],
        "sections": structure["sections"],
        "tables": structure["tables"],
        "images": structure["images"],
    }
    
    # 4. 文本向量化
    text_embedding = text_encoder.encode(content)
    
    return {
        "content": content,
        "structured_data": structured_data,
        "text_embedding": text_embedding,
        "file_path": file_path,
        "file_type": file_type,
    }
```

### 6.4 跨模态检索设计

#### 6.4.1 跨模态对齐

```
┌─────────────────────────────────────────────────────────────────┐
│                   跨模态检索对齐                                │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  文本 ↔ 图像（CLIP 对齐）                                       │
│    ├─ 文本编码器：text-encoder(prompt) → 512维向量             │
│    ├─ 图像编码器：image-encoder(image) → 512维向量             │
│    └─ 相似度：cosine_similarity(text_vec, image_vec)           │
│                                                                 │
│  文本 ↔ 语音（转录对齐）                                        │
│    ├─ 语音转录：Whisper(audio) → text                          │
│    ├─ 文本编码：text-encoder(text) → 3072维向量                │
│    └─ 检索：vector_search(text_embedding)                      │
│                                                                 │
│  语音 ↔ 情感（Emotion2Vec 对齐）⭐                              │
│    ├─ 情感向量：Emotion2Vec(audio) → emotion_vector            │
│    ├─ 情感文本：emotion_to_text(emotion) → text                │
│    └─ 检索：vector_search(emotion_vector) or FTS(text)         │
│                                                                 │
│  文本 ↔ 视频（字幕对齐）                                        │
│    ├─ 字幕提取：Whisper(video) → subtitle_text                 │
│    ├─ 视频理解：Video-LLaMA(video) → summary_text              │
│    └─ 检索：FTS(subtitle_text + summary_text)                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### 6.4.2 跨模态检索流程

```python
# 跨模态检索流程
def cross_modal_retrieve(query, modality="text", target_modality="all", top_k=10):
    results = []
    
    # 1. 文本查询
    if modality == "text":
        text_embedding = text_encoder.encode(query)
        
        # 1.1 检索文本记忆
        if target_modality in ["text", "all"]:
            text_results = chroma.search(text_embedding, collection="text", top_k=top_k)
            results.extend(text_results)
        
        # 1.2 检索图像记忆（CLIP 对齐）
        if target_modality in ["image", "all"]:
            clip_text_embedding = clip.encode_text(query)
            image_results = chroma.search(clip_text_embedding, collection="image", top_k=top_k)
            results.extend(image_results)
        
        # 1.3 检索语音记忆（转录文本）
        if target_modality in ["audio", "all"]:
            audio_results = sqlite_fts.search(query, table="audio_transcription", top_k=top_k)
            results.extend(audio_results)
        
        # 1.4 检索视频记忆（字幕文本）
        if target_modality in ["video", "all"]:
            video_results = sqlite_fts.search(query, table="video_subtitle", top_k=top_k)
            results.extend(video_results)
    
    # 2. 图像查询
    elif modality == "image":
        image_embedding = clip.encode_image(query)
        
        # 2.1 检索图像记忆
        image_results = chroma.search(image_embedding, collection="image", top_k=top_k)
        results.extend(image_results)
        
        # 2.2 检索文本记忆（CLIP 对齐）
        text_results = chroma.search(image_embedding, collection="text", top_k=top_k)
        results.extend(text_results)
    
    # 3. 语音查询
    elif modality == "audio":
        # 3.1 转录文本
        transcription = whisper.transcribe(query)
        
        # 3.2 情感识别 ⭐
        emotion = emotion2vec.recognize(query)
        emotion_embedding = emotion2vec.encode(emotion)
        
        # 3.3 检索文本记忆
        text_embedding = text_encoder.encode(transcription)
        text_results = chroma.search(text_embedding, collection="text", top_k=top_k)
        results.extend(text_results)
        
        # 3.4 检索语音记忆（情感向量）⭐
        audio_results = chroma.search(emotion_embedding, collection="audio_emotion", top_k=top_k)
        results.extend(audio_results)
    
    # 4. RRF 融合
    merged_results = rrf_fusion(results)
    
    # 5. Token 预算裁剪
    trimmed_results = trim_by_token_budget(merged_results, token_budget=4000)
    
    return trimmed_results[:top_k]
```

### 6.5 多模态 Token 预算策略

```python
# Token 预算配置
TOKEN_BUDGET_CONFIG = {
    "total_budget": 4000,  # 总 Token 预算
    "modality_allocation": {
        "text": 0.60,      # 2400 tokens
        "image": 0.30,     # 1200 tokens
        "audio": 0.07,     # 280 tokens
        "video": 0.02,     # 80 tokens
        "document": 0.01,  # 40 tokens
    },
    "priority": ["text", "image", "audio", "video", "document"],
    "compression_threshold": 0.85,  # 超过 85% 预算时触发压缩
}

# Token 预算分配
def allocate_token_budget(memories, token_budget=4000):
    allocated_memories = {
        "text": [],
        "image": [],
        "audio": [],
        "video": [],
        "document": [],
    }
    
    remaining_budget = token_budget
    
    # 按优先级分配
    for modality in TOKEN_BUDGET_CONFIG["priority"]:
        modality_budget = int(token_budget * TOKEN_BUDGET_CONFIG["modality_allocation"][modality])
        modality_memories = [m for m in memories if m["modality"] == modality]
        
        current_tokens = 0
        for memory in modality_memories:
            memory_tokens = estimate_tokens(memory)
            
            if current_tokens + memory_tokens <= modality_budget:
                allocated_memories[modality].append(memory)
                current_tokens += memory_tokens
            else:
                # 压缩或跳过
                if current_tokens / modality_budget < TOKEN_BUDGET_CONFIG["compression_threshold"]:
                    compressed_memory = compress_memory(memory, target_ratio=0.5)
                    allocated_memories[modality].append(compressed_memory)
                    current_tokens += estimate_tokens(compressed_memory)
    
    return allocated_memories
```

### 6.6 多模态记忆存储设计

#### 6.6.1 存储架构

```
~/.emotional/projects/<project-slug>/
│
├── emotional_memory/
│   ├── text/                    # 文本记忆
│   │   ├── 2026-04-06.jsonl
│   │   └── ...
│   │
│   ├── audio/                   # 语音记忆 ⭐
│   │   ├── 2026-04-06.jsonl     # 转录 + 情感 + 向量
│   │   └── files/               # 原始音频文件
│   │       ├── 20260406-093000.wav
│   │       └── ...
│   │
│   ├── image/                   # 图像记忆
│   │   ├── 2026-04-06.jsonl     # 描述 + OCR + 向量
│   │   └── files/               # 原始图像文件
│   │       ├── 20260406-143000.jpg
│   │       └── ...
│   │
│   ├── video/                   # 视频记忆
│   │   ├── 2026-04-06.jsonl     # 摘要 + 字幕 + 帧向量
│   │   └── files/               # 原始视频文件
│   │       ├── 20260406-150000.mp4
│   │       └── ...
│   │
│   └── document/                # 文件记忆
│       ├── 2026-04-06.jsonl     # 内容 + 结构 + 向量
│       └── files/               # 原始文件
│           ├── 20260406-report.pdf
│           └── ...
│
└── .index/
    ├── chroma/
    │   ├── text_collection/     # 文本向量索引
    │   ├── audio_collection/    # 语音向量索引（情感向量）
    │   ├── image_collection/    # 图像向量索引（CLIP）
    │   └── video_collection/    # 视频向量索引（帧向量）
    │
    └── sqlite.db
        ├── text_fts              # 文本全文索引
        ├── audio_fts             # 语音转录全文索引
        ├── image_fts             # 图像描述全文索引
        └── video_fts             # 视频字幕全文索引
```

#### 6.6.2 JSONL 记忆格式

```jsonl
# 文本记忆
{"memory_id": "text-001", "modality": "text", "content": "Alice 提到工作压力大", "embedding": [...], "emotion": {"type": "stressed", "intensity": 0.75}, "timestamp": "2026-04-06T09:30:00+08:00"}

# 语音记忆 ⭐
{"memory_id": "audio-001", "modality": "audio", "transcription": "我最近工作压力很大", "emotion": {"type": "stressed", "intensity": 0.75, "confidence": 0.88}, "text_embedding": [...], "emotion_embedding": [...], "file_path": "files/20260406-093000.wav", "timestamp": "2026-04-06T09:30:00+08:00"}

# 图像记忆
{"memory_id": "image-001", "modality": "image", "description": "Alice 在办公室工作，表情专注", "ocr_text": "项目报告 v2.0", "clip_embedding": [...], "description_embedding": [...], "file_path": "files/20260406-143000.jpg", "timestamp": "2026-04-06T14:30:00+08:00"}

# 视频记忆
{"memory_id": "video-001", "modality": "video", "video_summary": "Alice 在会议室做项目演示，情绪激动", "subtitle": "大家好，今天我要介绍...", "frame_embeddings": [...], "summary_embedding": [...], "subtitle_embedding": [...], "file_path": "files/20260406-150000.mp4", "duration": 180, "timestamp": "2026-04-06T15:00:00+08:00"}

# 文件记忆
{"memory_id": "document-001", "modality": "document", "content": "项目进展报告：...", "structured_data": {"title": "2026 Q1 项目报告", "sections": [...]}, "text_embedding": [...], "file_path": "files/20260406-report.pdf", "file_type": "pdf", "timestamp": "2026-04-06T16:00:00+08:00"}
```

### 6.7 多模态情感标注设计 ⭐

#### 6.7.1 情感标注流程

```
┌─────────────────────────────────────────────────────────────────┐
│                   多模态情感标注流程                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  文本情感标注：                                                  │
│    ├─ LLM 情感分析（Claude/GPT-4）                              │
│    ├─ 输出：emotion_type + intensity + confidence              │
│    └─ 准确率：80-85%                                            │
│                                                                 │
│  语音情感标注：⭐ Emotion2Vec                                   │
│    ├─ Emotion2Vec 实时识别（<80ms）                             │
│    ├─ 输出：emotion_type + intensity + confidence              │
│    └─ 准确率：85-92%                                            │
│                                                                 │
│  图像情感标注：                                                  │
│    ├─ CLIP + 情感分类器                                         │
│    ├─ 输出：emotion_type + intensity                           │
│    └─ 准确率：75-80%                                            │
│                                                                 │
│  视频情感标注：                                                  │
│    ├─ Video-LLaMA + 帧情感聚合                                  │
│    ├─ 输出：emotion_timeline + dominant_emotion                │
│    └─ 准确率：70-75%                                            │
│                                                                 │
│  文件情感标注：                                                  │
│    ├─ 文本内容情感分析                                          │
│    └─ 准确率：80-85%                                            │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### 6.7.2 情感驱动检索权重

```python
# 情感驱动权重调整
EMOTION_DRIVEN_WEIGHTS = {
    "default": {
        "vector": 0.70,
        "bm25": 0.30,
    },
    "high_emotion": {  # emotion_intensity > 0.7
        "vector": 0.80,  # 向量权重提高
        "bm25": 0.20,
    },
    "low_emotion": {  # emotion_intensity < 0.3
        "vector": 0.60,
        "bm25": 0.40,
    },
}

def adjust_retrieval_weights(emotion_intensity):
    if emotion_intensity > 0.7:
        return EMOTION_DRIVEN_WEIGHTS["high_emotion"]
    elif emotion_intensity < 0.3:
        return EMOTION_DRIVEN_WEIGHTS["low_emotion"]
    else:
        return EMOTION_DRIVEN_WEIGHTS["default"]
```

### 6.8 多模态性能优化

#### 6.8.1 性能目标

| 模态 | 编码延迟 | 检索延迟 | Token 预算 | 优先级 |
|------|---------|---------|-----------|--------|
| **文本** | <50ms | <50ms | 60% | P0 |
| **语音** | <80ms ⭐ | <60ms | 10% | P1 |
| **图像** | <100ms | <80ms | 25% | P1 |
| **视频** | <500ms | <100ms | 3% | P2 |
| **文件** | <200ms | <60ms | 2% | P2 |

#### 6.8.2 性能优化策略

```python
# 1. 异步编码
async def async_encode_multimodal(content, modality):
    if modality == "text":
        return await async_text_encode(content)
    elif modality == "audio":
        return await async_audio_encode(content)
    elif modality == "image":
        return await async_image_encode(content)
    # ...

# 2. 批量编码
def batch_encode_multimodal(contents, modality):
    if modality == "text":
        return text_encoder.encode_batch(contents, batch_size=2048)
    elif modality == "image":
        return clip.encode_batch(contents, batch_size=64)
    # ...

# 3. 缓存层
MULTIMODAL_CACHE = {
    "text": LRUCache(maxsize=10000),
    "audio": LRUCache(maxsize=1000),
    "image": LRUCache(maxsize=5000),
    "video": LRUCache(maxsize=100),
    "document": LRUCache(maxsize=500),
}

# 4. 渐进式加载
def progressive_load(memories, token_budget):
    loaded_tokens = 0
    for memory in memories:
        if loaded_tokens + memory["tokens"] <= token_budget:
            yield memory
            loaded_tokens += memory["tokens"]
        else:
            # 压缩后加载
            compressed = compress_memory(memory, target_ratio=0.5)
            yield compressed
            loaded_tokens += compressed["tokens"]
            break
```

### 6.9 多模态测试策略

#### 6.9.1 单元测试

```python
# 文本编码测试
def test_text_encode():
    text = "Alice works at Google"
    embedding = text_encoder.encode(text)
    assert len(embedding) == 3072
    assert cosine_similarity(embedding, expected_embedding) > 0.95

# 语音情感识别测试 ⭐
def test_audio_emotion_recognition():
    audio_path = "test_stressed.wav"
    emotion = emotion2vec.recognize(audio_path)
    assert emotion["type"] == "stressed"
    assert emotion["intensity"] > 0.7
    assert emotion["confidence"] > 0.85

# 图像描述生成测试
def test_image_description():
    image_path = "test_office.jpg"
    description = blip2.generate_caption(image_path)
    assert "Alice" in description
    assert "office" in description.lower()

# 跨模态检索测试
def test_cross_modal_retrieve():
    query = "Alice working in office"
    results = cross_modal_retrieve(query, target_modality="image")
    assert len(results) > 0
    assert results[0]["modality"] == "image"
```

#### 6.9.2 集成测试

```python
# 多模态记忆存入测试
def test_multimodal_retain():
    # 文本记忆
    text_memory = hindsight.retain(
        bank_id="test-bank",
        content="Alice works at Google",
        modality="text"
    )
    assert text_memory["memory_id"].startswith("text-")
    
    # 语音记忆 ⭐
    audio_memory = hindsight.retain(
        bank_id="test-bank",
        content="test_stressed.wav",
        modality="audio",
        transcription="我最近工作压力很大",
        emotion={"type": "stressed", "intensity": 0.75}
    )
    assert audio_memory["memory_id"].startswith("audio-")
    assert audio_memory["emotion"]["type"] == "stressed"
    
    # 图像记忆
    image_memory = hindsight.retain(
        bank_id="test-bank",
        content="test_office.jpg",
        modality="image",
        description="Alice in office"
    )
    assert image_memory["memory_id"].startswith("image-")

# 多模态检索测试
def test_multimodal_recall():
    # 文本查询
    text_results = hindsight.recall(
        bank_id="test-bank",
        query="Alice 工作压力",
        modality="text"
    )
    assert len(text_results) > 0
    
    # 图像查询
    image_results = hindsight.recall(
        bank_id="test-bank",
        query="test_office.jpg",
        modality="image"
    )
    assert len(image_results) > 0
    
    # 跨模态查询
    cross_results = cross_modal_retrieve(
        query="Alice in office",
        target_modality="all"
    )
    assert len(cross_results) > 0
    modalities = {r["modality"] for r in cross_results}
    assert "text" in modalities or "image" in modalities
```

### 6.10 多模态部署建议

#### 6.10.1 硬件配置

| 组件 | 最低配置 | 推荐配置 | 高性能配置 |
|------|---------|---------|-----------|
| **CPU** | 4核 | 8核 | 16核 |
| **内存** | 16GB | 32GB | 64GB |
| **存储** | 256GB SSD | 512GB SSD | 1TB NVMe SSD |
| **GPU** | 无 | NVIDIA T4 | NVIDIA A100 |
| **网络** | 100Mbps | 1Gbps | 10Gbps |

#### 6.10.2 软件依赖

```bash
# 核心依赖
pip install chromadb
pip install openai-whisper
pip install funasr  # Emotion2Vec
pip install git+https://github.com/openai/CLIP.git
pip install torch torchvision
pip install pymupdf python-docx openpyxl python-pptx
pip install opencv-python  # 视频处理
pip install moviepy  # 视频编辑

# 可选依赖
pip install faiss-cpu  # 或 faiss-gpu
pip install elasticsearch  # 大规模 BM25
pip install neo4j  # 知识图谱
```

#### 6.10.3 Docker 部署

```dockerfile
# Dockerfile
FROM python:3.9-slim

# 安装系统依赖
RUN apt-get update && apt-get install -y \
    ffmpeg \
    tesseract-ocr \
    tesseract-ocr-chi-sim \
    && rm -rf /var/lib/apt/lists/*

# 安装 Python 依赖
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# 复制代码
COPY . /app
WORKDIR /app

# 启动服务
CMD ["python", "main.py"]
```

---

**多模态设计补充完成时间**：2026-04-06 15:20  
**核心特性**：
- ✅ 五种模态支持（文本/语音/图像/视频/文件）
- ✅ 情感增强（Emotion2Vec 语音情感标注）⭐
- ✅ 跨模态检索（CLIP 对齐 + Whisper 转录）
- ✅ Token 预算策略（60% 文本 + 30% 图像 + 10% 其他）
- ✅ 性能优化（异步编码 + 批量处理 + 缓存层）
- ✅ 完整测试策略（单元测试 + 集成测试）
