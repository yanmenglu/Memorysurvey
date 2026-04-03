---
name: wechat-article-crawler
description: "抓取微信公众号文章内容和元数据。支持通过URL直接抓取、搜狗微信搜索、批量采集等功能。可将文章保存为Markdown、JSON或HTML格式。触发词：微信公众号、微信文章、抓取微信、微信爬虫、wechat article、公众号文章"
---

# 微信公众号文章抓取工具

## 功能说明

提供多种方式抓取微信公众号文章：

1. **URL 直接抓取**：通过微信公众号文章链接直接抓取内容
2. **搜狗微信搜索**：通过搜狗搜索获取公众号历史文章
3. **批量采集**：支持批量抓取多篇文章
4. **格式转换**：支持 Markdown、JSON、HTML 多种输出格式

## 技术方案

### 方案 1：URL 直接抓取（推荐）

通过微信公众号文章 URL 直接解析页面内容。

**优势**：
- 实现简单，无需登录
- 获取完整文章内容和图片
- 支持文章元数据（作者、发布时间、阅读量等）

**限制**：
- 需要手动提供文章 URL
- 可能遇到反爬机制

### 方案 2：搜狗微信搜索

通过搜狗微信搜索（weixin.sogou.com）搜索公众号文章。

**优势**：
- 可按关键词搜索
- 获取历史文章列表
- 不需要微信登录态

**限制**：
- 只能获取最近 10 篇文章
- 搜索结果可能不完整

### 方案 3：中间人代理（高级）

通过代理工具（如 AnyProxy）捕获微信客户端请求。

**优势**：
- 获取完整的阅读量、点赞量、评论数据
- 可获取私密文章

**限制**：
- 需要配置代理和证书
- 技术门槛较高

## 使用方式

### 快速开始（URL 抓取）

```bash
# 进入 skill 目录
cd ~/workspace/agent/workspace/skills/wechat-article-crawler

# 抓取单篇文章
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx"

# 保存为 Markdown 格式
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --format markdown

# 保存为 JSON 格式
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --format json

# 指定输出目录
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --output ./articles/
```

### 批量抓取

```bash
# 从文件读取 URL 列表
python3 wechat_crawler.py --file urls.txt --format markdown

# urls.txt 格式（每行一个 URL）
# https://mp.weixin.qq.com/s/xxxxx1
# https://mp.weixin.qq.com/s/xxxxx2
# https://mp.weixin.qq.com/s/xxxxx3
```

### 搜狗搜索

```bash
# 搜索公众号文章
python3 wechat_crawler.py --search "公众号名称" --sogou

# 搜索关键词
python3 wechat_crawler.py --search "人工智能" --sogou --limit 20
```

## 输出格式

### Markdown 格式

```markdown
# 文章标题

**作者**：公众号名称  
**发布时间**：2026-04-02  
**原文链接**：https://mp.weixin.qq.com/s/xxxxx

---

文章正文内容...

![图片说明](图片URL)

更多内容...
```

### JSON 格式

```json
{
  "title": "文章标题",
  "author": "公众号名称",
  "publish_time": "2026-04-02",
  "url": "https://mp.weixin.qq.com/s/xxxxx",
  "content": "文章正文...",
  "images": ["图片URL1", "图片URL2"],
  "metadata": {
    "read_count": "10000+",
    "like_count": "500+"
  }
}
```

## 依赖安装

```bash
# 安装 Python 依赖
pip install requests beautifulsoup4 lxml html2text

# 可选：安装代理工具（方案 3）
npm install -g anyproxy
```

## 注意事项

### 法律合规

⚠️ **重要提示**：
1. 请遵守微信平台规则和相关法律法规
2. 仅用于个人学习研究，不得用于商业用途
3. 尊重原作者版权，转载请注明出处
4. 避免频繁请求，以免触发反爬机制

### 技术限制

1. **反爬机制**：微信公众号有严格的反爬措施
   - 频繁请求可能导致 IP 被封
   - 建议添加随机延迟（3-5秒）
   - 使用代理池降低风险

2. **数据完整性**：
   - 部分文章可能无法获取阅读量、点赞量
   - 动态加载的内容可能无法抓取
   - 图片需要单独下载

3. **登录态问题**：
   - 部分私密文章需要微信登录态
   - 登录态有效期有限，需要定期更新

## 高级功能

### 自定义请求头

```python
# 在 config.py 中配置
HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    'Referer': 'https://mp.weixin.qq.com'
}
```

### 代理设置

```python
# 在 config.py 中配置
PROXIES = {
    'http': 'http://127.0.0.1:7890',
    'https': 'http://127.0.0.1:7890'
}
```

### 延迟设置

```python
# 在 config.py 中配置
DELAY_MIN = 3  # 最小延迟（秒）
DELAY_MAX = 5  # 最大延迟（秒）
```

## 开源项目参考

本 skill 基于以下开源项目：

1. **wechat_articles_spider**：高度定制化的微信公众号爬虫
   - https://gitcode.com/gh_mirrors/we/wechat_articles_spider

2. **wescraper**：基于 Scrapy 的微信公众号爬虫
   - https://github.com/LKI/wescraper

3. **weixin_crawler**：支持全文检索的微信公众号爬虫
   - https://github.com/acherie/weixin_crawler

4. **wechat_spider**（Node.js）：基于 AnyProxy 的微信爬虫
   - https://gitee.com/mrH/wechat_spider

## 故障排查

### 问题 1：无法获取文章内容

**可能原因**：
- URL 格式错误
- 网络连接问题
- 反爬机制触发

**解决方案**：
1. 检查 URL 格式是否正确
2. 添加延迟和代理
3. 更换 User-Agent

### 问题 2：图片无法下载

**可能原因**：
- 图片链接过期
- 需要微信 Referer

**解决方案**：
1. 及时下载图片
2. 添加正确的 Referer 头

### 问题 3：IP 被封

**解决方案**：
1. 使用代理池
2. 降低抓取频率
3. 等待一段时间后重试

## 更新日志

- **2026-04-02**：初始版本，支持 URL 直接抓取
- 计划功能：
  - [ ] 搜狗搜索集成
  - [ ] 代理池管理
  - [ ] 数据库存储
  - [ ] Web 界面

## 贡献

欢迎提交 Issue 和 Pull Request！

---

**联系方式**：如遇问题，请在 workspace memory 中记录。
