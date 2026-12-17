// Tekst lezen uit een foto, op de telefoon zelf. Geen server, geen kosten.
// Motor: PaddleOCR (PP-OCRv5 mobiel: tekstdetectie + herkenning voor het Latijnse schrift, dus Spaans, Duits,
// Frans, Engels en Nederlands met één model) via ppu-paddle-ocr (MIT) en ONNX Runtime Web (MIT).
// De bestanden staan op de eigen site (map ocr/paddle/ van de Spanish-repo) en worden één keer gedownload naar
// een eigen cache (sp-ocr-v2). Daarna werkt alles offline: ze worden uit de cache gelezen, zonder netwerk.
(function (root) {
  var CACHE = "sp-ocr-v2";
  var BESTANDEN = ["paddle.min.js", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm", "det.onnx", "latin_rec.onnx", "latin_dict.txt"];
  function basis() { return root.OCR_BASIS || new URL("/Spanish/ocr/paddle/", location.href).href; }
  // Ongeveer, in MB, voor de tekst bij de download (één download voor alle talen)
  function grootte() { return 28; }

  function heeft() {
    if (!root.caches) return Promise.resolve(false);
    return caches.open(CACHE).then(function (c) {
      return Promise.all(BESTANDEN.map(function (b) { return c.match(basis() + b); }));
    }).then(function (r) { return r.every(Boolean); }, function () { return false; });
  }
  // Download met voortgang (0..1), naar bytes
  function download(taal, voortgang) {
    var binnen = {};
    function meld() { if (voortgang) { var s = 0; for (var k in binnen) s += binnen[k]; voortgang(Math.min(0.99, s / 28.5e6)); } }
    return caches.open(CACHE).then(function (c) {
      return BESTANDEN.reduce(function (p, b) {
        return p.then(function () {
          return c.match(basis() + b).then(function (al) {
            if (al) return al.blob().then(function (bl) { binnen[b] = bl.size; meld(); });
            return fetch(basis() + b, { cache: "no-store" }).then(function (r) {
              if (!r.ok) throw new Error("download " + b + ": " + r.status);
              if (!r.body || !r.body.getReader) return r.blob();
              var lezer = r.body.getReader(), stukken = [];
              function pomp() {
                return lezer.read().then(function (x) {
                  if (x.done) return new Blob(stukken);
                  stukken.push(x.value); binnen[b] = (binnen[b] || 0) + x.value.length; meld();
                  return pomp();
                });
              }
              return pomp();
            }).then(function (bl) {
              binnen[b] = bl.size; meld();
              return c.put(basis() + b, new Response(bl));
            });
          });
        });
      }, Promise.resolve()).then(function () { if (voortgang) voortgang(1); });
    });
  }
  function uitCache(b) {
    return caches.open(CACHE).then(function (c) { return c.match(basis() + b); }).then(function (r) {
      if (!r) throw new Error("niet gedownload: " + b);
      return r.blob();
    });
  }
  function blobUrl(b, type) { return uitCache(b).then(function (bl) { return URL.createObjectURL(new Blob([bl], { type: type })); }); }
  function laadScript(url) {
    return new Promise(function (ok, fout) { var s = document.createElement("script"); s.src = url; s.onload = ok; s.onerror = fout; document.head.appendChild(s); });
  }
  var DIENST = null;
  function dienst() {
    if (DIENST) return DIENST;
    DIENST = (root.SPPaddle ? Promise.resolve() : blobUrl("paddle.min.js", "text/javascript").then(laadScript)).then(function () {
      return Promise.all([blobUrl("ort-wasm-simd-threaded.mjs", "text/javascript"), blobUrl("ort-wasm-simd-threaded.wasm", "application/wasm"),
        uitCache("det.onnx").then(function (b) { return b.arrayBuffer(); }), uitCache("latin_rec.onnx").then(function (b) { return b.arrayBuffer(); }),
        uitCache("latin_dict.txt").then(function (b) { return b.arrayBuffer(); })]);
    }).then(function (u) {
      var P = root.SPPaddle;
      P.ort.env.wasm.wasmPaths = { mjs: u[0], wasm: u[1] };
      P.ort.env.wasm.numThreads = 1;
      var s = new P.PaddleOcrService({ model: { detection: u[2], recognition: u[3], charactersDictionary: u[4] }, processing: { engine: "canvas-native" }, session: { executionProviders: ["wasm"] } });
      return s.initialize().then(function () { return s; });
    });
    DIENST.catch(function () { DIENST = null; });
    return DIENST;
  }
  // De foto (of het kader) naar een canvas; de lange zijde hoogstens 'max' pixels (sneller op de telefoon)
  function naarCanvas(bron, kader, max) {
    var sx = kader ? kader.x : 0, sy = kader ? kader.y : 0, sw = kader ? kader.w : (bron.naturalWidth || bron.width), sh = kader ? kader.h : (bron.naturalHeight || bron.height);
    var f = Math.min(1, max / Math.max(sw, sh));
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(sw * f)); c.height = Math.max(1, Math.round(sh * f));
    c.getContext("2d").drawImage(bron, sx, sy, sw, sh, 0, 0, c.width, c.height);
    return { canvas: c, f: f, sx: sx, sy: sy };
  }
  // Regels uit het resultaat: tekst, zekerheid (0..100) en plek in de oorspronkelijke foto
  function regels(res, pas) {
    var uit = [];
    (res.lines || []).forEach(function (rij) {
      var stukken = (rij || []).filter(function (w) { return w && w.text && String(w.text).trim(); });
      if (!stukken.length) return;
      stukken.sort(function (a, b) { return a.box.x - b.box.x; });
      // grote tussenruimte = twee kolommen: aparte regels
      var groep = [stukken[0]];
      for (var i = 1; i <= stukken.length; i++) {
        var w = stukken[i], v = stukken[i - 1];
        if (!w || w.box.x - (v.box.x + v.box.width) > Math.max(v.box.height, w.box.height) * 2.5) {
          var tekst = groep.map(function (g) { return String(g.text).trim(); }).join(" ").replace(/\s+/g, " ");
          var c = groep.reduce(function (s, g) { return s + (g.confidence || 0); }, 0) / groep.length;
          var x0 = Math.min.apply(null, groep.map(function (g) { return g.box.x; })), y0 = Math.min.apply(null, groep.map(function (g) { return g.box.y; }));
          var x1 = Math.max.apply(null, groep.map(function (g) { return g.box.x + g.box.width; })), y1 = Math.max.apply(null, groep.map(function (g) { return g.box.y + g.box.height; }));
          if ((tekst.match(/[0-9A-Za-zÀ-ÿ]/g) || []).length >= 2 && c >= 0.5)
            uit.push({ tekst: tekst, zeker: Math.round(c * 100), x: pas.sx + x0 / pas.f, y: pas.sy + y0 / pas.f, w: (x1 - x0) / pas.f, h: (y1 - y0) / pas.f });
          groep = w ? [w] : [];
        } else groep.push(w);
      }
    });
    uit.sort(function (a, b) { return Math.abs(a.y - b.y) < Math.min(a.h, b.h) * 0.5 ? a.x - b.x : a.y - b.y; });
    return uit;
  }
  function lees(bron, opties) {
    opties = opties || {};
    var vg = opties.voortgang || function () {};
    vg(0.1);
    return dienst().then(function (s) {
      vg(0.3);
      var pas = naarCanvas(bron, opties.kader || null, opties.max || 2400);
      return s.recognize(pas.canvas).then(function (r) { vg(1); return regels(r, pas); });
    });
  }
  root.OCR = { heeft: heeft, download: download, grootte: grootte, lees: lees, _regels: regels };
})(typeof window !== "undefined" ? window : this);
