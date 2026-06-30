"""
GET/POST /api/v1/stock/{symbol} — Stock data + news + sentiment
Maps to frontend Stock Page (/app/stock/[symbol]).
"""
from fastapi import APIRouter, HTTPException
from tools.stock_data import fetch_stock_data
from tools.news import fetch_news
from tools.sentiment import analyze_sentiment
from schemas.response import StockResponse

router = APIRouter(prefix="/api/v1")


@router.get("/stock/{symbol}", response_model=StockResponse)
async def get_stock(symbol: str, period: str = "6mo"):
    """Get comprehensive stock data with news and sentiment."""
    stock_data = fetch_stock_data(symbol, period)
    if stock_data.get("error"):
        raise HTTPException(status_code=404, detail=stock_data["error"])

    news_items = fetch_news(symbol, max_items=8)
    sentiment = analyze_sentiment(
        [n.get("title", "") for n in news_items] if news_items else [f"{symbol} stock"]
    )

    return StockResponse(
        success=True,
        data={
            "stock": stock_data,
            "news": news_items,
            "sentiment": sentiment,
        },
    )


@router.get("/stock/{symbol}/quick", response_model=StockResponse)
async def get_stock_quick(symbol: str):
    """Quick stock quote (no news/sentiment). For watchlist / dashboard."""
    stock_data = fetch_stock_data(symbol, period="5d")
    return StockResponse(success=True, data={"stock": stock_data})
