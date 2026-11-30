from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns
from backend.quant.volatility import calculate_volatility
from backend.quant.indicators import calculate_indicators
from backend.analysis.market_state import classify_market_state


INDEXES = {
    "nifty50": {
        "name": "NIFTY 50",
        "ticker": "^NSEI"
    },
    "bank_nifty": {
        "name": "BANK NIFTY",
        "ticker": "^NSEBANK"
    },
    "sensex": {
        "name": "SENSEX",
        "ticker": "^BSESN"
    }
}


def analyze_index(name, ticker):
    data = get_stock_data(ticker)
    data = calculate_returns(data)

    latest = data.iloc[-1]

    return {
        "name": name,
        "ticker": ticker,
        "price": round(float(latest["Close"]), 2),
        "daily_return": round(
            float(latest["Daily_Return"]) * 100,
            2
        )
    }


def get_market_overview():

    indexes = {}

    for key, info in INDEXES.items():
        indexes[key] = analyze_index(
            info["name"],
            info["ticker"]
        )

    # Use NIFTY 50 as our broad-market benchmark
    nifty = get_stock_data("^NSEI")

    nifty = calculate_returns(nifty)
    nifty, _ = calculate_volatility(nifty)
    nifty = calculate_indicators(nifty)

    market_state = classify_market_state(nifty)

    return {
        "indexes": indexes,
        "market_state": market_state
    }


if __name__ == "__main__":

    overview = get_market_overview()

    print("\nQIP MARKET OVERVIEW")
    print("-------------------")

    for index in overview["indexes"].values():
        print(
            index["name"],
            index["price"],
            index["daily_return"],
            "%"
        )

    print("\nMARKET STATE")

    for key, value in overview["market_state"].items():
        print(f"{key}: {value}")