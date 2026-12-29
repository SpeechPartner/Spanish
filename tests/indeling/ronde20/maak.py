# nieuw.txt -> nieuw.js (voor alle apps gelijk)
import json,os,re
H=os.path.dirname(os.path.abspath(__file__)); L=["nl","en","de","fr","es"]; U={}; ALT={l:[] for l in L}; nu=None
for x in open(H+"/nieuw.txt",encoding="utf8").read().split("\n"):
    if not x or x[0]=="#": continue
    m=re.match(r"\[(\w+)\] ([\d ]+)$",x)
    if m: nu=U[m[1]]=dict(w=[int(y) for y in m[2].split()],b=[]); continue
    k,*r=x.split("|"); assert all(r),x
    if k.startswith("o."):
        d=k[2:]; doel=nu["b"][-1]["z"][d]; assert len(r)==2 and doel not in r,x; ALT[d].append([doel]+r); continue
    assert len(r)==5,x; r=dict(zip(L,r))
    for t in("es",):
        assert r[t].count("?")==r[t].count("¿") and r[t].count("!")==r[t].count("¡"),x
    assert not re.search(r"[^\s ][?!;:]",r["fr"]),x
    if k=="s": nu["s"]=r
    elif k=="p": nu["b"].append(dict(p=r))
    else: assert k in "gabz" and k not in nu["b"][-1]; nu["b"][-1][k]=r
for i,s in U.items():
    assert [sorted(b) for b in s["b"]]==[list("abgp"),["p","z"]]*2,i
assert len(U)==16
assert all(len(a)==32 and len({x[0] for x in a})==32 for a in ALT.values())
open(H+"/nieuw.js","w",encoding="utf8").write("// Nieuwe situatie met dezelfde woorden (gemaakt door werk/ronde20/maak.py; pas nieuw.txt aan)\nvar NIEUW = "+json.dumps(dict(sit=U,alt=ALT),ensure_ascii=False,separators=(",",":"))+";\n")
print("nieuw.js:",len(U),"gesprekken",os.path.getsize(H+"/nieuw.js"),"bytes")
