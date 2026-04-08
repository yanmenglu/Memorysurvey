---
name: video-subtitle-extractor
description: "从视频中提取字幕和转录文本。支持从视频文件中提取音频、语音识别转文字、生成字幕文件。触发词：视频字幕、提取字幕、视频转文字、字幕提取、video subtitle、transcribe video、extract subtitles"
---

# 视频字幕提取工具

## 功能说明

从视频文件中提取字幕和转录文本，支持：
- 从视频中提取音频轨道
- 语音识别转文字（支持中英文等多语言）
- 生成 SRT/VTT 字幕文件
- 批量处理多个视频文件

## 核心技术栈

- **ffmpeg**: 音频提取
- **miaoda_speech_to_text**: 语音转文字（支持 zh, en, ja, ko, fr, es, pt, id, ru, ms）

## 使用场景

| 场景 | 命令示例 |
|------|---------|
| 提取视频字幕 | `@机器人 从视频中提取字幕 /path/to/video.mp4` |
| 指定语言 | `@机器人 提取视频字幕 /path/to/video.mp4 语言:中文` |
| 批量处理 | `@机器人 批量提取字幕 /path/to/videos/` |

## 实现流程

### 方法一：使用现有工具（推荐）

1. **提取音频**（使用 ffmpeg）
```bash
ffmpeg -i video.mp4 -vn -acodec pcm_s16le -ar 16000 -ac 1 audio.wav
```

2. **语音转文字**（使用 miaoda_speech_to_text）
```
直接调用 miaoda_speech_to_text 工具
参数：
- file: 音频文件路径
- language: 语言代码 (zh, en, ja, ko, fr, es, pt, id, ru, ms)
```

3. **生成字幕文件**（可选）
```bash
# 生成 SRT 格式字幕
python3 generate_srt.py transcript.txt output.srt
```

### 方法二：完整脚本

创建 `extract_subtitle.sh`：
```bash
#!/bin/bash

VIDEO_FILE="$1"
OUTPUT_DIR="${2:-./subtitles}"
LANGUAGE="${3:-zh}"

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

# 提取音频
AUDIO_FILE="$OUTPUT_DIR/audio.wav"
ffmpeg -i "$VIDEO_FILE" -vn -acodec pcm_s16le -ar 16000 -ac 1 "$AUDIO_FILE"

# 使用 miaoda_speech_to_text 转录
# 注意：这里需要通过 OpenClaw 工具调用，不能直接命令行
echo "音频已提取到: $AUDIO_FILE"
echo "请使用 miaoda_speech_to_text 工具进行转录"
```

## 快速开始

### 单个视频提取

1. 提取音频：
```bash
ffmpeg -i input.mp4 -vn -acodec pcm_s16le -ar 16000 -ac 1 audio.wav
```

2. 使用 miaoda_speech_to_text 工具转录音频
   - file: audio.wav
   - language: zh (或 en, ja, ko 等)

### 批量处理

创建 `batch_extract.sh`：
```bash
#!/bin/bash

VIDEO_DIR="$1"
OUTPUT_DIR="./subtitles"

for video in "$VIDEO_DIR"/*.mp4; do
    filename=$(basename "$video" .mp4)
    
    # 提取音频
    ffmpeg -i "$video" -vn -acodec pcm_s16le -ar 16000 -ac 1 "$OUTPUT_DIR/${filename}.wav"
    
    echo "已提取: $filename"
done

echo "批量提取完成，请使用 miaoda_speech_to_text 工具批量转录"
```

## 支持的语言

| 语言 | 代码 |
|------|------|
| 中文 | zh |
| 英文 | en |
| 日语 | ja |
| 韩语 | ko |
| 法语 | fr |
| 西班牙语 | es |
| 葡萄牙语 | pt |
| 印尼语 | id |
| 俄语 | ru |
| 马来语 | ms |

## 音频提取参数说明

- `-vn`: 不处理视频流
- `-acodec pcm_s16le`: 16位 PCM 音频编码
- `-ar 16000`: 采样率 16kHz（语音识别标准）
- `-ac 1`: 单声道（减少文件大小）

## 生成字幕文件

### SRT 格式示例

```srt
1
00:00:00,000 --> 00:00:05,000
这是第一句字幕

2
00:00:05,000 --> 00:00:10,000
这是第二句字幕
```

### Python 脚本示例（generate_srt.py）

```python
#!/usr/bin/env python3
import sys
from datetime import timedelta

def generate_srt(transcript_file, output_file, words_per_segment=10):
    """
    从转录文本生成 SRT 字幕文件
    
    Args:
        transcript_file: 转录文本文件
        output_file: 输出 SRT 文件
        words_per_segment: 每段字幕的字数（默认10个字）
    """
    with open(transcript_file, 'r', encoding='utf-8') as f:
        text = f.read()
    
    words = text.split()
    segments = []
    
    for i in range(0, len(words), words_per_segment):
        segment_words = words[i:i+words_per_segment]
        segments.append(' '.join(segment_words))
    
    with open(output_file, 'w', encoding='utf-8') as f:
        for idx, segment in enumerate(segments, 1):
            # 估算时间（假设平均语速：每字0.5秒）
            start_time = timedelta(seconds=(idx-1) * words_per_segment * 0.5)
            end_time = timedelta(seconds=idx * words_per_segment * 0.5)
            
            f.write(f"{idx}\n")
            f.write(f"{format_time(start_time)} --> {format_time(end_time)}\n")
            f.write(f"{segment}\n\n")

def format_time(td):
    """格式化时间为 SRT 格式: HH:MM:SS,mmm"""
    total_seconds = int(td.total_seconds())
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    milliseconds = int((td.total_seconds() % 1) * 1000)
    
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{milliseconds:03d}"

if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("Usage: python3 generate_srt.py <transcript.txt> <output.srt>")
        sys.exit(1)
    
    generate_srt(sys.argv[1], sys.argv[2])
    print(f"SRT 字幕文件已生成: {sys.argv[2]}")
```

## 常见问题

### Q: 如何处理长视频？

A: 建议分段处理：
```bash
# 提取前10分钟
ffmpeg -i video.mp4 -t 600 -vn -acodec pcm_s16le -ar 16000 -ac 1 audio_part1.wav

# 提取10-20分钟
ffmpeg -i video.mp4 -ss 600 -t 600 -vn -acodec pcm_s16le -ar 16000 -ac 1 audio_part2.wav
```

### Q: 支持哪些视频格式？

A: ffmpeg 支持的所有格式，包括：
- MP4
- AVI
- MKV
- MOV
- FLV
- WebM

### Q: 如何提高识别准确率？

A: 建议：
1. 使用高质量音频（采样率 16kHz 以上）
2. 确保音频清晰，背景噪音少
3. 选择正确的语言代码
4. 对于专业术语，可能需要人工校对

## 注意事项

- 长视频需要较长时间处理
- 语音识别准确率受音频质量影响
- 建议分段处理长视频（每段 < 10分钟）
- 生成的字幕可能需要人工校对

## 示例工作流程

### 完整示例

```bash
# 1. 提取音频
ffmpeg -i presentation.mp4 -vn -acodec pcm_s16le -ar 16000 -ac 1 audio.wav

# 2. 在 OpenClaw 中调用 miaoda_speech_to_text 工具
# file: /path/to/audio.wav
# language: zh

# 3. 生成 SRT 字幕（可选）
python3 generate_srt.py transcript.txt presentation.srt

# 4. 将字幕嵌入视频（可选）
ffmpeg -i presentation.mp4 -vf subtitles=presentation.srt output_with_subtitles.mp4
```

## 依赖安装

```bash
# ffmpeg
sudo apt-get install ffmpeg  # Ubuntu/Debian
brew install ffmpeg          # macOS

# Python (如果使用 generate_srt.py)
# 无需额外依赖，使用 Python 标准库
```

## 进阶功能

### 1. 多语言视频

对于包含多种语言的视频，可以：
1. 先完整转录
2. 人工标注语言切换点
3. 分段重新转录

### 2. 字幕翻译

转录后可以使用翻译工具：
```bash
# 使用 OpenClaw 的翻译功能
# 将中文字幕翻译为英文
```

### 3. 时间轴精确对齐

如果需要精确的时间轴，可以：
1. 使用更高级的语音识别服务（如 Google Cloud Speech-to-Text）
2. 使用强制对齐工具（如 Montreal Forced Aligner）

## 总结

本 skill 通过结合 ffmpeg 和 miaoda_speech_to_text 工具，提供了完整的视频字幕提取解决方案。支持多种语言，适合各种视频处理场景。
