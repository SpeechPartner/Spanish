#!/usr/bin/env python3
# Versie 6.9: drie kleine wijzigingen.
# 1. Info: de webshop staat maar één keer (bovenaan); de dubbele knop onderaan is weg.
# 2. Info: 🌍 Alle talen staat bovenaan naast Webshop en Instellingen (niet meer onderaan).
# 3. Instellingen: de natuurlijke stem staat maar één keer. In "Klaar voor offline" bij Instellingen staat geen tweede
#    vinkje voor de stem meer (het eigen vinkje staat er vlak boven). In de introductie blijft de stem in het blok staan.
# Gebruik: python3 patch-info-stem.py <map van de app>
import sys, os
D = sys.argv[1]
def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read(); k = t.count(oud)
    if k != n: sys.exit("patch-info-stem: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:80]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))
A = os.path.join(D, "js", "app.js")
if "info-alletalen" in open(A, encoding="utf8").read(): sys.exit("patch-info-stem: al gedaan")
vervang(A, '''    ir.appendChild(btn("⚙ " + L(m("Instellingen", "Settings", "Einstellungen", "Réglages")), "tegel", function (e) { e.stopPropagation(); var sb = document.getElementById("setBtn"); if (sb) sb.click(); }));
    w.appendChild(ir);''', '''    ir.appendChild(btn("⚙ " + L(m("Instellingen", "Settings", "Einstellungen", "Réglages")), "tegel", function (e) { e.stopPropagation(); var sb = document.getElementById("setBtn"); if (sb) sb.click(); }));
    ir.appendChild(btn("🌍 " + L(m("Alle talen", "All languages", "Alle Sprachen", "Toutes les langues")), "tegel hub-terug info-alletalen", function () { location.href = HUB_URL; }));
    w.appendChild(ir);''')
vervang(A, '''    // Introductie opnieuw en de webshop
    var ex = el("div", "card");
    ex.appendChild(btn(L(m("Introductie opnieuw bekijken", "Watch the introduction again", "Einführung noch einmal ansehen", "Revoir l'introduction")), "small", function () { introStart(); }));
    ex.appendChild(btn("🌍 " + L(m("Alle talen", "All languages", "Alle Sprachen", "Toutes les langues")), "small hub-terug", function () { location.href = HUB_URL; }));
    ex.appendChild(btn("🛍 " + T("Webshop"), "small", function () { go("shop"); }));
    w.appendChild(ex);''', '''    // Introductie opnieuw (webshop en Alle talen staan bovenaan)
    var ex = el("div", "card");
    ex.appendChild(btn(L(m("Introductie opnieuw bekijken", "Watch the introduction again", "Einführung noch einmal ansehen", "Revoir l'introduction")), "small", function () { introStart(); }));
    w.appendChild(ex);''')
vervang(A, '''  function offlineDelen() {''', '''  function offlineDelen(zonderStem) {''')
vervang(A, '''    if (window.PiperTTS && PiperTTS.prepare) d.push({ id: "stem",''', '''    if (!zonderStem && window.PiperTTS && PiperTTS.prepare) d.push({ id: "stem",''')
vervang(A, '''    var w = el("div", "offline-blok"), delen = offlineDelen(), keuze = {};''', '''    var w = el("div", "offline-blok"), delen = offlineDelen(!inIntro), keuze = {};   // bij Instellingen staat de stem al als eigen vinkje''')
# Hulptekst bij Instellingen: Klaar voor offline zonder de stem
OUD = ("Klaar voor offline: zet in één keer alles klaar om zonder internet te werken (spraak verstaan, automatische vertaling en eventueel de natuurlijke stem).",
       "Ready for offline: set up everything at once to work without internet (speech recognition, automatic translation and optionally the natural voice).",
       "Bereit für offline: Richte alles auf einmal ein, um ohne Internet zu arbeiten (Spracherkennung, automatische Übersetzung und auf Wunsch die natürliche Stimme).",
       "Prêt pour le hors-ligne : prépare tout en une fois pour travailler sans internet (reconnaissance vocale, traduction automatique et, si tu veux, la voix naturelle).")
NIEUW = ("Klaar voor offline: zet in één keer alles klaar om zonder internet te werken (spraak verstaan en automatische vertaling). De natuurlijke stem zet je aan met het eigen vinkje erboven.",
         "Ready for offline: set up everything at once to work without internet (speech recognition and automatic translation). You turn on the natural voice with its own checkbox above.",
         "Bereit für offline: Richte alles auf einmal ein, um ohne Internet zu arbeiten (Spracherkennung und automatische Übersetzung). Die natürliche Stimme schaltest du mit ihrem eigenen Häkchen darüber ein.",
         "Prêt pour le hors-ligne : prépare tout en une fois pour travailler sans internet (reconnaissance vocale et traduction automatique). Tu actives la voix naturelle avec sa propre case juste au-dessus.")
for o, n in zip(OUD, NIEUW): vervang(A, o, n)
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    vervang(ES, OUD[0], NIEUW[0])
    vervang(ES, "(reconocimiento de voz, traducción automática y, si quieres, la voz natural).", "(reconocimiento de voz y traducción automática). La voz natural la activas con su propia casilla justo encima.")
print("patch-info-stem: klaar")
