import yfinance as yf

from backend.data.cache import get_cached, set_cached


def get_stock_data(ticker, period="5y"):
    cache_key = f"{ticker}:{period}"

    cached_data = get_cached(cache_key)

    if cached_data is not None:
        print(f"[QIP CACHE] HIT  -> {ticker} / {period}")
        return cached_data

    print(f"[QIP CACHE] MISS -> {ticker} / {period}")

    stock = yf.Ticker(ticker)
    data = stock.history(period=period)

    if data.empty:
        raise ValueError(
            f"No market data returned for {ticker}"
        )

    set_cached(cache_key, data)

    return data.copy()


if __name__ == "__main__":
    print("\nFIRST REQUEST")
    first = get_stock_data("RELIANCE.NS")

    print("\nSECOND REQUEST")
    second = get_stock_data("RELIANCE.NS")

    print("\nRows:", len(second))