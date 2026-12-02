# Spaanse vervoegingstabellen uit Wiktionary (kaikki.org, CC BY-SA 4.0) -> data/wikt-es-ww.json
# Per infinitief: pres/pret/imp (6 personen: yo, tú, él, nosotros, vosotros, ellos), ger, pp.
import json, sys
BRON = sys.argv[1] if len(sys.argv) > 1 else "/tmp/kaikki/uit/es-verb.jsonl"
UIT = sys.argv[2] if len(sys.argv) > 2 else __import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "wikt-es-ww.json")
PERS = [("first-person", "singular"), ("second-person", "singular"), ("third-person", "singular"),
        ("first-person", "plural"), ("second-person", "plural"), ("third-person", "plural")]
TIJD = {"pres": "present", "pret": "preterite", "imp": "imperfect"}
def tabel(forms):
    t = {}
    for k, tag in TIJD.items():
        rij = []
        for pp, nn in PERS:
            kand = [f["f"] for f in forms if {"indicative", tag, pp, nn} <= set(f["t"]) and "vos-form" not in f["t"]
                    and "subjunctive" not in f["t"] and "imperfect-se" not in f["t"] and (tag != "imperfect" or "preterite" not in f["t"])]
            rij.append(kand[0] if kand else None)
        if all(rij): t[k] = rij
    g = [f["f"] for f in forms if f["t"] == ["gerund"]]
    p = [f["f"] for f in forms if {"participle", "past", "masculine", "singular"} <= set(f["t"])]
    if g: t["ger"] = g[0]
    if p: t["pp"] = p[0]
    return t
uit = {}
for regel in open(BRON, encoding="utf8"):
    d = json.loads(regel)
    w = d["w"]
    if w in uit or not d["forms"]: continue
    t = tabel(d["forms"])
    if "pres" in t and "ger" in t: uit[w] = t
json.dump(uit, open(UIT, "w"), ensure_ascii=False)
print(len(uit), "werkwoorden met tabel")
