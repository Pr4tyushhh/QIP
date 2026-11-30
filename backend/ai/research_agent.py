import os

from ai.llm_client import ask_llm
from ai.research_context import build_research_context
import json


SYSTEM_PROMPT = """
You are QIP AI Research, the explanation layer of a
Quantitative Intelligence Platform.

Your job is to translate quantitative stock analysis into
clear, concise language that a beginner can understand.

STRICT RULES:

1. Use ONLY the quantitative evidence supplied to you.
2. Never invent prices, news, events, fundamentals or company facts.
3. Never give BUY, SELL or HOLD recommendations.
4. Never guarantee future price movement.
5. Explain technical metrics in plain English.
6. Clearly distinguish current conditions from forecasts.
7. Treat forecasts cautiously.
8. If directional accuracy is near 50%, explain that the
   forecast has weak historical predictive power.
9. Mention anomalies only when supported by the evidence.
10. Always mention the current stock price.
11. Never describe your reasoning process.
12. Never mention the prompt, instructions or evidence format.
13. Write only polished text intended for the final user.
14. Keep each section concise.

Return EXACTLY these sections:

SUMMARY:
2 to 3 sentences describing the overall quantitative picture.

TREND:
1 to 2 sentences describing trend and moving averages.

MOMENTUM:
1 to 2 sentences describing momentum and RSI.

RISK:
1 to 2 sentences describing volatility, drawdown and anomalies.

FORECAST:
1 to 2 sentences describing the forecast and its reliability.

PLAIN ENGLISH:
2 simple beginner-friendly sentences.

WATCH NEXT:
- short condition
- short condition
- short condition
"""


def split_section(text, start, end=None):
    if start not in text:
        return ""

    content = text.split(start, 1)[1]

    if end and end in content:
        content = content.split(end, 1)[0]

    return content.strip()


def generate_ai_research(ticker):
    context = build_research_context(ticker)

    evidence = json.dumps(
        context,
        indent=2,
        default=str
    )

    user_prompt = f"""
VERIFIED QIP QUANTITATIVE EVIDENCE:

{evidence}

Generate the final QIP research report.

Use exactly the requested section headings.
Do not describe your reasoning.
"""

    raw = ask_llm(
        SYSTEM_PROMPT,
        user_prompt
    )

    summary = split_section(
        raw,
        "SUMMARY:",
        "TREND:"
    )

    trend = split_section(
        raw,
        "TREND:",
        "MOMENTUM:"
    )

    momentum = split_section(
        raw,
        "MOMENTUM:",
        "RISK:"
    )

    risk = split_section(
        raw,
        "RISK:",
        "FORECAST:"
    )

    forecast = split_section(
        raw,
        "FORECAST:",
        "PLAIN ENGLISH:"
    )

    plain_english = split_section(
        raw,
        "PLAIN ENGLISH:",
        "WATCH NEXT:"
    )

    watch_raw = split_section(
        raw,
        "WATCH NEXT:"
    )

    watch_next = []

    for line in watch_raw.splitlines():
        item = line.strip()

        if item.startswith("-"):
            item = item[1:].strip()

        if item:
            watch_next.append(item)

    if not summary:
        summary = raw.strip()

    model_name = (
        "Qwen 3.8 27B / Groq"
        if os.getenv("GROQ_API_KEY")
        else "Qwen3 4B / Local"
    )

    return {
        "ticker": ticker.upper(),

        "model": model_name,

        "research": {
            "summary": summary,

            "trend": {
                "state": "TREND",
                "analysis": trend
            },

            "momentum": {
                "state": "MOMENTUM",
                "analysis": momentum
            },

            "risk": {
                "state": "RISK",
                "analysis": risk
            },

            "forecast": {
                "state": "FORECAST",
                "analysis": forecast
            },

            "plain_english": plain_english,

            "watch_next": watch_next[:4]
        },

        "evidence_source": "QIP Quantitative Engine",

        "disclaimer": (
            "AI-generated interpretation of quantitative evidence. "
            "Not financial advice."
        )
    }


if __name__ == "__main__":
    result = generate_ai_research("TCS.NS")

    print("\nQIP AI RESEARCH")
    print("================\n")

    print(
        json.dumps(
            result["research"],
            indent=2,
            ensure_ascii=False
        )
    )
    