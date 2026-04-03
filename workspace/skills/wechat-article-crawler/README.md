# 微信公众号文章抓取工具

快速开始指南

## 安装依赖

```bash
cd ~/workspace/agent/workspace/skills/wechat-article-crawler
pip3 install -r requirements.txt
```

## 基本使用

### 1. 抓取单篇文章

```bash
# 抓取并保存为 Markdown（默认）
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx"

# 保存为 JSON 格式
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --format json

# 保存为 HTML 格式
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --format html

# 指定输出目录
python3 wechat_crawler.py --url "https://mp.weixin.qq.com/s/xxxxx" --output ./my_articles/
```

### 2. 批量抓取

创建 URL 列表文件 `urls.txt`：

```
https://mp.weixin.qq.com/s/xxxxx1
https://mp.weixin.qq.com/s/xxxxx2
https://mp.weixin.qq.com/s/xxxxx3
```

执行批量抓取：

```bash
python3 wechat_crawler.py --file urls.txt --format markdown
```

## 使用示例

### 示例 1：保存为 Markdown

```bash
python3 wechat_crawler.py \
  --url "https://mp.weixin.qq.com/s/abc123" \
  --format markdown \
  --output ./articles/
```

输出文件：`./articles/文章标题.md`

### 示例 2：批量抓取并保存为 JSON

```bash
python3 wechat_crawler.py \
  --file urls.txt \
  --format json \
  --output ./data/
```

## 注意事项

⚠️ **重要提示**：

1. **合规使用**：请遵守微信平台规则和相关法律法规
2. **频率控制**：默认延迟 3-5 秒，避免频繁请求
3. **仅供学习**：仅用于个人学习研究，不得用于商业用途
4. **版权尊重**：转载文章请注明出处

## 故障排查

### 问题 1：提示缺少模块

```bash
# 安装依赖
pip3 install requests beautifulsoup4 lxml html2text
```

### 问题 2：抓取失败

可能原因：
- URL 格式错误
- 网络连接问题
- 反爬机制触发

解决方案：
- 检查 URL 是否正确
- 检查网络连接
- 等待一段时间后重试

### 问题 3：IP 被封

解决方案：
- 使用代理（在 config.py 中配置）
- 降低抓取频率
- 等待一段时间后重试

## 高级配置

编辑 `config.py` 文件进行高级配置：

- 自定义请求头
- 设置代理
- 调整延迟时间
- 修改超时设置

## 更多帮助

查看完整文档：`SKILL.md`

---

祝使用愉快！🎉
