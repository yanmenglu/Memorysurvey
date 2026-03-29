#!/usr/bin/env python3
"""
Alpha Vantage API 实时美股数据获取脚本
"""
import requests
import json
import sys
from datetime import datetime
from pathlib import Path

# 读取配置
CONFIG_PATH = Path(__file__).parent / "config.json"
with open(CONFIG_PATH) as f:
    config = json.load(f)

API_KEY = config["alpha_vantage"]["api_key"]
BASE_URL = config["alpha_vantage"]["base_url"]


def get_quote(symbol):
    """获取个股实时报价"""
    params = {
        "function": "GLOBAL_QUOTE",
        "symbol": symbol,
        "apikey": API_KEY
    }
    response = requests.get(BASE_URL, params=params, timeout=10)
    data = response.json()

    if "Global Quote" in data:
        quote = data["Global Quote"]
        return {
            "symbol": symbol,
            "price": float(quote.get("05. price", 0)),
            "change": float(quote.get("09. change", 0)),
            "change_percent": quote.get("10. change percent", "0%"),
            "volume": int(quote.get("06. volume", 0)),
            "latest_trading_day": quote.get("07. latest trading day", "")
        }
    return None


def get_batch_quotes(symbols):
    """批量获取多个股票报价"""
    results = []
    for symbol in symbols:
        try:
            quote = get_quote(symbol)
            if quote:
                results.append(quote)
        except Exception as e:
            print(f"Error fetching {symbol}: {e}", file=sys.stderr)
    return results


def format_summary(quotes):
    """格式化输出摘要"""
    lines = []
    lines.append(f"📊 美股实时行情 - {datetime.now().strftime('%Y-%m-%d %H:%M')}\n")

    for q in quotes:
        change_symbol = "📈" if q["change"] >= 0 else "📉"
        lines.append(f"{change_symbol} {q['symbol']}: ${q['price']:.2f} ({q['change_percent']})")

    return "\n".join(lines)


if __name__ == "__main__":
    # 默认查询三大指数和热门股票
    symbols = ["DJI", "SPY", "QQQ", "AAPL", "TSLA", "NVDA", "MSFT", "GOOGL"]

    if len(sys.argv) > 1:
        # 支持命令行参数指定股票代码
        symbols = sys.argv[1:]

    quotes = get_batch_quotes(symbols)

    if quotes:
        print(format_summary(quotes))
    else:
        print("未获取到数据", file=sys.stderr)
        sys.exit(1)
