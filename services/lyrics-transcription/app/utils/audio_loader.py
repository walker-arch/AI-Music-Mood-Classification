import librosa
import numpy as np

def load_audio(file_path: str, target_sr=48000):
    audio, sr = librosa.load(file_path, sr=target_sr, mono=True)
    audio = audio.astype(np.float32)
    return audio, sr
