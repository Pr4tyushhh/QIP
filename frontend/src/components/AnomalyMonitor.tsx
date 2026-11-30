"use client";
import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";


type Anomaly = {
  type: string;
  severity: string;
  value: number;
  message: string;
};


type AnomalyData = {
  ticker: string;
  anomaly_detected: boolean;
  anomaly_count: number;

  metrics: {
    return_zscore: number;
    volume_ratio: number;
    volatility_percentile: number;
  };

  anomalies: Anomaly[];
};


type AnomalyMonitorProps = {
  ticker: string;
};

export default function AnomalyMonitor({
  ticker,
}: AnomalyMonitorProps) {
  const [data, setData] = useState<AnomalyData | null>(null);


  useEffect(() => {
    setData(null);
    fetch(
  `${API_URL}/api/stocks/${ticker}/anomalies`
)
      .then((response) => {
        if (!response.ok) {
          throw new Error("Anomaly API unavailable");
        }

        return response.json();
      })
      .then((result: AnomalyData) => {
        setData(result);
      })
      .catch((error) => {
        console.error("Anomaly monitor:", error);
      });
  }, [ticker]);


  if (!data) {
    return (
      <section className="anomaly-panel">
        <span className="anomaly-kicker">
          SIGNALS / ANOMALY MONITOR
        </span>

        <p className="anomaly-loading">
          Scanning market behaviour...
        </p>
      </section>
    );
  }


  return (
    <section className="anomaly-panel">

      <div className="anomaly-header">

        <div>
          <span className="anomaly-kicker">
            SIGNALS / ANOMALY MONITOR
          </span>

          <h3>Unusual Activity</h3>
        </div>


        <div
          className={
            data.anomaly_detected
              ? "anomaly-status detected"
              : "anomaly-status normal"
          }
        >
          <span className="status-dot" />

          {data.anomaly_detected
            ? `${data.anomaly_count} DETECTED`
            : "NORMAL"}
        </div>

      </div>


      <div className="anomaly-metrics">

        <AnomalyMetric
          label="RETURN DEVIATION"
          value={`${data.metrics.return_zscore.toFixed(2)}σ`}
          description="Historical Z-score"
        />

        <AnomalyMetric
          label="VOLUME ACTIVITY"
          value={`${data.metrics.volume_ratio.toFixed(2)}×`}
          description="vs 20D average"
        />

        <AnomalyMetric
          label="VOLATILITY"
          value={`${data.metrics.volatility_percentile.toFixed(1)}th`}
          description="Historical percentile"
        />

      </div>


      <div className="anomaly-results">

        {data.anomalies.length === 0 ? (

          <div className="no-anomaly">
            <span>●</span>

            <div>
              <strong>
                No significant anomalies detected
              </strong>

              <p>
                Current return, volume and volatility
                remain within configured statistical thresholds.
              </p>
            </div>
          </div>

        ) : (

          data.anomalies.map((anomaly, index) => (

            <div
              className="anomaly-item"
              key={`${anomaly.type}-${index}`}
            >

              <span
                className={`severity ${anomaly.severity.toLowerCase()}`}
              >
                {anomaly.severity}
              </span>

              <div>
                <strong>{anomaly.type}</strong>
                <p>{anomaly.message}</p>
              </div>

              <span className="anomaly-value">
                {anomaly.value}
              </span>

            </div>

          ))

        )}

      </div>

    </section>
  );
}


function AnomalyMetric({
  label,
  value,
  description,
}: {
  label: string;
  value: string;
  description: string;
}) {
  return (
    <div className="anomaly-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      <small>{description}</small>
    </div>
  );
}