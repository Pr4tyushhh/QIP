"use client";

import { useEffect, useState } from "react";

import AIResearch from "@/components/AIResearch";
import ForecastIntelligence from "@/components/ForecastIntelligence";
import StockSearch from "@/components/StockSearch";
import AnomalyMonitor from "@/components/AnomalyMonitor";
import QuantState from "@/components/QuantState";
import PriceChart from "@/components/PriceChart";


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


type MarketOverview = {
  indexes: {
    nifty50: {
      name: string;
      ticker: string;
      price: number;
      daily_return: number;
    };

    bank_nifty: {
      name: string;
      ticker: string;
      price: number;
      daily_return: number;
    };

    sensex: {
      name: string;
      ticker: string;
      price: number;
      daily_return: number;
    };
  };

  market_state: {
    trend: string;
    momentum: string;
    volatility: string;
    volume: string;

    price_structure: {
      above_sma20: boolean;
      above_sma50: boolean;
      above_sma200: boolean;
    };
  };
};


type SelectedStock = {
  symbol: string;
  name: string;
  sector: string;
};


export default function Home() {
  const [aiResearchOpen, setAiResearchOpen] =
    useState(false);

  const [stock, setStock] =
    useState<StockData | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [market, setMarket] =
    useState<MarketOverview | null>(null);

  const [selectedStock, setSelectedStock] =
    useState<SelectedStock>({
      symbol: "RELIANCE.NS",
      name: "Reliance Industries",
      sector: "Energy / Conglomerate",
    });


  // SELECTED STOCK DATA

  useEffect(() => {
    setLoading(true);
    setStock(null);

    fetch(
      `http://127.0.0.1:8000/api/stocks/${selectedStock.symbol}`
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "Failed to fetch QIP data"
          );
        }

        return response.json();
      })
      .then((data: StockData) => {
        setStock(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error(
          "Stock intelligence error:",
          error
        );

        setLoading(false);
      });
  }, [selectedStock.symbol]);


  // MARKET DATA

  useEffect(() => {
    fetch(
      "http://127.0.0.1:8000/api/market/overview"
    )
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "Failed to fetch market overview"
          );
        }

        return response.json();
      })
      .then((data: MarketOverview) => {
        setMarket(data);
      })
      .catch((error) => {
        console.error(
          "Market overview error:",
          error
        );
      });
  }, []);


  const positive =
    (stock?.daily_return ?? 0) >= 0;


  return (
    <main>

      {/* NAVBAR */}

      <nav className="navbar">

        <div className="brand">
          QIP
          <span className="brand-dot">.</span>
        </div>

        <div className="nav-links">
          <a href="#market">Market</a>

          <a href="#intelligence">
            Intelligence
          </a>

          <a href="#research">
            Research
          </a>

          <a href="#lab">
            Quant Lab
          </a>
        </div>

        <div className="live-indicator">
          <span className="live-dot" />
          SYSTEM ONLINE
        </div>

      </nav>


      {/* HERO */}

      <section className="hero">

        <div className="eyebrow">
          QUANTITATIVE INTELLIGENCE PLATFORM
        </div>

        <h1>
          Markets are noisy.
          <br />

          <span>
            Find the signal.
          </span>
        </h1>

        <p className="hero-description">
          Quantitative market research built around
          data, risk, statistical behaviour and
          explainable intelligence.
        </p>


        <StockSearch
          selectedTicker={selectedStock.symbol}
          onSelect={(selected) => {
            setSelectedStock(selected);
            setAiResearchOpen(false);
          }}
        />


        <div className="hero-meta">
          <span>NSE</span>
          <span>•</span>
          <span>5Y MARKET DATA</span>
          <span>•</span>
          <span>QUANTITATIVE ANALYSIS</span>
        </div>

      </section>


      {/* MARKET PULSE */}

      <section
        className="section"
        id="market"
      >

        <div className="section-heading">

          <div>
            <p className="section-kicker">
              MARKET / 01
            </p>

            <h2>
              Market Pulse
            </h2>
          </div>

          <span className="muted">
            Indian market • quantitative overview
          </span>

        </div>


        <div className="market-grid">

          {market ? (
            <>

              <MarketCard
                name={market.indexes.nifty50.name}
                price={market.indexes.nifty50.price}
                change={
                  market.indexes.nifty50.daily_return
                }
              />

              <MarketCard
                name={
                  market.indexes.bank_nifty.name
                }
                price={
                  market.indexes.bank_nifty.price
                }
                change={
                  market.indexes.bank_nifty.daily_return
                }
              />

              <MarketCard
                name={market.indexes.sensex.name}
                price={market.indexes.sensex.price}
                change={
                  market.indexes.sensex.daily_return
                }
              />


              <div className="market-card regime live-regime">

                <span>
                  MARKET REGIME
                </span>

                <strong>
                  {market.market_state.trend}
                </strong>


                <div className="regime-details">

                  <span>
                    Momentum

                    <b>
                      {market.market_state.momentum}
                    </b>
                  </span>

                  <span>
                    Volatility

                    <b>
                      {market.market_state.volatility}
                    </b>
                  </span>

                </div>

              </div>

            </>
          ) : (
            <>

              <div className="market-card unavailable">
                Loading NIFTY 50...
              </div>

              <div className="market-card unavailable">
                Loading BANK NIFTY...
              </div>

              <div className="market-card unavailable">
                Loading SENSEX...
              </div>

              <div className="market-card unavailable">
                Evaluating market...
              </div>

            </>
          )}

        </div>

      </section>


      {/* STOCK INTELLIGENCE */}

      <section
        className="section"
        id="intelligence"
      >

        <div className="section-heading">

          <div>
            <p className="section-kicker">
              INTELLIGENCE / 02
            </p>

            <h2>
              Stock Intelligence
            </h2>
          </div>

          <span className="muted">
            Quantitative research •{" "}
            {selectedStock.symbol}
          </span>

        </div>


        <article className="stock-panel">

          {loading ? (

            <div className="loading">
              Loading quantitative engine...
            </div>

          ) : stock ? (

            <>

              {/* STOCK HEADER */}

              <div className="stock-top">

                <div>

                  <div className="stock-symbol">
                    {stock.ticker}
                  </div>

                  <h3>
                    {selectedStock.name}
                  </h3>

                  <p>
                    {selectedStock.sector}
                  </p>

                </div>


                <div className="price-block">

                  <span className="price-label">
                    LAST CLOSE
                  </span>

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

                  <span
                    className={
                      positive
                        ? "change positive"
                        : "change negative"
                    }
                  >
                    {positive ? "+" : ""}
                    {stock.daily_return.toFixed(2)}%
                  </span>

                </div>

              </div>


              <div className="divider" />


              {/* METRICS */}

              <div className="metrics-grid">

                <Metric
                  label="RSI / 14"
                  value={stock.rsi.toFixed(2)}
                  note="Momentum"
                />

                <Metric
                  label="BETA"
                  value={stock.beta.toFixed(2)}
                  note="vs NIFTY 50"
                />

                <Metric
                  label="VOLATILITY"
                  value={`${stock.annual_volatility.toFixed(
                    2
                  )}%`}
                  note="Annualised"
                />

                <Metric
                  label="SHARPE"
                  value={
                    stock.sharpe_ratio.toFixed(2)
                  }
                  note="Risk-adjusted"
                />

                <Metric
                  label="MAX DRAWDOWN"
                  value={`${stock.max_drawdown.toFixed(
                    2
                  )}%`}
                  note="5Y history"
                />

                <Metric
                  label="VOLUME"
                  value={`${stock.volume_ratio.toFixed(
                    2
                  )}×`}
                  note="vs 20D average"
                />

              </div>


              {/* MOVING AVERAGES */}

              <div className="moving-average-row">

                <div>
                  <span>
                    SMA 20
                  </span>

                  <strong>
                    ₹{stock.sma_20.toFixed(2)}
                  </strong>
                </div>


                <div>
                  <span>
                    SMA 50
                  </span>

                  <strong>
                    ₹{stock.sma_50.toFixed(2)}
                  </strong>
                </div>


                <div>
                  <span>
                    SMA 200
                  </span>

                  <strong>
                    ₹{stock.sma_200.toFixed(2)}
                  </strong>
                </div>


                {/* ACTIONS LIVE IN THE FOURTH GRID CELL */}

                <div className="stock-actions">

                  <button
                    type="button"
                    className="ai-research-button"
                    onClick={() =>
                      setAiResearchOpen(true)
                    }
                  >
                    ✦ AI RESEARCH
                  </button>


                  <button
                    type="button"
                    className="full-analysis-button"
                    onClick={() => {
                      window.location.href =
                        `/stocks/${selectedStock.symbol}`;
                    }}
                  >
                    OPEN FULL ANALYSIS ↗
                  </button>

                </div>

              </div>

            </>

          ) : (

            <div className="loading error">
              Quant engine unavailable.
              Check FastAPI.
            </div>

          )}

        </article>


        {/* PRICE + STATE */}

        <div className="intelligence-layout">

          <PriceChart
            ticker={selectedStock.symbol}
          />

          <QuantState
            ticker={selectedStock.symbol}
          />

        </div>


        {/* ANOMALIES */}

        <AnomalyMonitor
          ticker={selectedStock.symbol}
        />


        {/* FORECAST */}

        <ForecastIntelligence
          ticker={selectedStock.symbol}
        />

      </section>


      {/* RESEARCH PIPELINE */}

      <section
        className="section"
        id="research"
      >

        <div className="section-heading">

          <div>
            <p className="section-kicker">
              RESEARCH / 03
            </p>

            <h2>
              Intelligence Pipeline
            </h2>
          </div>

        </div>


        <div className="pipeline">

          <PipelineStep
            number="01"
            title="MARKET DATA"
            status="ACTIVE"
          />

          <PipelineStep
            number="02"
            title="QUANT ENGINE"
            status="ACTIVE"
          />

          <PipelineStep
            number="03"
            title="FORECASTING"
            status="ACTIVE"
          />

          <PipelineStep
            number="04"
            title="AI RESEARCH"
            status="ACTIVE"
          />

        </div>

      </section>


      {/* QUANT LAB */}

      <section
        className="lab-section"
        id="lab"
      >

        <div>

          <p className="section-kicker">
            LAB / 04
          </p>

          <h2>
            Models should prove themselves.
            <br />

            <span>
              Not just predict.
            </span>
          </h2>

          <p>
            Backtesting, model comparison,
            regime analysis and statistical
            experiments live here.
          </p>

        </div>


        <div className="lab-terminal">

          <div className="terminal-top">
            <span />
            <span />
            <span />
          </div>


          <code>

            <span>
              $ qip model --asset{" "}
              {selectedStock.symbol}
            </span>

            <br />

            <span className="terminal-muted">
              &gt; historical engine
              ........ ready
            </span>

            <br />

            <span className="terminal-muted">
              &gt; risk engine
              .............. ready
            </span>

            <br />

            <span className="terminal-muted">
              &gt; forecasting engine
              ....... ready
            </span>

            <br />

            <span className="terminal-muted">
              &gt; local AI research
              ........ ready
            </span>

            <br />

            <span className="terminal-cursor">
              █
            </span>

          </code>

        </div>

      </section>


      {/* FOOTER */}

      <footer>

        <div>
          QIP
          <span className="brand-dot">
            .
          </span>
        </div>

        <p>
          Quantitative Intelligence Platform
          {" "}• Research, not financial advice
        </p>

        <span>
          v0.1
        </span>

      </footer>


      {/* AI DRAWER */}

      <AIResearch
        ticker={selectedStock.symbol}
        open={aiResearchOpen}
        onClose={() =>
          setAiResearchOpen(false)
        }
      />

    </main>
  );
}


function Metric({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note: string;
}) {
  return (
    <div className="metric">

      <span>
        {label}
      </span>

      <strong>
        {value}
      </strong>

      <small>
        {note}
      </small>

    </div>
  );
}


function PipelineStep({
  number,
  title,
  status,
}: {
  number: string;
  title: string;
  status: string;
}) {
  return (
    <div className="pipeline-step">

      <span className="pipeline-number">
        {number}
      </span>

      <strong>
        {title}
      </strong>

      <span
        className={
          status === "ACTIVE"
            ? "pipeline-active"
            : "pipeline-planned"
        }
      >
        {status}
      </span>

    </div>
  );
}


function MarketCard({
  name,
  price,
  change,
}: {
  name: string;
  price: number;
  change: number;
}) {
  const positive =
    change >= 0;

  return (
    <div className="market-card live-market-card">

      <span>
        {name}
      </span>

      <strong>
        {price.toLocaleString(
          "en-IN",
          {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          }
        )}
      </strong>

      <small
        className={
          positive
            ? "market-change positive"
            : "market-change negative"
        }
      >
        {positive ? "▲ +" : "▼ "}
        {change.toFixed(2)}%
      </small>

    </div>
  );
}