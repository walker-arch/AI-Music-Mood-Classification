import numpy as np

def classify_mood(embedding: np.ndarray) -> str:
    # Basic derived features
    energy = np.linalg.norm(embedding)
    variance = np.var(embedding)
    mean = np.mean(embedding)
    std = np.std(embedding)

    # Normalize rough scale (empirical)
    intensity = energy / 15.0
    agitation = variance * 10
    calmness = 1 / (std + 1e-6)

    # ---- RULES ----

    # High energy, high variance → angry
    if intensity > 1.2 and agitation > 0.8:
        return "angry"

    # High energy, low variance → energetic
    if intensity > 1.2 and agitation <= 0.8:
        return "energetic"

    # Medium energy + positive tone → happy
    if 0.8 < intensity <= 1.2 and mean > 0:
        return "happy"

    # Medium energy + emotional smoothness → romantic
    if 0.7 < intensity <= 1.1 and calmness > 1.5:
        return "romantic"

    # Low energy + very stable → focus
    if intensity <= 0.6 and calmness > 2.0:
        return "focus"

    # Low energy + smooth → relaxed
    if intensity <= 0.6 and calmness > 1.2:
        return "relaxed"

    # Low energy + slightly emotional → sad
    if intensity <= 0.6 and mean < 0:
        return "sad"

    # Fallback
    return "chill"
