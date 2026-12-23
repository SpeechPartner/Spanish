#!/usr/bin/env python3
# Rustige knoppen in de banner (23-12-2026): i en ⚙ zonder vak, microfoon en camera ín het invoerveld. Alleen vormgeving.
import sys,os
C=os.path.join(sys.argv[1],"css/speels.css"); c=open(C,encoding="utf8").read()
if "Rustige banner" in c: sys.exit("patch-banner: al gedaan")
c+='''
/* Rustige banner: i en tandwiel zonder vak, microfoon en camera in het invoerveld; tikvlakken blijven 44 px */
body.speels:not(.cafe) header.top .brand .iconbtn { background: transparent !important; border: 0 !important; box-shadow: none !important; color: var(--head-ink, #fff) !important; font-size: 25px; display: inline-flex; align-items: center; justify-content: center; padding: 0; border-radius: 50%; }
body.speels:not(.cafe) header.top .brand .iconbtn.on, body.speels:not(.cafe) header.top .brand .iconbtn:active { background: rgba(127, 127, 127, .35) !important; }
body.speels:not(.cafe) header.top #infoBtn .info-i { font-size: 16px; width: 25px; height: 25px; display: inline-flex; align-items: center; justify-content: center; border: 2px solid currentColor; border-radius: 50%; box-sizing: border-box; padding-right: 1px; }
body.speels:not(.cafe) header.top .transbar { gap: 0; align-items: center; background: var(--card); border: 3px solid var(--ink-k); border-radius: 14px; padding: 0 2px 0 0; }
body.speels.th-donker:not(.cafe) header.top .transbar, body.speels.th-nacht:not(.cafe) header.top .transbar { border: 2px solid #4a3f7d; background: #120f24; padding: 1px 3px 1px 1px; }
body.speels:not(.cafe) header.top .transbar:focus-within { outline: 3px solid var(--s, #ffd400); outline-offset: 1px; }
body.speels:not(.cafe)[data-lang] header.top .transbar input#vtxt { border: 0; box-shadow: none; background: transparent; outline: 0; }
body.speels:not(.cafe) header.top .transbar .btn.mic:not(.rec) { background: transparent !important; border: 0 !important; box-shadow: none !important; color: var(--ink-k) !important; }
body.speels:not(.cafe) header.top .transbar .btn.mic { flex: 0 0 auto; min-width: 44px; min-height: 44px; margin: 0; padding: 0 6px; }
body.speels:not(.cafe) header.top .transbar .btn.mic.rec { border: 0 !important; box-shadow: none !important; border-radius: 10px; }
'''
open(C,"w",encoding="utf8").write(c); print("patch-banner: klaar")
