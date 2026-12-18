#!/usr/bin/env python3
"""Nagemaakte testfoto's voor Foto vertalen: Spaanse pagina's met bekende tekst, bewerkt alsof ze met een
telefoon gefotografeerd zijn (recht, schuin, donker, veraf, bewogen, schaduw).
Schrijft testset_nagemaakt/<pagina>_<omstandigheid>.jpg en nagemaakt.json (tekst per pagina)."""
import json, os, random
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont

HIER = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HIER, "testset_nagemaakt"); os.makedirs(UIT, exist_ok=True)
F = "/usr/share/fonts/truetype/"
def font(naam, grootte):
    return ImageFont.truetype({"sans": F + "dejavu/DejaVuSans.ttf", "sansb": F + "dejavu/DejaVuSans-Bold.ttf",
                               "serif": F + "dejavu/DejaVuSerif.ttf", "serifi": F + "dejavu/DejaVuSerif-Italic.ttf",
                               "pop": F + "google-fonts/Poppins-Medium.ttf", "lora": F + "google-fonts/Lora-Italic-Variable.ttf",
                               "mono": F + "dejavu/DejaVuSansMono.ttf"}[naam], grootte)

PAGINAS = {
  "menu": {"maat": (1200, 1600), "achter": (250, 244, 230), "regels": [
    ("lora", 74, "c", "Menú del día"), (None, 30, "", ""),
    ("sansb", 44, "l", "Primeros"),
    ("serif", 38, "p", "Ensalada mixta|6,50 €"), ("serif", 38, "p", "Sopa de pescado|7,00 €"), ("serif", 38, "p", "Gazpacho andaluz|5,50 €"),
    ("sansb", 44, "l", "Segundos"),
    ("serif", 38, "p", "Pollo asado con patatas|12,00 €"), ("serif", 38, "p", "Merluza a la plancha|14,50 €"), ("serif", 38, "p", "Albóndigas en salsa|11,00 €"),
    ("sansb", 44, "l", "Postres"),
    ("serif", 38, "p", "Flan casero|4,00 €"), ("serif", 38, "p", "Tarta de queso|4,50 €"),
    (None, 30, "", ""), ("serifi", 34, "c", "Pan, bebida y postre incluidos")]},
  "bord": {"maat": (1400, 1000), "achter": (255, 255, 255), "rand": (200, 30, 30), "regels": [
    ("sansb", 110, "c", "PROHIBIDO APARCAR"), (None, 30, "", ""),
    ("sans", 62, "c", "EXCEPTO CARGA Y DESCARGA"), ("sans", 62, "c", "DE 8:00 A 14:00"), (None, 30, "", ""),
    ("sansb", 70, "c", "SE AVISA GRÚA")]},
  "bon": {"maat": (800, 1500), "achter": (252, 252, 248), "regels": [
    ("mono", 40, "c", "SUPERMERCADO EL SOL"), ("mono", 30, "c", "Calle Mayor 12, Madrid"), ("mono", 30, "c", "Fecha 18/12/2026"), (None, 30, "", ""),
    ("mono", 32, "p", "Leche entera|1,15"), ("mono", 32, "p", "Pan de barra|0,90"), ("mono", 32, "p", "Tomates|2,30"), ("mono", 32, "p", "Aceite de oliva|6,95"),
    (None, 20, "", ""), ("mono", 38, "p", "TOTAL|11,30"), ("mono", 32, "p", "Efectivo|20,00"), ("mono", 32, "p", "Cambio|8,70"),
    (None, 30, "", ""), ("mono", 32, "c", "Gracias por su visita")]},
  "etiket": {"maat": (1400, 900), "achter": (255, 248, 225), "regels": [
    ("sansb", 50, "l", "Ingredientes:"),
    ("sans", 40, "l", "harina de trigo, agua, aceite de girasol,"), ("sans", 40, "l", "sal y levadura."),
    ("sansb", 40, "l", "Contiene gluten."), ("sans", 40, "l", "Puede contener trazas de sésamo."),
    ("sans", 40, "l", "Conservar en lugar fresco y seco."), ("sans", 34, "l", "Consumir preferentemente antes de: 03/2027")]},
}

def pagina(naam):
    p = PAGINAS[naam]; W, H = p["maat"]
    im = Image.new("RGB", (W, H), p["achter"]); d = ImageDraw.Draw(im)
    if p.get("rand"): d.rectangle([20, 20, W - 20, H - 20], outline=p["rand"], width=28)
    tot = sum(g for (_, g, _, _) in p["regels"]) * 1.45; y = (H - tot) / 2; m = 90
    for f, g, uit, t in p["regels"]:
        if f:
            ft = font(f, g)
            if uit == "p":
                links, rechts = t.split("|")
                d.text((m, y), links, font=ft, fill=(25, 25, 25))
                bw = d.textlength(rechts, font=ft); d.text((W - m - bw, y), rechts, font=ft, fill=(25, 25, 25))
                # stippellijn tussen gerecht en prijs, zoals op een menukaart
                x0 = m + d.textlength(links, font=ft) + 15; x1 = W - m - bw - 15; yy = y + g * 0.8
                for x in range(int(x0), int(x1), 14): d.ellipse([x, yy, x + 3, yy + 3], fill=(90, 90, 90))
            else:
                bw = d.textlength(t, font=ft)
                x = m if uit == "l" else (W - bw) / 2
                d.text((x, y), t, font=ft, fill=(p["rand"] if (p.get("rand") and f == "sansb") else (25, 25, 25)))
        y += g * 1.45
    return cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR)

def achtergrond(w, h, rnd):
    # tafel of muur: een egale kleur met wat ruis en een paar vlakken
    bg = np.full((h, w, 3), [rnd.randint(60, 140), rnd.randint(60, 120), rnd.randint(50, 100)], np.uint8)
    for _ in range(6):
        x, y = rnd.randint(0, w), rnd.randint(0, h)
        cv2.rectangle(bg, (x, y), (x + rnd.randint(100, 500), y + rnd.randint(100, 400)), [rnd.randint(30, 200)] * 3, -1)
    bg = cv2.GaussianBlur(bg, (0, 0), 25)
    ruis = np.zeros_like(bg); cv2.randn(ruis, 0, 8)
    return cv2.add(bg, ruis)

def op_achtergrond(pag, schaal, hoeken, rnd, uitmaat=(1600, 2000)):
    W, H = uitmaat; bg = achtergrond(W, H, rnd)
    h, w = pag.shape[:2]; s = schaal * min(W / w, H / h)
    cx, cy = W / 2, H / 2
    bron = np.float32([[0, 0], [w, 0], [w, h], [0, h]])
    doel = np.float32([[cx + (x - w / 2) * s * (1 + dx), cy + (y - h / 2) * s * (1 + dy)] for (x, y), (dx, dy) in zip(bron, hoeken)])
    M = cv2.getPerspectiveTransform(bron, doel)
    warp = cv2.warpPerspective(pag, M, (W, H), flags=cv2.INTER_AREA)
    masker = cv2.warpPerspective(np.full((h, w), 255, np.uint8), M, (W, H))
    uit = bg.copy(); uit[masker > 0] = warp[masker > 0]
    return uit

def bewerk(pag, soort, rnd):
    if soort == "recht": im = op_achtergrond(pag, 0.9, [(0, 0)] * 4, rnd)
    elif soort == "schuin": im = op_achtergrond(pag, 0.9, [(0.18, 0.0), (-0.18, 0.06), (-0.02, -0.02), (0.02, 0.0)], rnd)
    elif soort == "veraf": im = op_achtergrond(pag, 0.38, [(0.02, 0.01), (-0.01, 0.0), (0.0, -0.01), (0.01, 0.0)], rnd)
    else: im = op_achtergrond(pag, 0.85, [(0.03, 0.02), (-0.02, 0.0), (0.0, -0.02), (0.02, 0.0)], rnd)
    if soort == "donker":
        lut = np.array([min(255, int(((i / 255.0) ** 1.8) * 120)) for i in range(256)], np.uint8)
        im = cv2.LUT(im, lut); ruis = np.zeros_like(im); cv2.randn(ruis, 0, 10); im = cv2.add(im, ruis)
    if soort == "bewogen":
        k = np.zeros((15, 15), np.float32); k[7, 2:13] = 1; k /= k.sum()
        M = cv2.getRotationMatrix2D((7, 7), 20, 1); k = cv2.warpAffine(k, M, (15, 15)); k /= k.sum()
        im = cv2.filter2D(im, -1, k)
    if soort == "schaduw":
        h, w = im.shape[:2]; masker = np.zeros((h, w), np.uint8)
        cv2.fillPoly(masker, [np.array([[0, 0], [int(w * 0.6), 0], [int(w * 0.35), h], [0, h]], np.int32)], 255)
        masker = cv2.GaussianBlur(masker, (0, 0), 40)
        donker = cv2.convertScaleAbs(im, alpha=0.45, beta=0)
        a = cv2.merge([masker] * 3)
        im = (im.astype(np.uint16) * (255 - a) + donker.astype(np.uint16) * a) // 255
        im = im.astype(np.uint8)
    # telefooncamera: lichte onscherpte en jpeg
    im = cv2.GaussianBlur(im, (0, 0), 0.7)
    return im

SOORTEN = ["recht", "schuin", "donker", "veraf", "bewogen", "schaduw"]
if __name__ == "__main__":
    rnd = random.Random(7); waarheid = {}
    for naam, p in PAGINAS.items():
        pag = pagina(naam)
        waarheid[naam] = [t.replace("|", " ") for (f, g, u, t) in p["regels"] if f]
        for s in SOORTEN:
            cv2.imwrite(os.path.join(UIT, "%s_%s.jpg" % (naam, s)), bewerk(pag, s, rnd), [cv2.IMWRITE_JPEG_QUALITY, 85])
    json.dump(waarheid, open(os.path.join(HIER, "nagemaakt.json"), "w"), ensure_ascii=False, indent=1)
    print(len(os.listdir(UIT)), "foto's")
