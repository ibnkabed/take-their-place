"""Stage 7: the poses to measure and the right answer for each, written before anything is measured.

It knows where things stand in each scene and what the condition takes away. It does not read or run the Lens's code.
Answers in the narrow band between "gone" and "there" are left out here, beforehand, never afterwards.
    python -I expected.py     writes expected.json (the answers) and ../take-their-place/Assets/Tests/Poses.ts (the poses only)
"""
import json, math
from pathlib import Path

HERE = Path(__file__).parent
poses, answers = {}, {}

def pose(scene, name, **how):
    poses.setdefault(scene, []).append({"name": name, **how})

def answer(scene, name, item, there):
    answers.setdefault(scene, {}).setdefault(name, {})[item] = there

# Dinner, stroke: the left half of the plate, as the wearer faces it, is not there. True = the food is seen.
FOODS = {"Corn0": (18, 7.2), "Broccoli1": (66, 7.8), "Carrot2": (-30, 8.2), "Tomato3": (-68, 7.6),
         "Chicken4": (186, 5), "Corn5": (118, 8), "Tomato6": (150, 9.4), "Broccoli7": (238, 7.8)}
for look in (0, -15, 15):
    for turn in range(0, 360, 45):
        name = f"look {look} turn {turn}"
        pose("dinner", name, look=[look, -32, -55], turn=turn)
        yaw = math.atan2(look, 55); f = math.radians(turn)
        for food, (deg, r) in FOODS.items():
            a = math.radians(deg); x, z = math.cos(a) * r, -math.sin(a) * r
            x, z = x * math.cos(f) + z * math.sin(f), -x * math.sin(f) + z * math.cos(f)
            side = x * math.cos(yaw) + z * math.sin(yaw)
            # With the head turned the edge may lie up to 5 cm off the middle: that strip is not judged.
            if abs(side) >= (1.5 if look == 0 else 6.5):
                answer("dinner", name, food, side > 0)

# Photos, macular degeneration: the face looked straight at is lost, the others are not. True = the face is seen.
FACES = {"Boy": (-11.5, 6 + 0.07 * 23.75), "Aunt": (11.5, 6 + 0.12 * 23.75), "Nora": (-11.5, -21 + 0.125 * 23.75), "Grandpa": (11.5, -21 + 0.05 * 23.75)}
spots = [(x, y) for y in (16, 8, -6, -18, -30) for x in (-22, -11.5, 0, 11.5, 22)]
for x, y in spots:
    name = f"look {x} {y}"
    pose("photos", name, look=[x, y, -112])
    for face, (fx, fy) in FACES.items():
        d = math.hypot(x - fx, y - fy)
        if d <= 6 or d >= 10:
            answer("photos", name, face, d >= 10)

# Tea, Parkinson's: the shaking hand spills from the ordinary cup, not from the steady one. True = there is spilt tea.
for path in ("straight", "slow", "round"):
    pose("tea", path)
    answer("tea", path, "before", False); answer("tea", path, "one handle", True); answer("tea", path, "two handles", False)

# TV, hearing loss: her words arrive only with the TV low and the wearer facing her (16 degrees left). True = understood.
for loud, yaws in ((True, (-16, 0, 20, -40)), (False, (20, 0, -40, -16))):
    for yaw in yaws:
        name = f"{'loud' if loud else 'low'} yaw {yaw}"
        pose("tv", name, loud=loud, look=[round(128 * math.tan(math.radians(yaw)), 2), -22, -128])
        answer("tv", name, "words", not loud and yaw == -16)

# Family, aphasia: what they ask cannot be understood until one person says it with the picture. True = understood.
for name, there in (("Maya, all talking", False), ("Ben, all talking", False), ("Maya, with the card", True), ("Maya, after the answer", True)):
    pose("family", name); answer("family", name, "words", there)

# Hallway, dementia: the rug looks like a hole until it is touched. True = a hole is seen.
for touched in (False, True):
    for x in (-60, -25, 0, 25, 60):
        name = f"{'after' if touched else 'before'} look {x}"
        pose("hall", name, touched=touched, look=[x, -40, -150])
        answer("hall", name, "hole", not touched)

# Living room, glaucoma: only what is ahead is seen; at the end the sides come back. True = it is seen.
# From right to left, so that the scene does not move on while it is measured.
SIDES = {"Ball": math.degrees(math.atan2(-46, 220)), "Noah": math.degrees(math.atan2(42, 205))}
for back in (False, True):
    for i, yaw in enumerate(range(32, -33, -4) if not back else range(24, -25, -12)):
        name = f"{'end' if back else 'yaw'} {yaw}"
        pose("living", name, back=back, look=[round(200 * math.tan(math.radians(yaw)), 2), -60 if i % 2 else -25, -200])
        for item, at in SIDES.items():
            off = abs(yaw - at)
            if back or off <= 5 or off >= 9:
                answer("living", name, item, back or off <= 5)

(HERE / "expected.json").write_text(json.dumps(answers, indent=1), encoding="utf-8")
(HERE / "../take-their-place/Assets/Tests/Poses.ts").write_text(
    "/** Written by measure/expected.py: only where to look and what to do. The right answers are not here. */\n"
    "export type Pose = { name: string; look?: number[]; turn?: number; loud?: boolean; touched?: boolean; back?: boolean };\n"
    "export const POSES: { [scene: string]: Pose[] } = " + json.dumps(poses) + ";\n", encoding="utf-8", newline="\n")
for scene, a in answers.items():
    print(scene, len(poses[scene]), "poses", sum(map(len, a.values())), "answers")
print("total", sum(len(v) for a in answers.values() for v in a.values()))
