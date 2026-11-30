"use client";
import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";


type AIResearchData = {
  ticker: string;
  model: string;
  research: string;
  evidence_source: string;
  disclaimer: string;
};


type Props = {
  ticker: string;
  open: boolean;
  onClose: () => void;
};


export default function AIResearch({
  ticker,
  open,
  onClose,
}: Props) {
  const [data, setData] =
    useState<AIResearchData | null>(null);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState(false);


  useEffect(() => {
    if (!open) {
      return;
    }

    setData(null);
    setError(false);
    setLoading(true);

    fetch(
  `${API_URL}/api/stocks/${ticker}/research`
)
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            "AI Research unavailable"
          );
        }

        return response.json();
      })
      .then((result: AIResearchData) => {
        setData(result);
        setLoading(false);
      })
      .catch((error) => {
        console.error(
          "AI Research error:",
          error
        );

        setError(true);
        setLoading(false);
      });
  }, [ticker, open]);


  if (!open) {
    return null;
  }


  return (
    <div
      className="ai-overlay"
      onClick={onClose}
    >
      <aside
        className="ai-drawer"
        onClick={(event) =>
          event.stopPropagation()
        }
      >

        {/* HEADER */}

        <div className="ai-drawer-header">

          <div>
            <span className="ai-kicker">
              ✦ QIP / AI RESEARCH
            </span>

            <h2>{ticker}</h2>
          </div>

          <button
            type="button"
            className="ai-close"
            onClick={onClose}
            aria-label="Close AI Research"
          >
            ×
          </button>

        </div>


        {/* AI LOADING SCREEN */}

        {loading && (
          <div className="ai-loader-screen">

            <div className="ai-orb">

              <div
                className="
                  ai-ring
                  ai-ring-outer
                "
              />

              <div
                className="
                  ai-ring
                  ai-ring-middle
                "
              />

              <div
                className="
                  ai-ring
                  ai-ring-inner
                "
              />

              <div className="ai-orb-core">
                QIP
                <span>.</span>
              </div>

            </div>


            <div className="ai-loader-content">

              <span className="ai-loader-kicker">
                LOCAL AI RESEARCH
              </span>

              <h3>
                Analyzing {ticker}
              </h3>

              <p>
                QIP&apos;s quantitative evidence is
                being interpreted by Qwen3 4B.
              </p>


              <div className="ai-loader-status">

                <span />

                GENERATING RESEARCH SYNTHESIS

              </div>

            </div>

          </div>
        )}


        {/* ERROR */}

        {!loading && error && (
          <div className="ai-error">

            <strong>
              AI research engine unavailable.
            </strong>

            <p>
              Make sure Ollama and the QIP backend
              are running locally.
            </p>

          </div>
        )}


        {/* AI RESULT */}

        {!loading && !error && data && (
          <>

            <div className="ai-model-info">

              <span>
                MODEL

                <strong>
                  {data.model}
                </strong>
              </span>


              <span>
                EVIDENCE

                <strong>
                  {data.evidence_source}
                </strong>
              </span>

            </div>


            <div className="ai-research-text">
              {data.research}
            </div>


            <div className="ai-disclaimer">
              {data.disclaimer}
            </div>

          </>
        )}

      </aside>
    </div>
  );
}