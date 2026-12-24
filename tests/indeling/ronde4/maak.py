#!/usr/bin/env python3
# alt/*.txt + jezelf.txt + klank.json -> ronde4-<taal>.js; app-ronde4.bron.js -> app-ronde4.js + es.json
import json,os,re
H=os.path.dirname(os.path.abspath(__file__)); L=["nl","en","de","fr","es"]; lees=lambda f:open(os.path.join(H,f),encoding="utf8").read()
K=json.loads(lees("klank.json")); vraag={}; zin=dict(naam=[],werk=[],reis=[])
for x in lees("jezelf.txt").split("\n"):
    if not x or x[0]=="#": continue
    s,i,w,*t=x.split("|"); assert len(t)==5 and all(t),x
    if s=="v": vraag[i]=dict(zip(L,t))
    else: zin[s].append(dict(id=i,w=w.split(),**dict(zip(L,t))))
for l in L:
    A=[x.split("|") for x in lees("alt/%s.txt"%l).split("\n") if x]
    assert all(len(a)>1 and all(a) and len(set(a))==len(a) for a in A),[a for a in A if len(set(a))!=len(a) or not all(a)]
    assert len({a[0] for a in A})==len(A),l
    open(os.path.join(H,"ronde4-%s.js"%l),"w",encoding="utf8").write("// Andere goede antwoorden, zinnen over jezelf en klanken (gemaakt door werk/ronde4/maak.py)\nvar RONDE4 = "+json.dumps(dict(alt=A,klank=K[l],zin=zin,vraag=vraag),ensure_ascii=False,separators=(",",":"))+";\n")
ES={}; S=r'"((?:[^"\\]|\\.)*)"'
def om(b):
    ES[json.loads('"'+b[1]+'"')]=json.loads('"'+b[5]+'"'); return 'm("%s", "%s", "%s", "%s")'%b.groups()[:4]
t,n=re.subn(r"M5\("+", ".join([S]*5)+r"\)",om,lees("app-ronde4.bron.js")); assert "M5(" not in t
open(os.path.join(H,"app-ronde4.js"),"w",encoding="utf8").write(t); json.dump(ES,open(os.path.join(H,"es.json"),"w",encoding="utf8"),ensure_ascii=False,indent=0); print("ronde4:",n,"teksten")
