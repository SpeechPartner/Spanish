#!/usr/bin/env python3
# Ronde 23 (31-12-2026): startknop bovenaan een onderwerp, Mijn voortgang bij Leren, effen onderbalk.
import sys,os,json,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import teksten as t
F=dict(A="js/app.js",N="js/content.js",C="css/speels.css"); T={k:open(os.path.join(D,p),encoding="utf8").read() for k,p in F.items()}
if "function vhView(" in T["A"]: sys.exit("patch-ronde23: al gedaan")
def v(k,a,b,n=1):
    if T[k].count(a)!=n: sys.exit("patch-ronde23: %s: %d keer: %r"%(F[k],T[k].count(a),a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
a=re.sub(r"@(\w+)@",lambda q:mm(getattr(t,q[1])),open(H+"/app.js",encoding="utf8").read())
v("A","  // ---- Mijn taaloverzicht: wat aantoonbaar lukte",a+"  // ---- Mijn taaloverzicht: wat aantoonbaar lukte")
v("A",'    if (S.ov === "prest") return prView();\n','    if (S.ov === "voort") return vhView();\n    if (S.ov === "prest") return prView();\n')
# tegels: vier keer oefenen, Over jezelf en Mijn voortgang
r=re.search(r'     \["📈", m\("Voortgang".*?\n     \["🏅".*?\n     \["📄".*?\n(     \["🙋".*?\}\]),\n     \["🎧".*?\n',T["A"])
if not r: sys.exit("patch-ronde23: tegels niet gevonden")
v("A",r[0],r[1]+",\n     [\"📈\", "+mm(t.NAAM)+", vhOpen]\n")
# terug naar Mijn voortgang
L_='btn("← " + L(m("Leren", "Learn", "Lernen", "Apprendre")), '
v("A",L_+'"small terug-ov", function () { S.ov = null; S.prId = null; render(); window.scrollTo(0, 0); })','vhTerug("terug-ov")')
i=T["A"].index("  function ovView() {"); x=L_+'"small terug-ov", function () { S.ov = null; render(); window.scrollTo(0, 0); })'; j=T["A"].index(x,i); T["A"]=T["A"][:j]+'vhTerug("terug-ov")'+T["A"][j+len(x):]
i=T["A"].index("  function opnView() {"); x="appendChild(ojTerug())"; j=T["A"].index(x,i); assert j-i<400; T["A"]=T["A"][:j]+'appendChild(vhTerug("terug-oj"))'+T["A"][j+len(x):]
v("A",'      var terug = btn("← " + (lpSc ? L(lpSc.naam) : L(d.naam)), "small terug-hub", function () {\n','      var vgp = S.tab === "leren" && S.lMode === "voortgang";\n      var terug = btn("← " + (vgp ? L('+mm(t.NAAM)+') : lpSc ? L(lpSc.naam) : L(d.naam)), "small terug-hub", function () {\n        if (vgp) { vhOpen(); return; }\n')
v("A",'S.lMode === "opdrachten" ? [] : (["grammatica"','S.lMode === "opdrachten" || S.lMode === "voortgang" ? [] : (["grammatica"')
v("A",'["quiz", "Quiz"], ["voortgang", "Voortgang"]]);','["quiz", "Quiz"]]);')
# onderwerp
KP_="    w.appendChild(el(\"div\", \"oef-niv\", oefNivTekst(nv, max)));\n"
v("A",KP_+"    var dk = doelenKaart(sc.id); if (dk) w.appendChild(dk);\n",KP_+"    var nu = lpNu(sc, nv); if (nu) w.appendChild(nu);\n")
v("A","    var lo = letOpKaart(sc.id); if (lo) w.appendChild(lo);\n","""    var dk = lpVouw("doelen", doelenKaart(sc.id), doelenGelukt(sc.id) + " / " + doelenVan(sc.id).length); if (dk) w.appendChild(dk);
    var lo = letOpKaart(sc.id); lo = lpVouw("letop", lo, lo ? lo.querySelectorAll(".line-row").length : 0); if (lo) w.appendChild(lo);
""")
# teksten die naar de oude plek verwezen
v("A",'T("Je voortgang per gesprek zie je bij Vandaag > Voortgang.")',"L("+mm(t.VANG)+")")
W=[("(bij Leren)","(bij Leren > Mijn voortgang)"),("(in Learn)","(in Learn > My progress)"),("(unter Lernen)","(unter Lernen > Mein Fortschritt)"),("(bei Lernen)","(bei Lernen > Mein Fortschritt)"),("(dans Apprendre)","(dans Apprendre > Mes progrès)")]
O=[("Voortgang (bij","Oefengesprekken (bij"),("Progress (in","Practice conversations (in"),("Fortschritt (unter","Übungsgespräche (unter"),("Progression (dans","Conversations d'entraînement (dans")]
P=[("Leren > Voortgang","Leren > Mijn voortgang"),("Learn > Progress","Learn > My progress"),("Lernen > Fortschritt","Lernen > Mein Fortschritt"),("Apprendre > Progression","Apprendre > Mes progrès")]
Q=r'"(?:[^"\\]|\\.)*"'; n=0
for k in "AN":
    def om(q):
        global n; s=q[0]; n+=1
        if s.startswith('m("Voortgang'):
            for a,b in O: assert s.count(a)==1,(a,s[:80]); s=s.replace(a,b)
        voor=s
        for a,b in W: s=s.replace(a,b)
        assert s.count("> Mijn voortgang)")==1 and s.count("> My progress)")==1 and s.count("> Mein Fortschritt)")==1 and s.count("> Mes progrès)")==1,s[:300]
        return s
    T[k]=re.sub(r'm\("(?:Voortgang|Prestaties|Mijn taaloverzicht|Hoor je vooruitgang) \(bij Leren\)(?:[^"\\]|\\.)*", '+", ".join([Q]*3)+r'\)',om,T[k])
    for a,b in P: T[k]=T[k].replace(a,b)
assert n in (7,8),n   # in de vier andere apps staat Voortgang alleen in content.js
for k in "AN":
    q=re.search(r'\n( *)m\("Dit kan ik nu: per onderwerp',T[k]); v(k,q[0],"\n"+q[1]+mm(t.HULP)+","+q[0])
v("A","    prAan = true; prStraks();\n","    prAan = true; prStraks();\n    if (/[?&]rustig=1/.test(location.search)) document.body.classList.add(\"rustig\");   // voorbeeld van een rustiger ontwerp\n")
v("A","  // ---- Ronde 23: Mijn voortgang","""  // Naast of onder een knop van de onderbalk tikken telt ook: de dichtstbijzijnde knop
  document.addEventListener("click", function (e) {
    if (!e.target || e.target.id !== "nav") return;
    var best = null, af = 1e9; [].forEach.call(e.target.querySelectorAll(".deel-btn"), function (b) { var r = b.getBoundingClientRect(), d = Math.abs((r.left + r.right) / 2 - e.clientX); if (d < af) { af = d; best = b; } });
    if (best) best.click();
  });
  // ---- Ronde 23: Mijn voortgang""")
T["C"]=T["C"].rstrip("\n")+"\n"+open(H+"/r.css",encoding="utf8").read()
for k,p in F.items(): open(os.path.join(D,p),"w",encoding="utf8").write(T[k])
print("patch-ronde23: klaar")
