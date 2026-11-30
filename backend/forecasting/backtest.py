import numpy as np

from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns


def backtest_naive_model(data, test_size=252):
    data = data.copy().dropna(subset=["Daily_Return"])

    # Last ~1 trading year becomes unseen test data
    split_index = len(data) - test_size

    train = data.iloc[:split_index]
    test = data.iloc[split_index:]

    predictions = []
    actual_returns = []

    # Expanding-window backtest
    historical_returns = list(train["Daily_Return"])

    for actual_return in test["Daily_Return"]:

        # Prediction uses ONLY information available
        # before the day being predicted
        prediction = np.mean(historical_returns)

        predictions.append(prediction)
        actual_returns.append(actual_return)

        # After prediction, reveal actual result
        historical_returns.append(actual_return)

    predictions = np.array(predictions)
    actual_returns = np.array(actual_returns)

    # Forecast errors
    errors = actual_returns - predictions

    mae = np.mean(np.abs(errors))
    rmse = np.sqrt(np.mean(errors ** 2))

    # Did we at least predict direction correctly?
    predicted_direction = predictions > 0
    actual_direction = actual_returns > 0

    direction_accuracy = np.mean(
        predicted_direction == actual_direction
    )

    return {
        "test_days": len(test),

        "mae": mae,
        "rmse": rmse,

        "direction_accuracy": direction_accuracy,
    }


if __name__ == "__main__":
    reliance = get_stock_data("RELIANCE.NS")
    reliance = calculate_returns(reliance)

    results = backtest_naive_model(reliance)

    print("\nQIP BASELINE BACKTEST")
    print("---------------------")

    print(
        "Test days:",
        results["test_days"]
    )

    print(
        "MAE:",
        round(results["mae"] * 100, 4),
        "%"
    )

    print(
        "RMSE:",
        round(results["rmse"] * 100, 4),
        "%"
    )

    print(
        "Direction accuracy:",
        round(
            results["direction_accuracy"] * 100,
            2
        ),
        "%"
    )