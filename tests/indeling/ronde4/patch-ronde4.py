#!/usr/bin/env python3
# Ronde 4: over jezelf, meebewegend niveau, meer goede antwoorden, hoor je vooruitgang, uitspraaktip (24-12-2026)
import sys,os,json,shutil,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",C="css/app.css",X="index.html",S="sw.js",P="privacy.html").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function zelfAnders(" in T["A"]: sys.exit("patch-ronde4: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde4: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
naam=os.path.basename(os.path.abspath(D)); taal=next((c for a,c in dict(german="de",french="fr",english="en",dutch="nl").items() if a in naam),"es")
if taal=="es" and os.path.exists(os.path.join(D,"js/uitspraak-doel.js")): sys.exit("patch-ronde4: taal onbekend voor "+naam)
shutil.copy(os.path.join(H,"ronde4-%s.js"%taal),os.path.join(D,"js","ronde4.js"))
v("X",'<script src="js/extra.js"></script>','<script src="js/extra.js"></script>\n<script src="js/ronde4.js"></script>')
v("S",'  "./js/extra.js",','  "./js/extra.js",\n  "./js/ronde4.js",')
pfx=re.search(r'var MYPFX = typeof PFX !== "undefined" \? PFX : "(\w+)"',T["A"])[1]
v("A","  function viewLeerpad() {\n",open(os.path.join(H,"app-ronde4.js"),encoding="utf8").read().replace("@PFX@",pfx)+"  function viewLeerpad() {\n    if (R4 && S.oj) return ojView();\n    if (S.opv) return opnView();\n")
v("A",'S.lpOpen = null; S.ex = null; S.ov = null;','S.lpOpen = null; S.ex = null; S.ov = null; S.oj = null; S.opv = null;')
# invoer: ingesproken of getypt
v("A",'z.hoor = ""; klaar(t); } else render();','z.hoor = ""; z.spraak = true; klaar(t); } else render();')
v("A",'e.preventDefault(); klaar(inp.value); });\n    return [boven, f];','e.preventDefault(); z.spraak = false; klaar(inp.value); });\n    return [boven, f];')
# beoordelen
v("A","        z.goed = z.score.score >= 85 || z.kort; dagPunt();","        z.ander = z.score.score >= 85 || z.kort ? null : zelfAnders(x, t);\n        z.goed = z.score.score >= 85 || z.kort || !!z.ander; misTel(z, x); dagPunt();")
v("A",'btn("💡 " + (tip === 0 ? L(m("Hulp"','btn("💡 " + (tip === 0 && !z.over && meeStand().m > 0 ? L(m("Ik kom er niet uit", "I can\'t figure it out", "Ich komme nicht weiter", "Je n\'y arrive pas")) : tip === 0 ? L(m("Hulp"')
v("A",'z.kort ? L(m("Goed! Kort mag hier."','z.ander ? L(m("Goed! Zo kan het ook.", "Good! That works too.", "Gut! So geht es auch.", "Bien ! Ça marche aussi.")) : z.kort ? L(m("Goed! Kort mag hier."')
v("A",'tx.appendChild(prWoordKleuren(z.score.woorden)); tx.appendChild(el("div", "es zelf-doel", x.doel));','if (!z.ander) tx.appendChild(prWoordKleuren(z.score.woorden)); tx.appendChild(el("div", "es zelf-doel", x.doel));')
i=T["A"].index("  function zelfOefening("); j=T["A"].index("    w.appendChild(c);\n    return w;\n  }\n",i); n=len("    w.appendChild(c);\n")
T["A"]=T["A"][:j]+'''    var ook = altKaart(x, z); if (ook) c.appendChild(ook);
    if (x.ook && x.ook.length && z.ander !== x.ook[0]) c.appendChild(el("div", "nl zelf-eigen", "🙋 " + L(m("Jouw eigen zin past hier ook:", "Your own sentence works here too:", "Dein eigener Satz passt hier auch:", "Ta propre phrase convient aussi ici :")) + " " + x.ook[0]));
    w.appendChild(c);
    [klankTip(z), opnKnop(x)].forEach(function (y) { if (y) w.appendChild(y); });
'''+T["A"][j+n:]
# Zeg het zelf
v("A",'soort: echt ? echt.echt.soort : "" };\n    w.appendChild(el("div", "oef-niv"','soort: echt ? echt.echt.soort : "", id: g.es, gl: {}, ook: [ojVoor(refVan(g.es))].filter(Boolean).map(function (y) { return y.es; }) };\n    Object.keys(g.gl).forEach(function (t) { x.gl[t] = oefNaamIk(ik, g.gl[t]); });\n    w.appendChild(el("div", "oef-niv"')
i=T["A"].index("  function opdZelf(sc)"); j=T["A"].index("  // ---- Zinnen uit Zeg het zelf",i); s=T["A"][i:j]
for a,b in (("w.appendChild(opdPartner(sc, b, true));","w.appendChild(meePartner(sc, b, z));"),("      zinErbij(g.es,","      meeTel(o, totaal, res, over);\n      zinErbij(g.es,"),("    else w.appendChild(opdKeuzeKnoppen());","    else { var mk = meeKaart(); if (mk) w.appendChild(mk); w.appendChild(opdKeuzeKnoppen()); }")):
    assert s.count(a)==1,(a,s.count(a)); s=s.replace(a,b)
T["A"]=T["A"][:i]+s+T["A"][j:]
v("A","n(y) >= 2 && n(y) <= 14; }).pop();","n(y) >= 2 && n(y) <= (meeStand().m < 0 ? 7 : 14); }).pop();")
v("A","    for (var v = nv; v >= 1 && l.length < ZELF_N; v--) l = l.concat(","    if (meeStand().m < 0) {   // rustig: de kortste zinnen tot en met je niveau\n      for (var q = 1; q <= nv; q++) l = l.concat(opdBeurten(sc, q).filter(function (b) { return n(b) >= 2; }));\n      var k7 = l.filter(function (b) { return n(b) <= 7; }); return k7.length >= ZELF_N ? k7 : l.sort(function (a, b) { return n(a) - n(b); }).slice(0, ZELF_N);\n    }\n    for (var v = nv; v >= 1 && l.length < ZELF_N; v--) l = l.concat(")
v("A","{ doel: h.r.es, kort: h.r.k,","{ id: h.r.id, gl: h.r.gl, doel: h.r.es, kort: h.r.k,")
# gesprek: je naam en je eigen zin
v("A",'naam = String((noodG().naam) || "").trim()','ngn = String(noodG().naam || "").trim(), naam = (ojNaam() && ngn.split(" ")[0].toLowerCase() !== ojNaam().toLowerCase() ? ojNaam() : ngn)')
v("A","st.opts = OEFEN.schud(b.opts); render();","st.opts = OEFEN.schud(b.opts).concat(ojOptie(st)); render();")
v("A",'"oef-letter", "ABC".charAt(i))','"oef-letter", opt.eigen ? "🙋" : "ABC".charAt(i))')
# instellingen
v("X",'''        <select id="nivSel"></select>
      </label>
    </div>
''','''        <select id="nivSel"></select>
      </label>
    </div>
    <div class="setrow">
      <label class="grow"><span id="meeLbl">Zinnen bij Zeg het zelf</span>
        <select id="meeSel"></select>
      </label>
    </div>
''')
v("A",'    var s = document.getElementById("nivSel"), l = document.getElementById("nivLbl"); if (!s) return;','    meeInst();\n    var s = document.getElementById("nivSel"), l = document.getElementById("nivLbl"); if (!s) return;')
v("A","      eigenSleutels().forEach(function (k) { localStorage.removeItem(k); });\n      location.reload();","      eigenSleutels().forEach(function (k) { localStorage.removeItem(k); });\n      var her = function () { location.reload(); }; opnWis().then(her, her);")
v("P","<h2>Microfoon en spraakherkenning</h2>\n","<h2>Microfoon en spraakherkenning</h2>\n<p>Hoor je vooruitgang staat uit tot je het zelf aanzet. Daarna bewaart de app alleen de opnames die je met de knop Neem deze zin op maakt: per zin de eerste en de laatste. Ze blijven op je toestel, worden niet verstuurd en zitten niet in de export. Je wist ze op de pagina zelf of met alle gegevens bij Instellingen.</p>\n")
# tegels
v("A",'S.ex = null; S.ov = true; S.ovFout = ""; go("leerpad"); window.scrollTo(0, 0); }]\n','S.ex = null; S.oj = null; S.opv = null; S.ov = true; S.ovFout = ""; go("leerpad"); window.scrollTo(0, 0); }],\n     ["🙋", m("Over jezelf", "About you", "Über dich", "À propos de toi"), function () { S.ex = null; S.ov = null; S.opv = null; S.oj = { z: {} }; go("leerpad"); window.scrollTo(0, 0); }],\n     ["🎧", m("Hoor je vooruitgang", "Hear your progress", "Hör deinen Fortschritt", "Écoute tes progrès"), function () { S.ex = null; S.ov = null; S.oj = null; S.opv = true; S.opl = null; go("leerpad"); window.scrollTo(0, 0); }]\n')
v("A","  window.OPD_TEST = { pdf:","  window.OPD_TEST = { S: function () { return S; }, anders: function (d, t, w) { return zelfAnders({ id: d, doel: d, wie: w || \"\" }, t); }, score: function (d, t, w) { return zelfScore(d, t, w || \"\").score; }, voorbeelden: altVoorbeelden, opnBewaar: opnBewaar, opnAlles: opnAlles, klankPaar: klankPaar, zeg: function (z, x, t) { z.spraak = true; z.score = zelfScore(x.doel, t, \"\"); misTel(z, x); return z.tipw; }, pdf:")
HULP=json.load(open(os.path.join(H,"hulp.json"),encoding="utf8"))
h=["m("+", ".join(json.dumps(x,ensure_ascii=False) for x in r[:4])+")" for r in HULP]
for k,ins in (("A","          "),("I","    ")): v(k,ins+'m("Lastige punten: per taalregel',"".join(ins+x+",\n" for x in h)+ins+'m("Lastige punten: per taalregel')
T["C"]+='''
/* Ronde 4: over jezelf, zo kan het ook, opnames, uitspraaktip */
.zelf-ook { margin-top: 10px; }
.zelf-ook summary { padding: 11px 0; cursor: pointer; font-weight: 700; }
.zelf-eigen { margin-top: 8px; }
.oj-keuzes .btn { white-space: normal; text-align: left; }
.opn { margin: 10px 0; }
.opn-rij .es { font-weight: 700; }
.klank-tip .chips, .mee-kaart .chips { margin-top: 8px; }
'''
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde4: klaar ("+taal+")")
