#!/usr/bin/env python3
# Ronde 2: Wat zou jij zeggen?, Dit kan ik nu, patronen in fouten (24-12-2026)
import sys,os,json,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",C="css/app.css",X="index.html",S="sw.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function doelStand(" in T["A"]: sys.exit("patch-ronde2: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde2: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
shutil.copy(os.path.join(H,"doelen.js"),os.path.join(D,"js","doelen.js"))
v("X",'<script src="js/kern.js"></script>','<script src="js/kern.js"></script>\n<script src="js/doelen.js"></script>')
v("S",'  "./js/kern.js",','  "./js/kern.js",\n  "./js/doelen.js",')
v("A","  function viewLeerpad() {\n",open(os.path.join(H,"app-ronde2.js"),encoding="utf8").read()+"  function viewLeerpad() {\n")
# doelen
v("A","    var lo = letOpKaart(sc.id); if (lo) w.appendChild(lo);\n","    var dk = doelenKaart(sc.id); if (dk) w.appendChild(dk);\n    var pn = LP_STAPPEN.every(function (x) { return x.gesprek || lpStand(sc.id, x, nv).st; }) || (proefVan(sc.id) || {}).b !== undefined ? proefNa(sc) : null; if (pn) w.appendChild(pn);\n    var lo = letOpKaart(sc.id); if (lo) w.appendChild(lo);\n")
v("A",'(n === LP_STAPPEN.length ? " ✓" : "") + " · " + oefNivTekst(nv, OEFEN.aantal(sc.id))));','(n === LP_STAPPEN.length ? " ✓" : "") + " · " + oefNivTekst(nv, OEFEN.aantal(sc.id))));\n      var dg = doelenGelukt(sc.id); if (dg) b.appendChild(el("div", "oef-niv lp-doel", "🌿 " + dg + " " + T("van") + " " + doelenVan(sc.id).length + " " + L(m("doelen gelukt", "goals reached", "Ziele geschafft", "objectifs atteints"))));')
v("A","l = zelfZinnen(sc), z = o.zelf ||","l = zelfRonde(sc), z = o.zelf ||")
v("A","var b = l[(o.o + o.n * ZELF_N + z.nr) % l.length]","var b = l[z.nr % l.length]")
v("A","      zinErbij(g.es, x, g.gl, b.p, ik, res);\n","      zinErbij(g.es, x, g.gl, b.p, ik, res); kanZet(g.es, res, over);\n")
v("A","      zinAntwoord(h.r.id, h.r.box, res); if (!over)","      zinAntwoord(h.r.id, h.r.box, res); kanZet(h.r.id, res, over); if (!over)")
# situatie vooraf en achteraf
v("A",'    S.lMode = "opdrachten"; opdStart(id, OPD_STAPPEN.indexOf(st.van), v); go("leren");\n','    S.lMode = "opdrachten"; var pr = st.id === "woorden" && proefNodig(id); opdStart(id, OPD_STAPPEN.indexOf(st.van), v); S.opd.proef = pr; go("leren");\n')
v("A",'      if (o.klaar) {\n        var k = el("div", "card");\n','      if (o.proef) { w.appendChild(proefVoor(sc)); return w; }\n      if (o.klaar) {\n        var pn = proefNa(sc); if (pn) w.appendChild(pn);\n        var k = el("div", "card");\n')
v("A",'        w.appendChild(k);\n        var r = el("div", "row");\n        r.appendChild(btn(T("Terug naar de lijst"), "", function () { S.opd = null; render(); }));','        w.appendChild(k);\n        var dk = doelenKaart(sc.id); if (dk) w.appendChild(dk);\n        var pk = patroonKaart(); if (pk) w.appendChild(pk);\n        var r = el("div", "row");\n        r.appendChild(btn(T("Terug naar de lijst"), "", function () { S.opd = null; render(); }));')
# patronen
v("A","    var l = fouten().filter(function (x) { return x.r !== e.regel; });\n","    foutErbij(e, gl);\n    var l = fouten().filter(function (x) { return x.r !== e.regel; });\n")
v("A","    var fk = foutenKaart(); if (fk) w.appendChild(fk);\n","    var pk = patroonKaart(); if (pk) w.appendChild(pk);\n    var fk = foutenKaart(); if (fk) w.appendChild(fk);\n")
v("A","  function kpVan(id) {","  function kpVan(id) { if (String(id).indexOf(\"r:\") === 0) return regelPunt(id.slice(2));")
v("A","  function kpZin(it) {","  function kpZin(it) { if (it.goed) return it;")
v("A","  function kpNaar(x) {","  function kpWeg(o) { if (o.terug) { S.kp = null; go(o.terug); window.scrollTo(0, 0); } else kpNaar({ id: null }); }\n  function kpNaar(x) {")
v("A",'btn("← " + kpNaam(), "small terug-kp", function () { kpNaar({ id: null }); })','btn("← " + (o.terug ? T("Terug") : kpNaam()), "small terug-kp", function () { kpWeg(o); })')
v("A",'ok ? "primary kp-verder" : "kp-verder", function () { kpNaar({ id: null }); }','ok ? "primary kp-verder" : "kp-verder", function () { kpWeg(o); }')
i=T["A"].index("  function kpQuiz("); j=T["A"].index("  // Eigen fouten: per taalregel"); x=T["A"][i:j]
x=x.replace("    var q = o.q, w = el(\"div\", \"sb-quiz\"), ok;\n","    var q = o.q, w = el(\"div\", \"sb-quiz\"), ok, N = q.volg.length, G = N === KP_VRAGEN ? KP_GOED : Math.ceil(N * 0.75);\n").replace("KP_VRAGEN + ","N + ").replace("+ KP_VRAGEN)","+ N)").replace("q.nr >= KP_VRAGEN","q.nr >= N").replace("q.goed >= KP_GOED","q.goed >= G").replace("q.nr === KP_VRAGEN","q.nr === N")
a='{ var s = kpStand(); s[p.id] = 1; store.set("lastig", s); }'; assert a in x
x=x.replace(a,'{ if (!p.los) { var s = kpStand(); s[p.id] = 1; store.set("lastig", s); } p.regels.forEach(function (r) { foutTelZet(r, null); }); }')
a='      if (!ok) k.appendChild(el("div", "", L(m("Zes goed'; assert a in x
x=x.replace(a,'      if (!ok && N < KP_VRAGEN) k.appendChild(el("div", "", L(m("Nog niet genoeg goed. Lees de uitleg nog eens of probeer het opnieuw.", "Not enough correct yet. Read the explanation again or retry.", "Noch nicht genug richtig. Lies die Erklärung noch einmal oder versuch es erneut.", "Pas encore assez de bonnes réponses. Relis l\'explication ou réessaie."))));\n      else if (!ok) k.appendChild(el("div", "", L(m("Zes goed')
assert 'soort: "zinsbouw"' in x; x=x.replace('soort: "zinsbouw"','soort: p.soort || "zinsbouw"')
assert "N + " in x and x.count("KP_VRAGEN")==2,x.count("KP_VRAGEN")
T["A"]=T["A"][:i]+x+T["A"][j:]
v("A","  window.OPD_TEST = {","  window.OPD_TEST = { doelStand: doelStand, foutErbij: function (e, gl) { mijnFout(e, gl); }, refVan: refVan, render: function () { render(); }, tab: function () { return S.tab; },")
HULP=[("Wat zou jij zeggen?: voordat je aan een onderwerp begint, probeer je één situatie zelf. Goed of fout maakt niet uit. Na de les doe je dezelfde situatie nog eens en zie je beide antwoorden onder elkaar.",
"What would you say?: before you start a topic, you try one situation yourself. Right or wrong doesn't matter. After the lesson you do the same situation again and see both answers together.",
"Was würdest du sagen?: Bevor du mit einem Thema beginnst, probierst du eine Situation selbst. Richtig oder falsch ist egal. Nach der Lektion machst du die gleiche Situation noch einmal und siehst beide Antworten untereinander.",
"Que dirais-tu ? : avant de commencer un thème, tu essaies une situation toi-même. Juste ou faux, peu importe. Après la leçon, tu refais la même situation et tu vois les deux réponses."),
("Dit kan ik nu: per onderwerp drie doelen. 🌱 is geoefend, 🌿 is zelf gezegd zonder hulp, 🌳 lukte na een week nog steeds. Lukt het later niet meer, dan staat er: tijd om op te frissen.",
"What I can do now: three goals per topic. 🌱 means practised, 🌿 means said without help, 🌳 means it still worked a week later. If it no longer works later, it says: time to refresh.",
"Das kann ich jetzt: drei Ziele pro Thema. 🌱 heißt geübt, 🌿 heißt ohne Hilfe selbst gesagt, 🌳 heißt, es klappt auch nach einer Woche. Klappt es später nicht mehr, steht dort: Zeit zum Auffrischen.",
"Ce que je sais faire : trois objectifs par thème. 🌱 : travaillé, 🌿 : dit sans aide, 🌳 : toujours réussi une semaine après. Si cela ne marche plus ensuite, il est indiqué : à rafraîchir."),
("Dit gaat vaker mis (bij Vandaag): maak je drie keer een fout met dezelfde taalregel, dan stelt de app voor om die regel twee minuten te oefenen. Met Later verdwijnt de kaart tot je de fout weer maakt.",
"This keeps going wrong (in Today): if you make three mistakes with the same language rule, the app suggests practising that rule for two minutes. Later hides the card until you make the mistake again.",
"Das geht öfter schief (bei Heute): Machst du drei Fehler mit derselben Sprachregel, schlägt die App vor, diese Regel zwei Minuten zu üben. Mit Später verschwindet die Karte, bis du den Fehler wieder machst.",
"Cela revient souvent (dans Aujourd'hui) : si tu fais trois erreurs sur la même règle, l'application te propose de la travailler deux minutes. Avec Plus tard, la carte disparaît jusqu'à la prochaine erreur.")]
h=["m("+", ".join(json.dumps(x,ensure_ascii=False) for x in r)+")" for r in HULP]
for k,ins in (("A","          "),("I","    ")): v(k,ins+'m("Lastige punten: per taalregel',"".join(ins+x+",\n" for x in h)+ins+'m("Lastige punten: per taalregel')
T["C"]+='''
/* Ronde 2: doelen, situatie vooraf en achteraf, patronen */
.doel-rij { display: flex; gap: 10px; align-items: flex-start; padding: 6px 0; }
.doel-ic { width: 26px; text-align: center; font-size: 20px; flex: none; }
.doel-t { font-weight: 700; }
.doel-t::first-letter { text-transform: uppercase; }
.doel-s { font-size: 14px; }
.proef-sit { text-align: left; font-size: 19px; }
.proef-rij { border-left: 4px solid var(--line); padding: 4px 0 4px 10px; margin: 8px 0; }
.proef-rij.nu { border-left-color: #1f8f4e; }
.patroon .es { margin-top: 4px; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde2: klaar")
