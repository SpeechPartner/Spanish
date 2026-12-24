# wending.txt en lezen.txt -> extra.js (voor alle apps gelijk)
import json,os,re
H=os.path.dirname(os.path.abspath(__file__)); L=["nl","en","de","fr","es"]
IDS="kennismaken station weg taxi cafe restaurant betalen hotel dokter afspraak openingstijden wonen uitnodiging toerist praatjes sollicitatie".split()
def blok(f):
    uit={}; nu=None
    for x in open(os.path.join(H,f),encoding="utf8").read().split("\n"):
        if not x or x[0]=="#": continue
        m=re.match(r"\[(\w+)\](\w*)$",x)
        if m: nu=uit[m[1]]=dict(s=m[2],r=[]); continue
        nu["r"].append(x.split("|"))
    assert list(uit)==IDS,set(IDS)^set(uit); return uit
W={}
for i,b in blok("wending.txt").items():
    assert [r[0] for r in b["r"]]==["p1","g1","a1","b1","p2","g2"] and all(len(r)==6 and all(r) for r in b["r"]),i
    W[i]={r[0]:dict(zip(L,r[1:])) for r in b["r"]}
Z={}
for i,b in blok("lezen.txt").items():
    r=b["r"]; assert [x[0] for x in r]==["t","q","o","q","o"],i
    assert all(len(x)==6 or (x[0]=="o" and len(x)==2) for x in r),(i,[len(x) for x in r])
    sp=lambda x:[y.split("//") for y in x[1:]]
    t=sp(r[0]); assert len({len(y) for y in t})==1,(i,"regels",[len(y) for y in t])
    q=[]
    for a,o in ((r[1],r[2]),(r[3],r[4])):
        op=sp(o); op=op*5 if len(op)==1 else op; assert all(len(y)==3 and len(set(y))==3 for y in op),(i,op)
        q.append(dict(q=dict(zip(L,a[1:])),o=[{l:op[k][n] for k,l in enumerate(L)} for n in range(3)]))
    Z[i]=dict(s=b["s"],t=dict(zip(L,t)),q=q)
open(os.path.join(H,"extra.js"),"w",encoding="utf8").write("// Onverwachte wendingen en echte dingen lezen (gemaakt door werk/ronde3/maak.py; pas de txt-bestanden aan)\nvar EXTRA = "+json.dumps(dict(wending=W,lezen=Z),ensure_ascii=False,separators=(",",":"))+";\n"); print("extra.js",len(W),len(Z))
