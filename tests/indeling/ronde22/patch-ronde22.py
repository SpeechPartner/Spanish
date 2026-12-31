#!/usr/bin/env python3
# Ronde 22 (30-12-2026): Prestaties met badges; gemiste situaties van het reisplan blijven staan.
import sys,os,json,re,shutil
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import teksten as t
F=dict(A="js/app.js",N="js/content.js",C="css/speels.css",X="index.html",S="sw.js",P="privacy.html",M="js/speels.js",R="js/ara3d.js"); T={k:open(os.path.join(D,p),encoding="utf8").read() for k,p in F.items()}
if "function prView(" in T["A"]: sys.exit("patch-ronde22: al gedaan")
def v(k,a,b,n=1):
    if T[k].count(a)!=n: sys.exit("patch-ronde22: %s: %d keer: %r"%(F[k],T[k].count(a),a[:110]))
    T[k]=T[k].replace(a,b)
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
shutil.copy(H+"/badges.js",D+"/js/badges.js")
v("X",'<script src="js/nieuw.js"></script>','<script src="js/nieuw.js"></script>\n<script src="js/badges.js"></script>'); v("S",'  "./js/nieuw.js",','  "./js/nieuw.js",\n  "./js/badges.js",')
a=open(H+"/app.js",encoding="utf8").read().replace("@DEF@",",\n    ".join('{ id: "%s", n: %s, o: %s, g: %s }'%(i,mm(n),mm(o),g) for i,n,o,g in t.D))
a=re.sub(r"@(\w+)@",lambda q:mm(getattr(t,q[1])),a)
v("A","  // ---- Mijn taaloverzicht: wat aantoonbaar lukte",a+"  // ---- Mijn taaloverzicht: wat aantoonbaar lukte")
v("A","    if (S.ov) return ovView();",'    if (S.ov === "prest") return prView();\n    if (S.ov) return ovView();')
v("A",'     ["📄", m("Mijn taaloverzicht",','     ["🏅", '+mm(t.NAAM)+', function () { prOpen(); }],\n     ["📄", m("Mijn taaloverzicht",')
# tellers
v("A",'s.laatst = vandaagDag();\n      store.set("dag", s);','s.laatst = vandaagDag();\n      store.set("dag", s); prTel("dagen");')
v("A",'  function foutAntwoord(r, goed) {\n','  function foutAntwoord(r, goed) {\n    if (goed) prTel("fouten");\n')
v("A",'  function herhaalAntwoord(x, wist) {\n','  function herhaalAntwoord(x, wist) {\n    if (wist) prTel("herhalen");\n')
# meteen na elke wijziging kijken, ook als de pagina niet opnieuw getekend wordt (een tik op de ster, bijvoorbeeld)
v("A",'JSON.stringify(v)); } catch (e) {} }\n  };','JSON.stringify(v)); } catch (e) {} if (k !== "prestaties" && prAan) prStraks(); }\n  };\n  var prAan = false;   // aan na het eerste beeld')
v("A",'    var mp = meldPagina(); if (mp) view.appendChild(mp);','    prAan = true; prStraks();\n    var mp = meldPagina(); if (mp) view.appendChild(mp);')
v("A","    return c;\n  }\n\n  // ---- Mijn zinnen: zinnen bewaren met een ster","    c.appendChild(prRegel());\n    return c;\n  }\n\n  // ---- Mijn zinnen: zinnen bewaren met een ster")
# reisplan: gemiste situaties inhalen
v("A","    return { dagen: dagen, vandaag: sits.slice(dagNr * per, dagNr * per + per), per: per };","    return { dagen: dagen, vandaag: sits.slice(dagNr * per, dagNr * per + per), eerder: sits.slice(0, dagNr * per), per: per };")
v("A","      if (!plan.vandaag.length) c.appendChild(","      var gemist = (plan.eerder || []).filter(function (i) { return !gedaan[SITUATIES[i].t]; });\n      if (!plan.vandaag.length && !gemist.length) c.appendChild(")
v("A","      plan.vandaag.forEach(function (i) {\n        var s = SITUATIES[i], klaar","      function reisRij(i) {\n        var s = SITUATIES[i], klaar")
v("A","        c.appendChild(rij);\n      });\n    }\n    c.appendChild(btn(L(m(\"Andere datum\"","        c.appendChild(rij);\n      }\n      plan.vandaag.forEach(reisRij);\n      if (gemist.length) { c.appendChild(el(\"div\", \"note reis-gemist\", L("+mm(t.GEMIST)+"))); gemist.forEach(reisRij); }\n    }\n    c.appendChild(btn(L(m(\"Andere datum\"")
# uitleg
for k in "AN":
    q=re.search(r'\n( *)m\("Mijn taaloverzicht \(bij Leren\)',T[k]); v(k,q[0],"\n"+q[1]+mm(t.HULP)+","+q[0])
q=re.search(r'\n( *)m\("Op reis: vul je vertrekdatum in;',T["A"]); v("A",q[0],"\n"+q[1]+mm(t.HULPREIS)+","+q[0])
for a,b in json.load(open(H+"/privacy.json",encoding="utf8")): v("P",a,a+b)
# de ara vangt de badge en brengt hem weg
v("M","for (var i = 0; i < 10; i++) setTimeout(function () { veer(20","UIL.regen = []; for (var i = 0; i < 10; i++) UIL.regen[i] = setTimeout(function () { veer(20")
v("M","  window.SP_MASCOTTE = { antwoord: antwoord };\n",open(H+"/ara-badge.js",encoding="utf8").read())
v("M",'    if (soort === "omhoog") {\n','    if (soort === "badge") {   // met een badge naar rechts, laag genoeg om hem goed te zien; daarna gewoon van links terug\n      var br = vw - r.left + uit, bl = -(r.left + W + uit);\n      return { duur: 3400, p: [[0, 0, 0], [0.12, br * 0.1, 4], [0.32, br * 0.42, 34], [0.56, br, 8, 1], [0.5601, bl, -10], [0.78, bl * 0.42, -14], [0.9, bl * 0.08, -8], [1, 0, 0]] };\n    }\n    if (soort === "omhoog") {\n')
v("R",'var xt=s.schrikT!=null&&','var vg=p("data-vangt");s.vk=vg?Math.min(1,(s.vk||0)+u*7):0;var xt=vg?s.vk:s.schrikT!=null&&')
v("R",'(g?1:w?.75:D?.8:0)-','(g?1:w?.75:D?.8:vg?.5:0)-')
T["C"]=T["C"].rstrip("\n")+"\n"+open(H+"/pr.css",encoding="utf8").read()
for k,p in F.items(): open(os.path.join(D,p),"w",encoding="utf8").write(T[k])
print("patch-ronde22: klaar")
