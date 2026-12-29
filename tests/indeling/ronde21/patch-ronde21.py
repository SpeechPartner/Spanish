#!/usr/bin/env python3
# Ronde 21 (29-12-2026): tekstballonnen in elk gesprek; microfoonmelding die ook klopt als je zelf praat.
import sys,os,json,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); import teksten as t
F=dict(A="js/app.js",I="js/i18n.js",C="css/speels.css",N="js/content.js"); T={k:open(os.path.join(D,p),encoding="utf8").read() for k,p in F.items()}
if "Ronde 21" in T["C"]: sys.exit("patch-ronde21: al gedaan")
u=lambda x:json.dumps(x,ensure_ascii=False); mm=lambda x:"m("+", ".join(u(y) for y in x[:4])+")"
T["C"]=T["C"].rstrip("\n")+"\n"+open(H+"/ballon.css",encoding="utf8").read()
STR=r'"(?:[^"\\]|\\.)*"'
for k,x in t.MIC.items():
    T["I"],n=re.subn(r"^  "+re.escape(u(k))+r": m\(%s(?:, %s){3}\),?$"%(STR,STR),lambda q:"  "+u(k)+": "+mm(x)+",",T["I"],flags=re.M)
    if n!=1: sys.exit("patch-ronde21: i18n %d keer: %s"%(n,k))
a='      S.note = T("Microfoon is niet toegestaan op deze pagina. Typ hieronder wat je gesprekspartner zei.");\n      naarMic();'
if T["A"].count(a)!=1: sys.exit("patch-ronde21: microfoon")
# geen toestemming is iets anders dan een microfoon die niet start (bezet, onderbroken)
T["A"]=T["A"].replace(a,'      S.note = e && e.name && !/NotAllowed|Security|Permission/.test(e.name) ? L('+mm(t.START)+') : errorText("not-allowed");\n      naarMic();')
T["N"],n=re.subn(r'm\('+re.escape(u(t.VLAG_OUD))+r'(?:, '+STR+r'){3}\)',lambda q:mm(t.VLAG),T["N"])
if n!=1: sys.exit("patch-ronde21: uitleg vlaggetje %d keer"%n)
for k,p in F.items(): open(os.path.join(D,p),"w",encoding="utf8").write(T[k])
print("patch-ronde21: klaar")
