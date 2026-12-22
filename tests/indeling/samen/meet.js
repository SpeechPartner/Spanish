global.window=global; const vm=require("vm"),fs=require("fs");
vm.runInThisContext(fs.readFileSync("/home/claude/testindeling/js/betekenis.js","utf8")); require("./samen.js");
const w=s=>BETEKENIS.woorden(s,"nl"); let t={};
for(const f of process.argv.slice(2)) for(const x of JSON.parse(fs.readFileSync(f))){
 if(x.vast||x.bank){t.vast=(t.vast||0)+1;continue} if(!x.eigen){t.geen=(t.geen||0)+1;continue}
 const r=SAMEN.kies({bron:x.nl,eigen:x.eigen,warn:x.warn,terugEigen:x.te,model:x.model,terugModel:x.tm,woorden:w,vorm:/\bu(w)?\b/.test(x.nl)&&SAMEN.beleefd(x.model)===x.model&&/\b(te|tu|tienes|puedes)\b/i.test(x.model)});
 const k=r.staat+(r.staat==="eens"?"":"/"+r.eerst); t[k]=(t[k]||0)+1; if(r.staat!=="eens") console.log(k.padEnd(15),x.nl,"|E",x.eigen,x.warn?"(W)":"","|M",x.model,"|",r.kapot?"KAPOT "+r.kapot:r.se.toFixed(2)+" "+r.sm.toFixed(2));
 else if(x.warn&&0) console.log("eens W",x.nl,x.eigen)}
console.log(t);
