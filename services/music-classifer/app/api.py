from fastapi import APIRouter

from pydantic import BaseModel

from app.utils.classify_audio_url import classify_audio_from_url

router = APIRouter()

class AudioUrlRequest(BaseModel):
    url: str

@router.post("/classify/audio-url")
async def classify_audio_url(payload: AudioUrlRequest):
    mood = classify_audio_from_url(payload.url)

    return {"mood": mood}

# @router.post("/classify/audio")
# async def classify_audio(file: UploadFile = File(...)):
#     with tempfile.NamedTemporaryFile(delete=False) as tmp:
#         tmp.write(await file.read())
#         temp_path = tmp.name

#     try:
#         audio, sr = load_audio(temp_path)
#         embedding = extract_embedding(audio, sr)
#         mood = classify_mood(embedding)

#         return {
#             "mood": mood
#         }

#     finally:
#         os.remove(temp_path)
        
@router.get("/health")
async def health_check():
    return {"status": "ok"}

