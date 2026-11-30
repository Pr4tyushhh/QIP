from backend.analysis.stock_analyzer import analyze_stock
from backend.analysis.pipeline import prepare_stock_data
from backend.analysis.market_state import classify_market_state
from backend.analysis.anomaly_detector import detect_anomalies

from backend.forecasting.baseline import (
    naive_return_forecast,
    naive_price_forecast,
    historical_volatility_forecast,
)

from backend.forecasting.backtest import (
    backtest_naive_model,
)


def build_research_context(ticker):
    ticker = ticker.upper()

    stock = analyze_stock(ticker)

    data, _ = prepare_stock_data(ticker)

    state = classify_market_state(data)

    anomalies = detect_anomalies(data)

    predicted_return = naive_return_forecast(data)

    predicted_price = naive_price_forecast(data)

    volatility_forecast = (
        historical_volatility_forecast(data)
    )

    backtest = backtest_naive_model(data)

    return {
        "ticker": ticker,

        "quantitative_metrics": stock,

        "quant_state": state,

        "anomaly_analysis": anomalies,

        "forecast": {
            "expected_next_day_return_percent":
                round(
                    float(predicted_return) * 100,
                    4
                ),

            "predicted_next_day_price":
                round(
                    float(predicted_price),
                    2
                ),

            "volatility_30d_percent":
                round(
                    float(volatility_forecast) * 100,
                    2
                ),
        },

        "model_validation": {
            "test_days":
                backtest["test_days"],

            "mae_percent":
                round(
                    float(backtest["mae"]) * 100,
                    4
                ),

            "rmse_percent":
                round(
                    float(backtest["rmse"]) * 100,
                    4
                ),

            "direction_accuracy_percent":
                round(
                    float(
                        backtest[
                            "direction_accuracy"
                        ]
                    ) * 100,
                    2
                ),
        },
    }


if __name__ == "__main__":
    context = build_research_context(
        "TCS.NS"
    )

    print("\nQIP RESEARCH CONTEXT")
    print("--------------------")

    print(context)