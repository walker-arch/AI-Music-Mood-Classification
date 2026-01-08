from fastapi import APIRouter, UploadFile, File
import tempfile
import os

from app.utils.audio_loader import load_audio
from app.classifier.openl3_model import extract_embedding
from app.classifier.mood_rules import classify_mood

router = APIRouter()

@router.post("/classify/final-mood")
async def classify_audio(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        tmp.write(await file.read())
        temp_path = tmp.name

    try:
        audio, sr = load_audio(temp_path)
        embedding = extract_embedding(audio, sr)
        mood = classify_mood(embedding)

        return {
            "mood": mood
        }

    finally:
        os.remove(temp_path)
