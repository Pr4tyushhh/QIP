from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns
from backend.quant.volatility import calculate_volatility
from backend.quant.indicators import calculate_indicators


def get_historical_analysis(ticker, period="5y"):
    data = get_stock_data(ticker, period)

    data = calculate_returns(data)
    data, _ = calculate_volatility(data)
    data = calculate_indicators(data)

    # Only send information needed by our charts
    chart_data = []

    for date, row in data.iterrows():
        chart_data.append({
            "date": date.strftime("%Y-%m-%d"),
            "close": round(float(row["Close"]), 2),

            "sma20": (
                round(float(row["SMA_20"]), 2)
                if not row["SMA_20"] != row["SMA_20"]
                else None
            ),

            "sma50": (
                round(float(row["SMA_50"]), 2)
                if not row["SMA_50"] != row["SMA_50"]
                else None
            ),

            "sma200": (
                round(float(row["SMA_200"]), 2)
                if not row["SMA_200"] != row["SMA_200"]
                else None
            ),

            "volatility": (
                round(float(row["Rolling_Volatility"]) * 100, 2)
                if not row["Rolling_Volatility"] != row["Rolling_Volatility"]
                else None
            ),

            "volume": int(row["Volume"]),
        })

    return {
        "ticker": ticker,
        "period": period,
        "data_points": len(chart_data),
        "history": chart_data,
    }


if __name__ == "__main__":
    result = get_historical_analysis("RELIANCE.NS")

    print("Ticker:", result["ticker"])
    print("Data points:", result["data_points"])
    print("\nLatest 3 points:")

    for point in result["history"][-3:]:
        print(point)