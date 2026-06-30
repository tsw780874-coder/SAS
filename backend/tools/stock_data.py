"""
Stock Data Tool — Fetches real market data via AKShare (国内直连).
Stateless: each call is independent.

数据源: AKShare stock_us_daily (主力, 已确认可用)
       + stock_us_famous_spot_em (实时报价/基本面, 可选)
"""
from typing import Optional, Any


def fetch_stock_data(symbol: str, period: str = "6mo") -> dict[str, Any]:
    """
    Fetch stock market data for a given symbol via AKShare.

    Returns structured dict with price history, fundamentals, and metadata.
    Returns dict with error key on failure.
    """
    try:
        import akshare as ak
        import pandas as pd

        sym_upper = symbol.upper().strip()

        # ── Primary: stock_us_daily (daily OHLCV, 确认可用) ──
        df = ak.stock_us_daily(symbol=sym_upper, adjust="qfq")

        if df is None or df.empty:
            return {"error": f"No price data found for {sym_upper}", "symbol": sym_upper}

        # Determine lookback window
        days_map = {"5d": 5, "1mo": 22, "3mo": 63, "6mo": 126, "1y": 252, "ytd": 252}
        n_days = days_map.get(period, 126)
        recent = df.tail(n_days)
        full_year = df.tail(252)

        # Latest & previous
        latest = recent.iloc[-1]
        prev_close_val = float(recent.iloc[-2]["close"]) if len(recent) > 1 else float(latest["close"])

        change_pct = 0.0
        if prev_close_val and prev_close_val > 0:
            change_pct = round((float(latest["close"]) - prev_close_val) / prev_close_val * 100, 2)

        # Moving averages from close prices
        close_series = recent["close"].astype(float)
        ma50 = round(float(close_series.tail(50).mean()), 2) if len(recent) >= 50 else None
        ma200 = round(float(full_year["close"].astype(float).tail(200).mean()), 2) if len(full_year) >= 200 else round(float(close_series.mean()), 2)

        # 52-week high/low
        high52 = round(float(full_year["high"].astype(float).max()), 2)
        low52 = round(float(full_year["low"].astype(float).min()), 2)

        # Average volume (10 day)
        vol_series = recent["volume"].astype(float)
        avg_vol_10d = int(vol_series.tail(10).mean()) if len(vol_series) >= 10 else int(vol_series.mean())

        # ── Secondary: spot data for fundamentals ──
        market_cap = None
        pe_ratio = None
        sector = ""
        industry = ""
        try:
            spot_df = ak.stock_us_famous_spot_em()
            if spot_df is not None and not spot_df.empty:
                # Determine column names (may differ across versions)
                code_col = _find_col(spot_df, ["代码", "code", "symbol"])
                if code_col:
                    row = spot_df[spot_df[code_col].astype(str).str.upper() == sym_upper]
                    if not row.empty:
                        r = row.iloc[0]
                        mkt_cap_col = _find_col(spot_df, ["总市值", "market_cap", "marketCap"])
                        pe_col = _find_col(spot_df, ["市盈率", "pe_ratio", "pe"])
                        if mkt_cap_col:
                            try:
                                market_cap = float(r[mkt_cap_col])
                            except (ValueError, TypeError):
                                pass
                        if pe_col:
                            try:
                                pe_ratio = float(r[pe_col])
                            except (ValueError, TypeError):
                                pass
        except Exception:
            pass

        return {
            "symbol": sym_upper,
            "period": period,
            "current_price": round(float(latest["close"]), 2),
            "previous_close": round(prev_close_val, 2),
            "change_pct": change_pct,
            "day_high": round(float(latest.get("high", latest["close"])), 2),
            "day_low": round(float(latest.get("low", latest["close"])), 2),
            "volume": int(latest.get("volume", 0)),
            "avg_volume_10d": avg_vol_10d,
            "market_cap": market_cap,
            "pe_ratio": pe_ratio,
            "forward_pe": None,
            "beta": None,
            "fifty_day_ma": ma50,
            "two_hundred_day_ma": ma200,
            "52w_high": high52,
            "52w_low": low52,
            "sector": sector,
            "industry": industry,
            "price_series": _serialize(df, "close", 100),
            "volume_series": _serialize(df, "volume", 100),
        }
    except ImportError:
        return {"error": "akshare not installed. Run: pip install akshare", "symbol": symbol}
    except Exception as e:
        return {"error": str(e), "symbol": symbol}


def _find_col(df, candidates: list[str]) -> Optional[str]:
    """Find the first matching column name from candidates."""
    for c in candidates:
        if c in df.columns:
            return c
    return list(df.columns)[0] if len(df.columns) > 0 else None


def _serialize(df, col_name: str, tail_n: int = 100) -> list[dict]:
    """Convert a DataFrame column to JSON-serializable list of {date, value}."""
    try:
        if col_name not in df.columns:
            return []
        sub = df[["date", col_name]].tail(tail_n).copy()
        results = []
        for _, row in sub.iterrows():
            date_val = str(row["date"])[:10]
            results.append({"date": date_val, "value": round(float(row[col_name]), 2)})
        return results
    except Exception:
        return []
