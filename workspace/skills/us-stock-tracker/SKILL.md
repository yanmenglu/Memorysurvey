---
name: us-stock-tracker
description: "实时抓取美股数据和行情。支持查询三大指数（道指、标普500、纳指）、个股实时价格、盘前盘后行情、热门股票动态。触发词：美股、美股行情、股价、stock、道指、纳指、标普、盘前、盘后、实时行情"
---

# 美股实时数据追踪

## 功能说明

通过 `miaoda-studio-cli search-summary` 搜索美股实时数据，包括：
- 三大指数（道指、标普500、纳指）实时行情
- 个股实时价格和涨跌幅
- 盘前/盘后交易情况
- 热门股票动态和板块表现

## 使用场景

| 场景 | 命令示例 |
|------|---------|
| 查询三大指数 | `miaoda-studio-cli search-summary --query "美股三大指数实时行情"` |
| 查询个股 | `miaoda-studio-cli search-summary --query "苹果AAPL股价实时"` |
| 盘前行情 | `miaoda-studio-cli search-summary --query "美股盘前行情"` |
| 盘后行情 | `miaoda-studio-cli search-summary --query "美股盘后行情"` |
| 热门板块 | `miaoda-studio-cli search-summary --query "美股热门板块 科技股"` |

## 快速查询脚本

### 查询三大指数
```bash
miaoda-studio-cli search-summary --query "道琼斯指数 标普500 纳斯达克 实时行情 $(date +%Y年%m月%d日)"
```

### 查询特定股票
```bash
# 替换 STOCK_NAME 为股票名称或代码
miaoda-studio-cli search-summary --query "STOCK_NAME 股价 实时行情"
```

### 查询盘前动态
```bash
miaoda-studio-cli search-summary --query "美股盘前 期指 $(date +%Y年%m月%d日)"
```

## 专业实时数据（Alpha Vantage API）

**已配置**：Alpha Vantage 提供专业级实时数据

### 使用方式

```bash
# 查询默认股票池（三大指数+热门科技股）
cd ~/workspace/agent/workspace/skills/us-stock-tracker
python3 alpha_vantage.py

# 查询指定股票
python3 alpha_vantage.py AAPL TSLA NVDA MSFT

# 查询三大指数
python3 alpha_vantage.py DJI SPY QQQ
```

### API 限制

- 免费层：5次/分钟，500次/天
- 延迟：1-5分钟
- 已配置 API Key（存储在 config.json）

### 优势

✅ 实时价格（非新闻摘要）
✅ 准确的涨跌幅和成交量
✅ 支持任意股票代码查询
✅ 批量查询支持

## 注意事项

- 盘前/盘后交易时间（北京时间）：
  - 盘前：16:00-21:30
  - 常规交易：21:30-04:00
  - 盘后：04:00-08:00
- API有频率限制，避免频繁调用
