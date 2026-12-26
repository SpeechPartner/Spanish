#!/usr/bin/env python3
"""antwoorden.txt + situatienamen.txt -> hulp.js, met controle."""
import re,json,os,subprocess,sys
H=os.path.dirname(os.path.abspath(__file__)); T=["es","nl","en","de","fr"]; D=[]; fout=[]
for n,r in enumerate(open(H+"/antwoorden.txt",encoding="utf8"),1):
    r=r.rstrip("\n")
    if not r or r[0]=="#": continue
    if r[0]=="@": D.append({"id":r[1:],"z":[],"a":[],"r":{}}); continue
    s,x=r.split("|",1)
    if s=="r": D[-1]["_r"]=x; continue
    d=x.split("|")
    if len(d)!=5 or not all(q.strip() for q in d): fout.append((n,"geen vijf talen",r)); continue
    if "?" in d[0] and "¿" not in d[0] or "!" in d[0] and "¡" not in d[0]: fout.append((n,"¿¡",d[0]))
    if re.search(r"\S[?!]",d[4]): fout.append((n,"franse spatie",d[4]))
    if len({("?" in q) for q in d})>1 or len({q.count("…") for q in d})>1: fout.append((n,"vraagteken of open plek ongelijk",r))
    if any(q[-1] not in ".?!…" for q in d): fout.append((n,"einde",r))
    D[-1][s].append(d)
# Eén herkenningsregel per soort, met alle talen achter elkaar: elke variant hoort bij de talen waar hij in voorkomt.
for d in D:
    if not d["a"] or not d["z"]: fout.append((0,"leeg",d["id"]))
    d["r"]=d.pop("_r","")
N={}
for r in open(H+"/situatienamen.txt",encoding="utf8"):
    if r[0]=="#" or not r.strip(): continue
    x=r.rstrip("\n").split("|"); assert len(x)==6,r; N[x[0]]=x[1:]
E=[]
for r in open(H+"/eigen.txt",encoding="utf8"):
    if r[0]=="#" or not r.strip(): continue
    d=r.rstrip("\n").split("|")
    if len(d)!=5 or ("?" in d[0] and "¿" not in d[0]) or re.search(r"\S[?!]",d[4]) or len({("?" in q) for q in d})>1: fout.append((0,"eigen",r))
    E.append(d)
if fout: [print(f) for f in fout]; sys.exit(1)
ids=[d["id"] for d in D]; assert len(ids)==len(set(ids))
s=open(H+"/hulp.bron.js",encoding="utf8").read().replace("/*DATA*/[]",json.dumps(D,ensure_ascii=False,separators=(",",":"))).replace("/*EIGEN*/[]",json.dumps(E,ensure_ascii=False,separators=(",",":"))).replace("/*NAMEN*/{}",json.dumps(N,ensure_ascii=False,separators=(",",":")))
s=s.replace('d.r[l] ? new RegExp(d.r[l])','d.r ? new RegExp(d.r)')
open(H+"/hulp.js","w",encoding="utf8").write(s); subprocess.run(["node","--check",H+"/hulp.js"],check=True)
print(len(D),"soorten,",sum(len(d["z"]) for d in D),"zinnen,",sum(len(d["a"]) for d in D),"antwoorden,",len(N),"namen,",os.path.getsize(H+"/hulp.js")//1024,"kB")
