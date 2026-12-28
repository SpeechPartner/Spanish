#!/usr/bin/env python3
# Ronde 17 (28-12-2026): zinnen ontleden en opnieuw opbouwen (scheidbare werkwoorden, voornaamwoorden, u/je, vaste uitdrukkingen);
# u blijft u in de vier andere apps; meer zinnen achter elkaar worden per zin met het vertaalmodel vergeleken.
import sys,os,shutil
D=sys.argv[1]; HM=os.path.dirname(os.path.abspath(__file__))
F=dict(A="js/app.js",Z="js/zin-in.js",X="index.html",S="sw.js",H="js/hulp.js"); T={k:open(os.path.join(D,p),encoding="utf8").read() for k,p in F.items()}
if "ZINBOUW" in T["A"]: sys.exit("patch-ronde17: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde17: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
shutil.copy(HM+"/zinbouw.js",D+"/js/zinbouw.js")
v("X",'<script src="js/hulp.js"></script>','<script src="js/hulp.js"></script>\n<script src="js/zinbouw.js"></script>')
v("S",'  "./js/hulp.js",','  "./js/hulp.js",\n  "./js/zinbouw.js",')
v("A","  function translateOneRuw(text) {",'''  // Zinnen die de app zelf kan ontleden en opbouwen (zinbouw.js): "Ik stuur ze u nu toe", "Ik heb haast"
  function bouwVertaal(text, van, naar) {
    if (typeof ZINBOUW === "undefined") return null;
    // een vaste zin van de zinsmodule gaat voor ("Hij belt zijn moeder op zondag" = los domingos)
    try { if (van === "nl" && typeof ZINC !== "undefined" && ZINC.NLIDX && ZINC.NLIDX[ZINC.normKey(text)]) return null; } catch (e) {}
    var t = ZINBOUW.vertaal(text, van, naar, { formeel: van !== "en" });
    return t ? { text: t, bank: true, bouw: true, grammar: true, parts: [], missing: [] } : null;
  }
  function translateOneRuw(text) {''')
v("A","    if (bk) return bk;\n    var from = lang,","    if (bk) return bk;\n    var zb = bouwVertaal(text, lang, sitDoel()); if (zb) return zb;\n    var from = lang,")
van='    var from = "es", to = lang;' if '    var from = "es", to = lang;' in T["A"] else '    var from = (IS_ES ? "es" : DOELC), to = lang;'
v("A","    if (bk) return bk;\n"+van,"    if (bk) return bk;\n    var zb = bouwVertaal(text, sitDoel(), lang); if (zb) return zb;\n"+van)
# de vaste, nagekeken zinnen van Gesprek gaan voor een zelf gebouwde zin
v("A","if (ez && !(r && r.text && gVast(r))) return","if (ez && !(r && r.text && gVast(r) && !r.bouw)) return")
v("A","!r.unsupported && gVast(r) ? null : WKREACT.vertaal(es, sitDoel(), lang);","!r.unsupported && gVast(r) && !r.bouw ? null : WKREACT.vertaal(es, sitDoel(), lang);")
# meer zinnen: per zin vergelijken, nagekeken zinnen blijven zoals ze zijn
v("A","  function samenVraag(bron, eigen, warn) {",'''  function samenDelen(t) { return String(t || "").trim().replace(/([.!?…]+)\\s+/g, "$1\\u0001").split("\\u0001").map(function (x) { return x.trim(); }).filter(function (x) { return clean(x); }); }
  function samenVraag(bron, eigen, warn) {
    var dl = samenDelen(bron); if (dl.length < 2 || dl.length > 6) return samenVraag1(bron, eigen, warn);
    return dl.reduce(function (p, z) {
      return p.then(function (l) {
        var r = translateText(z), e = r && r.text ? r.text : "";
        if (e && gVast(r)) { l.push({ staat: "vast", eerst: "eigen", tekst: e, terug: z, onzeker: false, vreemd: [], mist: [], andere: null }); return l; }
        return samenVraag1(z, e, !!(e && samenWarn(z, r))).then(function (k) { l.push(k); return l; });
      });
    }, Promise.resolve([])).then(function (l) {
      var een = function (f) { return l.map(f).join(" "); }, heeft = function (s) { return l.some(function (k) { return k.staat === s; }); }, plat = function (n) { return [].concat.apply([], l.map(function (k) { return k[n] || []; })); };
      var ander = l.some(function (k) { return k.andere; });
      return { staat: heeft("verschil") ? "verschil" : heeft("zelfde") ? "zelfde" : heeft("alleen") ? "alleen" : "eens", eerst: l.some(function (k) { return k.eerst === "model"; }) ? "model" : "eigen",
        tekst: een(function (k) { return k.tekst; }), terug: een(function (k) { return k.terug; }), onzeker: l.some(function (k) { return k.onzeker; }), vreemd: plat("vreemd"), mist: plat("mist"), res: (l.filter(function (k) { return k.res; })[0] || {}).res,
        andere: ander ? { tekst: een(function (k) { return (k.andere || k).tekst; }), terug: een(function (k) { return (k.andere || k).terug; }), vreemd: [], mist: [] } : null };
    });
  }
  function samenVraag1(bron, eigen, warn) {''')
v("A","!r.sit && !r.sentences); }","!r.sit && !(r.sentences && gVast(r))); }")
# foutsoorten uit de verse proef: "ze" + enkelvoud, mijn man, vijf jaar, u als voorwerp, letterlijk vertaald partikel
v("A","  function translateOne(text) { return nazorg(translateOneRuw(vooraf(text, lang)), sitDoel(), text, lang); }",r'''  // "Ze komt" is zij (enkelvoud), "ze komen" is meervoud; de vertaler las "ze" altijd als meervoud
  var ZE_WH = /^(waar|wanneer|waarom|hoe|wat|wie|hoe laat|hoe lang|hoe oud)$/i, ZE_MV = /(en|aan|oen|ien|zijn)$/i;
  function zeEnkel(t) {
    var m = /^(\s*(?:(?:ja|nee|sorry|oké),?\s+)?)ze\s+([a-zë]+)/i.exec(t);
    if (m) return ZE_MV.test(m[2]) ? t : t.replace(/\b(z)e\b/i, "$1ij");
    m = /^\s*(?:(\S+(?: laat| lang| oud)?)\s+)?([a-zë]+)\s+ze\b/i.exec(t);
    if (m && /\?\s*$/.test(t) && (!m[1] || ZE_WH.test(m[1])) && !ZE_MV.test(m[2]) && (/t$/i.test(m[2]) || /^(is|kan|wil|mag|zal|zou|was|had|kwam|ging)$/i.test(m[2]))) return t.replace(/\bze\b/i, "zij");
    return t;
  }
  var NZ_TEL = "(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|quince|veinte|treinta|[2-9]|[1-9][0-9]+)";
  // Fouten die in elke zin kunnen zitten; geeft null als de zin niet te redden is (liever geen vertaling dan een foute)
  function nazorgSoort(r, naar, bron, van) {
    if (!r || !r.text || r.whole || r.bouw) return r;
    var t = r.text;
    if (van === "nl") {
      if (/\b(mijn|je|jouw|haar|uw) man\b/i.test(bron)) t = naar === "es" ? t.replace(/\b(mi|tu|su) hombre\b/gi, "$1 marido") : naar === "fr" ? t.replace(/\b(mon|ton|son|votre) homme\b/gi, "$1 mari") : naar === "en" ? t.replace(/\b(my|your|her) man\b/gi, "$1 husband") : t;
      if (/\b(mijn|je|jouw|zijn|uw) vrouw\b/i.test(bron) && naar === "en") t = t.replace(/\b(my|your|his) woman\b/gi, "$1 wife");
    }
    if (naar === "es") t = t.replace(new RegExp("\\b" + NZ_TEL + " (año|mes|hora|día|semana|minuto)(?![\\wáéíóúñ])", "gi"), function (h, n, w) { return n + " " + (w === "mes" ? "meses" : w + "s"); });
    if (naar === "de") t = t.replace(/\bauf ((?:zwei|drei|vier|fünf|sechs|sieben|acht|neun|zehn|\d+) (?:Minuten|Stunden|Tage|Wochen|Monate|Jahre)) gewartet/, "$1 gewartet");
    if (van === "nl" && naar === "es" && !r.bank) {
      var b = " " + String(bron).toLowerCase().replace(/[^a-zëéï ]/g, " ").replace(/\s+/g, " ").trim() + " ", uit = " " + t.toLowerCase().replace(/[¿¡?!.,;]/g, " ").replace(/\s+/g, " ").trim() + " ", kapot = false;
      // "Pago mañana usted": u is hier voorwerp, geen onderwerp
      if (/ (ik|we|wij|hij|jullie) (\S+ )*u /.test(b) && / usted /.test(uit) && !/ (a|con|de|para|por|en|sin|que|como|y) usted /.test(uit)) kapot = true;
      // het losse deel van een scheidbaar werkwoord letterlijk vertaald
      if (/ terug /.test(b) && / espalda /.test(uit) || / toe /.test(b) && / cerrad[oa] /.test(uit) || / mee /.test(b) && / usad[oa] /.test(uit) || / af /.test(b) && / apagad[oa] /.test(uit) || / weg /.test(b) && / camino /.test(uit) || / laten /.test(b) && / reglas /.test(uit)) kapot = true;
      // twee voornaamwoorden als losse woorden: "el me", "me digos"
      if (/ (el|la) (me|te|le|nos) (?!(han|ha|he) )/.test(uit) && !/ (en|a|de|por) (el|la) /.test(uit) || / (el|luego|mañana) tú $/.test(uit) || / me \S+[aeo]gos /.test(uit)) kapot = true;
      if (kapot) return { text: null, parts: r.parts || [], missing: r.missing || [], unsupported: true };
    }
    if (t !== r.text) { r = Object.assign({}, r); r.text = t; }
    return r;
  }
  function translateOne(text) {
    var tz = lang === "nl" ? zeEnkel(text) : text;
    if (tz !== text) {   // een vaste zin met "ze" is al goed vertaald
      var r0 = vertaalEen(text), enk = { es: /^¿?ella /i, de: /^sie (?!sind )\S+[^n](?: |$)/i, fr: /^elle /i, en: /^she /i }[sitDoel()];
      if (r0 && r0.text && (r0.whole || r0.bank && !r0.bouw || enk && enk.test(r0.text))) return r0;
    }
    // "Waar woont ze?": de vraag met "zij" lukt vaak niet, met "hij" wel; daarna wordt hij weer zij
    if (tz !== text && /\?\s*$/.test(text) && /\bzij\b/i.test(tz)) {
      var rh = vertaalEen(tz.replace(/\bzij\b/i, "hij"));
      if (rh && rh.text) {
        var d = sitDoel(), t = rh.text, zo = { de: [/\ber\b/, "sie", /\bEr\b/, "Sie"], fr: [/\bil\b/, "elle", /\bIl\b/, "Elle"], en: [/\bhe\b/, "she", /\bHe\b/, "She"] }[d];
        if (zo) t = t.replace(zo[0], zo[1]).replace(zo[2], zo[3]); else if (d === "es") t = t.replace(/\bél\b/, "ella").replace(/(está \S+)o(\s*\??)$/i, "$1a$2");
        if (t !== rh.text || d === "es") { rh = Object.assign({}, rh); rh.text = t; return rh; }
      }
    }
    return vertaalEen(tz);
  }
  function vertaalEen(tz) { return nazorgSoort(nazorg(translateOneRuw(vooraf(tz, lang)), sitDoel(), tz, lang), sitDoel(), tz, lang); }''')
# "Se los envío" is goed Spaans: niet als wartaal afkeuren
v("H","function brij(t, l) { return l === \"es\"","function brij(t, l) { if (l === \"es\") t = String(t).replace(/\\bse (lo|la|los|las) (?=\\S)/gi, \"$1 \"); return l === \"es\"")
# u als onderwerp of voorwerp: niet "hij" of "hem"
v("Z",'''    // Nederlands "vertrekken" is niet "uitgaan"''','''    // Nederlands "u": het Spaanse "puede" of "le" zegt niet of het u of hij is
    if (fromNl && c && c.s && /\\bu\\b/i.test(text0)) {
      var uDer = /\\b(hij|zij|ze|hem|haar|die|dat|dit|het|iemand|wie|men)\\b/i.test(text0);
      if (c.s.p === 2 && !c.s.np && !c.s.formal && !uDer) { c.s.formal = true; c.s.g = null; }
      else if (c.s.p !== 2 && !uDer) [c.io, c.o].forEach(function (x) { if (x && x.p === 2 && !x.np && (x === c.io || x.k === "pron")) { x.formal = true; x.g = null; } });
    }
    // Nederlands "vertrekken" is niet "uitgaan"''')
for k,p in F.items(): open(os.path.join(D,p),"w",encoding="utf8").write(T[k])
print("patch-ronde17: klaar")
