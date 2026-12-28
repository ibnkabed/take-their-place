"""Every spoken line of the seven scenes, made on this PC with Kokoro (Apache-2.0). Invented people, no real voice.
python -I voice.py [name ...]   writes take-their-place/Assets/Sounds/<name>.wav and prints the lengths."""
import sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M = Path.home() / ".cache/hyperframes/tts"
OUT = Path(__file__).resolve().parent.parent / "take-their-place/Assets/Sounds"
NARRATOR, ELENA = "af_heart", "bf_emma"
LINES = {
    "Welcome": (NARRATOR, 0.92, "Someone lives in every room. Touch one, to take their place."),
    "WhoNearYou": (NARRATOR, 0.86, "Who near you lives like this?"),
    "WhatWillYouDo": (NARRATOR, 0.86, "What will you do for them?"),
    "DinnerReady": (ELENA, 0.95, "Dinner's ready, Dad. Tell me when you've finished."),
    "LeftHalf": (ELENA, 0.9, "But Dad... you've left half of it."),
    "StillEmpty": (NARRATOR, 0.92, "Your plate still looks empty. Take the rim, and turn it."),
    "WholeTime": (NARRATOR, 0.88, "It was there the whole time."),
    "StrokeWhat": (NARRATOR, 0.92, "After a stroke, it may be like this. The brain stops noticing one side."),
    "StrokeHelp": (NARRATOR, 0.92, "Turn the plate. Put something bright at its left edge."),
}
k = Kokoro(str(M / "models/kokoro-v1.0.onnx"), str(M / "voices/voices-v1.0.bin"))
for name, (voice, speed, text) in LINES.items():
    if sys.argv[1:] and name not in sys.argv[1:]: continue
    a, r = k.create(text, voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us")
    on = np.where(np.abs(a) > 0.01)[0]
    a = a[max(0, on[0] - r // 25): on[-1] + r // 8]
    a = a / np.abs(a).max() * 0.8
    sf.write(OUT / f"{name}.wav", a, r, subtype="PCM_16")
    print(name, round(len(a) / r, 2))
