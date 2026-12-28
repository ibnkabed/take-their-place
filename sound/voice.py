"""Every spoken line of the seven scenes, made on this PC with Kokoro (Apache-2.0). Invented people, no real voice.
python -I voice.py [name ...]   writes take-their-place/Assets/Sounds/<name>.wav and prints the lengths."""
import sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
M = Path.home() / ".cache/hyperframes/tts"
OUT = Path(__file__).resolve().parent.parent / "take-their-place/Assets/Sounds"
NARRATOR, ELENA = "af_heart", "bf_emma"
THEO, WALTER, LILY, MAYA, BEN, ANNA = "am_puck", "bm_george", "af_nova", "af_bella", "am_michael", "bf_isabella"
NOAH = "af_sky"  # a small boy: the same voice, a little higher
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
    # 2. Macular degeneration: the photo wall. Theo is the grandson.
    "WhosLaughing": (THEO, 1.0, "Grandma, who is the one in the red scarf? Look at her face."),
    "DontYouKnow": (THEO, 0.95, "Don't you know her, Grandma?"),
    "BesideFace": (NARRATOR, 0.9, "Each face goes when you look at it. Look just beside the red scarf."),
    "ThereSheIs": (NARRATOR, 0.88, "There she is. Your daughter, Nora."),
    "MacularWhat": (NARRATOR, 0.92, "With macular degeneration, it may be like this. What you look straight at is what you lose."),
    "MacularHelp": (NARRATOR, 0.92, "Say your name when you come in. Give them time to look beside you."),
    # 3. Parkinson's: tea for a guest.
    "TeaPlease": (WALTER, 0.95, "I'd love a cup of tea, if you're pouring."),
    "OnlyTea": (WALTER, 0.9, "Don't worry about it. It's only tea."),
    "TwoHandles": (NARRATOR, 0.92, "Try again, with the cup that has two handles."),
    "Lovely": (WALTER, 0.92, "Lovely. Thank you."),
    "ParkinsonWhat": (NARRATOR, 0.92, "With Parkinson's, it may be like this. Your hand shakes, and you cannot tell it to stop."),
    "ParkinsonHelp": (NARRATOR, 0.92, "A cup with two handles, not too full. And no hurry."),
    # 4. Hearing loss: Samuel, 74, and Lily.
    "LilyStory": (LILY, 1.0, "Grandpa! Today I read my story to the whole class, and everybody clapped!"),
    "LilyAsk": (LILY, 1.0, "Grandpa? Did you hear me?"),
    "TurnDown": (NARRATOR, 0.92, "Her words are lost. Turn the TV down, then turn to her."),
    "HearingWhat": (NARRATOR, 0.92, "With hearing loss, it may be like this. You hear the voice, and not the words."),
    "HearingHelp": (NARRATOR, 0.92, "Turn the TV down. Face them, then speak."),
    "News1": (BEN, 1.1, "And they are coming forward again, down the left side, he looks up, plays it long, and it is headed away, but only as far as the edge of the box, what a chance that was, still nothing between these two sides."),
    # 5. Aphasia: the family. The words are not words.
    "MayaLost": (MAYA, 1.05, "Mum, do you blenter the sorvel now, or shall we gremmet after the pallow?"),
    "BenLost": (BEN, 1.1, "She dorn't prennel it. Mum! The sorvel! Now, or after the pallow?"),
    "AnnaLost": (ANNA, 1.1, "Oh, just marrick her the one she quellers."),
    "NoWords": (NARRATOR, 0.9, "They are waiting for you. Touch the card on the table."),
    "TeaMum": (MAYA, 0.8, "Tea, Mum?"),
    "TeaGood": (MAYA, 0.85, "Tea it is."),
    "AphasiaWhat": (NARRATOR, 0.92, "With aphasia, it may be like this. The words arrive, and their meaning does not. You are still you."),
    "AphasiaHelp": (NARRATOR, 0.92, "One person speaks. Short sentences. Show a picture."),
    # 6. Dementia: the hallway.
    "LunchReady": (ELENA, 0.95, "Lunch is ready, Dad. Come on through."),
    "WhyStop": (ELENA, 0.92, "Dad? Why have you stopped?"),
    "TouchDark": (NARRATOR, 0.9, "There is a hole in the floor. Touch its edge."),
    "OnlyRug": (NARRATOR, 0.88, "It was only a rug."),
    "DementiaWhat": (NARRATOR, 0.92, "With dementia, it may be like this. A dark rug can look like a hole."),
    "DementiaHelp": (NARRATOR, 0.92, "Take up dark rugs. Keep the floor one plain colour."),
    # 7. Glaucoma: the living room. Noah is the grandson.
    "SeeMyBall": (NOAH, 0.85, "Grandma, can you see my ball?"),
    "RightThere": (NOAH, 0.85, "It's right there, on the carpet!"),
    "NothingMissing": (NARRATOR, 0.9, "Nothing looks missing. Turn your head slowly to the left."),
    "ThereItIs": (NARRATOR, 0.88, "There it is."),
    "OverHere": (NOAH, 0.85, "And I'm over here, Grandma!"),
    "OtherSide": (NARRATOR, 0.9, "He came from the other side. Turn slowly to the right."),
    "DidntYouSee": (NOAH, 0.85, "Didn't you see me?"),
    "HereWholeTime": (NARRATOR, 0.88, "Look ahead again. They were here the whole time."),
    "GlaucomaWhat": (NARRATOR, 0.92, "With glaucoma, it may be like this. The sides go, and nothing tells you."),
    "GlaucomaHelp": (NARRATOR, 0.92, "Keep the floor clear. Say you are there as you come near."),
}
k = Kokoro(str(M / "models/kokoro-v1.0.onnx"), str(M / "voices/voices-v1.0.bin"))
for name, (voice, speed, text) in LINES.items():
    if sys.argv[1:] and name not in sys.argv[1:]: continue
    a, r = k.create(text, voice=voice, speed=speed, lang="en-gb" if voice[0] == "b" else "en-us")
    if voice == NOAH:
        a = np.interp(np.arange(0, len(a) - 1, 1.16), np.arange(len(a)), a)
    on = np.where(np.abs(a) > 0.01)[0]
    a = a[max(0, on[0] - r // 25): on[-1] + r // 8]
    a = a / np.abs(a).max() * 0.8
    sf.write(OUT / f"{name}.wav", a, r, subtype="PCM_16")
    print(name, round(len(a) / r, 2))
    if name in ("LilyStory", "LilyAsk"):  # the same words as they reach a tired ear: the high sounds are gone
        F = np.fft.rfft(a); f = np.fft.rfftfreq(len(a), 1 / r)
        F *= 1 / (1 + (f / 420) ** 6)
        b = np.fft.irfft(F, len(a)); sf.write(OUT / f"{name}Lost.wav", b / np.abs(b).max() * 0.35, r, subtype="PCM_16")
