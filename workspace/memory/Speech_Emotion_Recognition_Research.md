# 语音情感识别模块调研报告

> 调研时间：2026-04-02  
> 调研目的：为仿生人项目选择合适的语音情感识别技术方案

---

## 一、技术概述

### 什么是语音情感识别（SER）？

**Speech Emotion Recognition (SER)** 是通过分析语音信号中的声学特征，识别说话人情感状态的技术。

**核心价值**：
- 提升人机交互的自然度和亲和力
- 实时情感监测（客服、心理健康）
- 多模态情感分析（语音+文本+视觉）

---

## 二、核心开源项目与工具

### 1. **Emotion2Vec** ⭐ 推荐

**定位**：首个通用语音情感表征模型

**特点**：
- ✅ 自监督预训练，4万小时语音数据
- ✅ 跨任务、跨语言、跨场景
- ✅ 三个版本可选：
  - `emotion2vec_plus_large`（300M参数，高精度）
  - `emotion2vec_plus_base`（平衡性能）
  - `emotion2vec_plus_seed`（轻量级）

**支持情感**：
- 快乐、悲伤、愤怒、恐惧、惊讶、厌恶、中性、不确定

**资源**：
- [ModelScope](https://www.modelscope.cn/models/iic/emotion2vec_base/summary)
- [懂AI](https://www.dongaigc.com/p/ddlBoJack/emotion2vec)

**适用场景**：
- ✅ 本地化部署（无需云端API）
- ✅ 高精度要求
- ✅ 多语言支持

---

### 2. **Wav2Vec 2.0**

**定位**：基于自监督学习的语音模型

**特点**：
- ✅ HuggingFace `transformers` 库支持
- ✅ 预训练模型：`superb/wav2vec2-base-superb-er`
- ✅ 支持序列分类任务

**调用方式**：
```python
from transformers import Wav2Vec2ForSequenceClassification, Wav2Vec2FeatureExtractor

model = Wav2Vec2ForSequenceClassification.from_pretrained("superb/wav2vec2-base-superb-er")
feature_extractor = Wav2Vec2FeatureExtractor.from_pretrained("superb/wav2vec2-base-superb-er")
```

**适用场景**：
- ✅ 学术研究
- ✅ 定制化模型训练
- ✅ HuggingFace 生态集成

---

### 3. **mser（PyTorch工具包）**

**定位**：基于PyTorch的语音情感识别工具包

**安装**：
```bash
pip install mser
```

**特点**：
- ✅ 最新版本 0.0.11（2025年3月）
- ✅ 支持音频处理与情感分类
- ✅ PyTorch 生态友好

**维护者**：yeyupiaoling  
**资源**：[PyPI](https://pypi.org/project/mser/)

---

### 4. **EmotiVoice（网易有道）**

**定位**：预训练情感语音模型

**支持情感**：7种基本情绪
- 愉快、愤怒、恐惧、惊讶、悲伤、中性、不确定

**特点**：
- ✅ 提供数据集、深度学习模型
- ✅ 详尽文档，适合快速上手

**资源**：[CSDN博客](https://blog.csdn.net/gitblog_00060/article/details/138176845)

---

### 5. **Emoca**

**定位**：实时语音情感检测库

**支持情感**：7种情绪
- 愤怒、厌恶、恐惧、快乐、悲伤、惊讶、中立

**特点**：
- ✅ 基于深度学习
- ✅ 滑动窗口实现连续音频流分析
- ✅ 实时检测能力

**资源**：[CSDN博客](https://blog.csdn.net/gitblog_00002/article/details/137768226)

---

### 6. **其他项目**

| 项目名称 | 特点 | 链接 |
|---------|------|------|
| **Speech-Emotion-Recognition** | 高效准确，支持评估指标 | [GitHub](https://github.com/ai-28/Speech-Emotion-Recognition) |
| **Speech Emotion Analyzer** | Keras框架，8种情绪 | [CSDN](https://blog.csdn.net/gitblog_00407/article/details/142197920) |
| **Voice Emotion Detector** | 桌面应用，TTS播报 | [GitHub](https://github.com/imamdoula004/Voice-Emotion-Detector) |
| **DeEAR** | 基于wav2vec2，情感知识图谱 | [CSDN](https://blog.csdn.net/weixin_28721743/article/details/157305456) |

---

## 三、技术实现方案

### 方案一：Emotion2Vec（推荐）

**优势**：
- ✅ SOTA性能
- ✅ 本地化部署
- ✅ 简洁API

**实现步骤**：

1. **安装依赖**：
```bash
pip install funasr numpy
```

2. **离线文件识别**：
```python
from inference import recognize_utterance

audio_file = "happy_sample.wav"
result = recognize_utterance(audio_file, return_embedding=True)
# 返回情感标签 + 特征向量
```

3. **实时情感分析**：
```python
import pyaudio
import numpy as np
from inference import recognize_utterance

# 配置音频流
FORMAT = pyaudio.paFloat32
CHANNELS = 1
RATE = 16000
CHUNK = 1024

p = pyaudio.PyAudio()
stream = p.open(format=FORMAT, channels=CHANNELS, rate=RATE, 
                input=True, frames_per_buffer=CHUNK)

# 实时处理
while True:
    data = stream.read(CHUNK)
    audio_array = np.frombuffer(data, dtype=np.float32)
    # 归一化到 [-1, 1]
    audio_array = audio_array / np.max(np.abs(audio_array))
    
    # 调用模型预测
    result = recognize_utterance(audio_array)
    print(f"情感: {result['emotion']}, 置信度: {result['confidence']}")
```

---

### 方案二：Wav2Vec 2.0 + HuggingFace

**优势**：
- ✅ 社区支持丰富
- ✅ 可定制化训练

**实现步骤**：

1. **安装依赖**：
```bash
pip install transformers librosa torch
```

2. **模型调用**：
```python
from transformers import pipeline

# 加载预训练模型
classifier = pipeline("audio-classification", 
                      model="superb/wav2vec2-base-superb-er")

# 预测
result = classifier("audio_file.wav")
print(result)
# 输出：[{'label': 'hap', 'score': 0.92}, ...]
```

---

### 方案三：mser工具包

**优势**：
- ✅ PyTorch生态
- ✅ 易于集成

**实现步骤**：

```bash
pip install mser
```

```python
import mser

# 使用示例（具体API见官方文档）
model = mser.load_model("emotion2vec_base")
result = model.predict("audio.wav")
```

---

## 四、数据集与评估

### 主流数据集

#### 1. **IEMOCAP**

**类型**：多模态情感数据库  
**规模**：约12小时视听数据  
**情感类别**：9种（中立、生气、伤心、高兴等）

**特点**：
- ✅ 受控 studio 环境录制
- ✅ 多说话者
- ✅ 适合基础情感分类研究

**类别分布**：
- 中立：1708条
- 生气：1103条
- 伤心：1084条
- 高兴：595条

---

#### 2. **RAVDESS**

**类型**：语音与歌曲情感数据集  
**规模**：1440条语音录音，24名演员  
**情感类别**：8种

**特点**：
- ✅ 专业演员表演
- ✅ 存在中文适配版（9种情感）
- ✅ 性别平衡（男2人+女1人）

**性能指标**：
- 某模型在 RAVDESS 上达到 **92% 准确率**
- "快乐"情感识别准确率 **100%**

---

#### 3. **MELD**

**类型**：英文真实电影对话片段  
**情感类别**：7类

**特点**：
- ✅ 真实场景（上下文、多人交互、背景音）
- ✅ 高挑战性（自然语速、重叠语音、环境干扰）

---

### 评估指标

#### 1. **宏观指标**

| 指标 | 说明 | 应用场景 |
|------|------|---------|
| **准确率（Accuracy）** | 整体分类正确率 | 平衡数据集 |
| **F1-score** | 精确率+召回率 | 不平衡数据集 |
| **ROC-AUC** | 区分不同情感类别能力 | 多分类任务 |

#### 2. **微观指标**

- **情感强度**：评估模型对情感强度的识别能力
  - 如："轻微愤怒" vs "极度愤怒"
  
- **泛化能力**：
  - 跨数据集交叉验证
  - 人工对抗样本（背景噪音干扰）

#### 3. **其他评估**

- **可解释性分析**：注意力可视化、特征重要性排序
- **MOS（平均意见得分）**：人类主观评分（1-5分）

---

## 五、技术挑战与趋势

### 挑战

1. **数据集局限性**：
   - ❌ 多基于"基本情感"（Ekman的6种）
   - ❌ 缺乏细粒度情感（"沮丧"、"焦虑"）
   - ❌ 英文为主，中文数据集稀缺

2. **真实场景复杂**：
   - ❌ 背景噪音干扰
   - ❌ 多人对话重叠
   - ❌ 情感混合（如"悲喜交加"）

3. **实时性要求**：
   - ❌ 低延迟处理
   - ❌ 连续音频流分析

---

### 趋势

1. **技术方向**：
   - ✅ 自监督表征学习（Emotion2Vec）
   - ✅ 时序卷积网络（TCN）
   - ✅ 多模态融合（语音+文本+视觉）

2. **应用方向**：
   - ✅ 实时情感监测
   - ✅ 心理健康辅助
   - ✅ 个性化人机交互

3. **部署方向**：
   - ✅ 本地化部署（隐私保护）
   - ✅ 轻量化模型（边缘设备）
   - ✅ 跨平台支持（Python/JavaScript）

---

## 六、技术选型建议

### 对于仿生人项目

#### 推荐方案：**Emotion2Vec + 实时流处理**

**理由**：
1. ✅ **SOTA性能**：在IEMOCAP等数据集上性能领先
2. ✅ **本地化部署**：无需云端API，保护隐私
3. ✅ **多语言支持**：适合中文场景
4. ✅ **简洁API**：快速集成到现有系统
5. ✅ **特征提取**：支持 return_embedding，可用于多模态融合

**技术栈**：
- **核心模型**：Emotion2Vec（FunASR）
- **音频处理**：PyAudio + Librosa
- **后端服务**：FastAPI（实时预测）
- **可视化**：Matplotlib/Plotly

---

### 实施路线图

#### 第一阶段：原型验证（1周）
- [ ] 安装 Emotion2Vec 环境
- [ ] 测试离线音频文件识别
- [ ] 评估准确率和性能

#### 第二阶段：实时集成（2周）
- [ ] 实现麦克风实时录音
- [ ] 集成流式情感分析
- [ ] 优化延迟（目标 <200ms）

#### 第三阶段：系统部署（1周）
- [ ] 构建 FastAPI 服务
- [ ] 添加可视化界面
- [ ] 与仿生人系统集成

---

## 七、代码示例

### 完整示例：实时语音情感识别

```python
import pyaudio
import numpy as np
from funasr import AutoModel

# 初始化模型
model = AutoModel(model="iic/emotion2vec_base")

# 配置音频流
FORMAT = pyaudio.paFloat32
CHANNELS = 1
RATE = 16000
CHUNK = 1024
RECORD_SECONDS = 3  # 每次分析3秒音频

p = pyaudio.PyAudio()
stream = p.open(format=FORMAT, channels=CHANNELS, rate=RATE, 
                input=True, frames_per_buffer=CHUNK)

print("开始实时语音情感识别...")

try:
    while True:
        frames = []
        
        # 录制音频
        for _ in range(0, int(RATE / CHUNK * RECORD_SECONDS)):
            data = stream.read(CHUNK)
            frames.append(data)
        
        # 合并音频数据
        audio_data = b''.join(frames)
        audio_array = np.frombuffer(audio_data, dtype=np.float32)
        
        # 归一化
        audio_array = audio_array / np.max(np.abs(audio_array))
        
        # 预测情感
        result = model.generate(audio_array)
        
        # 输出结果
        emotion = result[0]['emotion']
        confidence = result[0]['confidence']
        
        print(f"情感: {emotion} | 置信度: {confidence:.2%}")
        
        # 可根据情感触发不同行为
        if emotion == "angry":
            print("  -> 检测到愤怒情绪，触发安抚机制")
        elif emotion == "happy":
            print("  -> 检测到快乐情绪，增强互动积极性")

except KeyboardInterrupt:
    print("\n停止录音")

finally:
    stream.stop_stream()
    stream.close()
    p.terminate()
```

---

## 八、资源汇总

### GitHub 项目

1. [Speech-Emotion-Recognition](https://github.com/ai-28/Speech-Emotion-Recognition)
2. [Voice Emotion Detector](https://github.com/imamdoula004/Voice-Emotion-Detector)
3. [interspeech21_emotion](https://github.com/TideDancer/interspeech21_emotion)

### 模型资源

- [Emotion2Vec (ModelScope)](https://www.modelscope.cn/models/iic/emotion2vec_base/summary)
- [Wav2Vec 2.0 (HuggingFace)](https://huggingface.co/superb/wav2vec2-base-superb-er)
- [mser (PyPI)](https://pypi.org/project/mser/)

### 数据集

- [IEMOCAP](https://sail.usc.edu/iemocap/)
- [RAVDESS](https://www.kaggle.com/uwrfkaggle/ravdess-emotional-speech-audio)
- [MELD](https://affective-meld.github.io/)

### 文档与教程

- [FunASR Documentation](https://github.com/alibaba-damo-academy/FunASR)
- [HuggingFace Audio Classification](https://huggingface.co/docs/transformers/tasks/audio_classification)

---

## 九、下一步行动

### 立即可做

1. **环境搭建**：
   ```bash
   pip install funasr pyaudio numpy librosa
   ```

2. **测试示例**：
   - 下载一段测试音频
   - 运行离线识别示例
   - 评估准确率

3. **原型开发**：
   - 实现实时录音
   - 集成 Emotion2Vec
   - 添加可视化输出

### 中期规划

1. **性能优化**：
   - 调整音频采样参数
   - 优化推理速度
   - 减少延迟

2. **模型微调**：
   - 收集中文情感语音数据
   - 在特定场景微调模型
   - 提升识别准确率

3. **系统集成**：
   - 与仿生人语音合成模块对接
   - 实现情感驱动的对话策略
   - 构建多模态情感交互系统

---

## 十、总结

### 核心推荐

对于仿生人项目的语音情感识别需求，**强烈推荐使用 Emotion2Vec**：

1. ✅ **技术领先**：SOTA性能，4万小时训练数据
2. ✅ **本地部署**：保护隐私，无云端依赖
3. ✅ **多语言支持**：适合中文场景
4. ✅ **简洁易用**：FunASR 提供清晰API
5. ✅ **社区活跃**：持续更新维护

### 预期效果

- **准确率**：85-92%（视数据集而定）
- **延迟**：<200ms（实时场景）
- **支持情感**：7-9种基本情绪
- **部署难度**：中等（需要音频处理基础）

---

**调研完成时间**：2026-04-02 10:35  
**调研人**：许林夕的 OpenClaw  
**文件位置**：`memory/Speech_Emotion_Recognition_Research.md`
