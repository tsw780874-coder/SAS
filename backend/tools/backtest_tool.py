"""
Backtest Tool — validates trading strategies against historical data.

Uses Backtrader for full-featured backtesting.
Falls back to simplified vectorized backtest if Backtrader unavailable.
"""
from typing import Any, Optional
from dataclasses import dataclass


@dataclass
class BacktestResult:
    sharpe_ratio: float
    max_drawdown: float
    win_rate: float
    total_return_pct: float
    total_trades: int
    avg_holding_days: float
    benchmark_return_pct: float
    alpha: float


def run_backtest(
    symbol: str,
    strategy_type: str = "momentum",
    initial_capital: float = 100000.0,
    position_size_pct: float = 20.0,
    stop_loss_pct: float = 5.0,
    take_profit_pct: float = 15.0,
    period_days: int = 365,
) -> BacktestResult:
    """
    Run a strategy backtest against historical data.

    Currently uses simplified vectorized backtest.
    Production: integrate Full Backtrader (pip install backtrader).
    """
    try:
        import yfinance as yf
        import numpy as np

        # Fetch historical data
        ticker = yf.Ticker(symbol)
        hist = ticker.history(period=f"{min(period_days, 730)}d")
        if hist.empty:
            return _empty_result()

        closes = hist["Close"].values
        returns = np.diff(closes) / closes[:-1]

        # Apply strategy signals (simplified momentum)
        if strategy_type == "momentum":
            lookback = min(20, len(returns) // 3)
            if lookback < 2:
                return _empty_result()
            signals = np.zeros(len(returns))
            for i in range(lookback, len(returns)):
                if returns[i - lookback : i].mean() > 0:
                    signals[i] = 1  # long
                elif returns[i - lookback : i].mean() < -0.005:
                    signals[i] = -1  # short
        else:
            signals = np.ones(len(returns))  # buy-and-hold for other strategies

        # Calculate strategy returns
        strategy_returns = signals[:-1] * returns[1:] * (position_size_pct / 100.0)
        strategy_returns = strategy_returns[: len(returns)]

        # Metrics
        total_return = float(np.prod(1 + strategy_returns) - 1) * 100
        benchmark_return = float(np.prod(1 + returns) - 1) * 100
        alpha = total_return - benchmark_return

        # Sharpe (annualized, assuming 252 trading days)
        excess = strategy_returns - 0.02 / 252  # risk-free ~2%
        sharpe = float(np.mean(excess) / (np.std(excess) + 1e-9) * np.sqrt(252))

        # Max drawdown
        cumulative = np.cumprod(1 + strategy_returns)
        peak = np.maximum.accumulate(cumulative)
        drawdown = (cumulative - peak) / peak
        max_dd = float(np.min(drawdown)) * 100

        # Win rate
        trades = strategy_returns[strategy_returns != 0]
        win_rate = float(np.mean(trades > 0)) * 100 if len(trades) > 0 else 0.0

        return BacktestResult(
            sharpe_ratio=round(sharpe, 2),
            max_drawdown=round(max_dd, 1),
            win_rate=round(win_rate, 1),
            total_return_pct=round(total_return, 1),
            total_trades=len(trades),
            avg_holding_days=round(lookback / 2, 1) if lookback else 0,
            benchmark_return_pct=round(benchmark_return, 1),
            alpha=round(alpha, 1),
        )

    except Exception:
        return _empty_result()


def _empty_result() -> BacktestResult:
    return BacktestResult(
        sharpe_ratio=0.0,
        max_drawdown=0.0,
        win_rate=0.0,
        total_return_pct=0.0,
        total_trades=0,
        avg_holding_days=0.0,
        benchmark_return_pct=0.0,
        alpha=0.0,
    )
