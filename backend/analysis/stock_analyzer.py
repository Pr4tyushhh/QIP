from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns
from backend.quant.volatility import calculate_volatility
from backend.quant.risk import (
    calculate_max_drawdown,
    calculate_beta,
    calculate_sharpe,
)
from backend.quant.indicators import calculate_indicators


def analyze_stock(ticker):
    # Get stock + benchmark data
    stock = get_stock_data(ticker)
    nifty = get_stock_data("^NSEI")

    # Quant calculations
    stock = calculate_returns(stock)
    stock, annual_volatility = calculate_volatility(stock)
    stock, max_drawdown = calculate_max_drawdown(stock)
    stock = calculate_indicators(stock)

    nifty = calculate_returns(nifty)

    beta = calculate_beta(stock, nifty)
    sharpe = calculate_sharpe(stock)

    # Latest trading day
    latest = stock.iloc[-1]

    analysis = {
        "ticker": ticker,

        "price": round(float(latest["Close"]), 2),

        "daily_return": round(
            float(latest["Daily_Return"]) * 100, 2
        ),

        "annual_volatility": round(
            float(annual_volatility) * 100, 2
        ),

        "max_drawdown": round(
            float(max_drawdown) * 100, 2
        ),

        "beta": round(float(beta), 2),

        "sharpe_ratio": round(float(sharpe), 2),

        "sma_20": round(float(latest["SMA_20"]), 2),

        "sma_50": round(float(latest["SMA_50"]), 2),

        "sma_200": round(float(latest["SMA_200"]), 2),

        "rsi": round(float(latest["RSI"]), 2),

        "volume_ratio": round(
            float(latest["Volume_Ratio"]), 2
        ),
    }

    return analysis


if __name__ == "__main__":
    reliance = analyze_stock("RELIANCE.NS")

    print("\nQIP STOCK ANALYSIS")
    print("------------------")

    for key, value in reliance.items():
        print(f"{key}: {value}")