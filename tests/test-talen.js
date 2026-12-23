// Vertaalhulp voor alle doeltalen: 1) halve uren, aanspreekvorm en "open" in js/kernwoorden.js; 2) elk land in elke richting.
// Gebruik: node tests/test-talen.js [map js van een gedeelde app]
const path=require('path'),M0=path.resolve(process.argv[2]||path.join(__dirname,'../../german/js'));
{require(path.join(M0,'kernwoorden.js'));const M=KERNWOORD.mist;let f=0,n=0;
const T=[["I have an appointment at half past two","en","Ik heb een afspraak om half twee","nl",1],["I have an appointment at half past two","en","Ik heb een afspraak om half drie.","nl",0],["ik heb een afspraak om half drie","nl","Ich habe ein Treffen um 3:30 Uhr","de",1],["ik heb een afspraak om half drie","nl","J'ai rendez-vous à 14 h 30.","fr",0],["ik heb een afspraak om half drie","nl","J'ai une réunion à 15 h 30.","fr",1],["om half drie","nl","a las dos y media","es",0],["om half drie","nl","a las tres y media","es",1],["um halb eins","de","half past twelve","en",0],["à midi et demi","fr","om half een","nl",0],["a la una y media","es","um halb zwei","de",0],["half een","nl","à midi et demi","fr",0],["om 14:30","nl","at 2:30 p.m.","en",0],["een half brood","nl","half a loaf","en",0],
["heeft u een tafel bij het raam?","nl","Hat er einen Tisch mit dem Fenster?","de",1],["heeft u een tafel?","nl","Does he have a table?","en",1],["heeft u een tafel?","nl","Est-ce qu'il a une table ?","fr",1],["heeft hij een tafel?","nl","Hat er einen Tisch?","de",0],["heeft u een tafel?","nl","Haben Sie einen Tisch?","de",0],["wanneer is de winkel open?","nl","Wann ist das Geschäft?","de",1],["wanneer is de winkel open?","nl","Quand le magasin est-il ouvert ?","fr",0],["wanneer is de winkel open?","nl","¿Cuándo está abierta la tienda?","es",0],["doe de deur open","nl","Mach die Tür auf","de",0]];
T.forEach(t=>{n++;const r=M(t[0],t[1],t[2],t[3]);if(!!r.length!==!!t[4]){f++;console.log("FOUT",t.join(" | "),r)}});console.log(n+" controles.",f?f+" fout":"Alles geslaagd.");if(f)process.exitCode=1;
}
{const fs=require('fs');['reiszinnen.js','openplek.js','bedoel-zinnen.js','openplek-talen.js'].forEach(f=>(0,eval)(fs.readFileSync(path.join(M0,f),'utf8')));
const L=OPENTAAL._L.L,T=['nl','en','de','fr'];let f=0,n=0;
const F={nl:'ik kom #',en:"I'm #",de:'ich komme #',fr:'je viens #'};
L.forEach(x=>T.forEach((s,i)=>{const z=F[s].replace('#',x.t[i]);const e=REISZIN.vertaal(z,s);if(e!=='Soy '+x.es+'.'){f++;console.log(z,'->',e)}T.forEach((t,j)=>{if(t===s)return;n++;const u=OPENTAAL.vertaal(z,s,t);if(!u||!u.includes(x.t[j])){f++;console.log(z,t,'=>',u)}})}));
OPENTAAL._L.P.slice(15).forEach(x=>T.forEach((s,i)=>{const z={nl:'is dit de trein #?',en:'is this the train #?',de:'ist das der Zug #?',fr:"c'est le train # ?"}[s].replace('#',x.t[i]);T.forEach((t,j)=>{if(t===s)return;n++;const u=OPENTAAL.vertaal(z,s,t);if(!u||!u.includes(x.t[j])){f++;if(f<40)console.log(z,t,'=>',u)}})}));
console.log(n+' landzinnen.',f?f+' fout':'Alles geslaagd.');if(f)process.exitCode=1;
}
