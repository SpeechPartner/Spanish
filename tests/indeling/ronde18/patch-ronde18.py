#!/usr/bin/env python3
# Ronde 18 (29-12-2026): staan, liggen, zitten en hangen. Alleen een nieuwe versie van js/zinbouw.js (motor.js + plek.js).
import sys,os,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__))
if not os.path.exists(D+"/js/zinbouw.js"): sys.exit("patch-ronde18: eerst ronde 17")
f=D+"/js/app.js"; s=open(f,encoding="utf8").read(); a='      if (kapot) return { text: null, parts'; assert s.count(a)==1
if "ronde 18" not in s:
    s=s.replace(a,r'''      // ronde 18: "staat", "ligt" en "zit" zijn in het Spaans gewoon estar of hay, geen lichaamshouding
      if (/ (sta|staat|staan|lig|ligt|liggen|zit|zitten) /.test(b)) t = t.replace(/^(¿?)(No )?all[íi] est[áa]n? (?:de pie|sentad[oa]s?|tumbad[oa]s?) (?:a (?=nadie|alguien))?/i, function (h, c, no) { return c + (no ? "No hay " : "Hay "); }).replace(/(est(?:oy|ás|á|amos|án)) (?:de pie|sentad[oa]s?|tumbad[oa]s?)(?= )/i, "$1");
'''+a); open(f,"w",encoding="utf8").write(s)
shutil.copy(H+"/zinbouw.js",D+"/js/zinbouw.js"); print("patch-ronde18: klaar")
