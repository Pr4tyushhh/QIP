"use client";
import { API_URL } from "@/lib/api";
import { useEffect, useMemo, useState } from "react";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { renderedTicksReducer } from "recharts/types/state/renderedTicksSlice";


type HistoryPoint = {
  date: string;
  close: number;
  sma20: number | null;
  sma50: number | null;
  sma200: number | null;
  volatility: number | null;
  volume: number;
};


type HistoryResponse = {
  ticker: string;
  period: string;
  data_points: number;
  history: HistoryPoint[];
};


type Range = "1M" | "6M" | "1Y" | "3Y" | "5Y";


type PriceChartProps = {
  ticker: string;
};

export default function PriceChart({
  ticker,
}: PriceChartProps) {
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [range, setRange] = useState<Range>("1Y");
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    setLoading(true);
    
    fetch(
  `${API_URL}/api/stocks/${ticker}/history`
)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Historical data request failed");
        }

        return response.json();
      })
      .then((data: HistoryResponse) => {
        setHistory(data.history);
        setLoading(false);
      })
      .catch((error) => {
        console.error(error);
        setLoading(false);
      });
  }, [ticker]);


  const filteredData = useMemo(() => {
    if (!history.length) {
      return [];
    }

    const days: Record<Range, number> = {
      "1M": 30,
      "6M": 183,
      "1Y": 365,
      "3Y": 365 * 3,
      "5Y": 365 * 5,
    };

    const latestDate = new Date(
      history[history.length - 1].date
    );

    const startDate = new Date(latestDate);

    startDate.setDate(
      latestDate.getDate() - days[range]
    );

    return history.filter(
      (point) => new Date(point.date) >= startDate
    );
  }, [history, range]);


  if (loading) {
    return (
      <section className="price-chart-panel">
        <div className="chart-loading">
          Loading historical intelligence...
        </div>
      </section>
    );
  }


  return (
    <section className="price-chart-panel">

      <div className="chart-header">

        <div>
          <span className="chart-kicker">
            HISTORICAL / PRICE
          </span>

          <h3>Price Intelligence</h3>
        </div>


        <div className="range-selector">

          {(["1M", "6M", "1Y", "3Y", "5Y"] as Range[]).map(
            (item) => (
              <button
                key={item}
                className={
                  range === item
                    ? "range-button active"
                    : "range-button"
                }
                onClick={() => setRange(item)}
              >
                {item}
              </button>
            )
          )}

        </div>

      </div>


      <div className="chart-legend">

        <span>
          <i className="legend-dot price-dot" />
          PRICE
        </span>

        <span>
          <i className="legend-dot sma20-dot" />
          SMA 20
        </span>

        <span>
          <i className="legend-dot sma50-dot" />
          SMA 50
        </span>

        <span>
          <i className="legend-dot sma200-dot" />
          SMA 200
        </span>

      </div>


      <div className="chart-container">

        <ResponsiveContainer width="100%" height="100%">

          <LineChart
            data={filteredData}
            margin={{
              top: 15,
              right: 20,
              left: 5,
              bottom: 5,
            }}
          >

            <CartesianGrid
              stroke="#1c2420"
              vertical={false}
            />


            <XAxis
              dataKey="date"
              tick={{
                fill: "#59635d",
                fontSize: 10,
              }}
              tickLine={false}
              axisLine={false}
              minTickGap={60}
              tickFormatter={(date) =>
                new Date(date).toLocaleDateString(
                  "en-IN",
                  {
                    month: "short",
                    year: "2-digit",
                  }
                )
              }
            />


            <YAxis
              domain={["auto", "auto"]}
              tick={{
                fill: "#59635d",
                fontSize: 10,
              }}
              tickLine={false}
              axisLine={false}
              width={65}
              tickFormatter={(value) =>
                `₹${Math.round(value)}`
              }
            />


            <Tooltip
              contentStyle={{
                background: "#0b0f0d",
                border: "1px solid #29332e",
                borderRadius: "0px",
                fontSize: "12px",
              }}
              labelStyle={{
                color: "#8a958e",
                marginBottom: "8px",
              }}
              formatter={(value, name) => {
                if (
                  value === null ||
                  value === undefined
                ) {
                  return ["—", name];
                }

                return [
                  `₹${Number(value).toFixed(2)}`,
                  name,
                ];
              }}
            />


            <Line
              type="monotone"
              dataKey="close"
              name="Price"
              stroke="#9dffb0"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />


            <Line
              type="monotone"
              dataKey="sma20"
              name="SMA 20"
              stroke="#b6bfb9"
              strokeWidth={1}
              dot={false}
              connectNulls
            />


            <Line
              type="monotone"
              dataKey="sma50"
              name="SMA 50"
              stroke="#737d77"
              strokeWidth={1}
              dot={false}
              connectNulls
            />


            <Line
              type="monotone"
              dataKey="sma200"
              name="SMA 200"
              stroke="#424b46"
              strokeWidth={1}
              dot={false}
              connectNulls
            />

          </LineChart>

        </ResponsiveContainer>

      </div>

    </section>
  );
}