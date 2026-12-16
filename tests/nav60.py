"""Navigatie voor de browsertests sinds versie 6.0 (vier delen: Praten, Leren, Vandaag, Naslag).
naar(pg, deel, tab) neemt ook de oude namen aan (zeggen/oefenen/begrijpen met hun pagina's) en klikt de nieuwe weg."""

def _klik(pg, js, wacht=300):
    pg.evaluate(js); pg.wait_for_timeout(wacht)

def deel(pg, d):
    _klik(pg, "document.querySelector('#nav [data-deel=%s]').click()" % d)
    # Leren/Vandaag/Naslag openen op hun beginpagina; staat er nog een terugknop, dan die
    _klik(pg, "(document.querySelector('.terug-hub') || {click(){}}).click()", 200)

def tegel(pg, d, i):
    deel(pg, d)
    _klik(pg, "document.querySelectorAll('#view .tegels .tegel')[%d].click()" % i, 400)

def zinnen(pg, i):
    deel(pg, "praten")
    _klik(pg, "(document.querySelector('.deel-tabs [data-tab=zinnen]') || {click(){}}).click()")
    _klik(pg, "document.querySelectorAll('.z-filter .sub-tab')[%d].click()" % i, 400)

def oefengesprek(pg, i=0):
    """Het oefengesprek van onderwerp i (stap 5 bij Leren)."""
    deel(pg, "leren")
    _klik(pg, "document.querySelectorAll('.lp-onderwerp')[%d].click()" % i)
    _klik(pg, "document.querySelector('.lp-stap[data-stap=gesprek] .lp-start').click()", 400)

def naar(pg, d, tab):
    if tab == "gesprek":
        deel(pg, "praten"); _klik(pg, "document.querySelector('.deel-tabs [data-tab=gesprek]').click()", 350)
        _klik(pg, "(document.querySelector('button.gsp-tab') || {click(){}}).click()", 250)   # Chat
    elif tab == "zinnen": zinnen(pg, 0)
    elif tab == "reageren": zinnen(pg, 2)
    elif tab == "situaties": zinnen(pg, 1)
    elif tab == "onderwerpen": tegel(pg, "naslag", 2)
    elif tab == "mijnzinnen": tegel(pg, "naslag", 3)
    elif tab == "regels": tegel(pg, "naslag", 0)
    elif tab == "bouwen": tegel(pg, "naslag", 1)
    elif tab == "vandaag": deel(pg, "vandaag")
    elif tab == "leren": tegel(pg, "vandaag", 0)          # Kaarten (pagina Leren)
    elif tab == "uitspraak": tegel(pg, "vandaag", 3)
    else:
        deel(pg, d); _klik(pg, "(document.querySelector('.deel-tabs [data-tab=%s]') || {click(){}}).click()" % tab, 350)
