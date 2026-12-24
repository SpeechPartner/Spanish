# zinnen/items/punten/letop -> kern.js (voor alle apps gelijk)
import json,os,collections
H=os.path.dirname(os.path.abspath(__file__)); L=["nl","en","de","fr","es"]
rd=lambda f:[x.split("|") for x in open(os.path.join(H,f),encoding="utf8").read().split("\n") if x and not x.startswith("#")]
Z={r[0]:dict(zip(L,r[1:])) for r in rd("zinnen.txt")}; assert all(len(z)==5 for z in Z.values())
P=[]; fout=[]
for r in rd("punten.txt"):
    assert len(r)==12,(r[0],len(r))
    P.append(dict(id=r[0],taal=r[0][:2],regels=r[1].split(","),naam=dict(zip(L,r[2:7])),uitleg=dict(zip(L,r[7:12])),items=[]))
D={p["id"]:p for p in P}
for p,z,g,f in rd("items.txt"):
    s=Z[z][p[:2]]
    if s.count(g)<1: fout.append((p,z,g,s))
    D[p]["items"].append([int(z),g,f])
KEN=dict(ken="kennismaken",sta="station",weg="weg",tax="taxi",caf="cafe",res="restaurant",bet="betalen",hot="hotel",dok="dokter",afs="afspraak",ope="openingstijden",won="wonen",uit="uitnodiging",toe="toerist",pra="praatjes",sol="sollicitatie")
LO=collections.defaultdict(list)
for r in rd("letop.txt"):
    paar,s=r[0],r[1]; ond=[KEN[x] for x in r[-1].split(",")]; assert len(r)==(7 if s=="V" else 6),r
    LO[paar].append([s]+r[2:-1]+[ond])
for paar,l in LO.items():
    m=set(KEN.values())-{x for r in l for x in r[-1]}
    if m: fout.append((paar,"mist",sorted(m)))
assert len(LO)==20
if fout: raise SystemExit("\n".join(map(str,fout)))
open(os.path.join(H,"kern.js"),"w",encoding="utf8").write("// Lastige punten per taal, eigen fouten herhalen en Let op-kaarten (gemaakt door werk/kern/maak.py; pas de txt-bestanden aan)\nvar KERN = "+json.dumps(dict(zin=Z,punten=P,liaison=rd("liaison.txt"),letop=LO),ensure_ascii=False,separators=(",",":"))+";\n")
print({p["id"]:len(p["items"]) for p in P}, len(Z),"zinnen",sum(map(len,LO.values())),"let op")
