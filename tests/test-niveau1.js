// Niveau 1, korte antwoorden en woordlijsten. Gebruik: node test-niveau1.js [map van de app]
const fs=require("fs"),path=require("path"),D=process.argv[2]||path.join(__dirname,"../testindeling");
global.window=global;for(const f of["oefenen.js","woorden-vooraf.js"])(0,eval)(fs.readFileSync(path.join(D,"js",f),"utf8"));
let fout=0;const check=(ok,w,i)=>{console.log((ok?"  ok  ":"  FOUT ")+w+(ok?"":"  "+JSON.stringify(i).slice(0,900)));if(!ok)fout++};
const O=OEFEN,T=["nl","en","de","fr"],tel=z=>z.trim().split(/\s+/).length,vol=g=>g&&T.every(t=>g[t]);
const mist=new Set(),afsluit=[],eind=[],lang=[],moeilijk=[],kort=[],dubbel=[];let ok1=0,okt=0,m1=0,wp=0,n=0;
for(const s of O.SCENES)for(const v in s.versies)s.versies[v].forEach((b,i)=>{const waar=s.id+"/"+v+"/"+(i+1),l=s.versies[v];
 for(const z of[b.p,b.h])if(z&&!vol(O.vertaling(z)))mist.add(waar+" "+z);
 for(const o of b.opts){if(!vol(o.gl))mist.add(waar+" "+o.es);if(o.k!=="fout")(o.r||[]).forEach(z=>{if(!vol(O.vertaling(z)))mist.add(waar+" "+z)});
  if(o.k==="matig"){if(+v===1)m1++;if(o.ok){okt++;if(+v===1)ok1++;const r=O.reactie(s,+v,i,o,0,0);if(r.opnieuw||r.verder!==(i+1<l.length))eind.push(waar);
    if(i+1<l.length&&/buen día|Hasta|Que te vaya|disfrut|buena noche/.test(r.lijnen.join(" ")))afsluit.push(waar+" "+r.lijnen);if(tel(o.es)>4)kort.push(waar)}
   else if(b.h){const r=O.reactie(s,+v,i,o,0,1);if(!r.opnieuw)eind.push(waar)}}}
 if(new Set(b.opts.map(o=>o.es)).size!==3)dubbel.push(waar);
 if(+v===1){wp+=tel(b.p);n++;if(tel(b.p)>12)lang.push(waar+" "+b.p);if(/recomiendes|gustaría entrar|Parece que|hará|haya |estaré/.test([b.p,b.h,...b.opts.filter(o=>o.k==="goed").flatMap(o=>[o.es,...(o.r||[])])].join(" ")))moeilijk.push(waar)}});
check(!mist.size,"alle zinnen hebben een vertaling in vier talen",[...mist]);check(!eind.length,"goed kort antwoord gaat verder, te kort krijgt een nieuwe kans",eind);check(!afsluit.length,"geen afscheid midden in het gesprek",afsluit);
check(!dubbel.length,"drie verschillende antwoorden per beurt",dubbel);check(!kort.length,"korte antwoorden zijn kort",kort);check(!lang.length,"niveau 1: de ander zegt hooguit 12 woorden",lang);check(!moeilijk.length,"niveau 1: geen moeilijke vormen",moeilijk);
const w=[];for(const s in WOORDEN_VOORAF)for(const v in WOORDEN_VOORAF[s]){const l=WOORDEN_VOORAF[s][v].map(x=>x.es);if(new Set(l).size!==5)w.push([s,v,l])}check(!w.length,"woordlijsten: vijf verschillende woorden",w);
const f=[];for(const s of O.SCENES)for(const v in s.versies)if(!O.fouten(s).some(x=>x.niveau===+v&&x.echt.soort!=="mis"))f.push(s.id+v);check(!f.length,"op elk niveau minstens één echte fout",f);
console.log(`      kort goedgekeurd: ${ok1} van ${m1} op niveau 1, ${okt} in totaal; gemiddeld ${(wp/n).toFixed(1)} woorden per beurt op niveau 1`);
console.log(fout?fout+" fout":"Alles geslaagd.");process.exit(fout?1:0);
