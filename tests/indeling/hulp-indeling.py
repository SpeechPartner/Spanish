"""Werkt het Info-boekje (HELP_GUIDE in content.js) bij voor de nieuwe indeling, plus de Spaanse teksten (ES_UI in i18n-es.js).
Gebruik: python3 hulp-indeling.py <app-map>"""
import sys, json, re, os
d = sys.argv[1]
W = json.load(open(os.path.join(os.path.dirname(__file__), "hulp-indeling.json")))
SUB = [  # stukjes binnen een langere zin: (nl, en, de, fr, es) oud -> nieuw
  (("Tik op een gesprek. Je gesprekspartner", "Tap a conversation. Your partner", "Tippe auf ein Gespräch. Dein Gesprächspartner", "Touche une conversation. Ton interlocuteur", "Toca una conversación. Tu interlocutor"),
   ("Je gesprekspartner", "Your partner", "Dein Gesprächspartner", "Ton interlocuteur", "Tu interlocutor")),
  (("bij Leren > Opdrachten", "in Learn > Tasks", "unter Lernen > Aufgaben", "dans Apprendre > Exercices", "en Aprender > Ejercicios"),
   ("bij Leren", "in Learn", "unter Lernen", "dans Apprendre", "en Aprender")),
  (("Quiz: je krijgt", "Quiz: you see", "Quiz: Du siehst", "Quiz : tu vois", "Test: ves"),
   ("Quiz (bij Vandaag): je krijgt", "Quiz (in Today): you see", "Quiz (unter Heute): Du siehst", "Quiz (dans Aujourd'hui) : tu vois", "Test (en Hoy): ves")),
  (("Patronen: kies", "Patterns: pick", "Muster: wähle", "Modèles : choisis", "Patrones: elige"),
   ("Patronen (bij Naslag > Grammatica): kies", "Patterns (in Look up > Grammar): pick", "Muster (unter Nachschlagen > Grammatik): wähle", "Modèles (dans Référence > Grammaire) : choisis", "Patrones (en Consulta > Gramática): elige")),
]
S = r'"((?:[^"\\]|\\.)*)"'
pc = os.path.join(d, "js", "content.js"); src = open(pc, encoding="utf8").read()
a = src.index("var HELP_GUIDE"); b = src.index("\n];", a); hg = src[a:b]
pes = os.path.join(d, "js", "i18n-es.js"); es = open(pes, encoding="utf8").read() if os.path.exists(pes) else None
def q(x): return json.dumps(x, ensure_ascii=False)
n = 0
for oud, nl, en, de, fr, sp in W:
    rx = re.compile(r'm\(' + re.escape(q(oud)) + r'\s*,\s*' + S + r'\s*,\s*' + S + r'\s*,\s*' + S + r'\s*\)')
    hits = rx.findall(hg)
    if not hits and q(nl) in hg: continue          # al gedaan
    assert len(hits) == 1, (oud, len(hits))
    hg = rx.sub(lambda _: "m(%s, %s, %s, %s)" % (q(nl), q(en), q(de), q(fr)), hg); n += 1
    if es is not None:
        k = re.compile(r'\n' + re.escape(q(oud)) + r'\s*:\s*' + S + r',?')
        if len(oud) > 40:
            es = k.sub("", es)
            es = re.sub(r'\nES_UI\[' + re.escape(q(oud)) + r'\]\s*=\s*' + S + r';', "", es)      # oude lange helptekst weg; korte titels kunnen ook elders gebruikt worden
        if (q(nl) + ":") not in es and ("ES_UI[" + q(nl) + "]") not in es: es = es.rstrip() + "\nES_UI[" + q(nl) + "] = " + q(sp) + ";\n"
for oud, nieuw in SUB:
    for i in range(4):
        hg = hg.replace(oud[i], nieuw[i])
    if es is not None:
        # alleen ES_UI-regels van helpteksten die nu in HELP_GUIDE staan: sleutel (nl) en waarde (es) samen
        def fix(mm):
            k, v = mm.group(1), mm.group(2)
            if oud[0] not in k: return mm.group(0)
            k2 = k.replace(oud[0], nieuw[0])
            if q(k2) not in hg: return mm.group(0)
            return mm.group(0).replace(q(k), q(k2)).replace(v, v.replace(oud[4], nieuw[4]))
        es = re.sub(S + r'(?:\]\s*=|\s*:)\s*' + S, fix, es)
src = src[:a] + hg + src[b:]
open(pc, "w", encoding="utf8").write(src)
if es is not None: open(pes, "w", encoding="utf8").write(es)
print("hulp-indeling:", n, "vervangen in", d)
