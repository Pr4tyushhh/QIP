import os
import requests


# =========================
# LOCAL OLLAMA CONFIG
# =========================

OLLAMA_URL = "http://127.0.0.1:11434/api/chat"
LOCAL_MODEL = "qwen3:4b"


# =========================
# GROQ CLOUD CONFIG
# =========================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

CLOUD_MODEL = "qwen/qwen3.8-27b"


def ask_llm(system_prompt, user_prompt):

    # =========================
    # PRODUCTION / GROQ
    # =========================

    if GROQ_API_KEY:

        payload = {
            "model": CLOUD_MODEL,

            "messages": [
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": user_prompt
                }
            ],

            "temperature": 0.2,
            "max_completion_tokens": 500
        }

        response = requests.post(
            GROQ_URL,

            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            },

            json=payload,

            timeout=60
        )

    if not response.ok:
        print(
            f"[QIP GROQ ERROR] "
            f"status={response.status_code} "
            f"body={response.text}"
        )
        response.raise_for_status()

    result = response.json()

    return result["choices"][0]["message"]["content"]


    # =========================
    # LOCAL / OLLAMA
    # =========================

    payload = {
        "model": LOCAL_MODEL,

        "messages": [
            {
                "role": "system",
                "content": system_prompt
            },
            {
                "role": "user",
                "content": user_prompt
            }
        ],

        "stream": False,
        "think": False,
        "keep_alive": "10m",

        "options": {
            "temperature": 0.2,
            "num_predict": 350
        }
    }

    response = requests.post(
        OLLAMA_URL,
        json=payload,
        timeout=600
    )

    response.raise_for_status()

    result = response.json()

    return result["message"]["content"]


if __name__ == "__main__":

    answer = ask_llm(
        system_prompt=(
            "You are QIP's financial research assistant. "
            "Explain quantitative concepts clearly to beginners."
        ),

        user_prompt=(
            "Explain RSI in stock analysis to a beginner "
            "in exactly two simple sentences."
        )
    )

    if GROQ_API_KEY:
        print("\nQIP CLOUD AI")
        print("Groq / Qwen")
    else:
        print("\nQIP LOCAL AI")
        print("Ollama / Qwen3 4B")

    print("----------------")
    print(answer)