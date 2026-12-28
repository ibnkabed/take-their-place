"""Do the spoken lines reach a listener who does not know them? A speech recogniser on this PC (whisper.cpp, small.en) hears each one.
python -I listen.py [name ...]   prints words heard right, words a second, and loudness against the rest."""
import re, sys, ast, subprocess, tempfile, shutil
from pathlib import Path
import numpy as np, soundfile as sf
from scipy.signal import resample_poly
HERE = Path(__file__).resolve().parent; SOUNDS = HERE.parent / "take-their-place/Assets/Sounds"
tree = ast.parse((HERE / "voice.py").read_text(encoding="utf-8"))
lines = next(n.value for n in tree.body if isinstance(n, ast.Assign) and getattr(n.targets[0], "id", "") == "LINES")
TEXT = {k.value: v.elts[2].value for k, v in zip(lines.keys, lines.values)}
words = lambda s: re.findall(r"[a-z0-9]+", s.lower().replace("'", "").replace("television", "tv").replace("color", "colour"))
def right(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1): p, d[j] = d[j], min(d[j] + 1, d[j - 1] + 1, p + (x != y))
    return max(0, 1 - d[-1] / len(a))
def load(name):
    a, r = sf.read(SOUNDS / f"{name}.wav"); g = np.gcd(r, 16000); return resample_poly(a, 16000 // g, r // g).astype(np.float32)
def loud(a):
    f = a[: len(a) // 800 * 800].reshape(-1, 800); e = np.sqrt((f ** 2).mean(1)); return 20 * np.log10(np.sqrt((e[e > e.max() * 0.1] ** 2).mean()))
def hear(sounds):
    """name -> what was heard. A second of silence goes on both sides: the recogniser misses very short clips."""
    with tempfile.TemporaryDirectory() as t: return hear_in(Path(t), sounds)
def hear_in(d, sounds):
    for n, a in sounds.items(): sf.write(d / f"{n}.wav", np.concatenate([np.zeros(8000), a, np.zeros(16000)]), 16000, subtype="PCM_16")
    model = Path.home() / ".cache/hyperframes/whisper/models/ggml-small.en.bin"
    subprocess.run([shutil.which("whisper-cli"), "-m", str(model), "-t", "8", "-ac", "640", "-bs", "1", "-bo", "1", "-otxt", "-np", "-nt", *[str(d / f"{n}.wav") for n in sounds]], capture_output=True, check=True)
    return {n: " ".join((d / f"{n}.wav.txt").read_text(encoding="utf-8").split()) for n in sounds}
if __name__ == "__main__":
    all_ = []
    clips = {n: load(n) for n in sys.argv[1:] or [n for n in TEXT if n != "News1"]}; heard = hear(clips)
    for name, a in clips.items():
        h = heard[name]; w = words(TEXT[name]); k = right(w, words(h)); all_.append((k, len(w)))
        print(f"{name:15} {k:4.0%} {len(w) / (len(a) / 16000):4.1f} w/s {loud(a):6.1f} dB" + ("" if k > 0.99 else "   heard: " + h), flush=True)
    if not sys.argv[1:]:  # Lily over the match, at the two volumes the TV really has
        tv = load("TvMatch")
        for label, voice, volume in (("TV loud", "LilyStoryLost", 0.85), ("TV low", "LilyStory", 0.05)):
            a = load(voice); h = hear({"mix": a + tv[: len(a)] * volume})["mix"]
            print(f"{label:15} {right(words(TEXT['LilyStory']), words(h)):4.0%}   heard: {h}")
        all_ = [x for x, n in zip(all_, clips) if n not in ("MayaLost", "BenLost", "AnnaLost")]  # these are not words
    print(f"all words {sum(k * n for k, n in all_) / sum(n for _, n in all_):.1%}")
