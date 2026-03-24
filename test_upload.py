import requests
import os

with open("dummy.mp4", "wb") as f:
    f.write(b"dummy")

try:
    with open("dummy.mp4", "rb") as f:
        print("Uploading dummy.mp4...")
        resp = requests.post("http://127.0.0.1:8000/api/analyze", files={"file": ("dummy.mp4", f)})
    print("STATUS:", resp.status_code)
    print("BODY:", resp.text)
except Exception as e:
    print("CRASHED:", e)
