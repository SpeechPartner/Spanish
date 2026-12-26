// Gegenereerd door werk/ronde11/maak.py. Zinnen uit Per werkwoord als antwoord en als vaste vertaling in Gesprek.
var WKREACT = (function () {
  var T = ["de", "nl", "en", "fr", "es"], EXTRA = /*EXTRA*/{}, A = null, IDX = {}, LOS = {}, EIG = {}, S = GESPREKHULP.sleutel;
  function k(l) { return T.indexOf(l) + 1; }
  function vraag(t) { return /\?/.test(t); }
  // [zin van de ander, [antwoorden]]
  function data() {
    if (!A) { A = []; WERKWOORDEN.forEach(function (w) { w.z.forEach(function (r, i) { if (r[0] === "a") A.push([r, EXTRA[r[2]] || [w.z[i + 1]]]); }); }); }
    return A;
  }
  function idx(l) { if (!IDX[l]) { var o = IDX[l] = Object.create(null); data().forEach(function (x) { var s = S(x[0][k(l)]); if (!o[s]) o[s] = x; }); } return IDX[l]; }
  // Je en u gelijk maken, alleen om te vergelijken: "¿Tiene hijos?" = "¿Tienes hijos?"
  var LM = {
    nl: "u je uw je jij je jou je jouw je heeft heb hebt heb bent ben kunt kun wilt wil gaat ga doet doe ziet zie houdt hou",
    de: "sie du ihnen dir ihr dein ihre deine ihren deinen ihrer deiner hast hab haben hab bist sein sind sein kannst konn konnen konn willst woll wollen woll musst muss mussen muss weisst wiss wissen wiss siehst seh sehen seh gibst geb geben geb nimmst nehm nehmen nehm isst ess essen ess sprichst sprech sprechen sprech liest les lesen les vergisst vergess vergessen vergess magst mog mogen mog schlafst schlaf hilfst helf helfen helf fahrst fahr heisst heiss heissen heiss",
    fr: "vous tu te tu t tu toi tu payez pai paies pai paie pai votre ton vos tes ta ton avez as etes es allez vas faites fais voulez veux pouvez peux devez dois savez sais prenez prends buvez bois connaissez connais comprenez comprends venez viens partez pars lisez lis dormez dors attendez attends ecrivez ecris apprenez apprends dites dis",
    es: "su tu sus tu le te se te eres e es e usted "
  }, LMO = {};
  function los(t, l) {
    if (!LM[l]) return null;
    if (!LMO[l]) { var o = LMO[l] = Object.create(null), p = LM[l].split(" "); for (var i = 0; i < p.length; i += 2) o[p[i]] = p[i + 1]; if (l === "fr") Object.keys(o).forEach(function (q) { if (o[o[q]] === undefined) o[o[q]] = o[q]; }); }
    return S(t).split(" ").map(function (w) {
      if (LMO[l][w] !== undefined) return LMO[l][w];
      if (l === "es") return w.length > 2 ? w.replace(/s$/, "") : w;
      if (l === "nl") return w.length > 3 ? w.replace(/t$/, "") : w;
      if (l === "de") return w.length > 4 ? w.replace(/(est|st|en|e|t)$/, "") : w;
      return w.length > 4 ? w.replace(/(ez|es|e|s)$/, "") : w;
    }).filter(Boolean).join(" ");
  }
  function losIdx(l) { if (!LOS[l]) { var o = LOS[l] = Object.create(null); data().forEach(function (x) { var s = los(x[0][k(l)], l); if (s && !o[s]) o[s] = x; }); } return LOS[l]; }
  function zinnen(t) { return (String(t || "").match(/[^.!?…]+[.!?…]*/g) || []).map(function (x) { return x.trim(); }).filter(S); }
  // Welke zin is dit? u: gezegd met u, dan geen antwoorden met je
  function zoek(t, l) {
    var z = zinnen(t), laatst = z[z.length - 1] || "", x = idx(l)[S(t)] || idx(l)[S(laatst)], klopt = function (q) { return q && (!vraag(laatst) || vraag(q[0][k(l)])); };
    if (klopt(x)) return { x: x, u: false };
    var y = vraag(laatst) && losIdx(l)[los(laatst, l)];
    return y && vraag(y[0][k(l)]) ? { x: y, u: true } : null;
  }
  // Spreekt dit antwoord de ander met je aan?
  var JE = {
    nl: /\b(je|jij|jou|jouw|jullie|alsjeblieft)\b|\b(vraag|wacht|stuur|reserveer|help) (maar|bij|hem|er|me)\b/i, de: /\b(du|dich|dir|dein\w*|ihr|euch|hilf|schick|frag|warte|reservier|schau)\b/i,
    fr: /\b(tu|te|toi|ton|ta|tes|vous|aide-moi|demande|attends|envoie|réserve|regarde)\b|\bt'/i, es: /\b(te|ti|contigo|ayúdame|pregunta|espera|envíala|reserva|mira|empieza)\b/i };
  function metJe(r, l) { return l !== "en" && (JE[l].test(r[k(l)]) || (l === "es" && JE.nl.test(r[2].replace(/dank je|alsjeblieft/gi, "")))); }
  function o(l) { return function (r) { return { es: r[k(l)], m: { de: r[1], nl: r[2], en: r[3], fr: r[4], es: r[5] } }; }; }
  function antwoorden(t, l) {
    var v = zoek(t, l); if (!v) return [];
    return v.x[1].filter(function (r) { return !v.u || !metJe(r, l); }).map(o(l));
  }
  // Vaste vertaling van wat de ander zegt
  function vertaal(t, van, naar) { var x = van === naar || !k(van) || !k(naar) ? null : idx(van)[S(t)]; return x && vraag(t) === vraag(x[0][k(van)]) ? x[0][k(naar)] : null; }
  // En van wat jij zegt: alle zinnen van Per werkwoord
  function eigen(t, van, naar) {
    if (van === naar || !k(van) || !k(naar)) return null;
    if (!EIG[van]) { var e = EIG[van] = Object.create(null); ["ik", "r", "a"].forEach(function (wie) { WERKWOORDEN.forEach(function (w) { if (!w.voor || w.voor === van || w.voor === naar) w.z.forEach(function (r) { var s = S(r[k(van)]); if (r[0] === wie && !e[s]) e[s] = r; }); }); }); }
    var r = EIG[van][S(t)]; return r && vraag(t) === vraag(r[k(van)]) ? r[k(naar)] : null;
  }
  return { data: data, zoek: zoek, antwoorden: antwoorden, vertaal: vertaal, eigen: eigen, los: los };
})();
