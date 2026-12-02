# Schrijft de woordenlijsten van de app (DICTS, REVS) naar een JSON-bestand voor tests/maak_lex_groot.js.
# Draaien vanuit de map versies, met de testserver aan: python3 bron-nieuwe-talen/tests/maak_lex_groot_export.py <uit.json>
import sys, json
from playwright.sync_api import sync_playwright
uit = sys.argv[1] if len(sys.argv) > 1 else "app.json"
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page(); pg.goto("http://localhost:8812/spaans/index.html"); pg.wait_for_timeout(2500)
    json.dump(pg.evaluate("() => ({ DICTS, REVS })"), open(uit, "w"), ensure_ascii=False)
    b.close()
print("geschreven:", uit)
