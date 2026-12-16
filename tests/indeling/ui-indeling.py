"""Vertalingen voor de nieuwe indeling: UI-teksten (i18n.js) en Spaanse interface (ES_UI in i18n-es.js).
Gebruik: python3 ui-indeling.py <app-map>"""
import sys, json, os
d = sys.argv[1]; H = os.path.dirname(os.path.abspath(__file__))
UI = [
 ("Bewaren", "Save", "Speichern", "Enregistrer"),
 ("Tikgebaren: tik op de zijkant voor de vorige of volgende pagina, op de banner voor een ander thema, op een leeg stuk om de knoppen te verbergen",
  "Tap gestures: tap the edge for the previous or next page, the banner for another theme, an empty spot to hide the buttons",
  "Tippgesten: Tippe auf den Rand für die vorige oder nächste Seite, auf das Banner für ein anderes Thema, auf eine leere Stelle, um die Knöpfe auszublenden",
  "Gestes : touche le bord pour la page précédente ou suivante, la bannière pour un autre thème, un espace vide pour cacher les boutons"),
 ("Wat je zelf instelt. Uitleg en webshop staan bij i.", "What you set yourself. Help and the shop are under i.", "Was du selbst einstellst. Erklärungen und Webshop findest du unter i.", "Ce que tu règles toi-même. L'aide et la boutique sont dans i."),
 ("Laat de ander iets in het Spaans zeggen", "Let the other person say something in Spanish", "Lass die andere Person etwas auf Spanisch sagen", "Laisse l'autre personne dire quelque chose en espagnol"),
]
q = lambda x: json.dumps(x, ensure_ascii=False)
p = os.path.join(d, "js", "i18n.js"); s = open(p, encoding="utf8").read(); n = 0
for nl, en, de, fr in UI:
    if (q(nl) + ":") in s or ("UI[" + q(nl) + "]") in s: continue
    s = s.rstrip() + "\nUI[%s] = m(%s, %s, %s, %s);\n" % (q(nl), q(nl), q(en), q(de), q(fr)); n += 1
open(p, "w", encoding="utf8").write(s)
pe = os.path.join(d, "js", "i18n-es.js"); k = 0
if os.path.exists(pe):
    e = open(pe, encoding="utf8").read()
    for nl, es in json.load(open(os.path.join(H, "es-indeling.json"))).items():
        if (q(nl) + ":") in e or ("ES_UI[" + q(nl) + "]") in e: continue
        e = e.rstrip() + "\nES_UI[%s] = %s;\n" % (q(nl), q(es)); k += 1
    open(pe, "w", encoding="utf8").write(e)
print("ui-indeling:", n, "UI,", k, "ES_UI in", d)
