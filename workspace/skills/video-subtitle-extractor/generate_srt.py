#!/usr/bin/env python3
"""
从转录文本生成 SRT 字幕文件

用法:
    python3 generate_srt.py <transcript_file> <output_srt_file> [words_per_segment]

参数:
    transcript_file: 转录文本文件路径
    output_srt_file: 输出 SRT 文件路径
    words_per_segment: 每段字幕的字数（可选，默认10）
"""

import sys
from datetime import timedelta


def format_time(td):
    """
    将 timedelta 格式化为 SRT 时间格式 (HH:MM:SS,mmm)
    """
    total_seconds = int(td.total_seconds())
    hours = total_seconds // 3600
    minutes = (total_seconds % 3600) // 60
    seconds = total_seconds % 60
    milliseconds = int(td.microseconds / 1000)
    
    return f"{hours:02d}:{minutes:02d}:{seconds:02d},{milliseconds:03d}"


def generate_srt(transcript_file, output_file, words_per_segment=10, words_per_second=2.0):
    """
    从转录文本生成 SRT 字幕文件
    
    Args:
        transcript_file: 转录文本文件
        output_file: 输出 SRT 文件
        words_per_segment: 每段字幕的字数（默认10）
        words_per_second: 平均每秒字数（用于估算时间，默认2.0）
    """
    try:
        with open(transcript_file, 'r', encoding='utf-8') as f:
            text = f.read().strip()
    except FileNotFoundError:
        print(f"错误: 找不到文件 {transcript_file}")
        return False
    except Exception as e:
        print(f"错误: 读取文件失败 - {e}")
        return False
    
    if not text:
        print("错误: 转录文件为空")
        return False
    
    # 分词（按空格分割，支持中英文）
    words = text.split()
    
    if not words:
        print("错误: 无法提取有效文本")
        return False
    
    # 分段
    segments = []
    for i in range(0, len(words), words_per_segment):
        segment_words = words[i:i+words_per_segment]
        segments.append(' '.join(segment_words))
    
    # 生成 SRT 文件
    try:
        with open(output_file, 'w', encoding='utf-8') as f:
            for idx, segment in enumerate(segments, 1):
                # 估算时间
                start_time = timedelta(seconds=(idx-1) * words_per_segment / words_per_second)
                end_time = timedelta(seconds=idx * words_per_segment / words_per_second)
                
                f.write(f"{idx}\n")
                f.write(f"{format_time(start_time)} --> {format_time(end_time)}\n")
                f.write(f"{segment}\n\n")
        
        print(f"✓ 成功生成字幕文件: {output_file}")
        print(f"  - 总段数: {len(segments)}")
        print(f"  - 每段字数: {words_per_segment}")
        print(f"  - 总时长: {format_time(end_time)}")
        return True
        
    except Exception as e:
        print(f"错误: 写入文件失败 - {e}")
        return False


def main():
    if len(sys.argv) < 3:
        print(__doc__)
        print("\n示例:")
        print("  python3 generate_srt.py transcript.txt output.srt")
        print("  python3 generate_srt.py transcript.txt output.srt 15  # 每段15个字")
        sys.exit(1)
    
    transcript_file = sys.argv[1]
    output_file = sys.argv[2]
    words_per_segment = int(sys.argv[3]) if len(sys.argv) > 3 else 10
    
    success = generate_srt(transcript_file, output_file, words_per_segment)
    sys.exit(0 if success else 1)


if __name__ == '__main__':
    main()
