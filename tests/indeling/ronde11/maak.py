#!/usr/bin/env python3
# reacties.txt + reacties.bron.js -> reacties.js, met controle
import json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__)); W=json.loads(re.search(r"var WERKWOORDEN = (\[.*?\]);\n",open(H+"/../ronde7/werkwoorden.js",encoding="utf8").read()).group(1))
A={r[2] for w in W for r in w["z"] if r[0]=="a"}; X={}; fout=[]; nu=None
for x in open(H+"/reacties.txt",encoding="utf8"):
    x=x.rstrip("\n")
    if x[:2]=="# " or not x: continue
    if x[:2]=="= ":
        nu=x[2:]
        if nu not in A or nu in X: fout.append(("zin onbekend of dubbel",nu))
        X[nu]=[]; continue
    d=x.split("|")
    if len(d)!=5: fout.append(("vijf talen",x)); continue
    nl,en,de,fr,es=d
    if len({"…" in q for q in d})>1: fout.append(("open plek",x))
    if any(q.count("…")>1 or not re.search(r"[.?!…]$",q) for q in d): fout.append(("einde",x))
    if len({"?" in q for q in d})>1 or es.count("?")!=es.count("¿") or re.search(r"\S[?!]",fr): fout.append(("leestekens",x))
    X[nu].append(["r",de,nl,en,fr,es])
if any(not v for v in X.values()): fout.append(("leeg",[k for k,v in X.items() if not v]))
if fout: [print("FOUT",f) for f in fout]; sys.exit(1)
open(H+"/reacties.js","w",encoding="utf8").write(open(H+"/reacties.bron.js",encoding="utf8").read().replace("/*EXTRA*/{}",json.dumps(X,ensure_ascii=False,separators=(",",":"))))
print("reacties:",len(X),"vervangen van",len(A),"antwoorden",sum(map(len,X.values())))
