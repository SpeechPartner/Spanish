#!/usr/bin/env python3
# Stap 0 "Eerst de basis" voor de apps Duits, Frans, Engels en Nederlands: maakt js/lp-basis.js uit talen/<taal>.txt
# en zet de hulptekst over stap 0 erbij (zonder Spaanse voorbeelden, want content.js is voor de vier apps gelijk).
# Gebruik: python3 patch-basis-talen.py <map van de app>   (na patch-basis.py; niet voor de Spaanse app)
import sys, os, json, re
D = sys.argv[1]; HIER = os.path.dirname(os.path.abspath(__file__))
T = re.search(r'var DOEL = "(\w+)"', open(os.path.join(D, "js", "doel.js"), encoding="utf8").read()).group(1)
L5 = ["nl", "en", "de", "fr", "es"]
def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read(); k = t.count(oud)
    if k != n: sys.exit("patch-basis-talen: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))

W, B, cur, fout = {}, {}, None, []
for nr, regel in enumerate(open(os.path.join(HIER, "talen", T + ".txt"), encoding="utf8"), 1):
    regel = regel.rstrip("\n")
    if not regel or regel.startswith("#"): continue
    d = regel.split("|")
    if d[0] == "W":
        if len(d) != 7: fout.append("%d: W heeft %d velden" % (nr, len(d))); continue
        o = dict(zip(L5, d[2:]))
        o[T] = o["nl"] if T != "nl" else o["en"]          # uitleg in de doeltaal zelf wordt niet getoond
        if d[1] in W: fout.append("%d: dubbel stukje %s" % (nr, d[1]))
        W[d[1]] = o
    elif d[0] == "Z":
        cur = d[1]; B[cur] = {"r": [int(x) for x in d[2].split(",") if x.strip()], "z": []}
    elif d[0] == "S":
        if len(d) != 8: fout.append("%d: S heeft %d velden" % (nr, len(d))); continue
        o = dict(zip(L5, d[2:7])); o[T] = d[1]
        stukjes = d[7].split("+")
        for s in stukjes:
            if s not in W and not re.match(r"^[A-Z][a-z]+\.?$", s): fout.append("%d: stukje zonder uitleg: %s" % (nr, s))
            kaal = lambda x: re.sub(r"[¡!¿?,.]", "", x).strip()
            if kaal(s) not in kaal(d[1]): fout.append("%d: stukje niet in de zin: %s" % (nr, s))
        B[cur]["z"].append([d[1], o, "|".join(stukjes)])
    else: fout.append("%d: onbekende regel" % nr)
for k, o in list(W.items()) + [(z[0], z[1]) for b in B.values() for z in b["z"]]:
    for l in L5:
        if not o.get(l) or o[l] == "-": fout.append("leeg: %s %s" % (k, l))
if fout: sys.exit("patch-basis-talen (%s):\n  " % T + "\n  ".join(fout))

js = ("// Stap 0 \"Eerst de basis\" per gespreksonderwerp (Leren), voor de app in het %s. Gemaakt met\n"
      "// tests/indeling/basis/patch-basis-talen.py uit talen/%s.txt. Zelfde opbouw als in de Spaanse app:\n"
      "// LP_BASIS_W = stukje -> betekenis; LP_BASIS = per onderwerp de regels (nummers in RULES) en de zinnen.\n"
      "var LP_BASIS_W = %s;\nvar LP_BASIS = %s;\n") % ({"de": "Duits", "fr": "Frans", "en": "Engels", "nl": "Nederlands"}[T], T,
      json.dumps(W, ensure_ascii=False, indent=0), json.dumps(B, ensure_ascii=False, indent=0))
nieuw = not os.path.exists(os.path.join(D, "js", "lp-basis.js"))
open(os.path.join(D, "js", "lp-basis.js"), "w", encoding="utf8").write(js)
if nieuw:
    vervang(os.path.join(D, "index.html"), '<script src="js/gesprek-onderwerpen.js"></script>', '<script src="js/gesprek-onderwerpen.js"></script>\n<script src="js/lp-basis.js"></script>')
    vervang(os.path.join(D, "sw.js"), '  "./js/gesprek-onderwerpen.js",', '  "./js/gesprek-onderwerpen.js",\n  "./js/lp-basis.js",')
    # hulpteksten (zonder Spaanse voorbeelden)
    TAB = 'm("Is een onderwerp nog te moeilijk? Kies boven stap 1 de stap 0 Eerst de basis: de kortste zinnen voor dat gesprek, woord voor woord uitgelegd, met de taalregels voor dat gesprek en een korte check.", "Is a topic still too hard? Above step 1, choose step 0 The basics first: the shortest sentences for that conversation, explained word by word, with the language rules for that conversation and a quick check.", "Ist ein Thema noch zu schwer? Wähle über Schritt 1 den Schritt 0 Erst die Grundlagen: die kürzesten Sätze für dieses Gespräch, Wort für Wort erklärt, mit den Sprachregeln für dieses Gespräch und einer kurzen Prüfung.", "Un thème est encore trop difficile ? Au-dessus de l\'étape 1, choisis l\'étape 0 D\'abord les bases : les phrases les plus courtes pour cette conversation, expliquées mot à mot, avec les règles pour cette conversation et une petite vérification.")'
    HELP = 'm("Stap 0, Eerst de basis: is een onderwerp nog te moeilijk, begin dan hier. Je krijgt de kortste zinnen voor dat gesprek, woord voor woord uitgelegd en om te beluisteren, met de taalregels die erbij horen en een korte check.", "Step 0, The basics first: if a topic is still too hard, start here. You get the shortest sentences for that conversation, explained word by word and to listen to, with the matching language rules and a quick check.", "Schritt 0, Erst die Grundlagen: Ist ein Thema noch zu schwer, fang hier an. Du bekommst die kürzesten Sätze für dieses Gespräch, Wort für Wort erklärt und zum Anhören, mit den passenden Sprachregeln und einer kurzen Prüfung.", "Étape 0, D\'abord les bases : si un thème est encore trop difficile, commence ici. Tu reçois les phrases les plus courtes pour cette conversation, expliquées mot à mot et à écouter, avec les règles qui vont avec et une petite vérification.")'
    A = os.path.join(D, "js", "app.js"); C = os.path.join(D, "js", "content.js")
    if TAB.split('", "')[0] not in open(A, encoding="utf8").read():
        vervang(A, '''          m("Met de knop linksboven ga je terug naar het onderwerp.", "Use the button at the top left to go back to the topic.", "Mit der Taste oben links gehst du zurück zum Thema.", "Le bouton en haut à gauche te ramène au thème.")] },''',
                '''          m("Met de knop linksboven ga je terug naar het onderwerp.", "Use the button at the top left to go back to the topic.", "Mit der Taste oben links gehst du zurück zum Thema.", "Le bouton en haut à gauche te ramène au thème."),
          ''' + TAB + '''] },''')
    if HELP.split('", "')[0] not in open(C, encoding="utf8").read():
        vervang(C, '''    m("Bij elke stap zie je hoe ver je bent en ongeveer hoe lang het duurt.''', '''    ''' + HELP + ''',
    m("Bij elke stap zie je hoe ver je bent en ongeveer hoe lang het duurt.''')
    ES = os.path.join(D, "js", "i18n-es.js")
    es = {"Is een onderwerp nog te moeilijk? Kies boven stap 1 de stap 0 Eerst de basis: de kortste zinnen voor dat gesprek, woord voor woord uitgelegd, met de taalregels voor dat gesprek en een korte check.":
          "¿Un tema todavía es demasiado difícil? Encima del paso 1, elige el paso 0 Primero lo básico: las frases más cortas para esa conversación, explicadas palabra por palabra, con las reglas de esa conversación y una comprobación rápida.",
          "Stap 0, Eerst de basis: is een onderwerp nog te moeilijk, begin dan hier. Je krijgt de kortste zinnen voor dat gesprek, woord voor woord uitgelegd en om te beluisteren, met de taalregels die erbij horen en een korte check.":
          "Paso 0, Primero lo básico: si un tema todavía es demasiado difícil, empieza aquí. Recibes las frases más cortas para esa conversación, explicadas palabra por palabra y para escuchar, con las reglas que corresponden y una comprobación rápida.",
          "Zinnen": "Frases", "Nog eens": "Otra vez", "Start": "Empezar", "Even checken": "Comprobación rápida", "Wat betekent": "Qué significa"}
    bestaand = open(ES, encoding="utf8").read(); regels = []
    for k, v in es.items():
        s = "ES_UI[" + json.dumps(k, ensure_ascii=False) + "]"
        if s not in bestaand and json.dumps(k, ensure_ascii=False) + ":" not in bestaand: regels.append(s + " = " + json.dumps(v, ensure_ascii=False) + ";")
    with open(ES, "a", encoding="utf8") as f: f.write("\n// Eerst de basis in de apps Duits, Frans, Engels en Nederlands\n" + "\n".join(regels) + "\n")
print("patch-basis-talen: %s, %d onderwerpen, %d zinnen, %d stukjes" % (T, len(B), sum(len(b["z"]) for b in B.values()), len(W)))
