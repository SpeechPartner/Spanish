#!/usr/bin/env python3
# Titel in de banner (23-12-2026): SpeechPartner boven, de taal groot eronder. De rest van de banner blijft gelijk.
import sys,os
D=sys.argv[1]; A=os.path.join(D,"js/app.js"); C=os.path.join(D,"css/speels.css")
s=open(A,encoding="utf8").read(); c=open(C,encoding="utf8").read()
if "t-taal" in s: sys.exit("patch-titel: al gedaan")
a='''else if (ttlTxt.indexOf("Speech") === 0) ttlEl.innerHTML = "Speech<br>" + ttlTxt.slice(6); else ttlEl.textContent = ttlTxt; }'''
assert s.count(a)==1
s=s.replace(a,'''else if (/^\\w+\\.\\w+$/.test(ttlTxt)) { ttlEl.innerHTML = '<span class="t-naam">' + ttlTxt.split(".")[0] + '</span> <span class="t-taal">' + ttlTxt.split(".")[1] + "</span>"; } else ttlEl.textContent = ttlTxt; }''')
c+='''
/* Titel: naam boven, taal groot eronder; past zich aan de ruimte tussen de ara en de i-knop aan */
body .brand h1 .t-naam, body .brand h1 .t-taal { display: block; line-height: 1.08; white-space: nowrap; }
body .brand h1 .t-naam { font-size: clamp(9px, calc((100vw - 264px) / 7.28), 20px); }
body .brand h1 .t-taal { font-size: clamp(15px, calc((100vw - 264px) / 4.05), 27px); }
'''
open(A,"w",encoding="utf8").write(s); open(C,"w",encoding="utf8").write(c); print("patch-titel: klaar")
