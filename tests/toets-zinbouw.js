// vergelijkt met alle nagekeken zinnen van de app
const Z=require("/home/claude/werk/ronde17/zinbouw.js"),fs=require("fs"),vm=require("vm");const m=(nl,en,de,fr)=>({nl,en,de,fr});const c=vm.createContext({m,window:{},console});c.window=c;const D="/home/claude/testindeling/js/";
for(const f of ["content.js","situaties.js","werkwoorden.js","gesprekhulp.js","bedoel-zinnen.js"])try{vm.runInContext(fs.readFileSync(D+f,"utf8"),c)}catch(e){console.log(f,e.message)}
const R=[];const add=o=>R.push(o);const K=["de","nl","en","fr","es"];
const j=x=>JSON.parse(vm.runInContext("JSON.stringify("+x+")",c));
for(const s of j("SITUATIES"))for(const r of s.r)add(Object.fromEntries(K.map((l,i)=>[l,r[i+1]])));
for(const w of j("WERKWOORDEN"))for(const r of w.z)add(Object.fromEntries(K.map((l,i)=>[l,r[i+1]])));
try{for(const r of j("BEDOEL_ZINNEN"))add(Array.isArray(r)?Object.fromEntries(["es","nl","en","de","fr"].map((l,i)=>[l,r[i]])):r)}catch(e){console.log("bedoel",e.message)}
try{for(const x of j("GESPREKHULP.data"))for(const r of x.z)add(Object.fromEntries(["es","nl","en","de","fr"].map((l,i)=>[l,r[i]])))}catch(e){console.log("hulp",e.message)}
console.log("zinnen",R.length);let n=0,g=0,mx=0,tot=0,cnt=0;const uit={};
for(const r of R)for(const a of ["nl","de","en","fr","es"])for(const b of ["nl","de","en","fr","es"]){if(a===b||!r[a]||!r[b])continue;const t=Date.now();const u=Z.vertaal(r[a],a,b);const d=Date.now()-t;mx=Math.max(mx,d);tot+=d;cnt++;if(!u)continue;n++;if(Z._kaal(u)===Z._kaal(r[b]))g++;else (uit[a+">"+b]=uit[a+">"+b]||[]).push(r[a]+" => "+u+"  ##  "+r[b])}
console.log("uitkomst",n,"gelijk",g,"max ms",mx,"gem",(tot/cnt).toFixed(2));for(const k in uit){console.log("\n== "+k);uit[k].forEach(x=>console.log(x))}
