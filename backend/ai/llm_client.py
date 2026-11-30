import os
import requests


# =========================================================
# LOCAL OLLAMA
# =========================================================

OLLAMA_URL = "http://127.0.0.1:11434/api/chat"
LOCAL_MODEL = "qwen3:4b"


# =========================================================
# GROQ CLOUD
# =========================================================

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
CLOUD_MODEL = "qwen/qwen3.8-27b"


def ask_llm(system_prompt, user_prompt):

    # =====================================================
    # PRODUCTION -> GROQ
    # =====================================================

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

            "temperature": 0.1,
            "max_completion_tokens": 1600,

            "response_format": {
                "type": "json_object"
            }
        }

        response = requests.post(
            GROQ_URL,

            headers={
                "Authorization": f"Bearer {GROQ_API_KEY}",
                "Content-Type": "application/json"
            },

            json=payload,
            timeout=90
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


    # =====================================================
    # LOCAL -> OLLAMA
    # =====================================================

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
            "temperature": 0.1,
            "num_predict": 1600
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
            "Return valid JSON only. "
            'Use the format {"answer": "text"}.'
        ),

        user_prompt=(
            "Explain RSI to a beginner in one sentence."
        )
    )

    if GROQ_API_KEY:
        print("\nQIP CLOUD AI")
        print("Qwen 3.8 27B / Groq")
    else:
        print("\nQIP LOCAL AI")
        print("Qwen3 4B / Ollama")

    print("----------------")
    print(answer)