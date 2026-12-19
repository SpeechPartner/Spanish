#!/usr/bin/env python3
# Taalgids in een app: js/situaties-taalgids.js (situatieboek) en in de tolkmodus antwoordvoorstellen uit het
# situatieboek na een zin van de ander ("Praat verder"), zoals de chat dat al doet. Alle vijf apps.
# Gebruik: python3 patch-taalgids.py <map van de app>   (na patch-onderwerpen.py)
import sys, os, subprocess, json
D = sys.argv[1]; HIER = os.path.dirname(os.path.abspath(__file__))
def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read(); k = t.count(oud)
    if k != n: sys.exit("patch-taalgids: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))
subprocess.check_call([sys.executable, os.path.join(HIER, "maak-taalgids.py"), os.path.join(D, "js", "situaties-taalgids.js")])
# zelf.js: ook de vrouwelijke vormen van de taalgids, en de zinnen waarin de ander jou aanspreekt
ZJ = os.path.join(D, "js", "zelf.js")
if "ZELF_EXTRA" not in open(ZJ, encoding="utf8").read():
    vervang(ZJ, """  var V2M = {};""", """  // Taalgids (situaties-taalgids.js): extra zinnen met een vrouwelijke vorm
  if (typeof ZELF_EXTRA !== "undefined") Object.keys(ZELF_EXTRA).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(M2V, k)) M2V[k] = ZELF_EXTRA[k]; });
  var V2M = {};""")
    vervang(ZJ, """      (s.r || []).forEach(function (r) { if (r[0] === "j") l.push(r); });
      Object.keys(s.v || {}).forEach(function (i) { var r = (s.r || [])[+i]; if (r && r[0] === "j") l.push(s.v[i]); });""",
    """      // jouw zinnen; in de taalgids ook die van de ander, want die spreekt jou aan ("¿Estás aquí sola?")
      (s.r || []).forEach(function (r) { if (r[0] === "j" || s.taalgids) l.push(r); });
      Object.keys(s.v || {}).forEach(function (i) { var r = (s.r || [])[+i]; if (r && (r[0] === "j" || s.taalgids)) l.push(s.v[i]); });""")
    vervang(ZJ, "// Alleen exacte zinnen uit deze lijst veranderen; zinnen van de ander blijven zoals ze zijn.", "// Alleen exacte zinnen uit deze lijst veranderen; zinnen van de ander blijven zoals ze zijn (behalve in de taalgids,\n// waar de ander jou aanspreekt: \"¿Estás aquí sola?\").")
# sit.js: ook de vrouwelijke vorm van een zin vinden (bijv. "Ik ben uw nieuwe buurvrouw.")
SJ = os.path.join(D, "js", "sit.js")
if "ZELF_EXTRA" not in open(SJ, encoding="utf8").read():
    vervang(SJ, """          voeg(l, sleutel(t), { s: si, i: ri, v: v, z: -1 });""", """          voeg(l, sleutel(t), { s: si, i: ri, v: v, z: -1 });
          // de vrouwelijke vorm (zelf.js zet de zin om als "Mijn geslacht" vrouw is) wijst naar dezelfde beurt
          if (typeof ZELF_EXTRA !== "undefined" && Object.prototype.hasOwnProperty.call(ZELF_EXTRA, t)) voeg(l, sleutel(ZELF_EXTRA[t]), { s: si, i: ri, v: v, z: -1 });""")
A = os.path.join(D, "js", "app.js")
if "function gondSitTolk" in open(A, encoding="utf8").read():
    print("patch-taalgids: code al aanwezig, alleen de zinnen bijgewerkt"); sys.exit(0)
vervang(os.path.join(D, "index.html"), '<script src="js/situaties.js"></script>', '<script src="js/situaties.js"></script>\n<script src="js/situaties-taalgids.js"></script>')
vervang(os.path.join(D, "sw.js"), '  "./js/situaties.js",', '  "./js/situaties.js",\n  "./js/situaties-taalgids.js",')
# Tolkmodus: na een zin van de ander eerst het vervolg van het onderwerp, anders de antwoorden uit het situatieboek
vervang(A, '''    else if (gMode() === "tolk" && st.wacht) {
      var log = S.tolk || [], last = log[log.length - 1];
      if (last && last.who === "partner") {
        if (!st.vervolg || st.vervolg.n !== log.length) st.vervolg = { n: log.length, opts: gondNaBeurtTolk(last.src) };''', '''    else if (gMode() === "tolk") {
      var log = S.tolk || [], last = log[log.length - 1];
      if (last && last.who === "partner") {
        if (!st.vervolg || st.vervolg.n !== log.length) { var vo = st.wacht ? gondNaBeurtTolk(last.src) : []; st.vervolg = { n: log.length, opts: vo.length ? vo : gondSitTolk(last.src) }; }''')
vervang(A, '''  function gondNaBeurtTolk(text) { return gondVervolg(text); }''', '''  function gondNaBeurtTolk(text) { return gondVervolg(text); }
  // Antwoorden uit het situatieboek op wat de ander zei (tolkmodus), hoogstens vier
  function gondSitTolk(text) {
    if (typeof SIT === "undefined") return [];
    var a = []; try { a = SIT.antwoorden(text, sitDoel()) || []; } catch (e) { a = []; }
    var lb = { nl: "Antwoord", en: "Answer", de: "Antwort", fr: "Réponse", es: "Respuesta" };
    return a.slice(0, 4).map(function (x) { return { label: L(lb), es: x.doel, m: x.m }; });
  }''')
vervang(A, '''      gondGezegd(o.gond); render(); scrollGesprekEnd();''', '''      if (o.gond) gondGezegd(o.gond); else { var st = gondState(); st.wacht = null; st.n = gondBeurten(); }
      render(); scrollGesprekEnd();''')
# Hulpteksten
UT = 'm("In de tolkmodus stelt de app na een zin van de ander ook antwoorden voor (onder Praat verder), net als in de chat. Tik erop: de app zegt het antwoord in de taal van de ander.", "In interpreter mode, the app also suggests answers after the other person speaks (under Keep talking), just like in the chat. Tap one: the app says the answer in the other person\'s language.", "Im Dolmetschmodus schlägt die App nach einem Satz des anderen auch Antworten vor (unter Sprich weiter), wie im Chat. Tippe darauf: Die App sagt die Antwort in der Sprache des anderen.", "En mode interprète, l\'app propose aussi des réponses après une phrase de l\'autre (sous Continue), comme dans le chat. Touche-en une : l\'app dit la réponse dans la langue de l\'autre."),'
vervang(A, '''          m("Met 'Wis gesprek' begin je opnieuw.''', '''          ''' + UT + '''
          m("Met 'Wis gesprek' begin je opnieuw.''')
C = os.path.join(D, "js", "content.js")
vervang(C, '''    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''', '''    ''' + UT + '''
    m("Met 'Wis gesprek' begin je het gesprek opnieuw.", ''')
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    k = "In de tolkmodus stelt de app na een zin van de ander ook antwoorden voor (onder Praat verder), net als in de chat. Tik erop: de app zegt het antwoord in de taal van de ander."
    v = "En el modo intérprete, la app también propone respuestas después de una frase de la otra persona (en Sigue hablando), igual que en el chat. Tócala: la app dice la respuesta en el idioma de la otra persona."
    with open(ES, "a", encoding="utf8") as f: f.write("\n// Taalgids: antwoorden in de tolkmodus\nES_UI[" + json.dumps(k, ensure_ascii=False) + "] = " + json.dumps(v, ensure_ascii=False) + ";\n")
print("patch-taalgids: klaar")
