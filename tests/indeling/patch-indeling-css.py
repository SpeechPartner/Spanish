import sys
p=sys.argv[1]; s=open(p).read()
s+='''
/* TEST INDELING: vier delen, leerpad, tegels, zoeken */
nav#nav .deel-btn.deel-btn { font-size: 13px !important; padding-left: 3px !important; padding-right: 3px !important; letter-spacing: -0.2px; }
nav#nav { gap: 5px !important; }
.terug-rij { margin: 4px 0 10px; }
.tegels { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 10px 0 14px; }
.btn.tegel { min-height: 64px; font-size: 15px; white-space: normal; }
.lp-lijst { display: grid; gap: 10px; }
.lp-onderwerp { text-align: left; width: 100%; cursor: pointer; }
.lp-onderwerp.klaar { opacity: .85; }
.lp-balk { height: 8px; border-radius: 4px; background: rgba(0, 0, 0, .1); overflow: hidden; margin: 6px 0 4px; }
.lp-vul { height: 100%; background: #1e8449; }
.lp-stap { position: relative; }
.lp-stap.nu { box-shadow: 0 0 0 3px rgba(224, 161, 0, .6); }
.lp-stap.klaar { opacity: .8; }
.lp-stap-kop { display: flex; align-items: center; gap: 8px; margin-bottom: 4px; }
.lp-stap-kop .sec-title { flex: 1 1 auto; margin: 0; }
.lp-nr { width: 28px; height: 28px; border-radius: 50%; border: 2px solid currentColor; display: inline-flex; align-items: center; justify-content: center; font-weight: 700; flex: 0 0 auto; }
.lp-stap.klaar .lp-nr { background: #1e8449; color: #fff; border-color: #1e8449; }
.lp-min { font-size: .85em; opacity: .75; flex: 0 0 auto; }
.lp-stap .lp-start { margin-top: 8px; }
.lp-verder { border-width: 3px; }
.ns-zoek { width: 100%; font-size: 17px; padding: 12px 14px; border-radius: 14px; border: 2px solid rgba(0, 0, 0, .3); margin: 6px 0 10px; box-sizing: border-box; }
.ns-kop { font-weight: 700; margin: 12px 0 6px; }
.ns-hit { display: block; width: 100%; text-align: left; cursor: pointer; }
'''
open(p,'w').write(s); print('css ok')
s=open(p).read()
s+='''
/* TEST INDELING ronde 2 */
.btn.mic .mic-taal { font-size: 10px; font-weight: 800; margin-left: 1px; vertical-align: super; letter-spacing: 0; }
.sub-tab.vast-knop { flex: 0 0 auto; }
.sub-seg .sub-tab.vast-knop:not(.active) { background: #fff3cd; color: #7a4b00; }
.z-filter { margin-bottom: 10px; }
.mz-notitie { margin-top: 4px; font-size: .92em; font-style: italic; opacity: .85; }
.mz-not-knop { margin-top: 6px; }
.mz-eigen { margin-top: 18px; }
.set-kop { font-weight: 800; margin: 0 0 8px; }
.set-kop .note { font-weight: 400; }
.info-tegels { margin-top: 0; }
'''
open(p,'w').write(s); print('css2 ok')
