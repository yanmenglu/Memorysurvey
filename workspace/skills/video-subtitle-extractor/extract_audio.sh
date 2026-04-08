#!/bin/bash
#
# 从视频中提取音频轨道
#
# 用法:
#   ./extract_audio.sh <video_file> [output_audio_file]
#
# 参数:
#   video_file: 视频文件路径
#   output_audio_file: 输出音频文件路径（可选，默认为 video_name.wav）
#

set -e

# 检查参数
if [ $# -lt 1 ]; then
    echo "用法: $0 <video_file> [output_audio_file]"
    echo ""
    echo "示例:"
    echo "  $0 video.mp4"
    echo "  $0 video.mp4 audio.wav"
    echo "  $0 video.mp4 /path/to/output.wav"
    exit 1
fi

VIDEO_FILE="$1"

# 检查视频文件是否存在
if [ ! -f "$VIDEO_FILE" ]; then
    echo "错误: 找不到视频文件 $VIDEO_FILE"
    exit 1
fi

# 设置输出文件
if [ $# -ge 2 ]; then
    OUTPUT_AUDIO="$2"
else
    # 默认输出到同名 wav 文件
    BASENAME=$(basename "$VIDEO_FILE" | sed 's/\.[^.]*$//')
    OUTPUT_AUDIO="${BASENAME}.wav"
fi

echo "正在从视频提取音频..."
echo "  输入: $VIDEO_FILE"
echo "  输出: $OUTPUT_AUDIO"

# 提取音频
# -vn: 不处理视频流
# -acodec pcm_s16le: 16位 PCM 音频编码
# -ar 16000: 采样率 16kHz（语音识别标准）
# -ac 1: 单声道
ffmpeg -i "$VIDEO_FILE" \
    -vn \
    -acodec pcm_s16le \
    -ar 16000 \
    -ac 1 \
    -y \
    "$OUTPUT_AUDIO"

# 检查输出文件
if [ -f "$OUTPUT_AUDIO" ]; then
    FILESIZE=$(du -h "$OUTPUT_AUDIO" | cut -f1)
    echo ""
    echo "✓ 音频提取成功!"
    echo "  文件: $OUTPUT_AUDIO"
    echo "  大小: $FILESIZE"
    echo ""
    echo "下一步: 使用 miaoda_speech_to_text 工具转录音频"
else
    echo "✗ 音频提取失败"
    exit 1
fi
