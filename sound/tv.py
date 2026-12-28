"""The match on the TV: the invented commentator from voice.py over a crowd. python -I tv.py"""
from pathlib import Path
import numpy as np, soundfile as sf
OUT = Path(__file__).resolve().parent.parent / "take-their-place/Assets/Sounds"
a, r = sf.read(OUT / "News1.wav")
n = len(a); g = np.random.default_rng(3); t = np.arange(n) / r
F = np.fft.rfft(g.normal(size=n)); f = np.fft.rfftfreq(n, 1 / r)
F *= np.exp(-(np.log((f + 1) / 700) ** 2) / 1.1)
crowd = np.fft.irfft(F, n); crowd /= np.abs(crowd).max()
# Whole waves over the clip, so the loop has no seam.
swell = 0.6 + 0.25 * np.sin(2 * np.pi * 2 * t / t[-1]) + 0.15 * np.sin(2 * np.pi * 5 * t / t[-1])
mix = 0.75 * a / np.abs(a).max() + 0.75 * crowd * swell
sf.write(OUT / "TvMatch.wav", mix / np.abs(mix).max() * 0.9, r, subtype="PCM_16")
(OUT / "News1.wav").unlink(); (OUT / "News1.wav.meta").unlink(missing_ok=True)
