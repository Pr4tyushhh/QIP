import numpy as np
import pandas as pd

from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns


def calculate_max_drawdown(data):
    data = data.copy()

    data["Running_Peak"] = data["Close"].cummax()
    data["Drawdown"] = (
        data["Close"] / data["Running_Peak"]
    ) - 1

    max_drawdown = data["Drawdown"].min()

    return data, max_drawdown


def calculate_beta(stock_data, market_data):
    # Match stock and market returns by date
    combined = pd.concat(
        [
            stock_data["Daily_Return"].rename("Stock"),
            market_data["Daily_Return"].rename("Market")
        ],
        axis=1
    ).dropna()

    covariance = combined["Stock"].cov(combined["Market"])
    market_variance = combined["Market"].var()

    beta = covariance / market_variance

    return beta


def calculate_sharpe(data, risk_free_rate=0.0):
    daily_risk_free = risk_free_rate / 252

    excess_returns = (
        data["Daily_Return"].dropna() - daily_risk_free
    )

    sharpe = (
        excess_returns.mean()
        / excess_returns.std()
    ) * np.sqrt(252)

    return sharpe


if __name__ == "__main__":
    # RELIANCE
    reliance = get_stock_data("RELIANCE.NS")
    reliance = calculate_returns(reliance)

    # NIFTY 50 benchmark
    nifty = get_stock_data("^NSEI")
    nifty = calculate_returns(nifty)

    reliance, max_drawdown = calculate_max_drawdown(reliance)

    beta = calculate_beta(reliance, nifty)

    # 0% temporarily for testing.
    # Later QIP will use an appropriate configurable risk-free rate.
    sharpe = calculate_sharpe(
        reliance,
        risk_free_rate=0.0
    )

    print("QIP Risk Analysis - RELIANCE")
    print("----------------------------")

    print(
        "Maximum Drawdown:",
        round(max_drawdown * 100, 2),
        "%"
    )

    print(
        "Beta vs NIFTY 50:",
        round(beta, 2)
    )

    print(
        "Sharpe Ratio:",
        round(sharpe, 2)
    )