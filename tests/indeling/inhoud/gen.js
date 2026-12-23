// Maakt het inhoudsblok voor één app. Gebruik: node gen.js <map> <es|de|fr|en|nl>  -> js op stdout (komt vóór echteFouten() in oefenen.js)
const fs=require("fs"),path=require("path"),D=process.argv[2],T=process.argv[3],H=__dirname;global.window=global;
const g=(nl,en,de,fr)=>({nl,en,de,fr}),alle=["es","nl","en","de","fr"];
const lijn=f=>fs.readFileSync(path.join(H,f),"utf8").split("\n").filter(Boolean).map(x=>x.split("|"));
const J=x=>JSON.stringify(x).replace(/\u2028/g,"");let uit="";
if(T!=="es"){
  const b=fs.readFileSync(path.join(H,"../niveau1/blok-es.js"),"utf8"),K=b.match(/var KORT = (\[[\s\S]*?\n  \]);/)[1],Li=b.match(/var LICHT = (\[[\s\S]*?\n  \]);/)[1],N=b.match(/var NIEUW = (\{[\s\S]*?\n  \});/)[1];
  const KORT=eval(K),LICHT=eval(Li),NIEUW=eval("("+N+")");
  // de Spaanse gesprekken zoals ze waren (6.10): om te zien bij welke beurt een bestaande reactie hoort
  delete global.OEFEN;(0,eval)(fs.readFileSync("/home/claude/basis610/js/oefenen.js","utf8").replace(/Ahorita te lo/g,"Enseguida te lo").replace(/ahorita te lo/g,"enseguida te lo").replace(/¡Qué chévere!/g,"¡Qué bien!"));const ES=OEFEN;
  delete global.OEFEN;(0,eval)(fs.readFileSync(D+"/js/oefenen.js","utf8"));const A=OEFEN;
  const O=(require("./anders.js")[T])||{},V={},IN=[];
  const zonder=o=>{const r={};alle.forEach(l=>{if(l!==T&&o[l])r[l]=o[l]});return r};
  const vert=(es,gl)=>Object.assign({es},gl);
  function reactie(r){
    if(O.r&&O.r[r]){const v=O.r[r];V[v[0]]=zonder(Object.assign(vert(r,NIEUW[r]||ES.vertaling(r)||{}),v[1]||{}));return v[0]}
    if(NIEUW[r]){const v=vert(r,NIEUW[r]);V[v[T]]=V[v[T]]||zonder(v);return v[T]}
    for(const s of ES.SCENES)for(const k in s.versies)for(let i=0;i<s.versies[k].length;i++)for(let j=0;j<3;j++){const rr=s.versies[k][i].opts[j].r||[],q=rr.indexOf(r);if(q>=0){const x=A.scene(s.id).versies[k][i].opts[j].r;if(x&&x[q])return x[q]}}
    throw new Error("geen reactie: "+r);
  }
  KORT.forEach(x=>{const k=x.slice(0,3).join("/");if(O.niet&&O.niet.includes(k))return;const gl=Object.assign(vert(x[3],x[4]),(O.kort||{})[k]||{});IN.push([x[0],x[1],x[2],"k",gl[T],zonder(gl),(O.kr&&O.kr[k])?[(V[O.kr[k][0]]=O.kr[k][1],O.kr[k][0])]:x[5].map(reactie)])});
  LICHT.forEach(x=>{const k=x[0]+"/"+x[1]+"/"+x[2];if(O.nietl&&O.nietl.includes(k))return;const gl=x[3]?Object.assign(vert(x[3],x[4]),(O.licht||{})[k]||{}):null;IN.push([x[0],1,x[1],x[2]==="goed"?"g":x[2],gl?gl[T]:null,gl?zonder(gl):null,x[5]?x[5].map(reactie):null])});
  (O.extra||[]).forEach(x=>{const gl=x[4];IN.push([x[0],x[1],x[2],x[3],gl?gl[T]:null,gl?zonder(gl):null,x[5]||null])});
  uit+=`  // ---------- Niveau 1 eenvoudiger en korte antwoorden die wél goed zijn (gemaakt door gen.js) ----------
  // [gesprek, niveau, beurt, soort (k = kort en goed, g = goed antwoord, p = de ander, h = herstelvraag), zin, vertaling, reactie(s)]
  var INHOUD = [\n    ${IN.map(J).join(",\n    ")}\n  ];
  var NIEUW = ${J(V)};
  (function () {
    function zinnen() { var u = {}; SCENES.forEach(function (sc) { Object.keys(sc.versies).forEach(function (v) { sc.versies[v].forEach(function (b) { [b.p, b.h].forEach(function (z) { if (z) u[z] = 1; }); b.opts.forEach(function (o) { (o.r || []).forEach(function (z) { u[z] = 1; }); }); }); }); }); return u; }
    var vooraf = zinnen();
    Object.keys(NIEUW).forEach(function (k) { if (!VERTALING[k]) VERTALING[k] = NIEUW[k]; });
    INHOUD.forEach(function (x) {
      var b = SCENES.filter(function (s) { return s.id === x[0]; })[0].versies[x[1]][x[2] - 1];
      if (x[3] === "p" || x[3] === "h") { b[x[3]] = x[4]; VERTALING[x[4]] = x[5]; return; }
      var op = b.opts.filter(function (o) { return o.k === (x[3] === "k" ? "matig" : "goed"); })[0];
      if (x[4]) { op.es = x[4]; op.gl = x[5]; } if (x[6]) op.r = x[6]; if (x[3] === "k") op.ok = true;
    });
    var nu = zinnen(); Object.keys(vooraf).forEach(function (z) { if (!nu[z]) delete VERTALING[z]; });
  })();
`;
}
// Echte fouten van de hand voor beurten waar geen automatische regel past, met de uitleg van de nieuwe regels
const F=lijn("fout-"+T+".txt"),R=lijn("regels-fout.txt").filter(x=>x[0].slice(0,2)===T);
uit+=`  // ---------- Handgeschreven fouten: plek -> [goed stuk, fout stuk, soort, moeilijkheid, regel] ----------
  var FOUT_HAND = {\n    ${F.map(x=>J(x[0])+": "+J([x[1],x[2],x[3],+x[4],x[5]])).join(",\n    ")}\n  };
  ${R.map(x=>`REGEL[${J(x[0])}] = RG(${x.slice(1).map(J).join(", ")});`).join("\n  ")}
  // Niveau 2: een lange beurt van de ander komt in losse, korte berichten. Alleen als elke taal evenveel zinnen heeft.
  function zinDelen(t) { return String(t).replace(/([.!?])\\s+(?=[A-ZÀ-ÝÄÖÜ¿¡'’])/g, "$1\\u0001").split("\\u0001"); }
  SCENES.forEach(function (sc) {
    (sc.versies[2] || []).forEach(function (b) {
      var d = zinDelen(b.p), gl = VERTALING[b.p]; if (!gl || d.length < 2) return;
      var per = {}, ok = Object.keys(gl).every(function (l) { per[l] = zinDelen(gl[l]); return per[l].length === d.length; }); if (!ok) return;
      // een groet of uitroep van één of twee woorden hoort bij de zin erna (of ervoor)
      for (var i = 0; i < d.length && d.length > 1; i++) {
        if (d[i].split(/\\s+/).length > 2) continue;
        var bij = i < d.length - 1 ? i : i - 1; [d].concat(Object.keys(per).map(function (l) { return per[l]; })).forEach(function (r) { r.splice(bij, 2, r[bij] + " " + r[bij + 1]); }); i = bij - 1;
      }
      if (d.length < 2) return;
      d.forEach(function (z, i) { if (!VERTALING[z]) { var o = {}; Object.keys(per).forEach(function (l) { o[l] = per[l][i]; }); VERTALING[z] = o; } });
      b.stuk = d;
    });
  });
`;
process.stdout.write(uit);
