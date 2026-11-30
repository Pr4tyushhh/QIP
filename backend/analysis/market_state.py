from backend.data.market_data import get_stock_data
from backend.quant.indicators import calculate_indicators
from backend.quant.returns import calculate_returns
from backend.quant.volatility import calculate_volatility


def classify_market_state(data):
    data = data.copy()

    latest = data.iloc[-1]

    price = float(latest["Close"])
    sma20 = float(latest["SMA_20"])
    sma50 = float(latest["SMA_50"])
    sma200 = float(latest["SMA_200"])
    rsi = float(latest["RSI"])
    volume_ratio = float(latest["Volume_Ratio"])
    volatility = float(latest["Rolling_Volatility"]) * 100


    # -------------------------
    # TREND
    # -------------------------

    if price > sma20 > sma50 > sma200:
        trend = "Strong Bullish"

    elif price > sma50 and price > sma200:
        trend = "Bullish"

    elif price < sma20 < sma50 < sma200:
        trend = "Strong Bearish"

    elif price < sma50 and price < sma200:
        trend = "Bearish"

    else:
        trend = "Mixed"


    # -------------------------
    # MOMENTUM
    # -------------------------

    if rsi >= 70:
        momentum = "Overheated"

    elif rsi >= 55:
        momentum = "Positive"

    elif rsi >= 45:
        momentum = "Neutral"

    elif rsi >= 30:
        momentum = "Weak"

    else:
        momentum = "Oversold"


    # -------------------------
    # VOLATILITY
    # -------------------------

    if volatility < 15:
        volatility_state = "Low"

    elif volatility < 25:
        volatility_state = "Moderate"

    elif volatility < 40:
        volatility_state = "Elevated"

    else:
        volatility_state = "Extreme"


    # -------------------------
    # VOLUME
    # -------------------------

    if volume_ratio >= 2:
        volume_state = "Extreme Activity"

    elif volume_ratio >= 1.5:
        volume_state = "High Activity"

    elif volume_ratio >= 0.75:
        volume_state = "Normal"

    else:
        volume_state = "Low Activity"


    # -------------------------
    # PRICE STRUCTURE
    # -------------------------

    price_structure = {
        "above_sma20": price > sma20,
        "above_sma50": price > sma50,
        "above_sma200": price > sma200,
    }


    return {
        "trend": trend,
        "momentum": momentum,
        "volatility": volatility_state,
        "volume": volume_state,
        "price_structure": price_structure,
    }


if __name__ == "__main__":

    reliance = get_stock_data("RELIANCE.NS")

    reliance = calculate_returns(reliance)

    reliance, _ = calculate_volatility(reliance)

    reliance = calculate_indicators(reliance)

    state = classify_market_state(reliance)

    print("\nQIP MARKET STATE")
    print("----------------")

    for key, value in state.items():
        print(f"{key}: {value}")