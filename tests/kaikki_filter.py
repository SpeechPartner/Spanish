# Leest kaikki-JSONL van stdin; houdt alleen woorden uit de app-woordenlijst; schrijft compacte regels.
import sys, json
lang, pos = sys.argv[1], sys.argv[2]
W = sys.argv[3] if len(sys.argv) > 3 else "/tmp/kaikki"
want = set(open(f"{W}/woorden-{lang}.txt").read().split("\n"))
out = open(f"{W}/uit/{lang}-{pos}.jsonl", "w")
n = k = 0
for line in sys.stdin:
    n += 1
    try: e = json.loads(line)
    except Exception: continue
    w = e.get("word", "")
    if w.lower() not in want: continue
    k += 1
    r = {"w": w, "pos": e.get("pos"), "forms": [{"f": f.get("form"), "t": f.get("tags", [])} for f in e.get("forms", [])][:400],
         "head": [h.get("expansion", "") for h in e.get("head_templates", [])][:2],
         "tags": sorted({t for s in e.get("senses", []) for t in s.get("tags", [])})[:20],
         "gl": [g for s in e.get("senses", [])[:4] for g in s.get("glosses", [])[:1]]}
    out.write(json.dumps(r, ensure_ascii=False) + "\n")
print(lang, pos, n, "->", k, file=sys.stderr)
