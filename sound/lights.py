"""Seven soft notes going up, one for each room whose light goes on. Made from sine waves alone: python -I lights.py"""
from pathlib import Path
import numpy as np, soundfile as sf
R, GAP = 24000, 0.22
out = np.zeros(int(R * (GAP * 6 + 1.6)))
for i, step in enumerate((0, 2, 4, 7, 9, 12, 16)):  # five notes of one scale, so that none clashes
    f, t = 392 * 2 ** (step / 12), np.arange(int(R * 1.5)) / R
    note = (np.sin(2 * np.pi * f * t) * np.exp(-t * 4) + 0.25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 14)) * np.minimum(1, t * 200)
    at = int(R * GAP * i); out[at: at + len(note)] += note
out *= 0.22 / np.abs(out).max()
sf.write(Path(__file__).resolve().parent.parent / "take-their-place/Assets/Sounds/Lights.wav", out, R, subtype="PCM_16")
