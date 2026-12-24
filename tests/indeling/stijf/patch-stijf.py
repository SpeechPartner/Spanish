#!/usr/bin/env python3
# Stijve zinnen herschrijven (24-12-2026). Vervangt de zin overal in de app (zin, vertaalsleutel en betekenis).
import sys,os,re,glob,subprocess,json
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); R=[]
for x in open(os.path.join(H,"stijf.txt"),encoding="utf8"):
    x=x.rstrip("\n")
    if x and x[0]!="#": R.append(x.split("|")); assert len(R[-1])==4,x
O=os.path.join(D,"js","oefenen.js"); t=open(O,encoding="utf8").read(); m=re.search(r'var TAAL = "(\w\w)"',t); L=m.group(1) if m else "es"
NAAM=r"(Margaret|Gisela|Simone|Riet|Rosa|Lena|Tobias|Alexander|Tim)"; niet=[]
for taal,apps,a,b in R:
    if apps and L not in apps.split(","): continue
    n=0
    p=re.escape(a).replace("'","(?:'|\\\\')")
    # in de andere apps heet de ander anders: naam los laten
    k=re.search(r", "+NAAM+r"(?=[.,])",a)
    if k and k.group(1) in b:
        p=p.replace(re.escape(k.group(1)),r"(\w+)",1)
        f=lambda q,b=b,k=k: b.replace(k.group(1),q.group(1),1)
    else: f=lambda q,b=b: b
    g=lambda q: f(q).replace("'","\\'") if "\\'" in q.group(0) else f(q)
    t,n=re.subn(p,g,t)
    if not n and taal==L: niet.append(a)
    R[R.index([taal,apps,a,b])].append(n)
if niet: sys.exit("patch-stijf: niet gevonden in de eigen taal: "+json.dumps(niet,ensure_ascii=False))
open(O,"w",encoding="utf8").write(t)
print("patch-stijf: %s, %d van %d zinnen vervangen; alleen elders: %s"%(L,sum(1 for r in R if len(r)>4 and r[4]),len(R),[r[2][:40] for r in R if len(r)>4 and not r[4]]))
