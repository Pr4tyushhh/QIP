
from backend.forecasting.baseline import (
    naive_return_forecast,
    naive_price_forecast,
    historical_volatility_forecast,
)
from backend.ai.research_agent import generate_ai_research
from backend.forecasting.backtest import backtest_naive_model
from backend.data.stock_universe import STOCKS
from backend.analysis.pipeline import prepare_stock_data
from backend.analysis.anomaly_detector import detect_anomalies
from backend.analysis.market_overview import get_market_overview
from backend.analysis.market_state import classify_market_state
from backend.data.market_data import get_stock_data
from backend.quant.returns import calculate_returns
from backend.quant.volatility import calculate_volatility
from backend.quant.indicators import calculate_indicators
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.analysis.stock_analyzer import analyze_stock
from backend.analysis.historical import get_historical_analysis


app = FastAPI(
    title="QIP API",
    description="Quantitative Intelligence Platform API",
    version="0.1.0"
)
app = FastAPI(
    title="QIP API",
    description="Quantitative Intelligence Platform API",
    version="0.1.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def root():
    return {
        "name": "QIP",
        "version": "0.1.0",
        "status": "running"
    }


# Current stock analysis
@app.get("/api/stocks/{ticker}")
def stock_analysis(ticker: str):
    return analyze_stock(ticker.upper())


# Historical stock analysis
@app.get("/api/stocks/{ticker}/history")
def stock_history(ticker: str, period: str = "5y"):
    return get_historical_analysis(
        ticker.upper(),
        period
    )
@app.get("/api/stocks/{ticker}/state")
def stock_market_state(ticker: str):
    data, _ = prepare_stock_data(ticker.upper())

    return {
        "ticker": ticker.upper(),
        **classify_market_state(data)
    }
@app.get("/api/stocks/{ticker}/anomalies")
def stock_anomalies(ticker: str):
    data, _ = prepare_stock_data(ticker.upper())

    return {
        "ticker": ticker.upper(),
        **detect_anomalies(data)
    }
@app.get("/api/market/overview")
def market_overview():
    return get_market_overview()
@app.get("/api/stocks")
def get_stocks():
    return {
        "count": len(STOCKS),
        "stocks": STOCKS
    }
@app.get("/api/stocks/{ticker}/forecast")
def stock_forecast(ticker: str):
    ticker = ticker.upper()

    data, _ = prepare_stock_data(ticker)

    predicted_return = naive_return_forecast(data)
    predicted_price = naive_price_forecast(data)
    volatility_forecast = historical_volatility_forecast(data)

    backtest = backtest_naive_model(data)

    current_price = float(data["Close"].iloc[-1])

    return {
        "ticker": ticker,

        "model": {
            "name": "Naive Baseline",
            "type": "Statistical Baseline"
        },

        "forecast": {
            "current_price": round(current_price, 2),

            "expected_next_day_return": round(
                float(predicted_return) * 100,
                4
            ),

            "predicted_next_day_price": round(
                float(predicted_price),
                2
            ),

            "volatility_30d": round(
                float(volatility_forecast) * 100,
                2
            )
        },

        "backtest": {
            "test_days": backtest["test_days"],

            "mae": round(
                float(backtest["mae"]) * 100,
                4
            ),

            "rmse": round(
                float(backtest["rmse"]) * 100,
                4
            ),

            "direction_accuracy": round(
                float(backtest["direction_accuracy"]) * 100,
                2
            )
        },

        "disclaimer": (
            "Baseline statistical estimate for research purposes. "
            "Not a trading recommendation."
        )
    }
@app.get("/api/stocks/{ticker}/research")
def stock_ai_research(ticker: str):
    return generate_ai_research(ticker.upper())