// Regels van samen.js zonder vertaalmodel: onmogelijk Spaans herkennen, goed Spaans met rust laten, accenten op vraagwoorden.
require(require("path").resolve(process.argv[2] || __dirname + "/../testindeling/js/samen.js"));
var f = 0, n = 0; function c(a, b, w) { n++; if (a !== b) { f++; console.log("  FOUT", w, a); } }
["Buscamos un piso con el dos dormitorios.", "¿Puede traducir alguien esta para me?", "Perdón, no tengo tu entender.", "¿Vienes mañana con nuestro comida?", "¿Puedo una mesa?"].forEach(function (z) { c(SAMEN.kapot(z), true, z); });
["Creo que él está bien.", "Sí, se puede. Actívelo en los ajustes.", "Es para mí.", "Busco un piso de dos dormitorios.", "Es nuestro problema.", "¿Puedo pagar con tarjeta?", "Tengo tu número.", "Los dos hermanos están aquí.", "¿Te traigo una?", "Sí, soy yo.", "Es lo que se usa para..."].forEach(function (z) { c(SAMEN.kapot(z), false, z); });
c(SAMEN.netjes("¿Donde debo firmar?"), "¿Dónde debo firmar?", "donde"); c(SAMEN.netjes("¿Por que no?"), "¿Por qué no?", "por que"); c(SAMEN.netjes("Cuando llegue, te llamo."), "Cuando llegue, te llamo.", "geen vraag"); c(SAMEN.netjes("¿Comemos?"), "¿Comemos?", "comemos");
console.log(f ? f + " van " + n + " fout" : n + " controles geslaagd"); process.exit(f ? 1 : 0);
