#!/usr/bin/env python3
# Leerlijn op niveau (23-12-2026), na patch-niveau: (1) elke oefenstap gebruikt zinnen van het niveau waarop je bezig bent,
# (2) het leerpad gaat in rondes: alle onderwerpen op niveau 1, dan 2, 3 en 4, (3) eerlijkere niveaukeuze; gevorderd luistert eerst.
# Opslag: "opdr"[id] blijft niveau 1 (oude voortgang telt daar), hogere niveaus staan in "opdr"[id].n[niveau].
import sys,os
D=sys.argv[1]; F={"A":os.path.join(D,"js","app.js"),"I":os.path.join(D,"js","content.js"),"C":os.path.join(D,"css","app.css")}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function lpNiv(" in T["A"]: sys.exit("patch-leerlijn: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-leerlijn: %s: %d keer (verwacht %d): %r"%(F[k],c,n,a[:100]))
    T[k]=T[k].replace(a,b)
def tussen(k,a,e,b):
    i=T[k].find(a); assert i>=0 and T[k].count(a)==1,a
    j=T[k].find(e,i); assert j>i,e
    T[k]=T[k][:i]+b+T[k][j:]
# ===== niveaukeuze: eerlijke namen; iedereen begint bij Woorden
v("A",'erk: "A2–B1", start: 2, stap: 1','erk: "A2", start: 2')
v("A",'erk: "B1–B2", start: 3, stap: 2','erk: "A2–B1", start: 3')
v("A",'start: 1, stap: 0','start: 1',2)
v("A",'uit: m("Ik ken wat woorden en zinnen.", "I know some words and sentences.", "Ich kenne einige Wörter und Sätze.", "Je connais quelques mots et phrases.")','uit: m("Ik ken wat woorden en zinnen. Je begint met korte gesprekken.", "I know some words and sentences. You start with short conversations.", "Ich kenne einige Wörter und Sätze. Du beginnst mit kurzen Gesprächen.", "Je connais quelques mots et phrases. Tu commences par de courtes conversations.")')
v("A",'uit: m("Ik red me in gewone gesprekken.", "I manage in everyday conversations.", "Ich komme in Alltagsgesprächen zurecht.", "Je me débrouille dans les conversations courantes.")','uit: m("Ik red me met eenvoudige zinnen. Je begint met langere gesprekken; de vertaling zie je na een tik.", "I get by with simple sentences. You start with longer conversations; tap to see the translation.", "Ich komme mit einfachen Sätzen zurecht. Du beginnst mit längeren Gesprächen; die Übersetzung siehst du nach einem Tippen.", "Je me débrouille avec des phrases simples. Tu commences par des conversations plus longues ; touche pour voir la traduction.")')
v("A",'uit: m("Ik praat al vrij makkelijk.", "I already speak fairly easily.", "Ich spreche schon recht leicht.", "Je parle déjà assez facilement.")','uit: m("Ik voer al gewone gesprekken. Je luistert eerst en leest daarna; de fouten zijn beter verstopt.", "I can already have everyday conversations. You listen first and read afterwards; mistakes are better hidden.", "Ich führe schon Alltagsgespräche. Du hörst zuerst und liest danach; die Fehler sind besser versteckt.", "J\'ai déjà des conversations courantes. Tu écoutes d\'abord et tu lis ensuite ; les erreurs sont mieux cachées.")')
tussen("A","  function nivStap() {","  function nivDoel()","  function nivStart() { var n = nivKeuze(); return n === null ? 1 : NIV[n].start; }      // op welk niveau je begint\n")
# ===== leerpad in rondes
tussen("A","  // Is een stap gedaan? Opdrachten:","  function viewLeerpad() {",'''  // Is een stap gedaan op niveau v? Opdrachten: de voortgang op dat niveau staat voorbij die stap. Oefengesprek: dat niveau gehaald.
  // Wie een gesprek op een hoger niveau haalde, hoeft de lagere niveaus niet meer te doen.
  function lpKlaar(id, st, v) {
    var so = OEFEN.stand(oefStore(), id);
    for (var n = v + (st.gesprek ? 0 : 1); n <= so.max; n++) if (so["n" + n] && so["n" + n].gehaald) return true;
    if (st.gesprek) return false;
    var r = opdVan(id, v);
    if (r.klaar) return true;
    return st.tot ? (r.stap || 0) >= OPD_STAPPEN.indexOf(st.tot) : false;
  }
  function lpAantal(id, v) { return LP_STAPPEN.filter(function (st) { return lpKlaar(id, st, v); }).length; }
  // Het niveau waarop je in dit onderwerp bezig bent: het laagste (vanaf je eigen start) dat nog niet af is; alles af = het hoogste
  function lpNiv(id) {
    var max = OEFEN.aantal(id);
    for (var v = Math.min(nivStart(), max); v <= max; v++) if (lpAantal(id, v) < LP_STAPPEN.length) return v;
    return max;
  }
  // De volgende stap. In rondes: eerst alle onderwerpen op het ene niveau, dan op het volgende.
  // Binnen een ronde eerst het onderwerp waar je het laatst mee bezig was.
  function lpVolgende() {
    var ids = OEFEN.SCENES.map(function (x) { return x.id; }), laatst = store.get("lpLaatst", null);
    if (laatst && ids.indexOf(laatst) >= 0) ids = [laatst].concat(ids.filter(function (x) { return x !== laatst; }));
    var top = Math.max.apply(null, ids.map(function (x) { return OEFEN.aantal(x); }));
    for (var v = nivStart(); v <= top; v++) for (var i = 0; i < ids.length; i++) {
      if (v > OEFEN.aantal(ids[i])) continue;
      for (var k = 0; k < LP_STAPPEN.length; k++) if (!lpKlaar(ids[i], LP_STAPPEN[k], v)) return { id: ids[i], st: LP_STAPPEN[k], v: v };
    }
    return null;
  }
  function lpStart(id, st, v) {
    S.lp = id; store.set("lpLaatst", id);
    if (st.gesprek) { S.gMode = "oefen"; oefStart(id, v); go("gesprek"); return; }
    S.lMode = "opdrachten"; opdStart(id, OPD_STAPPEN.indexOf(st.van), v); go("leren");
  }
''')
v("A",'!lpAantal(vg.id);','!lpAantal(vg.id, 1);')
v("A",'''L(OEFEN.scene(vg.id).naam) + " · " + vg.st.icoon + " " + L(vg.st.naam)));''','''L(OEFEN.scene(vg.id).naam) + " · " + vg.st.icoon + " " + L(vg.st.naam)));
      vk.appendChild(el("div", "oef-niv", oefNivTekst(vg.v, OEFEN.aantal(vg.id))));''')
v("A",'lpStart(vg.id, vg.st); }','lpStart(vg.id, vg.st, vg.v); }',2)
v("A",'''" · ± " + lpMin(vg.st) + " min"));''','''" · ± " + lpMin(vg.st) + " min"));
    k.appendChild(el("div", "oef-niv", oefNivTekst(vg.v, OEFEN.aantal(vg.id))));''')
v("A",'var n = lpAantal(sc.id), b = el("button", "card lp-onderwerp"','var nv = lpNiv(sc.id), n = lpAantal(sc.id, nv), b = el("button", "card lp-onderwerp"')
v("A",'''L(m("stappen", "steps", "Schritten", "étapes")) + (n === LP_STAPPEN.length ? " ✓" : "")));''','''L(m("stappen", "steps", "Schritten", "étapes")) + (n === LP_STAPPEN.length ? " ✓" : "") + " · " + oefNivTekst(nv, OEFEN.aantal(sc.id))));''')
v("A",'''    var so = OEFEN.stand(oefStore(), sc.id);
    w.appendChild(el("div", "oef-niv", oefNivTekst(so.niveau, so.max)));
''','''    var max = OEFEN.aantal(sc.id), nv = S.lpNivK && S.lpNivK.id === sc.id ? S.lpNivK.v : lpNiv(sc.id), nr = el("div", "chips lp-niveaus");
    nr.appendChild(el("span", "lp-niv-kop", T("Niveau")));
    for (var q = 1; q <= max; q++) (function (x) {
      var af = lpAantal(sc.id, x) === LP_STAPPEN.length, kb = btn(x + (af ? " ✓" : ""), "small lp-nivk" + (x === nv ? " primary" : ""), function () { S.lpNivK = { id: sc.id, v: x }; render(); });
      kb.setAttribute("data-nv", x); kb.setAttribute("aria-label", T("Niveau") + " " + x); kb.setAttribute("aria-pressed", x === nv ? "true" : "false"); nr.appendChild(kb);
    })(q);
    w.appendChild(nr);
    w.appendChild(el("div", "oef-niv", oefNivTekst(nv, max)));
''')
v("A",'var klaar = lpKlaar(sc.id, st);','var klaar = lpKlaar(sc.id, st, nv);')
v("A",'if (!klaar && !volgende && i >= nivStap()) volgende = st;','if (!klaar && !volgende) volgende = st;')
v("A",'function () { lpStart(sc.id, st); }','function () { if (nv === lpNiv(sc.id)) S.lpNivK = null; lpStart(sc.id, st, nv); }')
v("A",'function () { S.lpOpen = sc.id; S.lp = sc.id; render(); window.scrollTo(0, 0); }','function () { S.lpOpen = sc.id; S.lp = sc.id; S.lpNivK = null; render(); window.scrollTo(0, 0); }')
# ===== oefengesprek: op het gevraagde niveau
v("A","  function oefStart(id) {","  function oefStart(id, niv) {")
v("A","    var vers = OEFEN.versie(oefStore(), id);\n    S.oefen =","    var vers = niv ? Math.min(Math.max(niv, 1), OEFEN.aantal(id)) : OEFEN.versie(oefStore(), id);\n    S.oefen =")
v("A","  function wvFoutloos(id) {","  function wvFoutloos(id, v) {")
v("A","if (i > 0) opdBewaar(id, i, false);","if (i > 0) opdBewaar(id, i, false, v);")
import re
c=re.findall(r"wvFoutloos\(([^()]*)\);",T["A"]); assert c==["st.scene"],c
v("A","wvFoutloos(st.scene);","wvFoutloos(st.scene, st.versie);")
# gevorderd: eerst luisteren, dan lezen
v("A",'''      line.appendChild(x.me ? el("div", "chat-es"''','''      if (x.p && nivKeuze() === 3 && !x.lees && !st.klaar && st.shown.slice(st.shown.indexOf(x)).every(function (y) { return !y.me; })) {
        line.appendChild(el("div", "chat-es oef-luister", "👂 " + L(m("Luister eerst", "Listen first", "Hör zuerst zu", "Écoute d'abord"))));
        line.appendChild(speakBtn(oefNaam(x.es))); b.appendChild(line);
        b.appendChild(btn(L(m("Toon tekst", "Show text", "Text zeigen", "Afficher le texte")), "small oef-lees", function () { x.lees = true; render(); }));
        list.appendChild(b); return;
      }
      line.appendChild(x.me ? el("div", "chat-es"''')
# ===== opdrachten: opslag en niveau
v("A",'''  function opdDoel() {''','''  // Voortgang op één niveau (niveau 1 = het oude record, hogere niveaus onder n)
  function opdVan(id, v) { var r = opdStore()[id] || {}; return (v > 1 ? (r.n && r.n[v]) : r) || {}; }
  function opdNiv() { return (S.opd && S.opd.niv) || 1; }
  function opdDoel() {''')
v("A","function opdKies(lijst) { return lijst.length ? lijst[(S.opd.o + S.opd.n) % lijst.length] : null; }",'''// Elke soort opdracht schuift op, zodat je binnen een onderwerp niet steeds dezelfde beurt krijgt
  var OPD_PLUS = { betekenis: 1, antwoord1: 0, antwoord2: 1, antwoord3: 2, uitleg2: 3, verbeter: 1 };
  function opdKies(lijst) { return lijst.length ? lijst[(S.opd.o + S.opd.n + (OPD_PLUS[OPD_STAPPEN[S.opd.stap]] || 0)) % lijst.length] : null; }''')
tussen("A","  // Zinnen voor de volgorde-opdracht:","  function opdStart(id, stap) {",'''  // Zinnen voor de volgorde-opdracht: goede antwoorden van het niveau zelf, vanaf 3 woorden (anders van een niveau lager)
  function opdVolgordeZinnen(sc, niv) {
    var uit = [];
    for (var v = Math.min(niv || 1, OEFEN.aantal(sc)); v >= 1 && !uit.length; v--) opdBeurten(sc, v).forEach(function (b) {
      var z = opdGoed(b);
      if (String(z.es).trim().split(/\\s+/).length >= 3) uit.push({ b: b, z: z });
    });
    return uit;
  }
  // Van een lange zin staat het begin er al: je legt de laatste 8 woorden
  function opdVast(woorden) { return woorden.length > 10 ? woorden.length - 8 : 0; }
''')
v("A","  function opdStart(id, stap) {\n    var st = opdStore()[id] || {};\n    S.opd = { scene: id,","  function opdStart(id, stap, niv) {\n    var nv = Math.min(niv || lpNiv(id), OEFEN.aantal(id)), st = opdVan(id, nv);\n    S.opd = { scene: id, niv: nv,")
tussen("A","  function opdBewaar(id, stap, klaar) {","  function opdVerder() {",'''  function opdBewaar(id, stap, klaar, v) {
    var a = opdStore(), nw = {}; Object.keys(a).forEach(function (k) { nw[k] = a[k]; });
    v = v || opdNiv();
    var rec = Object.assign({ stap: 0, klaar: false }, nw[id] || {}, { v: 3 }), oud = v > 1 ? ((rec.n || {})[v] || {}) : rec;
    var r = { stap: Math.max(oud.stap || 0, stap), klaar: !!(oud.klaar || klaar) };
    if (v > 1) { rec.n = Object.assign({}, rec.n || {}); rec.n[v] = r; } else { rec.stap = r.stap; rec.klaar = r.klaar; }
    nw[id] = rec;
    store.set("opdr", nw);
  }
''')
# ===== fouten van het eigen niveau
tussen("A","  // Alle echte fouten van dit gesprek (geen","  // Knop naar een oefengesprek over hetzelfde",'''  // De echte fouten van dit gesprek op dit niveau (geen "past niet bij de vraag"), van opvallend naar verstopt.
  // Zijn dat er minder dan twee, dan vult de app aan met de makkelijkste fouten van het dichtstbijzijnde niveau.
  // deel: "licht" = de opvallendste helft, "zwaar" = de best verstopte helft
  function opdFouten(sc, deel) {
    var nv = opdNiv(), alle = (OEFEN.fouten ? OEFEN.fouten(sc) : []).filter(function (x) { return x.echt.soort !== "mis"; });
    var l = alle.filter(function (x) { return x.niveau === nv; }), g = function (x) { return x.echt.graad || 1; };
    if (l.length < 2) l = l.concat(alle.filter(function (x) { return x.niveau !== nv; }).sort(function (a, b) { return Math.abs(a.niveau - nv) - Math.abs(b.niveau - nv) || a.niveau - b.niveau || g(a) - g(b); }).slice(0, 2 - l.length));
    l.sort(function (a, b) { return g(a) - g(b); });
    return deel === "licht" ? l.slice(0, Math.ceil(l.length / 2)) : (deel === "zwaar" ? l.slice(Math.floor(l.length / 2)) : l);
  }
''')
v("A",'opdFouten(sc, function (x) { return zwaar ? (x.echt.graad || 1) >= 3 : (x.echt.graad || 1) <= 2; })','opdFouten(sc, zwaar ? "zwaar" : "licht")')
v("A",'opdFouten(sc, function (x) { return (x.echt.graad || 1) >= 3; })','opdFouten(sc, "zwaar")')
v("A",'''el("div", "note", zwaar ? L(m("Nu moeilijker''','''el("div", "note", zwaar && (x.echt.graad || 1) >= 3 ? L(m("Nu moeilijker''')
v("A",'''    gekozen.forEach(function (x, i) {
      var e = x.echt, blok''','''    alle.forEach(function (x) { if (gekozen.length < 3 && gekozen.every(function (y) { return y.echt.regel !== x.echt.regel; })) gekozen.push(x); });
    var vast = o.focus && gekozen.length && (gekozen[0].echt.regel === o.focus || gekozen[0].echt.soort === o.focus) ? [gekozen.shift()] : [];   // de fout uit het gesprek blijft bovenaan
    gekozen = vast.concat(gekozen.sort(function (a, b) { return (a.echt.graad || 1) - (b.echt.graad || 1); }));
    gekozen.forEach(function (x, i) {
      var e = x.echt, blok''')
# ===== stappen
v("A",'''var nivs = wvNiveaus(sc), nv = nivs.length ? nivs[o.n % nivs.length] : 1, wl =''','''var nv = opdNiv(), wl =''')
v("A","(nog eens = de woorden van het volgende niveau)","op het niveau waarop je bezig bent")
i=T["A"].index("wl.forEach(function (x) { kw.appendChild(wvWoordRij(x, wvVoorbeeld(sc, nv, x))); });"); j=T["A"].index("w.appendChild(opdKeuzeKnoppen());",i)
T["A"]=T["A"][:j]+'''var kr = el("div", "row opd-knoppen"); kr.appendChild(btn(T("Begrepen, verder →"), "primary", opdVerder)); w.appendChild(kr);   // "Nog eens" zou dezelfde woorden geven'''+T["A"][j+len("w.appendChild(opdKeuzeKnoppen());"):]
v("A","var nivs2 = wvNiveaus(sc), nv2 = nivs2.length ? nivs2[o.n % nivs2.length] : 1, items = [];","var nv2 = opdNiv(), items = [];")
v("A","items[(o.o + Math.floor(o.n / Math.max(nivs2.length, 1))) % items.length]","items[(o.o + o.n) % items.length]")
v("A","      // Zo begint het gesprek: de eerste beurten met het goede antwoord (nog eens = het gesprek op niveau 2)\n      var v = 1 + (o.n % Math.min(2, max)), kaart","      // Zo begint het gesprek: de eerste beurten met het goede antwoord (nog eens = hoe het verdergaat)\n      var bl = opdBeurten(sc, opdNiv()), verderop = o.n % 2 === 1 && bl.length > 3, kaart")
v("A",'kaart.appendChild(el("div", "sec-title", T("Zo begint het gesprek")));','kaart.appendChild(el("div", "sec-title", verderop ? L(m("Zo gaat het gesprek verder", "This is how the conversation continues", "So geht das Gespräch weiter", "La conversation continue ainsi")) : T("Zo begint het gesprek")));')
v("A","opdBeurten(sc, v).slice(0, 3).forEach(","(verderop ? bl.slice(-2) : bl.slice(0, 3)).forEach(")
v("A","opdBeurten(sc, 1).filter(function (b) { return OEFEN.vertaling(b.p); })","opdBeurten(sc, opdNiv()).filter(function (b) { return OEFEN.vertaling(b.p); })")
v("A","opdBeurten(x, 1).forEach(","opdBeurten(x, opdNiv()).forEach(")
v("A",'opdAntwoord(sc, 1, "altijd"','opdAntwoord(sc, opdNiv(), "altijd"')
v("A","// Goed, te kort of past niet: één beurt van niveau 2 met","// Goed, te kort of past niet: één beurt met")
v("A","opdKies(opdBeurten(sc, Math.min(2, max)))","opdKies(opdBeurten(sc, opdNiv()))")
v("A",'opdAntwoord(sc, Math.min(2, max), "tik"','opdAntwoord(sc, opdNiv(), "tik"')
v("A",'opdAntwoord(sc, max, "geen"','opdAntwoord(sc, opdNiv(), "geen"')
v("A","soort = OPD_STAPPEN[o.stap], w = el(\"div\"), max = OEFEN.aantal(sc);","soort = OPD_STAPPEN[o.stap], w = el(\"div\"), max = OEFEN.aantal(sc);")
v("A","goede volgorde (van een hoger niveau)","goede volgorde")
v("A","opdKies(opdVolgordeZinnen(sc));","opdKies(opdVolgordeZinnen(sc, opdNiv()));")
v("A","woorden = zin.trim().split(/\\s+/);\n      if (!o.chips) {","woorden = zin.trim().split(/\\s+/), vast = opdVast(woorden), begin = woorden.slice(0, vast);\n      woorden = woorden.slice(vast);\n      if (!o.chips) {")
v("A",'''      var gelegd = el("div", "chips opd-gelegd");''','''      if (vast) doel.appendChild(el("div", "es opd-begin", begin.join(" ") + " …"));
      var gelegd = el("div", "chips opd-gelegd");''')
# ===== opdrachtenscherm
v("A",'if (S.opd && S.opd.scene) {\n      var o = S.opd, sc = OEFEN.scene(o.scene), top','if (S.opd && S.opd.scene) {\n      if (!S.opd.niv) S.opd.niv = lpNiv(S.opd.scene);\n      var o = S.opd, sc = OEFEN.scene(o.scene), top')
v("A",'      w.appendChild(el("div", "oef-kop", L(sc.naam)));\n      if (o.klaar) {','      w.appendChild(el("div", "oef-kop", L(sc.naam)));\n      w.appendChild(el("div", "oef-niv opd-niv", oefNivTekst(o.niv, OEFEN.aantal(sc))));\n      if (o.klaar) {')
v("A","opdStart(sc.id, OPD_STAPPEN.indexOf(d.van)); if (S.opd) S.opd.vanOefen = v;","opdStart(sc.id, OPD_STAPPEN.indexOf(d.van), opdNiv()); if (S.opd) S.opd.vanOefen = v;")
v("A","var opsl = opdStore();\n    OEFEN.SCENES","OEFEN.SCENES")
v("A","var st = opsl[sc.id] || { stap: 0, klaar: false };","var nv = lpNiv(sc.id), st = opdVan(sc.id, nv);")
v("A",'''T("Nieuw"))) + " · " + opdMinTekst(''','''T("Nieuw"))) + " · " + T("Niveau") + " " + nv + " · " + opdMinTekst(''')
v("A","opdStart(S.opd.scene, OPD_STAPPEN.indexOf(naam)); render(); } } };","opdStart(S.opd.scene, OPD_STAPPEN.indexOf(naam), S.opd.niv); render(); } }, start: opdStart, fouten: opdFouten, vast: opdVast };")
# van gesprek naar opdracht en terug: hetzelfde niveau
v("A",'opdStart(id, OPD_STAPPEN.indexOf("fouten"));','opdStart(id, OPD_STAPPEN.indexOf("fouten"), S.oefen && S.oefen.scene === id ? S.oefen.versie : null);')
v("A",'opdStart(id, OPD_STAPPEN.indexOf("uitleg0"));\n    if (S.opd) { var nivs = wvNiveaus(OEFEN.scene(id)), i = nivs.indexOf(niv); S.opd.n = i < 0 ? 0 : i; S.opd.vanOefen','opdStart(id, OPD_STAPPEN.indexOf("uitleg0"), niv);\n    if (S.opd) { S.opd.vanOefen')
v("A","(op je eigen niveau)\n  function naarOefenen(id) {\n    S.gMode = \"oefen\";\n    oefStart(id);","(op het niveau van de opdrachten)\n  function naarOefenen(id) {\n    S.gMode = \"oefen\";\n    oefStart(id, S.opd && S.opd.scene === id ? S.opd.niv : null);")
# ===== hulpteksten
v("A",'''          m("De stap met de gekleurde rand is de volgende. Tik op Start.",''','''          m("Het leerpad gaat in rondes: eerst alle onderwerpen op niveau 1, daarna op niveau 2, 3 en soms 4. Elke stap gebruikt zinnen van dat niveau. Met de knoppen 1, 2, 3 boven de stappen kies je zelf een ander niveau.", "The learning path goes in rounds: first all topics at level 1, then at level 2, 3 and sometimes 4. Each step uses sentences of that level. With the buttons 1, 2, 3 above the steps you can choose another level yourself.", "Der Lernpfad geht in Runden: zuerst alle Themen auf Stufe 1, dann auf Stufe 2, 3 und manchmal 4. Jeder Schritt nutzt Sätze dieser Stufe. Mit den Tasten 1, 2, 3 über den Schritten wählst du selbst eine andere Stufe.", "Le parcours avance par tours : d'abord tous les thèmes au niveau 1, puis au niveau 2, 3 et parfois 4. Chaque étape utilise des phrases de ce niveau. Avec les boutons 1, 2, 3 au-dessus des étapes, tu choisis toi-même un autre niveau."),
          m("De stap met de gekleurde rand is de volgende. Tik op Start.",''')
for a,b in (("een gevorderde begint bij langere gesprekken en verstopte fouten.","halfgevorderd begint met langere gesprekken; gevorderd luistert eerst en ziet de tekst na een tik."),
 ("advanced users start with longer conversations and hidden mistakes.","intermediate users start with longer conversations; advanced users listen first and tap to see the text."),
 ("Fortgeschrittene beginnen mit längeren Gesprächen und versteckten Fehlern.","die Mittelstufe beginnt mit längeren Gesprächen; Fortgeschrittene hören zuerst und sehen den Text nach einem Tippen."),
 ("un utilisateur avancé commence par des conversations plus longues et des erreurs cachées.","un utilisateur intermédiaire commence par des conversations plus longues ; un utilisateur avancé écoute d'abord et touche pour voir le texte."),
 ("Na elke stap kies je zelf: verder, of nog eens met een ander voorbeeld.\"","Na elke stap kies je zelf: verder, of nog eens met een ander voorbeeld. Zijn alle onderwerpen op niveau 1 klaar, dan gaat Ga verder door met niveau 2, en zo omhoog.\""),
 ("After each step you choose: move on, or try again with another example.\"","After each step you choose: move on, or try again with another example. When all topics are done at level 1, Continue moves on to level 2, and so on.\""),
 ("Nach jedem Schritt entscheidest du selbst: weiter oder noch einmal mit einem anderen Beispiel.\"","Nach jedem Schritt entscheidest du selbst: weiter oder noch einmal mit einem anderen Beispiel. Sind alle Themen auf Stufe 1 fertig, geht Weitermachen mit Stufe 2 weiter, und so fort.\""),
 ("Après chaque étape, tu choisis : continuer, ou recommencer avec un autre exemple.\"","Après chaque étape, tu choisis : continuer, ou recommencer avec un autre exemple. Quand tous les thèmes sont finis au niveau 1, Continuer passe au niveau 2, et ainsi de suite.\"")):
    v("I",a,b)
T["C"]+='''
/* Leerlijn op niveau */
.lp-niveaus { margin: 4px 0 6px; align-items: center; }
.lp-niv-kop { font-weight: 700; margin-right: 4px; }
.lp-niveaus .lp-nivk { min-width: 48px; min-height: 44px; }
.oef-luister { opacity: .75; font-style: italic; }
.opd-begin { margin: 8px 0 2px; }
'''
assert "nivStap" not in T["A"]
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-leerlijn: klaar")
