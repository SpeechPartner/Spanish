// Toetst de Spaanse vormleer (esForm, esGer, esPP) voor alle werkwoorden van de zinsbouw aan Wiktionary.
// Nodig: tests/wikt-es-ww.json (maak met tests/wikt_es.py). Draaien vanuit de bronmap: node tests/audit_vormen_es.js
global.window=global;const vm=require("vm"),fs=require("fs");
const path=require("path");const D=process.argv[2]||path.join(__dirname,"..","js")+"/";
for(const f of ["dict.js","dict-extra.js","dict-pdf.js","dict-wiki.js","zin-lex-groot.js","zin-lex.js","zin-gender.js","zin-core.js"]){try{vm.runInThisContext(fs.readFileSync(D+f,"utf8").replace(/^var (\w+)/mg,"global.$1"),{filename:f})}catch(e){}}
const W=JSON.parse(fs.readFileSync(path.join(__dirname,"wikt-es-ww.json")));const C=ZINC;
let n=0,fout=[],geen=[];
for(const lem of Object.keys(C.VERB)){ if(/ /.test(lem)) continue; const inf=C.esBase(lem); const w=W[inf]; if(!w){geen.push(inf);continue;}
  for(const t of ["pres","pret","imp"]) if(w[t]) for(let p=0;p<6;p++){ const a=C.esForm(lem,t,p); n++; if(a!==null&&w[t][p]!=="-"&&a!==w[t][p]) fout.push(`${lem} ${t}${p}: ${a} ≠ ${w[t][p]}`); }
  n+=2; if(C.esGer(lem)!==w.ger) fout.push(`${lem} ger: ${C.esGer(lem)} ≠ ${w.ger}`); if(w.pp&&C.esPP(lem)!==w.pp) fout.push(`${lem} pp: ${C.esPP(lem)} ≠ ${w.pp}`);
}
console.log("vergeleken",n,"vormen; niet in Wiktionary:",geen.join(",")||"-");if(fout.length){console.log(fout.join("\n"));console.log(fout.length+" verschil(len).");process.exit(1);}console.log("Alles geslaagd.");
