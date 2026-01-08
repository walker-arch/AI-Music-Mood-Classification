import os
import tempfile
import requests

from app.utils.audio_loader import load_audio
from app.classifier.openl3_model import extract_embedding
from app.classifier.mood_rules import classify_mood

def classify_audio_from_url(url: str) -> str:
    response = requests.get(url, timeout=30)
    response.raise_for_status()

    with tempfile.NamedTemporaryFile(delete=False, suffix=".mp3") as tmp:
        tmp.write(response.content)
        temp_path = tmp.name

    try:
        audio, sr = load_audio(temp_path)
        embedding = extract_embedding(audio, sr)
        mood = classify_mood(embedding)
        return mood
    finally:
        os.remove(temp_path)
