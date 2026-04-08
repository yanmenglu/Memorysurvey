# Video Subtitle Extractor

从视频中提取字幕和转录文本的工具集

## 快速开始

### 1. 提取单个视频的音频

```bash
cd ~/workspace/agent/workspace/skills/video-subtitle-extractor
chmod +x extract_audio.sh
./extract_audio.sh /path/to/video.mp4
```

### 2. 批量提取音频

```bash
chmod +x batch_extract_audio.sh
./batch_extract_audio.sh /path/to/videos/
```

### 3. 语音转文字

在 OpenClaw 中调用 `miaoda_speech_to_text` 工具：

```
file: /path/to/audio.wav
language: zh  # 或 en, ja, ko, fr, es, pt, id, ru, ms
```

### 4. 生成字幕文件（可选）

```bash
python3 generate_srt.py transcript.txt output.srt
```

## 文件说明

| 文件 | 说明 |
|------|------|
| `SKILL.md` | Skill 说明文档 |
| `extract_audio.sh` | 单个视频音频提取脚本 |
| `batch_extract_audio.sh` | 批量音频提取脚本 |
| `generate_srt.py` | 从转录文本生成 SRT 字幕文件 |

## 依赖

- ffmpeg
  ```bash
  sudo apt-get install ffmpeg  # Ubuntu/Debian
  brew install ffmpeg          # macOS
  ```

- Python 3.x（用于 generate_srt.py）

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

## 工作流程

```
视频文件 (mp4/avi/mkv/etc.)
    ↓
ffmpeg 提取音频
    ↓
音频文件 (wav)
    ↓
miaoda_speech_to_text 转录
    ↓
转录文本 (txt)
    ↓
[可选] generate_srt.py
    ↓
字幕文件 (srt)
```

## 使用示例

### 示例 1: 提取会议录像字幕

```bash
# 1. 提取音频
./extract_audio.sh meeting_2026.mp4

# 2. 转录（在 OpenClaw 中）
# file: meeting_2026.wav
# language: zh

# 3. 生成字幕
python3 generate_srt.py meeting_2026_transcript.txt meeting_2026.srt
```

### 示例 2: 批量处理教学视频

```bash
# 1. 批量提取音频
./batch_extract_audio.sh ./course_videos/

# 2. 批量转录（需要逐个在 OpenClaw 中处理）
# 对每个 audio/*.wav 文件调用 miaoda_speech_to_text

# 3. 批量生成字幕
for txt in transcripts/*.txt; do
    python3 generate_srt.py "$txt" "subtitles/$(basename ${txt} .txt).srt"
done
```

## 高级用法

### 自定义每段字幕字数

```bash
python3 generate_srt.py transcript.txt output.srt 15  # 每段15个字
```

### 调整语速（修改脚本）

编辑 `generate_srt.py`，调整 `words_per_second` 参数：
默认值为 2.0（每秒2个字），可根据实际情况调整。

## 注意事项

1. **音频质量**: 背景噪音会影响识别准确率
2. **语言选择**: 选择正确的语言代码很重要
3. **人工校对**: 生成的字幕建议人工校对
4. **长视频**: 建议分段处理（每段 < 10分钟）

## 故障排查

### 问题: ffmpeg 未找到

```bash
# 检查 ffmpeg 是否安装
which ffmpeg

# 如果未安装
sudo apt-get install ffmpeg  # Ubuntu/Debian
brew install ffmpeg          # macOS
```

### 问题: 音频提取失败

```bash
# 检查视频文件
ffmpeg -i video.mp4

# 尝试指定音频流
ffmpeg -i video.mp4 -map 0:a:0 -vn -acodec pcm_s16le -ar 16000 -ac 1 audio.wav
```

### 问题: 字幕时间轴不准确

```bash
# 调整每段字数或语速
python3 generate_srt.py transcript.txt output.srt 8  # 减少每段字数
```

## 参考资料

- [ffmpeg 官方文档](https://ffmpeg.org/documentation.html)
- [SRT 字幕格式说明](https://en.wikipedia.org/wiki/SubRip)

## 许可证

MIT

## 贡献

欢迎提交 Issue 和 Pull Request！
