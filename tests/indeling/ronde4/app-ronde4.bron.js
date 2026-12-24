  // ---- Ronde 4: meer goede antwoorden, over jezelf, meebewegend niveau, hoor je vooruitgang, uitspraaktip ----
  var R4 = typeof RONDE4 !== "undefined" ? RONDE4 : null;
  // -- Meer goede antwoorden: per zinsdeel twee of meer andere manieren; je eigen zin mag ze combineren --
  var altCache = {};
  function altKlein(t) { return /^I\b/.test(t) || (opdDoel() === "de" && /^(Donnerstag|Sonntag|Deutschland|Dreimal am|Halsschmerzen)\b/.test(t)) ? t : t.charAt(0).toLowerCase() + t.slice(1); }
  function altDelen(doel) {
    if (altCache[doel]) return altCache[doel];
    var l = [], uit = [], letter = /[\p{L}\p{N}]/u;
    if (R4) R4.alt.forEach(function (a) {
      [a[0], altKlein(a[0])].some(function (b, klein) {
        if (klein && b === a[0]) return false;
        var i = doel.indexOf(b);
        if (i < 0 || (i > 0 && letter.test(doel.charAt(i - 1))) || (letter.test(b.slice(-1)) && letter.test(doel.charAt(i + b.length)))) return false;
        l.push({ i: i, n: b.length, a: a.slice(1).map(function (x) { return klein ? altKlein(x) : x; }) }); return true;
      });
    });
    l.sort(function (a, b) { return b.n - a.n; }).forEach(function (x) { if (uit.every(function (y) { return x.i + x.n <= y.i || y.i + y.n <= x.i; })) uit.push(x); });
    return altCache[doel] = uit.sort(function (a, b) { return a.i - b.i; });
  }
  function altZin(doel, delen, keuze) {
    var uit = "", p = 0;
    delen.forEach(function (x, k) { uit += doel.slice(p, x.i) + (keuze[k] < 0 ? doel.substr(x.i, x.n) : x.a[keuze[k]]); p = x.i + x.n; });
    return uit + doel.slice(p);
  }
  // Hoe goed past t bij deze zin, beide kanten op: niets vergeten en niets vreemds erbij
  function altPast(zin, t, wie) { return Math.min(zelfScore(zin, t, wie).score, zelfScore(t, zin, wie).score); }
  function zelfAnders(x, t) {
    var best = null, d = altDelen(x.doel), keuze = d.map(function () { return -1; }), s = altPast(x.doel, t, x.wie);
    // een bekende fout uit de les telt nooit als een andere goede zin
    var rf = x.id && refVan(x.id), rb = rf && beurtVan(rf.split("/").slice(1).join("/"), rf.split("/")[0]), zo = oefWoordenVan(t).join(" ");
    if (rb && rb.opts.some(function (o) { return o.k !== "goed" && !o.ok && oefWoordenVan(o.es).join(" ") === zo; })) return null;
    (x.ook || []).forEach(function (z) { if (!best && altPast(z, t, x.wie) >= 85) best = z; });
    if (best) return best;
    d.forEach(function (y, k) {
      var hier = -1;
      y.a.forEach(function (_, n) { keuze[k] = n; var p = altPast(altZin(x.doel, d, keuze), t, x.wie); if (p > s) { s = p; hier = n; } });
      keuze[k] = hier;
    });
    return s >= 85 && keuze.some(function (n) { return n >= 0; }) ? altZin(x.doel, d, keuze) : null;
  }
  // Twee voorbeelden om te laten zien: het langste zinsdeel anders gezegd
  function altVoorbeelden(doel) {
    var d = altDelen(doel); if (!d.length) return [];
    var g = d.reduce(function (a, b, i) { return b.n > d[a].n ? i : a; }, 0);
    return d[g].a.slice(0, 2).map(function (_, n) { return altZin(doel, d, d.map(function (_, i) { return i === g ? n : -1; })); });
  }
  function altKaart(x, z) {
    var l = altVoorbeelden(x.doel).filter(function (y) { return y !== z.ander; }); if (!l.length) return null;
    var dt = el("details", "zelf-ook"); dt.appendChild(el("summary", "", "💬 " + L(M5("Zo kan het ook", "You can also say", "So geht es auch", "On peut aussi dire", "También se puede decir"))));
    l.forEach(function (y) { var r = el("div", "line-row"); r.appendChild(el("div", "txt es", y)); r.appendChild(speakBtn(y)); dt.appendChild(r); });
    return dt;
  }
  // -- Over jezelf: drie eigen zinnen (naam, werk, reis) --
  function ojStand() { var s = store.get("jezelf", null); return s && typeof s === "object" ? s : {}; }
  function ojNaam() { return String(ojStand().naam || "").trim(); }
  function ojRij(soort) { var k = ojStand()[soort]; if (!R4 || !k) return null; return soort === "naam" ? R4.zin.naam[0] : R4.zin[soort].filter(function (r) { return r.id === k; })[0] || null; }
  function ojVul(t) { return t.replace("{N}", function () { return ojNaam(); }); }
  function ojGl(r) { var g = {}; ["nl", "en", "de", "fr", "es"].forEach(function (t) { g[t] = ojVul(r[t]); }); return g; }
  function ojVoor(ref) {
    var uit = null; if (!ref) return null;
    ["werk", "reis"].forEach(function (s) { var r = ojRij(s); if (r && r.w.indexOf(ref) >= 0) uit = { es: r[opdDoel()], gl: ojGl(r) }; });
    return uit;
  }
  // Je eigen zin als extra antwoord in het oefengesprek
  function ojOptie(st) { var z = ojVoor(st.scene + "/" + st.versie + "/" + (st.beurt + 1)); return z ? [{ k: "goed", es: z.es, gl: z.gl, eigen: true }] : []; }
  function ojTerug() { return btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), "small terug-oj", function () { S.oj = null; S.opv = null; render(); window.scrollTo(0, 0); }); }
  function ojZet(soort, w) { var s = Object.assign({}, ojStand()); s[soort] = w; store.set("jezelf", s); }
  function ojView() {
    var w = el("div", "leerpad oj zelf"), o = S.oj;
    w.appendChild(el("div", "terug-rij")).appendChild(ojTerug());
    w.appendChild(el("h2", "", "🙋 " + L(M5("Over jezelf", "About you", "Über dich", "À propos de toi", "Sobre ti"))));
    w.appendChild(el("div", "note", L(M5("Maak drie zinnen over jezelf. Je oefent ze hier en gebruikt ze daarna in de gesprekken. Ze blijven op dit toestel.", "Make three sentences about yourself. You practise them here and then use them in the conversations. They stay on this device.", "Bilde drei Sätze über dich. Du übst sie hier und benutzt sie danach in den Gesprächen. Sie bleiben auf diesem Gerät.", "Fais trois phrases sur toi. Tu les travailles ici, puis tu les utilises dans les conversations. Elles restent sur cet appareil.", "Haz tres frases sobre ti. Las practicas aquí y luego las usas en las conversaciones. Se quedan en este dispositivo."))));
    ["naam", "werk", "reis"].forEach(function (s) {
      var c = el("div", "card oj-kaart"), r = ojRij(s), q = R4.vraag[s], open = o.wijzig === s || !r; c.setAttribute("data-oj", s);
      c.appendChild(el("div", "sec-title", L(ojGl(q)) + (r && !open ? " ✓" : "")));
      if (open && s === "naam") {
        var f = el("form", "zelf-vorm"), i = el("input"); i.type = "text"; i.maxLength = 30; i.autocomplete = "given-name"; i.value = o.typ === undefined ? ojNaam() : o.typ;
        i.placeholder = L(M5("Je voornaam", "Your first name", "Dein Vorname", "Ton prénom", "Tu nombre")); i.setAttribute("aria-label", i.placeholder); i.addEventListener("input", function () { o.typ = i.value; });
        var b = btn(L(M5("Bewaar", "Save", "Speichern", "Enregistrer", "Guardar")), "oj-bewaar"); b.type = "submit"; f.appendChild(i); f.appendChild(b);
        f.addEventListener("submit", function (e) { e.preventDefault(); var n = i.value.replace(/[^\p{L}\p{M}' -]/gu, "").replace(/\s+/g, " ").trim(); if (!n) return; ojZet("naam", n); o.wijzig = null; o.typ = undefined; o.z = {}; render(); });
        c.appendChild(f);
      } else if (open) {
        var l = el("div", "chips oj-keuzes");
        R4.zin[s].forEach(function (k) { l.appendChild(btn(L(ojGl(k)), "small oj-keuze", function () { ojZet(s, k.id); o.wijzig = null; o.z[s] = null; render(); })); });
        c.appendChild(l);
      } else {
        var z = o.z[s] || (o.z[s] = { t: null, tip: 0 }), zin = ojVul(r[opdDoel()]), gl = ojGl(r), p = R4.vraag[s][opdDoel()];
        c.appendChild(opdRegel("partner", p, null, true));
        c.appendChild(el("div", "big-nl", L(gl)));
        if (z.t === null && !z.tip) { var rij = el("div", "line-row oj-zin"); rij.appendChild(el("div", "txt es", zin)); rij.appendChild(speakBtn(zin)); c.appendChild(rij); }
        c.appendChild(zelfOefening(z, { id: "jezelf/" + s, doel: zin, kort: "", wie: s === "naam" ? ojNaam() : "", soort: "", gl: gl }, function (res, over) { if (over) return; var id = "jezelf/" + s; store.set("zelfZinnen", zinnenLijst().filter(function (y) { return y.id !== id || y.es === zin; })); zinErbij(id, { doel: zin, kort: "", wie: s === "naam" ? ojNaam() : "", soort: "" }, gl, p, null, res); }));
        c.appendChild(btn(L(m("Wijzig", "Change", "Ändern", "Modifier")), "small oj-wijzig", function () { o.wijzig = s; render(); }));
      }
      w.appendChild(c);
    });
    if (ojRij("naam") || ojRij("werk") || ojRij("reis")) w.appendChild(el("div", "note oj-waar", L(M5("Je naam komt terug in alle oefengesprekken. Je zinnen over werk en reis staan als extra antwoord in:", "Your name appears in all practice conversations. Your sentences about work and travel are an extra answer in:", "Dein Name kommt in allen Übungsgesprächen vor. Deine Sätze über Arbeit und Reise stehen als zusätzliche Antwort in:", "Ton prénom revient dans toutes les conversations. Tes phrases sur le travail et le voyage sont une réponse en plus dans :", "Tu nombre aparece en todas las conversaciones. Tus frases sobre el trabajo y el viaje son una respuesta extra en:")) + " " + ["wonen", "toerist", "cafe", "sollicitatie"].map(function (i) { return L(OEFEN.scene(i).naam); }).join(", ") + "."));
    return w;
  }
  // -- Meebewegend niveau: de app stelt voor, jij beslist. m: -1 kortere zinnen, 0 gewoon, 1 zonder vertaling en hulp --
  function meeStand() { var s = store.get("mee", null); return Object.assign({ m: 0, e: 0, z: 0, v: "" }, s && typeof s === "object" ? s : {}); }
  function meeZet(n) { store.set("mee", { m: Math.max(-1, Math.min(1, n)), e: 0, z: 0, v: "" }); }
  function meeRonde(voor, r) {
    var s = Object.assign({}, voor), goed = r.filter(function (x) { return x !== "fout"; }).length;
    if (r.length < 2) return s;
    if (r.every(function (x) { return x === "goed"; })) { s.e++; s.z = 0; } else if (goed <= 1) { s.z++; s.e = 0; } else s.e = s.z = 0;
    s.v = s.e > 1 && s.m < 1 ? "+" : s.z > 1 && s.m > -1 ? "-" : "";
    return s;
  }
  function meeTel(o, totaal, res, over) {
    if (!o.mz || o.mz.k !== o.zlk) o.mz = { k: o.zlk, r: [], voor: meeStand() };
    if (over) o.mz.r[o.mz.r.length - 1] = res; else o.mz.r.push(res);
    if (o.mz.r.length === totaal) store.set("mee", meeRonde(o.mz.voor, o.mz.r));
  }
  function meeKaart() {
    var s = meeStand(); if (!s.v) return null;
    var c = el("div", "card mee-kaart"), op = s.v === "+", t = op
      ? (s.m < 0 ? M5("Dit gaat je goed af. Weer gewone zinnen?", "This is going well. Back to normal sentences?", "Das klappt gut. Wieder normale Sätze?", "Ça marche bien. On reprend les phrases normales ?", "Te va bien. ¿Volvemos a las frases normales?")
        : M5("Dit gaat je makkelijk af. Zal ik de vertaling en de hulp verbergen? Je haalt ze met één tik terug.", "You find this easy. Shall I hide the translation and the hints? One tap brings them back.", "Das fällt dir leicht. Soll ich die Übersetzung und die Hilfe ausblenden? Ein Tipp holt sie zurück.", "C'est facile pour toi. Je cache la traduction et l'aide ? Un appui les fait revenir.", "Esto te resulta fácil. ¿Oculto la traducción y la ayuda? Con un toque vuelven."))
      : (s.m > 0 ? M5("Dit was twee keer lastig. De vertaling en de hulp weer meteen tonen?", "This was hard twice. Show the translation and the hints right away again?", "Das war zweimal schwierig. Übersetzung und Hilfe wieder gleich zeigen?", "C'était difficile deux fois. Je montre de nouveau la traduction et l'aide ?", "Ha sido difícil dos veces. ¿Muestro otra vez la traducción y la ayuda?")
        : M5("Dit was twee keer lastig. Zal ik kortere zinnen kiezen?", "This was hard twice. Shall I choose shorter sentences?", "Das war zweimal schwierig. Soll ich kürzere Sätze wählen?", "C'était difficile deux fois. Je choisis des phrases plus courtes ?", "Ha sido difícil dos veces. ¿Elijo frases más cortas?"));
    c.appendChild(el("div", "", "🎚️ " + L(t)));
    var k = el("div", "chips");
    k.appendChild(btn(L(M5("Ja, doe maar", "Yes, please", "Ja, gern", "Oui, vas-y", "Sí, adelante")), "small primary mee-ja", function () { meeZet(s.m + (op ? 1 : -1)); nivInst(); render(); }));
    k.appendChild(btn(L(M5("Nee, zo laten", "No, keep it", "Nein, so lassen", "Non, on ne change rien", "No, dejarlo así")), "small mee-nee", function () { meeZet(s.m); render(); }));
    c.appendChild(k);
    return c;
  }
  function meeInst() {
    var s = document.getElementById("meeSel"), l = document.getElementById("meeLbl"); if (!s) return;
    l.textContent = L(M5("Zinnen bij Zeg het zelf", "Sentences in Say it yourself", "Sätze bei Sag es selbst", "Phrases de Dis-le toi-même", "Frases en Dilo tú")); s.innerHTML = "";
    [[-1, M5("Rustig: kortere zinnen", "Easy: shorter sentences", "Ruhig: kürzere Sätze", "Tranquille : phrases plus courtes", "Tranquilo: frases más cortas")], [0, M5("Gewoon", "Normal", "Normal", "Normal", "Normal")], [1, M5("Uitdagend: vertaling en hulp verborgen", "Challenging: translation and hints hidden", "Anspruchsvoll: Übersetzung und Hilfe ausgeblendet", "Exigeant : traduction et aide cachées", "Exigente: traducción y ayuda ocultas")]].forEach(function (x) {
      var p = document.createElement("option"); p.value = String(x[0]); p.textContent = L(x[1]); s.appendChild(p);
    });
    s.value = String(meeStand().m); s.onchange = function () { meeZet(+s.value); render(); };
  }
  // Partner in Zeg het zelf: bij Uitdagend staat de vertaling achter een tik
  function meePartner(sc, b, z) {
    var dicht = meeStand().m > 0 && !z.vert, w = opdPartner(sc, b, !dicht);
    if (dicht) w.appendChild(btn(L(M5("Toon vertaling", "Show translation", "Übersetzung zeigen", "Voir la traduction", "Mostrar traducción")), "small mee-vert", function () { z.vert = true; render(); }));
    return w;
  }
  // -- Hoor je vooruitgang: eerste en laatste opname van dezelfde zin, alleen op dit toestel, alleen als je het aanzet --
  var OPN_DB = (typeof PFX !== "undefined" ? PFX : "@PFX@") + "opnamen";
  function opnAan() { return !!store.get("opnAan", false) && !!window.indexedDB && !!window.MediaRecorder; }
  function opnDoe(soort, f) {
    return new Promise(function (ok, nee) {
      var r; try { r = indexedDB.open(OPN_DB, 1); } catch (e) { nee(e); return; }
      r.onupgradeneeded = function () { r.result.createObjectStore("z", { keyPath: "id" }); };
      r.onerror = function () { nee(r.error); };
      r.onsuccess = function () {
        var d = r.result, t, q; try { t = d.transaction("z", soort); q = f(t.objectStore("z")); } catch (e) { d.close(); nee(e); return; }
        t.oncomplete = function () { d.close(); ok(q && q.result); }; t.onerror = t.onabort = function () { d.close(); nee(t.error); };
      };
    });
  }
  function opnAlles() { return opnDoe("readonly", function (s) { return s.getAll(); }); }
  function opnWis(id) { return opnDoe("readwrite", function (s) { return id ? s.delete(id) : s.clear(); }); }
  function opnBewaar(x, blob) {
    return opnDoe("readonly", function (s) { return s.get(x.id); }).then(function (r) {
      if (!r || r.es !== x.doel) r = { id: x.id, es: x.doel, gl: x.gl, eerst: { b: blob, d: vandaagDag() }, nu: null }; else r.nu = { b: blob, d: vandaagDag() };
      return opnDoe("readwrite", function (s) { return s.put(r); }).then(function () { return !!r.nu; });
    });
  }
  function opnKnop(x) {
    if (!x.id || !opnAan()) return null;
    var o = S.opn && S.opn.id === x.id ? S.opn : null, w = el("div", "opn");
    if (o && o.st === "bezig") w.appendChild(btn("⏹ " + L(M5("Stop de opname", "Stop recording", "Aufnahme stoppen", "Arrêter l'enregistrement", "Detener la grabación")), "small primary opn-stop", function () { prStopRecording(); }));
    else if (!o || o.st === "fout") w.appendChild(btn("⏺ " + L(M5("Neem deze zin op", "Record this sentence", "Diesen Satz aufnehmen", "Enregistrer cette phrase", "Grabar esta frase")), "small opn-start", function () {
      var n = S.opn = { id: x.id, st: "bezig" }, klok = 0; stopSpeak4();
      prStartRecording(function (url, blob) {
        clearTimeout(klok);
        opnBewaar(x, blob).then(function (twee) { n.st = "klaar"; n.twee = twee; S.opl = null; render(); }, function () { n.st = "fout"; render(); });
      }).then(function (ok) { if (!ok) n.st = "fout"; else klok = setTimeout(prStopRecording, 15000); render(); });
      render();
    }));
    if (o && o.st === "fout") w.appendChild(el("div", "note", L(M5("De opname lukte niet. Mag de app de microfoon gebruiken en is er ruimte op je toestel?", "The recording didn't work. Is the app allowed to use the microphone, and is there space on your device?", "Die Aufnahme hat nicht geklappt. Darf die App das Mikrofon benutzen und ist noch Platz auf deinem Gerät?", "L'enregistrement n'a pas marché. L'application peut-elle utiliser le micro et reste-t-il de la place sur ton appareil ?", "La grabación no ha funcionado. ¿Puede la app usar el micrófono y queda espacio en tu dispositivo?"))));
    if (o && o.st === "klaar") {
      w.appendChild(el("div", "nl opn-klaar", "🎧 " + (o.twee ? L(M5("Bewaard. Je kunt nu je eerste en je laatste opname vergelijken.", "Saved. You can now compare your first and your latest recording.", "Gespeichert. Du kannst jetzt deine erste und deine letzte Aufnahme vergleichen.", "Enregistré. Tu peux maintenant comparer ton premier et ton dernier enregistrement.", "Guardado. Ahora puedes comparar tu primera y tu última grabación.")) : L(M5("Bewaard. Neem deze zin later nog eens op, dan hoor je het verschil.", "Saved. Record this sentence again later to hear the difference.", "Gespeichert. Nimm diesen Satz später noch einmal auf, dann hörst du den Unterschied.", "Enregistré. Réenregistre cette phrase plus tard pour entendre la différence.", "Guardado. Graba esta frase otra vez más adelante y oirás la diferencia.")))));
      if (o.twee) w.appendChild(btn(L(M5("Luister", "Listen", "Anhören", "Écouter", "Escuchar")) + " →", "small opn-naar", function () { S.opn = null; S.oj = null; S.ov = null; S.ex = null; S.opv = true; S.opl = null; go("leerpad"); window.scrollTo(0, 0); }));
    }
    return w;
  }
  function stopSpeak4() { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {} }
  var opnAudio = null;
  function opnSpeel(b) { try { if (opnAudio) { opnAudio.pause(); URL.revokeObjectURL(opnAudio.src); } opnAudio = new Audio(URL.createObjectURL(b)); opnAudio.play().catch(function () {}); } catch (e) {} }
  function opnView() {
    var w = el("div", "leerpad opnamen"), aan = !!store.get("opnAan", false), kan = !!window.indexedDB && !!window.MediaRecorder;
    w.appendChild(el("div", "terug-rij")).appendChild(ojTerug());
    w.appendChild(el("h2", "", "🎧 " + L(M5("Hoor je vooruitgang", "Hear your progress", "Hör deinen Fortschritt", "Écoute tes progrès", "Escucha tu progreso"))));
    var c = el("div", "card");
    c.appendChild(el("div", "", L(M5("Neem een zin op nadat je hem zei bij Zeg het zelf. De app bewaart je eerste en je laatste opname, zodat je ze naast elkaar hoort.", "Record a sentence after you've said it in Say it yourself. The app keeps your first and your latest recording, so you can hear them side by side.", "Nimm einen Satz auf, nachdem du ihn bei Sag es selbst gesagt hast. Die App behält deine erste und deine letzte Aufnahme, damit du sie nebeneinander hörst.", "Enregistre une phrase après l'avoir dite dans Dis-le toi-même. L'application garde ton premier et ton dernier enregistrement pour que tu les compares.", "Graba una frase después de decirla en Dilo tú. La app guarda tu primera y tu última grabación para que las compares."))));
    c.appendChild(el("div", "note", "🔒 " + L(M5("De opnames blijven op dit toestel en worden nooit verstuurd. Je kunt ze altijd wissen.", "The recordings stay on this device and are never sent. You can delete them at any time.", "Die Aufnahmen bleiben auf diesem Gerät und werden nie verschickt. Du kannst sie jederzeit löschen.", "Les enregistrements restent sur cet appareil et ne sont jamais envoyés. Tu peux les effacer à tout moment.", "Las grabaciones se quedan en este dispositivo y nunca se envían. Puedes borrarlas cuando quieras."))));
    if (!kan) c.appendChild(el("div", "bad", L(M5("Opnemen kan niet op dit toestel.", "Recording isn't possible on this device.", "Aufnehmen ist auf diesem Gerät nicht möglich.", "L'enregistrement n'est pas possible sur cet appareil.", "No se puede grabar en este dispositivo."))));
    else c.appendChild(btn(aan ? L(M5("Zet opnemen uit", "Turn recording off", "Aufnehmen ausschalten", "Désactiver l'enregistrement", "Desactivar la grabación")) : L(M5("Zet opnemen aan", "Turn recording on", "Aufnehmen einschalten", "Activer l'enregistrement", "Activar la grabación")), (aan ? "small" : "primary") + " opn-aan", function () { store.set("opnAan", !aan); render(); }));
    w.appendChild(c);
    if (!kan) return w;
    if (!S.opl) { S.opl = []; opnAlles().then(function (l) { S.opl = l || []; S.opl.er = 1; if (S.opv && l && l.length) render(); }, function () {}); }
    S.opl.slice().sort(function (a, b) { return (a.nu ? 0 : 1) - (b.nu ? 0 : 1); }).forEach(function (r) {
      var k = el("div", "card opn-rij"), kn = el("div", "chips");
      k.appendChild(el("div", "es", r.es)); if (r.gl) k.appendChild(el("div", "nl", L(r.gl)));
      kn.appendChild(btn("▶ " + L(m("Eerst", "Before", "Vorher", "Avant")) + " · " + opnDag(r.eerst.d), "small opn-eerst", function () { opnSpeel(r.eerst.b); }));
      if (r.nu) kn.appendChild(btn("▶ " + L(M5("Nu", "Now", "Jetzt", "Maintenant", "Ahora")) + " · " + opnDag(r.nu.d), "small primary opn-nu", function () { opnSpeel(r.nu.b); }));
      var wb = btn("🗑", "small opn-wis"); wb.setAttribute("aria-label", L(M5("Wis deze opnames", "Delete these recordings", "Diese Aufnahmen löschen", "Effacer ces enregistrements", "Borrar estas grabaciones"))); tweeTik(wb, function () { opnWis(r.id).then(function () { S.opl = null; render(); }); }); kn.appendChild(wb);
      k.appendChild(kn);
      if (!r.nu) k.appendChild(el("div", "note", L(M5("Neem deze zin later nog eens op om het verschil te horen.", "Record this sentence again later to hear the difference.", "Nimm diesen Satz später noch einmal auf, um den Unterschied zu hören.", "Réenregistre cette phrase plus tard pour entendre la différence.", "Graba esta frase otra vez más adelante para oír la diferencia."))));
      w.appendChild(k);
    });
    if (!S.opl.length) w.appendChild(el("div", "note opn-leeg", L(M5("Nog geen opnames.", "No recordings yet.", "Noch keine Aufnahmen.", "Pas encore d'enregistrements.", "Todavía no hay grabaciones."))));
    else { var al = btn(L(M5("Wis alle opnames", "Delete all recordings", "Alle Aufnahmen löschen", "Effacer tous les enregistrements", "Borrar todas las grabaciones")), "small opn-wisalles"); tweeTik(al, function () { opnWis().then(function () { S.opl = null; render(); }); }); w.appendChild(al); }
    return w;
  }
  function opnDag(d) { var p = String(d).split("-"); return +p[2] + "-" + (+p[1]); }
  // -- Uitspraaktip: een woord dat bij het spreken steeds niet herkend wordt --
  function misTel(z, x) {
    z.tipw = null; if (!z.spraak || z.ander || z.kort || !z.score || z.score.score < 40) return;
    var s = Object.assign({}, store.get("misWoord", {}) || {}), wie = oefWoordenVan(x.wie || "");
    z.score.woorden.forEach(function (y) {
      var w = String(y.w).toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""); if (w.length < 3 || wie.indexOf(oefWoordenVan(w)[0]) >= 0) return;
      if (y.s === "goed") delete s[w]; else if (y.s === "mis") { s[w] = (s[w] || 0) + 1; if (s[w] >= 3 && !z.tipw) z.tipw = w; }
    });
    var k = Object.keys(s); k.slice(0, Math.max(0, k.length - 200)).forEach(function (w) { delete s[w]; });
    store.set("misWoord", s);
  }
  function klankPaar(w) {
    var uit = -1; if (!R4 || typeof PRON === "undefined") return uit;
    R4.klank.some(function (r) { if (!new RegExp(r[0], "u").test(w)) return false; uit = PRON.PAIRS.findIndex(function (p) { return p.a + "/" + p.b === r[1]; }); return uit >= 0; });
    return uit;
  }
  function klankTip(z) {
    if (!z.tipw) return null;
    var i = klankPaar(z.tipw), w = z.tipw, c = el("div", "card klank-tip"), k = el("div", "chips");
    c.appendChild(el("div", "", "👄 " + L(M5("Dit woord werd al een paar keer niet herkend:", "This word wasn't recognised a few times:", "Dieses Wort wurde schon ein paar Mal nicht erkannt:", "Ce mot n'a pas été reconnu plusieurs fois :", "Esta palabra no se ha reconocido varias veces:")) + " «" + w + "»"));
    c.appendChild(el("div", "note", L(M5("Dat kan aan de uitspraak liggen, maar ook aan geluid om je heen of aan de spraakherkenning. Zeker weten kan de app dat niet.", "It may be the pronunciation, but also background noise or the speech recognition. The app can't be sure.", "Das kann an der Aussprache liegen, aber auch an Geräuschen um dich herum oder an der Spracherkennung. Sicher weiß die App das nicht.", "Cela peut venir de la prononciation, mais aussi du bruit autour de toi ou de la reconnaissance vocale. L'application ne peut pas en être sûre.", "Puede ser la pronunciación, pero también el ruido o el reconocimiento de voz. La app no puede saberlo con seguridad."))));
    k.appendChild(btn("🔊 " + T("Luister"), "small klank-luister", function () { speak(w); }));
    if (i >= 0) k.appendChild(btn(L(M5("Oefen deze klank", "Practise this sound", "Diesen Laut üben", "Travailler ce son", "Practicar este sonido")) + ": " + PRON.PAIRS[i].a + " / " + PRON.PAIRS[i].b, "small primary klank-oefen", function () { misWeg(w); PR.sub = "pairs"; PR.pair = i; PR.side = "a"; go("uitspraak"); window.scrollTo(0, 0); }));
    k.appendChild(btn(L(M5("Niet nu", "Not now", "Jetzt nicht", "Pas maintenant", "Ahora no")), "small klank-nee", function () { misWeg(w); z.tipw = null; render(); }));
    c.appendChild(k);
    return c;
  }
  function misWeg(w) { var s = Object.assign({}, store.get("misWoord", {}) || {}); delete s[w]; store.set("misWoord", s); }
