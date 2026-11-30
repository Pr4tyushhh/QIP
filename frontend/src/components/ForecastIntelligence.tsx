"use client";
import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";

type ForecastData = {
  ticker: string;

  model: {
    name: string;
    type: string;
  };

  forecast: {
    current_price: number;
    expected_next_day_return: number;
    predicted_next_day_price: number;
    volatility_30d: number;
  };

  backtest: {
    test_days: number;
    mae: number;
    rmse: number;
    direction_accuracy: number;
  };

  disclaimer: string;
};

type ForecastProps = {
  ticker: string;
};

export default function ForecastIntelligence({
  ticker,
}: ForecastProps) {
  const [data, setData] = useState<ForecastData | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setData(null);
    setError(false);

    fetch(
  `${API_URL}/api/stocks/${ticker}/forecast`
)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Forecast API unavailable");
        }

        return response.json();
      })
      .then((result: ForecastData) => {
        setData(result);
      })
      .catch((error) => {
        console.error("Forecast engine:", error);
        setError(true);
      });
  }, [ticker]);

  if (error) {
    return (
      <section className="forecast-panel">
        <div className="forecast-loading">
          Forecast engine unavailable.
        </div>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="forecast-panel">
        <div className="forecast-loading">
          Running baseline forecast and backtest...
        </div>
      </section>
    );
  }

  const positive =
    data.forecast.expected_next_day_return >= 0;

  return (
    <section className="forecast-panel">
      <div className="forecast-header">
        <div>
          <span className="forecast-kicker">
            FUTURE / FORECAST INTELLIGENCE
          </span>

          <h3>Baseline Outlook</h3>
        </div>

        <div className="forecast-model">
          <span>MODEL</span>
          <strong>{data.model.name}</strong>
          <small>{data.model.type}</small>
        </div>
      </div>

      <div className="forecast-grid">
        <ForecastMetric
          label="CURRENT PRICE"
          value={`₹${data.forecast.current_price.toLocaleString(
            "en-IN",
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          )}`}
          note={ticker}
        />

        <ForecastMetric
          label="NEXT-DAY BASELINE"
          value={`₹${data.forecast.predicted_next_day_price.toLocaleString(
            "en-IN",
            {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            }
          )}`}
          note="Statistical estimate"
        />

        <ForecastMetric
          label="EXPECTED RETURN"
          value={`${
            positive ? "+" : ""
          }${data.forecast.expected_next_day_return.toFixed(4)}%`}
          note="Next trading day"
          state={positive ? "positive" : "negative"}
        />

        <ForecastMetric
          label="30D VOLATILITY"
          value={`${data.forecast.volatility_30d.toFixed(2)}%`}
          note="Annualised"
        />
      </div>

      <div className="backtest-section">
        <div className="backtest-heading">
          <div>
            <span>MODEL VALIDATION</span>
            <strong>Walk-forward backtest</strong>
          </div>

          <code>{data.backtest.test_days} TEST DAYS</code>
        </div>

        <div className="backtest-grid">
          <ForecastMetric
            label="MAE"
            value={`${data.backtest.mae.toFixed(4)}%`}
            note="Mean absolute error"
          />

          <ForecastMetric
            label="RMSE"
            value={`${data.backtest.rmse.toFixed(4)}%`}
            note="Root mean squared error"
          />

          <ForecastMetric
            label="DIRECTION ACCURACY"
            value={`${data.backtest.direction_accuracy.toFixed(2)}%`}
            note="Positive / negative"
          />
        </div>
      </div>

      <div className="forecast-footer">
        <span>BASELINE MODEL</span>

        <p>{data.disclaimer}</p>
      </div>
    </section>
  );
}

function ForecastMetric({
  label,
  value,
  note,
  state,
}: {
  label: string;
  value: string;
  note: string;
  state?: "positive" | "negative";
}) {
  return (
    <div className="forecast-metric">
      <span>{label}</span>

      <strong className={state ?? ""}>
        {value}
      </strong>

      <small>{note}</small>
    </div>
  );
}