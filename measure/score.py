"""Compares what the running Lens showed (measured.json) with the answers saved beforehand (expected.json).

    python -I score.py <Lens Studio log>     takes the last measurement of each scene out of the log, then scores it
The simplest alternative is a fixed picture or film, which cannot follow the wearer. It is given its best case:
for each thing, whichever single answer is right most often.
"""
import json, re, sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).parent
kept = HERE / "measured.json"
got = json.loads(kept.read_text(encoding="utf-8")) if kept.exists() else {}
if sys.argv[1:]:
    run = {}
    for line in open(sys.argv[1], encoding="utf-8", errors="replace"):
        if m := re.search(r"MEASURE (start (\w+)|done (\w+)|\{.*\})", line):
            if m[2]: run[m[2]] = {}
            elif m[3]: got.setdefault(m[3], {}).update(run.pop(m[3]))
            else:
                one = json.loads(m[1]); run.setdefault(one["scene"], {}).setdefault(one["pose"], {})[one["item"]] = one["there"]
    kept.write_text(json.dumps(got, indent=1, sort_keys=True), encoding="utf-8")

all_ = [0, 0, 0]
for scene, poses in json.loads((HERE / "expected.json").read_text(encoding="utf-8")).items():
    if scene not in got:
        print(f"{scene:8} not measured")
        continue
    right = total = 0
    by_item = {}
    for pose, items in poses.items():
        for item, want in items.items():
            total += 1; by_item.setdefault(item, Counter())[want] += 1
            seen = got.get(scene, {}).get(pose, {}).get(item)
            if seen == want: right += 1
            else: print(f"   wrong  {scene} | {pose} | {item}: wanted {want}, got {seen}")
    fixed = sum(max(c.values()) for c in by_item.values())
    print(f"{scene:8} {right:3}/{total:<3} {right/total:6.1%}   fixed picture {fixed:3}/{total:<3} {fixed/total:6.1%}")
    all_ = [all_[0] + right, all_[1] + fixed, all_[2] + total]
print(f"{'all':8} {all_[0]:3}/{all_[2]:<3} {all_[0]/all_[2]:6.1%}   fixed picture {all_[1]:3}/{all_[2]:<3} {all_[1]/all_[2]:6.1%}")
