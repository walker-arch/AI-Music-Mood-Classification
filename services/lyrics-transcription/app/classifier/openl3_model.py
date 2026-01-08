import openl3
import numpy as np

def extract_embedding(audio, sr):
    embedding, _ = openl3.get_audio_embedding(
        audio,
        sr,
        content_type="music",
        embedding_size=512,
        hop_size=1.0
    )

    # Aggregate over time
    return np.mean(embedding, axis=0)
