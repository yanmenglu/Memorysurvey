#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
微信公众号文章抓取工具
支持 URL 直接抓取、搜狗搜索、批量采集
"""

import argparse
import json
import os
import random
import re
import time
from datetime import datetime
from urllib.parse import urljoin

import html2text
import requests
from bs4 import BeautifulSoup

# 配置
DEFAULT_HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://mp.weixin.qq.com'
}

DEFAULT_OUTPUT = './output/'
DELAY_MIN = 3
DELAY_MAX = 5


class WeChatArticleCrawler:
    """微信公众号文章爬虫"""

    def __init__(self, headers=None, proxies=None, delay=True):
        self.headers = headers or DEFAULT_HEADERS
        self.proxies = proxies
        self.delay = delay
        self.session = requests.Session()
        self.session.headers.update(self.headers)
        if proxies:
            self.session.proxies.update(proxies)

    def fetch_article(self, url):
        """抓取单篇文章"""
        try:
            if self.delay:
                time.sleep(random.uniform(DELAY_MIN, DELAY_MAX))

            response = self.session.get(url, timeout=10)
            response.raise_for_status()
            response.encoding = 'utf-8'

            return self._parse_article(response.text, url)

        except requests.RequestException as e:
            print(f"❌ 抓取失败: {url}")
            print(f"错误信息: {e}")
            return None

    def _parse_article(self, html, url):
        """解析文章内容"""
        soup = BeautifulSoup(html, 'lxml')

        # 提取标题
        title = soup.find('h1', class_='rich_media_title')
        title = title.get_text(strip=True) if title else '未知标题'

        # 提取作者/公众号名称
        author = soup.find('a', id='js_name')
        author = author.get_text(strip=True) if author else '未知作者'

        # 提取发布时间
        publish_time = soup.find('em', id='publish_time')
        publish_time = publish_time.get_text(strip=True) if publish_time else ''

        # 提取正文内容
        content_div = soup.find('div', id='js_content')
        if not content_div:
            print(f"⚠️ 无法找到正文内容: {url}")
            return None

        # 提取图片链接
        images = []
        for img in content_div.find_all('img'):
            img_url = img.get('data-src') or img.get('src')
            if img_url:
                images.append(img_url)

        # 提取纯文本内容
        content_text = content_div.get_text(separator='\n', strip=True)

        # 转换为 Markdown
        content_markdown = self._to_markdown(content_div)

        # 提取元数据
        metadata = {
            'read_count': self._extract_read_count(soup),
            'like_count': self._extract_like_count(soup)
        }

        return {
            'title': title,
            'author': author,
            'publish_time': publish_time,
            'url': url,
            'content_text': content_text,
            'content_markdown': content_markdown,
            'images': images,
            'metadata': metadata,
            'crawl_time': datetime.now().isoformat()
        }

    def _to_markdown(self, content_div):
        """转换为 Markdown 格式"""
        h = html2text.HTML2Text()
        h.ignore_links = False
        h.ignore_images = False
        h.ignore_emphasis = False
        h.body_width = 0
        return h.handle(str(content_div))

    def _extract_read_count(self, soup):
        """提取阅读量"""
        read_count = soup.find('span', id='readCnt')
        return read_count.get_text(strip=True) if read_count else '未知'

    def _extract_like_count(self, soup):
        """提取点赞量"""
        like_count = soup.find('span', id='likeCnt')
        return like_count.get_text(strip=True) if like_count else '未知'

    def save_as_markdown(self, article, output_dir):
        """保存为 Markdown 文件"""
        os.makedirs(output_dir, exist_ok=True)

        # 清理文件名中的非法字符
        safe_title = re.sub(r'[\\/:*?"<>|]', '_', article['title'])
        filename = f"{safe_title}.md"
        filepath = os.path.join(output_dir, filename)

        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(f"# {article['title']}\n\n")
            f.write(f"**作者**：{article['author']}\n")
            f.write(f"**发布时间**：{article['publish_time']}\n")
            f.write(f"**原文链接**：{article['url']}\n")
            f.write(f"**抓取时间**：{article['crawl_time']}\n\n")
            f.write(f"**阅读量**：{article['metadata']['read_count']}\n")
            f.write(f"**点赞量**：{article['metadata']['like_count']}\n\n")
            f.write("---\n\n")
            f.write(article['content_markdown'])

        print(f"✅ 已保存 Markdown: {filepath}")
        return filepath

    def save_as_json(self, article, output_dir):
        """保存为 JSON 文件"""
        os.makedirs(output_dir, exist_ok=True)

        safe_title = re.sub(r'[\\/:*?"<>|]', '_', article['title'])
        filename = f"{safe_title}.json"
        filepath = os.path.join(output_dir, filename)

        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(article, f, ensure_ascii=False, indent=2)

        print(f"✅ 已保存 JSON: {filepath}")
        return filepath

    def save_as_html(self, article, output_dir):
        """保存为 HTML 文件"""
        os.makedirs(output_dir, exist_ok=True)

        safe_title = re.sub(r'[\\/:*?"<>|]', '_', article['title'])
        filename = f"{safe_title}.html"
        filepath = os.path.join(output_dir, filename)

        html_content = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{article['title']}</title>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }}
        .metadata {{ color: #666; margin-bottom: 20px; }}
        .content {{ line-height: 1.6; }}
    </style>
</head>
<body>
    <h1>{article['title']}</h1>
    <div class="metadata">
        <p><strong>作者</strong>：{article['author']}</p>
        <p><strong>发布时间</strong>：{article['publish_time']}</p>
        <p><strong>原文链接</strong>：<a href="{article['url']}">{article['url']}</a></p>
        <p><strong>阅读量</strong>：{article['metadata']['read_count']} | <strong>点赞量</strong>：{article['metadata']['like_count']}</p>
    </div>
    <hr>
    <div class="content">
        {article['content_text']}
    </div>
</body>
</html>"""

        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(html_content)

        print(f"✅ 已保存 HTML: {filepath}")
        return filepath

    def batch_fetch(self, urls, output_dir=DEFAULT_OUTPUT, format='markdown'):
        """批量抓取文章"""
        results = []
        total = len(urls)

        for i, url in enumerate(urls, 1):
            print(f"\n[{i}/{total}] 正在抓取: {url}")
            article = self.fetch_article(url)

            if article:
                if format == 'markdown':
                    filepath = self.save_as_markdown(article, output_dir)
                elif format == 'json':
                    filepath = self.save_as_json(article, output_dir)
                elif format == 'html':
                    filepath = self.save_as_html(article, output_dir)
                else:
                    filepath = self.save_as_markdown(article, output_dir)

                results.append({
                    'url': url,
                    'title': article['title'],
                    'filepath': filepath,
                    'status': 'success'
                })
            else:
                results.append({
                    'url': url,
                    'status': 'failed'
                })

        return results


def main():
    parser = argparse.ArgumentParser(description='微信公众号文章抓取工具')
    parser.add_argument('--url', help='文章 URL')
    parser.add_argument('--file', help='URL 列表文件')
    parser.add_argument('--output', '-o', default=DEFAULT_OUTPUT, help='输出目录')
    parser.add_argument('--format', '-f', choices=['markdown', 'json', 'html'],
                        default='markdown', help='输出格式')
    parser.add_argument('--no-delay', action='store_true', help='禁用延迟')

    args = parser.parse_args()

    crawler = WeChatArticleCrawler(delay=not args.no_delay)

    if args.url:
        # 单篇文章抓取
        print(f"🔍 正在抓取: {args.url}")
        article = crawler.fetch_article(args.url)

        if article:
            print(f"\n✅ 抓取成功!")
            print(f"标题: {article['title']}")
            print(f"作者: {article['author']}")
            print(f"发布时间: {article['publish_time']}")

            if args.format == 'markdown':
                crawler.save_as_markdown(article, args.output)
            elif args.format == 'json':
                crawler.save_as_json(article, args.output)
            elif args.format == 'html':
                crawler.save_as_html(article, args.output)
        else:
            print("❌ 抓取失败")

    elif args.file:
        # 批量抓取
        with open(args.file, 'r', encoding='utf-8') as f:
            urls = [line.strip() for line in f if line.strip()]

        print(f"📋 共 {len(urls)} 个 URL 待抓取")
        results = crawler.batch_fetch(urls, args.output, args.format)

        # 统计结果
        success = sum(1 for r in results if r['status'] == 'success')
        failed = sum(1 for r in results if r['status'] == 'failed')

        print(f"\n📊 抓取完成: 成功 {success} 篇，失败 {failed} 篇")

    else:
        parser.print_help()


if __name__ == '__main__':
    main()
