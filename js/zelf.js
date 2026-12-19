// Zinnen over jezelf in de juiste vorm: de instelling "Mijn geslacht" (man of vrouw) kiest de vorm
// van de zinnen die de gebruiker zelf zegt, bijvoorbeeld "Je suis fatiguée" of "Estoy cansada".
// Alleen exacte zinnen uit deze lijst veranderen; zinnen van de ander blijven zoals ze zijn (behalve in de taalgids,
// waar de ander jou aanspreekt: "¿Estás aquí sola?").
// Gedeeld door alle vijf apps. Draait na content.js (en omzet.js) en situaties.js.
var ZELF = (function () {
  "use strict";
  var M2V = {
    // Frans
    "Aujourd'hui, je suis fatigué parce que j'ai beaucoup travaillé.": "Aujourd'hui, je suis fatiguée parce que j'ai beaucoup travaillé.",
    "C'était calme. Je me suis beaucoup reposé.": "C'était calme. Je me suis beaucoup reposée.",
    "Désolé, je ne peux pas aujourd'hui.": "Désolée, je ne peux pas aujourd'hui.",
    "Hier, je suis allé au cinéma avec mon ami.": "Hier, je suis allée au cinéma avec mon ami.",
    "Hier, je suis allé au cinéma avec un ami.": "Hier, je suis allée au cinéma avec un ami.",
    "Hier, je suis sorti avec mon ami.": "Hier, je suis sortie avec mon ami.",
    "Je crois que je vais étudier, mais je n'en suis pas sûr.": "Je crois que je vais étudier, mais je n'en suis pas sûre.",
    "Je ne sais pas, désolé.": "Je ne sais pas, désolée.",
    "Je ne suis pas sûr.": "Je ne suis pas sûre.",
    "Je suis allé au cinéma avec un ami. C'était très sympa.": "Je suis allée au cinéma avec un ami. C'était très sympa.",
    "Je suis allé au supermarché puis j'ai étudié.": "Je suis allée au supermarché puis j'ai étudié.",
    "Je suis fatigué aujourd'hui parce que j'ai beaucoup travaillé.": "Je suis fatiguée aujourd'hui parce que j'ai beaucoup travaillé.",
    "Je suis étudiant.": "Je suis étudiante.",
    "Je suis …, enchanté.": "Je suis …, enchantée.",
    "Je voyage seul.": "Je voyage seule.",
    "Oh, désolé. Tu as bien dormi ?": "Oh, désolée. Tu as bien dormi ?",
    "Rien de spécial, je me suis reposé à la maison.": "Rien de spécial, je me suis reposée à la maison.",
    "Salut ! Enchanté.": "Salut ! Enchantée.",
    "Un peu fatigué, mais ça va.": "Un peu fatiguée, mais ça va.",
    "Désolé, je dois y aller.": "Désolée, je dois y aller.",
    // Spaans
    "Creo que voy a estudiar, pero no estoy seguro.": "Creo que voy a estudiar, pero no estoy segura.",
    "Estoy un poco preocupado por algo.": "Estoy un poco preocupada por algo.",
    "No estoy seguro.": "No estoy segura.",
    "Un poco cansado, pero bien.": "Un poco cansada, pero bien.",
    "Viajo solo.": "Viajo sola.",
    // Duits
    "Ich bin Student.": "Ich bin Studentin."
  };
  // Taalgids (situaties-taalgids.js): extra zinnen met een vrouwelijke vorm
  if (typeof ZELF_EXTRA !== "undefined") Object.keys(ZELF_EXTRA).forEach(function (k) { if (!Object.prototype.hasOwnProperty.call(M2V, k)) M2V[k] = ZELF_EXTRA[k]; });
  var V2M = {};
  Object.keys(M2V).forEach(function (k) { V2M[M2V[k]] = k; });
  var huidig = false;

  function om(s, tabel) { return (typeof s === "string" && Object.prototype.hasOwnProperty.call(tabel, s)) ? tabel[s] : s; }
  // Loopt door een lijst met zinnen en zet elke bekende zin om; sleutels van objecten blijven gelijk.
  function loop(o, tabel) {
    if (!o || typeof o !== "object") return;
    if (Array.isArray(o)) { for (var i = 0; i < o.length; i++) { if (typeof o[i] === "string") o[i] = om(o[i], tabel); else loop(o[i], tabel); } return; }
    Object.keys(o).forEach(function (k) { if (typeof o[k] === "string") o[k] = om(o[k], tabel); else loop(o[k], tabel); });
  }
  function lijsten() {
    var l = [];
    // Alleen wat de gebruiker zelf zegt of kiest: geen voorbeeldzinnen van de grammatica (ALT, PATTERNS).
    ["PHRASES", "OPENERS", "HELP_OPTIONS", "STUCK", "TOPICS", "TALK"].forEach(function (n) { if (typeof window[n] !== "undefined") l.push(window[n]); });
    if (typeof window.REACT !== "undefined") window.REACT.forEach(function (r) { if (r.styles) l.push(r.styles); if (r.vervolg) r.vervolg.forEach(function (v) { if (v.styles) l.push(v.styles); }); });
    if (typeof window.SITUATIES !== "undefined") window.SITUATIES.forEach(function (s) {
      // jouw zinnen; in de taalgids ook die van de ander, want die spreekt jou aan ("¿Estás aquí sola?")
      (s.r || []).forEach(function (r) { if (r[0] === "j" || s.taalgids) l.push(r); });
      Object.keys(s.v || {}).forEach(function (i) { var r = (s.r || [])[+i]; if (r && (r[0] === "j" || s.taalgids)) l.push(s.v[i]); });
    });
    return l;
  }
  function zet(vrouw) {
    vrouw = !!vrouw;
    if (vrouw === huidig) return;
    var tabel = vrouw ? M2V : V2M;
    lijsten().forEach(function (o) { loop(o, tabel); });
    huidig = vrouw;
  }
  return { zet: zet, M2V: M2V };
})();
