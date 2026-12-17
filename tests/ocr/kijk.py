# Maakt overzichtsbladen met kleine voorbeelden per Commons-categorie, om de juiste foto te kiezen
import json, os, sys, io, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import maak_testset as m
from PIL import Image, ImageDraw
cats = sys.argv[1:]
uit = os.path.join(m.HIER, "kijk"); os.makedirs(uit, exist_ok=True)
for cat in cats:
    params = {"action": "query", "format": "json", "generator": "categorymembers", "gcmtitle": "Category:" + cat,
              "gcmtype": "file", "gcmlimit": 60, "prop": "imageinfo", "iiprop": "url|size|mime", "iiurlwidth": 330}
    d = m.wiki_json(params)
    ps = [p for p in sorted((d.get("query") or {}).get("pages", {}).values(), key=lambda p: p["title"]) if p.get("imageinfo") and p["imageinfo"][0].get("mime") in ("image/jpeg", "image/png") and p["imageinfo"][0]["width"] >= 600][:30]
    sheet = Image.new("RGB", (6 * 340, ((len(ps) + 5) // 6) * 300 or 300), "white"); dr = ImageDraw.Draw(sheet); idx = {}
    for i, p in enumerate(ps):
        try:
            im = Image.open(io.BytesIO(m.haal(p["imageinfo"][0]["thumburl"], tussen=0.3))).convert("RGB"); im.thumbnail((330, 270))
        except Exception as e:
            continue
        x, y = (i % 6) * 340, (i // 6) * 300
        sheet.paste(im, (x, y + 25)); dr.rectangle([x, y, x + 40, y + 22], fill="yellow"); dr.text((x + 5, y + 5), str(i), fill="black")
        idx[i] = p["title"]
    naam = cat.replace(" ", "_")
    sheet.save(os.path.join(uit, naam + ".jpg"), quality=80)
    json.dump(idx, open(os.path.join(uit, naam + ".json"), "w"), ensure_ascii=False, indent=0)
    print(cat, len(idx))
