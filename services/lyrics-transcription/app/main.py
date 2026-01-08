from fastapi import FastAPI
from app.api import router

app = FastAPI(title="Music Mood Classifier")

app.include_router(router)
