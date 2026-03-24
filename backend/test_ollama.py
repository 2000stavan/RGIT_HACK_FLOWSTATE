import requests
import os
from dotenv import load_dotenv

load_dotenv()
ollama_model = os.environ.get("OLLAMA_MODEL", "llama3")
print(f"Testing model: {ollama_model}")

payload = {
    "model": ollama_model,
    "prompt": "Say hello",
    "stream": False
}
try:
    response = requests.post("http://localhost:11434/api/generate", json=payload, timeout=60)
    response.raise_for_status()
    print("Success:", response.json().get("response"))
except Exception as e:
    print(f"Error: {e}")
