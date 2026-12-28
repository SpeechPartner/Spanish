#!/usr/bin/env python3
# Ronde 15: één gespreksscherm (28-12-2026). Vertaal en antwoord en Tolkmodus zijn samengevoegd; elke zin is te verbeteren,
# opnieuw in te spreken of te verwijderen. Spraakherkenning en vertaler zijn niet veranderd.
import sys,os,json,re
D=sys.argv[1]; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from teksten import *
F={k:os.path.join(D,v) for k,v in dict(A="js/app.js",N="js/content.js",C="css/app.css",X="index.html",P="privacy.html",S="css/speels.css",V="js/piper-tts.js").items()}
T={k:open(p,encoding="utf8").read() for k,p in F.items()}
if "function gActies(" in T["A"]: sys.exit("patch-ronde15: al gedaan")
def v(k,a,b,n=1):
    c=T[k].count(a)
    if c!=n: sys.exit("patch-ronde15: %s: %d keer (verwacht %s): %r"%(F[k],c,n,a[:120]))
    T[k]=T[k].replace(a,b)
def blok(k,van,tot,nieuw):
    i=T[k].find(van); j=T[k].find(tot,i+1)
    if i<0 or j<0 or T[k].count(van)!=1: sys.exit("patch-ronde15: blok niet gevonden: "+van[:80])
    T[k]=T[k][:i]+nieuw+T[k][j:]
mm=lambda x:"m("+", ".join(json.dumps(y,ensure_ascii=False) for y in x[:4])+")"
STR=r'"(?:[^"\\]|\\.)*"'
def zin(k,begin,nieuw,komma=False):
    """vervang (of verwijder) een hele m("nl", "en", "de", "fr") die met deze Nederlandse tekst begint"""
    rx=re.compile(r'm\("'+re.escape(begin)+r'(?:[^"\\]|\\.)*"(?:,\s*'+STR+r'){3}\)'+(r',?\s*' if nieuw is None else ""))
    r=rx.findall(T[k])
    if len(r)!=1: sys.exit("patch-ronde15: tekst %d keer: %s"%(len(r),begin))
    T[k]=rx.sub(lambda q:"" if nieuw is None else ", ".join(mm(x) for x in nieuw),T[k])
# --- scherm
blok("A","  function viewChat() {\n","  // Paneel met alles over één bericht",open(H+"/view.js",encoding="utf8").read())
blok("A","  // ---------- Tolkmodus ----------\n","  // Aanleren: eerst uitleg","")
v("A",'function gMode() { return S.gMode === "tolk" ? "tolk" : (S.gMode === "oefen" ? "oefen" : "chat"); }','function gMode() { return S.gMode === "oefen" ? "oefen" : "chat"; }')
v("A",'  function gWho() { return S.gWho === "ik" ? "ik" : "partner"; }\n',"")
v("A","  // ---------- Gesprek: chat (links je gesprekspartner, rechts jij) en tolkmodus ----------\n  // De tolkmodus is alleen bereikbaar via het tabblad Gesprek (knop bovenaan deze pagina).\n","  // ---------- Gesprek: links de ander, rechts jij ----------\n")
blok("A","    // Keuze tussen chat en tolkmodus: alleen hier","    return out;\n  }\n\n  // ---------- Oefenen: chatgesprekken",'''    // De volledige uitleg staat achter het ?-knopje; hier één regel, alleen zolang het gesprek nog leeg is
    if (gMode() === "oefen") out.appendChild(el("div", "gsp-uitleg", T("Oefenen: je kiest een gesprek en reageert zoals je dat in het echt zou doen. Kies de reactie die het gesprek vooruit helpt.")));
    else if (!S.convo.length) out.appendChild(el("div", "gsp-uitleg", L('''+mm(KORT)+''')));
    out.appendChild(gMode() === "oefen" ? viewOefen() : viewChat());
''')
v("A","    sh.appendChild(line);\n    sh.appendChild(el(\"div\", \"nl\", T(\"Vertaling\")));\n    var trr = t.me","    sh.appendChild(line);\n    gActies(sh, t, ti);\n    sh.appendChild(el(\"div\", \"nl\", T(\"Vertaling\")));\n    var trr = t.me")
# --- resten van de tolkmodus
rx=re.compile(r'    if \(gMode\(\) === "tolk"\) \(S\.tolk \|\| \[\]\)\.forEach\(function \(e\) \{.*?\n    \}\);\n    else S\.convo',re.S); assert len(rx.findall(T["A"]))==1; T["A"]=rx.sub("    S.convo",T["A"])
v("A","  // Alle zinnen van het gesprek (chat of tolkmodus): ","  // Alle zinnen van het gesprek: ")
v("A",'return gMode() === "tolk" ? (S.tolk || []).length : S.convo.length;',"return S.convo.length;")
v("A",'return gMode() === "tolk" ? (S.tolk || []).filter(function (e) { return e.who === "partner"; }).map(function (e) { return e.src; }) : S.convo',"return S.convo")
blok("A",'    if (gMode() === "tolk") {\n      S.tolk = S.tolk || [];',"  function gondStrook()","    gZeg(null, o); S.gOndOpen = false; render();\n  }\n")
rx=re.compile(r'    else if \(gMode\(\) === "tolk"\) \{\n      var log = S\.tolk.*?\n    \}\n(?=    if \(!opts)',re.S); assert len(rx.findall(T["A"]))==1; T["A"]=rx.sub("",T["A"])
rx=re.compile(r'  function gondNaBeurtTolk\(text\).*?\n  // Antwoorden uit het situatieboek op wat de ander zei \(tolkmodus\).*?\n  \}\n',re.S); assert len(rx.findall(T["A"]))==1; T["A"]=rx.sub("",T["A"])
rx=re.compile(r"    // blijft in beeld tussen de kop bovenaan en het invoervak onderaan\n    try \{.*?\} catch \(e\) \{\}\n",re.S); assert len(rx.findall(T["A"]))==1; T["A"]=rx.sub("",T["A"])
v("A","  // ---- Gespreksonderwerpen (chat en tolkmodus): rechts een strook; een tik geeft drie zinnen om door te praten ----","  // ---- Gespreksonderwerpen (knop Onderwerp kiezen): een tik geeft drie zinnen om door te praten ----")
rx=re.compile(r'    if \(gMode\(\) === "tolk"\) \{ var lg = S\.tolk.*?\n    else for \(i = S\.convo'); assert len(rx.findall(T["A"]))==1; T["A"]=rx.sub("    for (i = S.convo",T["A"])
v("A",'if (gMode() === "tolk") S.tTekst = raw; else S.gTekst = raw;',"S.gTekst = raw;")
v("A",'var tekst = L(o.m), tolk = gMode() === "tolk"; S.gVul','var tekst = L(o.m); S.gVul')
v("A",'    if (tolk) S.tTekst = tekst; else { S.gWho = "ik"; S.gTekst = tekst; }\n    render(); var i = document.getElementById(tolk ? "tIn" : "gIn");','    S.gTekst = tekst; S.gOndOpen = false;\n    render(); var i = document.getElementById("gIn");')
v("A","{ c: S.convo.slice(-20), tk: (S.tolk || []).slice(-20) }","{ c: S.convo.slice(-20) }")
v("A","S.convo = b.c || []; S.tolk = b.tk || []; S.gMode = b.mode;",'S.convo = b.c || []; S.gMode = "chat";')
v("A"," || S.convo.length || (S.tolk && S.tolk.length) || "," || S.convo.length || ")
v("A",' tolk: function () { S.gMode = "tolk"; go("gesprek"); },',"")
v("A","    else S.convo.push(makeTurn(herstelZin(t)));\n","    else gAnderZegt(herstelZin(t));\n")
v("A","      if (S.listening) stopMic(); else startMic();\n","      if (S.listening) stopMic(); else { S.gMicWie = \"partner\"; startMic(); }\n")
v("A","Alleen in chat en tolkmodus.","Alleen in Gesprek.",1)
v("A","  // en de tolkmodus geven een andere taal","  // en Gesprek geven een andere taal"); v("A","  // Regel onder een vertaling in chat en tolkmodus:","  // Regel onder een vertaling in Gesprek:")
# de microfoon in de vertaalbalk doet hetzelfde als De ander: op Gesprek staat hij er niet, en daar ook geen melding bovenaan
v("A","  function render() {\n    applyStatic();\n","  function render() {\n    document.body.classList.toggle(\"op-gesprek\", S.tab === \"gesprek\" && gMode() !== \"oefen\");\n    applyStatic();\n")
v("A","    var out = document.getElementById(\"transOut\");\n    if (S.listening) {\n","    var out = document.getElementById(\"transOut\");\n    if (S.listening && S.tab !== \"gesprek\") {\n")
v("V",'"#mbtn, .mic-btn, .tolk-mic, .opname-knop"','"#mbtn, .mic-btn, .g-mic, .g-opnieuw, .opname-knop"')
rx=re.compile(r'if \(gMode\(\) === "tolk"\) S\.tTekst = ([^;]+); else S\.gTekst = \1;'); T["A"]=rx.sub(r"S.gTekst = \1;",T["A"])
if 'gMode() === "tolk"' in T["A"] or "S.gWho" in T["A"]: sys.exit("patch-ronde15: resten: "+re.search(r'[^\n]{0,80}(gMode\(\) === "tolk"|S\.gWho)[^\n]{0,80}',T["A"]).group(0))
# na een beurt staat de laatste zin zelf in beeld, onder de kop en de knop NOOD
v("A","  function scrollGesprekEnd() { setTimeout(function () { window.scrollTo(0, document.body.scrollHeight); }, 0); }","""  function scrollGesprekEnd() {
    setTimeout(function () {
      var l = S.tab === "gesprek" ? document.querySelectorAll(".chat .chat-list > .chat-b") : [], b = document.querySelector(".g-boven") || l[l.length - 1], kop = document.querySelector("header.top");
      if (!b) { window.scrollTo(0, document.body.scrollHeight); return; }
      window.scrollTo(0, Math.max(0, b.getBoundingClientRect().top + window.scrollY - (kop ? kop.offsetHeight : 140) - 48));
    }, 0);
  }""")
# spraakmodel bij Instellingen
v("X",'    <div class="setrow" id="zuinigRij" hidden>\n','    <div class="setrow" id="whKeusRij" hidden></div>\n    <div class="setrow" id="zuinigRij" hidden>\n')
v("A","  function zuinigInstelling() {\n","  function zuinigInstelling() {\n    whInstelling();\n")
# --- uitleg
v("A",'{ chat: "Gesprek: chat", tolk: "Gesprek: tolkmodus", oefen: "Gesprek: oefenen" }[gMode()]','{ chat: "'+KOPJE[0]+'", oefen: "Gesprek: oefenen" }[gMode()]')
zin("A","Chat, tolkmodus en oefengesprekken",[TEGEL])
for a,b in [(" In de tolkmodus en bij Ik zeg herkent"," Bij Ik herkent"),(" In interpreter mode and with I say, the same model also recognises"," With Me, the same model also recognises"),(" Im Dolmetschmodus und bei Ich sage erkennt"," Bei Ich erkennt")]: v("A",a,b)
rx=re.compile(r" (?:Dans le|En) mode interprète et avec Je dis, (?=le même modèle)"); n=len(rx.findall(T["A"])); assert n==1,n; T["A"]=rx.sub(" Avec Moi, ",T["A"])
i=T["A"].index('w: m("Vertaal wat de ander zegt en kies een antwoord'); j=T["A"].index('{ n: m("Uitspraak"',i); kop,deel,rest=T["A"][:i],T["A"][i:j],T["A"][j:]; T["D"]=deel; F["D"]="uitleg Gesprek"
zin("D","Vertaal wat de ander zegt en kies een antwoord",[WAT]); zin("D","Vertaal en antwoord: kies De ander",[MIC,TYP]); zin("D","Kies Ik om zelf iets te zeggen",[IKZ]); zin("D","Tik op een bericht voor de uitleg per woord",[TIK])
zin("D","Tolkmodus: jij en de ander hebben",[LEES]); zin("D","Ligt de telefoon tussen jullie in?",None); zin("D","Na een gesprek tik je bovenaan",[OEF]); zin("D","Boven het gesprek (op een breed",[OND]); zin("D","In de tolkmodus stelt de app na",None)
T["A"]=kop+T.pop("D")+rest; F.pop("D")
i=T["N"].index('{ t: m("Gesprek: chat"'); j=T["N"].index('{ t: m("Foto vertalen"',i); kop,deel,rest=T["N"][:i],T["N"][i:j],T["N"][j:]; T["D"]=deel; F["D"]="handleiding Gesprek"
zin("D","Gesprek: chat",[KOPJE]); zin("D","Kies bovenaan de pagina Gesprek",None); zin("D","Kies De ander en tik op de microfoon",[MIC,TYP]); zin("D","Kies Ik om zelf iets te zeggen",[IKZ]); zin("D","Tik op een bericht: je ziet",[TIK]); zin("D","Na het gesprek: tik bovenaan",[OEF]); zin("D","Gespreksonderwerpen: rechts naast",[OND]); zin("D","In de tolkmodus stelt de app na",[LEES])
T["N"]=kop+T.pop("D")+rest; F.pop("D")
blok("N",'  { t: m("Gesprek: tolkmodus"','  { t: m("Oefengesprek"',"")
r=[x[:200] for x in re.findall(r"[^\n]{0,90}tolkmodus[^\n]{0,60}",T["A"]+T["N"])]
if r: sys.exit("patch-ronde15: nog tolkmodus in de tekst: "+"\n".join(r))
# --- privacypagina (4 talen)
for a,b in [("Gesprek en tolkmodus<","Gesprek<"),("Wat er in Gesprek en in de tolkmodus gezegd","Wat er in Gesprek gezegd"),("In de tolkmodus en bij Ik zeg wordt","Tik je op Ik, dan wordt"),("Anders, en in de tolkmodus voor jouw eigen taal,","Anders, en voor jouw eigen taal,"),
 ("Conversation and interpreter mode<","Conversation<"),("in Conversation and in interpreter mode is only","in Conversation is only"),("In interpreter mode and with I say, your own language is also recognised","If you tap Me, your own language is also recognised"),("Otherwise, and in interpreter mode for your own language,","Otherwise, and for your own language,"),
 ("Gespräch und Dolmetschmodus<","Gespräch<"),("Was im Gespräch und im Dolmetschmodus gesagt","Was im Gespräch gesagt"),("Im Dolmetschmodus und bei Ich sage wird","Tippst du auf Ich, wird"),("Sonst, und im Dolmetschmodus für deine eigene Sprache,","Sonst, und für deine eigene Sprache,"),
 ("Conversation et mode interprète<","Conversation<"),("dans Conversation et dans le mode interprète reste","dans Conversation reste"),("Dans le mode interprète et avec Je dis, ta propre langue","Si tu touches Moi, ta propre langue"),("Sinon, et dans le mode interprète pour ta propre langue,","Sinon, et pour ta propre langue,")]: v("P",a,b)
# --- vormgeving
T["C"]=re.sub(r"\n(?:body \.gsp\.gsp )?(?:\.btn\.tolk-mic|\.tolk-(?!tr)[a-z]+|\.tolk-r\.\w+|\.tolk-boven|\.who-rij|\.chat-comp \.btn\.who-opt)[^\n]*(?=\n)","",T["C"])
T["C"]+="""
/* Ronde 15: één gespreksscherm */
.g-balk { margin: 0 0 8px; gap: 6px; }
.g-balk .btn.active, .g-ond-knop.active { background: var(--s, #b22234); color: var(--sInk, #fff); }
.g-tip { margin: -4px 4px 10px; font-size: 13px; }
.g-ond { margin: 0 0 10px; }
.gond-strook { position: static; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; margin: 8px 0 0; overflow: visible; }
.gond-knop { min-width: 0; min-height: 50px; justify-content: center; padding: 4px 2px; }
.gond-ico { font-size: 18px; }
.gond-naam { font-size: 11.5px; letter-spacing: -.45px; max-width: 100%; color: var(--ink, #222); }
@media (max-width: 375px) { .gond-naam { font-size: 10.5px; } }
.g-mics { display: flex; gap: 8px; }
body .gsp.gsp .btn.g-mic { flex: 1; min-width: 0; min-height: 54px; padding: 8px 6px; font-size: 16px; font-weight: 800; border-radius: 16px; border: 2px solid var(--ink-k, #161616); background: var(--card, #fff); color: var(--ink-k, #161616); }
body .gsp.gsp .btn.g-mic.ik, body .gsp.gsp .btn.g-mic.rec { background: var(--s, #b22234); color: var(--sInk, #fff); }
body .gsp.gsp .btn.g-mic.rec { animation: gspPuls 1s infinite; }
body .gsp.gsp .btn.g-mic:disabled { opacity: .45; }
.g-stuur { display: flex; gap: 6px; }
.g-stuur[hidden] { display: none; }
body .gsp.gsp .chat-comp .btn.wie-knop { flex: 1; min-width: 0; min-height: 44px; padding: 6px; font-size: 14px; line-height: 1.2; border-radius: 12px; background: transparent; color: var(--ink-k, #161616); border: 2px solid var(--ink-k, #161616); }
body .gsp.gsp .chat-comp .btn.wie-knop.active { background: var(--s, #b22234); color: var(--sInk, #fff); }
.g-einde { justify-content: space-between; margin: 0 0 10px; }
.g-acties { margin: 8px 0 12px; }
.g-wijzig { margin: 8px 0 12px; }
.g-wijzig .chat-in { width: 100%; box-sizing: border-box; min-height: 64px; padding: 9px 10px; border-radius: 14px; border: 2px solid var(--ink-k, #161616); font: inherit; font-size: 16px; background: var(--paper, #fff); color: var(--ink-k, #161616); }
.g-boven { transform: rotate(180deg); padding: 14px; margin: 0 0 14px; border: 3px dashed var(--ink-k, #161616); border-radius: 18px; background: var(--card, #fff); color: var(--ink-k, #161616); text-align: center; }
.g-boven-wie { font-size: 13px; opacity: .75; }
.g-boven-zin { font-weight: 800; font-size: 24px; line-height: 1.3; margin: 6px 0 12px; overflow-wrap: anywhere; }
body .gsp.gsp .g-boven .btn.g-mic { width: 100%; }
body.op-gesprek #mbtn:not(.rec) { display: none; }
.wh-kop { font-weight: 700; margin: 0 0 6px; }
"""
# de strook met onderwerpen rolt op de telefoon niet meer opzij
i=T["S"].index("  .cat-chips, .gond-strook {"); T["S"]=T["S"].replace("  .cat-chips, .gond-strook {","  .cat-chips {",1)
for r in (r"\n  \.gond-strook \{ order[^\n]*",r"\n  \.gond-knop \{ flex[^\n]*",r"\n  \.gond-ico \{[^\n]*",r"\n  \.gond-naam \{[^\n]*",r"\n  \.chat-met-ond \{[^\n]*"):
    assert len(re.findall(r,T["S"]))==1,r; T["S"]=re.sub(r,"",T["S"])
for k,p in F.items(): open(p,"w",encoding="utf8").write(T[k])
print("patch-ronde15: klaar")
