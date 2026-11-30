from backend.data.market_data import get_stock_data


def calculate_indicators(data):
    data = data.copy()

    # Simple Moving Averages
    data["SMA_20"] = data["Close"].rolling(window=20).mean()
    data["SMA_50"] = data["Close"].rolling(window=50).mean()
    data["SMA_200"] = data["Close"].rolling(window=200).mean()

    # RSI
    price_change = data["Close"].diff()

    gains = price_change.clip(lower=0)
    losses = -price_change.clip(upper=0)

    average_gain = gains.rolling(window=14).mean()
    average_loss = losses.rolling(window=14).mean()

    rs = average_gain / average_loss

    data["RSI"] = 100 - (100 / (1 + rs))

    # Average volume over last 20 trading days
    data["Volume_Avg_20"] = (
        data["Volume"]
        .rolling(window=20)
        .mean()
    )

    # Current volume compared with normal volume
    data["Volume_Ratio"] = (
        data["Volume"] / data["Volume_Avg_20"]
    )

    return data


if __name__ == "__main__":
    reliance = get_stock_data("RELIANCE.NS")

    reliance = calculate_indicators(reliance)

    print(
        reliance[
            [
                "Close",
                "SMA_20",
                "SMA_50",
                "SMA_200",
                "RSI",
                "Volume_Ratio"
            ]
        ].tail()
    )