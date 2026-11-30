"use client";

import { API_URL } from "@/lib/api";
import { useEffect, useState } from "react";


type ResearchSection = {
  state: string;
  analysis: string;
};


type ResearchData = {
  summary: string;
  trend: ResearchSection;
  momentum: ResearchSection;
  risk: ResearchSection;
  forecast: ResearchSection;
  plain_english: string;
  watch_next: string[];
};


type AIResearchData = {
  ticker: string;
  model: string;
  research: ResearchData;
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


        {/* LOADING */}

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
                QIP RESEARCH ENGINE
              </span>

              <h3>
                Analyzing {ticker}
              </h3>

              <p>
                Quantitative evidence is being
                synthesized into structured research.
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
              The research service could not complete
              this request. Try again shortly.
            </p>

          </div>
        )}


        {/* RESULT */}

        {!loading && !error && data && (
          <>

            {/* MODEL BAR */}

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


            {/* SUMMARY */}

            <section className="ai-summary">

              <span className="ai-section-label">
                OVERALL PICTURE
              </span>

              <p>
                {data.research.summary}
              </p>

            </section>


            {/* SIGNAL GRID */}

            <div className="ai-signal-grid">

              <ResearchCard
                number="01"
                title="TREND"
                section={data.research.trend}
              />

              <ResearchCard
                number="02"
                title="MOMENTUM"
                section={data.research.momentum}
              />

              <ResearchCard
                number="03"
                title="RISK"
                section={data.research.risk}
              />

              <ResearchCard
                number="04"
                title="FORECAST"
                section={data.research.forecast}
              />

            </div>


            {/* PLAIN ENGLISH */}

            <section className="ai-plain">

              <span className="ai-section-label">
                PLAIN ENGLISH
              </span>

              <p>
                {data.research.plain_english}
              </p>

            </section>


            {/* WATCH NEXT */}

            {data.research.watch_next.length > 0 && (
              <section className="ai-watch">

                <span className="ai-section-label">
                  WATCH NEXT
                </span>

                <div className="ai-watch-list">

                  {data.research.watch_next.map(
                    (item, index) => (
                      <div
                        className="ai-watch-item"
                        key={`${item}-${index}`}
                      >
                        <span>
                          0{index + 1}
                        </span>

                        <p>
                          {item}
                        </p>
                      </div>
                    )
                  )}

                </div>

              </section>
            )}


            {/* DISCLAIMER */}

            <div className="ai-disclaimer">
              {data.disclaimer}
            </div>

          </>
        )}

      </aside>
    </div>
  );
}


function ResearchCard({
  number,
  title,
  section,
}: {
  number: string;
  title: string;
  section: ResearchSection;
}) {
  return (
    <section className="ai-signal-card">

      <div className="ai-signal-top">

        <span className="ai-signal-number">
          {number}
        </span>

        <span className="ai-signal-state">
          {section.state}
        </span>

      </div>


      <h3>
        {title}
      </h3>


      <p>
        {section.analysis}
      </p>

    </section>
  );
}