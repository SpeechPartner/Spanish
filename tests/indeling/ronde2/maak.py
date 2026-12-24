# situaties.txt en doelen.txt -> doelen.js (voor alle apps gelijk)
import json,os,collections
H=os.path.dirname(os.path.abspath(__file__)); L=["nl","en","de","fr","es"]
rd=lambda f:[x.split("|") for x in open(os.path.join(H,f),encoding="utf8").read().split("\n") if x and x[0]!="#"]
S={}; D=collections.OrderedDict()
for r in rd("situaties.txt"): assert len(r)==7,r; S[r[0]]=dict(b=r[1],t=dict(zip(L,r[2:])))
for r in rd("doelen.txt"): assert len(r)==7,r; D.setdefault(r[0],[]).append(dict(b=r[1].split(","),t=dict(zip(L,r[2:]))))
assert len(S)==len(D)==16 and all(len(x)==3 for x in D.values())
open(os.path.join(H,"doelen.js"),"w",encoding="utf8").write("// Situaties vooraf en achteraf, en doelen per onderwerp (gemaakt door werk/ronde2/maak.py; pas de txt-bestanden aan)\nvar DOELEN = "+json.dumps(dict(sit=S,doel=D),ensure_ascii=False,separators=(",",":"))+";\n"); print("doelen.js",len(S),sum(map(len,D.values())))
