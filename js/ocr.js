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
      // Twee manieren van lezen met dezelfde modellen: per regel (beste voor echte foto's) en over regels heen
      // (vindt vette kopjes en korte regels die per regel gemist worden). Regels uit de tweede die de eerste mist, komen erbij.
      var opties = function (extra) { return Object.assign({ model: { detection: u[2], recognition: u[3], charactersDictionary: u[4] }, processing: { engine: "canvas-native" }, session: { executionProviders: ["wasm"] } }, extra); };
      var a = new P.PaddleOcrService(opties({ recognition: { minimumConfidence: 0.4 } }));
      var b = new P.PaddleOcrService(opties({ recognition: { strategy: "cross-line", minimumConfidence: 0.4 } }));
      return a.initialize().then(function () { return b.initialize(); }).then(function () { return [a, b]; });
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
  // Van het resultaat naar een overzichtelijke lijst:
  // - een bedrag rechts op dezelfde regel hoort bij de tekst ervoor (gerecht en prijs, artikel en bedrag)
  // - stippellijnen tussen tekst en prijs vallen weg
  // - een kort regeltje boven regels met een prijs, of in grotere letters, is een kopje
  // - een zin die over twee regels doorloopt (eindigt op een komma, of de volgende regel begint met een kleine letter) wordt één zin
  var PRIJS = /^(€\s?)?\d{1,4}(\s?[.,]\s?\d{1,2})?\s?(€|eur|euros?)?$/i;
  // stippellijnen en streepjes tussen tekst en prijs weg, ook losse leestekens aan het eind
  function schoon(t) { return String(t).replace(/[.·•…_]{2,}/g, " ").replace(/(^|\s)[-–—_]+(?=\s|$)/g, " ").replace(/\s+[.:·•…,;-]+\s*$/, "").replace(/^[.·•…:\s-]+/, "").replace(/\s+/g, " ").trim(); }
  function regels(res, pas) {
    var items = [];
    function plek(g) { return { x: pas.sx + g.box.x / pas.f, y: pas.sy + g.box.y / pas.f, w: g.box.width / pas.f, h: g.box.height / pas.f }; }
    function voeg(groep, prijs) {
      var tekst = schoon(groep.map(function (g) { return String(g.text).trim(); }).join(" "));
      var pp = prijs ? prijs._plek : null;
      if (prijs) prijs = schoon(prijs.text).replace(/(\d)\s+([.,])\s*(\d)/, "$1$2$3").replace(/\s+/g, " ");
      var letters = (tekst.match(/[0-9A-Za-zÀ-ÿ]/g) || []).length;
      if (letters < 2 && !prijs) return;
      var c = groep.reduce(function (s, g) { return s + (g.confidence || 0); }, 0) / Math.max(1, groep.length);
      var p0 = groep.map(plek), alle = pp ? p0.concat([pp]) : p0;
      var x0 = Math.min.apply(null, alle.map(function (q) { return q.x; })), y0 = Math.min.apply(null, alle.map(function (q) { return q.y; }));
      var x1 = Math.max.apply(null, alle.map(function (q) { return q.x + q.w; })), y1 = Math.max.apply(null, alle.map(function (q) { return q.y + q.h; }));
      var th = Math.max.apply(null, p0.map(function (q) { return q.h; }).concat([1]));
      items.push({ tekst: tekst, prijs: prijs || "", zeker: Math.round(c * 100), x: x0, y: y0, w: x1 - x0, h: y1 - y0, th: th, tx: p0.length ? p0[0].x : x0 });
    }
    (res.lines || []).forEach(function (rij) {
      var stukken = (rij || []).filter(function (w) { return w && w.text && schoon(w.text) && (w.confidence || 0) >= 0.4; });
      if (!stukken.length) return;
      stukken.sort(function (a, b) { return a.box.x - b.box.x; });
      var groep = [];
      for (var i = 0; i < stukken.length; i++) {
        var w = stukken[i], tekst = schoon(w.text);
        if (PRIJS.test(tekst) && groep.length) { w._plek = plek(w); voeg(groep, w); groep = []; continue; }
        var v = groep[groep.length - 1];
        if (v && w.box.x - (v.box.x + v.box.width) > Math.max(v.box.height, w.box.height) * 4) { voeg(groep, null); groep = []; }
        groep.push(w);
      }
      if (groep.length) voeg(groep, null);
    });
    // Losse bedragen (schuine foto: de prijs valt in een andere regel) bij de tekst links ervan zetten
    items.filter(function (r) { return !r.prijs && PRIJS.test(r.tekst); }).forEach(function (pr) {
      var mid = pr.y + pr.h / 2, best = null, afstand = 1e9;
      items.forEach(function (r) {
        if (r === pr || r.prijs || PRIJS.test(r.tekst) || r.x + r.w > pr.x + pr.th) return;
        var d = Math.abs((r.y + r.h / 2) - mid);
        if (d < Math.max(r.th, pr.th) * 1.2 && d < afstand) { afstand = d; best = r; }
      });
      if (best) {
        best.prijs = pr.tekst.replace(/(\d)\s+([.,])\s*(\d)/, "$1$2$3"); var x1 = Math.max(best.x + best.w, pr.x + pr.w), y1 = Math.max(best.y + best.h, pr.y + pr.h);
        best.x = Math.min(best.x, pr.x); best.y = Math.min(best.y, pr.y); best.w = x1 - best.x; best.h = y1 - best.y; pr.weg = true;
      }
    });
    items = items.filter(function (r) { return !r.weg; });
    items.sort(function (a, b) { return Math.abs(a.y - b.y) < Math.min(a.h, b.h) * 0.5 ? a.x - b.x : a.y - b.y; });
    // kopjes
    var hp = items.filter(function (r) { return r.prijs; }).map(function (r) { return r.th; }).sort(function (a, b) { return a - b; });
    var hMed = hp.length ? hp[Math.floor(hp.length / 2)] : 0;
    items.forEach(function (r, i) {
      if (r.prijs) { r.soort = "regel"; return; }
      var woorden = r.tekst.split(" ").length, volgende = items[i + 1];
      var kort = woorden <= 4 && !/[.,;!?]$/.test(r.tekst);
      var boven = volgende && volgende.prijs && kort;
      var groot = hMed && r.th > hMed * 1.25 && woorden <= 6;
      r.soort = (boven || groot) ? "kop" : "regel";
    });
    // doorlopende zinnen
    var uit = [];
    items.forEach(function (r) {
      var v = uit[uit.length - 1];
      if (v && v.soort === "regel" && r.soort === "regel" && !v.prijs && !r.prijs && !/[.!?:]$/.test(v.tekst) &&
          (/,$/.test(v.tekst) || /^[a-zà-ÿ]/.test(r.tekst)) && Math.abs(r.tx - v.tx) < Math.max(r.th, v.th) * 2 && (r.y - (v.y + v.h)) < Math.max(r.th, v.th) * 1.5) {
        v.tekst = v.tekst + " " + r.tekst;
        var x1 = Math.max(v.x + v.w, r.x + r.w), y1 = Math.max(v.y + v.h, r.y + r.h);
        v.x = Math.min(v.x, r.x); v.w = x1 - v.x; v.h = y1 - v.y; v.zin = true;
        return;
      }
      uit.push(r);
    });
    return uit;
  }
  function lees(bron, opties) {
    opties = opties || {};
    var vg = opties.voortgang || function () {};
    vg(0.1);
    return dienst().then(function (s) {
      vg(0.2);
      var pas = naarCanvas(bron, opties.kader || null, opties.max || 2400);
      return s[0].recognize(pas.canvas).then(function (r1) {
        vg(0.6);
        return s[1].recognize(pas.canvas).then(function (r2) {
          vg(1);
          var boxes = []; (r1.lines || []).forEach(function (l) { (l || []).forEach(function (w) { boxes.push(w.box); }); });
          function ov(p, q) { var x = Math.max(0, Math.min(p.x + p.width, q.x + q.width) - Math.max(p.x, q.x)), y = Math.max(0, Math.min(p.y + p.height, q.y + q.height) - Math.max(p.y, q.y)); return x * y / Math.max(1, Math.min(p.width * p.height, q.width * q.height)); }
          var extra = (r2.lines || []).filter(function (l) { return (l || []).every(function (w) { return !boxes.some(function (b) { return ov(b, w.box) > 0.3; }); }); });
          return regels({ lines: (r1.lines || []).concat(extra) }, pas);
        });
      });
    });
  }
  root.OCR = { heeft: heeft, download: download, grootte: grootte, lees: lees, _regels: regels };
})(typeof window !== "undefined" ? window : this);
