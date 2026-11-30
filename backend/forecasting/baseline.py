import numpy as np

from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns


def naive_return_forecast(data):
    """
    Baseline assumption:
    tomorrow's expected return = average historical daily return.
    """

    returns = data["Daily_Return"].dropna()

    predicted_return = returns.mean()

    return predicted_return


def naive_price_forecast(data):
    """
    Convert expected return into a next-day price forecast.
    """

    current_price = float(data["Close"].iloc[-1])

    expected_return = naive_return_forecast(data)

    predicted_price = current_price * (1 + expected_return)

    return predicted_price


def historical_volatility_forecast(data, window=30):
    """
    Baseline volatility forecast:
    future volatility = recent realised volatility.
    """

    returns = data["Daily_Return"].dropna()

    recent_returns = returns.tail(window)

    daily_volatility = recent_returns.std()

    annual_volatility = (
        daily_volatility * np.sqrt(252)
    )

    return annual_volatility


if __name__ == "__main__":
    reliance = get_stock_data("RELIANCE.NS")

    reliance = calculate_returns(reliance)

    predicted_return = naive_return_forecast(reliance)

    predicted_price = naive_price_forecast(reliance)

    volatility = historical_volatility_forecast(reliance)


    print("\nQIP BASELINE FORECAST")
    print("---------------------")

    print(
        "Expected next-day return:",
        round(predicted_return * 100, 4),
        "%"
    )

    print(
        "Predicted next-day price:",
        "₹",
        round(predicted_price, 2)
    )

    print(
        "30D volatility forecast:",
        round(volatility * 100, 2),
        "%"
    )