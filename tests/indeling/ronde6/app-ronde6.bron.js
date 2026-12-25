  // ---- Ronde 6: bij Zeg het zelf kiest Whisper (iPhone) tussen de goede zin en de bekende fout; de herkenning zelf blijft gelijk ----
  // Grenzen geijkt op opnames in vijf talen (25-12-2026): g = gemiddelde per teken, w = zwakste woord, twijfel = klein verschil tussen goed en fout
  var KIES = { g: -2.0, w: -5.0, twijfel: 2, wacht: 12000, meer: 6 };
  function whKies(audio, zinnen) {
    return new Promise(function (ok, nee) {
      if (!WH.ready || !WH.worker) { nee(new Error("niet klaar")); return; }
      var id = ++WH.jobId; WH.jobs[id] = [ok, nee];
      setTimeout(function () { if (WH.jobs[id]) { delete WH.jobs[id]; nee(new Error("te lang")); } }, KIES.wacht);
      WH.worker.postMessage({ type: "kies", id: id, audio: audio, code: opdDoel(), zinnen: zinnen });
    });
  }
  // Alle hoorbare bekende fouten bij deze zin, als hele zin met de naam van de gebruiker
  function zsFouten(x) {
    var uit = [], wie = String(x.wie || "").trim().split(/\s+/), ik = wie[0] ? { voor: wie[0], achter: wie.slice(1).join(" ") || wie[0] } : null, nu = function (s) { return ik ? oefNaamIk(ik, s) : s; };
    if (x.id) OEFEN.SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) {
      if (!b.opts || opdGoed(b).es !== x.id) return;
      b.opts.forEach(function (y) {
        if (y.k !== "fout" || !y.echt || y.echt.soort === "mis" || !y.echt.goed || !zsHoorbaar(zsWoorden(y.echt.goed), zsWoorden(y.es)) || uit.some(function (u) { return u.zin === nu(y.es); })) return;
        uit.push({ zin: nu(y.es), echt: Object.assign({}, y.echt, { goed: nu(y.echt.goed) }), uitleg: null });
      });
    }); }); });
    return uit;
  }
  function kiesPast(u) { return u.g >= KIES.g && u.w >= KIES.w; }
  // Uitkomst: { soort: goed | fout | twijfel, zin, d, fk } of null (dan geldt het gewone oordeel)
  function zelfKies(x, audio, t) {
    var oud = { spraak: true }; if (t) zelfOordeel(oud, x, t);
    if (audio.length > 30 * 16000 || oud.ander || oud.kort || oud.fk) return Promise.resolve(null);
    var F = zsFouten(x);
    return whKies(audio, [x.doel].concat(F.map(function (f) { return f.zin; }))).then(function (u) {
      var b = 1; for (var i = 2; i < u.length; i++) if (u[i].s > u[b].s) b = i;
      var d = u.length > 1 ? u[b].s - u[0].s : -99;
      if (kiesPast(d > 0 ? u[b] : u[0])) return { soort: d >= KIES.twijfel ? "fout" : d > -KIES.twijfel ? "twijfel" : "goed", zin: d > 0 ? F[b - 1].zin : x.doel, d: d, fk: d > 0 ? F[b - 1] : null };
      if (oud.goed) return null;
      var dl = altDelen(x.doel), meer = (x.kort ? [x.kort] : []).concat(x.ook || []);
      [0, 1].forEach(function (n) { dl.forEach(function (_, k) { if (dl[k].a[n]) meer.push(altZin(x.doel, dl, dl.map(function (_, j) { return j === k ? n : -1; }))); }); });
      meer = meer.slice(0, KIES.meer); if (!meer.length) return null;
      return whKies(audio, meer).then(function (v) {
        var k = -1; v.forEach(function (y, j) { if (kiesPast(y) && (k < 0 || y.g > v[k].g)) k = j; });
        return k < 0 ? null : { soort: "goed", zin: meer[k], d: -99, fk: null };
      });
    });
  }
  // Voor de microfoon: geeft de tekst terug die in beeld komt, of null
  function zelfKiesVoor(z, x) {
    return function (audio, t) { z.keus = null; return zelfKies(x, audio, t).then(function (k) { z.keus = k; return k ? k.zin : null; }); };
  }
  function zelfKeus(z, x, k, t) {
    z.score = zelfScore(x.doel, t, x.wie); z.bijna = z.wacht = z.twijfel = z.kort = z.goed = false; z.ander = null; z.fk = null;
    var eerst = !z.res && !z.bf;
    if (k.soort === "twijfel" && eerst) { z.bf = z.wacht = z.twijfel = true; return; }
    if (k.soort === "goed" || (k.soort === "twijfel" && k.d <= 0)) { z.goed = true; if (k.zin !== x.doel) z.ander = k.zin; return; }
    z.fk = k.fk; if (eerst) z.bf = z.wacht = true;
  }
