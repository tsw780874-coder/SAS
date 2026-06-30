"""
News Tool — Fetches financial news for a given symbol.
Stateless: each call is independent.

数据源: AKShare news endpoint + 东方财富(国内直连).
"""
from typing import Any
import json


def fetch_news(symbol: str, max_items: int = 10) -> list[dict[str, Any]]:
    """
    Fetch recent news for a stock symbol.

    Tries AKShare first, falls back gracefully on failure.
    """
    items: list[dict[str, Any]] = []

    # ── Try AKShare US stock news ──
    try:
        import akshare as ak
        # AKShare provides global stock news
        df = ak.stock_news_us()
        if df is not None and not df.empty:
            # Filter news mentioning the symbol
            sym_upper = symbol.upper()
            for _, row in df.iterrows():
                title = str(row.get("标题", "") or row.get("title", ""))
                if sym_upper in title.upper() or sym_upper in str(row.get("内容", "") or row.get("content", "")).upper():
                    items.append({
                        "title": title[:200],
                        "source": str(row.get("来源", "") or row.get("source", ""))[:50],
                        "published": str(row.get("发布时间", "") or row.get("pubDate", ""))[:30],
                        "summary": str(row.get("内容", "") or row.get("content", ""))[:300],
                        "url": str(row.get("链接", "") or row.get("url", "")),
                    })
                    if len(items) >= max_items:
                        break
    except ImportError:
        pass
    except Exception:
        pass

    # ── Fallback: return empty if no news found ──
    # The Analyst will handle insufficient news data appropriately

    return items[:max_items]
