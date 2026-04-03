#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
微信公众号爬虫配置文件
"""

# 请求头配置
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://mp.weixin.qq.com'
}

# 代理配置（可选）
PROXIES = {
    # 'http': 'http://127.0.0.1:7890',
    # 'https': 'http://127.0.0.1:7890'
}

# 延迟设置（秒）
DELAY_MIN = 3  # 最小延迟
DELAY_MAX = 5  # 最大延迟

# 输出目录
OUTPUT_DIR = './output/'

# 超时设置（秒）
TIMEOUT = 10

# 重试次数
MAX_RETRIES = 3
