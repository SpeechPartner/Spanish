#!/usr/bin/env python3
# Ronde 9: Praten betrouwbaar (26-12-2026): geen halve vertaling zonder waarschuwing, zin blijft staan, download in de chat,
# passende antwoorden, duidelijke woorden en situatienamen.
import sys,os,json,shutil,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",U="js/i18n.js",Z="js/sit.js",C="css/app.css",X="index.html",S="sw.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function gVertaalIk(" in T["A"]: sys.exit("patch-ronde9: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde9: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:120]))
    T[k]=T[k].replace(a,b)
shutil.copy(H+"/hulp.js",D+"/js/hulp.js")
v("X",'<script src="js/werkwoorden.js"></script>','<script src="js/werkwoorden.js"></script>\n<script src="js/hulp.js"></script>')
v("S",'  "./js/werkwoorden.js",','  "./js/werkwoorden.js",\n  "./js/hulp.js",')
# --- vertalen van wat de ander zegt ---
v("A","""  function esToLangBase(text) {
""","""  function esToLangBase(text) {
    var hz = learned("geleerdZin")[norm(text)] ? null : GESPREKHULP.vertaal(text, sitDoel(), lang);
    if (hz) return { text: hz, whole: true, hulp: true, parts: [], missing: [] };
""")
v("A","""    if (tk && !tk.gen) return { text: L(tk.m), whole: true, es: tk.es, about: norm(tk.es) !== n };
""","""    // Alleen een precieze zin telt meteen; een zin die er maar op lijkt ("Lo siento, está cerrado") gaat eerst langs de zinsmodule
    if (tk && !tk.gen && norm(tk.es) === n) return { text: L(tk.m), whole: true, es: tk.es };
""")
# prijzen en bekende zinnen gaan ook voor de grammaticavertaling van hele zinnen
v("A","""    if (r && r.text && (r.learned || (r.whole && !r.about))) return r;
    var bk =""","""    if (r && r.text && (r.learned || r.hulp || (r.whole && !r.about))) return r;
    var bk =""")
# --- eigen zin in de chat ---
v("A","""    if (bijOptie(false)) return true;
    var r = translateText(raw);
    if (samenKan() && (!r || !r.text || samenNodig(r))) {""","""    if (bijOptie(false)) return true;
    var iv = gIngevuld(raw), r = iv ? { text: iv, whole: true, missing: [] } : gVertaalIk(raw); S.gVul = null; S.gMis = null;
    if (samenKan() && (!r || !r.text || !gVast(r))) {""")
v("A","""        speak(beurt.es); klaar();
      }, function () {""","""        beurt.maak = true; if (beurt.andere && GESPREKHULP.brij(beurt.andere.tekst, gDoelCode())) beurt.andere = null; if (!gTwijfelIk(beurt)) speak(beurt.es); klaar();
      }, function () {""")
v("A","""        if (r && r.text) speak(beurt.es);
        else { S.convo.splice(S.convo.indexOf(beurt), 1); S.note = T("Deze zin kan ik nog niet grammaticaal vertalen. Probeer een eenvoudiger zin."); }""","""        if (r && r.text) { Object.assign(beurt, gKeurIk(raw, r)); if (!gTwijfelIk(beurt)) speak(beurt.es); }
        else { S.convo.splice(S.convo.indexOf(beurt), 1); gMislukt(raw); }""")
a=T["A"].index("    if (!r || !r.text) {\n      S.note = (r && r.missing && r.missing.length)\n        ? T(\"Niet in de lijst:\") + \" \" + r.missing.join(\", \")\n        : T(\"Deze zin kan ik nog niet grammaticaal vertalen. Probeer een eenvoudiger zin.\");\n      return false;",T["A"].index("  function gIkZegt(raw) {")); b=T["A"].index("    return true;\n  }\n",a)
T["A"]=T["A"][:a]+"""    if (!r || !r.text) { gMislukt(raw); return false; }
    var nb = Object.assign({ me: true, es: r.text, src: raw, missing: r.missing || [] }, gKeurIk(raw, r));
    S.convo.push(nb);
    S.note = "";
    if (!gTwijfelIk(nb)) speak(r.text);
"""+T["A"][b:]
v("A","""    else if (x.terug && (x.andere || x.auto || (x.vreemd && x.vreemd.length) || (x.mist && x.mist.length))) {
      d.appendChild(samenTerug(x.terug));""","""    else if (x.onzeker || (x.mist && x.mist.length) || (x.terug && (x.andere || x.auto || (x.vreemd && x.vreemd.length)))) {
      if (x.terug) d.appendChild(samenTerug(x.terug));""")
v("A","""      else if (x.onzeker) d.appendChild(el("div", "note onzeker", samenLet()));
      if (x.andere)""","""      else if (x.onzeker) d.appendChild(el("div", "note onzeker", x.terug ? samenLet() : gLetAnder()));
      if (x.andere)""")
v("A","if (mine && (t.wacht || t.terug)) b.appendChild","if (mine && t.maak && !t.wacht) { var au = gAuto(); au.textContent = T(\"automatisch\"); au.className = \"g-auto\"; b.appendChild(au); }\n      if (mine && (t.wacht || t.terug || gTwijfelIk(t))) b.appendChild")
v("A","""    if (t && t.help) { pickHelp(t, o); return; }
""","""    if (t && t.help) { pickHelp(t, o); return; }
    if (gOpen(o)) return;
""")
v("A","""  function gondKies(o) {
""","""  function gondKies(o) {
    if (gOpen(o)) { if (o.gond) gondGezegd(o.gond); return; }
""")
# --- weergave van wat de ander zegt ---
v("A","""    var trr = t.fixedM ? { text: L(t.fixedM) } : ((t.tr && t.tr.sit) ? t.tr : (esToLang(t.es) || t.tr || {}));
    return trr.text || "";
  }
""","""    if (t.fixedM) return L(t.fixedM);
    var gm = G_ANDER[lang + "|" + t.es]; if (gm) return gm.tekst;
    return (t.tr && t.tr.sit && t.tr.text) || gVertAnder(t.es).text || "";
  }
"""+open(H+"/app-ronde9.js",encoding="utf8").read())
a=T["A"].index('      else if (!mine && bergAan()) {\n        // Geen eigen vertaling'); b=T["A"].index('      b.appendChild(el("div", "chat-meer"',a); T["A"]=T["A"][:a]+T["A"][b:]
v("A","""      if (tr) { b.appendChild(el("div", "chat-tr", tr)); vlagOp(b, [[t.es, tr]], "gesprek"); }
""","""      if (!mine && !t.fixedM) { var bt = el("div", "chat-tr"); b.appendChild(bt); gVulAnder(bt, t.es, "chat-tr"); if (tr) vlagOp(b, [[t.es, tr]], "gesprek"); }
      else if (tr) { b.appendChild(el("div", "chat-tr", tr)); vlagOp(b, [[t.es, tr]], "gesprek"); }
""")
v("A",""": (t.fixedM ? { text: L(t.fixedM) } : ((t.tr && t.tr.sit) ? t.tr : (esToLang(t.es) || t.tr || {})));
    if (trr.text) sh""",""": { text: gVertaling(t) };
    if (trr.text) sh""")
v("A","""    var gPan = gondPaneel(); if (gPan) gKol.appendChild(gPan);
""","""    if (last && !last.me && !last.fixedM && !gVertaling(last)) { var gdl = gDownload(); if (gdl) gKol.appendChild(gdl); }
    var gPan = gondPaneel(); if (gPan) gKol.appendChild(gPan);
""")
v("A","""    if (S.note) w.appendChild(el("div", "bad", S.note));
    if (S.note && S.whRapport) w.appendChild(whRapportKnop());
""","""    if (S.note) w.appendChild(el("div", "bad", S.note));
    if (S.note && S.whRapport) w.appendChild(whRapportKnop());
    var gmb = gMisBlok(); if (gmb) w.appendChild(gmb);
""",2)
# --- tekstvak: je zin blijft staan ---
v("A","""    irij.appendChild(inp);
    var verstuur = function () {""","""    irij.appendChild(inp);
    if (S.gTekst) { inp.value = S.gTekst; setTimeout(function () { if (inp.isConnected) { inp.style.height = "auto"; inp.style.height = Math.min(inp.scrollHeight, 120) + "px"; } }, 0); }
    inp.addEventListener("input", function () { S.gTekst = inp.value; });
    var verstuur = function () {""")
v("A","""      S.note = "";
      if (who === "ik") { if (!gIkZegt(v)) { render(); return; } }""","""      if (/…/.test(v)) { S.note = L(m("Vul eerst de open plek (…) in.", "Fill in the gap (…) first.", "Fülle zuerst die Lücke (…) aus.", "Complète d'abord le trou (…).")); S.gTekst = v; render(); return; }
      S.note = ""; S.gTekst = "";
      if (who === "ik") { if (!gIkZegt(v)) { render(); return; } }""")
v("A","""    ti.setAttribute("aria-label", ti.placeholder);
    typ.appendChild(ti);""","""    ti.setAttribute("aria-label", ti.placeholder);
    if (S.tTekst) ti.value = S.tTekst;
    ti.addEventListener("input", function () { S.tTekst = ti.value; });
    typ.appendChild(ti);""")
for w in ("ik","partner"):
    v("A",'var v = ti.value.trim(); if (!v) return; gTolkZeg("%s", v);'%w,'var v = ti.value.trim(); if (!v) return; if (/…/.test(v)) { S.note = L(m("Vul eerst de open plek (…) in.", "Fill in the gap (…) first.", "Fülle zuerst die Lücke (…) aus.", "Complète d\'abord le trou (…).")); render(); return; } S.tTekst = ""; gTolkZeg("%s", v);'%w)
v("A",'S.gMode = x[0]; S.gDetail = null; S.teach = null; S.note = "";','S.gMode = x[0]; S.gDetail = null; S.teach = null; S.note = ""; S.gMis = null; S.gVul = null;')
# --- tolkmodus ---
v("A","""      var r = esToLang(text);
      tr = r && r.text && !r.unsupported && !r.about ? r.text : null;""","""      var r = gVertAnder(text);
      tr = r.text || null;""")
v("A","""      var r2 = translateText(text);
      tr = r2 && r2.text ? r2.text : null;""","""      var iv = gIngevuld(text), r2 = iv ? { text: iv, whole: true } : gVertaalIk(text); S.gVul = null; S.gMis = null;
      tr = r2 && r2.text ? r2.text : null;""")
v("A","""    S.tolk.push(e);
    if (who === "ik" && samenKan() && (!tr || samenNodig(r2))) {""","""    S.tolk.push(e);
    var lukteNiet = function () { S.tolk.splice(S.tolk.indexOf(e), 1); gMislukt(text); render(); };
    if (who === "ik" && samenKan() && (!tr || !gVast(r2))) {""")
v("A","""        speak(e.tr); bergTolkVul(e);
      }, function () { e.wacht = false; e.bezig = false; if (eigenTr) speak(eigenTr); bergTolkVul(e); });""","""        if (!gTwijfelIk(e)) speak(e.tr); bergTolkVul(e);
      }, function () { e.wacht = false; e.bezig = false; if (!eigenTr) { lukteNiet(); return; } Object.assign(e, gKeurIk(text, r2)); if (!gTwijfelIk(e)) speak(eigenTr); bergTolkVul(e); });""")
v("A","""    if (!tr && bergAan() && BERG.staat().status === "klaar") {
      // De eigen vertaler heeft niets: het vertaalmodel op het toestel vult in en leest voor
      e.bezig = true; S.note = "";
      BERG.vertaal(text, who === "partner" ? BERG_DOEL : lang, who === "partner" ? lang : BERG_DOEL).then(function (res) {
        e.bezig = false; e.tr = res.text; e.berg = res;
        if (who === "partner") speakEigen(res.text); else speak(res.text);
        bergTolkVul(e);
      }, function () { e.bezig = false; bergTolkVul(e); });
      return;
    }
""","""    if (who === "partner" && r.soort !== "vast" && samenKan()) {
      // Het vertaalmodel op het toestel vult in of vergelijkt, en daarna leest de app voor
      e.bezig = !tr; e.wacht = !!tr; S.note = "";
      metTijd(gSamenAnder(text, tr || ""), tr ? 5000 : 15000).then(function (k) {
        G_ANDER[lang + "|" + text] = k; e.bezig = e.wacht = false; e.tr = k.tekst; e.onzeker = k.onzeker; e.mist = k.mist; e.of = k.andere; e.maak = true; if (k.auto) e.berg = { text: k.tekst };
        if (!gTwijfelIk(e)) speakEigen(e.tr); bergTolkVul(e);
      }, function () { e.bezig = e.wacht = false; if (tr) speakEigen(tr); bergTolkVul(e); });
      return;
    }
    if (who === "ik" && !tr) { S.tolk.splice(S.tolk.indexOf(e), 1); gMislukt(text); return; }
    if (who === "ik") { Object.assign(e, gKeurIk(text, r2)); S.note = ""; if (!gTwijfelIk(e)) speak(tr); return; }
    if (tr && r.soort === "eigen") { e.maak = true; try { e.mist = KERNWOORD.mist(text, sitDoel(), tr, lang); } catch (x) {} if (gTwijfelIk(e)) { S.note = ""; return; } }
""")
v("A","""    S.note = tr ? "" : T("Deze zin kan ik nog niet grammaticaal vertalen. Probeer een eenvoudiger zin.");
    if (tr) { if""","""    S.note = "";
    if (tr) { if""")
v("A","""T("Automatische vertaling wordt gemaakt…") : T("Geen vertaling")));""","""T("Automatische vertaling wordt gemaakt…") : L(m("Dit kan ik nog niet vertalen.", "I can't translate this yet.", "Das kann ich noch nicht übersetzen.", "Je ne sais pas encore traduire ceci."))));""")
v("A","    if (e.wacht || e.terug) bt2.appendChild(samenRegel(e, e.src));","""    if (e.tr && !e.bezig && !e.wacht && (e.maak || e.onzeker || e.berg)) { var ta = gAuto(); ta.textContent = T("automatisch"); ta.className = "g-auto"; bt2.appendChild(ta); }
    if (e.who === "partner") {
      if (e.of) bt2.appendChild(el("div", "g-of", L(m("Of:", "Or:", "Oder:", "Ou :")) + " " + e.of));
      if (gTwijfelIk(e)) bt2.appendChild(el("div", "note onzeker", gLetAnder(e.mist)));
    } else if (e.wacht || e.terug || gTwijfelIk(e)) bt2.appendChild(samenRegel(e, e.src));""")
v("A","""    var tPan = gondPaneel(); if (tPan) tKol.appendChild(tPan);
""","""    if (laatste && laatste.who === "partner" && !laatste.tr && !laatste.bezig) { var tdl = gDownload(); if (tdl) tKol.appendChild(tdl); }
    var tPan = gondPaneel(); if (tPan) tKol.appendChild(tPan);
""")
# --- antwoorden ---
v("Z","  return { zet: zet,","  return { bezig: function () { return !!(CTX && CTX.zeker); }, zet: zet,")
v("A","""    if (typeof SIT !== "undefined") SIT.zet(text, sitDoel());
    var n = norm(text);""","""    var inBoek = false; if (typeof SIT !== "undefined") { SIT.zet(text, sitDoel()); inBoek = SIT.bezig(); }
    var n = norm(text);""")
a=T["A"].index("    // Situatieboek: wat in het gesprek volgt op deze zin gaat voor; de algemene antwoorden vervallen dan"); b=T["A"].index("    opts = gondNaBeurt(text, opts);",a)
T["A"]=T["A"][:a]+"""    // Volgorde: je eigen opgeslagen antwoord, dan wat past bij de soort zin (js/hulp.js) of het situatieboek, dan de rest
    var sitA = (typeof SIT !== "undefined") ? SIT.antwoorden(text, sitDoel()) : [];
    var sitOpts = sitA.map(function (a) { return { label: ANS, es: a.doel, m: a.m, sit: true }; });
    var eigenA = replies.filter(function (o) { return o.label === UI["Mijn antwoord"]; });
    // De oude antwoorden tellen alleen als de zin bekend is, of als de ander iets over zichzelf zegt
    var oud = (react || tk || sr || tr) ? replies.concat(fu).filter(function (o) { return o.label !== UI["Mijn antwoord"]; }).map(function (o) { return { label: o.label, es: genderEs(o.es), m: o.m }; }) : [];
    if (tk && norm(tk.es) !== n) oud = [];
    var opts = eigenA.concat(gAntwoorden(text, sitOpts, inBoek, oud));
"""+T["A"][b:]
v("A","    var fu = [];\n    if (!react && !tk","    var fu = [], sr = null, tr = null;\n    if (!react && !tk",T["A"].count("    var fu = [];\n    if (!react && !tk"))
v("A","        var sr = stateReplies(text);","        sr = /\\b(estoy|me siento|tengo|estamos)\\b/i.test(text) ? stateReplies(text) : null;")
v("A","        var tr = sr || (tp","        tr = sr || (tp")
v("A","if (!ander && S.convo.length < 12 && (opts.length < 2","if (st.id && vervolg.length && !ander && S.convo.length < 12 && (opts.length < 2")
v("A","""    if (typeof SIT === "undefined") return [];
    var a = []; try { a = SIT.antwoorden(text, sitDoel()) || []; } catch (e) { a = []; }
    var lb = { nl: "Antwoord", en: "Answer", de: "Antwort", fr: "Réponse", es: "Respuesta" };
    return a.slice(0, 4).map(function (x) { return { label: L(lb), es: x.doel, m: x.m }; });""","""    // dezelfde voorstellen als in de chat
    var lb = { nl: "Antwoord", en: "Answer", de: "Antwort", fr: "Réponse", es: "Respuesta" };
    return makeTurn(text).options.filter(function (x) { return x.m; }).slice(0, 4).map(function (x) { return { label: L(lb), es: x.es, m: x.m }; });""")
# --- situaties: ondertitel ---
v("A","  function sitTitel(s) { return (s.tt && (s.tt[lang] || s.tt.nl)) || s.t; }","  function sitTitel(s) { return ((s.tt && (s.tt[lang] || s.tt.nl)) || s.t) + (s.sub ? \": \" + (s.sub[lang] || s.sub.nl) : \"\"); }")
# --- woorden ---
rx=lambda oud: re.compile(r'm\("'+re.escape(oud)+r'(?:[^"\\]|\\.)*?(?:", "(?:[^"\\]|\\.)*){3}"\)') if not oud.endswith('"') else re.compile(r'm\("'+re.escape(oud)+r'(?:, "(?:[^"\\]|\\.)*"){3}\)')
for r in open(H+"/teksten.txt",encoding="utf8"):
    if r[0]=="#" or not r.strip(): continue
    oud,nieuw=r.rstrip("\n").split(" => "); d=nieuw.split("|"); assert len(d)==5,(oud,len(d)); n=0
    for k in "AIU":
        T[k],c=rx(oud).subn(lambda _: "m("+", ".join(json.dumps(x,ensure_ascii=False) for x in d[:4])+")",T[k]); n+=c
    if not n: sys.exit("patch-ronde9: tekst niet gevonden: "+oud)
for k in "AI":
    for x in re.findall(r'm\("([^"]*(?:gesprekspartner|Gesprekspartner|Hij/zij zei|Ik zeg |Per onderwerp of)[^"]*)"',T[k]): print("  nog oud:",F[k][-10:],x[:110])
T["C"]+="""
/* Ronde 9: Gesprek */
.g-auto { display: block; font-size: 12px; opacity: .75; }
.chat-tr .berg-mini { font-size: 12px; opacity: .75; font-weight: 400; }
.g-of { margin-top: 4px; font-size: .92em; }
.g-download { margin: 10px 0; }
.g-download .btn { margin-top: 8px; }
.g-mis { margin: 6px 0 10px; }
.chat-tr .note, .tolk-tr .note { margin: 6px 0 0; }
"""
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde9: klaar")
