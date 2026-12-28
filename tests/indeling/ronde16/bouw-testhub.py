#!/usr/bin/env python3
# Testhub: zelfde hoofdpagina als hub/, maar opent de vijf testversies. Gebruik: bouw-testhub.py <spanish-map> <nr Spaans> <nr overig>
# Staat in hubtest/ (die map laat de service worker van de live app met rust). Eigen opslag (sphubtest) en eigen cache.
import sys,os,shutil,re,json
W,A,B=sys.argv[1:4]; bron=W+"/hub"; doel=W+"/hubtest"
shutil.rmtree(doel,ignore_errors=True); shutil.copytree(bron,doel)
def f(n,paren):
    s=open(doel+"/"+n,encoding="utf8").read()
    for a,b,k in paren:
        if s.count(a)!=k: sys.exit("testhub: %s %d keer: %r"%(n,s.count(a),a))
        s=s.replace(a,b)
    open(doel+"/"+n,"w",encoding="utf8").write(s)
P=[('"/%s/"'%u,'"/%s/testindeling/"'%u,1) for u in ("Spanish","German","French","English","Dutch")]+[('"%s_"'%x,'"%s_"'%y,1) for x,y in (("gg","ti"),("spde","tispde"),("spfr","tispfr"),("spen","tispen"),("spnl","tispnl"))]
f("hub.js",P+[('"sphub"','"sphubtest"',2),('    if (H.doel) schrijf(a.pfx + "doel", H.doel);\n','    if (H.doel) schrijf(a.pfx + "doel", H.doel);\n    if (lees(a.pfx + "toegevoegd", null) === null) schrijf(a.pfx + "toegevoegd", "7.2");   // via de hub hoeft de app zelf niet op het beginscherm\n',1)]); s=open(doel+"/hub.js",encoding="utf8").read()
s=re.sub(r'var HUB_VERSIE = "[^"]*"','var HUB_VERSIE = "test %s/%s"'%(A,B),s); open(doel+"/hub.js","w",encoding="utf8").write(s)
s=open(doel+"/sw.js",encoding="utf8").read(); s=re.sub(r'var CACHE = "[^"]*"','var CACHE = "sp-hubtest-v%s-%s"'%(A,B),s).replace('indexOf("sp-hub-v")','indexOf("sp-hubtest-v")'); assert "sp-hub-v" not in s; open(doel+"/sw.js","w",encoding="utf8").write(s)
f("manifest.webmanifest",[('"name": "SpeechPartner"','"name": "SpeechPartner Test"',2-1),('"short_name": "SpeechPartner"','"short_name": "SP Test"',1)])
f("index.html",[("<title>SpeechPartner™</title>",'<title>SpeechPartner™ Test</title>\n<meta name="robots" content="noindex">',1),('content="SpeechPartner">','content="SP Test">',1),("    <span></span>\n",'    <span class="hub-test">TEST %s · %s</span>\n'%(A,B),1)])
open(doel+"/hub.css","a",encoding="utf8").write("\n.hub-test { background: #ffd23f; color: #161616; border: 2px solid #161616; border-radius: 999px; padding: 4px 12px; font-weight: 800; font-size: 13px; letter-spacing: .04em; }\n")
print("testhub: klaar")
