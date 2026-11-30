import pandas as pd

from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns


def calculate_relative_performance(data, days):
    data = data.dropna()

    if len(data) <= days:
        return None

    current = float(data["Close"].iloc[-1])
    previous = float(data["Close"].iloc[-days - 1])

    return ((current / previous) - 1) * 100


def get_sector_intelligence(
    stock_ticker="RELIANCE.NS",
    sector_ticker="^CNXENERGY",
    market_ticker="^NSEI"
):
    stock = calculate_returns(
        get_stock_data(stock_ticker)
    )

    sector = calculate_returns(
        get_stock_data(sector_ticker)
    )

    market = calculate_returns(
        get_stock_data(market_ticker)
    )

    # Align all three by trading date
    returns = pd.concat(
        [
            stock["Daily_Return"].rename("stock"),
            sector["Daily_Return"].rename("sector"),
            market["Daily_Return"].rename("market"),
        ],
        axis=1
    ).dropna()

    stock_sector_correlation = (
        returns["stock"].corr(returns["sector"])
    )

    stock_market_correlation = (
        returns["stock"].corr(returns["market"])
    )

    stock_30d = calculate_relative_performance(
        stock, 30
    )

    sector_30d = calculate_relative_performance(
        sector, 30
    )

    market_30d = calculate_relative_performance(
        market, 30
    )

    return {
        "stock": stock_ticker,
        "sector": sector_ticker,
        "market": market_ticker,

        "performance_30d": {
    "stock": round(stock_30d, 2)
    if stock_30d is not None else None,

    "sector": round(sector_30d, 2)
    if sector_30d is not None else None,

    "market": round(market_30d, 2)
    if market_30d is not None else None,
},

        "relative_strength_30d": {
    "vs_sector": (
        round(stock_30d - sector_30d, 2)
        if stock_30d is not None
        and sector_30d is not None
        else None
    ),

    "vs_market": (
        round(stock_30d - market_30d, 2)
        if stock_30d is not None
        and market_30d is not None
        else None
    ),
},
        "correlation": {
            "sector": round(
                float(stock_sector_correlation),
                3
            ),

            "market": round(
                float(stock_market_correlation),
                3
            ),
        },
    }


if __name__ == "__main__":
    result = get_sector_intelligence()

    print("\nQIP SECTOR INTELLIGENCE")
    print("-----------------------")

    print("\n30D PERFORMANCE")
    print(result["performance_30d"])

    print("\nRELATIVE STRENGTH")
    print(result["relative_strength_30d"])

    print("\nCORRELATION")
    print(result["correlation"])