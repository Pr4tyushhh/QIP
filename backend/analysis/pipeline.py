from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns
from backend.quant.volatility import calculate_volatility
from backend.quant.indicators import calculate_indicators


def prepare_stock_data(ticker, period="5y"):
    """
    Fetch and prepare stock data for QIP analysis modules.
    """

    data = get_stock_data(ticker, period)

    data = calculate_returns(data)

    data, annual_volatility = calculate_volatility(data)

    data = calculate_indicators(data)

    return data, annual_volatility
if __name__ == "__main__":
    data, volatility = prepare_stock_data("RELIANCE.NS")

    print("\nQIP ANALYSIS PIPELINE")
    print("---------------------")
    print("Rows:", len(data))
    print("Annual volatility:", round(volatility * 100, 2), "%")

    print(
        data[
            [
                "Close",
                "Daily_Return",
                "Rolling_Volatility",
                "RSI",
                "Volume_Ratio",
            ]
        ].tail()
    )