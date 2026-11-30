import numpy as np


def calculate_returns(data):
    data = data.copy()

    data["Daily_Return"] = data["Close"].pct_change()

    data["Log_Return"] = np.log(
        data["Close"] / data["Close"].shift(1)
    )

    data["Cumulative_Return"] = (
        1 + data["Daily_Return"]
    ).cumprod() - 1

    return data


if __name__ == "__main__":
    from backend.data.market_data import get_stock_data

    reliance = get_stock_data("RELIANCE.NS")
    reliance = calculate_returns(reliance)

    print(
        reliance[
            ["Close", "Daily_Return", "Log_Return", "Cumulative_Return"]
        ].tail()
    )