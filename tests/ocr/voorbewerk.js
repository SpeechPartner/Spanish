// Foto voorbereiden voor tekstherkenning (Tesseract), in de app (canvas) en in de meting (Node) dezelfde code.
// - grijs maken
// - contrast oprekken (1e tot 99e percentiel naar 0..255)
// - lichte tekst op een donkere ondergrond (krijtbord, scherm) omkeren, zodat de tekst donker op licht staat
// rgba: Uint8ClampedArray of Uint8Array (w*h*4), wordt ter plekke aangepast. Geeft { omgekeerd } terug.
(function (root) {
  function voorbewerk(rgba, w, h, opties) {
    opties = opties || {};
    var n = w * h, g = new Uint8Array(n), hist = new Uint32Array(256);
    for (var i = 0, j = 0; i < n; i++, j += 4) {
      var v = (rgba[j] * 299 + rgba[j + 1] * 587 + rgba[j + 2] * 114) / 1000 | 0;
      g[i] = v; hist[v]++;
    }
    function pct(p) { var t = n * p, s = 0; for (var k = 0; k < 256; k++) { s += hist[k]; if (s >= t) return k; } return 255; }
    var lo = pct(0.01), hi = pct(0.99), mid = pct(0.5);
    if (hi - lo < 10) { lo = 0; hi = 255; }
    // Donkere ondergrond: de meeste pixels zijn donker, de tekst is licht
    var omkeren = opties.omkeren !== undefined ? opties.omkeren : (mid < 100);
    var lut = new Uint8Array(256);
    for (var k = 0; k < 256; k++) {
      var x = Math.max(0, Math.min(255, Math.round((k - lo) * 255 / (hi - lo))));
      lut[k] = omkeren ? 255 - x : x;
    }
    for (i = 0, j = 0; i < n; i++, j += 4) { var y = lut[g[i]]; rgba[j] = rgba[j + 1] = rgba[j + 2] = y; rgba[j + 3] = 255; }
    return { omgekeerd: omkeren };
  }
  // Maat voor de herkenning: de lange zijde tussen 1200 en 2400 pixels
  function doelMaat(w, h) {
    var lang = Math.max(w, h), f = 1;
    if (lang > 2400) f = 2400 / lang;
    else if (lang < 1200) f = Math.min(2, 1200 / lang);
    return { w: Math.round(w * f), h: Math.round(h * f) };
  }
  var api = { voorbewerk: voorbewerk, doelMaat: doelMaat };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.OCR_VOOR = api;
})(typeof window !== "undefined" ? window : this);
