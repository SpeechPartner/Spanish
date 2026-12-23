// "Bedoel je deze zin?": zoekt bij een onzekere vertaling de nagekeken zin uit het situatieboek en de taalgids die er het
// meest op lijkt. BEDOEL.zoek(zin, taal, max) geeft [{ bron, es, score }]. De gebruiker ziet de zin in zijn eigen taal en
// kiest zelf; er wordt niets automatisch vervangen. Geen taalmodel: woorden, afgeleid tot een stam of tot het Spaanse woord
// uit de woordenlijst (stuk en kapot worden allebei "roto"), en zeldzame woorden tellen zwaarder dan gewone.
(function (root) {
  "use strict";
  var KLEIN = {
    nl: "de het een en of maar dan dat die dit er ik je u we ze hij zij jij wij jullie me mij mijn jouw uw ons onze is ben bent zijn was heb hebt heeft hebben wil wilt willen kan kunt kunnen mag moet zou graag even ook nog al wel eens hier daar te van voor met in op aan bij naar om als heel erg zo alstublieft alsjeblieft hallo hoi dank bedankt sorry goed goedemorgen goedemiddag gaat ga komt gaan hem haar wat worden wordt",
    en: "the a an and or but then that this there i you we they he she me my your our is am are was be been have has had do does did want would like can could may must to of for with in on at by from if very so please hello hi thanks thank sorry good morning it its s re ll ve m t d will just some any",
    de: "der die das den dem ein eine einen einem einer und oder aber dann dies dieses es ich du sie wir ihr er mich mir mein meine meinen dein deine ihre ihren unser ist bin bist sind war habe hast hat haben will wollen kann konnen koennen darf muss wurde wuerde gern gerne auch noch schon mal hier da zu von fur fuer mit in im an am bei nach um wenn sehr so bitte hallo danke entschuldigung gut guten tag morgen moechte moechten",
    fr: "le la les l un une des du de d et ou mais ce cette ces il elle je j tu vous nous ils me m moi mon ma mes ton ta votre vos notre est suis es sont etait ai as a avez avons ont veux voudrais voudrait peux peut pouvez puis dois aussi encore deja ici pour avec dans en sur au aux chez si tres bien s plait bonjour salut merci pardon que qu c y ne n",
    es: "el la los las un una unos unas y o pero que de del al a en con por para si me te se lo le nos yo tu usted el ella mi tu su es son esta estoy soy hay he ha han tengo tiene tienes quiero quiere puedo puede puedes muy ya tambien aqui este esta esto eso hola gracias favor perdon buenos buenas dias tardes"
  };
  // Woorden die in gewone zinnen hetzelfde bedoelen en die de woordenlijst niet bij elkaar brengt
  var ZELFDE = {
    nl: [["stuk", "kapot", "defect", "doethetniet", "werktniet"], ["kaartje", "ticket", "treinkaartje", "buskaartje", "kaartjes"], ["wc", "toilet", "toiletten"], ["pinnen", "pinpas", "pin", "kaart", "creditcard", "bankpas"], ["kosten", "kost", "prijs", "duur"], ["dokter", "huisarts", "arts"], ["medicijn", "pil", "pillen", "tabletten", "medicijnen"], ["afrekenen", "rekening", "betalen"], ["kwijt", "verloren", "verlies"], ["gestolen", "bestolen", "gejat"], ["huren", "huur"], ["baan", "werk", "werken"], ["telefoon", "mobiel", "mobieltje"], ["ziek", "beroerd"], ["snappen", "snap", "begrijp", "begrijpen"], ["vertrekt", "vertrek", "gaat"], ["boodschappen", "winkelen"], ["overstappen", "overstap"]],
    en: [["broken", "notworking", "doesntwork"], ["toilet", "bathroom", "restroom", "loo"], ["doctor", "gp"], ["bill", "check"], ["lost", "missing"], ["phone", "mobile", "cell"], ["cost", "costs", "price", "much"], ["medicine", "pill", "pills", "tablets"], ["job", "work"], ["flat", "apartment"]],
    de: [["kaputt", "defekt", "funktioniertnicht", "gehtnicht"], ["toilette", "wc", "klo"], ["arzt", "hausarzt"], ["kostet", "kosten", "preis", "teuer"], ["handy", "telefon"], ["verloren", "weg"], ["job", "arbeit"], ["fahrkarte", "ticket"]],
    fr: [["casse", "panne", "marchepas", "fonctionnepas"], ["toilettes", "wc"], ["docteur", "medecin"], ["coute", "prix", "combien", "cher"], ["portable", "telephone"], ["perdu", "perdue"], ["billet", "ticket"], ["travail", "boulot"]],
    es: [["rota", "roto", "estropeada", "estropeado", "averiada", "nofunciona"], ["bano", "aseo", "servicio", "servicios", "lavabo"], ["medico", "doctor"], ["movil", "telefono", "celular"], ["cuesta", "vale", "precio", "cuanto"], ["billete", "boleto"], ["trabajo", "empleo"], ["piso", "apartamento"], ["perdido", "perdida"], ["cuenta", "pagar"], ["duele", "dolor"]]
  };
  var IDX = {};
  function kaal(s, l) {
    s = String(s || "").toLowerCase(); if (l === "de") s = s.replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
    s = " " + s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim() + " ";
    if (l === "nl") s = s.replace(/ (?:doet|doen) het niet(?: meer)? /, " doethetniet ").replace(/ (?:werkt|werken)(?: \w+)? niet(?: meer)? /, " werktniet ");
    if (l === "en") s = s.replace(/ (?:doesn t|don t|is not|isn t|not) work(?:ing)?(?: anymore)? /, " notworking ").replace(/ how much /, " much ");
    if (l === "de") s = s.replace(/ (?:funktioniert|geht)(?: \w+)? nicht(?: mehr)? /, " funktioniertnicht ");
    if (l === "fr") s = s.replace(/ (?:marche|marchent|fonctionne|fonctionnent) (?:pas|plus) /, " marchepas ");
    if (l === "es") s = s.replace(/ no (?:funciona|funcionan|va) /, " nofunciona ");
    return s.trim();
  }
  function stam(w, l) {
    if (l === "nl") w = w.replace(/^ge(?=\w{4,}[dt]$)/, "").replace(/(?:tjes?|jes?|en|e|t|s)$/, function (x, i) { return i >= 3 ? "" : x; }).replace(/([b-df-hj-np-tv-z])\1$/, "$1").replace(/aa|ee|oo|uu/g, function (x) { return x[0]; });
    else if (l === "de") w = w.replace(/^ge(?=\w{4,}[nt]$)/, "").replace(/(?:en|er|es|e|n|t|s)$/, function (x, i) { return i >= 4 ? "" : x; });
    else if (l === "en") w = w.replace(/(?:ing|ed|es|s)$/, function (x, i) { return i >= 3 ? "" : x; });
    else if (l === "es") w = w.replace(/(?:ando|iendo|ados?|adas?|ar|er|ir|es|as|os|a|o|e|s)$/, function (x, i) { return i >= 3 ? "" : x; });
    else w = w.replace(/(?:ees?|es|er|ez|ent|e|s)$/, function (x, i) { return i >= 4 ? "" : x; });
    return w;
  }
  function klein(l) { var o = KLEIN[l]; if (typeof o === "string") { var m = Object.create(null); o.split(" ").forEach(function (w) { m[w] = 1; }); KLEIN[l] = o = m; } return o; }
  function groep(l) { var g = ZELFDE[l]; if (Array.isArray(g)) { var m = Object.create(null); g.forEach(function (r, i) { r.forEach(function (w) { m[w] = "#" + i; m[stam(w, l)] = "#" + i; }); }); ZELFDE[l] = g = m; } return g; }
  function begrippen(tekst, l) {
    var k = klein(l), g = groep(l), W = typeof DOELDICT !== "undefined" ? DOELDICT.D : typeof DICTS !== "undefined" ? DICTS : {}, D = W[l] || {}, uit = [];
    kaal(tekst, l).split(" ").forEach(function (w) {
      if (!w || k[w]) return;
      var pijn = l === "nl" && /^(\w{3,})pijn$/.exec(w);
      (pijn ? [pijn[1], "pijn"] : [w]).forEach(function (x) {
        var s = stam(x, l), n = [s], e = Object.prototype.hasOwnProperty.call(D, x) && String(D[x]);
        if (g[x] || g[s]) n = [g[x] || g[s]];
        else if (e && /^\S{3,}$/.test(e)) n.push("=" + e.toLowerCase());
        uit.push(n);
      });
    });
    return uit;
  }
  function index(l, doel) {
    var sl0 = l + doel; if (IDX[sl0]) return IDX[sl0];
    var rijen = [], df = Object.create(null), gezien = Object.create(null), k = SIT.KOL[l];
    function erbij(b, e) {
      var sl = SIT.sleutel(b); if (!b || !e || gezien[sl] || /\[/.test(b) || b.length > 110) return; gezien[sl] = 1;
      var beg = begrippen(b, l); if (!beg.length) return;
      rijen.push({ bron: b, es: e, beg: beg }); var s = Object.create(null);
      beg.forEach(function (n) { n.forEach(function (x) { s[x] = 1; }); }); Object.keys(s).forEach(function (x) { df[x] = (df[x] || 0) + 1; });
    }
    SITUATIES.forEach(function (s) {
      function rij(b, e) { var zb = SIT.zinnen(b), ze = SIT.zinnen(e); if (zb.length === ze.length && zb.length > 1) zb.forEach(function (z, i) { erbij(z, ze[i]); }); erbij(b, e); }
      s.r.forEach(function (r) { rij(r[k], r[SIT.KOL[doel]]); });
      Object.keys(s.v || {}).forEach(function (i) { s.v[i].forEach(function (v) { rij(v[k - 1], v[SIT.KOL[doel] - 1]); }); });
    });
    if (typeof BETEKENIS !== "undefined") BETEKENIS.lijst.forEach(function (x) { var u = (x[doel] || [])[0]; if (u) (x[l] || []).forEach(function (z) { if (!/[{\[]/.test(z + u)) erbij(z, u); }); });
    var KR = { es: 0, nl: 1, en: 2, de: 3, fr: 4 }, c = KR[l], cd = KR[doel];
    if (typeof BEDOEL_ZINNEN !== "undefined") BEDOEL_ZINNEN.forEach(function (x) { erbij(x[c], x[cd]); });
    if (doel !== "es" && typeof OPENTAAL !== "undefined") OPENTAAL._vaste.forEach(function (x) { erbij(x[c], x[cd]); });
    return (IDX[sl0] = { rijen: rijen, df: df });
  }
  var VRAAG = { nl: /^(?:wat|waar|wie|wanneer|hoe|hoeveel|welke?|waarom|kan|kunt|kunnen|mag|heeft|hebt|heb|is|zijn|bent|moet|gaat|wil|wilt|zou) /, en: /^(?:what|where|who|when|how|which|why|can|could|may|do|does|did|is|are|have|has|would|will) /, de: /^(?:was|wo|wer|wann|wie|welche\w*|warum|kann|koennen|darf|haben|hast|hat|ist|sind|muss|gibt) /, fr: /^(?:ou|que|quoi|qui|quand|comment|combien|quel\w*|pourquoi|est ce|avez|puis|pouvez|peut) /, es: /^(?:que|donde|quien|cuando|como|cuanto|cuanta|cual|por que|puedo|puede|puedes|tiene|tienes|hay|esta) / };
  function vraag(t, l) { return /\?/.test(t) || (VRAAG[l] && VRAAG[l].test(kaal(t, l) + " ")); }
  function getal(t) { return (String(t).match(/\d+/g) || []).join(" "); }
  function zoek(tekst, l, max, doel) {
    doel = doel || "es";
    if (typeof SITUATIES === "undefined" || typeof SIT === "undefined" || !KLEIN[l]) return [];
    var I = index(l, doel), N = I.rijen.length, q = begrippen(tekst, l), v = vraag(tekst, l), g = getal(tekst); if (!q.length) return [];
    function gew(n) { var d = Math.min.apply(null, n.map(function (x) { return I.df[x] || 0.5; })); return Math.log(1 + N / d); }
    var qw = q.map(gew), qs = qw.reduce(function (a, b) { return a + b; }, 0), uit = [];
    I.rijen.forEach(function (r) {
      var over = r.beg.slice(), raak = 0, n = 0;
      q.forEach(function (a, i) { for (var j = 0; j < over.length; j++) if (over[j].some(function (x) { return a.indexOf(x) >= 0; })) { raak += Math.min(qw[i], gew(over[j])); n++; over.splice(j, 1); break; } });
      if (!n) return;
      if (raak < qs * 0.62 || (qw.length < 3 && n < qw.length && raak < qs * 0.8)) return;      // het belangrijkste woord moet terugkomen
      var rs = r.beg.reduce(function (a, b) { return a + gew(b); }, 0), s = 2 * raak / (qs + rs);
      if (v !== vraag(r.bron, l)) s -= 0.3;
      if (getal(r.bron) !== g) s -= 0.15;
      if (typeof KERNWOORD !== "undefined") { if (KERNWOORD.mist(tekst, l, r.es, doel).length) s -= 0.35; if (KERNWOORD.omgekeerd(tekst, l, r.es, doel)) s -= 0.25; }
      if (n === 1 && (q.length > 2 || r.beg.length > 2)) s -= 0.15;
      if (s >= GRENS) uit.push({ bron: r.bron, es: r.es, score: Math.round(s * 100) / 100 });
    });
    uit.sort(function (a, b) { return b.score - a.score || a.bron.length - b.bron.length; });
    var es = {}; uit = uit.filter(function (x) { if (es[x.es]) return false; es[x.es] = 1; return true; });
    var top = uit.length ? uit[0].score : 0;
    return uit.filter(function (x) { return x.score >= top - 0.15; }).slice(0, max || 2);
  }
  var GRENS = 0.58;
  root.BEDOEL = { zoek: zoek, _grens: function (g) { GRENS = g; } };
})(typeof window !== "undefined" ? window : globalThis);
