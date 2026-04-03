# 微信公众号文章抓取 Skill 安装完成报告

## 📦 安装概览

**Skill 名称**：wechat-article-crawler  
**安装位置**：`~/workspace/agent/workspace/skills/wechat-article-crawler/`  
**安装时间**：2026-04-02 09:30

---

## ✅ 已创建文件

| 文件名 | 大小 | 说明 |
|--------|------|------|
| `SKILL.md` | 5.9 KB | Skill 主文档，包含功能说明、使用方法、注意事项 |
| `wechat_crawler.py` | 9.9 KB | 主爬虫脚本，支持单篇/批量抓取、多格式输出 |
| `config.py` | 613 B | 配置文件（请求头、代理、延迟等） |
| `requirements.txt` | 73 B | Python 依赖列表 |
| `README.md` | 2.3 KB | 快速开始指南 |
| `install.sh` | 1.2 KB | 一键安装脚本 |
| `urls.txt.example` | 236 B | URL 列表示例文件 |

---

## 🎯 核心功能

### 1. 单篇文章抓取
```bash
# Markdown 格式（默认）
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx"

# JSON 格式
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --format json

# HTML 格式
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --format html
```

### 2. 批量抓取
```bash
# 从文件读取 URL 列表
python3 wechat_crawler.py --file urls.txt --format markdown
```

### 3. 提取的内容
- ✅ 文章标题
- ✅ 作者/公众号名称
- ✅ 发布时间
- ✅ 正文内容（Markdown/JSON/HTML）
- ✅ 图片链接列表
- ✅ 阅读量、点赞量（如可获取）

---

## 🚀 快速开始

### 方式 1：使用安装脚本（推荐）

```bash
cd ~/workspace/agent/workspace/skills/wechat-article-crawler
./install.sh
```

安装脚本会自动：
1. 创建 Python 虚拟环境
2. 安装所有依赖
3. 创建输出目录
4. 设置脚本权限

### 方式 2：手动安装

```bash
cd ~/workspace/agent/workspace/skills/wechat-article-crawler

# 1. 创建虚拟环境
python3 -m venv venv

# 2. 激活虚拟环境
source venv/bin/activate

# 3. 安装依赖
pip install -r requirements.txt

# 4. 开始使用
python3 wechat_crawler.py --url "你的微信文章URL"
```

---

## ⚠️ 重要提示

### 法律合规
1. 请遵守微信平台规则和相关法律法规
2. 仅用于个人学习研究，不得用于商业用途
3. 尊重原作者版权，转载请注明出处
4. 避免频繁请求，以免触发反爬机制

### 技术限制
1. **反爬机制**：微信公众号有严格的反爬措施
   - 频繁请求可能导致 IP 被封
   - 建议使用脚本默认的随机延迟（3-5秒）
   - 如需大量抓取，建议使用代理

2. **数据完整性**：
   - 部分文章可能无法获取阅读量、点赞量
   - 动态加载的内容可能无法抓取
   - 图片需要单独下载

3. **登录态问题**：
   - 部分私密文章需要微信登录态
   - 本脚本不支持登录态抓取

---

## 📊 技术架构

### 技术栈
- **语言**：Python 3
- **HTTP 请求**：requests
- **HTML 解析**：BeautifulSoup4 + lxml
- **格式转换**：html2text

### 设计特点
1. **模块化设计**：配置、爬虫、保存逻辑分离
2. **防封机制**：随机延迟、自定义 User-Agent
3. **多格式支持**：Markdown/JSON/HTML
4. **批量处理**：支持从文件读取 URL 列表
5. **错误处理**：完善的异常捕获和日志输出

---

## 🔧 高级配置

### 自定义请求头
编辑 `config.py`：
```python
HEADERS = {
    'User-Agent': '你的 User-Agent',
    'Referer': 'https://mp.weixin.qq.com'
}
```

### 配置代理
编辑 `config.py`：
```python
PROXIES = {
    'http': 'http://127.0.0.1:7890',
    'https': 'http://127.0.0.1:7890'
}
```

### 调整延迟
编辑 `config.py`：
```python
DELAY_MIN = 3  # 最小延迟（秒）
DELAY_MAX = 5  # 最大延迟（秒）
```

---

## 📚 参考资源

### 开源项目
1. **wechat_articles_spider** - 高度定制化的微信公众号爬虫
2. **wescraper** - 基于 Scrapy 的微信公众号爬虫
3. **weixin_crawler** - 支持全文检索的微信公众号爬虫
4. **wechat_spider**（Node.js）- 基于 AnyProxy 的微信爬虫

### 相关文档
- Skill 完整文档：`SKILL.md`
- 快速开始：`README.md`
- 配置说明：`config.py`

---

## 🎉 下一步

1. **安装依赖**：运行 `./install.sh`
2. **测试功能**：使用一个微信文章 URL 测试抓取
3. **查看输出**：检查 `output/` 目录中的结果文件
4. **定制配置**：根据需要修改 `config.py`
5. **批量使用**：创建 URL 列表文件进行批量抓取

---

## 💡 使用建议

### 最佳实践
1. **延迟设置**：保持默认的 3-5 秒延迟
2. **批量抓取**：每次不超过 10 篇文章
3. **错误重试**：失败后等待 10-15 分钟再试
4. **数据备份**：定期备份抓取的文章

### 故障排查
- **依赖问题**：确保在虚拟环境中安装依赖
- **网络问题**：检查网络连接和代理设置
- **反爬问题**：降低抓取频率或使用代理

---

## 📞 支持

如遇问题，请：
1. 查看 `SKILL.md` 中的故障排查章节
2. 检查 `README.md` 中的常见问题
3. 在 workspace memory 中记录问题和解决方案

---

**安装状态**：✅ 完成  
**可用性**：立即可用（需安装依赖）  
**维护者**：许林夕的 OpenClaw

_报告生成时间：2026-04-02 09:30_
