import numpy as np

from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns
from backend.quant.volatility import calculate_volatility
from backend.quant.indicators import calculate_indicators


def detect_anomalies(data):
    data = data.copy()

    latest = data.iloc[-1]

    # -------------------------
    # RETURN ANOMALY
    # -------------------------

    returns = data["Daily_Return"].dropna()

    return_mean = returns.mean()
    return_std = returns.std()

    current_return = float(latest["Daily_Return"])

    return_zscore = (
        (current_return - return_mean)
        / return_std
    )


    # -------------------------
    # VOLUME ANOMALY
    # -------------------------

    volume_ratio = float(
        latest["Volume_Ratio"]
    )


    # -------------------------
    # VOLATILITY ANOMALY
    # -------------------------

    volatility_history = (
        data["Rolling_Volatility"]
        .dropna()
    )

    current_volatility = float(
        latest["Rolling_Volatility"]
    )

    volatility_percentile = (
        volatility_history
        .rank(pct=True)
        .iloc[-1]
        * 100
    )


    # -------------------------
    # CLASSIFICATION
    # -------------------------

    anomalies = []


    if abs(return_zscore) >= 2:
        anomalies.append({
            "type": "RETURN",
            "severity": (
                "HIGH"
                if abs(return_zscore) >= 3
                else "MODERATE"
            ),
            "value": round(return_zscore, 2),
            "message":
                "Unusual daily price movement detected."
        })


    if volume_ratio >= 1.5:
        anomalies.append({
            "type": "VOLUME",
            "severity": (
                "HIGH"
                if volume_ratio >= 2
                else "MODERATE"
            ),
            "value": round(volume_ratio, 2),
            "message":
                "Trading volume is unusually high."
        })


    if volatility_percentile >= 90:
        anomalies.append({
            "type": "VOLATILITY",
            "severity": (
                "HIGH"
                if volatility_percentile >= 97
                else "MODERATE"
            ),
            "value": round(
                float(volatility_percentile),
                2
            ),
            "message":
                "Volatility is unusually elevated."
        })


    return {
        "anomaly_detected": len(anomalies) > 0,

        "anomaly_count": len(anomalies),

        "metrics": {
            "return_zscore":
                round(float(return_zscore), 2),

            "volume_ratio":
                round(volume_ratio, 2),

            "volatility_percentile":
                round(
                    float(volatility_percentile),
                    2
                ),
        },

        "anomalies": anomalies,
    }


if __name__ == "__main__":

    reliance = get_stock_data(
        "RELIANCE.NS"
    )

    reliance = calculate_returns(
        reliance
    )

    reliance, _ = calculate_volatility(
        reliance
    )

    reliance = calculate_indicators(
        reliance
    )

    result = detect_anomalies(
        reliance
    )


    print("\nQIP ANOMALY DETECTOR")
    print("--------------------")

    print(
        "Anomaly detected:",
        result["anomaly_detected"]
    )

    print(
        "Count:",
        result["anomaly_count"]
    )

    print("\nMETRICS")

    for key, value in result["metrics"].items():
        print(f"{key}: {value}")


    print("\nANOMALIES")

    if result["anomalies"]:

        for anomaly in result["anomalies"]:

            print(
                f"[{anomaly['severity']}] "
                f"{anomaly['type']} - "
                f"{anomaly['message']}"
            )

    else:

        print(
            "No significant anomalies detected."
        )