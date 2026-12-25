#!/usr/bin/env python3
# werkwoorden.txt -> werkwoorden.js, met controle: werkwoord in elke zin en elke taal, 3+3+3, leestekens, lengte, dubbel
import json,os,re,sys
H=os.path.dirname(os.path.abspath(__file__)); T=["nl","en","de","fr","es"]
V=dict(zijn=("ben|bent|is|zijn","'?m|'?s|is|are|be|isn't","bin|bist|ist|sind|seid","suis|es|est|sommes|sont","soy|eres|es|somos|son"),estar=("ben|bent|is|zijn","'?m|'?s|is|are","bin|bist|ist|sind","suis|es|est|sont","estoy|estás|está|estamos|están"),
 hebben=("heb|hebt|heeft|hebben","have|has|'ve","habe|hast|hat|haben|habt","ai|as|a|avez|avons|ont","tengo|tienes|tiene|tenemos|tenéis|tienen"),kunnen=("kan|kun|kunt|kunnen","can|can't","kann|kannst|können|könnt","peux|peut|pouvez","puedo|puedes|puede|podemos"),
 willen=("wil|wilt|willen","want|wants","will|willst|wollen","veux|veut|voulez","quiero|quieres|quiere"),gaan=("ga|gaat|gaan","go|goes|going","gehe|gehst|geht|gehen","vais|vas|va|allez|allons","voy|vas|va|vamos|vais"),moeten=("moet|moeten","have to|has to","muss|musst|müssen","dois|doit|devez","tengo que|tienes que|tiene que"),
 doen=("doe|doet|doen","do|does|doing","mache|machst|macht|machen","fais|fait|faites","hago|haces|hace|hacemos"),komen=("kom|komt|komen","come|comes|coming","komme|kommst|kommt|kommen","viens|vient|viennent|venez","vengo|vienes|viene|vienen"),weten=("weet|weten","know|knows","weiß|weißt|wissen","sais|sait|saurai|savez","sé|sabes|sabe|sabré"),
 nemen=("neem|neemt|nemen","take|takes|taking","nehme|nimmst|nimmt|nimm","prends|prend|prenez","tomo|tomas|toma|tomar"))
fout=[]; W=[]; gezien={}
for x in open(H+"/werkwoorden.txt",encoding="utf8").read().split("\n"):
    if not x or x[0]=="#": continue
    d=x.split("|")
    if x[0]=="@": W.append(dict(id=d[0][1:],inf=dict(zip(T,d[1:6])),**({"voor":d[6]} if len(d)>6 else {}),z=[])); continue
    s,t=d[0],d[1:]; w=W[-1]
    if s not in("ik","a","r") or len(t)!=5 or not all(t): fout.append(("vorm",x)); continue
    for l,z,r in zip(T,t,V[w["id"]]):
        if not re.search(r"(?<![\w])(?:%s)(?!\w)"%r,z.replace("’","'"),re.I): fout.append(("werkwoord mist",w["id"],l,z))
        if len(z.split())>12: fout.append(("te lang",z))
        if not re.search(r"[.?!]$",z): fout.append(("leesteken",z))
        if (l,z) in gezien: fout.append(("dubbel",l,z))
        gezien[(l,z)]=1
        if l=="es" and (z.count("?")!=z.count("¿") or z.count("!")!=z.count("¡")): fout.append(("es leestekens",z))
        if l=="fr" and re.search(r"[^ ][?!:;]",z): fout.append(("fr spatie",z))
        if re.search({"nl":r"\bu\b|\buw\b","de":r"\b(Ihnen|Ihre?)\b","es":r"\busted","en":r"$^","fr":r"$^"}[l],z): fout.append(("u-vorm",z))
    if len({z.count("?")>0 for z in t})>1: fout.append(("vraag niet overal vraag",t))
    # zelfde kolommen als het situatieboek: [wie, de, nl, en, fr, es]
    w["z"].append([s]+[t[T.index(k)] for k in("de","nl","en","fr","es")])
for w in W:
    if [r[0] for r in w["z"]]!=["ik"]*3+["a","r"]*3: fout.append(("volgorde",w["id"]))
if fout: [print("FOUT",f) for f in fout]; sys.exit(1)
open(H+"/werkwoorden.js","w",encoding="utf8").write("// Zinnen per werkwoord, meest gebruikt eerst (gemaakt door werk/ronde7/maak.py). Rij: [wie, de, nl, en, fr, es]; ik = jij, a = de ander, r = jouw reactie op de a erboven.\nvar WERKWOORDEN = "+json.dumps(W,ensure_ascii=False,separators=(",",":"))+";\n")
print("werkwoorden:",len(W),"zinnen",sum(len(w["z"]) for w in W),"grootte",os.path.getsize(H+"/werkwoorden.js"))
