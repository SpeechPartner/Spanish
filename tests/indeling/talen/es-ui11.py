#!/usr/bin/env python3
# Spaanse schermteksten voor ronde 9 (26-12-2026). Gebruik: es-ui11.py <map>
import json,sys,os,re
p=sys.argv[1]+"/js/i18n-es.js"; s=open(p,encoding="utf8").read()
if "ES_UI11" in s: sys.exit(0)
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),"..","ronde9"); u=lambda x:json.dumps(x,ensure_ascii=False); E={}
U=open(sys.argv[1]+"/js/i18n.js",encoding="utf8").read(); sleutels=re.findall(r'^  "((?:[^"\\]|\\.)*)": m\(',U,re.M)
for r in open(R+"/teksten.txt",encoding="utf8"):
    if r[0]=="#" or not r.strip(): continue
    oud,n=r.rstrip("\n").split(" => "); d=n.split("|"); E[d[0]]=d[4]
    for k in sleutels:
        if (oud.endswith('"') and k==oud[:-1]) or (not oud.endswith('"') and k.startswith(oud)): E[k]=d[4]
E.update({"Dit kan ik nog niet vertalen.":"Todavía no sé traducir esto.","Lijkt op: ":"Se parece a: ","Let op: dit staat misschien niet in de vertaling: ":"Atención: quizás falta esto en la traducción: ",
"Let op: deze vertaling klopt misschien niet.":"Atención: esta traducción quizás no es correcta.","Vul eerst de open plek (…) in.":"Rellena primero el hueco (…).","Let op: misschien bedoelt de ander jou, en niet hij of zij.":"Atención: quizás la otra persona habla de ti, no de él o ella.",
"Een vertaalmodel op je telefoon kan dit vaak wel. Daarna werkt het ook zonder internet.":"Un modelo de traducción en tu teléfono a menudo sí puede. Después también funciona sin internet."})
open(p,"w",encoding="utf8").write(s.rstrip("\n")+"\n// ES_UI11: ronde 9 (26-12-2026)\n"+"".join("ES_UI[%s] = %s;\n"%(u(k),u(v)) for k,v in E.items())); print("es-ui11:",len(E))
