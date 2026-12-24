#!/usr/bin/env python3
"""Check the Bangla text in data/bn against the English source in data.
Reports missing entries, lists of the wrong length, and `code` that was
changed or dropped in translation. Run from anywhere:  python3 tools/check_bn.py
"""
import json, pathlib, re, sys

DATA = pathlib.Path(__file__).resolve().parent.parent / "data"
load = lambda p: json.loads((DATA / p).read_text(encoding="utf-8"))
problems = []
# English on purpose: ids, keys used for progress and links, code, term names.
SKIP = {"id", "trackId", "module", "lesson", "topic", "category", "difficulty", "kind", "minutes", "code", "codeLang",
        "lang", "correctAnswer", "starter", "solution", "tests", "input", "output", "scope", "count", "passPercent"}
spans = lambda s: sorted(set(re.findall(r"`([^`\n]+)`", re.sub(r"```.*?```", "", s, flags=re.S))))
fences = lambda s: re.findall(r"```.*?```", s, flags=re.S)


def check(en, bn, where):
    if bn is None:
        if isinstance(en, (dict, list)):
            problems.append(f"{where}: missing")
        return  # a null string means "same as English"
    if type(en) is not type(bn):
        problems.append(f"{where}: expected {type(en).__name__}")
    elif isinstance(en, dict):
        for k in bn.keys() - en.keys():
            problems.append(f"{where}.{k}: not in the English source")
        for k in en.keys() & bn.keys():
            check(en[k], bn[k], f"{where}.{k}")
    elif isinstance(en, list):
        if len(en) != len(bn):
            problems.append(f"{where}: {len(bn)} items, English has {len(en)}")
        for i, (a, b) in enumerate(zip(en, bn)):
            check(a, b, f"{where}[{i}]")
    elif isinstance(en, str):
        if spans(en) != spans(bn):
            problems.append(f"{where}: `code` differs: {set(spans(en)) ^ set(spans(bn))}")
        if fences(en) != fences(bn):
            problems.append(f"{where}: code block differs")


def entry(en, bn, where, optional=()):
    if bn is None:
        problems.append(f"{where}: not translated")
        return
    for k, v in en.items():
        if k not in SKIP and k not in optional and k not in bn:
            problems.append(f"{where}.{k}: not translated")
    check(en, bn, where)


def by_id(path, optional=()):
    bn = load(f"bn/{path}")
    en = {x["id"]: x for x in load(path)}
    for i in bn.keys() - en.keys():
        problems.append(f"{path} {i}: not in the English source")
    for i, x in en.items():
        entry(x, bn.get(i), f"{path} {i}", optional)


track = next(t for t in load("tracks.json")["tracks"] if t["status"] == "active")
for m in track["modules"]:
    en, bn = load(f"modules/{m}.json"), load(f"bn/modules/{m}.json")
    lessons, bn_lessons = en.pop("lessons"), bn.pop("lessons")
    entry(en, bn, m, {"title"})
    for l in lessons:
        entry(l, bn_lessons.get(l["id"]), f"{m} {l['id']}")
    by_id(f"questions/{m}.json", {"options"})
by_id("logic.json", {"options"})
by_id("coding.json", {"examples"})
by_id("exams.json", {"title"})

print("\n".join(problems) or "Bangla content matches the English source.")
sys.exit(bool(problems))
