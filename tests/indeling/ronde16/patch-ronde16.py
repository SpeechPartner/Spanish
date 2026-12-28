#!/usr/bin/env python3
# Ronde 16 (28-12-2026): Fouten als lopende zin, Herhalen uit eigen voortgang en niveau, testhub als hoofdpagina van de testapps.
import sys,os,json,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import teksten as t
F=dict(A="js/app.js",N="js/content.js",C="css/app.css"); T={k:open(os.path.join(D,p),encoding="utf8").read() for k,p in F.items()}
if "function hhNagekeken(" in T["A"]: sys.exit("patch-ronde16: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde16: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:120]))
    T[k]=T[k].replace(a,b)
def blok(k,van,tot,nieuw):
    i=T[k].find(van); j=T[k].find(tot,i+1)
    if i<0 or j<0 or T[k].count(van)!=1: sys.exit("patch-ronde16: blok niet gevonden: "+van[:80])
    T[k]=T[k][:i]+nieuw+T[k][j:]
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
STR=r'"(?:[^"\\]|\\.)*"'
def zin(k,begin,nieuw,n=1):
    rx=re.compile(r'm\("'+re.escape(begin)+r'(?:[^"\\]|\\.)*"(?:,\s*'+STR+r'){3}\)'); r=rx.findall(T[k])
    if len(r)!=n: sys.exit("patch-ronde16: tekst %d keer (verwacht %d): %s"%(len(r),n,begin))
    T[k]=rx.sub(lambda q:mm(nieuw),T[k])
# --- Herhalen
h=open(H+"/herhaal.js",encoding="utf8").read(); h=re.sub(r"@(\w+)@",lambda q:mm(getattr(t,q[1])),h)
blok("A","  // ---- Herhalen op het juiste moment (Leitner)","  // ---- Reisplan:",h)
v("A","filter(function (y) { return y.due <= v && !isBewaard(y.es); })","filter(function (y) { return y.due <= v; })")
v("A","  function sterKnop(es, eigen) {","  function sterKnop(es, eigen, bron) {")
v("A",'else { l.push({ es: es, eigen: eigen || "", d: vandaagDag(), box: 0, due: vandaagDag() }); mascotte(true); }','else { var nz = { es: es, eigen: eigen || "", d: vandaagDag(), box: 0, due: vandaagDag() }; if (bron) nz.bron = bron; l.push(nz); mascotte(true); }')
rx=re.compile(r'sterKnop\((es|tg), nlParts\.replace\(/ · /g, " "\)\)'); assert len(rx.findall(T["A"]))==1; T["A"]=rx.sub(lambda q:'sterKnop(%s, nlParts.replace(/ · /g, " "), "bouw")'%q[1],T["A"])
v("A","sterKnop(z.es, z.eigen)","sterKnop(z.es, z.eigen, z.bron)")
# Mijn woorden en zinnen: geen knop meer naar Herhalen, wel uitleg waarom een zin niet terugkomt
i=T["A"].find("    var n = herhaalTeDoen().length;\n    var kop = el("); assert i>0
v("A","    var n = herhaalTeDoen().length;\n    var kop = el(","    var kop = el(")
rx=re.compile(r'    if \(n\) kop\.appendChild\(btn\(L\(m\("Herhaal nu \(\{n\}\)".*\n'); assert len(rx.findall(T["A"]))==1
T["A"]=rx.sub(lambda q:'    if (l.some(function (z) { return !hhGoedgekeurd(z); })) kop.appendChild(el("div", "nl mz-noot", L('+mm(t.NOOT)+')));\n',T["A"])
for k,(b,x) in t.V.items():
    waar={"OND":"AN","BIJ":"N","ZEG":"N"}.get(k,"A")
    for w in waar: zin(w,b,x)
# --- Fouten: lopende zin in je eigen tekstballon
blok("A",'    var kaart = el("div", "card big opd-zin");\n    kaart.appendChild(el("div", "nl", T("Betekenis:") + " " + opdNaamL(x.goed.gl)));\n    var chips = el("div", "chips opd-verbeter");',"    w.appendChild(kaart);\n",'''    var kaart = el("div", "chat-b me opd-lees");
    kaart.appendChild(el("div", "opd-wie", L('''+mm(t.JIJ)+''')));
    var regel = el("div", "chat-es opd-verbeter");
    woorden.forEach(function (wd, i) {
      var fout = i >= plek[0] && i <= plek[1];
      var b = el("button", "opd-w" + (o.keuze === null ? "" : (fout ? " opd-woord-fout" : (i === o.keuze ? " opd-woord-mis" : ""))), wd);
      b.type = "button";
      b.onclick = function () {
        if (o.keuze !== null) return; o.keuze = i; mascotte(fout); opdUitslag(fout); render();
      };
      b.disabled = o.keuze !== null;
      if (i) regel.appendChild(document.createTextNode(" "));
      regel.appendChild(b);
    });
    kaart.appendChild(regel);
    kaart.appendChild(el("div", "chat-tr opd-bedoelt", L('''+mm(t.BEDOELT)+''') + " " + opdNaamL(x.goed.gl)));
''')
rx=re.compile(r'(?m)^\.opd-verbeter .*\n'); assert len(rx.findall(T["C"]))==4; T["C"]=rx.sub("",T["C"])
T["C"]=T["C"].rstrip("\n")+'''

/* Ronde 16: Fouten zoeken in een gewone, lopende zin */
.opd .chat-b.me.opd-lees { width: fit-content; max-width: 94%; }
.opd-lees .opd-verbeter { line-height: 1.2; }
body .opd-lees button.opd-w, body .opd-lees button.opd-w:disabled { display: inline-block; min-width: 0; min-height: 44px; margin: 0; padding: 9px 1px 7px; border: 0; border-radius: 6px; background: none; box-shadow: none; color: inherit; font: inherit; font-weight: 800; text-transform: none; letter-spacing: normal; text-decoration: underline dotted 2px; text-decoration-color: currentColor; text-underline-offset: 6px; opacity: 1; transform: none; cursor: pointer; }
body .opd-lees button.opd-w:disabled { text-decoration: none; cursor: default; }
body .opd-lees button.opd-w.opd-woord-fout:disabled { background: #fff; color: #a51d12; padding-left: 6px; padding-right: 6px; text-decoration: line-through 2px; }
body .opd-lees button.opd-w.opd-woord-mis:disabled { outline: 2px dashed currentColor; outline-offset: -4px; padding-left: 6px; padding-right: 6px; }
.opd-lees .opd-bedoelt { margin-top: 8px; padding-top: 8px; border-top: 1px solid rgba(255, 255, 255, .45); }
.hh-uit { margin-bottom: 4px; }
.hh-vraag { margin: 6px 0 2px; font-weight: 600; opacity: .85; }
.mz-noot { margin-top: 6px; }
'''
# --- testhub is de hoofdpagina van de testapps
v("A",'var HUB_URL = "/Spanish/hub/";','var HUB_URL = "/Spanish/hubtest/";')
for k,p in F.items(): open(os.path.join(D,p),"w",encoding="utf8").write(T[k])
print("patch-ronde16: klaar")
