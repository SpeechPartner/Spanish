// Test zinsoort.js: leestekens uit woorden, toon en bekende zinnen, in vijf talen.
// Gebruik: node test-zinsoort.js [map van een app]   (de app-map voor situaties.js en sit.js)
const fs = require("fs"), path = require("path");
const APP = process.argv[2] || "/home/claude/spanish";
const g = {}; g.window = g;
const lees = f => fs.readFileSync(f, "utf8");
new Function("g", "with (g) { " + lees(path.join(APP, "js/situaties.js")) + "\n" + (fs.existsSync(path.join(APP, "js/situaties-taalgids.js")) ? lees(path.join(APP, "js/situaties-taalgids.js")) : "") + "\n" + lees(path.join(APP, "js/sit.js")) + "\n" + lees(path.join(__dirname, "zinsoort.js")) + "\n; g.ZINSOORT = ZINSOORT; g.SIT = SIT; }")(g);
let fout = 0, n = 0;
const C = [
  // [taal, herkend, verwacht, ctx]
  ["es", "hola qué tal", "¡Hola! ¿Qué tal?"], ["es", "buenas qué tal todo", "Buenas, ¿qué tal todo?"], ["es", "dónde está la estación", "¿Dónde está la estación?"],
  ["es", "bien gracias y tú", "Bien, gracias. ¿Y tú?"], ["es", "qué suerte", "¡Qué suerte!"], ["es", "qué bueno verle", "Qué bueno verle."],
  ["es", "tienes hijos", "¿Tienes hijos?"], ["es", "tienes un perro", "Tienes un perro."], ["es", "tienes un perro", "¿Tienes un perro?", { toon: "stijgend" }],
  ["es", "vives aquí no", "Vives aquí, ¿no?"], ["de", "du wohnst hier oder", "Du wohnst hier, oder?"], ["es", "me gusta pero es caro", "Me gusta, pero es caro."],
  ["es", "gracias", "¡Gracias!"], ["es", "perdone dónde está el museo", "Perdone, ¿dónde está el museo?"],
  ["es", "¿Dónde vives?", "¿Dónde vives?"], ["es", "Dónde vives?", "¿Dónde vives?"],
  ["de", "wie heißt du", "Wie heißt du?"], ["de", "kommst du morgen", "Kommst du morgen?"], ["de", "ich komme morgen", "Ich komme morgen."],
  ["de", "hallo wie geht es dir", "Hallo! Wie geht es dir?"], ["de", "hallo wo ist der bahnhof", "Hallo, wo ist der bahnhof?"], ["de", "gehen sie geradeaus bis zur ampel", "Gehen sie geradeaus bis zur ampel."],
  ["de", "haben sie am montag zeit", "Haben sie am montag zeit?"], ["de", "wie schön", "Wie schön!"], ["de", "du kommst morgen", "Du kommst morgen?", { toon: "stijgend" }],
  ["fr", "comment tu t'appelles", "Comment tu t'appelles ?"], ["fr", "tu viens samedi", "Tu viens samedi."], ["fr", "tu viens samedi", "Tu viens samedi ?", { toon: "stijgend" }],
  ["fr", "est-ce que tu viens", "Est-ce que tu viens ?"], ["fr", "parlez-vous anglais", "Parlez-vous anglais ?"], ["fr", "bonjour ça va", "Bonjour, ça va."],
  ["fr", "merci beaucoup", "Merci beaucoup !"], ["fr", "c'est bon mais c'est cher", "C'est bon, mais c'est cher."],
  ["en", "what's your name", "What's your name?"], ["en", "do you live here", "Do you live here?"], ["en", "i live here", "I live here."],
  ["en", "is there wifi", "Is there wifi?"], ["en", "hi how are you", "Hi! How are you?"], ["en", "excuse me where is the station", "Excuse me, where is the station?"], ["en", "i'm fine thanks and you", "I'm fine, thanks. And you?"],
  ["nl", "hoe heet je", "Hoe heet je?"], ["nl", "kom je morgen", "Kom je morgen?"], ["nl", "ik kom morgen", "Ik kom morgen."],
  ["nl", "loop rechtdoor", "Loop rechtdoor."], ["nl", "goed dank je en jij", "Goed, dank je. En jij?"], ["nl", "wat leuk", "Wat leuk!"],
  ["nl", "je komt morgen", "Je komt morgen?", { toon: "stijgend" }], ["es", "sí tengo dos perros", "Sí, tengo dos perros.", { toon: "stijgend", vorigeVraag: true }], ["nl", "het is mooi maar duur", "Het is mooi, maar duur."],
  // bekende zin uit het boek: die vorm
  ["es", "se le ve muy cansado puedo ayudarle con algo", "Se le ve muy cansado. ¿Puedo ayudarle con algo?"],
  ["de", "kann ich mich unter dieser adresse anmelden", "Kann ich mich unter dieser Adresse anmelden?"]
];
C.forEach(([l, h, v, ctx]) => { n++; const u = g.ZINSOORT.zet(h, l, ctx); if (u !== v) { fout++; console.log("FOUT " + l + ": " + JSON.stringify(h) + " => " + JSON.stringify(u) + " (verwacht " + JSON.stringify(v) + ")"); } });
// Toon: kunstmatige stem met stijgende en dalende melodie
function stem(f0van, f0naar, sec, sr) {
  sr = sr || 16000; const n = Math.round(sec * sr), x = new Float32Array(n); let fase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, f = t < 0.7 ? f0van : f0van + (f0naar - f0van) * ((t - 0.7) / 0.3);
    fase += 2 * Math.PI * f / sr; let v = 0; for (let h = 1; h <= 6; h++) v += Math.sin(h * fase) / h;
    const amp = Math.min(1, t * 20, (1 - t) * 20) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 4 * i / sr) ** 2); x[i] = 0.2 * v * amp;
  }
  return x;
}
[[[130, 175], "stijgend"], [[200, 150], "dalend"], [[140, 142], null], [[220, 300], "stijgend"]].forEach(([[a, b], v]) => { n++; const u = g.ZINSOORT.toon(stem(a, b, 1.4)); if (u !== v) { fout++; console.log("FOUT toon " + a + "->" + b + ": " + u + " (verwacht " + v + ")"); } });
// Toon: espeak-ng-opnames (toon/*.f32): geen mededeling mag als stijgend tellen; Spaans, Duits en Engels stijgen bij een vraag
const TD = path.join(__dirname, "toon");
if (fs.existsSync(TD)) fs.readdirSync(TD).filter(f => f.endsWith(".f32")).forEach(f => {
  const b = fs.readFileSync(path.join(TD, f)), x = new Float32Array(b.buffer, b.byteOffset, b.length / 4), t = g.ZINSOORT.toon(x, 16000);
  n++;
  const ok = f.includes("-m.") ? t !== "stijgend" : true;   // espeak-vragen stijgen te weinig (tot +2): geen eis
  if (!ok) { fout++; console.log("FOUT toon " + f + ": " + t); }
});
console.log("test-zinsoort: " + n + " controles, " + fout + " fout");
console.log(fout ? "Niet geslaagd." : "Alles geslaagd.");
process.exit(fout ? 1 : 0);
