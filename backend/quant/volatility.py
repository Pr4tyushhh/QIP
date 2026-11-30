import numpy as np

from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns


def calculate_volatility(data, window=30):
    data = data.copy()

    # 30-day rolling volatility, annualised
    data["Rolling_Volatility"] = (
        data["Daily_Return"]
        .rolling(window=window)
        .std()
        * np.sqrt(252)
    )

    # Overall annualised volatility
    annual_volatility = (
        data["Daily_Return"].std()
        * np.sqrt(252)
    )

    return data, annual_volatility


if __name__ == "__main__":
    reliance = get_stock_data("RELIANCE.NS")

    reliance = calculate_returns(reliance)

    reliance, annual_volatility = calculate_volatility(reliance)

    print(
        reliance[
            ["Close", "Daily_Return", "Rolling_Volatility"]
        ].tail()
    )

    print(
        "\nAnnualised Volatility:",
        round(annual_volatility * 100, 2),
        "%"
    )