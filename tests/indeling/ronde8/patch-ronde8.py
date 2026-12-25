#!/usr/bin/env python3
# Ronde 8: luisteren, bewaren en fout melden op alle kaarten als rustige pictogrammen, zonder gekleurd vlak (25-12-2026)
import sys
p=sys.argv[1]+"/css/speels.css"; s=open(p,encoding="utf8").read()
if "Ronde 8" in s: sys.exit("patch-ronde8: al gedaan")
s=s.rstrip("\n")+"""

/* Ronde 8: 🔊 ☆ ⚑ op kaarten zonder gekleurd vlak; het tikvlak blijft 44 px */
body[data-lang] .speak.speak.speak.speak, body .speak.speak.speak.speak { background: transparent !important; border-color: transparent !important; box-shadow: none !important; color: inherit !important; width: 44px; height: 44px; min-width: 44px; min-height: 44px; padding: 0; border-radius: 12px; }
body .speak.speak.speak.speak:active { background: rgba(127, 127, 127, .28) !important; filter: none; }
body .speak.ster.ster.ster { font-size: 22px; }
body .speak.ster.aan.aan.aan { color: #a86f00 !important; }
body.th-donker .speak.ster.aan.aan.aan, body.th-nacht .speak.ster.aan.aan.aan, body.th-ruimte .speak.ster.aan.aan.aan { color: #ffd54a !important; }
body .btn.vlag.vlag.vlag { background: transparent !important; border-color: transparent !important; box-shadow: none !important; }
/* Donkere thema's: eigen zinnen op een donkere kaart (was lichte tekst op lichtblauw) */
body.th-donker, body.th-nacht { --acc-soft: #2a2350; }
body.th-ruimte { --acc-soft: #26315c; }
body .btn.vlag.vlag.gemeld { color: var(--accent, #c0182a) !important; }
body.th-donker .btn.vlag.vlag.gemeld, body.th-nacht .btn.vlag.vlag.gemeld, body.th-ruimte .btn.vlag.vlag.gemeld { color: #ff9a9a !important; }
/* Tussenkoppen en onderwerpknoppen in donkere thema's (was donker op donker) */
body.th-ijs.th-ijs main h2, body.th-ijs.th-ijs #view h2 { color: #1f5f96; }
body.th-ruimte.th-ruimte main h2, body.th-ruimte.th-ruimte #view h2 { color: #f4f1ff; }
body.th-donker .gond-knop .gond-naam, body.th-nacht .gond-knop .gond-naam, body.th-ruimte .gond-knop .gond-naam, body.th-donker .gond-knop, body.th-nacht .gond-knop, body.th-ruimte .gond-knop { color: #f4f1ff; }
"""
open(p,"w",encoding="utf8").write(s); print("patch-ronde8: klaar")
