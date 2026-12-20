// Versie 6.10, alle vijf apps: zichtbare nummers in de situatiekeuze (sitNr uit js/app.js) met de echte situaties.
// Het situatieboek houdt zijn nummers; de taalgids telt per onderwerp door: 37, 37.1, 37.2, 38 ... Geen 1000-nummers,
// elk nummer één keer, per onderwerp één hoofdnummer.
// Gebruik: node tests/test-sitnr.js [map met spanish, german, french, english, dutch]   (standaard: ..)
var fs = require("fs"), vm = require("vm"), path = require("path");
var BASIS = process.argv[2] || path.join(__dirname, "..", "..");
var fout = 0;
function check(ok, wat, info) { console.log((ok ? "  ok  " : "  FOUT ") + wat + (ok ? "" : "  (" + JSON.stringify(info).slice(0, 300) + ")")); if (!ok) fout++; }
["spanish", "german", "french", "english", "dutch"].forEach(function (app) {
  console.log("==", app);
  var d = path.join(BASIS, app, "js"), ctx = { window: {}, console: console };
  ctx.window = ctx; vm.createContext(ctx);
  ["situaties.js", "situaties-taalgids.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(d, f), "utf8").replace(/^(\s*)(const|let) /gm, "$1var "), ctx); });
  var app_js = fs.readFileSync(path.join(d, "app.js"), "utf8");
  var a = app_js.indexOf("  var SIT_NR = null;"), b = app_js.indexOf("    return SIT_NR[s.n] || String(s.n);\n  }", a);
  check(a > 0 && b > a, "sitNr staat in app.js");
  vm.runInContext(app_js.slice(a, b) + "    return SIT_NR[s.n] || String(s.n);\n  }", ctx);
  var S = ctx.SITUATIES, nrs = S.map(function (s) { return ctx.sitNr(s); });
  check(S.length > 36 && nrs.every(function (n) { return parseInt(n, 10) < 1000; }), "geen 1000-nummers", nrs.filter(function (n) { return parseInt(n, 10) >= 1000; }).slice(0, 3));
  check(new Set(nrs).size === nrs.length, "elk nummer één keer");
  var hoofd = {}; S.forEach(function (s, i) { if (s.n >= 1000) (hoofd[s.t] = hoofd[s.t] || new Set()).add(nrs[i].split(".")[0]); });
  check(Object.keys(hoofd).every(function (k) { return hoofd[k].size === 1; }), "per onderwerp één hoofdnummer");
  var max = Math.max.apply(0, S.filter(function (s) { return s.n < 1000; }).map(function (s) { return s.n; }));
  var eerste = S.findIndex(function (s) { return s.n >= 1000; });
  check(nrs[eerste] === String(max + 1) && nrs[eerste + 1] === (max + 1) + ".1", "taalgids begint bij " + (max + 1) + " en " + (max + 1) + ".1", nrs.slice(eerste, eerste + 3));
  check(S.filter(function (s) { return s.n < 1000; }).every(function (s) { return ctx.sitNr(s) === String(s.n); }), "situatieboek houdt zijn nummers");
  console.log("     ", S.slice(eerste, eerste + 5).map(function (s) { return ctx.sitNr(s) + ". " + (s.tt ? s.tt.nl : s.t); }).join(" | "), "… laatste", nrs[nrs.length - 1]);
});
console.log(fout ? "\n" + fout + " fout(en)" : "\nAlles geslaagd.");
process.exit(fout ? 1 : 0);
