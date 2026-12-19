#!/usr/bin/env python3
# Zinsoort: leestekens bij herkende spraak logisch afleiden (bekende zin, woorden, toon, gesprek). Zie js/zinsoort.js.
# Alleen wat de microfoon hoorde in de chat en de tolkmodus; getypte tekst en Oefenen blijven zoals ze zijn.
# De toon wordt gemeten in de eigen opname van de app: op de iPhone (Whisper) en op Android (een opname naast de
# herkenning van de browser, die zelf geen geluid doorgeeft; lukt dat niet, dan zonder toon). Op de computer niet.
# Gebruik: python3 patch-zinsoort.py <map van de app>
import sys, os, shutil, json
D = sys.argv[1]; HIER = os.path.dirname(os.path.abspath(__file__))
def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read(); k = t.count(oud)
    if k != n: sys.exit("patch-zinsoort: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))
A = os.path.join(D, "js", "app.js")
shutil.copy(os.path.join(HIER, "zinsoort.js"), os.path.join(D, "js", "zinsoort.js"))
def testhaak():
    # Alleen in de testversie (daar bestaat SP_TI): een herkende zin doorgeven alsof de microfoon hem hoorde
    t = open(A, encoding="utf8").read()
    if "gehoord: function" not in t and "taal: function (x) { if (x) lang = x; return lang; } };" in t:
        vervang(A, "taal: function (x) { if (x) lang = x; return lang; } };", "taal: function (x) { if (x) lang = x; return lang; }, gehoord: function (t, opts, toon) { micDoel = opts || null; WH.toon = toon || null; micResult(t); micDoel = null; render(); } };")
if "function zinLeestekens" in open(A, encoding="utf8").read():
    testhaak(); print("patch-zinsoort: code al aanwezig, alleen zinsoort.js (en testhaak) bijgewerkt"); sys.exit(0)
vervang(os.path.join(D, "index.html"), '<script src="js/sit.js"></script>', '<script src="js/sit.js"></script>\n<script src="js/zinsoort.js"></script>')
vervang(os.path.join(D, "sw.js"), '  "./js/sit.js",', '  "./js/sit.js", "./js/zinsoort.js",')
# Toon meten in de eigen opname, vlak voor het spraakmodel
vervang(A, '''      return whRun(out).then(function (res) {''', '''      try { WH.toon = window.ZINSOORT ? ZINSOORT.toon(out, 16000) : null; } catch (e) { WH.toon = null; }
      return whRun(out).then(function (res) {''')
vervang(A, '''    micDoel = opts && opts.onText ? opts : null;''', '''    micDoel = opts && opts.onText ? opts : null;
    WH.toon = null;''')
# Android: eigen opname naast de herkenning, alleen voor de toon (android.js.txt: @@OUDn@@ -> @@NIEUWn@@)
import re as _re
_t = open(os.path.join(HIER, "android.js.txt"), encoding="utf8").read().split("@@EIND@@")[0]
_d = dict(_re.findall(r"@@(\w+)@@\n(.*?)(?=\n@@|\Z)", _t, _re.S))
for _n in "1234": vervang(A, _d["OUD" + _n], _d["NIEUW" + _n])
# Leestekens bij elke herkende zin in chat en tolkmodus
vervang(A, '''  function micResult(t) {
    if (micDoel && micDoel.onText) micDoel.onText(t);''', '''  function micResult(t) {
    t = zinLeestekens(t);
    if (micDoel && micDoel.onText) micDoel.onText(t);''')
vervang(A, '''  // Voorlezen stoppen voordat de microfoon aangaat''', '''  // Leestekens afleiden (zinsoort.js): bekende zin, de woorden, de toon en het gesprek. Alleen in chat en tolkmodus.
  function zinLeestekens(t) {
    var zt = micDoel ? micDoel.zin : "doel";
    if (!zt || typeof ZINSOORT === "undefined") return t;
    var doel = zt === "doel", l = doel ? gDoelCode() : lang, vorige = null, i;
    if (gMode() === "tolk") { var lg = S.tolk || []; for (i = lg.length - 1; i >= 0; i--) if ((lg[i].who === "partner") !== doel) { vorige = lg[i].who === "partner" ? lg[i].src : lg[i].tr; break; } }
    else for (i = S.convo.length - 1; i >= 0; i--) if (!!S.convo[i].me === doel) { vorige = S.convo[i].es; break; }
    var toon = WH.toon || null; WH.toon = null;
    try { return ZINSOORT.zet(doel ? herstelZin(t) : t, l, { toon: toon, vorigeVraag: !!(vorige && /[?¿]/.test(vorige)) }); } catch (e) { return t; }
  }
  // Voorlezen stoppen voordat de microfoon aangaat''')
vervang(A, '''startMic({ bcp: G_BCP[lang], wh: G_WH[lang], onText: function (t) { gIkZegt(t); } });''', '''startMic({ zin: "eigen", bcp: G_BCP[lang], wh: G_WH[lang], onText: function (t) { gIkZegt(t); } });''')
vervang(A, '''if (who === "partner") startMic({ bcp:''', '''if (who === "partner") startMic({ zin: "doel", bcp:''')
vervang(A, '''else startMic({ bcp: G_BCP[lang], wh: G_WH[lang], onText: function (t) { gTolkZeg("ik", t); } });''', '''else startMic({ zin: "eigen", bcp: G_BCP[lang], wh: G_WH[lang], onText: function (t) { gTolkZeg("ik", t); } });''')
testhaak()
# Hulpteksten
UT = 'm("Leestekens bij wat de microfoon hoort: de app leidt ze af uit de zin (een vraagwoord of werkwoord vooraan maakt een vraag), uit bekende zinnen en uit het gesprek. Op de iPhone en Android luistert de app ook naar de toon: stijgt je stem aan het eind, dan wordt het een vraag (ook in het Spaans: ¿Tienes un perro?).", "Punctuation for what the microphone hears: the app works it out from the sentence (a question word or verb at the start makes a question), from known sentences and from the conversation. On iPhone and Android the app also listens to your tone: if your voice goes up at the end, it becomes a question (also in Spanish: ¿Tienes un perro?).", "Satzzeichen bei dem, was das Mikrofon hört: Die App leitet sie aus dem Satz ab (ein Fragewort oder Verb am Anfang macht eine Frage), aus bekannten Sätzen und aus dem Gespräch. Auf dem iPhone und Android hört die App auch auf den Ton: Steigt deine Stimme am Ende, wird es eine Frage (auch im Spanischen: ¿Tienes un perro?).", "La ponctuation de ce que le micro entend : l\'app la déduit de la phrase (un mot interrogatif ou un verbe au début fait une question), des phrases connues et de la conversation. Sur iPhone et Android, l\'app écoute aussi le ton : si ta voix monte à la fin, ça devient une question (aussi en espagnol : ¿Tienes un perro?)."),'
vervang(A, '''          m("Met 'Wis gesprek' begin je opnieuw.''', '''          ''' + UT + '''
          m("Met 'Wis gesprek' begin je opnieuw.''')
vervang(os.path.join(D, "js", "content.js"), '''    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''', '''    ''' + UT + '''
    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''')
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    k = UT.split('m("', 1)[1].split('", "', 1)[0]
    v = "Signos de puntuación en lo que oye el micrófono: la app los deduce de la frase (una palabra interrogativa o un verbo al principio hacen una pregunta), de frases conocidas y de la conversación. En el iPhone y en Android, la app también escucha el tono: si tu voz sube al final, se convierte en pregunta (también en español: ¿Tienes un perro?)."
    with open(ES, "a", encoding="utf8") as f: f.write("\n// Zinsoort: leestekens\nES_UI[" + json.dumps(k, ensure_ascii=False) + "] = " + json.dumps(v, ensure_ascii=False) + ";\n")
print("patch-zinsoort: klaar")
