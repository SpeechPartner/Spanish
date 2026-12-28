  // ---------- Ronde 15: één gespreksscherm ----------
  // Twee microfoons (De ander, Ik), één typvak, en elke zin is te verbeteren, opnieuw in te spreken of te verwijderen.
  // De vertaling van wat de ander zegt voorlezen, als dat aanstaat: wacht op het vertaalmodel en leest niets voor bij twijfel
  function gLeesAnder(zin) {
    if (!store.get("gVoorlees", false)) return;
    var v = gVertAnder(zin), sl = lang + "|" + zin, t0 = Date.now(), goed = function (t, mist, onz) { if (t && !onz && !(mist && mist.length) && !S.listening) speakEigen(t); };
    if (v.soort === "vast" || !samenKan()) { var mi = []; if (v.soort === "eigen") try { mi = KERNWOORD.mist(zin, sitDoel(), v.text, lang); } catch (e) {} goed(v.text, mi); return; }
    (function kijk() {
      var k = G_ANDER[sl]; if (k) { goed(k.tekst, k.mist, k.onzeker); return; }
      if (Date.now() - t0 < 20000 && S.convo.some(function (t) { return !t.me && t.es === zin; })) setTimeout(kijk, 250);
    })();
  }
  // Een zin van de ander: nieuw, of in de plaats van een beurt die verkeerd verstaan was
  function gAnderZegt(t, oud) {
    var i = oud ? S.convo.indexOf(oud) : -1, nb = makeTurn(t); S.note = "";
    if (i >= 0) S.convo[i] = nb; else S.convo.push(nb);
    gLeesAnder(nb.es);
  }
  // Jouw zin opnieuw, op dezelfde plek. Lukt het vertalen niet, dan blijft de oude staan.
  function gIkOpnieuw(raw, oud) {
    var i = S.convo.indexOf(oud); if (i < 0) return gIkZegt(raw);
    S.convo.splice(i, 1); var n = S.convo.length, ok = gIkZegt(raw);
    S.convo.splice(i, 0, S.convo.length > n ? S.convo.pop() : oud);
    return ok;
  }
  function gMicStart(wie, oud) {
    S.gMicWie = wie; S.gDetail = null; S.gWijzig = null; S.teach = null;
    if (wie === "ik") startMic({ zin: "eigen", bcp: G_BCP[lang], wh: G_WH[lang], onText: function (t) { if (oud) gIkOpnieuw(t, oud); else gIkZegt(t); } });
    else startMic({ zin: "doel", bcp: typeof DOELTAAL !== "undefined" ? DOELTAAL.cfg.bcp : "es-ES", wh: G_WH[gDoelCode()], onText: function (t) { gAnderZegt(herstelZin(t), oud); } });
  }
  function gMicKnop(wie, tekst) {
    var bezig = S.listening && (S.gMicWie || "partner") === wie, code = (wie === "ik" ? lang : gDoelCode()).toUpperCase();
    var b = btn(bezig ? "⏹ " + T("Stop") : "🎤 " + (tekst || (wie === "ik" ? T("Ik") : T("Gesprekspartner")) + " · " + code), "g-mic " + wie + (bezig ? " rec" : ""), function () {
      if (S.listening) { stopMic(); return; }
      gMicStart(wie);
    });
    b.disabled = !!S.listening && !bezig;
    return b;
  }
  // Wie heeft dit getypt? Woorden die alleen in één van de twee talen bestaan, geven de doorslag; anders wie er aan de beurt is.
  function gRaadWie(v) {
    if (S.gVul) return "ik";
    var p = 0; GESPREKHULP.sleutel(v).split(" ").forEach(function (w) { if (!w) return; var d = gBekend(w), e = gEigenWoord(w); if (e && !d) p++; else if (d && !e) p--; });
    if (/[¿¡]/.test(v)) p -= 3;
    if (p) return p > 0 ? "ik" : "partner";
    var l = S.convo[S.convo.length - 1]; return l && !l.me ? "ik" : "partner";
  }
  function gVerstuur(wie, v) {
    v = String(v || "").trim(); if (!v) return;
    if (/…/.test(v)) { S.note = L(m("Vul eerst de open plek (…) in.", "Fill in the gap (…) first.", "Fülle zuerst die Lücke (…) aus.", "Complète d'abord le trou (…).")); S.gTekst = v; render(); return; }
    S.note = ""; S.gTekst = "";
    if (wie === "ik") { if (!gIkZegt(v)) { render(); return; } } else { S.gVul = null; S.gMis = null; gAnderZegt(v); }
    render(); scrollGesprekEnd();
  }
  function viewChat() {
    var w = el("div", "chat"), leeg = !S.convo.length, laatste = leeg ? null : S.convo[S.convo.length - 1];
    var balk = el("div", "chips g-balk"), vl = !!store.get("gVoorlees", false);
    var b1 = btn((vl ? "✓ " : "") + "🔊 " + L(m("Voorlezen", "Read aloud", "Vorlesen", "Lire")), "small g-voorlees" + (vl ? " active" : ""), function () { store.set("gVoorlees", !vl); render(); });
    b1.setAttribute("aria-label", L(m("Vertaling van de ander voorlezen", "Read the other person's translation aloud", "Übersetzung der anderen Person vorlesen", "Lire la traduction de l'autre"))); b1.setAttribute("aria-pressed", vl ? "true" : "false"); balk.appendChild(b1);
    var b2 = btn((S.gFlip ? "✓ " : "") + "🔄 " + L(m("Omdraaien", "Turn", "Drehen", "Retourner")), "small g-flip" + (S.gFlip ? " active" : ""), function () { S.gFlip = !S.gFlip; render(); });
    b2.setAttribute("aria-label", L(m("Omdraaien voor de ander", "Turn for the other person", "Für die andere Person drehen", "Retourner pour l'autre"))); b2.setAttribute("aria-pressed", S.gFlip ? "true" : "false"); balk.appendChild(b2);
    w.appendChild(balk);
    // Ligt de telefoon tussen jullie in: de laatste zin en een eigen knop, op zijn kop
    if (S.gFlip) {
      var boven = el("div", "g-boven"), dc = gDoelCode(); boven.appendChild(el("div", "g-boven-wie", G_PARTNER_WIE[dc] || ""));
      boven.appendChild(el("div", "g-boven-zin", laatste ? laatste.es : "…")); boven.appendChild(gMicKnop("partner", G_PARTNER_TIK[dc])); w.appendChild(boven);
    }

    var list = el("div", "chat-list");
    S.convo.forEach(function (t, ti) {
      var mine = !!t.me, b = el("div", "chat-b " + (mine ? "me" : "partner"));
      b.setAttribute("role", "button"); b.tabIndex = 0;
      b.setAttribute("aria-label", (mine ? T("Jij zei") : T("Gesprekspartner zei")) + ": " + t.es);
      var head = el("div", "chat-line");
      head.appendChild(el("div", "chat-es", t.es)); head.appendChild(speakBtn(t.es));
      if (mine) head.appendChild(toonKnop(t.es, gVertaling(t) || "", !!(t.andere || t.auto)));
      b.appendChild(head);
      if (mine && t.maak && !t.wacht) { var au = gAuto(); au.textContent = T("automatisch"); au.className = "g-auto"; b.appendChild(au); }
      if (mine && (t.wacht || t.terug || gTwijfelIk(t))) b.appendChild(samenRegel(t, t.src));
      var tr = gVertaling(t);
      if (!mine && !t.fixedM) { var bt = el("div", "chat-tr"); b.appendChild(bt); gVulAnder(bt, t.es, "chat-tr"); }
      else if (tr) b.appendChild(el("div", "chat-tr", tr));
      var open = function () { gOpgezocht(t); store.set("gTipGezien", true); S.gDetail = ti; S.gWijzig = null; S.teach = null; render(); };
      b.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".speak")) return; open(); });
      b.addEventListener("keydown", function (e) { if (e.target === b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); open(); } });
      list.appendChild(b);
    });
    w.appendChild(list);
    if (!leeg && !store.get("gTipGezien", false)) w.appendChild(el("div", "gsp-uitleg g-tip", L(m("Verkeerd verstaan? Tik op de zin om hem te verbeteren of te verwijderen.", "Heard it wrong? Tap the sentence to correct or delete it.", "Falsch verstanden? Tippe auf den Satz, um ihn zu verbessern oder zu löschen.", "Mal compris ? Touche la phrase pour la corriger ou la supprimer."))));

    // Antwoorden op de laatste zin van de ander
    if (laatste && !laatste.me && laatste.options && laatste.options.length) {
      var qa = el("div", "chat-snel");
      qa.appendChild(el("div", "sec-title", laatste.help ? T("Kies wat je wilt vragen:") : T("Jij kunt zeggen")));
      var rij = el("div", "snel-rij");
      laatste.options.forEach(function (o) {
        var c = el("button", "snel"); c.type = "button";
        c.appendChild(el("span", "snel-es", o.es));
        var otr = o.m ? L(o.m) : ((esToLang(o.es) || {}).text || ""); if (otr) c.appendChild(el("span", "snel-tr", otr));
        c.onclick = function () { gZeg(laatste, o); };
        rij.appendChild(c);
      });
      qa.appendChild(rij); w.appendChild(qa);
    }
    if (laatste && !laatste.me && !laatste.fixedM && !gVertaling(laatste)) { var gdl = gDownload(); if (gdl) w.appendChild(gdl); }
    // Weet je niet wat je moet zeggen: onderwerpen om over door te praten
    var ond = el("div", "g-ond"), ok = btn("💡 " + L(m("Onderwerp kiezen", "Choose a topic", "Thema wählen", "Choisir un sujet")), "small g-ond-knop" + (S.gOndOpen ? " active" : ""), function () { S.gOndOpen = !S.gOndOpen; if (!S.gOndOpen) gondState().open = null; render(); var p = document.querySelector(".g-ond"); if (p && p.scrollIntoView) p.scrollIntoView({ block: "center" }); });
    ok.setAttribute("aria-expanded", S.gOndOpen ? "true" : "false"); ond.appendChild(ok);
    if (S.gOndOpen) { ond.appendChild(gondStrook()); var gPan = gondPaneel(); if (gPan) ond.appendChild(gPan); }
    w.appendChild(ond);

    if (isIOS()) {
      if (S.whAsk) w.appendChild(whConsentCard());
      else if (store.get("whModel", null) && !WH.ready && !WH.pending && !ZUINIG) whLoadWithNote();
      var ws = el("div", "note", S.whStatus || ""); ws.id = "whStatus"; if (!S.whStatus) ws.style.display = "none";
      w.appendChild(ws);
    }
    if (S.note) w.appendChild(el("div", "bad", S.note));
    if (S.note && S.whRapport) w.appendChild(whRapportKnop());
    var gkk = gkKaart(); if (gkk) w.appendChild(gkk);
    var gmb = gMisBlok(); if (gmb) w.appendChild(gmb);
    if (!(window.SpeechRecognition || window.webkitSpeechRecognition) && !isIOS()) w.appendChild(el("div", "note", T("Spraak hangt af van je browser. Het typvak werkt altijd.")));

    // Invoer: altijd onderaan in beeld
    var comp = el("div", "chat-comp"), mics = el("div", "g-mics");
    if (!S.gFlip) mics.appendChild(gMicKnop("partner"));
    mics.appendChild(gMicKnop("ik")); comp.appendChild(mics);
    var inp = document.createElement("textarea");
    inp.id = "gIn"; inp.rows = 1; inp.className = "chat-in"; inp.placeholder = T("Of typ een zin"); inp.setAttribute("aria-label", inp.placeholder);
    var irij = el("div", "in-rij"); irij.appendChild(inp); comp.appendChild(irij);
    var wr = el("div", "g-stuur"), kn = {};
    [["partner", "👤 " + T("Verstuur als gesprekspartner")], ["ik", "🙋 " + T("Verstuur als ik")]].forEach(function (x) {
      kn[x[0]] = btn(x[1], "wie-knop " + x[0], function () { gVerstuur(x[0], inp.value); }); wr.appendChild(kn[x[0]]);
    });
    comp.appendChild(wr);
    var maat = function () {
      S.gTekst = inp.value; inp.style.height = "auto"; inp.style.height = Math.min(inp.scrollHeight, 120) + "px";
      var v = inp.value.trim(); wr.hidden = !v; if (!v) return;
      var g = gRaadWie(v); kn.ik.classList.toggle("active", g === "ik"); kn.partner.classList.toggle("active", g !== "ik");
    };
    inp.value = S.gTekst || ""; wr.hidden = !inp.value.trim(); setTimeout(function () { if (inp.isConnected && inp.value) maat(); }, 0);
    inp.addEventListener("input", maat);
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); gVerstuur(gRaadWie(inp.value), inp.value); } });
    w.appendChild(comp);
    if (!leeg) {
      var einde = el("div", "chips g-einde");
      if (S.convo.length >= 2) einde.appendChild(gLeerKnop());
      einde.appendChild(btn(T("Wis gesprek"), "small g-wis", function () { S.convo = []; if (typeof SIT !== "undefined") SIT.wis(); S.chatStartTurn = null; S.note = ""; S.gDetail = null; S.gVul = null; S.gMis = null; S.gOndOpen = false; render(); }));
      w.appendChild(einde);
    }

    if (S.gDetail !== null && S.gDetail !== undefined && S.convo[S.gDetail]) w.appendChild(gDetailSheet(S.convo[S.gDetail], S.gDetail));
    return w;
  }
  // Bovenaan de uitleg van een zin: verbeteren, opnieuw inspreken of verwijderen
  function gActies(sh, t, ti) {
    var dicht = function () { S.gDetail = null; S.gWijzig = null; S.teach = null; };
    if (S.gWijzig === ti) {
      var f = el("div", "g-wijzig"), i = document.createElement("textarea"); i.className = "chat-in"; i.rows = 2; i.value = t.me ? gVertaling(t) || t.es : t.es;
      i.setAttribute("aria-label", L(m("Verbeter de zin", "Correct the sentence", "Satz verbessern", "Corriger la phrase"))); f.appendChild(i);
      var r = el("div", "chips");
      r.appendChild(btn(T("Opslaan"), "primary small g-opslaan", function () { var v = i.value.trim(); if (!v) return; dicht(); if (t.me) gIkOpnieuw(v, t); else gAnderZegt(v, t); render(); }));
      r.appendChild(btn(T("Annuleer"), "small", function () { S.gWijzig = null; render(); })); f.appendChild(r); sh.appendChild(f);
      setTimeout(function () { if (i.isConnected) { i.focus(); try { i.setSelectionRange(i.value.length, i.value.length); } catch (e) {} } }, 50);
      return;
    }
    var a = el("div", "chips g-acties");
    a.appendChild(btn("✏️ " + L(m("Verbeteren", "Correct", "Verbessern", "Corriger")), "small g-verbeter", function () { S.gWijzig = ti; render(); }));
    a.appendChild(btn("🎤 " + L(m("Opnieuw inspreken", "Record again", "Neu aufnehmen", "Réenregistrer")), "small g-opnieuw", function () { gMicStart(t.me ? "ik" : "partner", t); if (!S.listening) render(); }));
    a.appendChild(btn("🗑️ " + L(m("Verwijderen", "Delete", "Löschen", "Supprimer")), "small g-weg", function () { S.convo.splice(ti, 1); dicht(); S.note = ""; if (!S.convo.length && typeof SIT !== "undefined") SIT.wis(); render(); }));
    sh.appendChild(a);
  }
  // Instellingen > Geluid en stem (alleen op de iPhone): welk spraakmodel
  function whInstelling() {
    var r = document.getElementById("whKeusRij"); if (!r) return; r.hidden = !isIOS(); if (r.hidden) return;
    r.innerHTML = ""; r.appendChild(el("div", "wh-kop", L(m("Spraakmodel: wat de app verstaat in Gesprek", "Speech model: what the app understands in Conversation", "Sprachmodell: was die App im Gespräch versteht", "Modèle vocal : ce que l'application comprend dans Conversation"))));
    var n = el("p", "note"); n.hidden = true; n.setAttribute("role", "status");
    var g = whKeuzeRij({ model: store.get("whModel", null) || "geen" }, function () {
      store.set("whModel", g.querySelector("input:checked").value); if (!S.listening) whReset(); n.hidden = false;
      n.textContent = L(m("Staat dit model nog niet op je telefoon, dan downloadt de app het bij de volgende opname. Gebruik bij voorkeur wifi.", "If this model isn't on your phone yet, the app downloads it at the next recording. Preferably use Wi-Fi.", "Ist dieses Modell noch nicht auf deinem Handy, lädt die App es bei der nächsten Aufnahme herunter. Am besten über WLAN.", "Si ce modèle n'est pas encore sur ton téléphone, l'application le télécharge au prochain enregistrement. De préférence en Wi-Fi."));
    });
    r.appendChild(g); r.appendChild(n);
  }

