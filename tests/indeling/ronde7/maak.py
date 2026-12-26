#!/usr/bin/env python3
# werkwoorden.txt -> werkwoorden.js, met controle: werkwoord in elke zin en elke taal, 3+3+3, leestekens, lengte, dubbel
import json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__)); T=["nl","en","de","fr","es"]
N=lambda x:" "+re.sub(r"[^\w]+"," ",x.lower().replace("’","'").replace("_"," "))+" "
V={}; VO=[]
for x in open(H+"/../ronde10/vormen.txt",encoding="utf8"):
    if x[0]!="#" and x.strip(): d=x.strip().split("|"); assert len(d)==6,x; VO.append(d[0]); V[d[0]]=[y.split() for y in d[1:]]
def heeft(z,vs):
    z=N(z); return any(all(q in z for q in [N(p) for p in v.split("…")]) for v in vs)
fout=[]; W=[]; gezien={}
for x in open(H+"/werkwoorden.txt",encoding="utf8").read().split("\n"):
    if not x or x[0]=="#": continue
    d=x.split("|")
    if x[0]=="@": W.append(dict(id=d[0][1:],inf=dict(zip(T,d[1:6])),**({"voor":d[6]} if len(d)>6 else {}),z=[])); continue
    s,t=d[0],d[1:]; w=W[-1]
    if s not in("ik","a","r") or len(t)!=5 or not all(t): fout.append(("vorm",x)); continue
    for l,z,r in zip(T,t,V[w["id"]]):
        if not heeft(z,r): fout.append(("werkwoord mist",w["id"],l,z))
        if len(z.split())>12: fout.append(("te lang",z))
        if not re.search(r"[.?!]$",z): fout.append(("leesteken",z))
        if (l,z) in gezien: fout.append(("dubbel",l,z))
        gezien[(l,z)]=1
        if l=="es" and (z.count("?")!=z.count("¿") or z.count("!")!=z.count("¡")): fout.append(("es leestekens",z))
        if l=="fr" and re.search(r"[^ ][?!:;]",z): fout.append(("fr spatie",z))
        if re.search({"nl":r"\bu\b|\buw\b","de":r"(?<!^)\b(Ihnen|Ihre?)\b","es":r"\busted","en":r"$^","fr":r"$^"}[l],z): fout.append(("u-vorm",z))
    if len({z.count("?")>0 for z in t})>1: fout.append(("vraag niet overal vraag",t))
    # zelfde kolommen als het situatieboek: [wie, de, nl, en, fr, es]
    w["z"].append([s]+[t[T.index(k)] for k in("de","nl","en","fr","es")])
for w in W:
    if [r[0] for r in w["z"]]!=["ik"]*3+["a","r"]*3: fout.append(("volgorde",w["id"]))
if {w['id'] for w in W}!=set(VO): fout.append(('vormen',set(VO)^{w['id'] for w in W}))
if fout: [print("FOUT",f) for f in fout]; sys.exit(1)
open(H+"/werkwoorden.js","w",encoding="utf8").write("// Zinnen per werkwoord, meest gebruikt eerst (gemaakt door werk/ronde7/maak.py). Rij: [wie, de, nl, en, fr, es]; ik = jij, a = de ander, r = jouw reactie op de a erboven.\nvar WERKWOORDEN = "+json.dumps(W,ensure_ascii=False,separators=(",",":"))+";\n// Vormen om te tellen welke werkwoorden je zelf gebruikt: [id, nl, en, de, fr, es]\nvar WERKVORMEN = "+json.dumps([[i]+[" ".join(y) for y in V[i]] for i in VO],ensure_ascii=False,separators=(",",":"))+";\n")
print("werkwoorden:",len(W),"zinnen",sum(len(w["z"]) for w in W),"grootte",os.path.getsize(H+"/werkwoorden.js"))
