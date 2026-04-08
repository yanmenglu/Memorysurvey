#!/bin/bash
#
# 批量从视频中提取音频
#
# 用法:
#   ./batch_extract_audio.sh <video_directory> [output_directory]
#
# 参数:
#   video_directory: 视频文件目录
#   output_directory: 音频输出目录（可选，默认为 video_directory/audio）
#

set -e

# 检查参数
if [ $# -lt 1 ]; then
    echo "用法: $0 <video_directory> [output_directory]"
    echo ""
    echo "示例:"
    echo "  $0 ./videos"
    echo "  $0 ./videos ./audio_output"
    exit 1
fi

VIDEO_DIR="$1"
OUTPUT_DIR="${2:-$VIDEO_DIR/audio}"

# 检查目录是否存在
if [ ! -d "$VIDEO_DIR" ]; then
    echo "错误: 目录不存在: $VIDEO_DIR"
    exit 1
fi

# 创建输出目录
mkdir -p "$OUTPUT_DIR"

# 支持的视频格式
VIDEO_FORMATS="mp4|avi|mkv|mov|flv|webm|wmv|m4v"

# 查找所有视频文件
VIDEO_FILES=$(find "$VIDEO_DIR" -type f -iregex ".*\.($VIDEO_FORMATS)$" | sort)

if [ -z "$VIDEO_FILES" ]; then
    echo "警告: 未找到视频文件"
    echo "支持格式: $VIDEO_FORMATS"
    exit 0
fi

# 统计
TOTAL=$(echo "$VIDEO_FILES" | wc -l)
CURRENT=0

echo "找到 $TOTAL 个视频文件"
echo "开始批量提取音频..."
echo ""

# 提取每个视频的音频
for VIDEO_FILE in $VIDEO_FILES; do
    CURRENT=$((CURRENT + 1))
    
    # 生成输出文件名
    BASENAME=$(basename "$VIDEO_FILE" | sed 's/\.[^.]*$//')
    OUTPUT_AUDIO="$OUTPUT_DIR/${BASENAME}.wav"
    
    echo "[$CURRENT/$TOTAL] 处理: $(basename "$VIDEO_FILE")"
    
    # 提取音频
    ffmpeg -i "$VIDEO_FILE" \
           -vn \
           -acodec pcm_s16le \
           -ar 16000 \
           -ac 1 \
           -y \
           "$OUTPUT_AUDIO" \
           -loglevel error
    
    if [ $? -eq 0 ]; then
        FILESIZE=$(du -h "$OUTPUT_AUDIO" | cut -f1)
        echo "  ✓ 完成 (大小: $FILESIZE)"
    else
        echo "  ✗ 失败"
    fi
done

echo ""
echo "=================="
echo "批量提取完成!"
echo "  处理文件: $TOTAL"
echo "  输出目录: $OUTPUT_DIR"
echo ""
echo "下一步: 使用 miaoda_speech_to_text 工具批量转录"
