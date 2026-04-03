#!/bin/bash
# 微信公众号文章抓取工具 - 快速安装脚本

set -e

echo "🚀 微信公众号文章抓取工具安装脚本"
echo "================================"

# 检查 Python 3
if ! command -v python3 &> /dev/null; then
    echo "❌ 错误: 未找到 Python 3"
    exit 1
fi

echo "✅ Python 3 已安装: $(python3 --version)"

# 创建虚拟环境
echo ""
echo "📦 创建虚拟环境..."
python3 -m venv venv

# 激活虚拟环境
echo "🔧 激活虚拟环境..."
source venv/bin/activate

# 安装依赖
echo ""
echo "📥 安装依赖包..."
pip install --upgrade pip
pip install requests beautifulsoup4 lxml html2text

# 验证安装
echo ""
echo "✅ 验证安装..."
python3 -c "import requests, bs4, lxml, html2text; print('所有依赖安装成功！')"

# 创建输出目录
mkdir -p output

# 设置权限
chmod +x wechat_crawler.py

echo ""
echo "🎉 安装完成！"
echo ""
echo "使用方法："
echo "  1. 激活虚拟环境: source venv/bin/activate"
echo "  2. 抓取文章: python3 wechat_crawler.py --url \"https://mp.weixin.qq.com/s/xxxxx\""
echo "  3. 退出虚拟环境: deactivate"
echo ""
