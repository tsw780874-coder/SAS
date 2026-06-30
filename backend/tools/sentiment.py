"""
Sentiment Analysis Tool — Analyzes sentiment from news text.
Stateless: each call is independent. Uses lightweight rule-based model as fallback.
"""
from typing import Any


def analyze_sentiment(texts: list[str]) -> dict[str, Any]:
    """
    Analyze sentiment of news headlines/descriptions.

    Returns aggregate sentiment score (-1.0 to 1.0) and per-item scores.
    Falls back to rule-based VADER if no LLM available.
    """
    try:
        from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

        analyzer = SentimentIntensityAnalyzer()
        scores = []
        for text in texts:
            vs = analyzer.polarity_scores(str(text)[:500])
            scores.append({
                "text": str(text)[:200],
                "compound": round(vs["compound"], 3),
                "positive": round(vs["pos"], 3),
                "negative": round(vs["neg"], 3),
                "neutral": round(vs["neu"], 3),
            })

        compounds = [s["compound"] for s in scores if s["compound"] != 0]
        avg_sentiment = round(sum(compounds) / len(compounds), 3) if compounds else 0.0

        return {
            "average_sentiment": avg_sentiment,
            "sentiment_label": "bullish" if avg_sentiment > 0.2 else ("bearish" if avg_sentiment < -0.2 else "neutral"),
            "items_analyzed": len(scores),
            "scores": scores,
        }
    except ImportError:
        # Fallback: basic keyword-based sentiment
        positive_words = {"beat", "surge", "rise", "gain", "growth", "profit", "bullish", "upgrade", "outperform", "strong"}
        negative_words = {"miss", "drop", "fall", "decline", "loss", "bearish", "downgrade", "underperform", "weak", "risk", "crash"}

        scores = []
        for text in texts:
            t = str(text).lower()
            pos = sum(1 for w in positive_words if w in t)
            neg = sum(1 for w in negative_words if w in t)
            compound = round((pos - neg) / max(pos + neg, 1), 3)
            scores.append({"text": str(text)[:200], "compound": compound})

        compounds = [s["compound"] for s in scores]
        avg = round(sum(compounds) / len(compounds), 3) if compounds else 0.0

        return {
            "average_sentiment": avg,
            "sentiment_label": "bullish" if avg > 0.2 else ("bearish" if avg < -0.2 else "neutral"),
            "items_analyzed": len(scores),
            "scores": scores,
            "method": "keyword_fallback",
        }
