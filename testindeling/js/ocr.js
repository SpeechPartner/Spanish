// Tekst lezen uit een foto, op de telefoon zelf (Tesseract.js, Apache-2.0). Geen server, geen kosten.
// Motor en taalbestanden staan op de eigen site (map ocr/ van de Spanish-repo) en worden één keer
// gedownload naar een eigen cache (sp-ocr-v1). Daarna werkt alles offline: de bestanden worden uit de
// cache als blob-adressen aan Tesseract gegeven, dus zonder netwerk en zonder service worker.
(function (root) {
  var CACHE = "sp-ocr-v1";
  var TAAL = { es: "spa", de: "deu", fr: "fra", en: "eng", nl: "nld" };
  function basis() { return root.OCR_BASIS || new URL("/Spanish/ocr/", location.href).href; }
  function simd() {
    try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); }
    catch (e) { return false; }
  }
  function core() { return "core/" + (simd() ? "tesseract-core-simd-lstm.wasm.js" : "tesseract-core-lstm.wasm.js"); }
  function bestanden(taal) { return ["tesseract.min.js", "worker.min.js", core(), "lang/" + TAAL[taal] + ".traineddata.gz"]; }
  // Ongeveer, in MB, voor de tekst bij de download
  function grootte(taal) { var l = { es: 2.1, de: 1.4, fr: 0.7, en: 3.0, nl: 3.0 }[taal] || 2; return Math.round((l + 3.9 + 0.2) * 10) / 10; }

  function heeft(taal) {
    if (!root.caches) return Promise.resolve(false);
    return caches.open(CACHE).then(function (c) {
      return Promise.all(bestanden(taal).map(function (b) { return c.match(basis() + b); }));
    }).then(function (r) { return r.every(Boolean); }, function () { return false; });
  }
  // Download met voortgang (0..1)
  function download(taal, voortgang) {
    var lijst = bestanden(taal), klaar = 0;
    return caches.open(CACHE).then(function (c) {
      return lijst.reduce(function (p, b) {
        return p.then(function () {
          return c.match(basis() + b).then(function (al) {
            if (al) { klaar++; if (voortgang) voortgang(klaar / lijst.length); return; }
            return fetch(basis() + b, { cache: "no-store" }).then(function (r) {
              if (!r.ok) throw new Error("download " + b + ": " + r.status);
              return c.put(basis() + b, r);
            }).then(function () { klaar++; if (voortgang) voortgang(klaar / lijst.length); });
          });
        });
      }, Promise.resolve());
    });
  }
  function blobUrl(b) {
    return caches.open(CACHE).then(function (c) { return c.match(basis() + b); }).then(function (r) {
      if (!r) throw new Error("niet gedownload: " + b);
      return r.blob();
    }).then(function (bl) { return URL.createObjectURL(bl); });
  }
  function laadScript(url) {
    return new Promise(function (ok, fout) {
      var s = document.createElement("script"); s.src = url; s.onload = ok; s.onerror = fout; document.head.appendChild(s);
    });
  }
  var WORKERS = {};
  function worker(taal, logger) {
    if (WORKERS[taal]) return WORKERS[taal];
    var p = (root.Tesseract ? Promise.resolve() : blobUrl("tesseract.min.js").then(laadScript)).then(function () {
      return Promise.all([blobUrl("worker.min.js"), blobUrl(core()), blobUrl("lang/" + TAAL[taal] + ".traineddata.gz")]);
    }).then(function (u) {
      // "#.js" en "#" achter het blob-adres: Tesseract kijkt naar de extensie en plakt zelf "/spa.traineddata.gz" erachter;
      // alles na # telt niet mee bij het ophalen.
      return root.Tesseract.createWorker(TAAL[taal], 1, {
        workerPath: u[0], workerBlobURL: false, corePath: u[1] + "#.js", langPath: u[2] + "#", gzip: true,
        cachePath: "sp-ocr", logger: function (m) { if (WORKERS._log) WORKERS._log(m); }
      });
    });
    WORKERS[taal] = p;
    p.catch(function () { delete WORKERS[taal]; });
    return p;
  }

  // Een canvas naar de maat voor een pas: lange zijde 'lang', daarna voorbewerken (grijs, contrast, eventueel omkeren)
  function pasCanvas(bron, kader, lang, ruw) {
    var sx = kader ? kader.x : 0, sy = kader ? kader.y : 0, sw = kader ? kader.w : bron.width, sh = kader ? kader.h : bron.height;
    var f = Math.min(lang / Math.max(sw, sh), 2.5);
    var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(sw * f)); c.height = Math.max(1, Math.round(sh * f));
    var x = c.getContext("2d", { willReadFrequently: true });
    x.drawImage(bron, sx, sy, sw, sh, 0, 0, c.width, c.height);
    if (!ruw) {
      var d = x.getImageData(0, 0, c.width, c.height);
      root.OCR_VOOR.voorbewerk(d.data, c.width, c.height);
      x.putImageData(d, 0, 0);
    }
    return { canvas: c, f: f, sx: sx, sy: sy };
  }
  // Woorden uit de TSV-uitvoer, met hun plek in de oorspronkelijke foto
  function woordenUitTsv(tsv, pas) {
    var uit = [];
    String(tsv || "").split("\n").forEach(function (r) {
      var k = r.split("\t");
      if (k.length < 12 || k[0] !== "5") return;
      var t = k.slice(11).join("\t").trim(), conf = parseFloat(k[10]);
      if (!t || isNaN(conf)) return;
      uit.push({ t: t, c: conf, r: k[2] + "." + k[3] + "." + k[4], x: pas.sx + (+k[6]) / pas.f, y: pas.sy + (+k[7]) / pas.f, w: (+k[8]) / pas.f, h: (+k[9]) / pas.f });
    });
    return uit;
  }
  function overlap(a, b) {
    var x = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)), y = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    var i = x * y; return i / Math.min(a.w * a.h || 1, b.w * b.h || 1);
  }
  // Woorden die er als tekst uitzien: genoeg letters of cijfers, en niet te onzeker
  function goedWoord(w) {
    var schoon = w.t.replace(/^[^0-9A-Za-zÀ-ÿ¿¡]+|[^0-9A-Za-zÀ-ÿ!?.,:;%€)]+$/g, "");
    if (!schoon) return false;
    var letters = (schoon.match(/[0-9A-Za-zÀ-ÿ]/g) || []).length;
    if (letters < 1 || letters / schoon.length < 0.6) return false;
    if (schoon.length === 1 && !/[0-9aeoyAEOY]/.test(schoon)) return false;
    w.t = schoon;
    return w.c >= (letters <= 2 ? 65 : 35);
  }
  // Woorden van één pas tot regels groeperen (zelfde hoogte, kleine tussenruimte)
  function pasRegels(woorden) {
    // De regels zoals Tesseract ze zelf vond (blok, alinea, regel)
    var per = {}, rs = [];
    woorden.filter(goedWoord).forEach(function (w) {
      if (!per[w.r]) { per[w.r] = { h: 0, w: [] }; rs.push(per[w.r]); }
      per[w.r].w.push(w); per[w.r].h = Math.max(per[w.r].h, w.h);
    });
    var uit = [];
    rs.forEach(function (r) {
      r.w.sort(function (a, b) { return a.x - b.x; });
      // grote horizontale gaten (twee kolommen) worden aparte regels
      var stuk = [r.w[0]];
      for (var i = 1; i <= r.w.length; i++) {
        var w = r.w[i], v = r.w[i - 1];
        if (!w || w.x - (v.x + v.w) > r.h * 3) {
          var tekst = stuk.map(function (s) { return s.t; }).join(" ");
          var x0 = Math.min.apply(null, stuk.map(function (s) { return s.x; })), y0 = Math.min.apply(null, stuk.map(function (s) { return s.y; }));
          var x1 = Math.max.apply(null, stuk.map(function (s) { return s.x + s.w; })), y1 = Math.max.apply(null, stuk.map(function (s) { return s.y + s.h; }));
          var letters = (tekst.match(/[A-Za-zÀ-ÿ0-9]/g) || []).length;
          var c = stuk.reduce(function (s, x) { return s + x.c * x.t.length; }, 0) / Math.max(1, stuk.reduce(function (s, x) { return s + x.t.length; }, 0));
          if (letters >= 2) uit.push({ tekst: tekst, zeker: Math.round(c), x: x0, y: y0, w: x1 - x0, h: y1 - y0, q: letters * c / 100 });
          stuk = w ? [w] : [];
        } else stuk.push(w);
      }
    });
    return uit;
  }
  // Regels van alle passen samenvoegen: per plek de regel die het meeste zekere tekst heeft
  // (geen woorden uit verschillende passen door elkaar, dat geeft brokstukken)
  function regels(passen) {
    var alle = [];
    passen.forEach(function (w) { alle = alle.concat(pasRegels(w)); });
    alle.sort(function (a, b) { return b.q - a.q; });
    var hou = [];
    alle.forEach(function (r) { if (!hou.some(function (h) { return overlap(h, r) > 0.4; })) hou.push(r); });
    hou = hou.filter(function (r) { return r.zeker >= 45 || r.q >= 6; });
    hou.sort(function (a, b) { return Math.abs((a.y + a.h / 2) - (b.y + b.h / 2)) < Math.min(a.h, b.h) * 0.5 ? a.x - b.x : a.y - b.y; });
    return hou;
  }
  // Lees de tekst: twee passen (lange zijde 1000 en 2000) in de stand voor losse tekst (PSM 11)
  function lees(bron, opties) {
    opties = opties || {};
    var taal = opties.taal || "es", kader = opties.kader || null, vg = opties.voortgang || function () {};
    var maten = opties.passen || [{ lang: 1000, psm: "11" }, { lang: 2000, psm: "11" }, { lang: 1600, psm: "3", ruw: true }];
    var passen = [], n = 0;
    WORKERS._log = function (m) { if (m && m.status === "recognizing text") vg((n + (m.progress || 0)) / maten.length); };
    return worker(taal).then(function (w) {
      return w.setParameters({ user_defined_dpi: "300", debug_file: "/dev/null" }).then(function () {
        return maten.reduce(function (p, mp) {
          return p.then(function () { return w.setParameters({ tessedit_pageseg_mode: mp.psm }); }).then(function () {
            var pas = pasCanvas(bron, kader, mp.lang, mp.ruw);
            return w.recognize(pas.canvas, {}, { text: false, tsv: true }).then(function (r) {
              passen.push(woordenUitTsv(r.data.tsv, pas)); n++; vg(n / maten.length);
            });
          });
        }, Promise.resolve());
      });
    }).then(function () { root.OCR._laatst = passen; return regels(passen); });
  }
  root.OCR = { TAAL: TAAL, heeft: heeft, download: download, grootte: grootte, lees: lees, _regels: regels, _goed: goedWoord };
})(typeof window !== "undefined" ? window : this);
