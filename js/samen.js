// Samen vertalen: vergelijkt de eigen vertaling met die van het vertaalmodel (naar het Spaans).
// kies() geeft { staat, eerst, twee }:
//   "eens"     beide zeggen hetzelfde (op volgorde, lidwoorden, beleefdheid en gewone synoniemen na)
//   "zelfde"   andere woorden, maar terugvertaald komt er hetzelfde uit: de andere staat achter een uitklapregel
//   "verschil" ze zeggen iets anders: allebei tonen, met de terugvertaling, de waarschijnlijkste eerst
// Geen taalmodel; alleen woorden vergelijken. Zo kan elke stap getest worden (tests/test-samen.js).
(function (root) {
  "use strict";
  var WEG = " el la los las lo un una unos unas yo tu usted nosotros ustedes por favor de del al a mi su pues que ";
  var GELIJK = { quisiera: "quiero", queria: "quiero", querria: "quiero", queremos: "quiero", boleto: "billete", boletos: "billetes", ticket: "billete", retirar: "sacar", servicio: "bano", aseo: "bano", inodoro: "bano",
    movil: "telefono", celular: "telefono", solo: "solamente", ninos: "hijos", nino: "hijo", empleo: "trabajo", bici: "bicicleta", aun: "todavia", autobus: "bus", camarero: "mesero", medicinas: "medicamentos", medicina: "medicamentos",
    piso: "casa", apartamento: "casa", vivienda: "casa", coste: "cuesta", carro: "coche", parquear: "aparcar", estacionar: "aparcar", tomarnos: "hacernos", barriga: "estomago", horarios: "horario" };
  var SER = { soy: 1, eres: 1, es: 1, somos: 1, son: 1, era: 1, eran: 1, fue: 1, fueron: 1, sea: 1 }, ESTAR = { estoy: 1, estas: 1, esta: 1, estamos: 1, estan: 1, estaba: 1, estaban: 1, estuvo: 1, estuvieron: 1, este: 0 };
  // jij-vorm naar u-vorm; alleen gebruikt als de bron "u" zegt en het model jij maakte (de omweg via het Engels kent geen u)
  var USTED = { puedes: "puede", tienes: "tiene", hablas: "habla", quieres: "quiere", eres: "es", "estás": "está", vienes: "viene", sabes: "sabe", vives: "vive", recomiendas: "recomienda", necesitas: "necesita", vendes: "vende", aceptas: "acepta", trabajas: "trabaja", tu: "su", tus: "sus" };
  function kaal(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/n\u0303/g, "ñ").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zñ0-9 ]/g, " ").replace(/\s+/g, " ").trim(); }
  // Andere doeltalen: lidwoorden en beleefdheid weg, gewone synoniemen gelijk
  var WEG_T = { nl: " de het een ik je jij u we wij graag alstublieft alsjeblieft om te er dat ", en: " the a an i you we please to do does d would that ", de: " der die das den dem ein eine einen einem ich du sie wir bitte es ", fr: " le la les l un une des du de d je j tu vous nous s il plait est ce que " };
  var GELIJK_T = { nl: { kan: "mag", wil: "wil", willen: "wil", gaat: "vertrekt", kapot: "stuk", wc: "toilet" }, en: { like: "want", id: "want", "i'm": "am", cannot: "cant", could: "can", may: "can", large: "big", bathroom: "toilet" }, de: { will: "moechte", kann: "darf", kaputt: "defekt" }, fr: { veux: "voudrais", puis: "peux", pouvez: "peux", peux: "peux" } };
  var DOEL = "es";
  function kern(es) {
    if (DOEL !== "es") { var W = WEG_T[DOEL], G = GELIJK_T[DOEL]; return String(es).toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(function (w) { return w && W.indexOf(" " + w + " ") < 0; }).map(function (w) { return G[w] || w; }); }
    var t = " " + kaal(es) + " ";
    t = t.replace(/ (?:me|nos) gustaria /g, " quiero ").replace(/ (estoy|esta|estas|estamos|estan) (\S+?)(ando|iendo) /g, function (_, h, st) { return " @" + st.slice(0, 4) + " "; });
    return t.trim().split(" ").filter(function (w) { return w && WEG.indexOf(" " + w + " ") < 0; }).map(function (w) { w = GELIJK[w] || w; return USTED[w] || w; });
  }
  // Wat zit er in a en niet in b, en andersom ("@busc" past op "busco")
  function verschil(a, b) {
    a = a.slice(); b = b.slice();
    for (var i = a.length - 1; i >= 0; i--) {
      var j = -1;
      for (var k = 0; k < b.length && j < 0; k++) if (a[i] === b[k] || (a[i][0] === "@" && b[k].indexOf(a[i].slice(1)) === 0) || (b[k][0] === "@" && a[i].indexOf(b[k].slice(1)) === 0)) j = k;
      if (j >= 0) { a.splice(i, 1); b.splice(j, 1); }
    }
    return [a, b];
  }
  function score(bron, terug, woorden) {
    var a = woorden(bron), b = woorden(terug), n = 0, t = {};
    if (!a.length || !b.length) return 0;
    a.forEach(function (w) { t[w] = (t[w] || 0) + 1; }); b.forEach(function (w) { if (t[w]) { t[w]--; n++; } });
    return 2 * n / (a.length + b.length);
  }
  function serEstar(e, m) {
    if (DOEL !== "es") return false;
    var x = verschil(kern(e), kern(m));
    return x[0].length <= 2 && x[1].length <= 2 && x[0].some(function (w) { return SER[w]; }) && x[1].some(function (w) { return ESTAR[w]; });
  }
  // Zinsbouw die in het Spaans nooit kan: na poder geen heel werkwoord ("¿Puedo una servilleta?"), een lidwoord of "yo"
  // achteraan, of steeds dezelfde woorden (dan is het model de draad kwijt).
  // Andere doeltalen: woordcombinaties die daar nooit kunnen ("catch medicines", "does the lessons")
  var KAPOT_T = { en: /\bcatch(?:ing)? (?:the |my |some |any )?(?:medic|pill|tablet|antibio)|\bdoes the (?!news|series|business|gymnastics)\w+(?:ons|sses|ings|ers) (?:start|begin|open|close|leave|arrive|cost)\b|\bi has\b|\b(?:has|have) (?:fell|went|came|took|saw|ate|did)\b|\b(?:plus|more) late\b|\bi (?:looking|going|working|waiting)\b|\b(?:the|a|an|my)[.?!]*$/i, nl: /\bnaar (?:niemand|persoon)\b|\bnodig (?!om |voor |in |bij |op |van |met |en |of |tegen |maar |als )[a-z]+en[.?!]*$|\b(?:een|mijn)[.?!]*$|\b(?:moet|wil|kan|mag) (?:nemen|hebben|doen)[.?!]*$/i, de: /(?:^|\s)(?!ein |das |dieses |mein |ihr |kein )\S+ Medikament (?:ein)?nehmen/i, fr: /\b(?:à|de) le |\ba (?:tombé|allé|venu|arrivé|parti)\b|\b(?:que|la|un|une|des)\s*[.?!]*$|\battraper (?:des|le|les|mes) médic/i };
  // "Die Suppe zu salzig", "Die Straße gesperrt": het werkwoord is weg
  var ZONDER_WW = /^(?:Der|Die|Das|Mein\w*|Unser\w*) [A-ZÄÖÜ][a-zäöüß]+ (?:(?:zu|sehr|bereits|schon|leider) [a-zäöüß]+|ge[a-zäöüß]+t)[.!]?$/;
  function kapot(es, doel) { doel = doel || DOEL; if (doel === "de" && ZONDER_WW.test(es)) return true; if (doel === "es" && /rellam|\ba (?:lunes|martes|miércoles|jueves|viernes|sábado|domingo)\b/i.test(es)) return true; if (/\bcoger (?:l[ao]s |mis )?(?:medic|pastill)/i.test(es) && doel === "es") return true; if (doel !== "es") return !!(KAPOT_T[doel] && KAPOT_T[doel].test(es)) || /(\S+ \S+ )\1\1/i.test(es + " "); return !/\.\.\.|…/.test(es) && String(es).split(/[.!?]+(?=\s|$)/).some(function (z) { return z.trim() && kapotZin(z); }); }
  function kapotZin(es) {
    var t = " " + kaal(es.replace(/(^|\s)[Éé]l(?=\s)/g, "$1ella").replace(/(^|[\s¿¡])[Tt]ú(?=\s)/g, "$1usted")) + " ";
    if (/ (puedo|puedes|puede|podemos|pueden) (?!(usted|ustedes|no|yo|tu|a|tambien) )(?!\S*[aei]r([mtsln]\S{1,6})? )\S/.test(t)) return true;
    if (/ (un|la|los|las|su|de|en|con|para) $/.test(t) || / (?!que |soy |y |ni |o |como |tambien |tampoco |solo |entre )\S+ yo $/.test(t)) return true;
    if (/ (mi|tu|su|un|una) (le|me|se|el|la) /.test(t) || / el (esta|es|son) /.test(t)) return true;
    // "el dos días", "para me", "no tengo tu entender", "con nuestro comida"
    if (/ (el|un|una) (dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) \S+s /.test(t)) return true;
    if (/ (para|a|de|por|sin|en|con) (me|te|yo) (?!\S)/.test(t) && !/ a te /.test(t)) return true;
    if (/ (tengo|tienes|tiene|tenemos|tienen) (mi|tu|su) \S+[aei]r /.test(t) || / (nuestro|vuestro) \S+a /.test(t) && !/ (nuestro|vuestro) (dia|idioma|problema|mapa|programa|tema|sistema) /.test(t)) return true;
    // volgorde: "una extra cama", "tomar española clase"; kleur, nationaliteit en soort staan achter het zelfstandig naamwoord
    if (/ (un|una|el|la|los|las|tomar|quiero|tengo|dos|tres) (extra|español|española|espanola?|inglesa?|francesa?|alemana?|holandesa?|italiana?|vegetarian[oa]|vegan[oa]|roj[oa]|azul|negr[oa]|blanc[oa]|verde|amarill[oa]|caliente|electric[oa]) (?!(?:muy|mas|por|para|con|en|de|que|es|esta|son|no|sin|como|y|o|a|al|del|tambien|aqui|hoy|manana|gracias|me|le|te|se|lo|la) )[a-zñ]{4,} /.test(t)) return true;
    // "hace dolor", "he vivido todavía nunca", "dos café"
    if (/ (hace|hacen) dolor /.test(t) || / (he|has|ha|hemos|han) \S+[ai]do (todavia|aun) (nunca|ning\S+|nada|no) /.test(t)) return true;
    if (!/ (a|de|desde|hasta) las? (dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) /.test(t) && / (dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez) (?!mil |y |o |de |en |para |por |a |con )[a-zñ]*[aeo] (por favor )?$/.test(t)) return true;
    return /( \S+ \S+)\1\1/.test(t);
  }
  // Het model schrijft het vraagwoord vaak zonder accent: "¿Donde debo firmar?" -> "¿Dónde debo firmar?"
  function netjes(es) {
    return es.replace(/¿((?:A|De|En|Con|Por|Para|Desde|Hasta) )?(donde|cuando|como|que|quien|quienes|cual|cuales|cuanto|cuanta|cuantos|cuantas)(?![\wáéíóúñ])/gi, function (h, vz, w) {
      return "¿" + (vz || "") + w.replace(/^(ad)?([Dd])o/, "$1$2ó").replace(/^([Cc])uand/, "$1uánd").replace(/^([Cc])omo/, "$1ómo").replace(/^([Qq])ue$/, "$1ué").replace(/^([Qq])uien/, "$1uién").replace(/^([Cc])ual/, "$1uál").replace(/^([Cc])uant/, "$1uánt");
    });
  }
  // Modelvertaling in de u-vorm zetten als de bron u zegt. Zit er een losse "te" of "ti" in, dan blijven we ervan af.
  function beleefd(es) {
    if (/(^|[^\wáéíóúñ])(te|ti|contigo)(?![\wáéíóúñ])/i.test(es) || /(arte|erte|irte|ándote|éndote)(?![\wáéíóúñ])/i.test(es)) return es;
    return es.replace(/[\wáéíóúñÁÉÍÓÚÑ]+/g, function (w) { var n = USTED[w.toLowerCase()]; if (!n) return w; return w[0] !== w[0].toLowerCase() ? n[0].toUpperCase() + n.slice(1) : n; });
  }
  // o: { bron, eigen, warn, terugEigen, model, terugModel, woorden: functie, vorm: het model is u/jullie kwijt }
  function kies(o) {
    DOEL = o.doel || "es";
    var x = verschil(kern(o.eigen), kern(o.model)), ke = kapot(o.eigen), km = kapot(o.model);
    if (!x[0].length && !x[1].length) return { staat: "eens", eerst: "eigen" };
    // een zin met een woord dat niet bestaat ("neré") gaat achteraan; de andere vertaling komt bovenaan
    var ve = (o.vreemdEigen || []).length, vm = (o.vreemdModel || []).length;
    if (ke === km && !ve !== !vm) {
      var goed = score(o.bron, ve ? o.terugModel : o.terugEigen, o.woorden);
      return { staat: goed >= 0.6 ? "zelfde" : "verschil", eerst: ve ? "model" : "eigen", se: goed, sm: goed, onzeker: goed < 0.6 };
    }
    // verdwijnt er een kernwoord (pijn, niet, een getal), dan gaat die zin achteraan (js/kernwoorden.js)
    var me = o.mistEigen || 0, mm = o.mistModel || 0;
    if (ke === km && me !== mm) {
      var win = score(o.bron, me > mm ? o.terugModel : o.terugEigen, o.woorden);
      return { staat: win >= 0.45 ? "zelfde" : "verschil", eerst: me > mm ? "model" : "eigen", se: win, sm: win, onzeker: win < 0.45 };
    }
    // een zin die in het Spaans niet kan, valt af; is de andere ook onzeker, dan komt er een waarschuwing bij
    if (ke !== km) { var over = score(o.bron, ke ? o.terugModel : o.terugEigen, o.woorden); return { staat: "zelfde", eerst: ke ? "model" : "eigen", kapot: ke ? "eigen" : "model", se: over, sm: over, onzeker: over < 0.6 }; }
    // alleen man/vrouw verschilt (aburrida/aburrido): het model raakt dat vaak kwijt, de eigen vertaler niet
    if (x[0].length === 1 && x[1].length === 1 && x[0][0].length > 3 && x[0][0].replace(/[oa](s?)$/, "$1") === x[1][0].replace(/[oa](s?)$/, "$1")) return { staat: "eens", eerst: "eigen" };
    var se = score(o.bron, o.terugEigen, o.woorden), sm = score(o.bron, o.terugModel, o.woorden);
    if (serEstar(o.eigen, o.model)) return { staat: "zelfde", eerst: "model", se: se, sm: sm, onzeker: sm < 0.5 };
    // Het model altijd voor laten gaan is geprobeerd (22-12-2026, 290 zinnen): ongeveer evenveel beter als slechter, dus niet gedaan.
    var straf = o.vorm ? 0.2 : 0, eerst = (sm - straf > se + 0.15) || (o.warn && sm - straf > se) ? "model" : "eigen";
    // Ook geprobeerd (23-12-2026, 20 richtingen): het model voor laten gaan omdat de terugvertaling fouten verbergt. Op zinnen die de
    // regel niet kende 11 beter en 9 slechter, dus niet gedaan. Alleen aantoonbare fouten tellen (kapot, kernwoorden, aanspreekvorm).
    if (sm < 0.5) eerst = "eigen";
    return { staat: !o.warn && eerst === "eigen" && se >= 0.8 ? "zelfde" : "verschil", eerst: eerst, se: se, sm: sm };
  }
  root.SAMEN = { kies: kies, netjes: netjes, beleefd: beleefd, kapot: kapot, score: score, kern: kern };
})(typeof window !== "undefined" ? window : globalThis);
