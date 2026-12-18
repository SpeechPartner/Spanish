#!/usr/bin/env python3
# 6.5: onderwerp Bedanken vóór Afscheid (voor apps waar patch-onderwerpen.py al in zit).
import sys, os, shutil
D = sys.argv[1]; HIER = os.path.dirname(os.path.abspath(__file__))
def vervang(pad, oud, nieuw):
    t = open(pad, encoding="utf8").read()
    if nieuw in t and oud not in t: return
    if t.count(oud) != 1: sys.exit("patch-bedanken: %s: %r %d keer" % (pad, oud, t.count(oud)))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))
shutil.copy(os.path.join(HIER, "gesprek-onderwerpen.js"), os.path.join(D, "js", "gesprek-onderwerpen.js"))
A = os.path.join(D, "js", "app.js")
for a, b in [("Hier, Afscheid)", "Hier, Bedanken, Afscheid)"), ("Here, Goodbye)", "Here, Thanks, Goodbye)"), ("Hier, Abschied)", "Hier, Danken, Abschied)"), ("Ici, Au revoir)", "Ici, Merci, Au revoir)")]:
    vervang(A, a, b)
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    vervang(ES, "Hier, Afscheid)", "Hier, Bedanken, Afscheid)"); vervang(ES, "Aquí, Despedida)", "Aquí, Gracias, Despedida)")
C = os.path.join(D, "css", "app.css")
vervang(C, ".gond-knop { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 3px 1px;", ".gond-knop { display: flex; flex-direction: column; align-items: center; gap: 1px; padding: 2px 1px;")
vervang(C, ".gond-ico { font-size: 16px;", ".gond-ico { font-size: 15px;")
vervang(C, ".gond-naam { font-size: 10px;", ".gond-naam { font-size: 9.5px; letter-spacing: -0.2px;")
print("patch-bedanken: klaar")
