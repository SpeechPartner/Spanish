#!/usr/bin/env python3
# Testversie: woorden uit de testfoto's in de vertaallijsten (js/woorden-foto.js) en drie leesfout-soorten herstellen:
# losse tekens achter een woord (barra′), afgebroken woorden (perso- na) en aan elkaar geplakte woorden (conpatatas).
# Gebruik: python3 patch-fotowoorden.py <map van de app>   (na patch-camera2.py)
import sys, os, json
D = sys.argv[1]
HIER = os.path.dirname(os.path.abspath(__file__))
def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read(); k = t.count(oud)
    if k != n: sys.exit("patch-fotowoorden: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))

# Al toegepast (sinds 6.2 zit dit in de echte apps): alleen nog de testhaak van stap 4
AL = "function camGloss" in open(os.path.join(D, "js", "app.js"), encoding="utf8").read()
# 1. Woordenlijst maken
rijen = []
for regel in open(os.path.join(HIER, "woorden-foto.txt"), encoding="utf8"):
    regel = regel.strip()
    if not regel or regel.startswith("#"): continue
    d = regel.split("|")
    if len(d) != 5 or not all(x.strip() for x in d): sys.exit("patch-fotowoorden: foute regel: " + regel)
    if len(d[0].lstrip("~").split(" ")) > 4: sys.exit("patch-fotowoorden: uitdrukking te lang (max 4 woorden): " + regel)
    rijen.append([x.strip() for x in d])
es = [r[0].lstrip("~") for r in rijen]
if len(es) != len(set(es)): sys.exit("patch-fotowoorden: dubbele woorden: %s" % sorted({x for x in es if es.count(x) > 1}))
js = """// Woorden en uitdrukkingen van menukaarten, bonnen, etiketten, borden en formulieren (Foto vertalen).
// Per regel: es|nl|en|de|fr. Alleen nieuwe ingangen: wat de app al kent, blijft zoals het is.
// Gemaakt met werk/fotowoorden/patch-fotowoorden.py uit woorden-foto.txt; laden na dict.js en vóór app.js.
// Een ~ vooraan: alleen voor Foto vertalen (FOTO_FRASEN), niet voor de gewone zinsvertaling.
var WOORDEN_FOTO = %s;
var FOTO_FRASEN = { nl: {}, en: {}, de: {}, fr: {} };
(function () {
  if (typeof REVS === "undefined") return;
  var L = ["nl", "en", "de", "fr"];
  WOORDEN_FOTO.forEach(function (r) {
    var d = r.split("|"), w = d[0];
    L.forEach(function (l, i) {
      var tr = d[i + 1];
      if (w.charAt(0) === "~") { FOTO_FRASEN[l][w.slice(1)] = tr; return; }
      // uitdrukkingen van 4 woorden gebruikt alleen Foto vertalen (de zinsvertaling kijkt tot 3 woorden)
      if (w.indexOf(" ") >= 0) { if (typeof PHRASES_ES !== "undefined" && PHRASES_ES[l] && PHRASES_ES[l][w] === undefined) PHRASES_ES[l][w] = tr; }
      // nieuw woord, of een "vertaling" die gewoon het Spaanse woord zelf was (excepto = excepto)
      else if (REVS[l] && (REVS[l][w] === undefined || String(REVS[l][w]).toLowerCase() === w)) REVS[l][w] = tr;
    });
  });
})();
""" % json.dumps(["|".join(r) for r in rijen], ensure_ascii=False, indent=0).replace('",\n"', '",\n  "')
# Alleen de Spaanse app leest Spaanse foto's; in de andere apps zijn de sleutels van REVS woorden van hun eigen taal
SPAANS = "gespreksgids-v" in open(os.path.join(D, "sw.js"), encoding="utf8").read() or "sp-testindeling-v" in open(os.path.join(D, "sw.js"), encoding="utf8").read()
if SPAANS and not AL:
    open(os.path.join(D, "js", "woorden-foto.js"), "w", encoding="utf8").write(js)
    vervang(os.path.join(D, "index.html"), '<script src="js/ocr.js"></script>', '<script src="js/woorden-foto.js"></script>\n<script src="js/ocr.js"></script>')
    vervang(os.path.join(D, "sw.js"), '  "./js/ocr.js",', '  "./js/woorden-foto.js",\n  "./js/ocr.js",')

# 2. Leesfouten herstellen (Foto vertalen)
A = os.path.join(D, "js", "app.js")
if AL: vervang = lambda *a, **k: None   # stap 2 en 3 staan er al
# u en n lijken in sierletters en handschrift op elkaar (Espauol, Mayouesa)
vervang(A, 'u: "v", v: "u", n: "mh",', 'u: "vn", v: "u", n: "mhu",')
vervang(A, '''  function camCorrigeer(tekst) {
    var V = camWoorden();
''', '''  var CAM_KLEIN = { y: 1, o: 1, a: 1, e: 1, de: 1, en: 1, el: 1, la: 1, al: 1, con: 1, del: 1, sin: 1, su: 1, los: 1, las: 1, por: 1, se: 1, un: 1, mi: 1, tu: 1, lo: 1, le: 1 };
  // Aan elkaar geplakte woorden in gewone letters (conpatatas, salylevadura): alleen als elk stuk een gewoon woord is
  function camSplitsKlein(w) {
    if (w.length < 7 || camDoel() !== "es") return null;   // Spaans; Duitse samenstellingen (Kartoffelauflauf) blijven heel
    var s = camSplits(w); if (!s) return null;
    var st = s.split(" ");
    // een losse letter alleen midden in (sal y levadura), niet aan het eind (seguirá is geen "seguir a")
    var eind = camKaal(st[st.length - 1]);
    if (!(st.length <= 3 && (eind.length > 1 || eind === "y") && st[0].length > 1 &&
      st.every(function (x) { var k = camKaal(x); return k.length >= 3 || CAM_KLEIN[k]; }))) return null;
    // met een klein woord ertussen (conpatatas, depescado) altijd; twee gewone woorden alleen als het tweede met een
    // klinker begint (polloasado, viejosamigos): Spaanse samenstellingen doen dat zelden (sobremesa, abrelatas, girasol)
    if (st.some(function (x) { return CAM_KLEIN[camKaal(x)]; })) return s;
    return st.length === 2 && /^[aeiouáéíóú]/.test(camKaal(st[1])) ? s : null;
  }
  function camCorrigeer(tekst) {
    var V = camWoorden();
    // Losse tekens die aan een woord vastzitten (barra′, pescado´)
    tekst = String(tekst).replace(/([A-Za-zÀ-ÿ])[′″´`]+/g, "$1");
    // Afgebroken woorden (perso- na): aan elkaar als het samen een bestaand woord is, of geen van beide stukken een woord is (en het eerste minstens 3 letters heeft)
    tekst = tekst.replace(/([A-Za-zÀ-ÿ]{2,})- ([a-zà-ÿ]{2,})/g, function (heel, a, b) {
      var k = camKaal(a + b);
      return V[k] || (a.length >= 3 && !V[camKaal(a)] && !V[camKaal(b)]) ? a + b : heel;
    });
''')
vervang(A, '''      return w.length >= 10 && w === w.toUpperCase() && /^[A-ZÀ-Þ]+$/.test(w) ? (camSplits(w) || w) : w;''',
'''      if (w.length >= 10 && w === w.toUpperCase() && /^[A-ZÀ-Þ]+$/.test(w)) return camSplits(w) || w;
      return /^[A-ZÀ-Þ]?[a-zß-ÿ]+$/.test(w) ? (camSplitsKlein(w) || w) : w;''')
# 3. Woord-voor-woord-uitleg: eerst vaste uitdrukkingen (aceite de oliva = olijfolie), getallen en tijden blijven staan
vervang(A, '''    var gl = []; try { gl = wordGloss(zin) || []; } catch (e) { gl = []; }
    if (gl.length) return { tekst: gl.map(function (g) { return g.m; }).join(" · "), woord: true };''', '''    var gl = []; try { gl = camGloss(zin); } catch (e) { gl = []; }
    if (gl.length) return { tekst: gl.join(" · "), woord: true };''')
vervang(A, '''  function camVertaal(zin) {''', '''  var CAM_KAART = {
    primeros: m("voorgerechten", "starters", "Vorspeisen", "entrées"), entrantes: m("voorgerechten", "starters", "Vorspeisen", "entrées"),
    segundos: m("hoofdgerechten", "main courses", "Hauptgerichte", "plats principaux"), postres: m("desserts", "desserts", "Nachspeisen", "desserts"),
    total: m("totaal", "total", "Summe", "total"), cambio: m("wisselgeld", "change", "Wechselgeld", "monnaie rendue"),
    efectivo: m("contant", "cash", "bar", "espèces"), tarjeta: m("pinpas / creditcard", "card", "Karte", "carte bancaire")
  };
  function camGloss(zin) {
    var PH = (typeof PHRASES_ES !== "undefined" && PHRASES_ES[lang]) || {}, PF = (typeof FOTO_FRASEN !== "undefined" && FOTO_FRASEN[lang]) || {};
    var tw = String(zin).split(/\\s+/).filter(function (w) { return w.replace(/[¿?¡!.,;:…"“”()]+/g, ""); });
    var kaal = function (w) { return w.toLowerCase().replace(/[¿?¡!.,;:…"“”()]+/g, ""); };
    var heel = wordGloss(tw.join(" ")) || [], uit = [];
    // Eén woord op een kaart of bon (kopje of met een bedrag erachter): de betekenis op een menukaart of bon
    var woorden = tw.filter(function (w) { return /[A-Za-zÀ-ÿ]/.test(w); });
    if (woorden.length === 1 && camDoel() === "es" && CAM_KAART[kaal(woorden[0])]) {
      var kv = L(CAM_KAART[kaal(woorden[0])]);
      return tw.map(function (w) { return /[A-Za-zÀ-ÿ]/.test(w) ? kv : w.replace(/[¿?¡!.,;:…"“”()]+$/, ""); });
    }
    for (var i = 0; i < tw.length; i++) {
      var hit = null;
      for (var n = 4; n >= 2 && !hit; n--) {
        if (i + n > tw.length) continue;
        var c = tw.slice(i, i + n).map(kaal).join(" ");
        if (PF[c] !== undefined) hit = { n: n, v: PF[c] };
        else if (PH[c] !== undefined) hit = { n: n, v: PH[c] };
      }
      if (hit) { uit.push(hit.v); i += hit.n - 1; continue; }
      var g = heel.length === tw.length ? heel[i] : (wordGloss(tw[i]) || [])[0];
      var m0 = g ? g.m : "?";
      if (m0 === "?" && !/[A-Za-zÀ-ÿ]/.test(tw[i])) m0 = tw[i].replace(/[¿?¡!.,;:…"“”()]+$/, "");
      uit.push(m0);
    }
    return uit;
  }
  function camVertaal(zin) {''')
if AL:
    def vervang(pad, oud, nieuw, n=1):
        t = open(pad, encoding="utf8").read(); k = t.count(oud)
        if k != n: sys.exit("patch-fotowoorden: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
        open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))
# 4. Testhaak (alleen in de testversie, waar SP_TI bestaat): herstel en vertaling van Foto vertalen
t = open(A, encoding="utf8").read()
if "window.SP_TI = {" in t:
    vervang(A, "vertaal: function (t) { return esToLang(t); } };", "vertaal: function (t) { return esToLang(t); }, camCorr: function (t) { return camCorrigeer(t); }, camVertaal: function (t) { return camVertaal(camZin(t)).tekst; }, taal: function (x) { if (x) lang = x; return lang; } };")
print("fotowoorden: %s in %s" % ("%d woorden en uitdrukkingen" % len(rijen) if SPAANS else "alleen herstel (geen Spaanse woordenlijst)", D))
