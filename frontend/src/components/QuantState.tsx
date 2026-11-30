"use client";
import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";

type StateData = {
  ticker: string;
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

type QuantStateProps = {
  ticker: string;
};

export default function QuantState({
  ticker,
}: QuantStateProps) {
  const [state, setState] = useState<StateData | null>(null);

  useEffect(() => {
    setState(null);
    fetch(
  `${API_URL}/api/stocks/${ticker}/state`
)
      .then((response) => response.json())
      .then((data) => setState(data))
      .catch((error) =>
        console.error("State engine error:", error)
      );
  }, [ticker]);

  if (!state) {
    return (
      <div className="quant-state">
        <span className="state-kicker">QUANT / STATE</span>
        <p className="state-loading">
          Evaluating market structure...
        </p>
      </div>
    );
  }

  return (
    <aside className="quant-state">

      <span className="state-kicker">
        QUANT / STATE
      </span>

      <div className="state-primary">
        <span>CURRENT REGIME</span>
        <strong>{state.trend}</strong>
      </div>

      <div className="state-list">

        <StateRow
          label="Momentum"
          value={state.momentum}
        />

        <StateRow
          label="Volatility"
          value={state.volatility}
        />

        <StateRow
          label="Volume"
          value={state.volume}
        />

      </div>

      <div className="structure">

        <span className="structure-title">
          PRICE STRUCTURE
        </span>

        <StructureRow
          label="SMA 20"
          above={state.price_structure.above_sma20}
        />

        <StructureRow
          label="SMA 50"
          above={state.price_structure.above_sma50}
        />

        <StructureRow
          label="SMA 200"
          above={state.price_structure.above_sma200}
        />

      </div>

      <p className="state-disclaimer">
        Rule-based quantitative classification.
        Not a trading recommendation.
      </p>

    </aside>
  );
}


function StateRow({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="state-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}


function StructureRow({
  label,
  above,
}: {
  label: string;
  above: boolean;
}) {
  return (
    <div className="structure-row">
      <span>{label}</span>

      <strong className={above ? "above" : "below"}>
        {above ? "ABOVE" : "BELOW"}
      </strong>
    </div>
  );
}