#!/usr/bin/env python3
# Ronde 5: Zeg het zelf nauwkeuriger beoordelen (24-12-2026)
import sys,os,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",I="js/content.js",C="css/app.css").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function zelfOordeel(" in T["A"]: sys.exit("patch-ronde5: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde5: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:110]))
    T[k]=T[k].replace(a,b)
v("A","  // ---- Ronde 4: meer goede",open(H+"/app-ronde5.js",encoding="utf8").read()+"  // ---- Ronde 4: meer goede")
v("A","""        z.t = t; z.score = zelfScore(x.doel, t, x.wie);
        z.kort = !!x.kort && z.score.score < 85 && zelfScore(x.kort, t, x.wie).score >= 85;
        z.ander = z.score.score >= 85 || z.kort ? null : zelfAnders(x, t);
        z.goed = z.score.score >= 85 || z.kort || !!z.ander; misTel(z, x); dagPunt(); mascotte(z.goed);
        if (!z.res) { z.res = !z.goed || tip > 2 ? "fout" : tip ? "hulp" : "goed"; na(z.res); }""","""        z.t = t; zelfOordeel(z, x, t); misTel(z, x); dagPunt(); if (!z.bijna && !z.wacht) mascotte(z.goed);
        if (!z.res && !z.wacht) { z.res = !(z.goed || z.bijna) || tip > 2 ? "fout" : tip || z.bijna ? "hulp" : "goed"; na(z.res); }""")
v("A","""    var c = el("div", "card"), goed = z.goed, rr = el("div", "line-row"), tx = el("div", "txt");
    c.appendChild(el("div", goed || z.zelfGoed ? "ok" : "bad", z.ander""","""    if (z.wacht) { w.appendChild(zelfWacht(z, na)); return w; }
    var c = el("div", "card"), goed = z.goed, rr = el("div", "line-row"), tx = el("div", "txt"), bij = z.bijna && !z.zelfGoed;
    c.appendChild(el("div", goed || z.zelfGoed ? "ok" : bij ? "zelf-bijna" : "bad", bij ? L(m("Bijna goed. Dit is anders dan in het voorbeeld:", "Almost right. This differs from the example:", "Fast richtig. Das ist anders als im Beispiel:", "Presque juste. Ceci diffère de l'exemple :")) : z.fk && !z.zelfGoed ? L(m("Hier gaat het mis:", "Here's the mistake:", "Hier ist der Fehler:", "Voici l'erreur :")) : z.ander""")
v("A","""+ ": " + z.t));
    tx.appendChild(el("div", "nl", L(m("Voorbeeld\"""","""+ ": " + (bij ? "" : z.t)));
    if (bij) { var vs = zsVerschil(z.t, z.lijk); c.lastChild.appendChild(oefZinMet(vs.a, "oef-weg")); c.lastChild.appendChild(document.createElement("br")); c.lastChild.appendChild(oefZinMet(vs.b, "oef-erbij")); }
    if (z.fk && !z.zelfGoed) c.appendChild(zsKaart(z));
    tx.appendChild(el("div", "nl", L(m("Voorbeeld\"""")
v("A","if (!z.ander) tx.appendChild(prWoordKleuren(z.score.woorden));","if (!z.ander && !z.bijna && !z.fk) tx.appendChild(prWoordKleuren(z.score.woorden));")
v("A",'if (z.res === "fout" && tip < 3 && !z.over) k.appendChild(','if (z.bijna) k.appendChild(btn(L(m("Ik zei het goed", "I said it right", "Ich habe es richtig gesagt", "Je l\'ai bien dit")) + " ✓", "small zelf-welgoed", function () { z.zelfGoed = true; render(); }));\n      else if (z.res === "fout" && tip < 3 && !z.over) k.appendChild(')
i=T["A"].index("  function opdZelf(sc)"); j=T["A"].index("    if (z.t === null) return w;",i); T["A"]=T["A"][:j]+"    if (z.t === null || z.wacht) return w;"+T["A"][j+len("    if (z.t === null) return w;"):]
v("A","if (h.z.t !== null) c.appendChild(","if (h.z.t !== null && !h.z.wacht) c.appendChild(")
# het voorstel van een andere formulering mag een bekende fout niet meer verbergen; tests
v("A","  window.OPD_TEST = {","  window.OPD_TEST = { oordeel: function (id, d, t, sp, kort) { var z = { spraak: !!sp, tip: 0 }, x = { id: id, doel: d, kort: kort || \"\", wie: \"Anna Jansen\" }; zelfOordeel(z, x, t); return { goed: z.goed, bijna: z.bijna, fk: !!z.fk, wacht: z.wacht, kort: z.kort, ander: !!z.ander }; }, alt: altDelen, altZin: altZin,")
h=json.load(open(H+"/tekst.json",encoding="utf8"))["hulp"]; h="m("+", ".join(json.dumps(x,ensure_ascii=False) for x in h[:4])+")"
for k,ins in (("A","          "),("I","    ")): v(k,ins+'m("Over jezelf (bij Leren)',ins+h+",\n"+ins+'m("Over jezelf (bij Leren)')
T["C"]+="\n/* Ronde 5: bijna goed */\n.zelf-bijna { font-weight: 700; color: #8a4b00; }\n:root[data-theme=dark] .zelf-bijna, body.dark .zelf-bijna { color: #ffc266; }\n.zelf-wacht .oef-uitleg { margin: 10px 0; }\n.nl mark.oef-weg { background: rgba(192, 57, 43, .16); color: inherit; text-decoration: line-through; border-radius: 4px; padding: 0 2px; }\n.nl mark.oef-erbij { background: rgba(30, 132, 73, .18); color: inherit; font-weight: 700; border-radius: 4px; padding: 0 2px; }\n"
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde5: klaar")
