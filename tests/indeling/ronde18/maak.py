import json,os
H=os.path.dirname(os.path.abspath(__file__)); r=lambda n:[l.strip() for l in open(H+"/"+n,encoding="utf8") if l.strip() and l[0]!="#"]
D=dict(ww=r("werkwoorden.txt"),vast=r("vast.txt")); k=None
for l in r("lijsten.txt"):
    if l[0]=="[": k=l[1:-1].lower().replace("uren","uur"); D[k]=[]
    else: D[k].append(l)
n=dict(nl=5,de=6,en=3,fr=3,es=4)
for l in D["ww"]:
    p=l.split(";"); assert len(p)==7,l
    for t,x in zip(n,p[2:]): assert len(x.split(" "))>=n[t],(p[0],t,x)
for k2,c in (("naamw",(5,6)),("extra",(5,6)),("plek",(5,)),("eten",(6,7)),("bezig",(5,)),("tijd",(6,)),("plaats",(5,)),("waar",(5,)),("uur",(5,)),("vast",(5,))):
    for l in D[k2]: assert len(l.split(";")) in c,l
s=open(H+"/motor.js",encoding="utf8").read().replace("@PLEK@",open(H+"/plek.js",encoding="utf8").read()).replace("@DATA@",json.dumps(D,ensure_ascii=False,separators=(",",":"))); open(H+"/zinbouw.js","w",encoding="utf8").write(s); print(len(s.encode())//1024,"kB",len(D["ww"]),"ww")
