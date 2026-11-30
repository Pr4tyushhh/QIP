"use client";
import { API_URL } from "@/lib/api";
import { use, useEffect, useState } from "react";

import PriceChart from "@/components/PriceChart";
import QuantState from "@/components/QuantState";
import AnomalyMonitor from "@/components/AnomalyMonitor";
import ForecastIntelligence from "@/components/ForecastIntelligence";

type StockData = {
  ticker: string;
  price: number;
  daily_return: number;
  annual_volatility: number;
  max_drawdown: number;
  beta: number;
  sharpe_ratio: number;
  sma_20: number;
  sma_50: number;
  sma_200: number;
  rsi: number;
  volume_ratio: number;
};

export default function StockAnalysisPage({
  params,
}: {
  params: Promise<{ ticker: string }>;
}) {
  const { ticker } = use(params);

  const [stock, setStock] =
    useState<StockData | null>(null);

  const [loading, setLoading] =
    useState(true);

  useEffect(() => {
    setLoading(true);

    fetch(
  `${API_URL}/api/stocks/${ticker}`
)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Stock unavailable");
        }

        return response.json();
      })
      .then((data: StockData) => {
        setStock(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error(
          "Full analysis error:",
          error
        );

        setLoading(false);
      });
  }, [ticker]);

  return (
    <main>

      <nav className="navbar">

        <a
          href="/"
          className="brand"
        >
          QIP<span className="brand-dot">.</span>
        </a>

        <div className="nav-links">
          <a href="/">Dashboard</a>
          <a href="#price">Price</a>
          <a href="#signals">Signals</a>
          <a href="#forecast">Forecast</a>
        </div>

        <div className="live-indicator">
          <span className="live-dot" />
          ANALYSIS ONLINE
        </div>

      </nav>


      <section className="analysis-hero">

        <div>

          <p className="section-kicker">
            FULL ANALYSIS / {ticker}
          </p>

          <h1>
            {ticker.replace(".NS", "")}
          </h1>

          <p>
            Quantitative research workspace
          </p>

        </div>


        {loading ? (

          <div className="analysis-price">
            Loading...
          </div>

        ) : stock ? (

          <div className="analysis-price">

            <span>LAST CLOSE</span>

            <strong>
              ₹
              {stock.price.toLocaleString(
                "en-IN",
                {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                }
              )}
            </strong>

            <small
              className={
                stock.daily_return >= 0
                  ? "positive"
                  : "negative"
              }
            >
              {stock.daily_return >= 0
                ? "+"
                : ""}

              {stock.daily_return.toFixed(2)}%
            </small>

          </div>

        ) : (

          <div className="analysis-price">
            Analysis unavailable
          </div>

        )}

      </section>


      {stock && (

        <section className="analysis-metrics">

          <AnalysisMetric
            label="RSI / 14"
            value={stock.rsi.toFixed(2)}
          />

          <AnalysisMetric
            label="BETA"
            value={stock.beta.toFixed(2)}
          />

          <AnalysisMetric
            label="VOLATILITY"
            value={`${stock.annual_volatility.toFixed(
              2
            )}%`}
          />

          <AnalysisMetric
            label="SHARPE"
            value={stock.sharpe_ratio.toFixed(2)}
          />

          <AnalysisMetric
            label="MAX DRAWDOWN"
            value={`${stock.max_drawdown.toFixed(
              2
            )}%`}
          />

          <AnalysisMetric
            label="VOLUME"
            value={`${stock.volume_ratio.toFixed(
              2
            )}×`}
          />

        </section>

      )}


      <section
        className="analysis-section"
        id="price"
      >

        <div className="analysis-heading">

          <p className="section-kicker">
            HISTORICAL / PRICE
          </p>

          <h2>Price Intelligence</h2>

        </div>

        <div className="intelligence-layout">

          <PriceChart ticker={ticker} />

          <QuantState ticker={ticker} />

        </div>

      </section>


      <section
        className="analysis-section"
        id="signals"
      >

        <div className="analysis-heading">

          <p className="section-kicker">
            STATISTICAL / SIGNALS
          </p>

          <h2>Signal Intelligence</h2>

        </div>

        <AnomalyMonitor ticker={ticker} />

      </section>


      <section
        className="analysis-section"
        id="forecast"
      >

        <div className="analysis-heading">

          <p className="section-kicker">
            FUTURE / VALIDATION
          </p>

          <h2>Forecast Intelligence</h2>

        </div>

        <ForecastIntelligence ticker={ticker} />

      </section>


      <footer>

        <div>
          QIP
          <span className="brand-dot">.</span>
        </div>

        <p>
          Quantitative research • Not financial advice
        </p>

        <a href="/">
          ← Dashboard
        </a>

      </footer>

    </main>
  );
}


function AnalysisMetric({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="analysis-metric">

      <span>{label}</span>

      <strong>{value}</strong>

    </div>
  );
}