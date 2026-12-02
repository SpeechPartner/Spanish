// Ara in 3D (three.js), in cartoonstijl: platte kleuren (toon) met een donkere omlijning.
// Bron voor js/ara3d.js; bouwen met: node ara3d/bouw-ara3d.js (esbuild, alleen de nodige delen van three.js).
// De logica (wanneer hij vliegt, springt, slaapt, kijkt ...) blijft in speels.js: dit bestand leest elke beeldje de
// attributen en klassen van #owl en tekent de vogel daarnaar. Lukt WebGL niet, dan blijft de SVG-tekening staan.
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, SphereGeometry, ConeGeometry, CylinderGeometry,
  MeshToonMaterial, MeshBasicMaterial, DataTexture, RedFormat, NearestFilter, BackSide, AmbientLight,
  DirectionalLight, MathUtils, SRGBColorSpace
} from "three";

var KLEUR = { rood: 0xe63946, geel: 0xffb703, blauw: 0x1d6fd1, room: 0xf4ead5, donker: 0x3a3a3a, grijs: 0x5c6470, bruin: 0x7a4a26, wit: 0xffffff, inkt: 0x1c1410, zwart: 0x26201c, groen: 0x2e9e4f, wangrood: 0xd9475a };

function maakVerloop() {
  var t = new DataTexture(new Uint8Array([205, 255]), 2, 1, RedFormat);
  t.minFilter = t.magFilter = NearestFilter; t.needsUpdate = true;
  return t;
}

// Bouwt de vogel, naar de platte tekening van de ara (grote ronde kop, grote witte oogvlek met een groot oog, grote
// kromme roomkleurige snavel, peervormig rood lijf, gele vleugel met blauwe punt, lange blauwe staart met gele streep),
// met dikke donkere randen en bijna platte kleuren. Kijkrichting: +Z (naar de kijker) bij draaiing 0; +90 graden =
// naar rechts (zijaanzicht, zoals de tekening). Getekend op schaal 2 en dan verkleind (model.scale = 0,5).
function maakVogel() {
  var verloop = maakVerloop(), mats = {}, lijnMat = new MeshBasicMaterial({ color: KLEUR.inkt, side: BackSide });
  function mat(k) { return mats[k] || (mats[k] = new MeshToonMaterial({ color: KLEUR[k], gradientMap: verloop })); }
  var bol = new SphereGeometry(1, 32, 22);
  function deel(geo, kleur, pos, schaal, rot, lijn) {
    var m = new Mesh(geo, mat(kleur));
    if (pos) m.position.set(pos[0], pos[1], pos[2]);
    if (schaal) m.scale.set(schaal[0], schaal[1], schaal[2]);
    if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
    if (lijn !== 0) {
      // Rand: een iets grotere, donkere binnenkant; even dik in alle richtingen (ook bij platte vormen)
      var o = new Mesh(geo, lijnMat), d = lijn || 0.15, sc = schaal || [1, 1, 1];
      o.scale.set(1 + d / sc[0], 1 + d / sc[1], 1 + d / sc[2]);
      m.add(o);
    }
    return m;
  }
  var vogel = new Group(), lijf = new Group(), model = new Group(), tak;
  vogel.add(lijf); lijf.add(model); model.scale.setScalar(0.5);
  // Staart: lang en plat, blauw met een gele middenstreep, schuin naar achteren en omlaag
  var staart = new Group(); staart.position.set(0, 0.75, -0.65); staart.rotation.x = -Math.PI * 0.72;
  // Lang (zo lang als het lijf en kop samen), rood, met een blauwe punt
  staart.add(deel(new ConeGeometry(0.62, 3.9, 4), "rood", [0, 1.95, 0], [1, 1, 0.3], [0, Math.PI / 4, 0], 0.12));
  staart.add(deel(new ConeGeometry(0.34, 1.6, 4), "blauw", [0, 3.55, 0.02], [1, 1, 0.3], [0, Math.PI / 4, 0], 0.12));
  model.add(staart);
  // Lijf: peervorm (onder breder), iets voorover
  model.add(deel(bol, "rood", [0, 1.2, 0.0], [0.98, 1.12, 1.05], [0.38, 0, 0]));
  model.add(deel(bol, "rood", [0, 0.72, -0.2], [0.85, 0.75, 0.9], null));
  // Vleugels: draaipunt bij de schouder (klapperen)
  function vleugel(kant) {
    var g = new Group(); g.position.set(0.86 * kant, 1.9, 0.05);
    g.add(deel(bol, "blauw", [0.07 * kant, -1.6, -1.2], [0.16, 0.85, 0.34], [0.95, 0, 0]));   // lange slagpennen
    g.add(deel(bol, "groen", [0.09 * kant, -1.1, -0.62], [0.18, 0.3, 0.52], [0.7, 0, 0], 0.08));  // groene randjes
    g.add(deel(bol, "geel", [0.1 * kant, -0.6, -0.25], [0.21, 0.72, 0.62], [0.6, 0, 0]));          // gele band
    model.add(g); return g;
  }
  var vL = vleugel(1), vR = vleugel(-1);
  // Pootjes (grijs, om de tak)
  [0.32, -0.32].forEach(function (x) { model.add(deel(new CylinderGeometry(0.1, 0.1, 0.5, 8), "grijs", [x, 0.2, 0.2], null, [0.35, 0, 0], 0.08)); });
  // Kop: groot en rond, draaipunt bij de nek
  var kop = new Group(); kop.position.set(0, 2.05, 0.55);
  kop.add(deel(bol, "rood", [0, 0.8, 0.2], [1.3, 1.3, 1.3]));
  var ogen = [];
  [1, -1].forEach(function (k) {
    // Grote witte oogvlek met een groot oog en een glimlichtje, aan beide kanten van de kop
    kop.add(deel(bol, "wit", [0.78 * k, 0.86, 0.88], [0.3, 0.72, 0.64], [0, -0.75 * k, 0], 0.1));
    // Fijne rode streepjes op de witte wang, onder het oog
    var wang = new Group(); wang.position.set(0.78 * k, 0.86, 0.88); wang.rotation.y = -0.75 * k;
    [[-0.2, 0.08], [-0.38, 0.02], [-0.55, -0.06]].forEach(function (q) {
      wang.add(deel(bol, "wangrood", [0.3 * k, q[0], q[1]], [0.03, 0.04, 0.36], [0.2, 0, 0], 0));
    });
    kop.add(wang);
    var oog = new Group(); oog.position.set(1.0 * k, 0.95, 1.1); oog.rotation.y = 0.8 * k;
    oog.add(deel(bol, "inkt", [0, 0, 0], [0.3, 0.33, 0.12], null, 0));
    oog.add(deel(bol, "wit", [0.04 * k, 0.12, 0.1], [0.1, 0.1, 0.05], null, 0));
    kop.add(oog); ogen.push(oog);
  });
  // Snavel: grote kromme bovensnavel (room) met haak naar beneden, donkere ondersnavel
  kop.add(deel(bol, "zwart", [0, 0.22, 1.38], [0.42, 0.36, 0.48], null, 0.12));                       // ondersnavel
  kop.add(deel(bol, "room", [0, 0.98, 1.45], [0.52, 0.6, 0.72], [0.35, 0, 0], 0.12));                   // bovensnavel: wortel
  kop.add(deel(bol, "room", [0, 0.62, 1.92], [0.38, 0.5, 0.46], [0.7, 0, 0], 0.12));                    // bocht naar voren
  kop.add(deel(new ConeGeometry(0.3, 0.85, 16), "room", [0, 0.1, 1.98], [1, 1, 0.9], [-2.8, 0, 0], 0.12)); // haak omlaag en iets terug
  model.add(kop);
  // Tak (in de koptekst; tijdens het vliegen weg)
  // (hoort bij de vogel-groep, niet bij het lijf: draait niet mee en blijft zichtbaar als de vogel nog weg is)
  tak = deel(new CylinderGeometry(0.09, 0.09, 2.3, 10), "bruin", [0, -0.02, 0.07], [1, 1, 1], [0, 0, Math.PI / 2], 0.05);
  vogel.add(tak);
  return { vogel: vogel, lijf: lijf, kop: kop, vL: vL, vR: vR, ogen: ogen, tak: tak, staart: staart };
}

function maakScene(canvas, pixels) {
  var r = new WebGLRenderer({ canvas: canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 3));
  r.setSize(pixels, pixels, false);
  r.outputColorSpace = SRGBColorSpace;
  var sc = new Scene(), cam = new PerspectiveCamera(30, 1, 0.1, 50);
  cam.position.set(0, 1.35, 11.0); cam.lookAt(0, 1.2, 0);
  sc.add(new AmbientLight(0xffffff, 2.2));
  var zon = new DirectionalLight(0xffffff, 1.4); zon.position.set(2, 4, 5); sc.add(zon);
  var v = maakVogel(); sc.add(v.vogel);
  return { r: r, sc: sc, cam: cam, v: v };
}

var D2R = Math.PI / 180;
function start(owl) {
  var canvas = document.createElement("canvas");
  canvas.className = "ara3d";
  canvas.setAttribute("aria-hidden", "true");
  var S;
  try { S = maakScene(canvas, 100); } catch (e) { return false; }
  owl.appendChild(canvas);
  owl.setAttribute("data-3d", "1");
  var v = S.v;
  var st = { yaw: 90, yawDoel: 90, pitch: 0, pitchDoel: 0, hang: 0, t: 0, knipper: 3 + Math.random() * 3, frames: 0, ok: true };
  var vorige = performance.now(), loopt = false;
  function stap(nu) {
    var dt = Math.min(0.05, (nu - vorige) / 1000); vorige = nu; st.t += dt;
    var cl = owl.classList, a = function (n) { return owl.hasAttribute(n); };
    var vliegt = a("data-vliegt"), slaapt = a("data-slaapt"), hangt = a("data-kop"), dans = a("data-dans"), rekt = a("data-rekt"), verveelt = a("data-verveelt");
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
    reset: function (meteen) { st.yawDoel = 90; st.pitchDoel = 0; if (meteen) { st.yaw = 90; st.pitch = 0; } },
    toestand: function () { return { yaw: st.yaw, yawDoel: st.yawDoel, pitch: st.pitch, hang: st.hang, frames: st.frames, oog: v.ogen[0].scale.y, vleugel: v.vL.rotation.z, tak: v.tak.visible, zichtbaar: v.lijf.visible }; },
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
      (function l(nu) {
        if (!aan) return;
        var t = (nu - t0) / 1000, dt = Math.min(0.05, (nu - vorige) / 1000); vorige = nu;
        var f = 1 - Math.exp(-dt * 7);
        yaw += (yawDoel - yaw) * f; fk += ((flap ? 1 : 0) - fk) * (1 - Math.exp(-dt * 10));
        open += (openDoel - open) * (1 - Math.exp(-dt * 22));   // vleugels snel (half) open bij schrikken
        var fl = fk * (0.9 + 0.7 * Math.sin(t * 40)) + (1 - fk) * open;
        K.v.lijf.rotation.y = yaw * D2R; K.v.lijf.rotation.x = 0.25 * fk;
        K.v.kop.rotation.x = pitch * D2R;
        K.v.vL.rotation.z = fl; K.v.vR.rotation.z = -fl;
        K.r.render(K.sc, K.cam); requestAnimationFrame(l);
      })(t0);
      return {
        stop: function () { aan = false; try { K.r.dispose(); } catch (e) {} },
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
