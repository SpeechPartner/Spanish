// Inhoud van één app: niveau 1, korte antwoorden, echte fouten, woorden, losse berichten, regels. Gebruik: node test-inhoud.js <map>
const fs=require("fs"),path=require("path"),D=process.argv[2]||path.join(__dirname,"../testindeling");global.window=global;
(0,eval)(fs.readFileSync(D+"/js/oefenen.js","utf8"));(0,eval)(fs.readFileSync(D+"/js/woorden-vooraf.js","utf8"));
let fout=0;const check=(ok,w,i)=>{console.log((ok?"  ok  ":"  FOUT ")+w+(ok?"":"  "+JSON.stringify(i).slice(0,1500)));if(!ok)fout++};
const O=OEFEN,TA=O.TAAL||"es",T=["es","nl","en","de","fr"].filter(t=>t!==TA&&t!=="es"||(t==="es"&&TA!=="es")),tel=z=>z.trim().split(/\s+/).length,vol=g=>g&&T.every(t=>g[t]);
const mist=[],eind=[],dub=[],lang=[],weinig=[],juist=[],len={1:[],2:[],3:[],4:[]},g3={},mw=[];let ok=0,echt=0,tot=0,stuk=0,v2=0;
for(const s of O.SCENES)for(const v in s.versies){let n=0;s.versies[v].forEach((b,i)=>{const l=s.versies[v],p=s.id+"/"+v+"/"+(i+1);tot++;
 for(const z of[b.p,b.h].concat(b.stuk||[]))if(z&&!vol(O.vertaling(z)))mist.push(p+" "+z);
 if(b.stuk&&b.stuk.join(" ").replace(/\s/g,"")!==b.p.replace(/\s/g,""))mist.push(p+" stukken");
 if(+v===2){v2++;if(b.stuk)stuk++}
 (b.stuk&&+v===2?b.stuk:[b.p]).forEach(z=>len[v].push(tel(z)));
 b.opts.forEach(o=>{if(!vol(o.gl))mist.push(p+" "+o.es);if(o.k!=="fout")(o.r||[]).forEach(z=>{if(!vol(O.vertaling(z)))mist.push(p+" R "+z)});
  if(o.ok){ok++;const r=O.reactie(s,+v,i,o,0,0);if(r.opnieuw||r.verder!==(i+1<l.length)||tel(o.es)>5)eind.push(p)}
  if(o.k==="fout"&&o.echt&&o.echt.soort!=="mis"){n++;echt++;(g3[v]=g3[v]||[]).push(o.echt.graad);const e=o.echt,go=b.opts.find(x=>x.k==="goed").es;
   if(o.es===go||!e.juist||!e.fout||e.juist===e.fout||!O.foutRegel(e)||!O.foutRegel(e).es||!O.foutUitleg(e).nl)juist.push(p+" "+o.es+" "+e.regel)}});
 if(new Set(b.opts.map(o=>o.es)).size!==3)dub.push(p+" "+b.opts.map(o=>o.es).join("|"));if(+v===1&&tel(b.p)>14)lang.push(p+" "+b.p)});
 if(n<2)weinig.push(s.id+"/"+v+":"+n)}
check(!mist.length,"alles vertaald in "+T.join(", "),mist);check(!eind.length,"goede korte antwoorden gaan verder",eind);check(!dub.length,"drie verschillende antwoorden",dub);check(!lang.length,"niveau 1: de ander zegt hooguit 14 woorden",lang);check(!juist.length,"elke fout heeft een goed en fout stuk, uitleg en regel",juist);check(!weinig.length,"op elk niveau minstens twee echte fouten",weinig);
const kl=t=>t.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase(),wd=[],nv=[];
for(const s of O.SCENES)for(const v in s.versies){const l=WOORDEN_VOORAF[s.id][v];if(new Set(l.map(x=>x[TA])).size!==5)wd.push(s.id+v);const tx=kl(s.versies[v].map(b=>[b.p,b.h].concat(b.opts.flatMap(o=>o.k==="goed"?[o.es].concat(o.r||[]):[])).join(" ")).join(" "));
 l.forEach(x=>{const f=[x[TA]].concat(x[TA+"~"]||[]).map(y=>kl(y).replace(/^(el|la|los|las|un|una|de|het|een|der|die|das|le|les|the|to|a|an|zu)\s+|^l['’]/i,"").replace(/ \(.*/,""));if(!f.some(y=>tx.includes(y)||y.split(" ").some(q=>q.length>=5&&tx.includes(q.slice(0,Math.max(4,q.length-2))))))nv.push(s.id+v+" "+x[TA])})}
check(!wd.length,"woordlijsten: vijf verschillende woorden",wd);check(!nv.length,"elk woord komt voor in het gesprek",nv);
const gem=l=>(l.reduce((a,b)=>a+b,0)/l.length).toFixed(1);
if(fs.existsSync(D+"/js/regels-extra.js")){global.m=(nl,en,de,fr)=>({nl,en,de,fr,es:nl});let R;if(TA==="es")R=new Function("m",fs.readFileSync(D+"/js/content.js","utf8")+";return RULES")(m);else R=new Function("m",fs.readFileSync(D+"/js/regels-doel.js","utf8")+";return REGELS_DOEL")(m)[TA].slice();global.RULES=R;const oud=R.length;
 const x=new Function("OEFEN","RULES",fs.readFileSync(D+"/js/regels-extra.js","utf8")+";return [REGEL_VOLGORDE,REGEL_A1]")(O,R);
 check(x[0]&&x[0].length===R.length&&new Set(x[0]).size===R.length&&Math.max(...x[0])===R.length-1,"regels: elke regel één keer in de leervolgorde ("+oud+" + "+(R.length-oud)+" nieuw)",x);
 const rf=[];R.slice(oud).forEach(r=>{T.concat(TA).forEach(t=>{if(!r.titel[t]||!r.uitleg[t]||!r.test.vraag[t]&&t!==TA)rf.push(r.titel.nl+" "+t)});r.voorbeelden.forEach(v=>T.forEach(t=>{if(!v[1][t])rf.push(v[0]+" "+t)}));if(r.test.opties.length!==2)rf.push("test")});check(!rf.length,"nieuwe regels volledig in alle talen",rf);
 const li=Object.entries(O.REGEL_LINK).filter(([k,i])=>k.slice(0,2)===TA&&!R[i]);check(!li.length,"foutkaarten verwijzen naar bestaande regels",li);console.log("      volgorde: "+x[0].map(i=>R[i].titel.nl.replace(/:.*/,"")).join(" | "))}
console.log(`      ${echt} van ${tot} beurten met een echte fout; moeilijkheid per niveau ${[1,2,3,4].map(v=>gem(g3[v])).join(" / ")}; woorden per bericht ${[1,2,3,4].map(v=>gem(len[v])).join(" / ")}; niveau 2 gesplitst ${stuk} van ${v2}; ${ok} korte antwoorden goed`);
console.log(fout?fout+" fout":"Alles geslaagd.");process.exit(fout?1:0);
