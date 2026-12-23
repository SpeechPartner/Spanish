import json,re
H='/home/claude/werk/talen/'
j=lambda s: json.dumps(s,ensure_ascii=False)
tpl=lambda s: '`'+s.strip().replace('\\','\\\\').replace('`','\\`').replace('${','\\${')+'`'
vast=[l.split('|') for l in open(H+'vast.txt').read().strip().split('\n')]
assert all(len(v)==5 for v in vast)
d="var LIJSTEN = "+tpl(open(H+'lijsten.txt').read())+";\n  // Per vorm: Spaans | Nederlands | Engels | Duits | Frans. ## = vorm als er een \"sinds\" bij staat (Engels)\n  var ZINNEN = "+tpl(open(H+'zinnen.txt').read())+";\n  var VASTE = [\n"+",\n".join("    "+j(v) for v in vast)+"\n  ];"
s=open(H+'motor.js').read().replace('/*DATA*/',d)
open('/home/claude/werk/samen/openplek-talen.js','w').write(s); print(len(s))
