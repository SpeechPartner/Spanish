// Ara in 3D (three.js), zachte 3D-stijl (zoals een animatiefilm): echte belichting, losse golvende veren,
// vleugels die als een mantel tegen het lijf gevouwen liggen en bij het vliegen uitvouwen (met elleboog en pols).
// Bron voor js/ara3d.js; bouwen met: NODE_PATH=/tmp/three/node_modules sh tests/bouw-ara3d.sh
// De logica (wanneer hij vliegt, springt, slaapt, kijkt ...) blijft in speels.js: dit bestand leest elk beeldje de
// attributen en klassen van #owl en tekent de vogel daarnaar. Lukt WebGL niet, dan blijft de SVG-tekening staan.
// Alles (ook de veertextuur) wordt hier met code gemaakt: geen afbeeldingen, werkt offline.
import {
  BufferGeometry, Float32BufferAttribute, CapsuleGeometry, Quaternion, MeshStandardMaterial, HemisphereLight, ACESFilmicToneMapping,
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, SphereGeometry, ConeGeometry, CylinderGeometry,
  MeshToonMaterial, MeshBasicMaterial, DataTexture, RedFormat, NearestFilter, BackSide, AmbientLight,
  DirectionalLight, MathUtils, SRGBColorSpace, CanvasTexture, RepeatWrapping,
  PlaneGeometry, InstancedMesh, Matrix4, Vector3, Color, DoubleSide, Shape, ShapeGeometry, Box3, AlwaysStencilFunc, NotEqualStencilFunc, ReplaceStencilOp, KeepStencilOp
} from "three";

// Stijl van de ara: 5 = zachte 3D met losse veren (standaard). Andere stijlen bestaan alleen nog voor testpagina's.
function stijl() { return typeof window !== "undefined" && window.ARA_STIJL != null ? window.ARA_STIJL : 5; }

var KLEUR = { rood: 0xe63946, roodpen: 0xe63946, geel: 0xffb703, blauw: 0x1d6fd1, room: 0xf4ead5, donker: 0x3a3a3a, grijs: 0x5c6470, bruin: 0x7a4a26, wit: 0xffffff, inkt: 0x1c1410, zwart: 0x26201c, groen: 0x2e9e4f, wangrood: 0xd9475a };

// Alleen voor het ontwerp: veertextuur (lichtgrijs, wordt met de kleur vermenigvuldigd)
function veerTextuur(soort) {
  var c = document.createElement("canvas"), N = 1024; c.width = c.height = N;
  var g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, N, N);
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  if (soort === "schub") {
    // kleine dekveren: rijen overlappende boogjes, punt naar beneden, steeds half verspringend
    var kol = 26, rij = 24, w = N / kol, h = N / rij;
    for (var r = -1; r <= rij; r++) for (var k = -1; k <= kol; k++) {
      var j = rnd(r * 31 + k), x = (k + (r % 2 ? 0.5 : 0) + (j - 0.5) * 0.25) * w, y = (r + (rnd(r * 17 + k * 3) - 0.5) * 0.2) * h;
      var gr = g.createLinearGradient(0, y - h * 0.3, 0, y + h * 1.05);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.6, "rgba(215,215,215," + (0.08 + 0.1 * j) + ")"); gr.addColorStop(1, "rgba(140,140,140,0.3)");
      g.beginPath(); g.ellipse(x + w / 2, y + h * 0.45, w * 0.62, h * 0.62, 0, 0, Math.PI); g.lineTo(x + w / 2 - w * 0.62, y - h * 0.3); g.lineTo(x + w / 2 + w * 0.62, y - h * 0.3); g.closePath();
      g.fillStyle = gr; g.fill();
      g.beginPath(); g.ellipse(x + w / 2, y + h * 0.45, w * 0.62, h * 0.62, 0, 0.15, Math.PI - 0.15);
      g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 1.6; g.stroke();   // licht randje: zacht, geen visschubben
      // fijne baardjes
      g.strokeStyle = "rgba(255,255,255,0.35)"; g.lineWidth = 1;
      for (var b = -2; b <= 2; b++) { g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2 + b * w * 0.16, y + h * 0.9); g.stroke(); }
    }
  } else {
    // lange slagpennen: smalle veren naast elkaar met een schacht in het midden en schuine baardjes
    var n = 14, w = N / n;
    for (var i = 0; i < n; i++) {
      var x = i * w, j = rnd(i + 7);
      var gr = g.createLinearGradient(x, 0, x + w, 0);
      gr.addColorStop(0, "rgba(110,110,110,0.55)"); gr.addColorStop(0.18, "rgba(235,235,235,0.15)"); gr.addColorStop(0.55, "rgba(255,255,255,0)"); gr.addColorStop(1, "rgba(150,150,150," + (0.3 + 0.15 * j) + ")");
      g.fillStyle = gr; g.fillRect(x, 0, w, N);
      g.strokeStyle = "rgba(255,255,255,0.55)"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(x + w * 0.5, 0); g.lineTo(x + w * 0.5, N); g.stroke();
      g.strokeStyle = "rgba(120,120,120,0.22)"; g.lineWidth = 1;
      for (var y = 0; y < N; y += 9) { g.beginPath(); g.moveTo(x + w * 0.5, y); g.lineTo(x + w * 0.08, y + 16); g.moveTo(x + w * 0.5, y); g.lineTo(x + w * 0.92, y + 16); g.stroke(); }
    }
  }
  if (soort === "groot" || soort === "dek") {
    // grote, ronde schubveren met volume (licht midden, donkere overlap), rijen half verspringend
    g.fillStyle = soort === "dek" ? "#fff" : "#fff"; g.fillRect(0, 0, N, N);
    var kol = soort === "dek" ? 10 : 14, rij = soort === "dek" ? 9 : 12, w = N / kol, h = N / rij;
    // kleurrijen voor dekveren op de vleugel: rood -> oranje -> geel -> groen (van schouder naar onder)
    var rijKl = ["#e63946", "#f0602e", "#f7932a", "#ffb703", "#ffc93a", "#9fcf3a", "#2e9e4f", "#2e9e4f", "#2e9e4f", "#2e9e4f"];
    for (var r = rij; r >= -1; r--) for (var k = -1; k <= kol; k++) {
      var j = rnd(r * 31 + k + 5), x = (k + (r % 2 ? 0.5 : 0) + (j - 0.5) * 0.12) * w, y = r * h;
      var cx = x + w / 2, cy = y + h * 0.35, rx = w * 0.6, ry = h * 0.95;
      var basis = soort === "dek" ? rijKl[Math.max(0, Math.min(rijKl.length - 1, r))] : "#ffffff";
      g.save(); g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = basis; g.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry);
      var rg = g.createRadialGradient(cx - rx * 0.2, cy - ry * 0.1, rx * 0.1, cx, cy + ry * 0.2, rx * 1.15);
      rg.addColorStop(0, "rgba(255,255,255,0.35)"); rg.addColorStop(0.55, "rgba(255,255,255,0)"); rg.addColorStop(1, "rgba(60,30,30,0.42)");
      g.fillStyle = rg; g.fillRect(cx - rx, cy - ry, 2 * rx, 2 * ry);
      // schacht en zachte baardjes
      g.strokeStyle = "rgba(255,255,255,0.25)"; g.lineWidth = 1.5; g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx, cy + ry * 0.85); g.stroke();
      if (stijl() === 3) {
        for (var b = 0; b < 26; b++) {
          var a0 = rnd(b + r * 7 + k * 13), a1 = rnd(b * 3 + r + k);
          var px = cx + (a0 - 0.5) * rx * 1.6, py = cy + (a1 - 0.3) * ry;
          g.strokeStyle = a0 > 0.5 ? "rgba(255,255,255,0.22)" : "rgba(80,30,30,0.18)"; g.lineWidth = 1.2;
          g.beginPath(); g.moveTo(px, py); g.quadraticCurveTo(px + (cx - px) * 0.15, py + h * 0.25, px + (px - cx) * 0.1, py + h * 0.5); g.stroke();
        }
      }
      g.restore();
      g.beginPath(); g.ellipse(cx, cy, rx, ry, 0, 0.1, Math.PI - 0.1); g.strokeStyle = "rgba(70,25,25,0.4)"; g.lineWidth = 2; g.stroke();
    }
  }
  if (soort === "haar") {
    // fijne veerhaartjes (kop): korte gebogen streepjes, licht en donker
    for (var i = 0; i < 9000; i++) {
      var x = rnd(i) * N, y = rnd(i + 0.5) * N, l = 10 + rnd(i * 2) * 16, d = rnd(i * 5);
      g.strokeStyle = d > 0.55 ? "rgba(255,255,255,0.28)" : "rgba(90,30,30,0.2)"; g.lineWidth = 1.3;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y + l * 0.5, x + (d - 0.5) * 6, y + l); g.stroke();
    }
  }
  if (soort === "veer1") {
    // één veer: lichte schacht in het midden, schuine baardjes, donkerder randen en punt
    var gr = g.createLinearGradient(0, 0, N, 0);
    gr.addColorStop(0, "#9a9a9a"); gr.addColorStop(0.2, "#f2f2f2"); gr.addColorStop(0.5, "#ffffff"); gr.addColorStop(0.8, "#e6e6e6"); gr.addColorStop(1, "#8a8a8a");
    g.fillStyle = gr; g.fillRect(0, 0, N, N);
    for (var y = -40; y < N; y += 14) {
      g.strokeStyle = "rgba(110,110,110,0.28)"; g.lineWidth = 3;
      g.beginPath(); g.moveTo(N / 2, y); g.quadraticCurveTo(N * 0.3, y - 30, 0, y - 70); g.moveTo(N / 2, y); g.quadraticCurveTo(N * 0.7, y - 30, N, y - 70); g.stroke();
    }
    var vg = g.createLinearGradient(0, 0, 0, N); vg.addColorStop(0, "rgba(255,255,255,0)"); vg.addColorStop(0.75, "rgba(255,255,255,0)"); vg.addColorStop(1, "rgba(60,60,60,0.35)");
    g.fillStyle = vg; g.fillRect(0, 0, N, N);
    g.strokeStyle = "rgba(255,255,255,0.85)"; g.lineWidth = 9; g.beginPath(); g.moveTo(N / 2, N); g.lineTo(N / 2, N * 0.04); g.stroke();
  }
  if (soort === "bast") {
    // schors: lange, onregelmatige groeven in de lengte van de tak
    g.fillStyle = "#fff"; g.fillRect(0, 0, N, N);
    for (var i = 0; i < 160; i++) {
      var x = rnd(i) * N, d = rnd(i + 3);
      g.strokeStyle = d > 0.6 ? "rgba(255,240,220,0.5)" : "rgba(70,40,20," + (0.25 + 0.3 * d) + ")"; g.lineWidth = 2 + 6 * rnd(i + 9);
      g.beginPath(); g.moveTo(x, 0);
      for (var y = 0; y <= N; y += 64) g.lineTo(x + Math.sin(y * 0.01 + i) * 10 * d, y);
      g.stroke();
    }
  }
  if (soort === "poot") {
    // geschubde vogelpoot: rijen kleine ronde schubjes met donkere naden
    g.fillStyle = "#fff"; g.fillRect(0, 0, N, N);
    var kol = 16, rij = 20, w = N / kol, h = N / rij;
    for (var r = 0; r <= rij; r++) for (var k = -1; k <= kol; k++) {
      var cx = (k + (r % 2 ? 0.5 : 0)) * w + w / 2, cy = r * h + h / 2;
      var rg = g.createRadialGradient(cx - w * 0.15, cy - h * 0.2, 1, cx, cy, w * 0.6);
      rg.addColorStop(0, "rgba(255,255,255,1)"); rg.addColorStop(0.7, "rgba(225,225,225,1)"); rg.addColorStop(1, "rgba(120,120,120,1)");
      g.fillStyle = rg; g.beginPath(); g.ellipse(cx, cy, w * 0.52, h * 0.55, 0, 0, Math.PI * 2); g.fill();
    }
  }
  var t = new CanvasTexture(c); t.wrapS = t.wrapT = RepeatWrapping; t.colorSpace = SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function maakVerloop() {
  var st = stijl();
  var t = st === 1 ? new DataTexture(new Uint8Array([200, 255]), 2, 1, RedFormat)
        : st >= 2 ? new DataTexture(new Uint8Array([110, 150, 185, 215, 238, 255]), 6, 1, RedFormat)
        : new DataTexture(new Uint8Array([150, 200, 235, 255]), 4, 1, RedFormat);
  t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true;
  return t;
}

// Bouwt de vogel, naar de platte tekening van de ara (grote ronde kop, grote witte oogvlek met een groot oog, grote
// kromme roomkleurige snavel, peervormig rood lijf, gele vleugel met blauwe punt, lange blauwe staart met gele streep),
// met dikke donkere randen en bijna platte kleuren. Kijkrichting: +Z (naar de kijker) bij draaiing 0; +90 graden =
// naar rechts (zijaanzicht, zoals de tekening). Getekend op schaal 2 en dan verkleind (model.scale = 0,5).
function maakVogel() {
  var verloop = maakVerloop(), mats = {}, lijnMat = new MeshBasicMaterial({ color: KLEUR.inkt, side: BackSide });
  var ST = stijl();
  if (ST >= 5) { /* poten krijgen een schubbetjes-textuur */ }
  var VEER = ST === 1 ? { roodpen: "pen", blauw: "pen", groen: "pen" }
           : ST >= 5 ? { rood: "groot", roodpen: "pen", geel: "dek", groen: "pen", blauw: "pen", kop: "schub", poot: "poot", bruin: "bast" }
           : ST >= 2 ? { rood: "groot", roodpen: "pen", geel: "dek", groen: "pen", blauw: "pen", kop: ST === 3 ? "haar" : "schub" }
           : { rood: "schub", roodpen: "pen", geel: "schub", groen: "pen", blauw: "pen" }, texs = {};
  if (ST >= 2) KLEUR.geel = 0xffffff;      // dekveren dragen hun eigen kleurrijen
  KLEUR.kop = KLEUR.rood; KLEUR.oranje = 0xf26b2a; KLEUR.poot = 0x76717a; KLEUR.klauw = 0x2b2626; KLEUR.iris = 0xb7802e; KLEUR.neus = 0x5a4a44;
  function mat(k) {
    if (mats[k]) return mats[k];
    var o = { color: KLEUR[k], gradientMap: verloop };
    if (VEER[k]) o.map = texs[VEER[k]] || (texs[VEER[k]] = veerTextuur(VEER[k]));
    if (ST >= 5) {   // zachte 3D-stijl (zoals een animatiefilm): echte belichting, geen omlijning
      delete o.gradientMap; o.roughness = (k === "inkt" ? 0.18 : k === "room" || k === "zwart" ? 0.45 : 0.72); o.metalness = 0;
      return (mats[k] = new MeshStandardMaterial(o));
    }
    return (mats[k] = new MeshToonMaterial(o));
  }
  var bol = new SphereGeometry(1, 32, 22), bolKlein = new SphereGeometry(1, 12, 8);
  function deel(geo, kleur, pos, schaal, rot, lijn) {
    var m = new Mesh(geo, mat(kleur));
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (schaal) m.scale.set(schaal[0], schaal[1], schaal[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (lijn !== 0 && ST < 5) {
      // Rand: een iets grotere, donkere binnenkant; even dik in alle richtingen (ook bij platte vormen)
      var o = new Mesh(geo, lijnMat), d = lijn || 0.15, sc = schaal || [1, 1, 1];
      o.scale.set(1 + d / sc[0], 1 + d / sc[1], 1 + d / sc[2]);
      m.add(o);
    }
    return m;
  }
  var vogel = new Group(), lijf = new Group(), model = new Group(), tak;
  var ANIM = { groepen: [], vleugels: [], veerGeo: null, veerMat: null }, soortNu = "";
  vogel.add(lijf); lijf.add(model); model.scale.setScalar(0.5);
  // Staart: lang en plat, blauw met een gele middenstreep, schuin naar achteren en omlaag
  var staart = new Group(); staart.position.set(0, 0.75, -0.65); staart.rotation.x = -Math.PI * 0.72;
  // Lang (zo lang als het lijf en kop samen), rood, met een blauwe punt
  if (ST >= 4) {
    // staart: losse golvende veren (zie veren() verderop)
  } else if (ST >= 1) {
    // losse staartveren in een smalle waaier: midden lang en rood met blauwe punt, buiten korter en blauw
    [-2, -1, 0, 1, 2].forEach(function (i) {
      var L = 3.9 - Math.abs(i) * 0.45, f = new Group(); f.rotation.z = i * 0.13; f.position.set(i * 0.12, 0, -Math.abs(i) * 0.03);
      var kl = "roodpen";
      f.add(deel(bol, kl, [0, L / 2, 0], [0.2, L / 2, 0.05], null, 0.06));
      if (kl === "roodpen") f.add(deel(bol, "blauw", [0, L * 0.86, 0.012], [0.17, L * 0.15, 0.05], null, 0.05));
      staart.add(f);
    });
  } else {
  staart.add(deel(new ConeGeometry(0.62, 3.9, 4), "roodpen", [0, 1.95, 0], [1, 1, 0.3], [0, Math.PI / 4, 0], 0.12));
  staart.add(deel(new ConeGeometry(0.34, 1.6, 4), "blauw", [0, 3.55, 0.02], [1, 1, 0.3], [0, Math.PI / 4, 0], 0.12));
  }
  model.add(staart);
  // Lijf: peervorm (onder breder), iets voorover
  model.add(deel(bol, "rood", [0, 1.2, 0.0], [0.98, 1.12, 1.05], [0.38, 0, 0]));
  model.add(ST >= 2 ? deel(bol, "rood", [0, 0.72, -0.2], [0.75, 0.85, 0.9], [0, 0, Math.PI / 2]) : deel(bol, "rood", [0, 0.72, -0.2], [0.85, 0.75, 0.9], null));   // pool opzij (geen sterpatroon)
  // Vleugels: draaipunt bij de schouder (klapperen)
  function vleugel(kant) {
    var g = new Group(); g.position.set(0.86 * kant, 1.9, 0.05);
    if (ST >= 1 && ST < 5) g.rotation.z = 0.14 * kant;   // iets van het lijf af, zodat de veren te zien zijn
    if (ST === 4) { g.rotation.order = "YXZ"; g.rotation.y = -0.5 * kant; }   // zacht: vleugels dichter langs het lijf
    if (ST >= 4) {
      // vleugel: alleen losse golvende veren (zie veren() verderop)
    } else if (ST >= 1) {
      // losse slagpennen: zes lange blauwe veren, iets uitwaaierend, elk met een eigen randje
      for (var i = 0; i < 6; i++) {
        var t = i / 5;
        g.add(deel(bol, "blauw", [0.06 * kant - 0.012 * i * kant, -1.35 - 0.35 * t, -0.72 - 0.95 * t], [0.06, 0.92 - 0.1 * Math.abs(t - 0.5), 0.14], [0.8 + 0.3 * t, 0, 0], 0.05));
      }
      // rij groene veertjes over de basis van de pennen
      for (var i = 0; i < 5; i++) {
        var t = i / 4;
        g.add(deel(bol, "groen", [0.1 * kant, -1.0 - 0.15 * t, -0.35 - 0.6 * t], [0.07, 0.36, 0.14], [0.6 + 0.2 * t, 0, 0], 0.05));
      }
    } else {
    g.add(deel(bol, "blauw", [0.07 * kant, -1.6, -1.2], [0.16, 0.85, 0.34], [0.95, 0, 0]));   // lange slagpennen
    g.add(deel(bol, "groen", [0.09 * kant, -1.1, -0.62], [0.18, 0.3, 0.52], [0.7, 0, 0], 0.08));  // groene randjes
    }
    if (ST === 4) g.add(deel(bol, "rood", [0.06 * kant, -0.45, -0.1], [0.16, 0.55, 0.45], [0.6, 0, 0]));   // schouder onder de veren
    else if (ST < 5) g.add(deel(bol, "geel", [0.1 * kant, -0.6, -0.25], [0.21, 0.72, 0.62], [0.6, 0, 0]));          // gele band
    model.add(g); return g;
  }
  var vL = vleugel(1), vR = vleugel(-1);
  // Pootjes (grijs, om de tak)
  if (ST >= 5) {
    // echte papegaaienpootjes: kort geschubd loopbeen, vier tenen (twee naar voren, twee naar achteren) om de tak, donkere nageltjes
    var Y = new Vector3(0, 1, 0);
    function stuk(p0, p1, r, kl) {
      var d = p1.clone().sub(p0), L = d.length();
      var m = new Mesh(new CapsuleGeometry(r, Math.max(0.001, L), 3, 8), mat(kl));
      m.position.copy(p0).add(p1).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Y, d.normalize());
      poten.add(m); return m;
    }
    var heup = new Group(), poten = new Group(); heup.position.set(0, 0.48, 0.1); poten.position.set(0, -0.48, -0.1);
    heup.add(poten); model.add(heup); ANIM.heup = heup;
    var TC = new Vector3(0, -0.04, 0.14), TR = 0.18;        // tak (in modelmaten)
    [0.3, -0.3].forEach(function (x) {
      stuk(new Vector3(x, 0.45, 0.1), new Vector3(x, 0.2, 0.15), 0.12, "poot");             // loopbeen
      [[0.09, 1, 1.95], [-0.08, 1, 1.8], [0.1, -1, -1.6], [-0.09, -1, -1.45]].forEach(function (t) {
        var R = TR + 0.1, pts = [];
        for (var i = 0; i <= 4; i++) {
          var a = t[2] * i / 4;                                      // van boven op de tak naar voren/achteren eromheen
          pts.push(new Vector3(x + t[0] * (0.4 + i * 0.15), TC.y + R * Math.cos(a), TC.z + R * Math.sin(a)));
        }
        pts[0] = new Vector3(x + t[0] * 0.3, 0.2, 0.15);
        for (var i = 0; i < 4; i++) stuk(pts[i], pts[i + 1], 0.09 - i * 0.012, "poot");
        // nageltje: kromme donkere punt in het verlengde van de teen
        var eind = pts[4], dir = pts[4].clone().sub(pts[3]).normalize();
        var nagel = new Mesh(new ConeGeometry(0.05, 0.2, 10), mat("klauw"));
        nagel.position.copy(eind).add(dir.clone().multiplyScalar(0.07)); nagel.quaternion.setFromUnitVectors(Y, dir);
        poten.add(nagel);
      });
    });
  } else
  [0.32, -0.32].forEach(function (x) { model.add(deel(new CylinderGeometry(0.1, 0.1, 0.5, 8), "grijs", [x, 0.2, 0.2], null, [0.35, 0, 0], 0.08)); });
  // Kop: groot en rond, draaipunt bij de nek
  var kop = new Group(); kop.position.set(0, 2.05, 0.55);
  kop.add(deel(bol, ST >= 2 ? "kop" : "rood", [0, 0.8, 0.2], [1.3, 1.3, 1.3]));
  if (ST === 3 && false) {
    // kuif: puntige veertjes die van boven op de kop naar achteren en opzij strijken
    for (var n = 0; n < 11; n++) {
      var t = n / 10 - 0.5, hx = t * 1.3; if (n % 2) continue;
      kop.add(deel(new ConeGeometry(0.32, 1.25, 12), n % 3 === 1 ? "oranje" : "rood", [hx * 0.9, 2.05 - Math.abs(t) * 0.5, -0.05 - Math.abs(t) * 0.2], [1, 1, 0.4], [-0.45, 0, -t * 1.7], 0.06));
    }
  }
  var ogen = [];
  [1, -1].forEach(function (k) {
    // Grote witte oogvlek met een groot oog en een glimlichtje, aan beide kanten van de kop
    kop.add(deel(bol, "wit", [0.78 * k, 0.86, 0.88], [0.3, 0.72, 0.64], [0, -0.75 * k, 0], 0.1));
    // Fijne rode streepjes op de witte wang, onder het oog
    var wang = new Group(); wang.position.set(0.78 * k, 0.86, 0.88); wang.rotation.y = -0.75 * k;
    [[-0.2, 0.08], [-0.38, 0.02], [-0.55, -0.06]].forEach(function (q) {
      wang.add(deel(ST >= 5 ? bolKlein : bol, "wangrood", [0.3 * k, q[0], q[1]], [0.03, 0.04, 0.36], [0.2, 0, 0], 0));
    });
    kop.add(wang);
    var oog = new Group(); oog.position.set(1.0 * k, 0.95, 1.1); oog.rotation.y = 0.8 * k;
    if (ST >= 5) {
      // groot cartoonoog, maar opgebouwd als een echt oog: donkere rand, warme iris, pupil, glanzend lichtje
      // zwart oog zoals in de app, maar glanzend: groot lichtje linksboven, klein lichtje rechtsonder
      oog.add(deel(bol, "inkt", [0, 0, 0], [0.3, 0.33, 0.12], null, 0));
      oog.add(deel(bolKlein, "wit", [0.05 * k, 0.12, 0.1], [0.095, 0.095, 0.05], null, 0));
      oog.add(deel(bolKlein, "wit", [-0.07 * k, -0.11, 0.1], [0.035, 0.035, 0.02], null, 0));
    } else {
    oog.add(deel(bol, "inkt", [0, 0, 0], [0.3, 0.33, 0.12], null, 0));
    oog.add(deel(bol, "wit", [0.04 * k, 0.12, 0.1], [0.1, 0.1, 0.05], null, 0));
    }
    kop.add(oog); ogen.push(oog);
  });
  // Snavel: grote kromme bovensnavel (room) met haak naar beneden, donkere ondersnavel
  kop.add(deel(bol, "zwart", [0, 0.22, 1.38], [0.42, 0.36, 0.48], null, 0.12));                       // ondersnavel
  kop.add(deel(bol, "room", [0, 0.98, 1.45], [0.52, 0.6, 0.72], [0.35, 0, 0], 0.12));                   // bovensnavel: wortel
  if (ST >= 5) [1, -1].forEach(function (k) { kop.add(deel(bolKlein, "neus", [0.17 * k, 1.47, 1.58], [0.055, 0.035, 0.03], [0.5, 0.3 * k, 0], 0)); });   // neusgaatjes
  kop.add(deel(bol, "room", [0, 0.62, 1.92], [0.38, 0.5, 0.46], [0.7, 0, 0], 0.12));                    // bocht naar voren
  kop.add(deel(new ConeGeometry(0.3, 0.85, 16), "room", [0, 0.1, 1.98], [1, 1, 0.9], [-2.8, 0, 0], 0.12)); // haak omlaag en iets terug
  model.add(kop);
  // Tak (in de koptekst; tijdens het vliegen weg)
  // (hoort bij de vogel-groep, niet bij het lijf: draait niet mee en blijft zichtbaar als de vogel nog weg is)
  tak = deel(new CylinderGeometry(0.09, 0.09, 2.3, 10), "bruin", [0, -0.02, 0.07], [1, 1, 1], [0, 0, Math.PI / 2], 0.05);
  vogel.add(tak);
  if (ST >= 4) veren();
  // ---------- losse, golvende veren: één gebogen veervorm, vele keren herhaald (InstancedMesh: één tekenopdracht per groep)
  function veerGeo(rand, krul, rond) {
    krul = krul === undefined ? 1 : krul;
    var g = ST >= 5 ? new PlaneGeometry(1, 1, 3, 12) : new PlaneGeometry(1, 1, 6, 20), p = g.attributes.position;   // zacht: minder driehoeken per veer (zuinig)
    for (var i = 0; i < p.count; i++) {
      var u = p.getX(i), t = p.getY(i) + 0.5;
      var tt = rand ? -0.035 + t * 1.07 : t;
      var w = (rond ? Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.1 + tt * 0.9)), 0.32) : Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.06 + tt * 0.94)), 0.55) * (1 - 0.3 * tt)) + (rand ? 0.16 : 0);
      var golf = 0.07 * Math.sin(tt * Math.PI * 2.0);               // S-golf opzij
      p.setXYZ(i, u * w + golf * krul, tt, krul * (0.22 * tt * tt + 0.05 * Math.sin(tt * Math.PI * 2)) - 0.08 * u * u);   // krul naar buiten, iets hol
    }
    g.computeVertexNormals(); return g;
  }
  function rnd(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
  function veren() {
    var geo = veerGeo(false), geoR = veerGeo(true), geoP = veerGeo(false, 0.25), geoPR = veerGeo(true, 0.25), geoD = veerGeo(false, 0.12, true), geoDR = veerGeo(true, 0.12, true), tex = veerTextuur("veer1");
    ANIM.veerGeo = geoP;
    var vMat = ST >= 5 ? new MeshStandardMaterial({ color: 0xffffff, map: tex, roughness: 0.62, metalness: 0, side: DoubleSide })
                       : new MeshToonMaterial({ color: 0xffffff, map: tex, gradientMap: verloop, side: DoubleSide });
    var rMat = new MeshBasicMaterial({ color: KLEUR.inkt, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 6 });
    var KL = { dblauw: 0x1858b0, rood: 0xe63946, oranje: 0xf26b2a, geel: 0xffb703, groen: 0x2e9e4f, blauw: 0x1d6fd1, lgeel: 0xffc93a };
    function groep(ouder, lijst, plat) {
      var a = new InstancedMesh(plat === "dek" ? geoD : plat ? geoP : geo, vMat, lijst.length), b = new InstancedMesh(plat === "dek" ? geoDR : plat ? geoPR : geoR, rMat, lijst.length), m = new Matrix4(), c = new Color();
      lijst.forEach(function (v, i) {
        var y = v.dir.clone().normalize(), x = new Vector3().crossVectors(y, v.nrm).normalize(), z = new Vector3().crossVectors(x, y);
        m.makeBasis(x.multiplyScalar(v.B), y.multiplyScalar(v.L), z.multiplyScalar(v.L * 0.7)); m.setPosition(v.pos);
        a.setMatrixAt(i, m); b.setMatrixAt(i, m); a.setColorAt(i, c.set(KL[v.kl]));
      });
      if (ST < 5) ouder.add(b);      // zachte stijl: geen donker randje om elke veer
      ANIM.veerMat = vMat;
      ouder.add(a);
      ANIM.groepen.push({ mesh: a, lijst: lijst.map(function (v) { return { pos: v.pos.clone(), dir: v.dir.clone().normalize(), nrm: v.nrm.clone().normalize(), L: v.L, B: v.B, sp: v.sp }; }), soort: soortNu });
      return a;
    }
    var V = function (x, y, z) { return new Vector3(x, y, z); };
    function raak(dir, nrm, uit) { var n = nrm.clone().normalize(); return dir.clone().sub(n.clone().multiplyScalar(dir.dot(n))).normalize().add(n.multiplyScalar(uit || 0)); }   // langs het oppervlak, iets naar buiten
    // vleugels: rijen dekveren (rood, oranje, geel), groene rij, lange blauwe slagpennen
    if (ST >= 5) [vL, vR].forEach(function (g, n) {
      // Gevouwen vleugel als een mantel tegen de flank (zoals bij een echte ara van voren): het oppervlak volgt de
      // ronding van het lijf, met alleen bij de schouder een zachte bolling. Rood bij de schouder, dan een smalle gele
      // en groene band, daaronder de blauwe slagpennen die achter langs het lijf naar de punt boven de staart lopen.
      var k = n === 0 ? 1 : -1, G0 = V(0.86 * k, 1.9, 0.05);
      function binnen(p) {                       // ligt p binnen het lijf (twee ellipsoïden, zoals hierboven gebouwd)?
        var y = p.y - 1.2, z = p.z, c = Math.cos(0.38), s_ = Math.sin(0.38);
        var ly = y * c + z * s_, lz = -y * s_ + z * c;
        if ((p.x / 0.98) * (p.x / 0.98) + (ly / 1.12) * (ly / 1.12) + (lz / 1.05) * (lz / 1.05) <= 1) return true;
        var y2 = p.y - 0.72, z2 = p.z + 0.2;
        return (p.x / 0.85) * (p.x / 0.85) + (y2 / 0.75) * (y2 / 0.75) + (z2 / 0.9) * (z2 / 0.9) <= 1;
      }
      var A0 = V(0, 2.05, 0.05), A1 = V(0, -1.05, -0.95);   // punt loopt tot onder het lijf door, langs de staart
      function as(f) { return A0.clone().lerp(A1, f); }
      function straal(A, dir) { if (!binnen(A)) return 0; for (var r = 0; r < 2.5; r += 0.01) if (!binnen(A.clone().addScaledVector(dir, r))) return r; return 2.5; }
      var MID = 1.7, HW = 1.0;                     // midden van de vleugel (hoek vanaf voren, in radialen) en halve breedte
      function breedte(f) { return HW * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(Math.min(1, f), 0.7))), 0.7); }
      function opp(f, q, uit) {                      // punt op de vleugelmantel: f van schouder (0) naar punt (1), q van voor (-1) naar achter (+1)
        var A = as(f), phi = MID + q * breedte(f) * (1 - 0.25 * f) - 0.25 * f;
        var dir = V(k * Math.sin(phi), 0.1 - 0.5 * f, Math.cos(phi)).normalize();
        var r = straal(A, dir);
        var rStaart = 0.42 * (1 - f) + 0.1;             // onder het lijf: smaller toelopen naar de punt
        if (r < rStaart) r = Math.max(r, rStaart * Math.min(1, (f - 0.5) / 0.15 + 0.5));
        var bol = 0.14 * Math.exp(-Math.pow((f - 0.08) / 0.1, 2)) * (1 - q * q);   // alleen bij de schouder een bolling
        var dik = 0.045 + bol;
        return { p: A.clone().addScaledVector(dir, r + dik + (uit || 0)).sub(G0), n: dir };
      }
      // massieve mantel onder de veren, in dezelfde kleurrijen
      var NF = 40, NQ = 22, pos = [], kl = [], idx = [], cc = new Color();
      var stops = [[0, 0xe63946], [0.2, 0xe63946], [0.225, 0xffb703], [0.255, 0x2e9e4f], [0.29, 0x2e9e4f], [0.31, 0x1d6fd1], [1, 0x1858b0]];
      function kleurBij(f) { for (var j = 0; j < stops.length - 1; j++) if (f <= stops[j + 1][0]) return cc.set(stops[j][1]).lerp(new Color(stops[j + 1][1]), (f - stops[j][0]) / (stops[j + 1][0] - stops[j][0])); return cc.set(stops[stops.length - 1][1]); }
      for (var a = 0; a <= NF; a++) for (var b = 0; b <= NQ; b++) {
        var f = a / NF, q = b / NQ * 2 - 1, P = opp(f, q, 0);
        pos.push(P.p.x, P.p.y, P.p.z); kleurBij(f); kl.push(cc.r, cc.g, cc.b);
      }
      for (var a = 0; a < NF; a++) for (var b = 0; b < NQ; b++) {
        var i0 = a * (NQ + 1) + b, i1 = i0 + 1, i2 = i0 + NQ + 1, i3 = i2 + 1;
        if (k > 0) idx.push(i0, i2, i1, i1, i2, i3); else idx.push(i0, i1, i2, i1, i3, i2);
      }
      var mg = new BufferGeometry(); mg.setAttribute("position", new Float32BufferAttribute(pos, 3)); mg.setAttribute("color", new Float32BufferAttribute(kl, 3));
      mg.setIndex(idx); mg.computeVertexNormals();
      var mMesh = new Mesh(mg, new MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0, side: DoubleSide }));
      g.add(mMesh);
      // Uitgevouwen vleugel (vliegen): plat en zijwaarts, de lange as (schouder -> punt) wordt de spanwijdte.
      // Voorrand rood, dan oranje, geel, groen, en aan de achterrand de blauwe slagpennen (zoals bij een vliegende ara).
      // Aanhechting: de vleugelwortel ligt precies langs de draaias van de vleugelslag (van voor naar achter door de
      // schouder) en begint iets in het lijf. Zo blijft de vleugel vast aan het lijf, hoe ver hij ook omhoog of omlaag gaat.
      // Pas naar de punt toe kantelt de vleugel (bovenkant zichtbaar, ook van voren).
      var EX = V(k, 0.06, -0.08).normalize(), EB = V(0, -0.5, -1).normalize(), UP = new Vector3().crossVectors(EX, EB).multiplyScalar(k).normalize(), LS = 2.75;
      function glad(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }
      function ebBij(s) { return V(0, -0.02 - 0.75 * glad(s / 0.55), -1).normalize(); }
      function upBij(s) { return new Vector3().crossVectors(EX, ebBij(s)).multiplyScalar(k).normalize(); }
      function koorde(s) {                       // wortel smal (past langs de flank), midden breed, punt afgerond
        var b = 1.05 + 1.0 * Math.sin(Math.PI * Math.min(1, s / 0.85)) * (1 - 0.25 * s);
        return b * Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, s - 0.75) / 0.27, 2))) + 0.05;
      }
      // Anatomische voorrand (zoals het vogelskelet): schouder -> elleboog (dicht bij het lijf, iets naar achteren)
      // -> pols (naar voren en naar buiten, met het duimpje) -> punt (de hand met slagpennen, naar achteren).
      // [x langs de spanwijdte, naar voren]; tussen de punten een vloeiende (Catmull-Rom) lijn.
      var VR = [[-0.3, 0.0], [-0.3, 0.0], [0.5, -0.14], [1.8, 0.34], [2.6, 0.04], [3.2, -0.8], [3.2, -0.8]];   // spanwijdte ongeveer drie keer de lijflengte, zoals bij een ara
      var VS = [0, 0, 0.2, 0.55, 0.78, 1, 1];        // waar op de spanwijdte (s) elk punt ligt
      // Gebogen vleugel (opwaartse slag): elleboog en pols buigen, de hand zwaait naar achteren en de vleugel wordt korter
      var VR2 = [[-0.3, 0.0], [-0.3, 0.0], [0.45, -0.22], [1.45, 0.12], [1.95, -0.4], [2.3, -1.45], [2.3, -1.45]], VRnu = VR;
      function voorrand(s) {
        var i = 1; while (i < VS.length - 3 && s > VS[i + 1]) i++;
        var t = Math.max(0, Math.min(1, (s - VS[i]) / Math.max(1e-6, VS[i + 1] - VS[i]))), p0 = VRnu[i - 1], p1 = VRnu[i], p2 = VRnu[i + 1], p3 = VRnu[i + 2];
        function cr(a, b, c2, d2) { return 0.5 * (2 * b + (-a + c2) * t + (2 * a - 5 * b + 4 * c2 - d2) * t * t + (-a + 3 * b - 3 * c2 + d2) * t * t * t); }
        return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
      }
      function gauss(x, m, b) { return Math.exp(-Math.pow((x - m) / b, 2)); }
      function uitP(s, c) {
        var v = voorrand(s), eb = ebBij(s);
        // achterrand: de pennen eindigen op een rustige, licht gebogen lijn; koorde = afstand voorrand -> achterrand
        var achter = v[1] * 0.35 - (0.95 + 0.9 * Math.sin(Math.PI * Math.min(1, s / 0.9))) * (s < 0.05 ? 0.85 + 3 * s : 1) * (VRnu === VR2 ? 0.85 : 1);
        if (s > 0.8) achter = achter * (1 - 0.5 * glad((s - 0.8) / 0.2)) + v[1] * glad((s - 0.8) / 0.2) * 0.5;
        var kd = Math.max(0.06, v[1] - achter);
        // ronding van de voorrand (de huidplooi tussen schouder en pols), dikker bij elleboog en pols
        var rond = (0.06 + 0.07 * gauss(s, 0.2, 0.1) + 0.1 * gauss(s, 0.55, 0.09)) * Math.exp(-c / 0.18) + 0.06 * Math.sin(Math.PI * Math.min(1, c)) * (1 - s);
        return EX.clone().multiplyScalar(v[0]).add(eb.clone().multiplyScalar(-v[1] + c * kd)).add(upBij(s).multiplyScalar(rond));
      }
      function beide(fn) { VRnu = VR; var a1 = fn(); VRnu = VR2; var a2 = fn(); VRnu = VR; a1.sp2 = a2; return a1; }
      function richtingUit(s, c, buiten) { var a1 = uitP(s, Math.max(0, c - 0.05)), a2 = uitP(s, Math.min(1, c + 0.05)); return a2.sub(a1).normalize().add(EX.clone().multiplyScalar(buiten)).normalize(); }
      function koordeUit(s) { var v = voorrand(s); return Math.max(0.06, v[1] + (0.95 + 0.9 * Math.sin(Math.PI * Math.min(1, s / 0.9)))); }
      function cVanF(f) { return f <= 0.29 ? f / 0.29 * 0.5 : 0.5 + (f - 0.29) / 0.71 * 0.5; }
      function sVanQ(q) { return Math.min(0.98, Math.max(0.02, (q + 1) / 2)); }
      function richting(f, q) { var a = opp(Math.max(0, f - 0.02), q, 0).p, b = opp(Math.min(1, f + 0.02), q, 0).p; return b.sub(a).normalize(); }
      // dekveren: plat tegen de mantel, in rijen als dakpannen
      var L = [];
      var rijen = [[0.035, "rood", 0.32, 0.34], [0.075, "rood", 0.34, 0.34], [0.115, "rood", 0.36, 0.35], [0.155, "rood", 0.38, 0.35], [0.195, "oranje", 0.34, 0.34], [0.228, "geel", 0.36, 0.34], [0.262, "groen", 0.4, 0.34]];
      rijen.forEach(function (r, ri) {
        var aantal = Math.max(3, Math.round(breedte(r[0] + 0.03) * 2 * 1.25 / (r[3] * 0.8)));
        for (var i = 0; i < aantal; i++) {
          var h1 = rnd(ri * 13 + i * 7 + n * 31), h2 = rnd(ri * 5 + i * 11 + n * 17 + 3), h3 = rnd(ri * 3 + i * 19 + n * 7 + 9);
          var q = ((i + 0.5) / aantal * 2 - 1) * 0.92 + (ri % 2 ? 0.05 : -0.05) + (h1 - 0.5) * 0.06, f = r[0] + 0.03 * q * q + (h2 - 0.5) * 0.012;
          var P = opp(f, q, 0.012 + (0.36 - r[0]) * 0.09 + (h3 - 0.5) * 0.003);   // hogere rij ligt over de lagere (dakpannen)
          var cs = 0.04 + ri * 0.068, ss = sVanQ(q);
          L.push({ pos: P.p, dir: richting(f, q), nrm: P.n, L: r[2] * (0.9 + 0.2 * h3), B: r[3] * (0.92 + 0.16 * h1), kl: r[1],
                   sp: beide(function () { return { pos: uitP(ss, cs).add(upBij(ss).multiplyScalar(0.02 + (7 - ri) * 0.012)), dir: richtingUit(ss, cs, 0.25 * ss), nrm: upBij(ss), L: r[2] * (0.85 + 0.25 * ss) * 1.15 }; }) });
        }
      });
      soortNu = "dek"; groep(g, L.reverse(), "dek");
      // slagpennen: plat tegen de mantel, over elkaar, samen naar de punt
      var Pn = [];
      for (var j = 0; j < 15; j++) {
        var t = j / 14, tussen = j % 2, q = (t * 2 - 1) * 0.9, f = 0.29 + 0.03 * q * q;
        var P = opp(f, q, tussen ? 0.004 : 0.01), tip = opp(0.985, q * 0.15, 0.012).p;
        var dir = tip.clone().sub(P.p), len = dir.length() + 0.1;
        var ps = sVanQ(q), kd = koordeUit(ps);
        Pn.push({ pos: P.p, dir: dir, nrm: P.n, L: len * (tussen ? 0.96 : 1), B: 0.32 - 0.03 * Math.abs(q), kl: q > 0.2 ? "dblauw" : "blauw",
                  sp: beide(function () { var kd2 = koordeUit(ps); return { pos: uitP(ps, 0.45).add(upBij(ps).multiplyScalar(tussen ? 0.005 : 0.015)), dir: richtingUit(ps, 0.45, 0.55 * ps * ps), nrm: upBij(ps), L: kd2 * 0.62 + 0.25 }; }) });
      }
      soortNu = "pen"; groep(g, Pn.reverse(), true);
      var spr = new Float32Array(pos.length);
      for (var a2 = 0; a2 <= NF; a2++) for (var b2 = 0; b2 <= NQ; b2++) {
        var f2 = a2 / NF, q2 = b2 / NQ * 2 - 1, P2 = uitP(sVanQ(q2), cVanF(f2)), ii = (a2 * (NQ + 1) + b2) * 3;
        spr[ii] = P2.x; spr[ii + 1] = P2.y; spr[ii + 2] = P2.z;
      }
      var spr2 = new Float32Array(pos.length); VRnu = VR2;
      for (var a3 = 0; a3 <= NF; a3++) for (var b3 = 0; b3 <= NQ; b3++) {
        var P3 = uitP(sVanQ(b3 / NQ * 2 - 1), cVanF(a3 / NF)), i3 = (a3 * (NQ + 1) + b3) * 3;
        spr2[i3] = P3.x; spr2[i3 + 1] = P3.y; spr2[i3 + 2] = P3.z;
      }
      VRnu = VR;
      ANIM.vleugels.push({ mesh: mMesh, fold: new Float32Array(pos), spr: spr, spr2: spr2, k: k });
    });
    else [vL, vR].forEach(function (g, n) {
      var k = n === 0 ? 1 : -1, d = V(0, -0.78, -0.62).normalize(), sp = V(0, -0.62, 0.78).normalize(), L = [];
      var rijen = [[5, 0.46, 0.26, "rood", 0.26, 0.0], [6, 0.52, 0.25, "oranje", 0.23, 0.2], [6, 0.6, 0.24, "geel", 0.2, 0.42], [6, 0.72, 0.23, "groen", 0.17, 0.66], [7, 1.6, 0.22, "blauw", 0.12, 0.78]];
      rijen.forEach(function (r) {
        for (var i = 0; i < r[0]; i++) {
          var s = (i / (r[0] - 1) - 0.5) * 0.62;
          var pos = V(r[4] * k, -0.22, 0.12).add(d.clone().multiplyScalar(r[5])).add(sp.clone().multiplyScalar(s));
          var dir = d.clone().add(sp.clone().multiplyScalar(s * 0.35));
          L.push({ pos: pos, dir: dir, nrm: V(k, 0, 0), L: r[1] * (1 + 0.05 * Math.sin(i * 2.3)), B: r[2], kl: r[3] });
        }
      });
      groep(g, L.reverse());      // achterste rij eerst
    });
    // staart: lange rode veren in een smalle waaier, met blauwe punten
    var T = [];
    for (var i = -3; i <= 3; i++) {
      var wa = ST >= 5 ? 0.045 : 0.085;   // zacht: smalle, getrapte staart (midden het langst), zoals bij een zittende ara
      var dir = V(Math.sin(i * wa), 1, 0), Ls = 3.9 - Math.abs(i) * (ST >= 5 ? 0.38 : 0.32), b0 = V(i * (ST >= 5 ? 0.06 : 0.08), 0.05, -Math.abs(i) * 0.015);
      T.push({ pos: b0, dir: dir, nrm: V(0, 0, 1), L: ST >= 5 ? Ls * 0.62 : Ls, B: 0.36, kl: "rood" });
      var bs = ST >= 5 ? 0.56 : 0.64;
      T.push({ pos: b0.clone().add(dir.clone().normalize().multiplyScalar(Ls * bs)).add(V(0, 0, 0.03)), dir: dir, nrm: V(0, 0, 1), L: Ls * (1 - bs), B: ST >= 5 ? 0.3 : 0.27, kl: "blauw" });
    }
    if (ST >= 5) {
      // massieve kern onder de staartveren: van opzij geen losse sprieten maar een dichte staart
      var sg = new SphereGeometry(1, 16, 30), spp = sg.attributes.position, sk = [], scc = new Color();
      for (var i = 0; i < spp.count; i++) {
        var x = spp.getX(i), y = spp.getY(i), z = spp.getZ(i), f = (y + 1) / 2;          // f: 0 = basis, 1 = punt
        var br = 0.3 * Math.pow(Math.sin(Math.PI * Math.min(0.999, 0.12 + f * 0.85)), 0.7), dk = 0.11 * (1 - 0.5 * f);
        spp.setXYZ(i, x * br, 0.1 + f * 3.45, z * dk + dk + 0.045);   // achter de veren (gezien van voren/onder)
        scc.set(f < 0.72 ? 0xe63946 : 0x1d6fd1);   // overgang valt onder de blauwe veerpunten
        sk.push(scc.r, scc.g, scc.b);
      }
      sg.setAttribute("color", new Float32BufferAttribute(sk, 3)); sg.computeVertexNormals();
      // Scherpe overgang rood/blauw: per driehoek één kleur (anders mengen de kleuren tot een paarse band).
      // Eerst de normalen (glad), dan los per driehoek; de normalen gaan mee, dus het blijft glad belicht.
      sg = sg.toNonIndexed();
      var sp2 = sg.attributes.position, sc2 = sg.attributes.color;
      for (var t3 = 0; t3 < sp2.count; t3 += 3) {
        var fm = (Math.min(sp2.getY(t3), sp2.getY(t3 + 1), sp2.getY(t3 + 2)) - 0.1) / 3.45;   // onderste hoek: hele rij één kleur, rechte rand
        scc.set(fm < 0.72 ? 0xe63946 : 0x1d6fd1);
        for (var u3 = 0; u3 < 3; u3++) sc2.setXYZ(t3 + u3, scc.r, scc.g, scc.b);
      }
      staart.add(new Mesh(sg, new MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0 })));
    }
    soortNu = "staart"; groep(staart, T, ST >= 5);   // zacht: vlakke staartveren (geen sprieten van opzij)
    // kuif en nek: korte veren die van boven op de kop naar achteren strijken en uitkrullen
    var K = [], C = V(0, 0.8, 0.2);
    for (var r = 0; r < 3; r++) for (var i = -2; i <= 2; i++) {
      var th = 0.35 + r * 0.5, ph = i * 0.32;
      var nrm = V(Math.sin(ph) * Math.sin(th), Math.cos(th), -Math.cos(ph) * Math.sin(th)).normalize();
      var pos = C.clone().add(nrm.clone().multiplyScalar(1.24));
      var dir = raak(V(Math.sin(ph) * 0.3, -0.2, -1), nrm, 0.07);   // plat op de kop: van achteren geen donkere onderkant die uitsteekt
      K.push({ pos: pos, dir: dir, nrm: nrm, L: 0.8 - r * 0.1, B: 0.5, kl: "rood" });   // geheel rood: geen oranje vlekken op de achterkant van de kop
    }
    soortNu = "kuif"; ANIM.kuif = groep(kop, K);
    // halskraag: losse veren rond de hals die over het lijf vallen
    var H = [];
    for (var i = 0; i < 16; i++) {
      var a = i / 16 * Math.PI * 2, out = V(Math.sin(a), 0, Math.cos(a));
      if (out.z > 0.75) continue;                       // voorkant vrij (snavel)
      H.push({ pos: V(0, 2.4, 0.12).add(out.clone().multiplyScalar(ST >= 5 ? 0.82 : 0.92)), dir: raak(V(0, -1, 0), out, ST >= 5 ? 0.02 : 0.12), nrm: out, L: 0.6, B: 0.46, kl: "rood" });
    }
    soortNu = "kraag"; groep(model, H);
    if (ST >= 5) {
      // "broekje": kleine veertjes die over de bovenkant van de pootjes vallen
      var Pv = [];
      [0.3, -0.3].forEach(function (x) { for (var i = -1; i <= 1; i++) Pv.push({ pos: V(x + i * 0.09, 0.62, 0.32 - Math.abs(i) * 0.04), dir: V(i * 0.15, -1, 0.35), nrm: V(i * 0.3, 0.2, 1), L: 0.36, B: 0.26, kl: "rood" }); });
      soortNu = "broek"; groep(model, Pv);
    }
  }
  return { vogel: vogel, lijf: lijf, kop: kop, vL: vL, vR: vR, ogen: ogen, tak: tak, staart: staart, model: model, anim: ST >= 5 ? ANIM : null };
}

function maakScene(canvas, pixels) {
  var r = new WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "low-power", stencil: true });   // stencil: voor achter het logo
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, stijl() >= 5 && pixels <= 120 ? 2 : 3));
  r.setSize(pixels, pixels, false);
  r.outputColorSpace = SRGBColorSpace;
  var sc = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.35, 11.0); cam.lookAt(0, 1.2, 0);
  if (stijl() >= 5) {
    // filmische belichting: zacht hemellicht, warm hoofdlicht linksboven-voor, koel randlicht van achteren
    r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
    sc.add(new HemisphereLight(0xfff3e6, 0x5a4a66, 1.6));
    sc.add(new AmbientLight(0xffffff, 0.35));
    var hoofd = new DirectionalLight(0xfff0dd, 3.2); hoofd.position.set(-3, 5, 6); sc.add(hoofd);
    var vul = new DirectionalLight(0xdfe8ff, 0.9); vul.position.set(4, 1, 4); sc.add(vul);
    var rand = new DirectionalLight(0xbfe0ff, 2.4); rand.position.set(2, 3, -6); sc.add(rand);
  } else {
  sc.add(new AmbientLight(0xffffff, 2.2));
  var zon = new DirectionalLight(0xffffff, 1.4); zon.position.set(2, 4, 5); sc.add(zon);
  }
  var v = maakVogel(); sc.add(v.vogel);
  return { r: r, sc: sc, cam: cam, v: v };
}

var D2R = Math.PI / 180;
// Veren laten bewegen: opzetten (schrikken, slapen), pennen uitwaaieren (vliegen), pootjes intrekken, licht wiegen in rust.
// Matrices worden alleen opnieuw gezet als de stand echt verandert (zuinig op de telefoon).
var _m = new Matrix4(), _x = new Vector3(), _y = new Vector3(), _z = new Vector3(), _d = new Vector3(), _p = new Vector3(), _q = new Quaternion();
var OPZET = { dek: 0.55, pen: 0.12, staart: 0.08, kuif: 1.3, kraag: 0.9, broek: 0.7 };
var _d2 = new Vector3(), _n2 = new Vector3(), _t1 = new Vector3(), _t2 = new Vector3(), _t3 = new Vector3();
function zetVeren(A, opzet, waaier, uit, buig) {
  uit = uit || 0; buig = buig || 0;
  A.groepen.forEach(function (g) {
    var k = OPZET[g.soort] || 0, n = g.lijst.length, mid = (n - 1) / 2, heeftUit = g.lijst[0] && g.lijst[0].sp;
    var stil = k * opzet < 0.001 && !(g.soort === "pen" && waaier > 0.001) && !(heeftUit && uit > 0.001);
    if (stil && g.rust) return;
    g.lijst.forEach(function (v, i) {
      var pos = v.pos, dir = v.dir, nrm = v.nrm, L = v.L;
      if (v.sp && uit > 0) {
        var b = v.sp.sp2 && buig > 0 ? buig : 0, s2 = v.sp.sp2 || v.sp;
        _t1.copy(v.sp.pos).lerp(s2.pos, b); _t2.copy(v.sp.dir).lerp(s2.dir, b); _t3.copy(v.sp.nrm).lerp(s2.nrm, b);
        _p.copy(v.pos).lerp(_t1, uit); _d2.copy(v.dir).lerp(_t2, uit).normalize(); _n2.copy(v.nrm).lerp(_t3, uit).normalize();
        pos = _p.clone(); dir = _d2; nrm = _n2; L = v.L + (v.sp.L + (s2.L - v.sp.L) * b - v.L) * uit;
      }
      _d.copy(dir).addScaledVector(nrm, 0.95 * k * opzet).normalize();
      if (g.soort === "pen" && waaier) { _q.setFromAxisAngle(nrm, (i - mid) * 0.06 * waaier * (1 - uit)); _d.applyQuaternion(_q); }
      _p.copy(pos).addScaledVector(nrm, 0.06 * k * opzet);
      _y.copy(_d); _x.crossVectors(_y, nrm).normalize(); _z.crossVectors(_x, _y);
      _m.makeBasis(_x.multiplyScalar(v.B), _y.multiplyScalar(L * (g.soort === "pen" ? 1 + 0.12 * waaier * (1 - uit) : 1)), _z.multiplyScalar(L * 0.7)); _m.setPosition(_p);
      g.mesh.setMatrixAt(i, _m);
    });
    g.mesh.instanceMatrix.needsUpdate = true; g.rust = stil;
  });
  // de dichte laag onder de veren vouwt mee
  A.vleugels.forEach(function (w) {
    if (w.uit === uit && w.buig === buig) return; w.uit = uit; w.buig = buig;
    var p = w.mesh.geometry.attributes.position, a = p.array;
    for (var i = 0; i < a.length; i++) { var sp = w.spr[i] + (w.spr2[i] - w.spr[i]) * buig; a[i] = w.fold[i] + (sp - w.fold[i]) * uit; }
    p.needsUpdate = true; w.mesh.geometry.computeVertexNormals();
  });
}
// Vleugelstand per beeldje: uitvouwen bij vliegen, en de vleugelslag om een vlakke vleugel (omhoog en omlaag)
function vleugelStand(v, flap, uit) {
  var z = flap * (1 - uit) + uit * (flap - 0.95);   // uitgevouwen: slag rond horizontaal
  v.vL.rotation.z = z; v.vR.rotation.z = -z;
}
// Een losse veer die naar beneden dwarrelt (bij schrikken), in dezelfde vorm als de veren op het lijf
function vallendeVeer(S, kleur) {
  var A = S.v.anim; if (!A || !A.veerGeo) return;
  var mt = A.veerMat.clone(); mt.vertexColors = false; mt.color.set(kleur); mt.transparent = true;
  var m = new Mesh(A.veerGeo, mt); m.scale.set(0.24, 0.6, 0.4); mt.color.multiplyScalar(0.85);
  var start = new Vector3(); S.v.model.getWorldPosition(start); start.y += 0.9; start.x += (Math.random() - 0.5) * 0.6; start.z += 0.4;
  m.position.copy(start); S.sc.add(m);
  var t0 = performance.now(), zij = Math.random() < 0.5 ? -1 : 1;
  (function val(nu) {
    var t = (nu - t0) / 1000;
    m.position.set(start.x + zij * Math.sin(t * 3.2) * 0.35, start.y - t * 1.1, start.z);
    m.rotation.set(0.3, t * 1.5, zij * (0.6 + Math.sin(t * 3.2) * 0.7));
    mt.opacity = Math.max(0, 1 - Math.max(0, t - 1.2) / 0.6);
    if (t < 1.8) requestAnimationFrame(val); else { S.sc.remove(m); mt.dispose(); }
  })(t0);
}
function start(owl) {
  var canvas = document.createElement("canvas");
  canvas.className = "ara3d";
  canvas.setAttribute("aria-hidden", "true");
  var S;
  try { S = maakScene(canvas, window.ARA_PX || 100); } catch (e) { return false; }
  owl.appendChild(canvas);
  owl.setAttribute("data-3d", "1");
  var v = S.v;
  var st = { yaw: 90, yawDoel: 90, pitch: 0, pitchDoel: 0, hang: 0, t: 0, knipper: 3 + Math.random() * 3, frames: 0, ok: true };
  var vorige = performance.now(), loopt = false;
  function stap(nu) {
    var dt = Math.min(0.25, (nu - vorige) / 1000); vorige = nu; st.t += dt;   // tot 0,25 s: ook bij weinig beeldjes per seconde op tijd
    var cl = owl.classList, a = function (n) { return owl.hasAttribute(n); };
    var vliegt = a("data-vliegt"), slaapt = a("data-slaapt"), hangt = a("data-kop"), dans = a("data-dans"), rekt = a("data-rekt"), verveelt = a("data-verveelt");
    var poetst = owl.getAttribute("data-poetst"), wappert = a("data-wappert");   // als hij niets doet: zich poetsen of strekken en wapperen
    var blij = cl.contains("mood-happy"), oeps = cl.contains("mood-oops");
    // Draaien en kijken (vloeiend naar het doel)
    var yawDoel = st.yawDoel, pitchDoel = st.pitchDoel;
    if (verveelt) { yawDoel = 25; }
    if (slaapt) { pitchDoel = 30; }
    var f = 1 - Math.exp(-dt * 9);
    st.yaw += (yawDoel - st.yaw) * f; st.pitch += (pitchDoel - st.pitch) * f;
    // Het lijf draait mee, de kop doet de rest (en kijkt omhoog/omlaag)
    v.lijf.rotation.y = st.yaw * D2R;
    v.kop.rotation.x = MathUtils.clamp(st.pitch, -40, 60) * D2R;
    // Poetsen: de kop gaat naar de vleugel aan de kant van de kijker ("schouder") of naar de borst ("borst"),
    // en knabbelt aan de veren
    if (poetst) st.pborst = poetst === "borst";
    st.pk = (st.pk || 0) + ((poetst && !vliegt && !slaapt ? 1 : 0) - (st.pk || 0)) * (1 - Math.exp(-dt * 6));
    var pz = -1, pb = st.pborst ? 1 : 0;
    v.kop.rotation.y = st.pk * (pb ? 0.35 : 1.35) * pz;
    v.kop.rotation.z = st.pk * 0.22 * pz;
    v.kop.rotation.x += st.pk * ((pb ? 0.8 : 0.5) + 0.12 * Math.sin(st.t * 21));
    // Ondersteboven hangen aan de tak (draaien om de tak)
    st.hang += ((hangt ? 1 : 0) - st.hang) * (1 - Math.exp(-dt * 12));
    v.vogel.rotation.x = st.hang * Math.PI;
    // Bewegingen
    var y = 0, rz = 0, rx = 0, sy = 1, flap = 0, xs = 0;
    if (vliegt) { flap = 0.9 + 0.7 * Math.sin(st.t * 40); rx = 0.25; }
    else if (dans) { y = Math.abs(Math.sin(st.t * Math.PI / 0.48)) * 0.4; rz = Math.sin(st.t * Math.PI / 0.48) * 0.28; flap = 0.5 + 0.5 * Math.sin(st.t * 30); }
    else if (blij) { y = Math.abs(Math.sin(st.t * Math.PI / 0.5)) * 0.38; flap = 0.25 + 0.3 * Math.sin(st.t * 25); }
    else if (oeps) { xs = Math.sin(st.t * 55) * 0.09; }
    else if (rekt) { flap = 1.35; sy = 1.08; }
    else if (wappert) { flap = 1.05 + 0.45 * Math.sin(st.t * 24); sy = 1.07; }   // strekken en een paar keer met de vleugels wapperen
    else if (verveelt) {
      var tv = st.t % 4.2;
      if (tv < 1.4) rx = Math.max(0, Math.sin(tv * Math.PI / 0.45)) * 0.45; else { rx = 0.2; sy = 0.95; }
    } else if (!slaapt) { sy = 1 + Math.sin(st.t * Math.PI * 2 / 3.6) * 0.02; }
    else { sy = 1 + Math.sin(st.t * Math.PI * 2 / 4.5) * 0.03; rx = 0.12; }
    v.lijf.position.set(xs, y, 0);
    v.lijf.rotation.z = rz; v.lijf.rotation.x = rx;
    v.lijf.scale.set(1, sy, 1);
    v.vL.rotation.z = flap; v.vR.rotation.z = -flap;
    // Ogen: knipperen, dicht als hij slaapt, half dicht (lachend) als hij blij is, groot bij een fout
    st.knipper -= dt; var oy = 1, os = 1;
    if (st.knipper < 0) { oy = 0.1; if (st.knipper < -0.12) st.knipper = 3 + Math.random() * 3; }
    if (slaapt) oy = 0.1; else if (blij || dans) oy = 0.45; else if (oeps || hangt) os = 1.35;
    v.ogen.forEach(function (o) { o.scale.set(os, oy * os, os); });
    if (v.anim) {
      var schrikt = a("data-schrik");
      if (schrikt && !st.schrikte) { st.schrikT = st.t; if (owl.getAttribute("data-schrik") === "veer") { vallendeVeer(S, 0xe63946); if (Math.random() < 0.6) setTimeout(function () { vallendeVeer(S, Math.random() < 0.5 ? 0xffb703 : 0x1d6fd1); }, 140); } }
      st.schrikte = schrikt;
      var vangt = a("data-vangt"); st.vk = vangt ? Math.min(1, (st.vk || 0) + dt * 7) : 0;   // vleugels open om een badge te vangen (ronde 22)
      var sOp = vangt ? st.vk : st.schrikT != null && st.t - st.schrikT < 0.7 ? Math.sin(Math.PI * Math.min(1, (st.t - st.schrikT) / 0.7)) : 0;
      var opDoel = Math.max(slaapt ? 0.55 : 0, sOp, rekt || wappert ? 0.25 : 0, poetst ? 0.35 : 0), wDoel = vliegt ? 1 : 0;
      var g9 = 1 - Math.exp(-dt * 10);
      st.op = (st.op || 0) + (opDoel - (st.op || 0)) * g9; st.wa = (st.wa || 0) + (wDoel - (st.wa || 0)) * g9;
      st.uit = (st.uit || 0) + ((vliegt ? 1 : rekt ? 0.75 : wappert ? 0.8 : vangt ? 0.5 : 0) - (st.uit || 0)) * (1 - Math.exp(-dt * 8));
      var buig = vliegt ? 0.85 * (0.5 + 0.5 * Math.cos(st.t * 40)) * st.uit : 0;   // opwaartse slag: elleboog en pols buigen
      if (st.vOp === undefined || Math.abs(st.op - st.vOp) > 0.004 || Math.abs(st.wa - st.vWa) > 0.004 || Math.abs(st.uit - st.vUit) > 0.004 || Math.abs(buig - st.vBuig) > 0.004) { zetVeren(v.anim, st.op, st.wa, st.uit, buig); st.vOp = st.op; st.vWa = st.wa; st.vUit = st.uit; st.vBuig = buig; }
      vleugelStand(v, flap, st.uit);
      // pootjes intrekken tijdens het vliegen
      st.tuck = (st.tuck || 0) + ((vliegt ? 1 : 0) - (st.tuck || 0)) * (1 - Math.exp(-dt * 6));
      if (sOp > 0) { v.vL.rotation.z += 0.55 * sOp; v.vR.rotation.z -= 0.55 * sOp; }   // vleugels schieten even half open
      if (st.pk > 0.01 && !st.pborst) v.vR.rotation.z -= 0.3 * st.pk;   // bij het poetsen van de vleugel gaat die iets op
      if (v.anim.heup) { v.anim.heup.rotation.x = -1.1 * st.tuck; v.anim.heup.scale.setScalar(1 - 0.25 * st.tuck); }
      // licht wiegen in rust: kuif en staart (niet bij slapen of vliegen)
      var rust = !vliegt && !slaapt ? 1 : 0.25;
      if (v.anim.kuif) v.anim.kuif.rotation.x = rust * 0.05 * Math.sin(st.t * 1.9);
      v.staart.rotation.x = -Math.PI * 0.72 + rust * 0.025 * Math.sin(st.t * 1.3) + (vliegt ? -0.25 : 0);
      v.staart.rotation.z = rust * 0.04 * Math.sin(st.t * 0.8);
    }
    v.tak.visible = !owl.hasAttribute("data-los");
    v.lijf.visible = !owl.hasAttribute("data-weg");   // bij het openen eerst een lege tak
    S.r.render(S.sc, S.cam);
    st.frames++;
  }
  function lus(nu) {
    if (!loopt) return;
    if (document.visibilityState !== "hidden" && owl.isConnected) stap(nu);
    requestAnimationFrame(lus);
  }
  function aan() { if (!loopt) { loopt = true; vorige = performance.now(); requestAnimationFrame(lus); } }
  aan();
  window.ARA3D = {
    // Kijk een kant op: yaw 90 = rechts (zijaanzicht), 0 = naar je toe, -90 = links; pitch > 0 = omlaag
    kijk: function (yaw, pitch) { st.yawDoel = MathUtils.clamp(yaw, -90, 90); st.pitchDoel = pitch || 0; },
    schrik: function () { owl.setAttribute("data-schrik", "veer"); setTimeout(function () { owl.removeAttribute("data-schrik"); }, 650); },
    info: function () { return { tekenopdrachten: S.r.info.render.calls, driehoeken: S.r.info.render.triangles }; },
    reset: function (meteen) { st.yawDoel = 90; st.pitchDoel = 0; if (meteen) { st.yaw = 90; st.pitch = 0; } },
    toestand: function () { return { yaw: st.yaw, yawDoel: st.yawDoel, pitch: st.pitch, hang: st.hang, frames: st.frames, poets: st.pk || 0, kopDraai: v.kop.rotation.y, uit: st.uit || 0, oog: v.ogen[0].scale.y, vleugel: v.vL.rotation.z, tak: v.tak.visible, zichtbaar: v.lijf.visible }; },
    // Losse, klapperende kopie (voor het openingsbeeld)
    // Opties: stil (zittend, zonder klapperen; voor icons/ara.png), pixels, yaw, pitch, tak
    // Losse kopie (openingsbeeld en icons/ara.png). Opties: stil, pixels, yaw, pitch, tak, flap.
    // Geeft een bediening terug: yaw(graden) draait vloeiend, flap(aan/uit) laat de vleugels klapperen, stop().
    kloon: function (doel, opt) {
      opt = opt || {};
      var stil = !!opt.stil, c = document.createElement("canvas"); c.className = "ara3d-kloon";
      var K; try { K = maakScene(c, opt.pixels || 200); } catch (e) { return null; }
      K.v.tak.visible = !!opt.tak;
      var yaw = opt.yaw == null ? 90 : opt.yaw, yawDoel = yaw, flap = !stil && opt.flap !== false, fk = flap ? 1 : 0, pitch = opt.pitch || 0, open = 0, openDoel = 0;
      doel.innerHTML = ""; doel.appendChild(c);
      var t0 = performance.now(), vorige = t0, aan = true;
      // Zitten op iets (het logo in het openingsbeeld): een onzichtbaar vlak met de vorm van dat ding, op de diepte van
      // de tak. Het markeert die vorm (stencil) en schrijft diepte. Binnen die vorm tekent alleen de poot (vóór het vlak);
      // de rest van de vogel (staart, vleugels) valt weg, ook als een vleugelpunt net iets naar voren hangt.
      // Zo zie je daar wat onder het canvas ligt (het logo); de achterste tenen vallen weg door de diepte.
      K.v.vogel.updateMatrixWorld(true); K.cam.updateMatrixWorld();
      var tb = new Box3().setFromObject(K.v.tak), takTop = tb.max.y, takZ = (tb.min.z + tb.max.z) / 2;
      var occ = null, occFn = null, occSleutel = "", occMat = false, _v = new Vector3(), _r = new Vector3();
      function opVlak(px, py) {   // pixels van het canvas (CSS) -> punt op het vlak z = takZ
        var W = c.clientWidth || 1, H = c.clientHeight || 1;
        _v.set(px / W * 2 - 1, -(py / H * 2 - 1), 0.5).unproject(K.cam);
        _r.copy(_v).sub(K.cam.position).normalize();
        return K.cam.position.clone().addScaledVector(_r, (takZ - K.cam.position.z) / _r.z);
      }
      function bouwOcc(m) {
        var e = opVlak(0, 0).distanceTo(opVlak(1, 0));   // wereldmaat per pixel
        var w = m.b * e, h = m.h * e, r = Math.min(m.r * e, w / 2, h / 2), x0 = -w / 2, y0 = -h / 2;
        var sh = new Shape();
        sh.moveTo(x0 + r, y0); sh.lineTo(x0 + w - r, y0); sh.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
        sh.lineTo(x0 + w, y0 + h - r); sh.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
        sh.lineTo(x0 + r, y0 + h); sh.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
        sh.lineTo(x0, y0 + r); sh.quadraticCurveTo(x0, y0, x0 + r, y0);
        if (occ) { K.sc.remove(occ); occ.geometry.dispose(); }
        occ = new Mesh(new ShapeGeometry(sh, 10), new MeshBasicMaterial({ colorWrite: false, stencilWrite: true, stencilRef: 1, stencilFunc: AlwaysStencilFunc, stencilZPass: ReplaceStencilOp }));
        occ.renderOrder = -1; K.sc.add(occ);
        if (!occMat) {
          // eigen materialen voor deze kloon (de grote ara deelt ze niet): alles behalve de pootjes tekent niet in de vorm
          occMat = true;
          var poot = [];
          if (K.v.anim && K.v.anim.heup) K.v.anim.heup.traverse(function (o) { poot.push(o); });
          K.v.vogel.traverse(function (o) {
            if (!o.isMesh || o === occ || poot.indexOf(o) >= 0) return;
            var zet = function (m) { m = m.clone(); m.stencilWrite = true; m.stencilWriteMask = 0; m.stencilRef = 1; m.stencilFunc = NotEqualStencilFunc;
              m.stencilFail = m.stencilZFail = m.stencilZPass = KeepStencilOp; return m; };
            o.material = Array.isArray(o.material) ? o.material.map(zet) : zet(o.material);
          });
        }
      }
      function zetOcc() {
        var m = occFn ? occFn() : null;
        if (!m) { if (occ) occ.visible = false; return; }
        var sl = Math.round(m.b) + "x" + Math.round(m.h);
        if (!occ || sl !== occSleutel) { bouwOcc(m); occSleutel = sl; }
        occ.position.copy(opVlak(m.x, m.y)); occ.rotation.z = -(m.hoek || 0) * D2R; occ.visible = true;
      }
      (function l(nu) {
        if (!aan) return;
        var t = (nu - t0) / 1000, dt = Math.min(0.25, (nu - vorige) / 1000); vorige = nu;   // tot 0,25 s: ook bij weinig beeldjes op tijd
        var f = 1 - Math.exp(-dt * 7);
        yaw += (yawDoel - yaw) * f; fk += ((flap ? 1 : 0) - fk) * (1 - Math.exp(-dt * 10));
        open += (openDoel - open) * (1 - Math.exp(-dt * 22));   // vleugels snel (half) open bij schrikken
        var fl = fk * (0.9 + 0.7 * Math.sin(t * 40)) + (1 - fk) * open;
        K.v.lijf.rotation.y = yaw * D2R; K.v.lijf.rotation.x = 0.25 * fk;
        K.v.kop.rotation.x = pitch * D2R;
        K.v.vL.rotation.z = fl; K.v.vR.rotation.z = -fl;
        if (K.v.anim) {
          var u = fk * 0.999;
          var kb = 0.85 * (0.5 + 0.5 * Math.cos(t * 40)) * fk;
          if (Math.abs(u - (K.vu || -1)) > 0.004 || Math.abs(kb - (K.vb || 0)) > 0.004) { zetVeren(K.v.anim, 0, fk, u, kb); K.vu = u; K.vb = kb; }
          vleugelStand(K.v, fl, u);
          if (K.v.anim.heup) { K.v.anim.heup.rotation.x = -1.1 * fk; K.v.anim.heup.scale.setScalar(1 - 0.25 * fk); }   // pootjes in tijdens het vliegen
        }
        zetOcc();
        K.r.render(K.sc, K.cam); requestAnimationFrame(l);
      })(t0);
      return {
        stop: function () { aan = false; try { K.r.dispose(); } catch (e) {} },
        // Waar de bovenkant van de tak (de plek van de pootjes) in het canvas staat, als deel van breedte en hoogte
        takPunt: function () { _v.set(0, takTop, takZ).project(K.cam); return { x: (_v.x + 1) / 2, y: (1 - _v.y) / 2 }; },
        // achter(fn): fn() geeft per beeldje het ding waar hij op zit, in CSS-pixels van dit canvas:
        // { x, y (midden), b, h, r (hoekstraal), hoek (graden, met de klok mee) } of null (dan niets verbergen)
        achter: function (fn) { occFn = fn || null; if (!occFn && occ) occ.visible = false; },
        yaw: function (v) { yawDoel = v; }, flap: function (b) { flap = !!b; },
        vleugels: function (hoek) { openDoel = hoek || 0; },   // stilstaand openen (radialen), bijv. bij schrikken
        toestand: function () { return { yaw: yaw, flap: flap, open: open }; }
      };
    }
  };
  return true;
}

(function () {
  if (typeof document === "undefined" || typeof window === "undefined") return;   // alleen in de browser
  function probeer() {
    var owl = document.getElementById("owl");
    if (!owl) { window.ARA3D_FOUT = "geen ara"; return; }
    var ok = false;
    try { ok = start(owl); } catch (e) { ok = false; }
    if (!ok) window.ARA3D_FOUT = "geen WebGL";
    document.dispatchEvent(new Event(ok ? "ara3d-klaar" : "ara3d-fout"));
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", probeer); else probeer();
})();
