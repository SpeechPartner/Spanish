#!/usr/bin/env python3
# Testversie: Foto vertalen, weergave B (vertaalde lijst met kopjes, prijs naast de tekst) en C (vertaling op de foto).
# Gebruik: python3 patch-camera2.py <map van de testversie>
import sys, os, shutil
D = sys.argv[1]
HIER = os.path.dirname(os.path.abspath(__file__))
def vervang(pad, oud, nieuw, n=1):
    t = open(pad, encoding="utf8").read(); k = t.count(oud)
    if k != n: sys.exit("patch-camera2: %s: %d keer gevonden (verwacht %d): %r" % (pad, k, n, oud[:70]))
    open(pad, "w", encoding="utf8").write(t.replace(oud, nieuw))
def tussen(pad, begin, eind, nieuw):
    t = open(pad, encoding="utf8").read(); a = t.index(begin); b = t.index(eind, a)
    open(pad, "w", encoding="utf8").write(t[:a] + nieuw + t[b:])

shutil.copy(os.path.join(HIER, "ocr.js"), os.path.join(D, "js", "ocr.js"))
A = os.path.join(D, "js", "app.js")

# Woordenlijst voor het herstel: ook alle woorden uit de zinnen van de app en vormen (mixto → mixta, mixtos)
vervang(A, '''    Object.keys(REVS[lang] || {}).forEach(voeg);
    if (typeof ZINC !== "undefined" && ZINC.ESF) Object.keys(ZINC.ESF).forEach(voeg);
    return (CAM_WOORD = V);''', '''    Object.keys(REVS[lang] || {}).forEach(voeg);
    if (typeof ZINC !== "undefined" && ZINC.ESF) Object.keys(ZINC.ESF).forEach(voeg);
    // woorden uit de zinnen van de app (zinnen, gesprekken, situaties)
    var gezien = [], SITKOL = { de: 0, nl: 1, en: 2, fr: 3, es: 4 }[typeof sitDoel === "function" ? sitDoel() : "es"] || 4;
    function zin(s) { String(s || "").split(/[^A-Za-zÀ-ÿ]+/).forEach(function (w) { if (w.length > 1) voeg(w.toLowerCase()); }); }
    function loop(o, d) {
      if (!o || d > 5 || typeof o !== "object" || gezien.indexOf(o) >= 0) return; gezien.push(o);
      Object.keys(o).forEach(function (k) {
        var v = o[k];
        if ((k === "es" || k === "doel" || k === "p") && typeof v === "string") zin(v);
        else if (Array.isArray(v) && v.length >= 5 && v.every(function (x) { return typeof x === "string"; })) zin(v[v.length - 5 + SITKOL]);
        else if (v && typeof v === "object") loop(v, d + 1);
      });
    }
    try { [window.PHRASES, window.TALK, window.TOPICS, window.SITUATIES, window.OEFEN && window.OEFEN.SCENES, window.RULES].forEach(function (x) { loop(x, 0); }); } catch (e) {}
    // vormen: -o → -a, -os, -as; klinker → +s; medeklinker → +es (alleen als het woord nog niet bestaat)
    Object.keys(V).forEach(function (k) {
      var w = V[k]; if (!w || w.length < 3) return;
      var vormen = /o$/.test(w) ? [w.slice(0, -1) + "a", w + "s", w.slice(0, -1) + "as"] : /[aeiouáéíóú]$/.test(w) ? [w + "s"] : [w + "es"];
      vormen.forEach(function (f) { var kk = camKaal(f); if (V[kk] === undefined) V[kk] = f; });
    });
    return (CAM_WOORD = V);''')
# Leesfouten: ook woorden die aan elkaar geplakt zijn (SEAVISAGRÚA → SE AVISA GRÚA) en letters tegen cijfers (DE8:00A14:00)
vervang(A, '''  function camCorrigeer(tekst) {
    var V = camWoorden();
    return String(tekst).replace(''', '''  var CAM_LOS = { a: 1, y: 1, o: 1, e: 1, u: 1 };
  // Een lang woord dat niet bestaat opdelen in bestaande woorden (zo min mogelijk stukken, hoogstens vier)
  function camSplits(w) {
    var V = camWoorden(), k = camKaal(w), n = k.length, best = [[]];
    for (var i = 1; i <= n; i++) {
      best[i] = null;
      for (var j = Math.max(0, i - 14); j < i; j++) {
        if (!best[j]) continue;
        var s = k.slice(j, i);
        if (!(V[s] || (s.length === 1 && CAM_LOS[s]))) continue;
        if (s.length === 1 && best[j].length && best[j][best[j].length - 1].length === 1) continue;
        if (!best[i] || best[j].length + 1 < best[i].length) best[i] = best[j].concat([s]);
      }
    }
    var r = best[n];
    if (!r || r.length < 2 || r.length > 4) return null;
    var pos = 0;
    return r.map(function (s) { var o = w.substr(pos, s.length); pos += s.length; return camVorm(o, V[s] || s); }).join(" ");
  }
  function camCorrigeer(tekst) {
    var V = camWoorden();
    // Losse letters met spaties (M E N Ú D EL DÍA): aan elkaar en daarna opnieuw in woorden verdelen
    tekst = String(tekst).replace(/(^|\\s)((?:[A-ZÁÉÍÓÚÑ]{1,2} ){2,}[A-ZÁÉÍÓÚÑ]{1,2})(?=\\s|$)/g, function (heel, voor, r) { return voor + camLos(r); });
    function camLos(r) { var j = r.replace(/ /g, ""), v = camWoorden()[camKaal(j)]; return v ? camVorm(j, v) : (camSplits(j) || r); }
    // Grotendeels hoofdletters met een losse kleine letter (PAELLAMIxTA): als hoofdletters behandelen
    tekst = tekst.replace(/[A-Za-zÁÉÍÓÚÑáéíóúñ]{5,}/g, function (w) { var hl = (w.match(/[A-ZÁÉÍÓÚÑ]/g) || []).length; return hl / w.length >= 0.6 && hl < w.length ? w.toUpperCase() : w; });
    // Hoofdletters en cijfers aan elkaar (DE8:00A14:00): eerst kijken of een cijfer eigenlijk een letter is (T0TAL),
    // anders een spatie tussen letters en cijfers
    tekst = String(tekst).replace(/[0-9A-ZÁÉÍÓÚÑ:]{3,}/g, function (w) {
      if (!/\\d/.test(w) || !/[A-Z]/.test(w)) return w;
      var als = camKaal(w.replace(/0/g, "o").replace(/1/g, "i").replace(/5/g, "s"));
      if (V[als]) return camVorm(w, V[als]);
      return w.replace(/([A-ZÁÉÍÓÚÑ])(\\d)/g, "$1 $2").replace(/(\\d)([A-ZÁÉÍÓÚÑ])/g, "$1 $2");
    });
    return String(tekst).replace(''')
vervang(A, '''      var ks = Object.keys(kand);
      return ks.length === 1 ? camVorm(w, ks[0]) : w;''', '''      var ks = Object.keys(kand);
      if (ks.length === 1) return camVorm(w, ks[0]);
      // alleen woorden in hoofdletters opdelen: daar ontbreken de spaties vaak (SEAVISAGRÚA); gewone woorden niet
      return w.length >= 10 && w === w.toUpperCase() && /^[A-ZÀ-Þ]+$/.test(w) ? (camSplits(w) || w) : w;''')

# Weergave: lijst (B) en op de foto (C)
NIEUW = r'''  // Vertaling van een regel: een hele, grammaticale vertaling als de app die heeft; anders de woorden los.
  // tekst: om te tonen; woord: true als het een woord-voor-woord-uitleg is (geen zin)
  function camVertaal(zin) {
    var res = null; try { res = esToLang(zin); } catch (e) { res = null; }
    if (res && res.text && !res.unsupported && !res.about) return { tekst: res.text, woord: false };
    var gl = []; try { gl = wordGloss(zin) || []; } catch (e) { gl = []; }
    if (gl.length) return { tekst: gl.map(function (g) { return g.m; }).join(" · "), woord: true };
    return { tekst: "", woord: false };
  }
  // De automatische vertaling (als die al op de telefoon staat) vult regels zonder eigen vertaling aan
  function camBerg(r, i, vul) {
    if (!(bergAan() && BERG.staat().status === "klaar")) return;
    S.cam.berg = S.cam.berg || {};
    if (S.cam.berg[i] !== undefined) { if (S.cam.berg[i]) vul(S.cam.berg[i]); return; }
    S.cam.berg[i] = null;
    var d = document.createElement("div");
    bergVraag(d, camZin(r.tekst), BERG_DOEL, lang, function (b) { S.cam.berg[i] = b.text; vul(b.text); });
  }
  function camRij(r, i) {
    var c = S.cam, open = c.open === i, zin = camZin(r.tekst);
    if (r.soort === "kop") {
      var k = el("div", "cam-kop"); k.setAttribute("data-i", String(i));
      var vk = camVertaal(zin);
      k.appendChild(el("span", "cam-kop-es", r.tekst));
      if (vk.tekst) k.appendChild(el("span", "cam-kop-tr", " · " + vk.tekst));
      k.addEventListener("click", function () { c.open = open ? null : i; render(); });
      return k;
    }
    var rij = el("div", "cam-rij" + (open ? " open" : ""));
    rij.setAttribute("data-i", String(i)); rij.setAttribute("data-gelezen", r.gelezen || "");
    var boven = el("div", "cam-boven");
    if (c.bewerk === i) {
      var inp = document.createElement("input"); inp.type = "text"; inp.value = r.tekst; inp.className = "cam-edit";
      boven.appendChild(inp);
      boven.appendChild(btn(L(m("Klaar", "Done", "Fertig", "OK")), "small primary cam-edit-ok", function (e) { e.stopPropagation(); r.tekst = inp.value.trim() || r.tekst; c.bewerk = null; if (c.berg) delete c.berg[i]; render(); }));
      setTimeout(function () { inp.focus(); }, 0);
    } else boven.appendChild(el("span", "es cam-es", r.tekst));
    if (r.prijs) boven.appendChild(el("span", "cam-prijs", r.prijs));
    rij.appendChild(boven);
    var v = camVertaal(zin), trd = el("div", "nl cam-tr" + (v.woord ? " woord" : ""));
    trd.textContent = v.tekst || "";
    if (!v.tekst || v.woord) camBerg(r, i, function (t) { trd.textContent = t; trd.className = "nl cam-tr"; trd.appendChild(el("span", "berg-mini", " · " + T("automatisch"))); });
    if (!v.tekst && !(bergAan() && BERG.staat().status === "klaar")) trd.textContent = L(m("Geen vertaling. Tik op ✏️ om de tekst te verbeteren.", "No translation. Tap ✏️ to correct the text.", "Keine Übersetzung. Tippe auf ✏️, um den Text zu korrigieren.", "Pas de traduction. Touche ✏️ pour corriger le texte."));
    rij.appendChild(trd);
    if (open) {
      var knoppen = el("div", "row cam-knoppen-regel");
      knoppen.appendChild(speakBtn(zin));
      knoppen.appendChild(sterKnop(zin, v.woord ? "" : (v.tekst || "")));
      var ed = btn("✏️", "speak cam-bewerk", function (e) { e.stopPropagation(); c.bewerk = i; render(); });
      ed.setAttribute("aria-label", L(m("Tekst verbeteren", "Correct the text", "Text korrigieren", "Corriger le texte")));
      knoppen.appendChild(ed);
      rij.appendChild(knoppen);
    }
    rij.addEventListener("click", function (e) { if (e.target.closest && e.target.closest("button,input")) return; c.open = open ? null : i; render(); });
    return rij;
  }
  // C: de vertaling op de foto, op de plek van de tekst. Inzoomen met de knoppen; tik op een vak voor de regel in de lijst.
  function camOpFoto() {
    var c = S.cam, b = c.beeld, mt = camMaat(b), z = c.zoom || 1;
    var wrap = el("div", "cam-opfoto");
    var zr = el("div", "chips cam-zoom");
    [1, 2, 3].forEach(function (n) { var zb = btn(n + "×", "small" + (z === n ? " primary" : ""), function () { c.zoom = n; render(); }); zb.setAttribute("aria-label", L(m("Inzoomen", "Zoom", "Zoomen", "Zoom")) + " " + n + "×"); zr.appendChild(zb); });
    wrap.appendChild(zr);
    var vak = el("div", "cam-opfoto-vak"), cv = document.createElement("canvas");
    var breed = Math.min(2400, mt.w * Math.min(1, 1200 * z / mt.w) * 1);
    cv.width = Math.round(breed); cv.height = Math.round(mt.h * breed / mt.w);
    cv.style.width = (100 * z) + "%";
    var x = cv.getContext("2d"), f = cv.width / mt.w;
    x.drawImage(b, 0, 0, mt.w, mt.h, 0, 0, cv.width, cv.height);
    c.regels.forEach(function (r, i) {
      var v = camVertaal(camZin(r.tekst)), tekst = (c.berg && c.berg[i]) || v.tekst || r.tekst;
      if (r.prijs) tekst += "   " + r.prijs;
      var bx = r.x * f, by = r.y * f, bw = Math.max(r.w * f, 20), bh = Math.max(r.h * f, 12);
      x.fillStyle = i === c.open ? "rgba(255,240,170,.96)" : "rgba(255,255,255,.92)";
      x.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
      var fs = Math.max(9, Math.min(bh * 0.8, 60));
      x.font = (r.soort === "kop" ? "bold " : "") + fs + "px sans-serif";
      while (fs > 9 && x.measureText(tekst).width > bw + 4) { fs -= 1; x.font = (r.soort === "kop" ? "bold " : "") + fs + "px sans-serif"; }
      x.fillStyle = v.woord && !(c.berg && c.berg[i]) ? "#555" : "#111";
      x.textBaseline = "middle";
      x.fillText(tekst, bx, by + bh / 2, bw + 4);
    });
    cv.addEventListener("click", function (e) {
      var rr = cv.getBoundingClientRect(), px = (e.clientX - rr.left) * mt.w / rr.width, py = (e.clientY - rr.top) * mt.h / rr.height;
      for (var i = 0; i < c.regels.length; i++) { var r = c.regels[i]; if (px >= r.x - 4 && px <= r.x + r.w + 4 && py >= r.y - 4 && py <= r.y + r.h + 4) { c.open = i; c.weergave = "lijst"; render(); setTimeout(function () { var d = document.querySelector('.cam-rij[data-i="' + i + '"], .cam-kop[data-i="' + i + '"]'); if (d && d.scrollIntoView) d.scrollIntoView({ block: "center" }); }, 0); return; } }
    });
    vak.appendChild(cv); wrap.appendChild(vak);
    wrap.appendChild(el("div", "note", L(m("Tik op een vertaling om de Spaanse tekst en de knoppen te zien.", "Tap a translation to see the Spanish text and the buttons.", "Tippe auf eine Übersetzung, um den spanischen Text und die Knöpfe zu sehen.", "Touche une traduction pour voir le texte espagnol et les boutons."))));
    return wrap;
  }
'''
tussen(A, "  function camRegel(r, i) {", "  function viewCamera() {", NIEUW)
RESULT = r'''    if (c.regels) {
      var lijst = el("div", "cam-regels");
      if (!c.regels.length) lijst.appendChild(el("div", "note cam-leeg", L(m("Geen tekst gevonden. Sleep een kader dicht om de tekst, of maak een scherpere foto recht van voren met meer licht.", "No text found. Drag a frame tightly around the text, or take a sharper photo straight on with more light.", "Kein Text gefunden. Zieh einen Rahmen eng um den Text oder mach ein schärferes Foto gerade von vorn mit mehr Licht.", "Aucun texte trouvé. Trace un cadre serré autour du texte, ou prends une photo plus nette, bien en face, avec plus de lumière."))));
      else {
        var kop = el("div", "cam-res-kop");
        kop.appendChild(el("h3", "", L(m("Gevonden tekst", "Text found", "Gefundener Text", "Texte trouvé"))));
        var wissel = el("div", "chips cam-weergave");
        var wl = btn("☰ " + L(m("Lijst", "List", "Liste", "Liste")), "small" + (c.weergave !== "foto" ? " primary" : "") + " cam-w-lijst", function () { c.weergave = "lijst"; render(); });
        var wf = btn("🖼 " + L(m("Op de foto", "On the photo", "Auf dem Foto", "Sur la photo")), "small" + (c.weergave === "foto" ? " primary" : "") + " cam-w-foto", function () { c.weergave = "foto"; render(); });
        wissel.appendChild(wl); wissel.appendChild(wf); kop.appendChild(wissel);
        lijst.appendChild(kop);
        if (c.weergave === "foto") lijst.appendChild(camOpFoto());
        else {
          lijst.appendChild(el("div", "note", L(m("Tik op een regel om hem te horen, te bewaren of te verbeteren.", "Tap a line to hear, save or correct it.", "Tippe auf eine Zeile, um sie anzuhören, zu speichern oder zu korrigieren.", "Touche une ligne pour l'écouter, la garder ou la corriger."))));
          var kaart = el("div", "card cam-lijst");
          c.regels.forEach(function (r, i) { kaart.appendChild(camRij(r, i)); });
          lijst.appendChild(kaart);
        }
      }
      w.appendChild(lijst);
    }
'''
tussen(A, "    if (c.regels) {\n      var lijst", "    w.appendChild(el(\"div\", \"note cam-tip\"", RESULT)
# na het lezen: kopjes en regels herstellen, lijst open
vervang(A, '''      r.forEach(function (x) { x.gelezen = x.tekst; x.tekst = camCorrigeer(x.tekst); });''', '''      r.forEach(function (x) { x.gelezen = x.tekst; x.tekst = camCorrigeer(x.tekst); });
      c.open = null; c.berg = {}; c.weergave = c.weergave || "lijst";''')
# Hulpteksten
vervang(A, '''          m("Elke regel krijgt een vertaling, 🔊 om hem te horen en ☆ om hem te bewaren. Met ✏️ verbeter je een verkeerd gelezen regel.",''', '''          m("Je krijgt een vertaalde lijst: kopjes met hun vertaling, en per regel de tekst met de prijs ernaast en de vertaling eronder. Tik op een regel voor 🔊, ☆ en ✏️. Met Op de foto zie je de vertaling op de plek van de tekst; zoom in met 2× of 3×.", "You get a translated list: headings with their translation, and for each line the text with the price beside it and the translation below. Tap a line for 🔊, ☆ and ✏️. On the photo shows the translation where the text is; zoom in with 2× or 3×.", "Du bekommst eine übersetzte Liste: Überschriften mit Übersetzung und pro Zeile den Text mit dem Preis daneben und der Übersetzung darunter. Tippe auf eine Zeile für 🔊, ☆ und ✏️. Mit Auf dem Foto siehst du die Übersetzung an der Stelle des Textes; zoome mit 2× oder 3×.", "Tu obtiens une liste traduite : les titres avec leur traduction, et pour chaque ligne le texte avec le prix à côté et la traduction dessous. Touche une ligne pour 🔊, ☆ et ✏️. Sur la photo montre la traduction à la place du texte ; zoome avec 2× ou 3×."),
          m("Elke regel krijgt een vertaling, 🔊 om hem te horen en ☆ om hem te bewaren. Met ✏️ verbeter je een verkeerd gelezen regel.",''')
C = os.path.join(D, "js", "content.js")
vervang(C, '''    m("Elke gevonden regel krijgt een vertaling, 🔊 en ☆. Klopt een regel niet, tik dan op ✏️ en verbeter hem.",''', '''    m("Het resultaat is een vertaalde lijst, zoals een vertaalde menukaart: kopjes met hun vertaling, de prijs naast de tekst en de vertaling eronder. Een zin die over twee regels loopt, wordt één zin. Met Op de foto zie je de vertaling op de plek van de tekst.", "The result is a translated list, like a translated menu: headings with their translation, the price beside the text and the translation below. A sentence over two lines becomes one sentence. On the photo shows the translation where the text is.", "Das Ergebnis ist eine übersetzte Liste, wie eine übersetzte Speisekarte: Überschriften mit Übersetzung, der Preis neben dem Text und die Übersetzung darunter. Ein Satz über zwei Zeilen wird ein Satz. Auf dem Foto zeigt die Übersetzung an der Stelle des Textes.", "Le résultat est une liste traduite, comme un menu traduit : les titres avec leur traduction, le prix à côté du texte et la traduction dessous. Une phrase sur deux lignes devient une seule phrase. Sur la photo montre la traduction à la place du texte."),
    m("Elke gevonden regel krijgt een vertaling, 🔊 en ☆. Klopt een regel niet, tik dan op ✏️ en verbeter hem.",''')
with open(os.path.join(D, "css", "app.css"), "a", encoding="utf8") as f:
    f.write(open(os.path.join(HIER, "camera2.css"), encoding="utf8").read())
ES = os.path.join(D, "js", "i18n-es.js")
if os.path.exists(ES):
    import json
    bestaand = open(ES, encoding="utf8").read(); regels = []
    for nl, es in json.load(open(os.path.join(HIER, "es-ui-camera2.json"), encoding="utf8")).items():
        sleutel = "ES_UI[" + json.dumps(nl, ensure_ascii=False) + "]"
        if sleutel not in bestaand: regels.append(sleutel + " = " + json.dumps(es, ensure_ascii=False) + ";")
    with open(ES, "a", encoding="utf8") as f: f.write("\n// Foto vertalen: lijst en op de foto\n" + "\n".join(regels) + "\n")
print("patch-camera2: klaar")
