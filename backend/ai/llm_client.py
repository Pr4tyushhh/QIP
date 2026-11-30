import requests


OLLAMA_URL = "http://127.0.0.1:11434/api/chat"
MODEL = "qwen3:4b"


def ask_llm(system_prompt, user_prompt):
    payload = {
        "model": MODEL,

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

    print("\nQIP LOCAL AI")
    print("------------")
    print(answer)
