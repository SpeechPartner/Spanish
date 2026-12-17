#!/usr/bin/env python3
"""OCR-testset voor de camera-optie van SpeechPartner.

Zoekt echte foto's via openbare API's (Wikimedia Commons en Open Food Facts), downloadt ze,
controleert de breedte (minimaal 600 px) en schrijft de bron per foto naar bronnen.csv.

Gebruik:
  python3 maak_testset.py              alle 25 nummers (bestaande foto's blijven staan)
  python3 maak_testset.py 03 17        alleen deze nummers opnieuw zoeken
Handmatig sturen kan in keuze.json:
  { "03": {"overslaan": ["File:Verkeerd.jpg"], "titel": "File:Goed.jpg"} }
  "overslaan": deze Commons-bestanden of Open Food Facts-codes niet meer kiezen
  "titel": precies dit Commons-bestand gebruiken
"""
import csv, json, os, sys, time, urllib.parse, urllib.request

HIER = os.path.dirname(os.path.abspath(__file__))
UA = "SpeechPartnerOCRTestset/1.0 (speechpartner404@gmail.com)"
MIN_BREED = 600
WIKI = "https://commons.wikimedia.org/w/api.php"
OFF = "https://search.openfoodfacts.org/search"

# nr, map, bestandsnaam (zonder extensie), omschrijving, bron, zoekvragen
CRITERIA = [
    ("01", "spaans", "01_sp_menukaart_recht", "Menukaart met gewone drukletters, recht van boven", "wiki",
     ["cat:Food menus in Spain", "cat:Menú del día", "cat:Food menus in Spanish"]),
    ("02", "spaans", "02_sp_menukaart_sierletters", "Menukaart met sierletters of schuinschrift", "wiki",
     ["cat:Wine lists", "cat:Food menus in Spanish", "carta caligrafía"]),
    ("03", "spaans", "03_sp_krijtbord_dagmenu", "Krijtbord of handgeschreven dagmenu", "wiki",
     ["pizarra incategory:\"Food menus in Spain\"", "pizarra menú del día", "pizarra tapas bar"]),
    ("04", "spaans", "04_sp_menukaart_schuin", "Menukaart schuin gefotografeerd op tafel", "wiki",
     ["cat:Food menus in Spain", "carta mesa restaurante"]),
    ("05", "spaans", "05_sp_menukaart_avond", "Menukaart bij weinig licht of 's avonds", "wiki",
     ["noche incategory:\"Food menus in Spain\"", "terraza noche restaurante carta", "cat:Food menus in Spain"]),
    ("06", "spaans", "06_sp_kassabon", "Kassabon of rekening", "wiki",
     ["cat:Receipts of Spain", "ticket de compra"]),
    ("07", "spaans", "07_sp_straatnaambord", "Straatnaambord of richtingbord", "wiki",
     ["cat:Street signs in Madrid", "placa de calle"]),
    ("08", "spaans", "08_sp_vertrekbord_station", "Vertrekbord of vertrekscherm op een station", "wiki",
     ["panel salidas Renfe", "Renfe teleindicador", "salidas estación Atocha pantalla"]),
    ("09", "spaans", "09_sp_openingstijden", "Bordje met openingstijden op een deur", "wiki",
     ["horario incategory:\"Opening hours\"", "horario de apertura", "cat:Opening hours"]),
    ("10", "spaans", "10_sp_waarschuwingsbord", "Waarschuwingsbord", "wiki",
     ["cat:Prohibition signs in Spain", "prohibido el paso"]),
    ("11", "spaans", "11_sp_prijskaartje", "Prijskaartje of aanbiedingsbord in een winkel", "wiki",
     ["cat:Price tags in Spain", "cat:Price tags"]),
    ("12", "spaans", "12_sp_bord_veraf", "Bord van ver weg met kleine tekst", "wiki",
     ["letrero calle Madrid tienda", "rótulo comercio Madrid", "cat:Street signs in Madrid"]),
    ("13", "spaans", "13_sp_bijsluiter_medicijn", "Bijsluiter of medicijndoosje", "wiki",
     ["caja medicamento", "prospecto medicamento", "medicamento envase"]),
    ("14", "spaans", "14_sp_etiket_ingredienten", "Etiket met ingrediënten en allergenen", "off", ["es"]),
    ("15", "spaans", "15_sp_folder_flyer", "Folder of flyer met tekst over een foto heen", "wiki",
     ["cartel fiestas", "cartel concierto", "cartel feria"]),
    ("16", "spaans", "16_sp_formulier", "Formulier of officieel document", "wiki",
     ["cat:Document forms in Spain", "cat:Taxation forms in Spain", "formulario"]),
    ("17", "spaans", "17_sp_handgeschreven_briefje", "Kort handgeschreven briefje", "wiki",
     ["carta manuscrita", "nota manuscrita", "postal manuscrita"]),
    ("18", "spaans", "18_sp_spiegeling_glas", "Foto met spiegeling of glans achter glas", "wiki",
     ["cat:Shop windows in Spain", "escaparate"]),
    ("19", "spaans", "19_sp_wazig_bewogen", "Wazige of licht bewogen foto met tekst", "wiki",
     ["Madrid incategory:\"Motion blur\"", "Barcelona incategory:\"Motion blur\"", "cat:Motion blur"]),
    ("20", "spaans", "20_sp_scherm", "Scherm (telefoon of kaartjesautomaat)", "wiki",
     ["cat:Ticket machines in Spain", "máquina billetes"]),
    ("21", "meertalig", "21_de_krijtbord_dagmenu", "[DE] Krijtbord of handgeschreven dagmenu", "wiki",
     ["Kreidetafel", "Tageskarte Kreidetafel", "Speisekarte Tafel"]),
    ("22", "meertalig", "22_fr_kassabon", "[FR] Kassabon of rekening", "wiki",
     ["cat:Receipts of France", "ticket de caisse"]),
    ("23", "meertalig", "23_nl_vertrekbord_ns", "[NL] Vertrekbord op een Nederlands treinstation", "wiki",
     ["cat:Train departure boards in the Netherlands", "vertrekstaat"]),
    ("24", "meertalig", "24_nl_etiket_ingredienten", "[NL] Etiket met ingrediënten", "off", ["nl"]),
    ("25", "meertalig", "25_en_bord", "[EN] Waarschuwingsbord of openingstijdenbord", "wiki",
     ["cat:Warning signs in the United Kingdom", "opening hours sign"]),
]

LAATST = {}
def haal(url, params=None, pogingen=8, tussen=0):
    """Haalt een adres op. Respecteert Retry-After en houdt per host minstens 'tussen' seconden afstand."""
    if params: url = url + "?" + urllib.parse.urlencode(params)
    host = urllib.parse.urlparse(url).netloc
    wacht = 10
    for i in range(pogingen):
        nog = tussen - (time.time() - LAATST.get(host, 0))
        if nog > 0: time.sleep(nog)
        LAATST[host] = time.time()
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503, 502) and i < pogingen - 1:
                ra = e.headers.get("Retry-After")
                s = int(ra) + 2 if ra and ra.isdigit() else wacht
                print("   wacht %d s (%s %d)" % (s, host, e.code), flush=True)
                time.sleep(s); wacht = min(wacht * 2, 120); continue
            raise
        except Exception:
            if i < pogingen - 1: time.sleep(wacht); wacht *= 2; continue
            raise

def cache(sleutel, maak):
    """API-antwoorden bewaren, zodat vervangen geen nieuwe zoekvragen kost."""
    import hashlib
    d = os.path.join(HIER, ".cache2"); os.makedirs(d, exist_ok=True)
    p = os.path.join(d, hashlib.sha1(sleutel.encode("utf8")).hexdigest() + ".json")
    if os.path.exists(p): return json.load(open(p, encoding="utf8"))
    v = maak(); json.dump(v, open(p, "w", encoding="utf8")); return v

def keuzes():
    p = os.path.join(HIER, "keuze.json")
    return json.load(open(p, encoding="utf8")) if os.path.exists(p) else {}

def wiki_json(params):
    """Commons geeft bij drukte soms een fout in een gewoon antwoord (cirrussearch-too-busy): opnieuw proberen."""
    for i in range(6):
        d = json.loads(haal(WIKI, params, tussen=3))
        if "error" not in d: return d
        print("   Commons:", d["error"].get("code"), "- opnieuw over", 10 * (i + 1), "s", flush=True)
        time.sleep(10 * (i + 1))
    raise RuntimeError("Commons blijft een fout geven")

def wiki_kandidaten(vraag):
    if vraag.startswith("cat:"):
        params = {"action": "query", "format": "json", "generator": "categorymembers", "gcmtitle": "Category:" + vraag[4:],
                  "gcmtype": "file", "gcmlimit": 100, "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1600}
        d = cache("wiki_" + vraag, lambda: wiki_json(params))
        return wiki_lijst(d)
    params = {"action": "query", "format": "json", "generator": "search", "gsrsearch": vraag + " filetype:bitmap",
              "gsrnamespace": 6, "gsrlimit": 50, "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata",
              "iiurlwidth": 1600, "maxlag": 5}
    d = cache("wiki_" + vraag, lambda: wiki_json(params))
    return wiki_lijst(d)

def wiki_lijst(d):
    pagina = sorted((d.get("query") or {}).get("pages", {}).values(), key=lambda p: p.get("index", 0))
    uit = []
    for p in pagina:
        ii = (p.get("imageinfo") or [{}])[0]
        if ii.get("mime") not in ("image/jpeg", "image/png") or ii.get("width", 0) < MIN_BREED: continue
        em = ii.get("extmetadata") or {}
        uit.append({"titel": p["title"], "url": ii.get("thumburl") or ii["url"], "origineel": ii["url"],
                    "pagina": ii.get("descriptionurl", ""), "breedte": ii["width"], "hoogte": ii["height"],
                    "licentie": (em.get("LicenseShortName") or {}).get("value", ""),
                    "maker": strip((em.get("Artist") or {}).get("value", ""))})
    return uit

def wiki_titel(titel):
    params = {"action": "query", "format": "json", "titles": titel, "prop": "imageinfo",
              "iiprop": "url|size|mime|extmetadata", "iiurlwidth": 1600}
    d = cache("titel_" + titel, lambda: wiki_json(params))
    p = list(d["query"]["pages"].values())[0]; ii = p["imageinfo"][0]; em = ii.get("extmetadata") or {}
    return {"titel": p["title"], "url": ii.get("thumburl") or ii["url"], "origineel": ii["url"],
            "pagina": ii.get("descriptionurl", ""), "breedte": ii["width"], "hoogte": ii["height"],
            "licentie": (em.get("LicenseShortName") or {}).get("value", ""), "maker": strip((em.get("Artist") or {}).get("value", ""))}

def strip(html):
    import re
    return re.sub(r"<[^>]+>", "", html).strip()[:120]

def off_pad(code):
    return "/".join([code[0:3], code[3:6], code[6:9], code[9:]]) if len(code) > 8 else code

def off_kandidaten(taal):
    uit = []
    for pagina in (1, 2, 3):
        d = cache("off_%s_%d" % (taal, pagina), lambda: json.loads(haal(OFF, {"q": "lang:" + taal, "page_size": 50, "page": pagina,
                                  "fields": "code,product_name,lang,images,ingredients_text_" + taal}, tussen=2)))
        for h in d.get("hits", []):
            sel = ((h.get("images") or {}).get("selected") or {}).get("ingredients") or {}
            ing = sel.get(taal)
            if not ing: continue
            full = (ing.get("sizes") or {}).get("full") or {}
            if full.get("w", 0) < 900: continue
            # de foto moet echt in deze taal zijn: de ingrediëntentekst in die taal moet bestaan en typische woorden bevatten
            import re
            tekst = (h.get("ingredients_text_" + taal) or "").lower()
            woorden = {"es": r"\b(azúcar|sal|aceite|agua|harina|leche|contiene|puede contener)\b",
                       "nl": r"\b(suiker|zout|water|melk|olie|tarwebloem|bevat|kan sporen)\b"}[taal]
            if len(tekst) < 40 or not re.search(woorden, tekst): continue
            url = "https://images.openfoodfacts.org/images/products/%s/ingredients_%s.%s.full.jpg" % (off_pad(h["code"]), taal, ing["rev"])
            uit.append({"titel": h["code"], "url": url, "origineel": url,
                        "pagina": "https://%s.openfoodfacts.org/product/%s" % ("es" if taal == "es" else "nl", h["code"]),
                        "breedte": full["w"], "hoogte": full.get("h", 0), "licentie": "CC BY-SA 3.0 (Open Food Facts)",
                        "maker": "Open Food Facts-bijdragers", "naam": h.get("product_name", "")})
    return uit

def breedte_van(pad):
    try:
        from PIL import Image
        with Image.open(pad) as im: return im.size[0]
    except Exception:
        return 0

def lees_csv():
    p = os.path.join(HIER, "bronnen.csv")
    if not os.path.exists(p): return {}
    with open(p, encoding="utf8") as f: return {r["nr"]: r for r in csv.DictReader(f)}

VELDEN = ["nr", "bestand", "omschrijving", "bron", "zoekvraag", "titel", "bron_url", "bestandspagina", "breedte", "hoogte", "licentie", "maker"]

def schrijf_csv(rijen):
    with open(os.path.join(HIER, "bronnen.csv"), "w", encoding="utf8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=VELDEN); w.writeheader()
        for nr in sorted(rijen): w.writerow({k: rijen[nr].get(k, "") for k in VELDEN})

def main():
    alleen = set(a.zfill(2) for a in sys.argv[1:])
    rijen = lees_csv(); kz = keuzes(); gebruikt = {r.get("titel") for r in rijen.values()}
    for nr, mapnaam, naam, oms, bron, vragen in CRITERIA:
        doelmap = os.path.join(HIER, mapnaam); os.makedirs(doelmap, exist_ok=True)
        pad = os.path.join(doelmap, naam + ".jpg")
        if not alleen and nr in rijen and os.path.exists(pad): print(nr, "staat er al"); continue
        if alleen and nr not in alleen: continue
        k = kz.get(nr, {}); overslaan = set(k.get("overslaan", []))
        if nr in rijen: gebruikt.discard(rijen[nr].get("titel"))
        gekozen = None; vraag_gekozen = ""
        try:
            if k.get("titel"):
                gekozen = wiki_titel(k["titel"]); vraag_gekozen = "(handmatig gekozen)"
            elif bron == "off":
                for c in off_kandidaten(vragen[0]):
                    if c["titel"] not in overslaan and c["titel"] not in gebruikt: gekozen = c; vraag_gekozen = "lang:" + vragen[0]; break
            else:
                for v in vragen:
                    for c in wiki_kandidaten(v):
                        if c["titel"] not in overslaan and c["titel"] not in gebruikt: gekozen = c; vraag_gekozen = v; break
                    if gekozen: break
        except Exception as e:
            print(nr, "zoeken mislukt:", e)
        if not gekozen:
            print(nr, "niets gevonden"); rijen.pop(nr, None)
            if os.path.exists(pad): os.remove(pad)
            continue
        try:
            data = haal(gekozen["url"], tussen=5)
            if gekozen["url"].lower().endswith(".png") or data[:4] == b"\x89PNG":
                from PIL import Image; import io
                Image.open(io.BytesIO(data)).convert("RGB").save(pad, "JPEG", quality=92)
            else:
                open(pad, "wb").write(data)
        except Exception as e:
            print(nr, "download mislukt:", e); continue
        b = breedte_van(pad)
        if b < MIN_BREED:
            print(nr, "te smal:", b); os.remove(pad); rijen.pop(nr, None); continue
        gebruikt.add(gekozen["titel"])
        rijen[nr] = {"nr": nr, "bestand": mapnaam + "/" + naam + ".jpg", "omschrijving": oms, "bron": "Wikimedia Commons" if bron == "wiki" else "Open Food Facts",
                     "zoekvraag": vraag_gekozen, "titel": gekozen["titel"], "bron_url": gekozen["origineel"], "bestandspagina": gekozen["pagina"],
                     "breedte": b, "hoogte": gekozen["hoogte"], "licentie": gekozen["licentie"], "maker": gekozen["maker"]}
        schrijf_csv(rijen)
        print(nr, "ok", b, "px", gekozen["titel"], flush=True)
    schrijf_csv(rijen)
    klaar = [c[0] for c in CRITERIA if c[0] in rijen]
    mist = [c for c in CRITERIA if c[0] not in rijen]
    print("\n=== Samenvatting ===")
    print("Gedownload (%d van %d): %s" % (len(klaar), len(CRITERIA), ", ".join(klaar) or "-"))
    if mist:
        print("Nog handmatig aanvullen:")
        for c in mist: print("  %s  %s" % (c[0], c[3]))
    else:
        print("Niets handmatig aan te vullen.")

if __name__ == "__main__":
    main()
