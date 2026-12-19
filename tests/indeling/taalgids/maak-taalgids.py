#!/usr/bin/env python3
# Taalgids (101 zinnen in vijf talen, standaard en spreektaal) naar het situatieboek van de apps: js/situaties-taalgids.js.
# Bron: de drie csv-bestanden van de gebruiker (stap 2: NL/EN/ES, stap 3: EN/DE, stap 4: EN/FR), samengevoegd op ID.
# Per vraag een korte situatie: de vraag (spreektaal als andere manier) en daarna de antwoorden die erbij passen
# (in de chat voorgesteld als de ander de vraag stelt). Zinnen zonder passend antwoord staan er als losse beurt in:
# die vertaalt de app dan precies (chat en tolkmodus).
# Gebruik: python3 maak-taalgids.py <uitvoer js> [rapport.md]
import csv, json, os, re, sys
HIER = os.path.dirname(os.path.abspath(__file__))
UIT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HIER, "situaties-taalgids.js")
RAP = sys.argv[2] if len(sys.argv) > 2 else None
def lees(f): return {int(r["ID"]): r for r in csv.DictReader(open(os.path.join(HIER, f), encoding="utf-8-sig"), delimiter=";")}
A, B, C = lees("taalgids_stap2_NL_EN_ES.csv"), lees("taalgids_stap3_EN_DE.csv"), lees("taalgids_stap4_EN_FR.csv")
assert set(A) == set(B) == set(C)
Z = {}
for i in sorted(A):
    for k in ["EN_Standaard", "EN_Spreektaal"]: assert A[i][k] == B[i][k] == C[i][k], (i, k)
    Z[i] = {"cat": A[i]["Categorie"], "blok": A[i]["Gespreksblok"], "rol": A[i]["Rol"],
            "S": {"nl": A[i]["NL_Standaard"], "en": A[i]["EN_Standaard"], "es": A[i]["ES_Standaard"], "de": B[i]["DE_Standaard"], "fr": C[i]["FR_Standaard"]},
            "P": {"nl": A[i]["NL_Spreektaal"], "en": A[i]["EN_Spreektaal"], "es": A[i]["ES_Spreektaal"], "de": B[i]["DE_Spreektaal"], "fr": C[i]["FR_Spreektaal"]}}

# Correcties na controle: binnen één zin dezelfde aanspreekvorm in alle talen (je/u, tú/usted, du/Sie, tu/vous),
# en een vertaling die iets wegliet. Sleutel: (ID, register S/P, taal) -> (oud, nieuw)
FIX = {
    (2, "P", "es"): ("Se te ve muy cansado. ¿Te puedo echar una mano con algo?", "Se le ve muy cansado. ¿Le puedo echar una mano con algo?"),
    (3, "S", "de"): ("Benötigen Sie bei etwas Hilfe?", "Brauchst du bei etwas Hilfe?"),
    (16, "S", "nl"): ("Aangenaam kennis te maken. Ik ben hier zojuist komen wonen.", "Aangenaam kennis te maken. Ik ben hier net komen wonen voor een nieuwe start."),
    (48, "S", "nl"): ("Zou je mij willen waarschuwen wanneer wij bij het museum aankomen?", "Zou u mij willen waarschuwen wanneer wij bij het museum aankomen?"),
    (49, "P", "fr"): ("Allez tout droit jusqu'au feu et tournez à gauche.", "Va tout droit jusqu'au feu et tourne à gauche."),
    (60, "S", "nl"): ("Wat voor beroep oefen je uit?", "Wat voor beroep oefent u uit?"),
    (60, "S", "es"): ("¿Cuál es tu profesión?", "¿Cuál es su profesión?"),
    (66, "P", "nl"): ("Kun je iets vertellen over je werkervaring en waarom je hier wilt werken?", "Kunt u iets vertellen over uw werkervaring en waarom u hier wilt werken?"),
    (66, "P", "es"): ("¿Nos puedes contar un poco tu experiencia y por qué quieres trabajar aquí?", "¿Nos puede contar un poco su experiencia y por qué quiere trabajar aquí?"),
    (71, "P", "nl"): ("Bedankt voor het fijne gesprek, we laten je voor vrijdag iets weten.", "Bedankt voor het fijne gesprek, we laten u voor vrijdag iets weten."),
    (71, "P", "es"): ("Gracias por la charla, te decimos algo antes del viernes.", "Gracias por la charla, le decimos algo antes del viernes."),
    (76, "P", "es"): ("Uso un 42 de pie, ¿puede mirar si os quedan en almacén?", "Uso un 42 de pie, ¿puede mirar si quedan en el almacén?"),
    (80, "P", "fr"): ("Vous parlez anglais par hasard, ou on essaie en espagnol ?", "Tu parles anglais par hasard, ou on essaie en espagnol ?"),
    (81, "P", "fr"): ("Vous pourriez parler un peu moins vite ? J'apprends encore la langue.", "Tu pourrais parler un peu moins vite ? J'apprends encore la langue."),
    # antwoorden die bij een je-vraag en een u-vraag passen: zonder aanspreekvorm
    (4, "S", "nl"): ("Hartelijk dank dat u het vraagt, maar het gaat goed.", "Hartelijk dank voor het vragen, maar het gaat goed."),
    (5, "S", "es"): ("Gracias, es usted muy amable. Solo necesito descansar un momento.", "Gracias, qué amable. Solo necesito descansar un momento."),
    (89, "P", "nl"): ("Mag ik afrekenen alstublieft? We willen graag apart betalen.", "Mogen we afrekenen alstublieft? We willen graag apart betalen."),
}
for (i, r, l), (oud, nieuw) in FIX.items():
    assert Z[i][r][l] == oud, (i, r, l, Z[i][r][l]); Z[i][r][l] = nieuw

# Vrouwelijke vormen. Zinnen over jezelf (jij zegt ze) en zinnen waarin de ander jou aanspreekt: de app kiest de vorm
# met de instelling "Mijn geslacht" (zelf.js). Sleutel: (ID, register, taal) -> (mannelijk stukje, vrouwelijk stukje)
VROUW = {
    (1, "S", "es"): ("cansado", "cansada"), (1, "P", "es"): ("cansado", "cansada"), (1, "S", "fr"): ("fatigué", "fatiguée"), (1, "P", "fr"): ("fatigué", "fatiguée"),
    (2, "S", "es"): ("cansado", "cansada"), (2, "P", "es"): ("cansado", "cansada"), (2, "S", "fr"): ("fatigué", "fatiguée"), (2, "P", "fr"): ("fatigué", "fatiguée"),
    (16, "S", "es"): ("Encantado", "Encantada"), (16, "P", "es"): ("¡Encantado!", "¡Encantada!"), (16, "S", "fr"): ("Enchanté", "Enchantée"), (16, "P", "fr"): ("Enchanté !", "Enchantée !"),
    (18, "S", "es"): ("curioso", "curiosa"), (18, "P", "es"): ("curioso", "curiosa"), (18, "S", "fr"): ("curieux", "curieuse"), (18, "P", "fr"): ("curieux", "curieuse"),
    (21, "S", "es"): ("solo", "sola"), (21, "P", "es"): ("solo", "sola"), (21, "S", "fr"): ("seul", "seule"), (21, "P", "fr"): ("tout seul", "toute seule"),
    (22, "S", "es"): ("hijo único", "hija única"), (22, "P", "es"): ("hijo único", "hija única"),
    (26, "S", "es"): ("soltero", "soltera"), (26, "P", "es"): ("soltero", "soltera"),
    (58, "S", "nl"): ("buurman", "buurvrouw"), (58, "P", "nl"): ("buurman", "buurvrouw"), (58, "S", "es"): ("su nuevo vecino", "su nueva vecina"), (58, "P", "es"): ("vuestro nuevo vecino", "vuestra nueva vecina"),
    (58, "S", "de"): ("Ihr neuer Nachbar", "Ihre neue Nachbarin"), (58, "P", "de"): ("euer neuer Nachbar", "eure neue Nachbarin"), (58, "S", "fr"): ("votre nouveau voisin", "votre nouvelle voisine"), (58, "P", "fr"): ("votre nouveau voisin", "votre nouvelle voisine"),
    (59, "S", "es"): ("¡Bienvenido", "¡Bienvenida"), (59, "P", "es"): ("¡Bienvenido", "¡Bienvenida"),
    (65, "S", "es"): ("autónomo", "autónoma"), (65, "S", "de"): ("Selbstständiger", "Selbstständige"), (65, "S", "fr"): ("indépendant", "indépendante"),
    (71, "S", "fr"): ("informé", "informée"),
    (93, "P", "es"): ("mareado", "mareada"),
    (94, "S", "fr"): ("piqué", "piquée"),
    (95, "S", "fr"): ("reçu", "reçue"),
}
ZELF_EXTRA = {}
for (i, r, l), (m, v) in VROUW.items():
    t = Z[i][r][l]; assert t.count(m) == 1, (i, r, l, t)
    ZELF_EXTRA[t] = t.replace(m, v)

# Wie stelt de vraag, en welke antwoorden passen erbij. a = de ander, j = jij.
# (vraag-ID, wie vraagt, [antwoord-ID's])
PAREN = [
    (1, "a", [4, 5, 6, 7]), (2, "a", [4, 5, 6, 7]), (3, "a", [4, 5, 6, 7]),
    (8, "a", [11, 12]), (9, "a", [11, 12]), (10, "a", [11, 12]),
    (13, "a", [16, 17]), (14, "a", [16, 17, 19, 18]), (15, "a", [20, 17]),
    (21, "a", [25, 26, 27, 28]), (22, "a", [27]), (23, "a", [25, 28]), (24, "a", [29, 26]),
    (30, "a", [34, 35, 36, 37, 38]), (31, "a", [34, 36, 37, 38]), (32, "a", [35]), (33, "a", [36, 37]),
    (39, "a", [43, 45]), (40, "j", [44]), (41, "j", [44]), (42, "j", [43]),
    (46, "j", [49]), (47, "j", [50]), (48, "j", []),
    (51, "a", [55, 56, 57]), (52, "j", []), (53, "j", []), (54, "j", []), (58, "j", [59]),
    (60, "a", [63, 64, 65]), (61, "a", [64, 65, 63]), (62, "a", [63, 65]),
    (66, "a", [69, 70]), (67, "j", []), (68, "j", []), (71, "a", []),
    (72, "j", [77]), (73, "j", [77]), (74, "j", [77]), (75, "j", [77]), (76, "j", [77]), (78, "j", []), (79, "j", []),
    (80, "j", [82]), (81, "j", [82]), (83, "a", []),
    (84, "j", []), (85, "j", []), (86, "j", []), (87, "a", []),
    (88, "j", []), (89, "j", []), (90, "j", []),
    (91, "j", [92]),
    (93, "j", [96]), (94, "j", []), (95, "j", []), (97, "j", []),
    (98, "j", [100]), (99, "j", [101]),
]
gebruikt = set(q for q, w, a in PAREN) | set(x for q, w, a in PAREN for x in a)
assert gebruikt == set(Z), sorted(set(Z) - gebruikt)
BLOK = {
    "1A": ["Müdigkeit und Hilfe", "Vermoeidheid en hulp", "Tiredness and help", "Fatigue et aide", "Cansancio y ayuda"],
    "2A": ["Begrüßen und Wie geht's", "Begroeten en hoe gaat het", "Greeting and how are you", "Saluer et demander des nouvelles", "Saludar y preguntar qué tal"],
    "2B": ["Sich vorstellen", "Jezelf voorstellen", "Introducing yourself", "Se présenter", "Presentarse"],
    "3A": ["Familie und Zuhause", "Gezin en thuisfront", "Family and home", "Famille et proches", "Familia y hogar"],
    "4A": ["Interessen und Sport", "Interesses en sport", "Interests and sport", "Centres d'intérêt et sport", "Intereses y deporte"],
    "5A": ["Die Gegend und Orte", "De buurt en plekken", "The area and places", "Le quartier et les lieux", "El barrio y los sitios"],
    "5B": ["Nach dem Weg fragen und Nahverkehr", "De weg vragen en ov", "Asking the way and public transport", "Demander son chemin et transports", "Preguntar el camino y transporte público"],
    "6A": ["Wohnsituation und Wohnungssuche", "Woonsituatie en zoeken", "Housing and house hunting", "Logement et recherche", "Vivienda y búsqueda"],
    "7A": ["Beruf und Arbeitsplatz", "Beroep en werkplek", "Job and workplace", "Métier et lieu de travail", "Profesión y lugar de trabajo"],
    "7B": ["Vorstellungsgespräch", "Sollicitatiegesprek", "Job interview", "Entretien d'embauche", "Entrevista de trabajo"],
    "8A": ["Bekleidungsgeschäft und Passform", "Kledingwinkel en pasvorm", "Clothes shop and fit", "Magasin de vêtements et taille", "Tienda de ropa y talla"],
    "9A": ["Sprache klären und üben", "Taal checken en oefenen", "Checking the language and practising", "Vérifier la langue et pratiquer", "Comprobar el idioma y practicar"],
    "10A": ["Supermarkt und Markt", "Supermarkt en markt", "Supermarket and market", "Supermarché et marché", "Supermercado y mercado"],
    "10B": ["Restaurant und Terrasse", "Restaurant en terras", "Restaurant and terrace", "Restaurant et terrasse", "Restaurante y terraza"],
    "11A": ["Gemeinde und Bank", "Gemeente en bank", "Town hall and bank", "Mairie et banque", "Ayuntamiento y banco"],
    "11B": ["Arzt und Beschwerden", "Dokter en klachten", "Doctor and symptoms", "Médecin et symptômes", "Médico y síntomas"],
    "12A": ["Anmeldung und Sprachkurs", "Inschrijving en taalcursus", "Registration and language course", "Inscription et cours de langue", "Inscripción y curso de idiomas"],
}
T5 = ["de", "nl", "en", "fr", "es"]
def rij(wie, z): return [wie] + [z[l] for l in T5]
def anders(i): return any(Z[i]["S"][l] != Z[i]["P"][l] for l in T5)
MAX = 5   # hoogstens zoveel antwoordvoorstellen per vraag: eerst alle standaardzinnen, dan spreektaal
sits = []
for nr, (q, wie, antw) in enumerate(PAREN):
    code = Z[q]["blok"].split(".")[0]
    s = {"n": 1000 + nr, "t": "Taalgids: " + BLOK[code][1], "tt": dict(zip(T5, BLOK[code])), "taalgids": q, "r": [rij(wie, Z[q]["S"])], "v": {}}
    if anders(q): s["v"]["0"] = [[Z[q]["P"][l] for l in T5]]
    if antw:
        ander = "j" if wie == "a" else "a"
        opties = [("S", x) for x in antw] + [("P", x) for x in antw if anders(x)]
        opties = opties[:MAX]
        s["r"].append(rij(ander, Z[opties[0][1]][opties[0][0]]))
        if len(opties) > 1: s["v"]["1"] = [[Z[x][reg][l] for l in T5] for reg, x in opties[1:]]
    if not s["v"]: del s["v"]
    sits.append(s)

# Controles (zoals het situatieboek): Spaanse ¿ en ¡, Franse spatie voor ? ! : ;, geen lege cel, aanspreekvorm per zin
fout, opm = [], []
FORM = {"nl": r"\b(u|uw)\b", "de": r"(?<![.!?] )(?<!^)\b(Sie|Ihnen|Ihr|Ihre|Ihren)\b", "fr": r"\b(vous|votre|vos)\b", "es": r"\b(usted|le ve|su|ayudarle|podría|tiene|sabe|siga|gire|llame|necesita|debe|pone|quiere|desea|calzo)\b"}
# (meervoud: jullie, ihr/euer, vosotros en het Franse vous tellen niet als je-vorm of u-vorm)
INF = {"nl": r"\b(je|jij|jou|jouw)\b", "de": r"\b(du|dir|dich|dein|deine|deiner)\b", "fr": r"\b(tu|toi|ton|ta|tes|t'|te)\b", "es": r"\b(tú|te|ti|tu|tus|estás|eres|tienes|vives|necesitas|sabes|podrías)\b"}
for i, z in Z.items():
    for reg in "SP":
        for l in T5:
            t = z[reg][l]
            if not t.strip(): fout.append("%d %s %s: leeg" % (i, reg, l))
            if l == "es" and (("?" in t and "¿" not in t) or ("!" in t and "¡" not in t)): fout.append("%d %s es: ¿ of ¡ ontbreekt: %s" % (i, reg, t))
            if l == "fr" and re.search(r"[^\s][?!:;]", t): fout.append("%d %s fr: spatie voor ? ! : ; ontbreekt: %s" % (i, reg, t))
            if any(len(x.split()) > 12 for x in re.findall(r"[^.!?;]+", t)): opm.append((i, reg, l))
        f = [l for l in ["nl", "de", "fr"] if re.search(FORM[l], z[reg][l], re.I if l != "de" else 0)]
        n = [l for l in ["nl", "de", "fr"] if re.search(INF[l], z[reg][l], re.I)]
        if f and n and set(f) & set(n) == set() and len(set(f) | set(n)) >= 2:
            fout.append("%d %s: aanspreekvorm verschilt per taal (u-vorm: %s, je-vorm: %s)" % (i, reg, ",".join(f), ",".join(n)))
if fout: sys.exit("maak-taalgids: controle niet gehaald:\n  " + "\n  ".join(fout))

js = ("// Taalgids: 101 zinnen in vijf talen (standaard en spreektaal) als korte situaties in het situatieboek.\n"
      "// Gemaakt met tests/indeling/taalgids/maak-taalgids.py uit de drie csv-bestanden; niet met de hand aanpassen.\n"
      "// Laden na situaties.js en vóór sit.js: sit.js maakt de index voor vertalen en antwoordvoorstellen.\n"
      "// ZELF_EXTRA: mannelijke zin -> vrouwelijke zin; zelf.js zet ze om als \"Mijn geslacht\" vrouw is (zinnen over jezelf\n"
      "// en zinnen waarin de ander jou aanspreekt).\n"
      "var ZELF_EXTRA = %s;\n"
      "(function () {\n  if (typeof SITUATIES === \"undefined\") return;\n  var T = %s;\n  T.forEach(function (s) { SITUATIES.push(s); });\n})();\n") % (json.dumps(ZELF_EXTRA, ensure_ascii=False, indent=0), json.dumps(sits, ensure_ascii=False, indent=0))
open(UIT, "w", encoding="utf8").write(js)
print("maak-taalgids: %d vrouwelijke vormen" % len(ZELF_EXTRA))
print("maak-taalgids: %d situaties, %d zinnen (x2 registers, 5 talen), %d correcties, %d cellen met een zin van meer dan 12 woorden" % (len(sits), len(Z), len(FIX), len(opm)))
if RAP:
    with open(RAP, "w", encoding="utf8") as f:
        f.write("# Controle taalgids\n\nCorrecties:\n" + "".join("- ID %d %s %s: %s → %s\n" % (i, {"S": "standaard", "P": "spreektaal"}[r], l, o, n) for (i, r, l), (o, n) in FIX.items()))
        f.write("\nLange zinnen (meer dan 12 woorden, niet ingekort): " + ", ".join("%d%s-%s" % x for x in opm) + "\n")
